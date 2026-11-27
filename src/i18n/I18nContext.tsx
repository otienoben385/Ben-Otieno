import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { LanguageCode } from '../utils/travelLogic';
import {
  getTranslations,
  LANGUAGE_STORAGE_KEY,
  resolveLanguageCode,
  type TranslationDictionary,
} from './translations';

interface I18nContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: TranslationDictionary;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function detectInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';

  const params = new URLSearchParams(window.location.search);
  const queryLang = params.get('lang');
  if (queryLang) {
    return resolveLanguageCode(queryLang);
  }

  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored) {
      return resolveLanguageCode(stored);
    }
  } catch {
    // Ignore storage read errors in restricted contexts.
  }

  if (typeof navigator !== 'undefined' && navigator.language) {
    return resolveLanguageCode(navigator.language);
  }

  return 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(detectInitialLanguage);

  const setLanguage = useCallback((nextLang: LanguageCode) => {
    setLanguageState(resolveLanguageCode(nextLang));
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage write errors in restricted contexts.
    }
  }, [language]);

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      setLanguage,
      t: getTranslations(language),
    }),
    [language, setLanguage]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      language: 'en',
      setLanguage: () => {},
      t: getTranslations('en'),
    };
  }
  return ctx;
}
