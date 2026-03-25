"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";

type Locale = "en" | "ar";

interface LocaleContextType {
  locale: Locale;
  toggleLocale: () => void;
  t: (en: string, ar?: string) => string;
  dir: "ltr" | "rtl";
}

const LocaleContext = createContext<LocaleContextType>({
  locale: "en",
  toggleLocale: () => {},
  t: (en) => en,
  dir: "ltr",
});

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
    const saved = localStorage.getItem("mawj-locale") as Locale | null;
    if (saved === "ar" || saved === "en") {
      setLocale(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    localStorage.setItem("mawj-locale", locale);
  }, [locale]);

  const toggleLocale = useCallback(() => {
    setLocale((prev) => (prev === "en" ? "ar" : "en"));
  }, []);

  const t = useCallback(
    (en: string, ar?: string) => {
      if (locale === "ar" && ar) return ar;
      return en;
    },
    [locale]
  );

  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <LocaleContext.Provider value={{ locale, toggleLocale, t, dir }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  return useContext(LocaleContext);
}
