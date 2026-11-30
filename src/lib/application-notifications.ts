import type { HydratedDocument } from "mongoose";
import type { ApplicationDocument } from "../models/Application";
import { ApplicationModel } from "../models/Application";
import {
  sendApplicationEmail,
  sendApplicationWhatsapp,
  type ApplicationNotificationDetails,
  type NotificationSendResult,
} from "./notifications";

export type NotificationChannel = "email" | "whatsapp";

export const MAX_NOTIFICATION_ATTEMPTS = 8;
const INITIAL_RETRY_DELAY_MS = 60_000;
const MAX_RETRY_DELAY_MS = 6 * 60 * 60 * 1000;

type ApplicationNotificationRecord = HydratedDocument<ApplicationDocument>;

function getBackoffDelay(attemptCount: number): number {
  return Math.min(
    INITIAL_RETRY_DELAY_MS * 2 ** Math.max(0, attemptCount - 1),
    MAX_RETRY_DELAY_MS,
  );
}

function notificationError(result: NotificationSendResult): string | null {
  return result.status === "SENT" ? null : result.error ?? result.status;
}

function getErrorName(error: unknown): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    typeof error.name === "string"
  ) {
    return error.name;
  }
  return "UnknownError";
}

export async function attemptApplicationNotification(
  application: ApplicationNotificationRecord,
  channel: NotificationChannel,
  retry: boolean,
): Promise<boolean> {
  const now = new Date();
  const statusPath = `notifications.${channel}.status`;
  const nextAttemptPath = `notifications.${channel}.nextAttemptAt`;
  const attemptCountPath = `notifications.${channel}.attemptCount`;

  const eligibleConditions = retry
    ? [
        { [statusPath]: "NOT_ATTEMPTED" },
        {
          [statusPath]: "FAILED",
          [nextAttemptPath]: { $lte: now },
          [attemptCountPath]: { $lt: MAX_NOTIFICATION_ATTEMPTS },
        },
      ]
    : [{ [statusPath]: "NOT_ATTEMPTED" }];

  let claimed;
  try {
    claimed = await ApplicationModel.findOneAndUpdate(
      { _id: application._id, $or: eligibleConditions },
      {
        $set: {
          [statusPath]: "SENDING",
          [`notifications.${channel}.attemptedAt`]: now,
          [nextAttemptPath]: null,
        },
        $inc: { [attemptCountPath]: 1 },
      },
      { new: true },
    )
      .select({ [attemptCountPath]: 1 })
      .lean();
  } catch (error) {
    console.error("Could not claim application notification.", {
      applicationId: application.applicationId,
      channel,
      error: getErrorName(error),
    });
    return false;
  }

  if (!claimed) {
    return false;
  }

  let result: NotificationSendResult;
  const applicant = application.applicant;
  const plan = application.selectedPlan;
  if (
    !applicant ||
    !plan?.name?.en ||
    !plan.name.ta ||
    !plan.duration?.en ||
    !plan.duration.ta
  ) {
    result = {
      status: "FAILED",
      error: "APPLICATION_NOTIFICATION_DATA_INVALID",
      retryable: false,
    };
  } else {
    const notificationDetails: ApplicationNotificationDetails = {
      applicationId: application.applicationId,
      applicant,
      plan: {
        id: plan.id,
        name: { en: plan.name.en, ta: plan.name.ta },
        amount: plan.amount,
        duration: { en: plan.duration.en, ta: plan.duration.ta },
        total: plan.total,
        advertised: plan.advertised,
      },
    };

    try {
      result =
        channel === "email"
          ? await sendApplicationEmail(notificationDetails)
          : await sendApplicationWhatsapp(notificationDetails);
    } catch (error) {
      console.error("Application notification provider call failed.", {
        applicationId: application.applicationId,
        channel,
        error: getErrorName(error),
      });
      result = {
        status: "UNKNOWN",
        error: "NOTIFICATION_DELIVERY_OUTCOME_UNKNOWN",
      };
    }
  }

  const attemptCount =
    claimed.notifications?.[channel]?.attemptCount ?? MAX_NOTIFICATION_ATTEMPTS;
  const retryAt =
    result.status === "FAILED" &&
    result.retryable === true &&
    attemptCount < MAX_NOTIFICATION_ATTEMPTS
      ? new Date(now.getTime() + getBackoffDelay(attemptCount))
      : null;

  try {
    const updated = await ApplicationModel.updateOne(
      {
        _id: application._id,
        [statusPath]: "SENDING",
        [`notifications.${channel}.attemptedAt`]: now,
      },
      {
        $set: {
          [statusPath]: result.status,
          [`notifications.${channel}.deliveredAt`]:
            result.status === "SENT" ? new Date() : null,
          [`notifications.${channel}.lastError`]: notificationError(result),
          [nextAttemptPath]: retryAt,
        },
      },
    );

    if (updated.matchedCount !== 1) {
      console.error("Application notification result was not persisted.", {
        applicationId: application.applicationId,
        channel,
      });
      return false;
    }

    return result.status === "SENT";
  } catch (error) {
    console.error("Could not persist application notification result.", {
      applicationId: application.applicationId,
      channel,
      error: getErrorName(error),
    });
    return false;
  }
}
