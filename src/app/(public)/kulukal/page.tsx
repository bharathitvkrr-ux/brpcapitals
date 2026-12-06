import { cookies } from "next/headers";
import type { Metadata } from "next";
import KulukalPage from "../../../components/public/kulukal-page";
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
    title: t.schemePages.kulukal.metaTitle,
    description: t.schemePages.kulukal.metaDescription,
  };
}

export default function KulukalRoute() {
  return <KulukalPage />;
}
