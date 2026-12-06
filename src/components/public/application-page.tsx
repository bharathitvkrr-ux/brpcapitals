"use client";

import { useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { plans } from "../../features/plans/data/plans.static";
import type { Plan, PlanCategory } from "../../features/plans/types";
import type { Scheme } from "../../features/schemes/types";
import { getTranslations } from "../../lib/i18n";
import { usePublicLanguage } from "./public-language-provider";
import PageHero from "./page-hero";
import PublicIcon from "./public-icon";

type ApplicationValues = {
  name: string;
  email: string;
  phone: string;
  address: string;
};

type ApplicationFieldName = keyof ApplicationValues | "plan" | "scheme";

function ApplicationField({
  id,
  label,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  const errorId = `${id}-error`;

  return (
    <div
      className={`application-field${className ? ` ${className}` : ""}${error ? " has-error" : ""}`}
    >
      <label htmlFor={id}>
        {label}
        <em aria-hidden="true">*</em>
      </label>
      {children}
      {error && (
        <small className="application-error" id={errorId} role="alert">
          {error}
        </small>
      )}
    </div>
  );
}

export default function ApplicationPage({
  initialPlan,
  initialScheme,
}: {
  initialPlan?: Plan;
  initialScheme?: Scheme;
}) {
  const { language } = usePublicLanguage();
  const router = useRouter();
  const t = getTranslations(language);
  const [category, setCategory] = useState<PlanCategory>(
    initialPlan?.category ?? "weekly",
  );
  const [planId, setPlanId] = useState(initialPlan?.id ?? "");
  const [values, setValues] = useState<ApplicationValues>({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [touched, setTouched] = useState<
    Partial<Record<ApplicationFieldName, boolean>>
  >({});
  const [serverFieldErrors, setServerFieldErrors] = useState<
    Partial<Record<ApplicationFieldName, string>>
  >({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionInProgress = useRef(false);
  const submissionKey = useRef<string | null>(null);
  const honeypotRef = useRef<HTMLInputElement>(null);

  const availablePlans = plans.filter((plan) => plan.category === category);
  const selectedPlan = availablePlans.find((plan) => plan.id === planId);
  const selectedScheme = initialScheme;

  const validate = (field: ApplicationFieldName) => {
    switch (field) {
      case "name":
        return values.name.trim().length >= 2 &&
          values.name.trim().length <= 100
          ? undefined
          : t.form.errors.name;
      case "email":
        return values.email.trim().length <= 254 &&
          /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
          ? undefined
          : t.form.errors.email;
      case "phone":
        return /^[6-9]\d{9}$/.test(values.phone)
          ? undefined
          : t.form.errors.phone;
      case "address":
        return values.address.trim().length >= 5 &&
          values.address.trim().length <= 500
          ? undefined
          : t.form.errors.address;
      case "plan":
        return selectedPlan ? undefined : t.form.errors.plan;
      case "scheme":
        return selectedScheme ? undefined : t.form.errors.scheme;
    }
  };

  const errorFor = (field: ApplicationFieldName) =>
    touched[field]
      ? serverFieldErrors[field] ?? validate(field)
      : undefined;

  const markTouched = (field: ApplicationFieldName) => {
    setTouched((current) => ({ ...current, [field]: true }));
  };

  const submitApplication = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (submissionInProgress.current) {
      return;
    }

    setSubmitError("");
    setServerFieldErrors({});
    setTouched({
      name: true,
      email: true,
      phone: true,
      address: true,
      [selectedScheme ? "scheme" : "plan"]: true,
    });

    const hasErrors =
      Boolean(validate("name")) ||
      Boolean(validate("email")) ||
      Boolean(validate("phone")) ||
      Boolean(validate("address")) ||
      Boolean(validate(selectedScheme ? "scheme" : "plan"));

    const selectionPayload = selectedScheme
      ? {
          applicationType: "scheme" as const,
          schemeId: selectedScheme.id,
        }
      : selectedPlan
        ? { planId: selectedPlan.id }
        : undefined;

    if (hasErrors || !selectionPayload) {
      return;
    }

    if (!submissionKey.current) {
      submissionKey.current =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
              const random = Math.floor(Math.random() * 16);
              const value = char === "x" ? random : (random & 0x3) | 0x8;
              return value.toString(16);
            });
    }

    submissionInProgress.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionKey: submissionKey.current,
          name: values.name,
          email: values.email,
          phone: values.phone,
          address: values.address,
          ...selectionPayload,
          companyWebsite: honeypotRef.current?.value ?? "",
        }),
      });

      const result = (await response.json()) as {
        applicationId?: string;
        error?: string;
        fieldErrors?: unknown;
      };

      if (!response.ok || !result.applicationId) {
        const fieldKeys = Array.isArray(result.fieldErrors)
          ? result.fieldErrors.filter(
              (field): field is ApplicationFieldName =>
                field === "name" ||
                field === "email" ||
                field === "phone" ||
                field === "address" ||
                field === "plan" ||
                field === "scheme",
            )
          : [];

        if (fieldKeys.length > 0) {
          const mappedErrors: Partial<
            Record<ApplicationFieldName, string>
          > = {};
          for (const field of fieldKeys) {
            mappedErrors[field] = t.form.errors[field];
          }
          setServerFieldErrors(mappedErrors);
        } else {
          setSubmitError(t.form.submitError);
        }
        return;
      }

      router.push(
        `/application-success?applicationId=${encodeURIComponent(result.applicationId)}`,
      );
    } catch {
      setSubmitError(t.form.submitError);
    } finally {
      submissionInProgress.current = false;
      setIsSubmitting(false);
    }
  };

  const updateValue = (field: keyof ApplicationValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setServerFieldErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const nameError = errorFor("name");
  const emailError = errorFor("email");
  const phoneError = errorFor("phone");
  const addressError = errorFor("address");
  const planError = errorFor("plan");
  const schemeError = errorFor("scheme");
  const selectedSchemeDetails =
    selectedScheme?.type === "kulukal"
      ? `${selectedScheme.weeklyPayment} · ${selectedScheme.durationWeeks} ${t.schemePages.shared.weeks}`
      : selectedScheme?.monthlyPayment && selectedScheme.durationMonths
        ? `${selectedScheme.monthlyPayment} · ${selectedScheme.durationMonths} ${t.schemePages.shared.months}`
        : undefined;

  return (
    <main className="application-page">
      <PageHero
        eyebrow={t.nav.apply}
        title={t.form.title}
        text={t.form.subtitle}
      />

      <section className="section cream">
        <div className="container application-layout">
          <aside className="review-card" aria-labelledby="application-summary">
            <PublicIcon name="shield" size={30} />
            <h2 id="application-summary">{t.form.title}</h2>
            <div className="selected-plan">
              <span>{t.form.selectPlan}</span>
              <b>
                {selectedScheme
                  ? selectedScheme.name[language]
                  : selectedPlan
                    ? `${t.planPrefixes[selectedPlan.category]} ${selectedPlan.name[language]}`
                    : t.form.choose}
              </b>
              {selectedSchemeDetails && <small>{selectedSchemeDetails}</small>}
              {selectedPlan && (
                <small>
                  {selectedPlan.amount} · {selectedPlan.duration[language]}
                </small>
              )}
            </div>
            <p className="application-notice">{t.form.submissionNotice}</p>
          </aside>

          <form
            className="form-card"
            aria-label={t.form.title}
            onSubmit={submitApplication}
            noValidate
          >
            <div className="application-honeypot" aria-hidden="true">
              <label htmlFor="application-company-website">Website</label>
              <input
                ref={honeypotRef}
                id="application-company-website"
                name="companyWebsite"
                type="text"
                autoComplete="off"
                tabIndex={-1}
              />
            </div>
            <div className="form-grid">
              <ApplicationField
                id="application-name"
                label={t.form.fullName}
                error={nameError}
              >
                <input
                  id="application-name"
                  type="text"
                  autoComplete="off"
                  required
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={
                    nameError ? "application-name-error" : undefined
                  }
                  placeholder={t.form.placeholders.name}
                  value={values.name}
                  onChange={(event) => updateValue("name", event.target.value)}
                  onBlur={() => markTouched("name")}
                />
              </ApplicationField>

              <ApplicationField
                id="application-email"
                label={t.form.email}
                error={emailError}
              >
                <input
                  id="application-email"
                  type="email"
                  autoComplete="off"
                  required
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={
                    emailError ? "application-email-error" : undefined
                  }
                  placeholder={t.form.placeholders.email}
                  value={values.email}
                  onChange={(event) => updateValue("email", event.target.value)}
                  onBlur={() => markTouched("email")}
                />
              </ApplicationField>

              <ApplicationField
                id="application-phone"
                label={t.form.phone}
                error={phoneError}
              >
                <input
                  id="application-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={10}
                  required
                  aria-invalid={Boolean(phoneError)}
                  aria-describedby={
                    phoneError ? "application-phone-error" : undefined
                  }
                  placeholder={t.form.placeholders.phone}
                  value={values.phone}
                  onChange={(event) =>
                    updateValue(
                      "phone",
                      event.target.value.replace(/\D/g, ""),
                    )
                  }
                  onBlur={() => markTouched("phone")}
                />
              </ApplicationField>

              <ApplicationField
                id="application-address"
                label={t.form.address}
                error={addressError}
                className="application-address"
              >
                <textarea
                  id="application-address"
                  rows={4}
                  autoComplete="off"
                  required
                  aria-invalid={Boolean(addressError)}
                  aria-describedby={
                    addressError ? "application-address-error" : undefined
                  }
                  placeholder={t.form.placeholders.address}
                  value={values.address}
                  onChange={(event) =>
                    updateValue("address", event.target.value)
                  }
                  onBlur={() => markTouched("address")}
                />
              </ApplicationField>

              {selectedScheme ? (
                <ApplicationField
                  id="application-scheme"
                  label={t.form.selectScheme}
                  error={schemeError}
                >
                  <input
                    id="application-scheme"
                    type="text"
                    value={selectedScheme.name[language]}
                    readOnly
                    aria-readonly="true"
                    aria-invalid={Boolean(schemeError)}
                    aria-describedby={
                      schemeError ? "application-scheme-error" : undefined
                    }
                    onBlur={() => markTouched("scheme")}
                  />
                </ApplicationField>
              ) : (
                <>
                  <div className="application-field">
                    <span id="application-category-label">
                      {t.form.category}
                      <em aria-hidden="true">*</em>
                    </span>
                    <div
                      className="application-segmented"
                      role="group"
                      aria-labelledby="application-category-label"
                    >
                      <button
                        type="button"
                        className={category === "weekly" ? "selected" : ""}
                        aria-pressed={category === "weekly"}
                        onClick={() => {
                          if (category !== "weekly") {
                            setCategory("weekly");
                            setPlanId("");
                            setServerFieldErrors((current) => ({
                              ...current,
                              plan: undefined,
                            }));
                          }
                        }}
                      >
                        {t.form.weekly}
                      </button>
                      <button
                        type="button"
                        className={category === "monthly" ? "selected" : ""}
                        aria-pressed={category === "monthly"}
                        onClick={() => {
                          if (category !== "monthly") {
                            setCategory("monthly");
                            setPlanId("");
                            setServerFieldErrors((current) => ({
                              ...current,
                              plan: undefined,
                            }));
                          }
                        }}
                      >
                        {t.form.monthly}
                      </button>
                    </div>
                  </div>

                  <ApplicationField
                    id="application-plan"
                    label={t.form.selectPlan}
                    error={planError}
                  >
                    <select
                      id="application-plan"
                      required
                      aria-invalid={Boolean(planError)}
                      aria-describedby={
                        planError ? "application-plan-error" : undefined
                      }
                      value={planId}
                      onChange={(event) => {
                        setPlanId(event.target.value);
                        setServerFieldErrors((current) => ({
                          ...current,
                          plan: undefined,
                        }));
                      }}
                      onBlur={() => markTouched("plan")}
                    >
                      <option value="">{t.form.choose}</option>
                      {availablePlans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                          {t.planPrefixes[plan.category]} {plan.name[language]} —{" "}
                          {plan.amount}
                        </option>
                      ))}
                    </select>
                  </ApplicationField>
                </>
              )}
            </div>
            {submitError && (
              <p className="application-submit-error" role="alert">
                {submitError}
              </p>
            )}
            <div className="application-actions">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? t.form.submitting : t.form.submit}
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
