import React from 'react';
import { action } from '@storybook/addon-actions';
import { TutorialSlide } from '../TutorialSlide';
import { slideList } from '../../pages/About/slideList';

const renderSlide = (step: number, currentTip?: number) => () => (
  <TutorialSlide
    {...slideList[step]}
    step={step}
    length={slideList.length}
    handleNextStep={action('next step')}
    onSubmit={action('submit tip')}
    currentTip={currentTip}
  />
);

export default { title: 'component/TutorialSlides' };

export const Slide1Story = renderSlide(0);
export const Slide2Story = renderSlide(1);
export const Slide3Story = renderSlide(2);
export const Slide4Story = renderSlide(3, 5000);
export const Slide5Story = renderSlide(4, 5000);
export const Slide6Story = renderSlide(5, 5000);
export const Slide7Story = renderSlide(6);
export const Slide8Story = renderSlide(7);
export const Slide9Story = renderSlide(8);
export const Slide10Story = renderSlide(9, 15);
export const Slide11Story = renderSlide(10);
export const Slide12Story = renderSlide(11);
export const Slide13Story = renderSlide(12);
export const Slide14Story = renderSlide(13, 35000);
export const Slide15Story = renderSlide(14);
