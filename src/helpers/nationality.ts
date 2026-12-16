import countries from '../server/io/enums/countries.json';

export const NATIONALITY_NOT_DISCLOSED = 'undisclosed';
export const nationalityCodes = Object.keys(countries);

export function getDefaultNationality(country?: string): string {
  const code = country?.trim().toUpperCase();
  return nationalityCodes.includes(code) ? code : NATIONALITY_NOT_DISCLOSED;
}

const regionLocales = { ary: 'ar', se: 'sv' };

export function getNationalityOptions(language: string) {
  const locale = regionLocales[language] || language;
  const names = new Intl.DisplayNames(locale, { type: 'region', fallback: 'none' });
  const collator = new Intl.Collator(locale);

  return nationalityCodes
    .map((code) => ({ code, name: names.of(code) ?? countries[code].name }))
    .sort((a, b) => collator.compare(a.name, b.name));
}
