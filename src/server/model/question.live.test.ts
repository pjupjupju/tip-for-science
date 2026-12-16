/** @jest-environment node */
jest.mock('camelcase-keys', () => ({
  __esModule: true,
  default: (value: unknown) => value,
}));
jest.mock('decamelize-keys', () => ({
  __esModule: true,
  default: (rows: any[]) =>
    rows.map(({ runId, previousTips, createdAt, ...row }) => ({
      ...row,
      run_id: runId,
      previous_tips: previousTips,
      created_at: createdAt,
    })),
}));

import postgres from 'postgres';
import { ulid } from 'ulid';
import { createQuestionTip, getNewPreviousTips } from './question';
import { RunStrategy } from './types';

const databaseUrl = (password: string) =>
  `postgresql://postgres.lajqpghdvxavpiygpekv:${password}@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`;

const runLiveTest =
  process.env.LIVE_GENERATION_TEST === 'true' ? test : test.skip;

runLiveTest(
  'a fleet of tester identities can submit concurrently and advance exactly once',
  async () => {
    const password = process.env.DB_PASSWORD;
    const configuredTesterIds = (process.env.TESTER_IDS || '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
    const fleetSize = Number(process.env.TESTER_FLEET_SIZE || 100);
    const testerIds = configuredTesterIds.length
      ? configuredTesterIds
      : Array.from(
          { length: fleetSize },
          (_, index) => `tester${index + 1}@tipforscience.org`
        );

    expect(password).toBeTruthy();
    expect(testerIds.length).toBeGreaterThan(1);
    expect(new Set(testerIds).size).toBe(testerIds.length);

    const adminSql = postgres(databaseUrl(password!), {
      transform: postgres.toCamel,
      prepare: false,
      max: 2,
    });
    const schema = `generation_fleet_test_${Date.now()}`;
    let testSql: ReturnType<typeof postgres> | undefined;

    try {
      const [source] = await adminSql`
        select
          r.*,
          q.settings,
          coalesce(
            (r.strategy->>'tipsPerGeneration')::int,
            (r.strategy->>'tips_per_generation')::int
          ) as tips_per_generation,
          coalesce(
            (r.strategy->>'selectionPressure')::numeric,
            (r.strategy->>'selection_pressure')::numeric
          ) as selection_pressure,
          coalesce(
            (r.strategy->>'numTipsToShow')::int,
            (r.strategy->>'num_tips_to_show')::int
          ) as num_tips_to_show,
          coalesce(
            (r.strategy->>'maxGenerations')::int,
            (r.strategy->>'max_generations')::int
          ) as max_generations,
          coalesce(
            (q.settings->>'correctAnswer')::numeric,
            (q.settings->>'correct_answer')::numeric
          ) as correct_answer
        from public.run r
        join public.question q on q.id = r.question_id
        where r.enabled = true
          and r.generation < coalesce(
            (r.strategy->>'maxGenerations')::int,
            (r.strategy->>'max_generations')::int
          )
          and coalesce(
            (r.strategy->>'tipsPerGeneration')::int,
            (r.strategy->>'tips_per_generation')::int
          ) > 1
          and coalesce(
            (q.settings->>'correctAnswer')::numeric,
            (q.settings->>'correct_answer')::numeric
          ) > 0
        order by r.created_at, r.id
        limit 1
      `;

      expect(source).toBeTruthy();

      const strategy: RunStrategy = {
        tipsPerGeneration: source.tipsPerGeneration,
        selectionPressure: Number(source.selectionPressure),
        numTipsToShow: source.numTipsToShow,
        maxGenerations: source.maxGenerations,
      };
      const startingGeneration = source.generation;
      const initialTipCount = strategy.tipsPerGeneration - 1;

      const [productionBefore] = await adminSql`
        select
          (select count(*)::int from public.run) as runs,
          (select count(*)::int from public.generation) as generations,
          (select count(*)::int from public.tip) as tips
      `;

      await adminSql`create schema ${adminSql(schema)}`;
      await adminSql`
        create table ${adminSql(schema)}."run"
        (like public.run including all)
      `;
      await adminSql`
        create table ${adminSql(schema)}."tip"
        (like public.tip including all)
      `;
      await adminSql`
        create table ${adminSql(schema)}."generation"
        (like public.generation including all)
      `;
      await adminSql`
        insert into ${adminSql(schema)}."run"
        select * from public.run where id = ${source.id}
      `;

      testSql = postgres(databaseUrl(password!), {
        transform: postgres.toCamel,
        prepare: false,
        // Keep the live pool bounded; the application pool queues excess requests too.
        max: Math.min(2, testerIds.length),
        connection: { search_path: schema },
      });

      const seedValues = Array.from(
        { length: initialTipCount },
        (_, index) =>
          Math.round(Number(source.correctAnswer) * (0.7 + index * 0.02))
      );

      for (const [index, tip] of seedValues.entries()) {
        await createQuestionTip(
          {
            tipId: ulid(),
            id: source.questionId,
            tip,
            runId: source.id,
            correctAnswer: Number(source.correctAnswer),
            strategy,
            generation: startingGeneration,
            previousTips: source.previousTips,
            timeLimit: Number(source.settings.timeLimit),
            knewAnswer: false,
            answered: true,
            msElapsed: 100,
            userId: `fleet-seed-${index}`,
          },
          { sql: testSql }
        );
      }

      const submitted = testerIds.map((userId, index) => ({
        id: ulid(),
        userId,
        tip: Math.round(
          Number(source.correctAnswer) * (1.01 + index * 0.001)
        ),
      }));
      const startedAt = Date.now();

      const results = await Promise.allSettled(
        submitted.map(({ id, userId, tip }) =>
          createQuestionTip(
            {
              tipId: id,
              id: source.questionId,
              tip,
              runId: source.id,
              correctAnswer: Number(source.correctAnswer),
              strategy,
              generation: startingGeneration,
              previousTips: source.previousTips,
              timeLimit: Number(source.settings.timeLimit),
              knewAnswer: false,
              answered: true,
              msElapsed: 100,
              userId,
            },
            { sql: testSql! }
          )
        )
      );

      const rejected = results.filter(({ status }) => status === 'rejected');
      expect(rejected).toEqual([]);

      const [isolatedRun] = await testSql`
        select * from "run" where id = ${source.id}
      `;
      const isolatedTips = await testSql`
        select id, tip, created_by, created_at
        from "tip"
        where run_id = ${source.id}
          and generation = ${startingGeneration}
        order by created_at, id
      `;
      const eligibleFirstN = isolatedTips.slice(0, strategy.tipsPerGeneration);
      const snapshots = await testSql`
        select generation, previous_tips
        from "generation"
        where run_id = ${source.id}
        order by generation
      `;
      const expectedPreviousTips = getNewPreviousTips(
        eligibleFirstN.map(({ tip }) => Number(tip)),
        Number(source.correctAnswer),
        strategy
      );

      expect(isolatedTips).toHaveLength(initialTipCount + testerIds.length);
      expect(isolatedRun.generation).toBe(startingGeneration + 1);
      expect(isolatedRun.previousTips.map(Number)).toEqual(
        expectedPreviousTips
      );
      expect(snapshots.filter(
        ({ generation }) => generation === startingGeneration + 1
      )).toHaveLength(1);
      expect(
        isolatedTips
          .slice(strategy.tipsPerGeneration)
          .some(({ tip }) => expectedPreviousTips.includes(Number(tip)))
      ).toBe(false);

      const [productionAfter] = await adminSql`
        select
          (select count(*)::int from public.run) as runs,
          (select count(*)::int from public.generation) as generations,
          (select count(*)::int from public.tip) as tips
      `;

      console.log(
        JSON.stringify({
          schema,
          sourceRun: source.id,
          strategy,
          startingGeneration,
          testerCount: testerIds.length,
          successfulSubmissions: results.length - rejected.length,
          durationMs: Date.now() - startedAt,
          isolatedTipCount: isolatedTips.length,
          selectedTipIds: eligibleFirstN.map(({ id }) => id),
          ignoredExcessTipCount:
            isolatedTips.length - strategy.tipsPerGeneration,
          snapshotGenerations: snapshots.map(({ generation }) => generation),
          productionBefore,
          productionAfter,
        })
      );
    } finally {
      await testSql?.end();
      await adminSql`drop schema if exists ${adminSql(schema)} cascade`;
      await adminSql.end();
    }
  },
  120_000
);
