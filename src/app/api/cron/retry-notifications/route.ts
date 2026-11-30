import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import {
  attemptApplicationNotification,
  MAX_NOTIFICATION_ATTEMPTS,
} from "../../../../lib/application-notifications";
import { connectToDatabase } from "../../../../lib/mongodb";
import { ApplicationModel } from "../../../../models/Application";

function isAuthorized(request: Request, secret: string): boolean {
  const authorization = request.headers.get("authorization") ?? "";
  const expected = Buffer.from(`Bearer ${secret}`);
  const provided = Buffer.from(authorization);

  return (
    expected.length === provided.length &&
    timingSafeEqual(expected, provided)
  );
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || secret.length < 32) {
    return NextResponse.json(
      { error: "Retry service is not configured." },
      { status: 503 },
    );
  }

  if (!isAuthorized(request, secret)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    await connectToDatabase();
    const now = new Date();
    const staleSendingBefore = new Date(now.getTime() - 15 * 60 * 1000);

    for (const channel of ["email", "whatsapp"] as const) {
      await ApplicationModel.updateMany(
        {
          [`notifications.${channel}.status`]: "SENDING",
          [`notifications.${channel}.attemptedAt`]: {
            $lte: staleSendingBefore,
          },
        },
        {
          $set: {
            [`notifications.${channel}.status`]: "UNKNOWN",
            [`notifications.${channel}.deliveredAt`]: null,
            [`notifications.${channel}.lastError`]:
              "NOTIFICATION_CLAIM_STALE_TIMEOUT",
            [`notifications.${channel}.nextAttemptAt`]: null,
          },
        },
      );
    }

    const retryableApplicationConditions = ["email", "whatsapp"].flatMap(
      (channel) => [
        { [`notifications.${channel}.status`]: "NOT_ATTEMPTED" },
        {
          [`notifications.${channel}.status`]: "FAILED",
          [`notifications.${channel}.nextAttemptAt`]: { $lte: now },
          [`notifications.${channel}.attemptCount`]: {
            $lt: MAX_NOTIFICATION_ATTEMPTS,
          },
        },
      ],
    );

    const applications = await ApplicationModel.find({
      $or: retryableApplicationConditions,
    })
      .sort({ submittedAt: 1 })
      .limit(5);

    await Promise.allSettled(
      applications.map((application) =>
        Promise.all([
          attemptApplicationNotification(application, "email", true),
          attemptApplicationNotification(application, "whatsapp", true),
        ]),
      ),
    );

    return NextResponse.json({ processed: applications.length });
  } catch (error) {
    console.error("Could not run application notification retries.", {
      error:
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        typeof error.name === "string"
          ? error.name
          : "UnknownError",
    });
    return NextResponse.json(
      { error: "Notification retry could not be completed." },
      { status: 500 },
    );
  }
}
