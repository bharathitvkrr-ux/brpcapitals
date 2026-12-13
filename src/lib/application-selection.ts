import { plans } from "../features/plans/data/plans.static";
import type { Plan } from "../features/plans/types";
import { schemes } from "../features/schemes/data/schemes.static";
import type { Scheme } from "../features/schemes/types";

export type ResolvedApplicationSelection =
  | { type: "plan"; plan: Plan }
  | { type: "scheme"; scheme: Scheme };

export type ApplicationSelectionResult =
  | { selection: ResolvedApplicationSelection }
  | { fieldError: "plan" | "scheme" };

export function resolveApplicationSelection(input: {
  applicationType?: unknown;
  planId?: unknown;
  schemeId?: unknown;
}): ApplicationSelectionResult {
  if (input.applicationType === "scheme") {
    if (input.planId !== undefined || typeof input.schemeId !== "string") {
      return { fieldError: "scheme" };
    }

    const scheme = schemes.find(
      (candidate) => candidate.id === input.schemeId,
    );
    return scheme
      ? { selection: { type: "scheme", scheme } }
      : { fieldError: "scheme" };
  }

  if (input.applicationType !== undefined && input.applicationType !== "plan") {
    return { fieldError: "plan" };
  }
  if (input.schemeId !== undefined) {
    return { fieldError: "scheme" };
  }

  const planId = typeof input.planId === "string" ? input.planId.trim() : "";
  const plan = plans.find((candidate) => candidate.id === planId);
  return plan
    ? { selection: { type: "plan", plan } }
    : { fieldError: "plan" };
}

export function createSchemeSnapshot(scheme: Scheme) {
  const identity = {
    id: scheme.id,
    type: scheme.type,
    name: { en: scheme.name.en, ta: scheme.name.ta },
  };

  if (scheme.type === "kulukal") {
    return {
      ...identity,
      durationWeeks: scheme.durationWeeks,
      weeklyPayment: scheme.weeklyPayment,
      eligibleWinnerRewardOptions: scheme.eligibleWinnerRewardOptions.map(
        (option) => ({ ...option }),
      ),
      festivalWinnerReward: { ...scheme.festivalWinnerReward },
    };
  }

  return {
    ...identity,
    chitValue: scheme.chitValue,
    ...("monthlyPayment" in scheme && scheme.monthlyPayment
      ? { monthlyPayment: scheme.monthlyPayment }
      : {}),
    ...("durationMonths" in scheme && scheme.durationMonths
      ? { durationMonths: scheme.durationMonths }
      : {}),
    ...("pendingDetails" in scheme
      ? {
          pendingDetails: scheme.pendingDetails.map((detail) => ({
            id: detail.id,
            ...("includes" in detail ? { includes: [...detail.includes] } : {}),
          })),
        }
      : {}),
  };
}
