import React, { KeyboardEvent, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { PreviousTips } from '../Game/PreviousTips';
import { Container } from '../Container';
import { TutorialHeader } from '../TutorialHeader';
import { SlideProps } from './types';
import { TipInputRow } from '../TipInputRow';
import { FormattedMessage, useIntl } from 'react-intl';
import washington from './../../assets/washingtonTut.jpg';
import { tutorialQuestionImage, tutorialText } from './styles';

const previousTips = [28, 105];
const headingStyles = {
  ...tutorialText,
  px: { xs: 1, sm: 3 },
  py: { xs: 2, sm: 3 },
};

const Slide9 = ({ onSubmit = () => {} }: SlideProps) => {
  const intl = useIntl();
  const question = intl.formatMessage({
    id: 'app.tutorial.slide.washingtonq',
    defaultMessage: "How tall is George Washington's head in the Mt. Rushmore?",
    description: 'Tut9 washington question',
  });
  const unit = intl.formatMessage({
    id: 'app.tutorial.slide.meter',
    defaultMessage: 'm',
    description: 'Tut9 meter',
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const handleClickSubmit = () => {
    onSubmit(Number(inputRef.current!.value));
  };
  const handleSubmit = (event: KeyboardEvent<HTMLInputElement>) => {
    if (
      ![
        'Shift',
        'ArrowLeft',
        'ArrowRight',
        'Backspace',
        'Enter',
        '.',
        '0',
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
      ].includes(event.key)
    ) {
      event.preventDefault();
    }

    if (event.key === 'Enter') {
      onSubmit(Number(event.currentTarget.value));
    }
  };

  return (
    <Container className="tutorial-question">
      <TutorialHeader>
        <Typography sx={headingStyles}>
          {' '}
          <FormattedMessage
            id="app.tutorial.slide.previousp"
            defaultMessage="Now you also have the previous tips available as a potential hint:"
            description="Tut9 previousp"
          />
          <br />
          {question}
        </Typography>
      </TutorialHeader>
      <Box
        className="tutorial-image"
        component="img"
        src={washington}
        alt="George Washington"
        sx={tutorialQuestionImage}
      />
      <Box className="tutorial-answer">
        <PreviousTips previousTips={previousTips} />
        <TipInputRow
          inputRef={inputRef}
          onKeyDown={handleSubmit}
          onSubmit={handleClickSubmit}
          unit={unit}
        />
      </Box>
    </Container>
  );
};

export { Slide9 };
