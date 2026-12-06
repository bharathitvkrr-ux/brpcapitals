import nodemailer from "nodemailer";
import type { SelectedSchemeSnapshot } from "../models/Application";
import { getConfirmedContactDetails } from "./site-config";

type ApplicantNotificationDetails = {
  applicationId: string;
  applicant: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
};

type PlanNotificationSelection = {
  applicationType: "plan";
  plan: {
    id: string;
    name: { en: string; ta: string };
    amount: string;
    duration: { en: string; ta: string };
    total: string;
    advertised: string;
  };
};

type SchemeNotificationSelection = {
  applicationType: "scheme";
  scheme: SelectedSchemeSnapshot;
};

export type ApplicationNotificationDetails = ApplicantNotificationDetails &
  (PlanNotificationSelection | SchemeNotificationSelection);

export type NotificationSendResult = {
  status: "SENT" | "FAILED" | "UNKNOWN";
  error?: string;
  retryable?: boolean;
};

function getRequiredEnvironmentVariable(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}

function getSmtpFailureCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) {
    return undefined;
  }
  if ("responseCode" in error && typeof error.responseCode === "number") {
    return `SMTP_RESPONSE_${error.responseCode}`;
  }
  if (
    "message" in error &&
    typeof error.message === "string" &&
    error.message.startsWith("Missing ")
  ) {
    return "SMTP_CONFIGURATION_MISSING";
  }
  return undefined;
}

