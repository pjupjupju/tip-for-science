import React, { useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { SettingsAutocomplete } from '../SettingsAutocomplete';
import { GET_LANGUAGES_QUERY } from '../../gql';
import { LanguageOption } from '../../types';

type LanguageSelectorProps = {
  value?: string;
  onChange: (language?: string) => void;
  disabled?: boolean;
  placeholder?: string;
};

type GetLanguagesResponse = {
  getLanguages: LanguageOption[];
};

const languageFlags = {
  ar: '🇸🇦',
  ary: '🇲🇦',
  bg: '🇧🇬',
  ceb: '🇵🇭',
  cs: '🇨🇿',
  de: '🇩🇪',
  el: '🇬🇷',
  en: '🇬🇧',
  es: '🇪🇸',
  fr: '🇫🇷',
  hu: '🇭🇺',
  id: '🇮🇩',
  it: '🇮🇹',
  ja: '🇯🇵',
  ko: '🇰🇷',
  nl: '🇳🇱',
  pl: '🇵🇱',
  se: '🇸🇪',
  sk: '🇸🇰',
};

function LanguageSelector({
  value,
  onChange,
  disabled = false,
  placeholder = 'language',
}: LanguageSelectorProps) {
  const { data, loading } = useQuery<GetLanguagesResponse>(GET_LANGUAGES_QUERY);
  const options = data?.getLanguages || [];

  const selectedOption = useMemo(
    () => options.find((option) => option.lang === value) || null,
    [options, value]
  );

  return (
    <SettingsAutocomplete
      id="language"
      placeholder={placeholder}
      options={options}
      value={selectedOption}
      onChange={(_, option) => onChange(option?.lang)}
      getOptionLabel={(option) => `${languageFlags[option.lang] || '🌐'} ${option.label}`}
      isOptionEqualToValue={(option, selected) => option.id === selected.id}
      freeSolo={false}
      disabled={disabled}
      loading={loading}
    />
  );
}

export { LanguageSelector };
