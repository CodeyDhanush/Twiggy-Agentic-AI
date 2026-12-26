import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LANGUAGE,
  getLanguageMeta,
  isIndianLanguageCode,
  type IndianLanguageCode,
  type LanguageMeta,
} from "../i18n/languages";
import { translate, type TranslationPack } from "../i18n/translations";

const STORAGE_KEY = "twiggy_language";

interface LanguageContextValue {
  language: IndianLanguageCode;
  meta: LanguageMeta;
  setLanguage: (code: IndianLanguageCode) => void;
  t: (key: keyof TranslationPack, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<IndianLanguageCode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isIndianLanguageCode(saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return DEFAULT_LANGUAGE;
  });

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((code: IndianLanguageCode) => {
    setLanguageState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // ignore
    }
  }, []);

  const meta = useMemo(() => getLanguageMeta(language), [language]);

  const t = useCallback(
    (key: keyof TranslationPack, vars?: Record<string, string | number>) =>
      translate(language, key, vars),
    [language]
  );

  const value = useMemo(
    () => ({ language, meta, setLanguage, t }),
    [language, meta, setLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
