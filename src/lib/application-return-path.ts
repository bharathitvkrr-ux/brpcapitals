export type ApplicationReturnPath = "/plans" | "/kulukal" | "/chit-schemes";

export function resolveApplicationReturnPath(
  applicationType: unknown,
  schemeType: unknown,
): ApplicationReturnPath | null {
  if (applicationType === "scheme") {
    if (schemeType === "kulukal") {
      return "/kulukal";
    }
    if (schemeType === "chit") {
      return "/chit-schemes";
    }
    return null;
  }

  return applicationType === undefined || applicationType === "plan"
    ? "/plans"
    : null;
}

export function isApplicationReturnPath(
  value: unknown,
): value is ApplicationReturnPath {
  return (
    value === "/plans" || value === "/kulukal" || value === "/chit-schemes"
  );
}
