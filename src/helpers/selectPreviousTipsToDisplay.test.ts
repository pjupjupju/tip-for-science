import { selectPreviousTipsToDisplay } from './selectPreviousTipsToDisplay';

afterEach(() => jest.restoreAllMocks());

test('displayed tips are sampled without replacement or input mutation', () => {
  const tips = [1, 2, 3, 4];
  const randomValues = [0.75, 0];
  jest
    .spyOn(Math, 'random')
    .mockImplementation(() => randomValues.shift() ?? 0);

  expect(
    selectPreviousTipsToDisplay(tips, {
      maxGenerations: 10,
      tipsPerGeneration: 8,
      selectionPressure: 0.5,
      numTipsToShow: 2,
    })
  ).toEqual([4, 2]);
  expect(tips).toEqual([1, 2, 3, 4]);
});
