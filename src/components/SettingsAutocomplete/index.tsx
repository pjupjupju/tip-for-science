import React from 'react';
import Autocomplete, { AutocompleteProps } from '@mui/material/Autocomplete';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';
import { grey } from '@mui/material/colors';

const slotProps = {
  paper: {
    sx: {
      backgroundColor: '#161616',
      color: grey[100],
      borderRadius: 0,
    },
  },
  listbox: {
    sx: {
      backgroundColor: '#161616',
      color: grey[100],
      '& .MuiAutocomplete-option': {
        color: grey[100],
        '&:hover': {
          backgroundColor: grey[900],
        },
        '&[aria-selected="true"]': {
          backgroundColor: grey[900],
        },
        '&[aria-selected="true"].Mui-focused': {
          backgroundColor: grey[900],
        },
        '&.Mui-focused': {
          backgroundColor: grey[900],
        },
        '&.Mui-focusVisible': {
          backgroundColor: grey[900],
        },
      },
    },
  },
};

const autocompleteStyles = {
  mb: 1,
  '& .MuiOutlinedInput-root': {
    backgroundColor: '#161616',
    color: grey[100],
    borderRadius: 0,
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: 'white',
      borderWidth: '1px',
      borderRadius: 0,
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: 'white',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'white',
    },
  },
  '& .MuiOutlinedInput-input': {
    borderRadius: 0,
    padding: '8px 10px',
    '&::placeholder': {
      color: grey[100],
      opacity: 1,
    },
  },
  '& .MuiAutocomplete-popupIndicator': {
    color: grey[100],
  },
  '& .MuiAutocomplete-clearIndicator': {
    color: grey[100],
  },
};

type SettingsAutocompleteProps<Option> = Omit<
  AutocompleteProps<Option, false, boolean, false>,
  'renderInput' | 'sx' | 'slotProps'
> & {
  placeholder?: string;
};

export function SettingsAutocomplete<Option>({
  loading,
  placeholder,
  ...props
}: SettingsAutocompleteProps<Option>) {
  return (
    <Autocomplete
      {...props}
      loading={loading}
      sx={autocompleteStyles}
      slotProps={slotProps}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={placeholder}
          variant="outlined"
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading && <CircularProgress color="inherit" size={16} />}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
    />
  );
}