function escapeHtml(value: unknown): string {
  if (typeof value !== "string") {
    return "";
  }

  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

type EmailDetailRow = {
  label: string;
  value: string;
  secondary?: string;
  textValue?: string;
};

type ApplicationSelectionDetails = {
  heading: string;
  rows: EmailDetailRow[];
};

function getApplicationSelectionDetails(
  details: ApplicationNotificationDetails,
): ApplicationSelectionDetails | null {
  if (details.applicationType === "plan") {
    return {
      heading: "Selected Chit Plan",
      rows: [
        {
          label: "Plan",
          value: details.plan.name.en,
          secondary: details.plan.name.ta,
          textValue: `${details.plan.name.en} (${details.plan.name.ta})`,
        },
        { label: "Plan ID", value: details.plan.id },
        { label: "Amount", value: details.plan.amount },
        {
          label: "Duration",
          value: details.plan.duration.en,
          secondary: details.plan.duration.ta,
          textValue: details.plan.duration.en,
        },
        { label: "Total", value: details.plan.total },
        { label: "Advertised Total", value: details.plan.advertised },
      ],
    };
  }

  const scheme = details.scheme;
  const schemeName = scheme.name;
  if (
    !scheme.id ||
    !schemeName?.en ||
    !schemeName.ta ||
    (scheme.type !== "kulukal" && scheme.type !== "chit")
  ) {
    return null;
  }

  const rows: EmailDetailRow[] = [
    {
      label: "Scheme",
      value: schemeName.en,
      secondary: schemeName.ta,
      textValue: `${schemeName.en} (${schemeName.ta})`,
    },
    { label: "Scheme ID", value: scheme.id },
    {
      label: "Scheme type",
      value: scheme.type === "kulukal" ? "Kulukal" : "Chit",
    },
  ];

  if (scheme.type === "kulukal") {
    if (
      typeof scheme.durationWeeks !== "number" ||
      !scheme.weeklyPayment ||
      !scheme.eligibleWinnerRewardOptions?.length ||
      !scheme.festivalWinnerReward
    ) {
      return null;
    }

    const rewards = scheme.eligibleWinnerRewardOptions.map((option) => {
      if (option.kind === "giftBox") {
        return "Gift box";
      }
      if (option.kind === "prizeMoney" && option.amount) {
        return `Prize money ${option.amount}`;
      }
      return null;
    });
    if (rewards.some((reward) => reward === null)) {
      return null;
    }

    rows.push(
      { label: "Duration", value: `${scheme.durationWeeks} weeks` },
      { label: "Weekly payment", value: scheme.weeklyPayment },
      {
        label: "Eligible winner reward options",
        value: rewards.join(" or "),
      },
      {
        label: "Festival winner reward",
        value: [
          scheme.festivalWinnerReward.prizeMoney,
          scheme.festivalWinnerReward.fullAmountPaidBack
            ? "full amount paid back"
            : "",
        ]
          .filter(Boolean)
          .join(" plus "),
      },
    );
    return { heading: "Selected Scheme", rows };
  }

  if (!scheme.pendingDetails?.length) {
    return null;
  }

  if (scheme.monthlyPayment) {
    rows.push({ label: "Monthly payment", value: scheme.monthlyPayment });
  }
  if (scheme.durationMonths) {
    rows.push({ label: "Duration", value: `${scheme.durationMonths} months` });
  }

  const pendingDetailLabels: Record<string, string> = {
    monthWiseSchedule:
      "Month-wise payment, dividend and prize-money schedule",
    paymentSchedule: "Payment schedule",
    duration: "Duration",
    dividendDetails: "Dividend details",
    prizeDetails: "Prize details",
  };

  for (const detail of scheme.pendingDetails) {
    const label = pendingDetailLabels[detail.id];
    if (!label) {
      return null;
    }
    rows.push({ label, value: "Coming Soon" });
  }

  return { heading: "Selected Scheme", rows };
}

function buildEmailDetailRows(rows: EmailDetailRow[]): string {
  return rows
    .map((row, index) => {
      const borderTop =
        index === 0 ? "" : "border-top:1px solid #e6e2d8;";
      return `<tr><td width="35%" style="padding:10px 12px;background-color:#f9f8f3;color:#6b716b;font-size:13px;line-height:18px;${borderTop}">${escapeHtml(row.label)}</td><td style="padding:10px 12px;color:#252a26;font-size:13px;line-height:18px;${borderTop}">${escapeHtml(row.value)}${row.secondary ? `<br><span style="color:#6b716b;">${escapeHtml(row.secondary)}</span>` : ""}</td></tr>`;
    })
    .join("");
}

function buildApplicationEmailHtml(
  details: ApplicationNotificationDetails,
  selection: ApplicationSelectionDetails,
): string {
  const applicationId = escapeHtml(details.applicationId);
  const name = escapeHtml(details.applicant.name);
  const email = escapeHtml(details.applicant.email);
  const phone = escapeHtml(details.applicant.phone);
  const address = escapeHtml(details.applicant.address);
  const contact = getConfirmedContactDetails();

  const contactLines = [
    contact.phone
      ? `<tr><td style="padding:3px 8px;color:#6b716b;font-size:12px;line-height:18px;">Phone: ${escapeHtml(contact.phone)}</td></tr>`
      : "",
    contact.email
      ? `<tr><td style="padding:3px 8px;color:#6b716b;font-size:12px;line-height:18px;">Email: ${escapeHtml(contact.email)}</td></tr>`
      : "",
    contact.address
      ? `<tr><td style="padding:3px 8px;color:#6b716b;font-size:12px;line-height:18px;">Address: ${escapeHtml(contact.address)}</td></tr>`
      : "",
    contact.businessHours
      ? `<tr><td style="padding:3px 8px;color:#6b716b;font-size:12px;line-height:18px;">Business hours: ${escapeHtml(contact.businessHours)}</td></tr>`
      : "",
  ].join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>New Application Received</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f0e4;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background-color:#f4f0e4;">
    <tr><td align="center" style="padding:24px 12px;">
      <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:600px;">
        <tr><td style="background-color:#174b38;border-bottom:4px solid #c5a66a;padding:24px 28px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
            <tr><td style="color:#ffffff;font-size:28px;line-height:34px;font-weight:700;">BRP</td></tr>
            <tr><td style="padding-top:4px;color:#ffffff;font-size:14px;line-height:20px;">New application notification</td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:24px 0;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#ffffff;border:1px solid #e6e2d8;border-radius:8px;">
            <tr><td style="padding:28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr><td style="color:#174b38;font-size:24px;line-height:30px;font-weight:700;">New Application Received</td></tr>
                <tr><td style="padding-top:14px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f4f0e4;border-left:4px solid #c5a66a;">
                    <tr><td style="padding:14px 16px;">
                      <span style="display:block;color:#6b716b;font-size:12px;line-height:16px;text-transform:uppercase;">Application ID</span>
                      <span style="display:block;padding-top:4px;color:#174b38;font-size:16px;line-height:22px;font-weight:700;word-break:break-all;">${applicationId}</span>
                    </td></tr>
                  </table>
                </td></tr>
                <tr><td style="padding-top:24px;color:#252a26;font-size:17px;line-height:22px;font-weight:700;">Applicant Details</td></tr>
                <tr><td style="padding-top:10px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #e6e2d8;">
                    <tr><td width="35%" style="padding:10px 12px;background-color:#f9f8f3;color:#6b716b;font-size:13px;line-height:18px;">Name</td><td style="padding:10px 12px;color:#252a26;font-size:13px;line-height:18px;">${name}</td></tr>
                    <tr><td width="35%" style="padding:10px 12px;background-color:#f9f8f3;color:#6b716b;font-size:13px;line-height:18px;border-top:1px solid #e6e2d8;">Email</td><td style="padding:10px 12px;color:#252a26;font-size:13px;line-height:18px;border-top:1px solid #e6e2d8;">${email}</td></tr>
                    <tr><td width="35%" style="padding:10px 12px;background-color:#f9f8f3;color:#6b716b;font-size:13px;line-height:18px;border-top:1px solid #e6e2d8;">Phone</td><td style="padding:10px 12px;color:#252a26;font-size:13px;line-height:18px;border-top:1px solid #e6e2d8;">${phone}</td></tr>
                    <tr><td width="35%" style="padding:10px 12px;background-color:#f9f8f3;color:#6b716b;font-size:13px;line-height:18px;border-top:1px solid #e6e2d8;">Address</td><td style="padding:10px 12px;color:#252a26;font-size:13px;line-height:18px;border-top:1px solid #e6e2d8;">${address}</td></tr>
                  </table>
                </td></tr>
                <tr><td style="padding-top:24px;color:#252a26;font-size:17px;line-height:22px;font-weight:700;">${escapeHtml(selection.heading)}</td></tr>
                <tr><td style="padding-top:10px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border:1px solid #e6e2d8;">
                    ${buildEmailDetailRows(selection.rows)}
                  </table>
                </td></tr>
              </table>
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:0 8px 16px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" align="center">
            <tr><td align="center" style="color:#252a26;font-size:13px;line-height:18px;font-weight:700;">BRP</td></tr>
            ${contactLines}
          </table>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export function buildApplicationNotificationContent(
  details: ApplicationNotificationDetails,
): { text: string; html: string } | null {
  const selection = getApplicationSelectionDetails(details);
  if (!selection) {
    return null;
  }

  return {
    text: [
      "A new BRP application was submitted.",
      "",
      `Application ID: ${details.applicationId}`,
      `Name: ${details.applicant.name}`,
      `Email: ${details.applicant.email}`,
      `Phone: ${details.applicant.phone}`,
      `Address: ${details.applicant.address}`,
      selection.heading,
      ...selection.rows.map(
        (row) => `${row.label}: ${row.textValue ?? row.value}`,
      ),
    ].join("\n"),
    html: buildApplicationEmailHtml(details, selection),
  };
}

export async function sendApplicationEmail(
  details: ApplicationNotificationDetails,
): Promise<NotificationSendResult> {
  const content = buildApplicationNotificationContent(details);
  if (!content) {
    return {
      status: "FAILED",
      error: "APPLICATION_NOTIFICATION_DATA_INVALID",
      retryable: false,
    };
  }

  try {
    const host = getRequiredEnvironmentVariable("SMTP_HOST");
    const port = Number(getRequiredEnvironmentVariable("SMTP_PORT"));
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      return {
        status: "FAILED",
        error: "SMTP_CONFIGURATION_INVALID_PORT",
        retryable: false,
      };
    }

    const secure = process.env.SMTP_SECURE?.trim().toLowerCase() === "true";
    const user = getRequiredEnvironmentVariable("SMTP_USER");
    const pass = getRequiredEnvironmentVariable("SMTP_PASS");
    const adminEmail = getRequiredEnvironmentVariable("ADMIN_EMAIL");
    const from = getRequiredEnvironmentVariable("EMAIL_FROM");

    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      connectionTimeout: 8_000,
      greetingTimeout: 8_000,
      socketTimeout: 10_000,
    });

    await transporter.sendMail({
      from,
      to: adminEmail,
      subject: `${details.applicationType === "scheme" ? "New scheme application" : "New chit application"} ${details.applicationId}`,
      text: content.text,
      html: content.html,
    });

    return { status: "SENT" };
  } catch (error) {
    const failureCode = getSmtpFailureCode(error);
    if (failureCode) {
      const responseCode =
        typeof error === "object" &&
        error !== null &&
        "responseCode" in error &&
        typeof error.responseCode === "number"
          ? error.responseCode
          : undefined;
      const retryable =
        typeof responseCode === "number" &&
        [421, 450, 451, 452].includes(responseCode);
      return { status: "FAILED", error: failureCode, retryable };
    }

    return { status: "UNKNOWN", error: "SMTP_DELIVERY_OUTCOME_UNKNOWN" };
  }
}

