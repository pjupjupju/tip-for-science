import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Container } from '../Container';
import { TutorialHeader } from '../TutorialHeader';
import elephant from './../../assets/elephantTut.jpg';
import { SlideProps } from './types';
import { getScore } from '../../helpers';
import { getTutorialImageStyle } from '../commonStyleSheets';
import { HomeButton } from './HomeButton';
import { NextButton } from './NextButton';
import { FormattedMessage, useIntl } from 'react-intl';
import ScoreMessage from '../ScoreMessage';

const imageStyle = getTutorialImageStyle(elephant);

const headingFontSizes = { xs: 24, sm: 28, md: 32 };
const detailFontSizes = { xs: 16, sm: 20, md: 24 };

const Slide4 = ({ handleNextStep, currentTip }: SlideProps) => {
  const intl = useIntl();
  const unit = intl.formatMessage({
    id: 'app.unitkg',
    defaultMessage: 'kg',
    description: 'unit kg',
  });
  const questionScore = getScore(
    typeof currentTip === 'undefined' ? 0 : currentTip,
    10886
  );
  return (
    <Container className="tutorial-story tutorial-elephant-result">
      <TutorialHeader>
        <Typography
          fontSize={headingFontSizes}
          color="accent.main"
          textAlign="center"
          p={2}
        >
          {' '}
          {currentTip} {unit}?{' '}
          <Typography
            component="span"
            color="text.secondary"
            fontSize={headingFontSizes}
          >
            {questionScore === 0 && <ScoreMessage question="Slide4" scoreType="score.zero" />}
            {questionScore !== null &&
              questionScore > 0 &&
              questionScore < 40 && <ScoreMessage question="Slide4" scoreType="score.low" />}
            {questionScore !== null &&
              questionScore >= 40 &&
              questionScore < 80 && <ScoreMessage question="Slide4" scoreType="score.high" />}
            {questionScore !== null &&
              questionScore >= 80 &&
              questionScore < 95 && <ScoreMessage question="Slide4" scoreType="score.top" />}
          </Typography>
        </Typography>
      </TutorialHeader>
      <Box className="tutorial-image" sx={imageStyle} />
      <Typography
        className="tutorial-copy"
        fontSize={detailFontSizes}
        color="text.secondary"
        textAlign="center"
        py={4}
        px={3}
      >
        <FormattedMessage
          id="app.tutorial.slide.elemale"
          defaultMessage="The largest male elephant on record weighed "
          description="Tut4 elemale"
        />{' '}
        <Typography
          component="span"
          color="white"
          fontSize={detailFontSizes}
        >
          10 886
        </Typography>{' '}
        <FormattedMessage
          id="app.tutorial.slide.withers"
          defaultMessage="kg and his withers height was 3,96 meters. That made him a meter higher than an average african elephant!"
          description="Tut4 withers"
        />
      </Typography>
      <Box className="tutorial-actions" mt="auto" display="flex" justifyContent="space-between" width="100%">
        <HomeButton />
        <NextButton handleNextStep={handleNextStep} />
      </Box>
    </Container>
  );
};

export { Slide4 };
