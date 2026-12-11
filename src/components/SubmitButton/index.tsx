import React from 'react';
import { animated, useSpring } from '@react-spring/web';
import Button, { ButtonProps } from '@mui/material/Button';
import Box from '@mui/material/Box';
import { defineMessage, FormattedMessage, useIntl } from 'react-intl';

const submitMessage = defineMessage({
  id: 'app.submitbutton',
  defaultMessage: 'Submit',
  description: 'Submitbutton',
});

const Circle = ({ value }: { value: number }) => (
  <Box
    sx={{
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      background: `conic-gradient(#000 0 ${value}%, transparent 0 100%)`,
    }}
  />
);

const AnimatedCircle = animated(Circle);

const AnimatedButton = ({ timeLimit, ...rest }: { timeLimit: number }) => {
  const intl = useIntl();
  const { value } = useSpring({
    from: { value: 1 },
    to: { value: 100 },
    config: { duration: timeLimit * 1000 },
  });

  return (
    <Button aria-label={intl.formatMessage(submitMessage)} {...rest}>
      <AnimatedCircle value={value} />
    </Button>
  );
};

const SubmitButton = ({
  timeLimit,
  ...rest
}: ButtonProps & { timeLimit?: number }) =>
  timeLimit > 0 ? (
    <AnimatedButton variant="contained" {...rest} timeLimit={timeLimit} />
  ) : (
    <Button variant="contained" {...rest}>
      <FormattedMessage {...submitMessage} />
    </Button>
  );

export { SubmitButton };
