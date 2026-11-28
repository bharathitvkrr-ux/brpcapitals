"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  LANGUAGE_COOKIE_MAX_AGE,
  PUBLIC_LANGUAGE_COOKIE_NAME,
} from "../../lib/i18n/language-cookie";
import type { Language } from "../../lib/i18n/types";

type PublicLanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
};

const PublicLanguageContext =
  createContext<PublicLanguageContextValue | null>(null);

export function PublicLanguageProvider({
  children,
  fontClassName,
  initialLanguage,
}: Readonly<{
  children: ReactNode;
  fontClassName: string;
  initialLanguage: Language;
}>) {
  const router = useRouter();
  const [language, setLanguageState] = useState(initialLanguage);

  const setLanguage = useCallback(
    (nextLanguage: Language) => {
      setLanguageState(nextLanguage);
      const secureAttribute =
        window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${PUBLIC_LANGUAGE_COOKIE_NAME}=${nextLanguage}; Path=/; Max-Age=${LANGUAGE_COOKIE_MAX_AGE}; SameSite=Lax${secureAttribute}`;
      router.refresh();
    },
    [router],
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const contextValue = useMemo(
    () => ({ language, setLanguage }),
    [language, setLanguage],
  );

  return (
    <PublicLanguageContext.Provider value={contextValue}>
      <div className={`public-site ${fontClassName}`} lang={language}>
        {children}
      </div>
    </PublicLanguageContext.Provider>
  );
}

export function usePublicLanguage() {
  const context = useContext(PublicLanguageContext);

  if (!context) {
    throw new Error(
      "usePublicLanguage must be used within PublicLanguageProvider",
    );
  }

  return context;
}
