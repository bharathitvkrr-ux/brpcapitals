"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { plans } from "../../features/plans/data/plans.static";
import type { Plan, PlanCategory } from "../../features/plans/types";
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

type ApplicationFieldName = keyof ApplicationValues | "plan";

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
}: {
  initialPlan?: Plan;
}) {
  const { language } = usePublicLanguage();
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

  const availablePlans = plans.filter((plan) => plan.category === category);
  const selectedPlan = availablePlans.find((plan) => plan.id === planId);

  const validate = (field: ApplicationFieldName) => {
    switch (field) {
      case "name":
        return values.name.trim() ? undefined : t.form.errors.name;
      case "email":
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)
          ? undefined
          : t.form.errors.email;
      case "phone":
        return /^[6-9]\d{9}$/.test(values.phone)
          ? undefined
          : t.form.errors.phone;
      case "address":
        return values.address.trim() ? undefined : t.form.errors.address;
      case "plan":
        return selectedPlan ? undefined : t.form.errors.plan;
    }
  };

  const errorFor = (field: ApplicationFieldName) =>
    touched[field] ? validate(field) : undefined;

  const markTouched = (field: ApplicationFieldName) => {
    setTouched((current) => ({ ...current, [field]: true }));
  };

  const updateValue = (field: keyof ApplicationValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  const nameError = errorFor("name");
  const emailError = errorFor("email");
  const phoneError = errorFor("phone");
  const addressError = errorFor("address");
  const planError = errorFor("plan");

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
              <b>{selectedPlan?.name[language] ?? t.form.choose}</b>
              {selectedPlan && (
                <small>
                  {selectedPlan.amount} · {selectedPlan.duration[language]}
                </small>
              )}
            </div>
            <p className="application-notice">{t.form.previewNotice}</p>
          </aside>

          <section className="form-card" aria-label={t.form.title}>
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
                  onChange={(event) => setPlanId(event.target.value)}
                  onBlur={() => markTouched("plan")}
                >
                  <option value="">{t.form.choose}</option>
                  {availablePlans.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name[language]} — {plan.amount}
                    </option>
                  ))}
                </select>
              </ApplicationField>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
