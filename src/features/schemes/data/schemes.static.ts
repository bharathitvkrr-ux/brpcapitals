import type { ChitScheme, KulukalScheme, Scheme } from "../types";
import { formatRupees } from "../format-rupees";

function createChitScheme(
  scheme: Omit<
    Extract<ChitScheme, { id: "chit-50k" | "chit-1-lakh" | "chit-2-lakh" }>,
    "monthlyPayment"
  >,
): Extract<
  ChitScheme,
  { id: "chit-50k" | "chit-1-lakh" | "chit-2-lakh" }
> {
  return {
    ...scheme,
    monthlyPayment: formatRupees(scheme.monthlyBaseAmount),
  };
}

export const schemes: readonly Scheme[] = [
  {
    id: "kulukal-250",
    type: "kulukal",
    name: { en: "₹250 Kulukal", ta: "₹250 குலுக்கல்" },
    durationWeeks: 48,
    weeklyPayment: "₹250",
    eligibleWinnerRewardOptions: [
      { kind: "giftBox" },
      { kind: "prizeMoney", amount: "₹1,000" },
    ],
    festivalWinnerReward: {
      prizeMoney: "₹750",
      fullAmountPaidBack: true,
    },
  },
  {
    id: "kulukal-500",
    type: "kulukal",
    name: { en: "₹500 Kulukal", ta: "₹500 குலுக்கல்" },
    durationWeeks: 48,
    weeklyPayment: "₹500",
    eligibleWinnerRewardOptions: [
      { kind: "giftBox" },
      { kind: "prizeMoney", amount: "₹2,000" },
    ],
    festivalWinnerReward: {
      prizeMoney: "₹1,500",
      fullAmountPaidBack: true,
    },
  },
  createChitScheme({
    id: "chit-50k",
    type: "chit",
    name: {
      en: "₹50,000 Chit Scheme",
      ta: "₹50,000 சீட்டுத் திட்டம்",
    },
    chitValue: 50_000,
    durationMonths: 10,
    monthlyBaseAmount: 5_000,
    schedule: [
      {
        month: 1,
        payment: 5_000,
        dividend: 0,
        prizeMoney: 0,
        comparison: 5_000,
      },
      {
        month: 2,
        payment: 4_000,
        dividend: 1_000,
        prizeMoney: 36_500,
        comparison: 9_000,
      },
      {
        month: 3,
        payment: 4_125,
        dividend: 875,
        prizeMoney: 37_750,
        comparison: 13_125,
      },
      {
        month: 4,
        payment: 4_250,
        dividend: 750,
        prizeMoney: 39_000,
        comparison: 17_375,
      },
      {
        month: 5,
        payment: 4_375,
        dividend: 625,
        prizeMoney: 40_250,
        comparison: 21_750,
      },
      {
        month: 6,
        payment: 4_500,
        dividend: 500,
        prizeMoney: 42_000,
        comparison: 26_250,
      },
      {
        month: 7,
        payment: 4_625,
        dividend: 375,
        prizeMoney: 43_250,
        comparison: 30_875,
      },
      {
        month: 8,
        payment: 4_750,
        dividend: 250,
        prizeMoney: 44_500,
        comparison: 35_625,
      },
      {
        month: 9,
        payment: 4_875,
        dividend: 125,
        prizeMoney: 45_750,
        comparison: 40_500,
      },
      {
        month: 10,
        payment: 5_000,
        dividend: 0,
        prizeMoney: 47_500,
        comparison: 45_500,
      },
    ],
    totalAmountPaid: 45_500,
    totalAmountYouGet: 47_500,
    bonus: true,
    pendingDetails: [],
  }),
  createChitScheme({
    id: "chit-1-lakh",
    type: "chit",
    name: {
      en: "₹1,00,000 Chit Scheme",
      ta: "₹1,00,000 சீட்டுத் திட்டம்",
    },
    chitValue: 100_000,
    durationMonths: 10,
    monthlyBaseAmount: 10_000,
    schedule: [
      {
        month: 1,
        payment: 10_000,
        dividend: 0,
        prizeMoney: 0,
        comparison: 10_000,
      },
      {
        month: 2,
        payment: 8_000,
        dividend: 2_000,
        prizeMoney: 73_000,
        comparison: 18_000,
      },
      {
        month: 3,
        payment: 8_050,
        dividend: 1_950,
        prizeMoney: 73_500,
        comparison: 26_050,
      },
      {
        month: 4,
        payment: 8_250,
        dividend: 1_750,
        prizeMoney: 75_500,
        comparison: 34_300,
      },
      {
        month: 5,
        payment: 8_450,
        dividend: 1_550,
        prizeMoney: 77_500,
        comparison: 42_750,
      },
      {
        month: 6,
        payment: 8_650,
        dividend: 1_350,
        prizeMoney: 80_500,
        comparison: 51_400,
      },
      {
        month: 7,
        payment: 8_850,
        dividend: 1_150,
        prizeMoney: 82_500,
        comparison: 60_250,
      },
      {
        month: 8,
        payment: 9_200,
        dividend: 800,
        prizeMoney: 86_000,
        comparison: 69_450,
      },
      {
        month: 9,
        payment: 9_600,
        dividend: 400,
        prizeMoney: 90_000,
        comparison: 79_050,
      },
      {
        month: 10,
        payment: 10_000,
        dividend: 0,
        prizeMoney: 95_000,
        comparison: 89_050,
      },
    ],
    totalAmountPaid: 89_050,
    totalAmountYouGet: 95_000,
    bonus: true,
    pendingDetails: [],
  }),
  createChitScheme({
    id: "chit-2-lakh",
    type: "chit",
    name: {
      en: "₹2,00,000 Chit Scheme",
      ta: "₹2,00,000 சீட்டுத் திட்டம்",
    },
    chitValue: 200_000,
    durationMonths: 10,
    monthlyBaseAmount: 20_000,
    schedule: [
      {
        month: 1,
        payment: 20_000,
        dividend: 0,
        prizeMoney: 0,
        comparison: 20_000,
      },
      {
        month: 2,
        payment: 16_000,
        dividend: 4_000,
        prizeMoney: 146_000,
        comparison: 36_000,
      },
      {
        month: 3,
        payment: 16_100,
        dividend: 3_900,
        prizeMoney: 147_000,
        comparison: 52_100,
      },
      {
        month: 4,
        payment: 16_500,
        dividend: 3_500,
        prizeMoney: 151_000,
        comparison: 68_600,
      },
      {
        month: 5,
        payment: 16_900,
        dividend: 3_100,
        prizeMoney: 155_000,
        comparison: 85_500,
      },
      {
        month: 6,
        payment: 17_300,
        dividend: 2_700,
        prizeMoney: 161_000,
        comparison: 102_800,
      },
      {
        month: 7,
        payment: 17_700,
        dividend: 2_300,
        prizeMoney: 165_000,
        comparison: 120_500,
      },
      {
        month: 8,
        payment: 18_400,
        dividend: 1_600,
        prizeMoney: 172_000,
        comparison: 138_900,
      },
      {
        month: 9,
        payment: 19_200,
        dividend: 800,
        prizeMoney: 180_000,
        comparison: 158_100,
      },
      {
        month: 10,
        payment: 20_000,
        dividend: 0,
        prizeMoney: 190_000,
        comparison: 178_100,
      },
    ],
    totalAmountPaid: 178_100,
    totalAmountYouGet: 190_000,
    bonus: true,
    pendingDetails: [],
  }),
  {
    id: "chit-3-lakh",
    type: "chit",
    name: {
      en: "₹3,00,000 Chit Scheme",
      ta: "₹3,00,000 சீட்டுத் திட்டம்",
    },
    chitValue: 300_000,
  },
  {
    id: "chit-5-lakh",
    type: "chit",
    name: {
      en: "₹5,00,000 Chit Scheme",
      ta: "₹5,00,000 சீட்டுத் திட்டம்",
    },
    chitValue: 500_000,
  },
  {
    id: "chit-10-lakh",
    type: "chit",
    name: {
      en: "₹10,00,000 Chit Scheme",
      ta: "₹10,00,000 சீட்டுத் திட்டம்",
    },
    chitValue: 1_000_000,
  },
];

export const kulukalSchemes = schemes.filter(
  (scheme): scheme is KulukalScheme => scheme.type === "kulukal",
);

export const chitSchemes = schemes.filter(
  (scheme): scheme is ChitScheme => scheme.type === "chit",
);
