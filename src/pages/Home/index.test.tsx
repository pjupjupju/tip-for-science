import React from 'react';
import { act } from 'react-dom/test-utils';
import { createRoot } from 'react-dom/client';
import { fireEvent, getByRole, queryByRole } from '@testing-library/dom';
import {
  ApolloClient,
  ApolloLink,
  ApolloProvider,
  InMemoryCache,
  Observable,
  useQuery,
} from '@apollo/client';
import { MemoryRouter } from 'react-router-dom';
import { AUTH_QUERY } from '../../gql/authQuery';
import { LanguageProvider } from '../../LanguageProvider';
import { Home } from '.';

function HomeWithAccount() {
  const { data } = useQuery(AUTH_QUERY);
  return <Home user={data?.viewer.user} onLogOut={() => undefined} />;
}

test('switching to English refreshes the account and hides the shortcut', async () => {
  (globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.body.appendChild(document.createElement('div'));
  const root = createRoot(container);
  const account = {
    __typename: 'User', id: 'user', email: 'test@example.com', slug: 'test',
    role: 'player', score: 0, createdAt: '2026-01-01', updatedAt: '2026-01-01',
    age: null, gender: null, language: 'pl', nationality: 'PL',
    isQuestionnaireActive: false, nextQuestionnaireAfterQuestion: null, ipipBundle: [],
  };
  const updateAccount = jest.fn(({ language }) => { account.language = language; });
  const client = new ApolloClient({
    cache: new InMemoryCache(),
    link: new ApolloLink((operation) => new Observable((observer) => {
      if (operation.operationName === 'AuthQuery') {
        observer.next({ data: { viewer: { __typename: 'Viewer', user: { ...account } } } });
      } else {
        updateAccount(operation.variables);
        observer.next({ data: { updateUser: true } });
      }
      observer.complete();
    })),
  });

  try {
    await act(async () => root.render(
      <ApolloProvider client={client}>
        <MemoryRouter>
          <LanguageProvider>
            <HomeWithAccount />
          </LanguageProvider>
        </MemoryRouter>
      </ApolloProvider>
    ));

    expect(getByRole(container, 'button', { name: 'Wyloguj' })).toBeTruthy();
    const shortcut = getByRole(container, 'button', { name: 'Switch to English' });
    await act(async () => { fireEvent.click(shortcut); });

    expect(updateAccount).toHaveBeenCalledWith({ language: 'en' });
    expect(getByRole(container, 'button', { name: 'Log out' })).toBeTruthy();
    expect(queryByRole(container, 'button', { name: 'Switch to English' })).toBeNull();
    expect(document.documentElement.lang).toBe('en');
  } finally {
    act(() => root.unmount());
    client.stop();
    container.remove();
  }
});
