import {
  generateInitialGeneration,
  getInitialTips,
  getRunConfig,
} from './utils';

function mockRandom(...values: number[]) {
  let index = 0;
  return jest.spyOn(Math, 'random').mockImplementation(
    () => values[index++] ?? values[values.length - 1]
  );
}

afterEach(() => jest.restoreAllMocks());

test('run configuration uses the intended experimental groups', () => {
  const cases = [
    { random: [0, 0, 0], size: 8, pressure: 0, shown: 1 },
    { random: [0.5, 0.34, 0.2], size: 12, pressure: 0.25, shown: 2 },
    { random: [0.8, 0.67, 0.6], size: 16, pressure: 0.5, shown: 3 },
    { random: [0.99], size: 1, pressure: 1, shown: 0 },
  ];

  for (const expected of cases) {
    mockRandom(...expected.random);
    expect(getRunConfig(2)).toEqual({
      maxGenerations: 10,
      tipsPerGeneration: expected.size,
      selectionPressure: expected.pressure,
      numTipsToShow: expected.shown,
    });
    jest.restoreAllMocks();
  }
});

test.each([
  [0, 2],
  [0.15, 10],
  [0.4, 3],
  [0.9, 6],
])('first run random value %s selects %s generations', (random, expected) => {
  mockRandom(random, 0.99);
  expect(getRunConfig(1).maxGenerations).toBe(expected);
});

test('initial selection returns exactly the configured survivor count', () => {
  mockRandom(0.5);
  const strategy = {
    maxGenerations: 10,
    tipsPerGeneration: 8,
    selectionPressure: 0.25,
    numTipsToShow: 4,
  };

  expect(getInitialTips(100, strategy)).toEqual(Array(6).fill(300));
});

test('initial generation rejects values outside the logarithmic domain', () => {
  expect(() => generateInitialGeneration(8, 0.25, 3, 0.2, 0)).toThrow(
    'positive finite answer'
  );
  expect(() =>
    generateInitialGeneration(8, 0.25, Number.NaN, 0.2, 100)
  ).toThrow('positive finite answer');
});
