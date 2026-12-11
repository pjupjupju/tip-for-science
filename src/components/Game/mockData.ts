import washington from './../../assets/washingtonTut.jpg';

const mockData = [
  {
    id: 'exp',
    data: [0.5, 1].map((y, i) => ({
      x: `#${i}`,
      y,
    })),
  },
  {
    curve: 'linear',
    id: 'lin',
    data: [0, 1].map((y, i) => ({ x: `#${i}`, y })),
  },
];

const question = {
  question:
    'How tall is George Washington’s head, from chin to the top of his hair, on the Mount Rushmore National Memorial?',
  image: washington,
  previousTips: [10, 32],
  correctAnswer: 18.29,
  unit: 'm',
  fact: 'George Washington’s head is {correct} metres tall. The four presidents on Mount Rushmore were carved into the granite between 1927 and 1941.',
};

export { mockData, question };
