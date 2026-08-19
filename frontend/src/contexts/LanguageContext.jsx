import React, { createContext, useContext, useState, useCallback } from 'react';
import en from '../locales/en';
import hi from '../locales/hi';
import bn from '../locales/bn';
import mr from '../locales/mr';
import gu from '../locales/gu';
import ta from '../locales/ta';
import te from '../locales/te';
import kn from '../locales/kn';
import ml from '../locales/ml';
import or_ from '../locales/or';
import pa from '../locales/pa';
import as_ from '../locales/as';

const LANG_STORAGE_KEY = 'nirman_drishti_lang';

export const LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা' },
  { code: 'mr', label: 'Marathi', nativeLabel: 'मराठी' },
  { code: 'gu', label: 'Gujarati', nativeLabel: 'ગુજરાતી' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ' },
  { code: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം' },
  { code: 'or', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ' },
  { code: 'pa', label: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ' },
  { code: 'as', label: 'Assamese', nativeLabel: 'অসমীয়া' },
];

const LOCALE_MAP = { en, hi, bn, mr, gu, ta, te, kn, ml, or: or_, pa, as: as_ };

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [langCode, setLangCode] = useState(() => {
    return localStorage.getItem(LANG_STORAGE_KEY) || 'en';
  });

  const locale = LOCALE_MAP[langCode] || en;

  const t = useCallback((key) => {
    return locale[key] ?? en[key] ?? key;
  }, [locale]);

  const setLanguage = useCallback((code) => {
    setLangCode(code);
    localStorage.setItem(LANG_STORAGE_KEY, code);
  }, []);

  return (
    <LanguageContext.Provider value={{ langCode, setLanguage, t, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}

export default LanguageContext;
