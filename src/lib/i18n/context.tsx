"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { en, type TranslationDict } from "./en";
import { hi } from "./hi";
import type { Language, ThemeMode } from "@/lib/types";

interface AppPreferencesContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: TranslationDict;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  resolvedTheme: "light" | "dark";
}

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null);

const LANG_KEY = "solar_lang";
const THEME_KEY = "solar_theme";

function applyThemeClass(mode: ThemeMode): "light" | "dark" {
  if (typeof window === "undefined") return "light";
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = mode === "system" ? (prefersDark ? "dark" : "light") : mode;
  document.documentElement.classList.toggle("dark", resolved === "dark");
  return resolved;
}

export function AppPreferencesProvider({
  children,
  initialLanguage = "en",
  initialTheme = "system",
}: {
  children: React.ReactNode;
  initialLanguage?: Language;
  initialTheme?: ThemeMode;
}) {
  const [lang, setLangState] = useState<Language>(initialLanguage);
  const [theme, setThemeState] = useState<ThemeMode>(initialTheme);
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    try {
      const savedLang = window.localStorage.getItem(LANG_KEY) as Language | null;
      if (savedLang === "en" || savedLang === "hi") {
        setLangState(savedLang);
        document.documentElement.lang = savedLang;
      } else {
        document.documentElement.lang = initialLanguage;
      }
      const savedTheme = window.localStorage.getItem(THEME_KEY) as ThemeMode | null;
      const effectiveTheme: ThemeMode =
        savedTheme === "light" || savedTheme === "dark" || savedTheme === "system"
          ? savedTheme
          : initialTheme;
      setThemeState(effectiveTheme);
      setResolvedTheme(applyThemeClass(effectiveTheme));
    } catch {
      setResolvedTheme(applyThemeClass(initialTheme));
    }
  }, [initialLanguage, initialTheme]);

  useEffect(() => {
    if (theme !== "system") return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => setResolvedTheme(applyThemeClass("system"));
    mql.addEventListener("change", listener);
    return () => mql.removeEventListener("change", listener);
  }, [theme]);

  const setLang = (next: Language) => {
    setLangState(next);
    document.documentElement.lang = next;
    try {
      window.localStorage.setItem(LANG_KEY, next);
      document.cookie = `${LANG_KEY}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore storage errors
    }
  };

  const setTheme = (next: ThemeMode) => {
    setThemeState(next);
    setResolvedTheme(applyThemeClass(next));
    try {
      window.localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  return (
    <AppPreferencesContext.Provider
      value={{
        lang,
        setLang,
        t: lang === "hi" ? hi : en,
        theme,
        setTheme,
        resolvedTheme,
      }}
    >
      {children}
    </AppPreferencesContext.Provider>
  );
}

export function usePrefs(): AppPreferencesContextValue {
  const ctx = useContext(AppPreferencesContext);
  if (!ctx) {
    throw new Error("usePrefs must be used inside AppPreferencesProvider");
  }
  return ctx;
}
