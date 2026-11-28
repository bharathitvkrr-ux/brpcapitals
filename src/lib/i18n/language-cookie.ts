import type { Language } from "./types";

export const PUBLIC_LANGUAGE_COOKIE_NAME = "bt-language";
export const LANGUAGE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isLanguagePreference(
  value: string | undefined,
): value is Language {
  return value === "en" || value === "ta";
}
