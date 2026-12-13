import mongoose, { InferSchemaType, Model, Schema } from "mongoose";

export const APPLICATION_STATUS = "PENDING" as const;

const notificationSchema = new Schema(
  {
    status: {
      type: String,
      enum: [
        "NOT_ATTEMPTED",
        "SENDING",
        "SENT",
        "FAILED",
        "UNKNOWN",
        "NOT_APPLICABLE",
      ],
      default: "NOT_ATTEMPTED",
      required: true,
    },
    attemptedAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
    lastError: { type: String, default: null, maxlength: 500 },
    attemptCount: { type: Number, default: 0, min: 0, required: true },
    nextAttemptAt: { type: Date, default: null },
  },
  { _id: false },
);

const schemeRewardOptionSchema = new Schema(
  {
    kind: { type: String, enum: ["giftBox", "prizeMoney"], required: true },
    amount: { type: String },
  },
  { _id: false },
);

const schemePendingDetailSchema = new Schema(
  {
    id: {
      type: String,
      enum: [
        "monthWiseSchedule",
        "paymentSchedule",
        "duration",
        "dividendDetails",
        "prizeDetails",
      ],
      required: true,
    },
    includes: {
      type: [String],
      enum: ["paymentSchedule", "dividendDetails", "prizeMoneySchedule"],
      default: undefined,
    },
  },
  { _id: false },
);

const festivalWinnerRewardSchema = new Schema(
  {
    prizeMoney: { type: String, required: true },
    fullAmountPaidBack: { type: Boolean, required: true },
  },
  { _id: false },
);

const selectedPlanSchema = new Schema(
  {
    id: { type: String, required: true },
    category: { type: String, enum: ["weekly", "monthly"], required: true },
    name: {
      en: { type: String, required: true },
      ta: { type: String, required: true },
    },
    amount: { type: String, required: true },
    duration: {
      en: { type: String, required: true },
      ta: { type: String, required: true },
    },
    total: { type: String, required: true },
    advertised: { type: String, required: true },
  },
  { _id: false },
);

const selectedSchemeSchema = new Schema(
  {
    id: { type: String, required: true, maxlength: 64 },
    type: { type: String, enum: ["kulukal", "chit"], required: true },
    name: {
      en: { type: String, required: true },
      ta: { type: String, required: true },
    },
    durationWeeks: { type: Number, min: 1 },
    weeklyPayment: { type: String },
    eligibleWinnerRewardOptions: {
      type: [schemeRewardOptionSchema],
      default: undefined,
    },
    festivalWinnerReward: {
      type: festivalWinnerRewardSchema,
      default: undefined,
    },
    monthlyPayment: { type: String },
    durationMonths: { type: Number, min: 1 },
    chitValue: { type: Number, min: 1 },
    pendingDetails: {
      type: [schemePendingDetailSchema],
      default: undefined,
    },
  },
  { _id: false },
);

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const indianMobilePattern = /^[6-9]\d{9}$/;
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const applicationSchema = new Schema(
  {
    applicationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      match: /^BT-[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/,
    },
    submissionKey: {
      type: String,
      required: true,
      unique: true,
      index: true,
      match: uuidPattern,
    },
    applicant: {
      name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
      },
      email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,
        match: emailPattern,
      },
      phone: {
        type: String,
        required: true,
        trim: true,
        match: indianMobilePattern,
      },
      address: {
        type: String,
        required: true,
        trim: true,
        minlength: 5,
        maxlength: 500,
      },
    },
    applicationType: {
      type: String,
      enum: ["plan", "scheme"],
    },
    selectedPlan: {
      type: selectedPlanSchema,
      required: function (this: { applicationType?: string }) {
        return this.applicationType !== "scheme";
      },
    },
    selectedScheme: {
      type: selectedSchemeSchema,
      required: function (this: { applicationType?: string }) {
        return this.applicationType === "scheme";
      },
    },
    status: {
      type: String,
      enum: [APPLICATION_STATUS],
      default: APPLICATION_STATUS,
      required: true,
    },
    submittedAt: { type: Date, default: Date.now, required: true },
    notifications: {
      email: { type: notificationSchema, default: () => ({}) },
      whatsapp: { type: notificationSchema, default: () => ({}) },
    },
  },
  {
    timestamps: true,
  },
);

applicationSchema.index({
  "notifications.email.status": 1,
  "notifications.email.nextAttemptAt": 1,
  submittedAt: 1,
});
applicationSchema.index({
  "notifications.whatsapp.status": 1,
  "notifications.whatsapp.nextAttemptAt": 1,
  submittedAt: 1,
});

export type ApplicationDocument = InferSchemaType<typeof applicationSchema>;
export type SelectedSchemeSnapshot = NonNullable<
  ApplicationDocument["selectedScheme"]
>;

export const ApplicationModel =
  (mongoose.models.Application as Model<ApplicationDocument>) ??
  mongoose.model<ApplicationDocument>("Application", applicationSchema);
