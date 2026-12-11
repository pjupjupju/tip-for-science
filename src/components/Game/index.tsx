import React, { KeyboardEvent, useRef } from 'react';
import { FormattedMessage } from 'react-intl';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { TooCloseDialog } from './TooCloseDialog';
import { GameOverScreen } from './GameOverScreen';
import { PreviousTips } from './PreviousTips';
import { Container, containerXpadding } from '../Container';
import { TipInputRow } from '../TipInputRow';
import { ScoreChart } from '../ScoreChart';
import { getScore } from '../../helpers';
import { FunFact } from './FunFact';
import ScoreMessage from '../ScoreMessage';
import '../gameLayout.css';

export interface Settings {
  question: string;
  image: string;
  previousTips?: number[];
  correctAnswer: number;
  timeLimit?: number;
  unit: string;
  fact: string;
}

interface GameProps {
  isKnewItDialogOpen: boolean;
  isSubmitted: boolean;
  onFinish: Function;
  onHome: Function;
  onIsTooClose: Function;
  onSubmit?: (tip: number, knewIt?: boolean) => void;
  settings: Settings;
  currentTip?: number;
  score: number;
}

const actionsContainerStyles = {
  marginTop: { xs: 'auto', sm: 'auto', md: 1 },
  marginBottom: { xs: 0, sm: 0, md: 4 },
};

const questionStyles = {
  fontSize: { xs: 18, sm: 24, md: 28 },
  p: { xs: 2, md: 3 },
  '@media (max-width: 899px) and (max-height: 480px)': { fontSize: 18 },
};
const scoreMessageFontSizes = { xs: 18, sm: 18, md: 22 };

const imageStyles = {
  maxWidth: '100%',
  maxHeight: { xs: '40svh', md: 'none' },
  alignSelf: 'center',
  objectFit: 'contain',
  '@media (max-width: 899px) and (max-height: 480px)': { maxHeight: '30svh' },
};

const scoreStyles = {
  fontSize: { xs: 18, sm: 20, md: 24 },
  p: { xs: 1, sm: 2, md: 3 },
};

const homeButtonStyles = {
  flex: 1,
  borderRadius: { xs: 0, sm: 1 },
};
const continueButtonStyles = { flex: 5, borderRadius: { xs: 0, sm: 1 } };

const isTooClose = (score: number): boolean => score >= 95;

