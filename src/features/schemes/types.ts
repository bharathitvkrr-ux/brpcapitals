import type { Language } from "../../lib/i18n";

export type SchemeType = "kulukal" | "chit";

export type SchemeId =
  | "kulukal-250"
  | "kulukal-500"
  | "chit-1-lakh"
  | "chit-2-lakh"
  | "chit-5-lakh";

export type LocalizedSchemeName = Readonly<Record<Language, string>>;

export type KulukalScheme =
  | Readonly<{
      id: "kulukal-250";
      type: "kulukal";
      name: LocalizedSchemeName;
      durationWeeks: 48;
      weeklyPayment: "₹250";
      eligibleWinnerRewardOptions: readonly [
        Readonly<{ kind: "giftBox" }>,
        Readonly<{ kind: "prizeMoney"; amount: "₹1,000" }>,
      ];
      festivalWinnerReward: Readonly<{
        prizeMoney: "₹750";
        fullAmountPaidBack: true;
      }>;
    }>
  | Readonly<{
      id: "kulukal-500";
      type: "kulukal";
      name: LocalizedSchemeName;
      durationWeeks: 48;
      weeklyPayment: "₹500";
      eligibleWinnerRewardOptions: readonly [
        Readonly<{ kind: "giftBox" }>,
        Readonly<{ kind: "prizeMoney"; amount: "₹2,000" }>,
      ];
      festivalWinnerReward: Readonly<{
        prizeMoney: "₹1,500";
        fullAmountPaidBack: true;
      }>;
    }>;

export type ChitPendingDetail =
  | Readonly<{
      id: "monthWiseSchedule";
      includes: readonly [
        "paymentSchedule",
        "dividendDetails",
        "prizeMoneySchedule",
      ];
    }>
  | Readonly<{ id: "paymentSchedule" }>
  | Readonly<{ id: "duration" }>
  | Readonly<{ id: "dividendDetails" }>
  | Readonly<{ id: "prizeDetails" }>;

type OneLakhChitScheme = Readonly<{
  id: "chit-1-lakh";
  type: "chit";
  name: LocalizedSchemeName;
  monthlyPayment: "₹10,000";
  durationMonths: 10;
  pendingDetails: readonly [
    Extract<ChitPendingDetail, { id: "monthWiseSchedule" }>,
  ];
}>;

type TwoLakhChitScheme = Readonly<{
  id: "chit-2-lakh";
  type: "chit";
  name: LocalizedSchemeName;
  monthlyPayment?: never;
  durationMonths?: never;
  pendingDetails: readonly [
    Extract<ChitPendingDetail, { id: "paymentSchedule" }>,
    Extract<ChitPendingDetail, { id: "duration" }>,
    Extract<ChitPendingDetail, { id: "dividendDetails" }>,
    Extract<ChitPendingDetail, { id: "prizeDetails" }>,
  ];
}>;

type FiveLakhChitScheme = Readonly<{
  id: "chit-5-lakh";
  type: "chit";
  name: LocalizedSchemeName;
  monthlyPayment?: never;
  durationMonths?: never;
  pendingDetails: TwoLakhChitScheme["pendingDetails"];
}>;

export type ChitScheme =
  | OneLakhChitScheme
  | TwoLakhChitScheme
  | FiveLakhChitScheme;

export type Scheme = KulukalScheme | ChitScheme;
