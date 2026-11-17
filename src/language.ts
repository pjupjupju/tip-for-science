export const DEFAULT_LANGUAGE = 'en';

export const SUPPORTED_LANGUAGES = [
  'ar',
  'ary',
  'bg',
  'ceb',
  'cs',
  'de',
  'el',
  'en',
  'es',
  'fr',
  'hu',
  'id',
  'it',
  'ja',
  'ko',
  'nl',
  'pl',
  'se',
  'sk',
] as const;

export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number];

const languageAliases = { sv: 'se' };

function getSupportedLanguage(
  language?: string | null
): SupportedLanguage | undefined {
  const code = language?.trim().toLowerCase().split(/[-_]/)[0];
  const normalized = languageAliases[code] || code;
  return SUPPORTED_LANGUAGES.includes(normalized as SupportedLanguage)
    ? (normalized as SupportedLanguage)
    : undefined;
}

function getBrowserLanguage(
  acceptLanguage?: string
): SupportedLanguage | undefined {
  const preferred = acceptLanguage
    ?.split(',')
    .map((value, index) => {
      const [language, ...parameters] = value.trim().split(';');
      const qualityValue = parameters
        .find((parameter) => parameter.trim().startsWith('q='))
        ?.trim()
        .slice(2);
      const quality = qualityValue == null ? 1 : Number(qualityValue);

      return { language: getSupportedLanguage(language), quality, index };
    })
    .filter(({ language, quality }) => language && quality > 0)
    .sort((a, b) => b.quality - a.quality || a.index - b.index)[0]?.language;

  return preferred === DEFAULT_LANGUAGE ? undefined : preferred;
}

export function resolveLanguage(
  countryLanguage?: string,
  acceptLanguage?: string,
  fallbackLanguage?: string
): SupportedLanguage {
  return (
    getBrowserLanguage(acceptLanguage) ||
    getSupportedLanguage(countryLanguage) ||
    getSupportedLanguage(fallbackLanguage) ||
    DEFAULT_LANGUAGE
  );
}

export const getUserLanguage = (language?: string | null) =>
  getSupportedLanguage(language) || DEFAULT_LANGUAGE;
