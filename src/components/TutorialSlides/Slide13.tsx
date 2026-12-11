import React, { KeyboardEvent, useEffect, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import OutlinedInput from '@mui/material/OutlinedInput';
import jupiter from './../../assets/jupiterTut.jpg';
import { PreviousTips } from '../Game';
import { Container } from '../Container';
import { TutorialHeader } from '../TutorialHeader';
import { SlideProps } from './types';
import { TipInputRow, tipPlaceholder } from '../TipInputRow';
import { FormattedMessage, useIntl } from 'react-intl';
import { tutorialQuestionImage, tutorialText } from './styles';

const previousTips = [80000, 1000, 500, 20000];
const timeLimit = 20;

const timeoutFontSizes = { xs: 16, sm: 20, md: 24 };

const timeoutOverlayStyles = {
  background: 'rgba(0,0,0,0.85)',
  position: 'absolute',
  inset: 0,
};
const timeoutInputStyles = {
  color: 'black',
  background: 'white',
  mt: 2,
  input: {
    color: '#000',
    '&::placeholder': {
      color: '#000',
    },
  },
};

const Slide13 = ({ onSubmit }: SlideProps) => {
  const intl = useIntl();
  const question = intl.formatMessage({
    id: 'app.tutorial.slide.jupiter',
    defaultMessage: `How fast does Jupiter rotate? And hurry up, time is ticking!`,
    description: 'Tut13 jupiter',
  });
  const unit = intl.formatMessage({
    id: 'app.unitkmh',
    defaultMessage: `km/h`,
    description: 'unit km/h',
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
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const [timeLimitEnded, setTimeLimitEnded] = useState(false);
  useEffect(() => {
    if (timeoutRef.current == null) {
      timeoutRef.current = setTimeout(() => {
        setTimeLimitEnded(true);
      }, timeLimit * 1000);
    }
    return () => {
      if (timeoutRef.current != null) {
        clearTimeout(timeoutRef.current);
      }
    };
  });

  return (
    <Container className="tutorial-question" isRelative>
      <TutorialHeader>
        <Typography
          sx={tutorialText}
          p={3}
        >
          {' '}
          {question}
        </Typography>
      </TutorialHeader>
      <Box
        className="tutorial-image"
        component="img"
        src={jupiter}
        alt="Jupiter"
        sx={tutorialQuestionImage}
      />
      <Box className="tutorial-answer">
        <PreviousTips previousTips={previousTips} unit={unit} />
        <TipInputRow
          inputRef={inputRef}
          onKeyDown={handleSubmit}
          onSubmit={handleClickSubmit}
          unit={unit}
          timeLimit={timeLimit}
        />
      </Box>
      {timeLimitEnded && (
        <Box
          p={3}
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          sx={timeoutOverlayStyles}
        >
          <Typography
            fontWeight={500}
            textAlign="center"
            my={1}
            color="white"
            fontSize={timeoutFontSizes}
          >
            <FormattedMessage
              id="app.tutorial.slide.timesup"
              defaultMessage="Time's up! But this time, you can still submit your answer here:"
              description="Tut13 times up"
            />
          </Typography>
          <OutlinedInput
            id="tip2"
            name="tip2"
            type="number"
            placeholder={intl.formatMessage(tipPlaceholder)}
            onKeyDown={handleSubmit}
            sx={timeoutInputStyles}
          />
        </Box>
      )}
    </Container>
  );
};

export { Slide13 };
