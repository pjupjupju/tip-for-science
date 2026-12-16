import { generateQuestionBundle } from './generateQuestionBundle';

afterEach(() => jest.restoreAllMocks());

test('question groups use Fisher-Yates without mutating their inputs', () => {
  const initial = [1, 2, 3];
  const rest = [4, 5, 6];
  const randomValues = [0, 0, 0.9, 0.9];
  jest
    .spyOn(Math, 'random')
    .mockImplementation(() => randomValues.shift() ?? 0);

  expect(generateQuestionBundle(initial, rest)).toEqual([2, 3, 1, 4, 5, 6]);
  expect(initial).toEqual([1, 2, 3]);
  expect(rest).toEqual([4, 5, 6]);
});

test('question shuffle handles empty groups', () => {
  expect(generateQuestionBundle([], [])).toEqual([]);
});
