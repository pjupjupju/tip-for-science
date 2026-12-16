import assert from 'assert/strict';
import { DynamoDB } from 'aws-sdk';
import postgres from 'postgres';
import { AWS_REGION, TABLE_USER } from '../src/config';

const databaseUrl = (password: string) =>
  `postgresql://postgres.lajqpghdvxavpiygpekv:${password}@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`;

async function getTesterIds(): Promise<string[]> {
  const dynamo = new DynamoDB.DocumentClient({ region: AWS_REGION });
  const testerIds: string[] = [];
  let exclusiveStartKey: DynamoDB.DocumentClient.Key | undefined;

  do {
    const page = await dynamo
      .scan({
        TableName: TABLE_USER,
        ProjectionExpression: 'id, email, userskey',
        ExclusiveStartKey: exclusiveStartKey,
      })
      .promise();

    for (const user of page.Items || []) {
      if (
        user.userskey === `USER#${user.id}` &&
        /^tester\d+@tipforscience\.org$/i.test(user.email)
      ) {
        testerIds.push(user.id);
      }
    }

    exclusiveStartKey = page.LastEvaluatedKey;
  } while (exclusiveStartKey);

  return testerIds.sort();
}

async function main() {
  const password = process.env.DB_PASSWORD;
  assert(password, 'DB_PASSWORD is required.');

  const sql = postgres(databaseUrl(password), {
    transform: postgres.toCamel,
    prepare: false,
    max: 2,
  });

  try {
    const [totals] = await sql`
      select
        (select count(*)::int from run) as runs,
        (select count(*)::int from run where enabled = true) as enabled_runs,
        (select count(*)::int from generation) as generation_snapshots,
        (select count(*)::int from tip) as tips
    `;

    const activeRuns = await sql`
      select
        r.id,
        r.question_id,
        r.run_num,
        r.generation,
        coalesce(
          (r.strategy->>'tipsPerGeneration')::int,
          (r.strategy->>'tips_per_generation')::int
        ) as tips_per_generation,
        coalesce(
          (r.strategy->>'selectionPressure')::numeric,
          (r.strategy->>'selection_pressure')::numeric
        ) as selection_pressure,
        coalesce(
          (r.strategy->>'maxGenerations')::int,
          (r.strategy->>'max_generations')::int
        ) as max_generations,
        count(t.id) filter (
          where t.generation = r.generation
            and t.tip is not null
            and t.tip <> 0
            and t.answered is not false
            and t.knew_answer is not true
        )::int as eligible_current_tips
      from run r
      left join tip t on t.run_id = r.id
      where r.enabled = true
      group by r.id
      order by r.created_at, r.id
    `;

    const oversizedGenerations = await sql`
      select
        t.run_id,
        t.generation,
        count(*)::int as eligible_tips,
        coalesce(
          (r.strategy->>'tipsPerGeneration')::int,
          (r.strategy->>'tips_per_generation')::int
        ) as tips_per_generation
      from tip t
      join run r on r.id = t.run_id
      where t.tip is not null
        and t.tip <> 0
        and t.answered is not false
        and t.knew_answer is not true
      group by t.run_id, t.generation, r.strategy
      having count(*) > coalesce(
        (r.strategy->>'tipsPerGeneration')::int,
        (r.strategy->>'tips_per_generation')::int
      )
      order by t.run_id, t.generation
    `;

    const duplicateSnapshots = await sql`
      select run_id, generation, count(*)::int as snapshots
      from generation
      group by run_id, generation
      having count(*) > 1
      order by run_id, generation
    `;

    const invalidStrategies = await sql`
      select id, run_num, strategy
      from run
      where coalesce(
          (strategy->>'tipsPerGeneration')::int,
          (strategy->>'tips_per_generation')::int
        ) not in (1, 8, 12, 16)
        or coalesce(
          (strategy->>'selectionPressure')::numeric,
          (strategy->>'selection_pressure')::numeric
        ) not in (0, 0.25, 0.5, 1)
        or coalesce(
          (strategy->>'numTipsToShow')::int,
          (strategy->>'num_tips_to_show')::int
        ) not between 0 and 4
        or coalesce(
          (strategy->>'maxGenerations')::int,
          (strategy->>'max_generations')::int
        ) not in (2, 3, 6, 10)
    `;

    const emailColumns = await sql`
      select table_schema, table_name
      from information_schema.columns
      where column_name = 'email'
        and table_schema not in ('pg_catalog', 'information_schema')
      order by table_schema, table_name
    `;

    let testerIds: string[] = [];
    let testerLookupError: string | null = null;

    try {
      testerIds = await getTesterIds();
    } catch (error) {
      testerLookupError =
        error instanceof Error ? error.message : 'Unknown DynamoDB error';

      const sqlTesters = await sql`
        select id::text as id
        from auth.users
        where email ~* '^tester[0-9]+@tipforscience\\.org$'
        order by email
      `;
      testerIds = sqlTesters.map(({ id }) => id);
    }

    const testerTipCount = testerIds.length
      ? Number(
          (
            await sql`
              select count(*)::int as count
              from tip
              where created_by = any(${sql.array(testerIds)})
            `
          )[0].count
        )
      : 0;

    const stalledRuns = activeRuns.filter(
      (run) => run.eligibleCurrentTips >= run.tipsPerGeneration
    );
    const nearThresholdRuns = activeRuns.filter(
      (run) =>
        run.eligibleCurrentTips < run.tipsPerGeneration &&
        run.tipsPerGeneration - run.eligibleCurrentTips <= 1
    );

    const activeStrategyCounts = Object.values(
      activeRuns.reduce((counts, run) => {
        const key = `${run.tipsPerGeneration}/${run.selectionPressure}/${run.maxGenerations}`;
        counts[key] = counts[key] || {
          tipsPerGeneration: run.tipsPerGeneration,
          selectionPressure: run.selectionPressure,
          maxGenerations: run.maxGenerations,
          runs: 0,
        };
        counts[key].runs += 1;
        return counts;
      }, {} as Record<string, any>)
    );

    console.log(
      JSON.stringify(
        {
          capturedAt: new Date().toISOString(),
          totals,
          testerAccounts: testerIds.length,
          testerTips: testerTipCount,
          testerLookupError,
          activeStrategyCounts,
          nearThresholdRuns,
          stalledRuns,
          oversizedGenerations,
          duplicateSnapshots,
          invalidStrategies,
          emailColumns,
        },
        null,
        2
      )
    );
  } finally {
    await sql.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