export async function sendApplicationWhatsapp(
  details: ApplicationNotificationDetails,
): Promise<NotificationSendResult> {
  if (details.applicationType !== "plan") {
    return {
      status: "FAILED",
      error: "WHATSAPP_SCHEME_NOTIFICATION_NOT_SUPPORTED",
      retryable: false,
    };
  }

  try {
    const token = getRequiredEnvironmentVariable("WHATSAPP_ACCESS_TOKEN");
    const phoneNumberId = getRequiredEnvironmentVariable(
      "WHATSAPP_PHONE_NUMBER_ID",
    );
    const adminNumber = getRequiredEnvironmentVariable(
      "WHATSAPP_ADMIN_NUMBER",
    ).replace(/\D/g, "");
    const templateName = getRequiredEnvironmentVariable(
      "WHATSAPP_TEMPLATE_NAME",
    );
    const templateLanguage = getRequiredEnvironmentVariable(
      "WHATSAPP_TEMPLATE_LANGUAGE",
    );
    const apiVersion =
      process.env.WHATSAPP_API_VERSION?.trim() || "v22.0";

    if (!/^[a-z0-9_]{1,512}$/.test(templateName)) {
      return {
        status: "FAILED",
        error: "WHATSAPP_TEMPLATE_NAME_INVALID",
        retryable: false,
      };
    }

    if (!/^[a-z]{2,3}(?:_[A-Z]{2})?$/.test(templateLanguage)) {
      return {
        status: "FAILED",
        error: "WHATSAPP_TEMPLATE_LANGUAGE_INVALID",
        retryable: false,
      };
    }

    if (!/^\d{8,15}$/.test(adminNumber)) {
      return {
        status: "FAILED",
        error: "WHATSAPP_ADMIN_NUMBER_INVALID",
        retryable: false,
      };
    }

    if (!/^v\d+\.\d+$/.test(apiVersion)) {
      return {
        status: "FAILED",
        error: "WHATSAPP_API_VERSION_INVALID",
        retryable: false,
      };
    }

    const response = await fetch(
      `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: adminNumber,
          type: "template",
          template: {
            name: templateName,
            language: { code: templateLanguage },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: details.applicationId },
                  { type: "text", text: details.applicant.name },
                  { type: "text", text: details.applicant.phone },
                  {
                    type: "text",
                    text: `${details.plan.name.en} (${details.plan.name.ta})`,
                  },
                ],
              },
            ],
          },
        }),
        signal: AbortSignal.timeout(10_000),
      },
    );

    if (!response.ok) {
      let providerCode = "UNKNOWN";
      let hasProviderError = false;
      try {
        const providerBody = (await response.json()) as {
          error?: { code?: unknown };
        };
        if (
          providerBody.error &&
          (typeof providerBody.error.code === "string" ||
            typeof providerBody.error.code === "number")
        ) {
          providerCode = String(providerBody.error.code);
          hasProviderError = true;
        }
      } catch {
        // A non-JSON response does not prove that the message was rejected.
      }

      return {
        status: hasProviderError ? "FAILED" : "UNKNOWN",
        error: hasProviderError
          ? `WHATSAPP_HTTP_${response.status}_CODE_${providerCode}`
          : `WHATSAPP_HTTP_${response.status}_OUTCOME_UNKNOWN`,
        ...(hasProviderError
          ? { retryable: response.status === 429 || response.status >= 500 }
          : { retryable: false }),
      };
    }

    try {
      const providerBody = (await response.json()) as {
        messages?: Array<{ id?: unknown }>;
      };
      if (
        Array.isArray(providerBody.messages) &&
        typeof providerBody.messages[0]?.id === "string"
      ) {
        return { status: "SENT" };
      }
    } catch {
      // Do not retry a successful HTTP response with an unreadable body.
    }

    return {
      status: "UNKNOWN",
      error: "WHATSAPP_ACCEPTANCE_NOT_CONFIRMED",
    };
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "message" in error &&
      typeof error.message === "string" &&
      error.message.startsWith("Missing ")
    ) {
      return { status: "FAILED", error: "WHATSAPP_CONFIGURATION_MISSING" };
    }

    return { status: "UNKNOWN", error: "WHATSAPP_DELIVERY_OUTCOME_UNKNOWN" };
  }
}
