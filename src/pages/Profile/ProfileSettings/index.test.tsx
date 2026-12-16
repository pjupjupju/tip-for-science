import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { fireEvent, getAllByRole, getByRole, queryByRole } from '@testing-library/dom';
import { IntlProvider } from 'react-intl';
import { Link, MemoryRouter, Route, Routes } from 'react-router-dom';
import csMessages from '../../../translations/cs.json';
import { UserRole } from '../../../types';
import { SignUp } from '../../SignUp';
import { ProfileSettings } from '.';

const user = {
  id: 'user',
  email: 'test@example.com',
  slug: 'test',
  role: UserRole.player,
  language: 'en',
  nationality: 'US',
};
const mockSignUp = jest.fn().mockResolvedValue({
  data: { signUp: { viewer: { user } } },
});
const mockUpdateUser = jest.fn();

jest.mock('@apollo/client', () => ({
  ...(jest.requireActual('@apollo/client') as object),
  useMutation: (document) => [
    document === jest.requireActual('../../../gql/signUpMutation').SIGN_UP_MUTATION
      ? mockSignUp
      : mockUpdateUser,
    { loading: false },
  ],
  useQuery: () => ({
    data: { getLanguages: [{ id: 'en', lang: 'en', label: 'English' }] },
  }),
}));

beforeEach(() => {
  mockUpdateUser.mockReset().mockResolvedValue({ data: { updateUser: true } });
});

test('nationality uses the language picker style and keeps the opt-out first', async () => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  try {
    await act(async () => root.render(
      <IntlProvider locale="en">
        <MemoryRouter>
          <ProfileSettings user={user} />
        </MemoryRouter>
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

test('a successful save after signup counts down in the active language and returns home once', async () => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  jest.useFakeTimers();
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);

  try {
    await act(async () => root.render(
      <IntlProvider locale="cs" messages={csMessages}>
        <MemoryRouter initialEntries={['/signup']}>
          <Routes>
            <Route path="/signup" element={<SignUp />} />
            <Route path="/profile/profile" element={<ProfileSettings user={user} />} />
            <Route path="/" element={<Link to="/profile/profile">Profil</Link>} />
          </Routes>
        </MemoryRouter>
      </IntlProvider>
    ));

    await act(async () => {
      fireEvent.change(getByRole(container, 'textbox', { name: 'E-mail' }), {
        target: { value: user.email },
      });
      fireEvent.change(container.querySelector('#password'), { target: { value: 'password' } });
      fireEvent.change(container.querySelector('#confirmPassword'), { target: { value: 'password' } });
      fireEvent.click(getByRole(container, 'button', { name: 'Vytvořit' }));
    });

    const save = getByRole(container, 'button', { name: 'Uložit' });
    await act(async () => { fireEvent.click(getByRole(container, 'radio', { name: 'Žena' })); });
    mockUpdateUser.mockRejectedValueOnce(new Error('Save failed'));
    await act(async () => { fireEvent.click(save); });
    expect(queryByRole(container, 'status')).toBeNull();

    await act(async () => { fireEvent.click(save); });
    expect(mockUpdateUser).toHaveBeenLastCalledWith({ variables: { gender: 'woman' } });
    expect(getByRole(container, 'status').textContent).toBe('Přechod do hlavního menu za 3…');
    act(() => { jest.advanceTimersByTime(1000); });
    expect(getByRole(container, 'status').textContent).toBe('Přechod do hlavního menu za 2…');
    act(() => { jest.advanceTimersByTime(1000); });
    expect(getByRole(container, 'status').textContent).toBe('Přechod do hlavního menu za 1…');
    act(() => { jest.advanceTimersByTime(1000); });

    await act(async () => { fireEvent.click(getByRole(container, 'link', { name: 'Profil' })); });
    await act(async () => { fireEvent.click(getByRole(container, 'radio', { name: 'Žena' })); });
    await act(async () => { fireEvent.click(getByRole(container, 'button', { name: 'Uložit' })); });
    expect(mockUpdateUser).toHaveBeenCalledTimes(3);
    expect(queryByRole(container, 'status')).toBeNull();
  } finally {
    act(() => root.unmount());
    container.remove();
    jest.useRealTimers();
  }
});

test('new users can continue with the optional fields blank', async () => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);

  try {
    await act(async () => root.render(
      <IntlProvider locale="en">
        <MemoryRouter initialEntries={[{ pathname: '/profile/profile', state: { newProfileUserId: user.id } }]}>
          <ProfileSettings user={user} />
        </MemoryRouter>
      </IntlProvider>
    ));

    await act(async () => { fireEvent.click(getByRole(container, 'button', { name: 'Save' })); });

    expect(mockUpdateUser).not.toHaveBeenCalled();
    expect(getByRole(container, 'status').textContent).toBe('Continuing to the main menu in 3…');
  } finally {
    act(() => root.unmount());
    container.remove();
  }
});
