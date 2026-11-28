import { en } from "./en";
import { ta } from "./ta";
import type { Language } from "./types";

export type { Language } from "./types";

export const translations = { en, ta } as const;

export function getTranslations(language: Language) {
  return translations[language];
}
