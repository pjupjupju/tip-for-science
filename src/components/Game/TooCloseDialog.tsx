import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { Container, containerXpadding } from '../Container';
import { TranslucentBox } from '../TranslucentBox';
import { FormattedMessage } from 'react-intl';

const TooCloseDialog = ({
  onGuessed,
  onKnewIt,
}: {
  onGuessed: Function;
  onKnewIt: Function;
}) => {
  const handleClickGuessed = () => {
    onGuessed();
  };
  const handleClickKnewIt = () => {
    onKnewIt();
  };

  return (
    <TranslucentBox>
      <Container noPadding>
        <Box
          display="flex"
          height="100%"
          px={containerXpadding}
          sx={{ overflowY: 'auto' }}
        >
          <Box
            m="auto"
            width="100%"
            maxWidth={560}
            p={{ xs: 2, sm: 3 }}
            boxSizing="border-box"
            sx={{
              bgcolor: 'rgba(0, 0, 0, 0.65)',
              borderRadius: 2,
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55)',
            }}
          >
            <Typography
              variant="body1"
              fontWeight={500}
              textAlign="center"
              color="white"
            >
              <FormattedMessage
                id="app.game.tooclose"
                defaultMessage="Wow! That was REALLY close! Did you actually know the correct answer, or did you just make an amazing guess?"
                description="Too close"
              />
              <br />
              <FormattedMessage
                id="app.game.closedontworry"
                defaultMessage="Don't worry, this won't affect your score, but it helps us with data analysis. :)"
                description="Don't worry"
              />
            </Typography>
            <Box
              display="flex"
              flexWrap="wrap"
              justifyContent="space-between"
              gap={1}
              mt={2}
              sx={{ '& > .MuiButton-root': { flexGrow: { xs: 1, sm: 0 } } }}
            >
              <Button variant="contained" onClick={handleClickGuessed}>
                <FormattedMessage
                  id="app.game.guessed"
                  defaultMessage="I guessed"
                  description="Guessed"
                />
              </Button>
              <Button variant="contained" onClick={handleClickKnewIt}>
                <FormattedMessage
                  id="app.game.knew"
                  defaultMessage="I knew"
                  description="Knew"
                />
              </Button>
            </Box>
          </Box>
        </Box>
      </Container>
    </TranslucentBox>
  );
};

export { TooCloseDialog };
