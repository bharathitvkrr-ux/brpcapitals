import { cookies } from "next/headers";
import type { Metadata } from "next";
import { Manrope, Noto_Sans_Tamil } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import SiteFooter from "../../components/public/site-footer";
import SiteHeader from "../../components/public/site-header";
import { PublicLanguageProvider } from "../../components/public/public-language-provider";
import {
  isLanguagePreference,
  PUBLIC_LANGUAGE_COOKIE_NAME,
} from "../../lib/i18n/language-cookie";
import { getTranslations, type Language } from "../../lib/i18n";
import { siteConfig } from "../../lib/site-config";
import "./public-site.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--bt-font-manrope",
  display: "swap",
});

const notoSansTamil = Noto_Sans_Tamil({
  subsets: ["latin", "tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--bt-font-noto-sans-tamil",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const language = await getInitialLanguage();
  const t = getTranslations(language);

  return {
    title: {
      default: siteConfig.brand.name,
      template: `%s | ${siteConfig.brand.name}`,
    },
    description: t.metadata.description,
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default function PublicLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <Suspense fallback={null}>
      <PublicShell>{children}</PublicShell>
    </Suspense>
  );
}

async function PublicShell({ children }: Readonly<{ children: ReactNode }>) {
  const initialLanguage = await getInitialLanguage();

  return (
    <PublicLanguageProvider
      initialLanguage={initialLanguage}
      fontClassName={`${manrope.variable} ${notoSansTamil.variable}`}
    >
      <SiteHeader />
      {children}
      <SiteFooter />
    </PublicLanguageProvider>
  );
}

async function getInitialLanguage(): Promise<Language> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(PUBLIC_LANGUAGE_COOKIE_NAME)?.value;
  return isLanguagePreference(cookieValue) ? cookieValue : "en";
}
