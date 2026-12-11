import React, { FC } from 'react';
import Box from '@mui/material/Box';
import '../gameLayout.css';

export interface CommonTutorialProps {
  step: number;
  length: number;
  handleNextStep: Function;
  currentTip?: number;
  onSubmit: (value: number) => void;
}
interface TutorialSlideProps extends CommonTutorialProps {
  stepper?: FC<CommonTutorialProps>;
  content: FC<CommonTutorialProps>;
}

export const TutorialSlide = ({
  stepper: StepperComponent,
  content: Content,
  ...contentProps
}: TutorialSlideProps) => {
  return (
    <div className="game-viewport tutorial-slide">
      <div className="tutorial-content">
        <Content {...contentProps} />
      </div>
      {StepperComponent && (
        <Box className="tutorial-stepper" p={1}>
          <StepperComponent {...contentProps} />
        </Box>
      )}
    </div>
  );
};
