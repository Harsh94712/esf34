// ─── useLanguage Hook ─────────────────────────────────────────────────────────
// Centralises language switching logic.
// Syncs i18next language with localStorage and the user's profile preference.

import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { Language } from '@/types';
import { STORAGE_KEYS } from '@/utils/constants';

interface UseLanguageReturn {
  language: Language;
  isHindi: boolean;
  isEnglish: boolean;
  toggleLanguage: () => void;
  setLanguage: (lang: Language) => void;
  t: ReturnType<typeof useTranslation>['t'];
}

export const useLanguage = (ns?: string | string[]): UseLanguageReturn => {
  const { t, i18n } = useTranslation(ns);

  const language = (i18n.language?.startsWith('hi') ? 'hi' : 'en') as Language;

  const setLanguage = useCallback(
    (lang: Language) => {
      void i18n.changeLanguage(lang);
      localStorage.setItem(STORAGE_KEYS.LANGUAGE, lang);
      // Update the HTML lang attribute for screen readers and Devanagari font application
      document.documentElement.setAttribute('lang', lang);
    },
    [i18n],
  );

  const toggleLanguage = useCallback(() => {
    setLanguage(language === 'en' ? 'hi' : 'en');
  }, [language, setLanguage]);

  return {
    language,
    isHindi: language === 'hi',
    isEnglish: language === 'en',
    toggleLanguage,
    setLanguage,
    t,
  };
};
