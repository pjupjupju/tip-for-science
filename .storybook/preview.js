import React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import GlobalStyles from '@mui/material/GlobalStyles';
import { MockedProvider } from '@apollo/client/testing';
import { MemoryRouter } from 'react-router-dom';
import { AUTH_QUERY } from '../src/gql/authQuery';
import { LanguageProvider } from '../src/LanguageProvider';
import { globalStyleRules, muiTheme } from '../src/theme';
import '../src/index.css';

export const parameters = {
  actions: { argTypesRegex: '^on[A-Z].*' },
  viewport: {
    viewports: Object.fromEntries(
      [[320, 568], [360, 640], [390, 844], [430, 932], [568, 320], [667, 375]].map(
        ([width, height]) => [
          `mobile-${width}`,
          {
            name: `${width} × ${height}`,
            styles: { width: `${width}px`, height: `${height}px` },
            type: 'mobile',
          },
        ]
      )
    ),
  },
  layout: 'fullscreen',
};

const authMock = {
  request: { query: AUTH_QUERY },
  result: { data: { viewer: { user: null } } },
  maxUsageCount: Infinity,
};

const globalStyles = <GlobalStyles styles={globalStyleRules} />;

const wrapper = (storyFn) => (
  <MemoryRouter>
    <MockedProvider mocks={[authMock]}>
      <LanguageProvider>
        <ThemeProvider theme={muiTheme}>
          {globalStyles}
          {storyFn()}
        </ThemeProvider>
      </LanguageProvider>
    </MockedProvider>
  </MemoryRouter>
);

export const decorators = [wrapper];