const Game = ({
  settings: {
    question,
    image,
    fact,
    previousTips,
    unit,
    timeLimit,
    correctAnswer,
  },
  isKnewItDialogOpen,
  isSubmitted,
  onHome,
  onSubmit,
  onFinish,
  onIsTooClose,
  currentTip,
  score,
}: GameProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const questionScore =
    typeof currentTip !== 'undefined'
      ? getScore(currentTip, correctAnswer)
      : null;

  const handleClickFinish = () => {
    onFinish();
  };
  const handleClickHome = () => {
    onHome();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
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

    if (event.key === 'Enter' && onSubmit) {
      const anticipatedScore = getScore(
        Number(event.currentTarget.value),
        correctAnswer
      );

      if (anticipatedScore !== null && isTooClose(anticipatedScore)) {
        onIsTooClose();
      } else {
        onSubmit(Number(event.currentTarget.value));
      }
    }
  };

  const handleClickSubmit = () => {
    if (inputRef.current && onSubmit) {
      const anticipatedScore = getScore(
        Number(inputRef.current.value),
        correctAnswer
      );

      if (anticipatedScore !== null && isTooClose(anticipatedScore)) {
        onIsTooClose();
      } else {
        onSubmit(Number(inputRef.current.value));
      }
    }
  };

  const handleTooCloseDialogClick = (knewIt: boolean) => () => {
    onSubmit(Number(inputRef.current.value), knewIt);
  };

  return !isSubmitted ? (
    <Container className="game-viewport" noPadding>
      <Stack
        className="game-question"
        width="100%"
        height="100%"
        gap={1}
        px={containerXpadding}
        boxSizing="border-box"
      >
        <Stack
          className="game-question-heading"
          minHeight={60}
          width="100%"
          justifyContent="center"
          alignItems="center"
          flexShrink={0}
          flexGrow={0}
        >
          <Typography
            sx={questionStyles}
            fontWeight="bold"
            color="text.secondary"
            textAlign="center"
          >
            {question}
          </Typography>
        </Stack>
        <Box
          component="img"
          className="game-image"
          src={image}
          alt={`Question: ${question}, image.`}
          sx={imageStyles}
        />
        <Stack className="game-answer" gap={1}>
          <PreviousTips previousTips={previousTips} unit={unit} />
          <TipInputRow
            inputRef={inputRef}
            onKeyDown={handleKeyDown}
            onSubmit={handleClickSubmit}
            unit={unit}
            timeLimit={timeLimit}
          />
        </Stack>
      </Stack>
      {isKnewItDialogOpen && (
        <TooCloseDialog
          onGuessed={handleTooCloseDialogClick(false)}
          onKnewIt={handleTooCloseDialogClick(true)}
        />
      )}
    </Container>
  ) : (
    <Container className="game-viewport" noPadding>
      <Stack
        className="game-result"
        justifyContent="center"
        alignItems="center"
        direction="column"
        flexGrow={1}
        flexShrink={1}
        gap={1}
        width="100%"
        px={containerXpadding}
        boxSizing="border-box"
      >
        <Stack
          className="game-result-heading"
          minHeight={60}
          width="100%"
          justifyContent="center"
          alignItems="center"
          flexShrink={0}
          flexGrow={0}
        >
          <Typography
            {...scoreStyles}
            fontWeight="bold"
            color="text.secondary"
            textAlign="center"
          >
            <FormattedMessage
              id="app.game.score"
              defaultMessage="Score:"
              description="Score"
            />{' '}
            {score.toFixed(2)}
          </Typography>
        </Stack>
        <Box className="game-result-image">
          <Box
            component="img"
            className="game-image"
            src={image}
            alt={`Question: ${question}, image.`}
            sx={imageStyles}
          />
        </Box>
        <Stack
          className="game-result-details"
          justifyContent="center"
          alignItems="center"
          direction="column"
          flexGrow={1}
          flexShrink={1}
          width="100%"
        >
          {typeof currentTip !== 'undefined' ? (
            <>
              <Box className="game-chart">
                <ScoreChart
                  currentTip={currentTip}
                  correctAnswer={correctAnswer}
                  previousTips={previousTips}
                />
              </Box>
              <Stack
                className="game-result-text"
                justifyContent="center"
                alignItems="center"
                direction="column"
                flexGrow={1}
                flexShrink={1}
              >
                <Typography
                  className="game-score-message"
                  textAlign="center"
                  color="expressive"
                  fontSize={scoreMessageFontSizes}
                  mb={3}
                >
                  {questionScore === 0 && (
                    <ScoreMessage question={question} scoreType="score.zero" />
                  )}
                  {questionScore !== null &&
                    questionScore > 0 &&
                    questionScore < 40 && (
                      <ScoreMessage question={question} scoreType="score.low" />
                    )}
                  {questionScore !== null &&
                    questionScore >= 40 &&
                    questionScore < 80 && (
                      <ScoreMessage
                        question={question}
                        scoreType="score.high"
                      />
                    )}
                  {questionScore !== null &&
                    questionScore >= 80 &&
                    questionScore < 95 && (
                      <ScoreMessage question={question} scoreType="score.top" />
                    )}
                </Typography>
                <FunFact correctAnswer={correctAnswer} fact={fact} />
              </Stack>
            </>
          ) : (
            <GameOverScreen onContinue={onFinish} />
          )}
        </Stack>
      </Stack>
      <Stack
        className="game-result-actions"
        gap={1}
        direction="row"
        justifyContent="space-between"
        {...actionsContainerStyles}
      >
        <Button
          variant="contained"
          onClick={handleClickHome}
          color="secondary"
          sx={homeButtonStyles}
        >
          <FormattedMessage
            id="app.home"
            defaultMessage="Home"
            description="Home button"
          />
        </Button>
        <Button
          variant="contained"
          sx={continueButtonStyles}
          onClick={handleClickFinish}
        >
          <FormattedMessage
            id="app.game.continue"
            defaultMessage="Continue"
            description="Continue"
          />
        </Button>
      </Stack>
    </Container>
  );
};

export { Game, GameOverScreen, TooCloseDialog, PreviousTips };
