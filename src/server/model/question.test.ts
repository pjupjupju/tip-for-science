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

import { createQuestionTip, getNewPreviousTips } from './question';

type StoredTip = {
  id: string;
  createdAt: string;
  generation: number;
  tip: number;
  runId: string;
  questionId: string;
  answered: boolean;
  knewAnswer: boolean;
};

function createTestSql(existingTips: StoredTip[]) {
  const state = {
    run: {
      id: 'run-1',
      enabled: true,
      generation: 1,
      previousTips: [30, 40, 50, 60],
    },
    tips: [...existingTips],
    generations: [] as any[],
  };
  let lockQueue = Promise.resolve();

  const sql: any = (rows: any[]) => ({ rows });
  sql.begin = async (callback: (transaction: any) => Promise<void>) => {
    let releaseLock: undefined | (() => void);
    const pendingTips: StoredTip[] = [];

    const transaction = async (
      strings: TemplateStringsArray,
      ...values: any[]
    ) => {
      const query = strings.join(' ? ').replace(/\s+/g, ' ').trim().toLowerCase();

      if (query.includes('select * from "run"') && query.includes('for update')) {
        const previousLock = lockQueue;
        lockQueue = new Promise<void>((resolve) => {
          releaseLock = resolve;
        });
        await previousLock;
        const [runId, generation] = values;
        return state.run.id === runId &&
          state.run.enabled &&
          state.run.generation === generation
          ? [{ ...state.run }]
          : [];
      }

      if (query.startsWith('insert into "tip"')) {
        pendingTips.push({
          id: values[0],
          createdAt: values[1],
          generation: values[2],
          tip: values[3],
          runId: values[4],
          questionId: values[5],
          knewAnswer: values[9],
          answered: values[10],
        });
        return [];
      }

      if (query.includes('select tip from "tip"')) {
        const [questionId, runId, generation, limit] = values;
        return [...state.tips, ...pendingTips]
          .filter(
            (storedTip) =>
              storedTip.questionId === questionId &&
              storedTip.runId === runId &&
              storedTip.generation === generation &&
              storedTip.tip !== 0 &&
              storedTip.answered !== false &&
              storedTip.knewAnswer !== true
          )
          .sort(
            (a, b) =>
              a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)
          )
          .slice(0, limit)
          .map(({ tip }) => ({ tip }));
      }

      if (query.includes('set enabled = false')) {
        const [, runId, generation] = values;
        if (state.run.id === runId && state.run.generation === generation) {
          state.run.enabled = false;
        }
        return [];
      }

      if (query.includes('set generation =')) {
        const [nextGeneration, previousTips, , runId, generation] = values;
        if (
          state.run.id === runId &&
          state.run.enabled &&
          state.run.generation === generation
        ) {
          state.run.generation = nextGeneration;
          state.run.previousTips = previousTips;
        }
        return [];
      }

      if (query.startsWith('insert into "generation"')) {
        state.generations.push(...values[0].rows);
        return [];
      }

      throw new Error(`Unexpected SQL in test: ${query}`);
    };

    try {
      const result = await callback(transaction);
      state.tips.push(...pendingTips);
      return result;
    } finally {
      releaseLock?.();
    }
  };

  return { sql, state };
}

const strategy = {
  maxGenerations: 3,
  tipsPerGeneration: 4,
  selectionPressure: 0,
  numTipsToShow: 4,
};

function storedTip(id: string, tip: number): StoredTip {
  return {
    id,
    createdAt: `2026-01-01T00:00:0${id}.000Z`,
    generation: 1,
    tip,
    runId: 'run-1',
    questionId: 'question-1',
    answered: true,
    knewAnswer: false,
  };
}

function submitTip(sql: any, id: string, tip: number) {
  return createQuestionTip(
    {
      tipId: id,
      id: 'question-1',
      tip,
      runId: 'run-1',
      correctAnswer: 100,
      strategy,
      generation: 1,
      previousTips: [30, 40],
      knewAnswer: false,
      answered: true,
      msElapsed: 100,
      userId: `user-${id}`,
    },
    { sql }
  );
}

test('logarithmic selection keeps the multiplicatively closest tips', () => {
  expect(
    getNewPreviousTips([50, 200, 25, 400], 100, {
      ...strategy,
      selectionPressure: 0.5,
    })
  ).toEqual([50, 200]);
});

test('simultaneous extra tips save successfully but only the first N advance once', async () => {
  const { sql, state } = createTestSql([
    storedTip('1', 90),
    storedTip('2', 100),
    storedTip('3', 110),
  ]);

  await expect(
    Promise.all([
      submitTip(sql, '4', 120),
      submitTip(sql, '5', 130),
      submitTip(sql, '6', 140),
    ])
  ).resolves.toEqual([undefined, undefined, undefined]);

  expect(state.tips).toHaveLength(6);
  expect(state.run.generation).toBe(2);
  expect(state.run.previousTips).toEqual([100, 110, 90, 120]);
  expect(state.run.previousTips).not.toEqual(
    expect.arrayContaining([130, 140])
  );
  expect(state.generations).toHaveLength(2);
  expect(state.generations[0].previous_tips).toEqual([30, 40, 50, 60]);
});
