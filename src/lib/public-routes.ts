const SCHEME_LANDING_PATHS = new Set(["/kulukal", "/chit-schemes"]);

export function isSchemeLandingPath(pathname: string | null): boolean {
  if (!pathname) {
    return false;
  }

  const normalizedPath = pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;

  return SCHEME_LANDING_PATHS.has(normalizedPath);
}
