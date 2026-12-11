import React, { KeyboardEvent, useRef } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import elephant from './../../assets/elephantTut.jpg';
import { TutorialHeader } from '../TutorialHeader';
import { Container } from '../Container';
import { SlideProps } from './types';
import { TipInputRow } from '../TipInputRow';
import { useIntl } from 'react-intl';
import { tutorialQuestionImage } from './styles';

const headingFontSizes = { xs: 24, sm: 28, md: 32 };

const Slide3 = ({ onSubmit }: SlideProps) => {
  const intl = useIntl();
  const inputRef = useRef<HTMLInputElement>(null);

  const question = intl.formatMessage({
    id: 'app.tutorial.slide.elephant',
    defaultMessage: 'How much did the heaviest elephant weight?',
    description: 'Tut3 eleph',
  });
  const unit = intl.formatMessage({
    id: 'app.unitkg',
    defaultMessage: 'kg',
    description: 'unit kg',
  });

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
        <Typography
          fontSize={headingFontSizes}
          color="text.secondary"
          textAlign="center"
          p={2}
        >
          {' '}
          {question}
        </Typography>
      </TutorialHeader>
      <Box
        className="tutorial-image"
        component="img"
        src={elephant}
        alt="elephant"
        sx={tutorialQuestionImage}
      />
      <Box className="tutorial-answer">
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

export { Slide3 };
