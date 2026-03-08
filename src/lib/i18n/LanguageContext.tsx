import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import { translations, type Lang, type TranslationSection } from "./translations";

interface LanguageContextType {
  lang: Lang;
  setLang: (l: Lang) => void;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "fr",
  setLang: () => {},
});

const STORAGE_KEY = "brandid_lang";

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "en" || stored === "fr") return stored;
    } catch {}
    return "fr";
  });

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {}
    // Update html lang attribute
    document.documentElement.lang = l;
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

/**
 * useT(section) — returns a translator function for a specific section
 * Fallback: if key is missing in current lang, returns FR value
 *
 * Usage:
 *   const t = useT("auth")
 *   <h1>{t("login_title")}</h1>
 */
export function useT<S extends TranslationSection>(section: S) {
  const { lang } = useContext(LanguageContext);

  return useCallback(
    (key: string): string => {
      const sectionData = translations[lang]?.[section] as Record<string, string> | undefined;
      if (sectionData && key in sectionData) return sectionData[key];
      // Fallback to FR
      const frSection = translations.fr[section] as Record<string, string>;
      if (frSection && key in frSection) return frSection[key];
      return key;
    },
    [lang, section]
  );
}

/**
 * useLang() — returns { lang, setLang, isFR, isEN }
 */
export function useLang() {
  const { lang, setLang } = useContext(LanguageContext);
  return {
    lang,
    setLang,
    isFR: lang === "fr",
    isEN: lang === "en",
  };
}
