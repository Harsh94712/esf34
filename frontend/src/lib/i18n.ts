// ─── i18n Configuration ───────────────────────────────────────────────────────
// react-i18next with browser language detection.
// Locale files are loaded lazily from /public/locales/* via i18next-http-backend.
// Fallback is always English so no string is ever empty.

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';
import { STORAGE_KEYS } from '@/utils/constants';

void i18n
  // Load translation files from /public/locales/{lng}/{ns}.json
  .use(HttpBackend)
  // Detect language from: localStorage → navigator → htmlTag
  .use(LanguageDetector)
  // Wire into React
  .use(initReactI18next)
  .init({
    // Supported languages
    supportedLngs: ['en', 'hi'],
    fallbackLng: 'en',

    // Default namespace
    defaultNS: 'common',
    ns: ['common', 'auth', 'chat', 'mood', 'dashboard', 'recommendations', 'errors'],

    // Backend: where to load JSON files from
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },

    // Detection order and cache settings
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      lookupLocalStorage: STORAGE_KEYS.LANGUAGE,
      caches: ['localStorage'],
    },

    interpolation: {
      // React already escapes output — no need for i18next to double-escape
      escapeValue: false,
    },

    // Don't suspend while loading — show fallback instead
    react: {
      useSuspense: false,
    },
  });

export default i18n;
