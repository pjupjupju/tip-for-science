import { resolveLanguage } from '../../language';
import { countries } from './enums';

interface DetectLanguageOptions {
  acceptLanguage?: string;
  fallbackLanguage?: string;
}

export async function detectLanguage(
  ip: string,
  { acceptLanguage, fallbackLanguage }: DetectLanguageOptions = {}
) {
  try {
    const response = await fetch(
      `https://api.country.is/${encodeURIComponent(ip)}`,
      {
        signal: AbortSignal.timeout(3000),
      }
    );
    if (!response.ok) throw new Error('Country lookup failed');
    const result = await response.json();
    const country =
      typeof result.country === 'string' ? result.country.toUpperCase() : 'N/A';
    const detectedLanguage = countries[country]?.language;
    return {
      country,
      language: resolveLanguage(
        detectedLanguage,
        acceptLanguage,
        fallbackLanguage
      ),
    };
  } catch {
    return {
      country: 'N/A',
      language: resolveLanguage(undefined, acceptLanguage, fallbackLanguage),
    };
  }
}
