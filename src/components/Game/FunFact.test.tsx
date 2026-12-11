import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FunFact } from './FunFact';

const renderFact = (fact: string) => {
  const container = document.createElement('div');
  container.innerHTML = renderToStaticMarkup(
    <FunFact correctAnswer={361} fact={fact} />
  );
  container.querySelectorAll('style').forEach((style) => style.remove());
  return container.querySelector('.game-fact')!;
};

test('typesets marked formulas with different bases and interpolates the answer', () => {
  const fact = renderFact(
    String.raw`Go has {correct} intersections and about \(2{,}1 \times 10^{170}\) configurations. Compare \(2^{64}\).`
  );
  const powers = Array.from(fact.querySelectorAll('math msup'));

  expect(powers.map((power) => power.firstElementChild.textContent)).toEqual([
    '10',
    '2',
  ]);
  expect(powers.map((power) => power.lastElementChild.textContent)).toEqual([
    '170',
    '64',
  ]);
  expect(fact.textContent).toContain('Go has 361 intersections');
});

test.each([
  'Plain text with $20, m², and 10^170.',
  String.raw`Unknown command \(\nosuchcommand\).`,
  String.raw`Missing closing delimiter \(2^{64}.`,
  'An HTML example <img src=x>.',
])('renders %s as text', (text) => {
  const fact = renderFact(text);

  expect(fact.querySelector('math, img')).toBeNull();
  expect(fact.textContent).toBe(text);
});
