import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import type { HydratedDocument } from "mongoose";
import { connectToDatabase } from "../../../lib/mongodb";
import {
  ApplicationModel,
  APPLICATION_STATUS,
  type ApplicationDocument,
} from "../../../models/Application";
import {
  createSchemeSnapshot,
  resolveApplicationSelection,
} from "../../../lib/application-selection";
import { resolveApplicationReturnPath } from "../../../lib/application-return-path";
import {
  getApplicationNotificationChannels,
  attemptApplicationNotification,
} from "../../../lib/application-notifications";

type ApplicationRequest = {
  submissionKey?: unknown;
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  address?: unknown;
  applicationType?: unknown;
  planId?: unknown;
  schemeId?: unknown;
  companyWebsite?: unknown;
};

function isValidSubmissionKey(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function isValidApplicationId(value: string): boolean {
  return /^BT-[0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}$/.test(
    value,
  );
}

export async function GET(request: Request) {
  const applicationId =
    new URL(request.url).searchParams.get("applicationId")?.trim() ?? "";

  if (!isValidApplicationId(applicationId)) {
    return NextResponse.json(
      { error: "Invalid application reference." },
      { status: 400 },
    );
  }

  try {
    await connectToDatabase();
    const application = await ApplicationModel.findOne({
      applicationId,
    })
      .select({
        applicationId: 1,
        status: 1,
        applicationType: 1,
        "selectedScheme.type": 1,
        _id: 0,
      })
      .lean();

    if (!application) {
      return NextResponse.json(
        { error: "Application reference not found." },
        { status: 404 },
      );
    }

    const returnPath = resolveApplicationReturnPath(
      application.applicationType,
      application.selectedScheme?.type,
    );
    if (!returnPath) {
      console.error("Stored application has no valid return destination.", {
        applicationId,
      });
      return NextResponse.json(
        { error: "We could not verify the application right now." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      applicationId: application.applicationId,
      status: application.status,
      returnPath,
    });
  } catch (error) {
    console.error("Could not verify public application.", {
      error:
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        typeof error.name === "string"
          ? error.name
          : "Unknown database error",
    });
    return NextResponse.json(
      { error: "We could not verify the application right now." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: ApplicationRequest;

  try {
    const parsedBody: unknown = await request.json();
    if (
      typeof parsedBody !== "object" ||
      parsedBody === null ||
      Array.isArray(parsedBody)
    ) {
      throw new Error("Invalid request body");
    }
    body = parsedBody as ApplicationRequest;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  if (
    typeof body.companyWebsite === "string" &&
    body.companyWebsite.trim().length > 0
  ) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const submissionKey = body.submissionKey;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone =
    typeof body.phone === "string" ? body.phone.trim().replace(/\D/g, "") : "";
  const address =
    typeof body.address === "string" ? body.address.trim() : "";

  if (!isValidSubmissionKey(submissionKey)) {
    return NextResponse.json(
      { error: "A valid submission identifier is required." },
      { status: 400 },
    );
  }

  const fieldErrors: string[] = [];

  if (name.length < 2 || name.length > 100) {
    fieldErrors.push("name");
  }
  if (!isValidEmail(email)) {
    fieldErrors.push("email");
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    fieldErrors.push("phone");
  }
  if (address.length < 5 || address.length > 500) {
    fieldErrors.push("address");
  }

  const selectionResult = resolveApplicationSelection(body);
  if ("fieldError" in selectionResult) {
    fieldErrors.push(selectionResult.fieldError);
  }

  if (fieldErrors.length > 0 || !("selection" in selectionResult)) {
    if (fieldErrors.length === 0) {
      fieldErrors.push("plan");
    }

    return NextResponse.json(
      {
        error: "Please correct the application details.",
        fieldErrors,
      },
      { status: 400 },
    );
  }

  const selection = selectionResult.selection;

  let savedApplication: HydratedDocument<ApplicationDocument>;
  try {
    await connectToDatabase();

    const existing = await ApplicationModel.findOne({
      submissionKey,
    }).lean();

    if (existing) {
      return NextResponse.json(
        {
          applicationId: existing.applicationId,
          status: existing.status,
          duplicate: true,
        },
        { status: 200 },
      );
    }

    savedApplication = await ApplicationModel.create({
      applicationId: `BT-${randomUUID().toUpperCase()}`,
      submissionKey,
      applicant: { name, email, phone, address },
      applicationType: selection.type,
      ...(selection.type === "plan"
        ? {
            selectedPlan: {
              id: selection.plan.id,
              category: selection.plan.category,
              name: selection.plan.name,
              amount: selection.plan.amount,
              duration: selection.plan.duration,
              total: selection.plan.total,
              advertised: selection.plan.advertised,
            },
          }
        : { selectedScheme: createSchemeSnapshot(selection.scheme) }),
      ...(selection.type === "scheme"
        ? { notifications: { whatsapp: { status: "NOT_APPLICABLE" } } }
        : {}),
      status: APPLICATION_STATUS,
      submittedAt: new Date(),
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      try {
        const existing = await ApplicationModel.findOne({
          submissionKey,
        }).lean();

        if (existing) {
          return NextResponse.json(
            {
              applicationId: existing.applicationId,
              status: existing.status,
              duplicate: true,
            },
            { status: 200 },
          );
        }
      } catch {
        console.error("Could not check duplicate application submission.");
      }
    }

    console.error("Could not save public application.", {
      error:
        typeof error === "object" &&
        error !== null &&
        "name" in error &&
        typeof error.name === "string"
          ? error.name
          : "Unknown database error",
    });
    return NextResponse.json(
      { error: "We could not submit your application right now." },
      { status: 500 },
    );
  }

  const applicationId = savedApplication.applicationId;
  const notificationChannels = getApplicationNotificationChannels(
    selection.type,
  );
  const notificationAttempts = await Promise.allSettled(
    notificationChannels.map((channel) =>
      attemptApplicationNotification(savedApplication, channel, false),
    ),
  );

  for (const [index, result] of notificationAttempts.entries()) {
    if (result.status === "rejected") {
      console.error("Application notification processing failed.", {
        applicationId,
        channel: notificationChannels[index],
      });
    }
  }

  return NextResponse.json(
    {
      applicationId,
      status: APPLICATION_STATUS,
      duplicate: false,
    },
    { status: 201 },
  );
}
