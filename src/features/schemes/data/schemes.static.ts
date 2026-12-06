import type { ChitScheme, KulukalScheme, Scheme } from "../types";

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
  {
    id: "chit-1-lakh",
    type: "chit",
    name: { en: "₹1 lakh Chit Scheme", ta: "₹1 லட்சம் சீட்டுத் திட்டம்" },
    monthlyPayment: "₹10,000",
    durationMonths: 10,
    pendingDetails: [
      {
        id: "monthWiseSchedule",
        includes: [
          "paymentSchedule",
          "dividendDetails",
          "prizeMoneySchedule",
        ],
      },
    ],
  },
  {
    id: "chit-2-lakh",
    type: "chit",
    name: { en: "₹2 lakh Chit Scheme", ta: "₹2 லட்சம் சீட்டுத் திட்டம்" },
    pendingDetails: [
      { id: "paymentSchedule" },
      { id: "duration" },
      { id: "dividendDetails" },
      { id: "prizeDetails" },
    ],
  },
  {
    id: "chit-5-lakh",
    type: "chit",
    name: { en: "₹5 lakh Chit Scheme", ta: "₹5 லட்சம் சீட்டுத் திட்டம்" },
    pendingDetails: [
      { id: "paymentSchedule" },
      { id: "duration" },
      { id: "dividendDetails" },
      { id: "prizeDetails" },
    ],
  },
];

export const kulukalSchemes = schemes.filter(
  (scheme): scheme is KulukalScheme => scheme.type === "kulukal",
);

export const chitSchemes = schemes.filter(
  (scheme): scheme is ChitScheme => scheme.type === "chit",
);
