import nodemailer from "nodemailer";

export type ApplicationNotificationDetails = {
  applicationId: string;
  applicant: {
    name: string;
    email: string;
    phone: string;
    address: string;
  };
  plan: {
    id: string;
    name: { en: string; ta: string };
    amount: string;
    duration: { en: string; ta: string };
    total: string;
    advertised: string;
  };
};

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

export async function sendApplicationEmail(
  details: ApplicationNotificationDetails,
): Promise<NotificationSendResult> {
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
      subject: `New chit application ${details.applicationId}`,
      text: [
        "A new BHARATHI TRADERS application was submitted.",
        "",
        `Application ID: ${details.applicationId}`,
        `Name: ${details.applicant.name}`,
        `Email: ${details.applicant.email}`,
        `Phone: ${details.applicant.phone}`,
        `Address: ${details.applicant.address}`,
        `Plan: ${details.plan.name.en} (${details.plan.name.ta})`,
        `Plan ID: ${details.plan.id}`,
        `Amount: ${details.plan.amount}`,
        `Duration: ${details.plan.duration.en}`,
        `Total: ${details.plan.total}`,
        `Advertised Total: ${details.plan.advertised}`,
      ].join("\n"),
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
