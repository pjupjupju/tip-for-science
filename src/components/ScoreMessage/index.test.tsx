import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { IntlProvider } from 'react-intl';
import ScoreMessage from '.';

const messages = {
  'score.zero.0': 'zero',
  'score.low.0': 'low',
  'score.high.0': 'high',
  'score.top.0': 'top',
  'score.near.0': 'near',
};

test.each([
  [null, ''],
  [NaN, ''],
  [0, 'zero'],
  [0.01, 'low'],
  [39.99, 'low'],
  [40, 'high'],
  [79.99, 'high'],
  [80, 'top'],
  [94.99, 'top'],
  [95, 'near'],
  [100, 'near'],
])('renders the score message for %s', (score, expected) => {
  const random = jest.spyOn(Math, 'random').mockReturnValue(0);

  try {
    expect(
      renderToStaticMarkup(
        <IntlProvider locale="en" messages={messages}>
          <ScoreMessage question="Question" score={score} />
        </IntlProvider>
      )
    ).toBe(expected);
  } finally {
    random.mockRestore();
  }
});
