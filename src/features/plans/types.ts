import type { Language } from "../../lib/i18n";

export type PlanCategory = "weekly" | "monthly";

export type Plan = {
  readonly id: string;
  readonly category: PlanCategory;
  readonly name: Readonly<Record<Language, string>>;
  readonly amount: string;
  readonly duration: Readonly<Record<Language, string>>;
  readonly total: string;
  readonly advertised: string;
};
