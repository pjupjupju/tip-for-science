import React from 'react';
import { action } from '@storybook/addon-actions';
import { Game, TooCloseDialog, GameOverScreen } from './';
import { question } from './mockData';

const gameProps = {
  settings: question,
  score: 13.12,
  isKnewItDialogOpen: false,
  onHome: action('navigate-home'),
  onSubmit: action('submit-value'),
  onFinish: action('finish'),
  onIsTooClose: action('too-close'),
};

const longQuestion = {
  ...question,
  question:
    'How tall is George Washington’s head, measured from the bottom of his chin to the top of his hair, on the Mount Rushmore National Memorial in the Black Hills of South Dakota? Give your answer in metres and estimate the height of the sculpture itself.',
  fact:
    'George Washington’s head is {correct} metres tall. The four presidents on Mount Rushmore were carved into the granite between 1927 and 1941. The sculptors first removed large sections of rock, then used smaller tools to refine the details of each face. Today the monument is visible from a viewing terrace below the mountain.',
};

export default { title: 'component/Game', component: Game };
export const Default = () => <Game {...gameProps} isSubmitted={false} />;
export const Submitted = () => (
  <Game {...gameProps} isSubmitted currentTip={15} />
);
export const LongQuestion = () => (
  <Game {...gameProps} settings={longQuestion} isSubmitted={false} />
);
export const LongResult = () => (
  <Game {...gameProps} settings={longQuestion} isSubmitted currentTip={15} />
);
export const GameOver = () => <Game {...gameProps} isSubmitted />;
export const TooClose = () => (
  <Game {...gameProps} isSubmitted={false} isKnewItDialogOpen />
);
export const GameOverScreenStory = () => (
  <GameOverScreen onContinue={gameProps.onFinish} />
);
export const TooCloseDialogStory = () => (
  <TooCloseDialog
    onGuessed={action('i-guessed')}
    onKnewIt={action('i-knew-it')}
  />
);
