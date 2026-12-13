import type { Language } from "../../lib/i18n";

export type SchemeType = "kulukal" | "chit";

export type SchemeId =
  | "kulukal-250"
  | "kulukal-500"
  | "chit-50k"
  | "chit-1-lakh"
  | "chit-2-lakh"
  | "chit-3-lakh"
  | "chit-5-lakh"
  | "chit-10-lakh";

export type LocalizedSchemeName = Readonly<Record<Language, string>>;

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

export type ChitScheduleRow = Readonly<{
  month: number;
  payment: number;
  dividend: number;
  prizeMoney: number;
  comparison: number;
}>;

type ChitScheduleRowForMonth<Month extends number> = Readonly<
  Omit<ChitScheduleRow, "month"> & { month: Month }
>;

export type TenMonthChitSchedule = readonly [
  ChitScheduleRowForMonth<1>,
  ChitScheduleRowForMonth<2>,
  ChitScheduleRowForMonth<3>,
  ChitScheduleRowForMonth<4>,
  ChitScheduleRowForMonth<5>,
  ChitScheduleRowForMonth<6>,
  ChitScheduleRowForMonth<7>,
  ChitScheduleRowForMonth<8>,
  ChitScheduleRowForMonth<9>,
  ChitScheduleRowForMonth<10>,
];

export type ExistingChitScheme = Readonly<{
  id: "chit-50k" | "chit-1-lakh" | "chit-2-lakh";
  type: "chit";
  name: LocalizedSchemeName;
  chitValue: number;
  durationMonths: 10;
  monthlyBaseAmount: number;
  monthlyPayment: string;
  schedule: TenMonthChitSchedule;
  totalAmountPaid: number;
  totalAmountYouGet: number;
  bonus: true;
  pendingDetails: readonly ChitPendingDetail[];
}>;

export type ApplicationOnlyChitScheme = Readonly<{
  id: "chit-3-lakh" | "chit-5-lakh" | "chit-10-lakh";
  type: "chit";
  name: LocalizedSchemeName;
  chitValue: number;
}>;

export type ChitScheme = ExistingChitScheme | ApplicationOnlyChitScheme;

export type Scheme = KulukalScheme | ChitScheme;
