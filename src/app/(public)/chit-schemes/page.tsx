import { cookies } from "next/headers";
import type { Metadata } from "next";
import ChitSchemesPage from "../../../components/public/chit-schemes-page";
import { getTranslations } from "../../../lib/i18n";
import {
  isLanguagePreference,
  PUBLIC_LANGUAGE_COOKIE_NAME,
} from "../../../lib/i18n/language-cookie";

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies();
  const cookieValue = cookieStore.get(PUBLIC_LANGUAGE_COOKIE_NAME)?.value;
  const language = isLanguagePreference(cookieValue) ? cookieValue : "en";
  const t = getTranslations(language);

  return {
    title: t.schemePages.chit.metaTitle,
    description: t.schemePages.chit.metaDescription,
  };
}

export default function ChitSchemesRoute() {
  return <ChitSchemesPage />;
}
