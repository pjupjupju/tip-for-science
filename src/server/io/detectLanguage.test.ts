/** @jest-environment node */
import { detectLanguage } from './detectLanguage';

const originalFetch = global.fetch;
const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});
afterEach(() => { global.fetch = originalFetch; });

test('IP suggestion takes precedence over the stored cookie fallback', async () => {
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({ country: 'CZ' }),
  });
  expect(await detectLanguage('127.0.0.1', { fallbackLanguage: 'pl' })).toEqual(
    { country: 'CZ', language: 'cs' }
  );
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test('all shipped languages can be selected from IP, including the Swedish alias', async () => {
  fetchMock
    .mockResolvedValueOnce({ ok: true, json: async () => ({ country: 'DE' }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ country: 'SE' }) });

  expect(await detectLanguage('german-ip')).toEqual({
    country: 'DE',
    language: 'de',
  });
  expect(await detectLanguage('swedish-ip')).toEqual({
    country: 'SE',
    language: 'se',
  });
});

test('a preferred non-English browser language wins, while English leaves IP detection in charge', async () => {
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({ country: 'DE' }),
  });

  expect(
    await detectLanguage('german-ip', {
      acceptLanguage: 'pl-PL,pl;q=0.9,en;q=0.8',
    })
  ).toEqual({ country: 'DE', language: 'pl' });
  expect(
    await detectLanguage('german-ip', {
      acceptLanguage: 'en-US,en;q=0.9,pl;q=0.8',
    })
  ).toEqual({ country: 'DE', language: 'de' });
});

test('failed lookup falls back to the stored language or English', async () => {
  fetchMock.mockRejectedValue(new Error('Unavailable'));
  expect(await detectLanguage('127.0.0.1', { fallbackLanguage: 'pl' })).toEqual(
    { country: 'N/A', language: 'pl' }
  );
  expect(await detectLanguage('127.0.0.1')).toEqual({
    country: 'N/A',
    language: 'en',
  });
});
