import React, { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { CommonTutorialProps, TutorialSlide } from './';
import { Stepper } from '../Stepper';
import { action } from '@storybook/addon-actions';

const length = 3;
const StorySlide1 = () => (
  <Box>
    <Typography color="secondary">this is slide number 1</Typography>
  </Box>
);
const StorySlide2 = ({ step, handleNextStep }: CommonTutorialProps) => (
  <Box>
    <Typography color="secondary">this is slide number {step + 1}</Typography>
    <Button onClick={() => handleNextStep()}>Next</Button>
  </Box>
);

export default { title: 'component/TutorialSlide', component: TutorialSlide };
export const Default = () => (
  <TutorialSlide
    stepper={Stepper}
    step={0}
    length={1}
    handleNextStep={action('handle-next-step')}
    onSubmit={action('submit-tip')}
    content={StorySlide1}
  />
);

export const WithSteps = () => {
  const [step, setStep] = useState(0);
  return (
    <TutorialSlide
      stepper={Stepper}
      step={step}
      length={length}
      handleNextStep={() => setStep((step + 1) % length)}
      onSubmit={action('submit-tip')}
      content={StorySlide2}
    />
  );
};

Default.storyName = 'Static TutorialSlide';
WithSteps.storyName = 'TutorialSlide with steps';
