import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  DEFAULT_SITE_SETTINGS,
  type SiteSettings,
} from '../types/site-settings';

export type SiteLang = 'bn' | 'en';

interface SitePrefsValue {
  lang: SiteLang;
  setLang: (lang: SiteLang) => void;
  siteSettings: SiteSettings;
  setSiteSettings: (next: SiteSettings) => void;
  refreshSiteSettings: () => Promise<void>;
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

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(
    DEFAULT_SITE_SETTINGS
  );

  const refreshSiteSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      if (!res.ok) return;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return;
      const data = (await res.json()) as { settings?: Partial<SiteSettings> };
      if (data?.settings) {
        setSiteSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...data.settings,
        });
      }
    } catch {
      // Keep default settings if endpoint is temporarily unavailable
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  }, [lang]);

  useEffect(() => {
    refreshSiteSettings();
  }, [refreshSiteSettings]);

  const setLang = (next: SiteLang) => setLangState(next);

  return (
    <SitePrefsContext.Provider
      value={{
        lang,
        setLang,
        siteSettings,
        setSiteSettings,
        refreshSiteSettings,
      }}
    >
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
