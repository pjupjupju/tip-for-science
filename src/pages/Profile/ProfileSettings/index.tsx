import React, { useEffect, useMemo, useState } from 'react';
import { useMutation } from '@apollo/client';
import { Controller, useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { FormattedMessage, useIntl } from 'react-intl';
import * as Yup from 'yup';

import { LanguageSelector } from '../../../components/LanguageSelector';
import { SettingsAutocomplete } from '../../../components/SettingsAutocomplete';
import {
  labelStyles,
  settingInputStyles,
} from '../../../components/commonStyleSheets';
import { useYupValidationResolver } from '../../../helpers';
import { UPDATE_USER_MUTATION, updateUserRefetchOptions } from '../../../gql';
import {
  getNationalityOptions,
  NATIONALITY_NOT_DISCLOSED,
} from '../../../helpers/nationality';
import { User } from '../../../types';

enum Genders {
  man = 'man',
  woman = 'woman',
  enby = 'enby',
  other = 'other',
}

const getOtherGender = (gender: string) =>
  gender == null ? '' : Genders.other;

const otherGenderInputStyles = { ...settingInputStyles, mt: 2, width: '100%' };
const radioLabelStyles = { color: 'white', cursor: 'pointer' };
const radioStyles = {
  padding: 0,
  '&:hover': { backgroundColor: 'transparent' },
  color: 'grey.500',

  '&.Mui-checked': {
    color: 'primary.main',
  },
};
const alertStyles = { backgroundColor: '#15de46' };
const submitButtonStyles = { flex: 1, color: 'white' };

const ProfileSettings = ({ user }: { user: User | null }) => {
  const intl = useIntl();
  const navigate = useNavigate();
  const { pathname, search, hash, state } = useLocation();
  const isNewProfile = state?.newProfileUserId === user.id;
  const [secondsUntilHome, setSecondsUntilHome] = useState<number | null>(null);
  const isContinuing = secondsUntilHome !== null;
  const nationalityOptions = useMemo(
    () => [
      {
        code: NATIONALITY_NOT_DISCLOSED,
        name: intl.formatMessage({
          id: 'app.settings.menu.nationality.undisclosed',
          defaultMessage: 'Prefer not to disclose',
          description: 'Option to withhold nationality',
        }),
      },
      ...getNationalityOptions(intl.locale),
    ],
    [intl]
  );
  const nationality =
    nationalityOptions.find(({ code }) => code === user.nationality) ??
    nationalityOptions[0];
  const placeholder = intl.formatMessage({
    id: 'app.settings.menu.specifygender',
    defaultMessage: 'specify (if you like)',
    description: 'specify gender',
  });
  const validationSchema = Yup.object().shape({
    age: Yup.number()
      .notRequired()
      .min(18)
      .max(120)
      .nullable()
      .transform((value) => (!!value ? value : undefined)),
    gender: Yup.string()
      .notRequired()
      .nullable()
      .transform((value) => (!!value ? value : undefined)),
    otherGender: Yup.string().notRequired(),
  });

  const isStandardGender = [Genders.man, Genders.woman, Genders.enby].includes(
    user.gender as Genders
  );
  const initialAge = user.age?.toString() || '';
  const initialGender = isStandardGender
    ? user.gender
    : getOtherGender(user.gender);
  const initialOtherGender = isStandardGender ? '' : user.gender || '';
  const [log, setLog] = useState<boolean | undefined>();
  const [errors, setErrors] = useState<Array<{ error: string }>>([]);
  const resolver = useYupValidationResolver(validationSchema, setErrors);
  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty, isSubmitting },
  } = useForm({
    resolver,
    defaultValues: {
      age: initialAge,
      gender: initialGender,
      otherGender: initialOtherGender,
    },
  });
  const watchGender = watch('gender');

  const [updateUser, { loading, error }] = useMutation(UPDATE_USER_MUTATION, {
    ...updateUserRefetchOptions,
    onCompleted: ({ updateUser }) => setLog(updateUser),
  });

  useEffect(() => {
    if (!log) return;
    const timer = setTimeout(() => setLog(false), 5000);
    return () => clearTimeout(timer);
  }, [log]);

  useEffect(() => {
    if (secondsUntilHome === null) return;

    if (isNewProfile) {
      navigate({ pathname, search, hash }, { replace: true });
      return;
    }

    const timer = setTimeout(() => {
      if (secondsUntilHome === 1) {
        navigate('/', { replace: true });
      } else {
        setSecondsUntilHome(secondsUntilHome - 1);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [hash, isNewProfile, navigate, pathname, search, secondsUntilHome]);

  const onSubmit = async (values: {
    age?: string;
    gender?: string;
    otherGender?: string;
  }) => {
    if (isContinuing) return;
    setErrors([]);
    let changeSet = {};

    if (typeof values.age !== 'undefined') {
      changeSet = { ...changeSet, age: parseInt(values.age) };
    }
    if (values.gender != null) {
      changeSet = {
        ...changeSet,
        gender:
          values.gender === Genders.other
            ? values.otherGender
            : values.gender,
      };
    }

    try {
      if (!isNewProfile || Object.keys(changeSet).length > 0) {
        const { data } = await updateUser({ variables: changeSet });
        if (data?.updateUser !== true) return;
      }
    } catch {
      return;
    }
    reset({
      age:
        typeof values.age === 'undefined' ? initialAge : String(values.age),
      gender: values.gender ?? initialGender,
      otherGender: values.otherGender ?? initialOtherGender,
    });
    if (isNewProfile) setSecondsUntilHome(3);
  };

  const onLanguageChange = (language?: string) => {
    if (language && language !== user.language) {
      updateUser({ variables: { language } }).catch(() => undefined);
    }
  };

  const onNationalityChange = (nationality: string) => {
    updateUser({ variables: { nationality } }).catch(() => undefined);
  };

  return (
    <Stack
      width="100%"
      flexGrow={1}
      direction="column"
      boxSizing="border-box"
      px={2}
    >
      <Typography color="text.secondary" my={2}>
        <FormattedMessage
          id="app.settings.menu.anon"
          defaultMessage="All data will be anonymized before evaluation."
          description="Anon text"
        />
      </Typography>
      <InputLabel htmlFor="language" sx={labelStyles}>
        <FormattedMessage
          id="app.settings.menu.language"
          defaultMessage="Language"
          description="Language label"
        />
      </InputLabel>
      <LanguageSelector
        value={user.language}
        onChange={onLanguageChange}
        disabled={loading || isSubmitting || isContinuing}
      />
      <InputLabel htmlFor="nationality" sx={labelStyles}>
        <FormattedMessage
          id="app.settings.menu.nationality"
          defaultMessage="Nationality"
          description="Nationality label"
        />
      </InputLabel>
      <SettingsAutocomplete
        id="nationality"
        options={nationalityOptions}
        value={nationality}
        getOptionKey={(option) => option.code}
        getOptionLabel={(option) => option.name}
        onChange={(_, option) => onNationalityChange(option.code)}
        disabled={loading || isSubmitting || isContinuing}
        disableClearable
      />

      <Stack
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        flexGrow={1}
        direction="column"
      >
        <Typography
          color="text.secondary"
          fontSize={18}
          fontWeight={600}
          mt={1}
        >
          <FormattedMessage
            id="app.settings.menu.otherinfo"
            defaultMessage="Additional (voluntary) info"
            description="Otherinfo text"
          />
        </Typography>

        <Box my={3}>
          <InputLabel htmlFor="gender" sx={labelStyles}>
            <FormattedMessage
              id="app.settings.menu.gender"
              defaultMessage="I am..."
              description="Gender label"
            />
          </InputLabel>
          <Controller
            name="gender"
            control={control}
            render={({ field }) => (
              <RadioGroup
                name={field.name}
                value={field.value ?? ''}
                onChange={(_, value) => field.onChange(value)}
              >
                <Stack direction="row" alignItems="center" gap={1}>
                  <Radio
                    {...register('gender')}
                    id="woman"
                    value="woman"
                    disabled={isContinuing}
                    sx={radioStyles}
                  />
                  <InputLabel htmlFor="woman" sx={radioLabelStyles}>
                    <FormattedMessage
                      id="app.settings.menu.woman"
                      defaultMessage="Woman"
                      description="Woman label"
                    />
                  </InputLabel>
                </Stack>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Radio
                    {...register('gender')}
                    id="man"
                    value="man"
                    disabled={isContinuing}
                    sx={radioStyles}
                  />
                  <InputLabel htmlFor="man" sx={radioLabelStyles}>
                    <FormattedMessage
                      id="app.settings.menu.man"
                      defaultMessage="Man"
                      description="Man label"
                    />
                  </InputLabel>
                </Stack>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Radio
                    {...register('gender')}
                    id="enby"
                    value="enby"
                    disabled={isContinuing}
                    sx={radioStyles}
                  />
                  <InputLabel htmlFor="enby" sx={radioLabelStyles}>
                    <FormattedMessage
                      id="app.settings.menu.nonbinary"
                      defaultMessage="Nonbinary"
                      description="Nonbinary label"
                    />
                  </InputLabel>
                </Stack>
                <Stack direction="row" alignItems="center" gap={1}>
                  <Radio
                    {...register('gender')}
                    id="other"
                    value="other"
                    disabled={isContinuing}
                    sx={radioStyles}
                  />
                  <InputLabel htmlFor="other" sx={radioLabelStyles}>
                    <FormattedMessage
                      id="app.settings.menu.othergender"
                      defaultMessage="Other (feel free to specify):"
                      description="Othergender label"
                    />
                  </InputLabel>
                </Stack>
              </RadioGroup>
            )}
          />
          {watchGender === Genders.other && (
            <OutlinedInput
              placeholder={placeholder}
              sx={otherGenderInputStyles}
              disabled={isContinuing}
              {...register('otherGender')}
            />
          )}
        </Box>
        <InputLabel htmlFor="age" sx={labelStyles}>
          <FormattedMessage
            id="app.settings.menu.age"
            defaultMessage="Age:"
            description="Age label"
          />
        </InputLabel>
        <OutlinedInput
          id="age"
          type="number"
          min={18}
          max={120}
          sx={settingInputStyles}
          disabled={isContinuing}
          {...register('age')}
        />

        {errors.length > 0 && (
          <Box>
            {errors.map((item, index) => (
              <Typography color="red" key={`error-${index}`}>
                {item.error}
              </Typography>
            ))}
          </Box>
        )}
        {error && (
          <Typography role="alert" color="error">
            <FormattedMessage
              id="app.settings.menu.saveError"
              defaultMessage="Could not save your settings. Try again."
            />
          </Typography>
        )}

        <Stack mt="auto" direction="column" width="100%" mb={2} position="relative">
          {log === true && !isContinuing && (
            <Stack
              direction="row"
              px={3}
              mb={2}
              height="39px"
              sx={alertStyles}
              alignItems="center"
            >
              <Typography>
                <FormattedMessage
                  id="app.settings.menu.saved"
                  defaultMessage="✓ Settings updated"
                  description="Settingsupdated label"
                />
              </Typography>
            </Stack>
          )}
          <Button
            type="submit"
            variant="contained"
            sx={submitButtonStyles}
            disabled={
              (!isDirty && !isNewProfile) || isSubmitting || loading || isContinuing
            }
          >
            <FormattedMessage
              id="app.settings.menu.save"
              defaultMessage="Save"
              description="Save label"
            />
          </Button>
          <Snackbar
            open={isContinuing}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            sx={{ position: 'absolute', bottom: { xs: '100%', sm: '100%' }, mb: 1.5 }}
            slotProps={{
              content: {
                role: 'status',
                sx: { justifyContent: 'center', textAlign: 'center' },
              },
            }}
            message={
              <FormattedMessage
                id="app.settings.menu.continuingHome"
                defaultMessage="Continuing to the main menu in {seconds, number}…"
                description="Countdown before returning home after signup"
                values={{ seconds: secondsUntilHome }}
              />
            }
          />
        </Stack>
      </Stack>
    </Stack>
  );
};

export { ProfileSettings };
