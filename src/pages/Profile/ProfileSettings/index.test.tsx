import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { fireEvent, getAllByRole, getByRole } from '@testing-library/dom';
import { IntlProvider } from 'react-intl';
import { UserRole } from '../../../types';
import { ProfileSettings } from '.';

const mockUpdateUser = jest.fn().mockResolvedValue({});

jest.mock('@apollo/client', () => ({
  ...(jest.requireActual('@apollo/client') as object),
  useMutation: () => [mockUpdateUser, { loading: false }],
  useQuery: () => ({
    data: { getLanguages: [{ id: 'en', lang: 'en', label: 'English' }] },
  }),
}));

test('nationality uses the language picker style and keeps the opt-out first', async () => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  const user = {
    id: 'user',
    email: 'test@example.com',
    slug: 'test',
    role: UserRole.player,
    language: 'en',
    nationality: 'US',
  };

  try {
    await act(async () => root.render(
      <IntlProvider locale="en">
        <ProfileSettings user={user} />
      </IntlProvider>
    ));

    const language = getByRole(container, 'combobox', { name: 'Language' });
    const nationality = getByRole(container, 'combobox', { name: 'Nationality' }) as HTMLInputElement;
    const languageField = language.closest('.MuiOutlinedInput-root');
    const nationalityField = nationality.closest('.MuiOutlinedInput-root');
    expect(nationality.closest('.MuiAutocomplete-root')).not.toBeNull();
    expect(nationalityField.className).toBe(languageField.className);
    expect(nationality.value).toBe('United States');

    await act(async () => { fireEvent.mouseDown(nationality); });
    const optOut = getAllByRole(document.body, 'option')[0];
    expect(optOut.textContent).toBe('Prefer not to disclose');
    await act(async () => { fireEvent.click(optOut); });

    expect(mockUpdateUser).toHaveBeenCalledWith({ variables: { nationality: 'undisclosed' } });
  } finally {
    act(() => root.unmount());
    container.remove();
  }
});
