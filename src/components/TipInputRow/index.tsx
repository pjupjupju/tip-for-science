import React, { KeyboardEventHandler, Ref } from 'react';
import { defineMessage, FormattedMessage, useIntl } from 'react-intl';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { SubmitButton } from '../SubmitButton';

export const tipPlaceholder = defineMessage({
  id: 'app.yourtip',
  defaultMessage: 'your tip',
  description: 'Yourtip placeholder',
});

interface TipInputRowProps {
  inputRef: Ref<HTMLInputElement>;
  onKeyDown: KeyboardEventHandler<HTMLInputElement>;
  onSubmit: () => void;
  unit?: string;
  timeLimit?: number;
}

const labelStyles = {
  color: 'white',
  flexShrink: 0,
  fontSize: { xs: 14, sm: 16 },
  whiteSpace: 'nowrap',
};

const rowGap = { xs: 1, sm: 1.5 };
const unitStyles = {
  color: 'white',
  fontSize: { xs: 14, sm: 16 },
  minWidth: 0,
};

const inputStyles = {
  color: 'white',
  flex: '1 0 64px',
  minWidth: 0,
  height: 44,
  borderRadius: 0,
  input: {
    px: { xs: 1, sm: 1.5 },
    '&::placeholder': { color: 'white', opacity: 0.8 },
  },
  '& .MuiOutlinedInput-notchedOutline, &:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: 'white',
  },
};

const submitStyles = {
  flexShrink: 0,
  minWidth: 44,
  minHeight: 44,
  px: { xs: 1.25, sm: 2 },
  whiteSpace: 'nowrap',
};

export const TipInputRow = ({
  inputRef,
  onKeyDown,
  onSubmit,
  unit,
  timeLimit,
}: TipInputRowProps) => {
  const intl = useIntl();

  return (
    <Stack
      direction="row"
      flexWrap="nowrap"
      alignItems="center"
      gap={rowGap}
      py={1}
    >
      <InputLabel htmlFor="tip" sx={labelStyles}>
        <FormattedMessage id="app.tip" defaultMessage="tip:" description="Tip" />
      </InputLabel>
      <OutlinedInput
        id="tip"
        name="tip"
        type="number"
        size="small"
        inputRef={inputRef}
        inputProps={unit ? { 'aria-describedby': 'tip-unit' } : undefined}
        onKeyDown={onKeyDown}
        placeholder={intl.formatMessage(tipPlaceholder)}
        sx={inputStyles}
      />
      {unit && (
        <Typography
          id="tip-unit"
          noWrap
          title={unit}
          sx={unitStyles}
        >
          {unit}
        </Typography>
      )}
      <SubmitButton onClick={onSubmit} timeLimit={timeLimit} sx={submitStyles} />
    </Stack>
  );
};
