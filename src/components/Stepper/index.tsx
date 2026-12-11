import React from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { CommonTutorialProps } from '../TutorialSlide';

const dotStyles = {
  padding: 0,
  width: { xs: '12px', sm: '14px' },
  height: { xs: '12px', sm: '14px' },
  backgroundColor: 'white',
  border: 'none',
  borderRadius: '50%',
  display: 'inline-block',
};

const activeDotStyles = {
  ...dotStyles,
  transform: 'scale(1.2)',
  transformOrigin: 'center',
  backgroundColor: 'dimmed.main',
};

const stepGap = { xs: 0.75, sm: 1 };

const Dot = ({ isActive }: { isActive: boolean }) => (
  <Box component="li" sx={isActive ? activeDotStyles : dotStyles} />
);

export const Stepper = ({
  step = 0,
  length,
}: Pick<CommonTutorialProps, 'step' | 'length'>) => {
  const items = new Array(length).fill(0);
  return (
    <Stack
      direction="row"
      gap={stepGap}
      justifyContent="center"
      my={1}
      p={0.5}
    >
      {items.map((_, index) => (
        <Dot key={`dot-index-${index}`} isActive={step === index} />
      ))}
    </Stack>
  );
};
