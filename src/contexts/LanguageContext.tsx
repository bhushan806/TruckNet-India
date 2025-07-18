// src/contexts/LanguageContext.tsx
"use client";

import React, { createContext, useState, useEffect, type ReactNode, useCallback } from 'react';
import enTranslations from '@/locales/en.json';
import hiTranslations from '@/locales/hi.json';
import mrTranslations from '@/locales/mr.json';

type Language = 'en' | 'hi' | 'mr';

interface LanguageContextType {
  language: Language;
  changeLanguage: (lang: Language) => void;
  t: (key: string, replacements?: Record<string, string | number>) => string;
  translationsLoading: boolean;
}

const translationsData: Record<Language, any> = {
  en: enTranslations,
  hi: hiTranslations,
  mr: mrTranslations,
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');
  const [currentTranslations, setCurrentTranslations] = useState<Record<string, string>>(translationsData.en);
  const [translationsLoading, setTranslationsLoading] = useState(true);

  useEffect(() => {
    const storedLanguage = localStorage.getItem('trucknet-language') as Language | null;
    if (storedLanguage && ['en', 'hi', 'mr'].includes(storedLanguage)) {
      setLanguage(storedLanguage);
      setCurrentTranslations(translationsData[storedLanguage]);
    } else {
      // Default to English if no stored language or invalid
      setCurrentTranslations(translationsData.en);
    }
    setTranslationsLoading(false);
  }, []);

  const changeLanguage = useCallback((lang: Language) => {
    if (lang === language) return;
    setTranslationsLoading(true);
    setLanguage(lang);
    setCurrentTranslations(translationsData[lang]);
    localStorage.setItem('trucknet-language', lang);
    setTranslationsLoading(false);
  }, [language]);

  const t = useCallback((key: string, replacements?: Record<string, string | number>): string => {
    let translation = currentTranslations[key] || key; // Fallback to key if not found
    if (replacements) {
      Object.keys(replacements).forEach(placeholder => {
        translation = translation.replace(`{${placeholder}}`, String(replacements[placeholder]));
      });
    }
    return translation;
  }, [currentTranslations]);

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t, translationsLoading }}>
      {children}
    </LanguageContext.Provider>
  );
}

export default LanguageContext;
