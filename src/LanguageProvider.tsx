import React, { createContext, useContext, useEffect } from 'react';
import { IntlProvider } from 'react-intl';
import arMessages from './translations/ar.json';
import aryMessages from './translations/ary.json';
import bgMessages from './translations/bg.json';
import cebMessages from './translations/ceb.json';
import csMessages from './translations/cs.json';
import deMessages from './translations/de.json';
import elMessages from './translations/el.json';
import esMessages from './translations/es.json';
import frMessages from './translations/fr.json';
import huMessages from './translations/hu.json';
import idMessages from './translations/id.json';
import itMessages from './translations/it.json';
import jaMessages from './translations/ja.json';
import koMessages from './translations/ko.json';
import nlMessages from './translations/nl.json';
import plMessages from './translations/pl.json';
import seMessages from './translations/se.json';
import skMessages from './translations/sk.json';
import { useQuery } from '@apollo/client';
import { AUTH_QUERY } from './gql/authQuery';
import {
  DEFAULT_LANGUAGE,
  getUserLanguage,
  SupportedLanguage,
} from './language';

declare global {
  interface Window {
    __INITIAL_LANGUAGE__?: string;
  }
}

export { DEFAULT_LANGUAGE } from './language';

const messages: Record<
  Exclude<SupportedLanguage, 'en'>,
  Record<string, string>
> = {
  ar: arMessages,
  ary: aryMessages,
  bg: bgMessages,
  ceb: cebMessages,
  cs: csMessages,
  de: deMessages,
  el: elMessages,
  es: esMessages,
  fr: frMessages,
  hu: huMessages,
  id: idMessages,
  it: itMessages,
  ja: jaMessages,
  ko: koMessages,
  nl: nlMessages,
  pl: plMessages,
  se: seMessages,
  sk: skMessages,
};

interface LanguageProviderProps {
  children: React.ReactNode;
  serverLanguage?: string;
}

interface LanguageContextValue {
  language: string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const getInitialLanguage = (serverLanguage?: string): SupportedLanguage => {
  if (serverLanguage) {
    return getUserLanguage(serverLanguage);
  }

  if (typeof window !== 'undefined' && window.__INITIAL_LANGUAGE__) {
    return getUserLanguage(window.__INITIAL_LANGUAGE__);
  }

  return DEFAULT_LANGUAGE;
};

const LanguageProvider = ({
  serverLanguage,
  children,
}: LanguageProviderProps) => {
  const { data } = useQuery(AUTH_QUERY, { fetchPolicy: 'cache-first' });
  const user = data?.viewer?.user;
  const language = user
    ? getUserLanguage(user.language)
    : getInitialLanguage(serverLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language }}>
      <IntlProvider
        locale={language}
        defaultLocale={DEFAULT_LANGUAGE}
        messages={
          language === DEFAULT_LANGUAGE ? undefined : messages[language]
        }
      >
        {children}
      </IntlProvider>
    </LanguageContext.Provider>
  );
};

const useLanguage = (): LanguageContextValue => {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }

  return context;
};

export { LanguageProvider, useLanguage };
