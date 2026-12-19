import React, { createContext, useContext, useEffect, useState } from 'react';

export type SiteLang = 'bn' | 'en';

interface SitePrefsValue {
  lang: SiteLang;
  setLang: (lang: SiteLang) => void;
}

const SitePrefsContext = createContext<SitePrefsValue | null>(null);

const STORAGE_KEY = 'tarif_enterprise_lang';

export function SitePrefsProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<SiteLang>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'en' ? 'en' : 'bn';
    } catch {
      return 'bn';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  }, [lang]);

  const setLang = (next: SiteLang) => setLangState(next);

  return (
    <SitePrefsContext.Provider value={{ lang, setLang }}>
      {children}
    </SitePrefsContext.Provider>
  );
}

export function useSitePrefs() {
  const ctx = useContext(SitePrefsContext);
  if (!ctx) {
    throw new Error('useSitePrefs must be used inside SitePrefsProvider');
  }
  return ctx;
}
