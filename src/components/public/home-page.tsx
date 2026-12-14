"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { plans } from "../../features/plans/data/plans.static";
import type { Plan } from "../../features/plans/types";
import { getTranslations } from "../../lib/i18n";
import {
  getConfirmedContactDetails,
  siteConfig,
} from "../../lib/site-config";
import { usePublicLanguage } from "./public-language-provider";
import hero from "../../../public/hero.jpg"

type HomeIconName = "arrow" | "shield" | "file" | "wallet" | "check";

const iconPaths: Record<HomeIconName, ReactNode> = {
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  shield: (
    <>
      <path d="M12 3 5 6v5c0 4.5 2.8 8 7 10 4.2-2 7-5.5 7-10V6z" />
      <path d="m9 12 2 2 4-5" />
    </>
  ),
  file: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6" />,
  wallet: (
    <>
      <path d="M4 7h14a2 2 0 0 1 2 2v10H4a2 2 0 0 1-2-2V7a3 3 0 0 1 3-3h12" />
      <path d="M16 12h4" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
};

function HomeIcon({
  name,
  size = 22,
}: {
  name: HomeIconName;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

function SectionHeading({
  eyebrow,
  title,
  text,
  light = false,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  light?: boolean;
}) {
  return (
    <div className={`section-heading${light ? " light" : ""}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);
  const frequency =
    plan.category === "weekly"
      ? t.common.weeklyContribution
      : t.common.monthlyContribution;
  const period = plan.category === "weekly" ? t.common.week : t.common.month;

  return (
    <article className="plan-card">
      <div className="plan-top">
        <span>
          {plan.category === "weekly" ? t.form.weekly : t.form.monthly}
        </span>
        <h3>
          {t.planPrefixes[plan.category]} {plan.name[language]}
        </h3>
        <div className="plan-price">
          {plan.amount}
          <small> / {period}</small>
        </div>
        <p>{frequency}</p>
      </div>
      <div className="plan-stats">
        <div>
          <span>{t.common.duration}</span>
          <b>{plan.duration[language]}</b>
        </div>
        <div>
          <span>{t.common.total}</span>
          <b>{plan.total}</b>
        </div>
        <div className="advertised">
          <span>{t.common.advertised}</span>
          <b>{plan.advertised}</b>
        </div>
      </div>
      <div className="card-actions">
        <Link
          className="btn btn-secondary"
          href={`/plans/${plan.id}`}
        >
          {t.common.view}
        </Link>
        <Link className="btn btn-primary" href={`/apply/${plan.id}`}>
          {t.common.apply}
        </Link>
      </div>
    </article>
  );
}

export default function HomePage() {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);
  const contact = getConfirmedContactDetails();
  const weeklyPlans = plans.filter((plan) => plan.category === "weekly");
  const monthlyPlans = plans.filter((plan) => plan.category === "monthly");

  return (
    <main className="home-page">
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">{t.home.eyebrow}</span>
            <h1 className="hero-title space-y-2">{t.home.title}</h1>
            <p>{t.home.subtitle}</p>
            <div className="hero-actions">
              <Link className="btn btn-primary" href="#plans">
                {t.home.explore}
                <HomeIcon name="arrow" />
              </Link>
              <Link className="btn btn-secondary" href="/contact">
                {t.nav.contact}
              </Link>
            </div>
            <div className="hero-note">
              <HomeIcon name="shield" />
              <span>{t.home.reviewNote}</span>
            </div>
          </div>
          <div className="hero-visual">
            <Image
              src={hero}
              alt={t.home.heroImageAlt}
              fill
              sizes="(max-width: 780px) 100vw, 48vw"
              preload
              unoptimized
            />
            <div className="image-tag">
              <span>{siteConfig.brand.name}</span>
              <b>{t.home.heroImageTag}</b>
            </div>
          </div>
        </div>
      </section>

      <section className="section intro-section">
        <div className="container intro-grid">
          <span className="section-number">01</span>
          <SectionHeading
            eyebrow={t.home.introEyebrow}
            title={t.home.welcome}
          />
          <div>
            <p className="large-copy">{t.home.intro}</p>
            <Link className="btn btn-secondary" href="/about">
              {t.common.learn}
              <HomeIcon name="arrow" />
            </Link>
          </div>
        </div>
      </section>

      <section className="section plans-section" id="plans">
        <div className="container">
          <SectionHeading
            eyebrow={t.home.plansEyebrow}
            title={t.home.plansTitle}
            text={t.home.plansText}
          />
          <div className="home-plan-links">
            <Link
              className="home-plan-link-card home-plan-link-card--kulukal"
              href="/kulukal"
            >
              <h3>{t.home.kulukalPlansTitle}</h3>
              <p>{t.home.kulukalPlansText}</p>
              <span className="home-plan-link-card__cta">
                {t.home.kulukalPlansCta}
                <HomeIcon name="arrow" size={18} />
              </span>
            </Link>
            <Link
              className="home-plan-link-card home-plan-link-card--chit"
              href="/chit-schemes"
            >
              <h3>{t.home.kuberanSchemesTitle}</h3>
              <p>{t.home.kuberanSchemesText}</p>
              <span className="home-plan-link-card__cta">
                {t.home.kuberanSchemesCta}
                <HomeIcon name="arrow" size={18} />
              </span>
            </Link>
          </div>
          <div className="plan-category-head">
            <div>
              <h3>{t.home.weeklyTitle}</h3>
              <p>{t.home.weeklyText}</p>
            </div>
            <Link className="btn btn-secondary" href="/plans/weekly">
              {t.home.allWeekly}
            </Link>
          </div>
          <div className="plans-grid">
            {weeklyPlans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
          <div className="disclosure">
            <HomeIcon name="shield" />
            <p>{t.disclosure}</p>
          </div>
          <div className="plan-category-head monthly-head">
            <div>
              <h3>{t.home.monthlyTitle}</h3>
              <p>{t.home.monthlyText}</p>
            </div>
            <Link className="btn btn-secondary" href="/plans/monthly">
              {t.home.allMonthly}
            </Link>
          </div>
          <div className="plans-grid three">
            {monthlyPlans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
          <div className="disclosure">
            <HomeIcon name="shield" />
            <p>{t.disclosure}</p>
          </div>
        </div>
      </section>

      <section className="section how-section">
        <div className="container">
          <SectionHeading
            eyebrow={t.home.howEyebrow}
            title={t.home.howTitle}
            text={t.home.howText}
            light
          />
          <div className="steps">
            {t.home.steps.map((step, index) => (
              <div className="step" key={step[0]}>
                <div className="step-icon">
                  <span>0{index + 1}</span>
                  <HomeIcon
                    name={index === 0 ? "file" : index === 1 ? "wallet" : "check"}
                  />
                </div>
                <h3>{step[0]}</h3>
                <p>{step[1]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section why-section">
        <div className="container why-grid">
          <div>
            <SectionHeading
              eyebrow={t.home.approachEyebrow}
              title={t.home.whyTitle}
              text={t.home.whyText}
            />
            <Link className="btn btn-primary" href="/about">
              {t.common.learn}
            </Link>
          </div>
          <div className="reason-grid">
            {t.home.reasons.map((reason, index) => (
              <div className="reason" key={reason[0]}>
                <span>0{index + 1}</span>
                <h3>{reason[0]}</h3>
                <p>{reason[1]}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-band">
        <div className="container">
          <div>
            <span className="eyebrow">{t.nav.contact}</span>
            <h2>{t.home.contactTitle}</h2>
            <p>{t.home.contactText}</p>
          </div>
          <div className="placeholder-contact">
            {contact.phone && (
              <>
                <span>{t.contact.phone}</span>
                <b>{contact.phone}</b>
              </>
            )}
            {contact.businessHours && (
              <>
                <span>{t.contact.hours}</span>
                <b>{contact.businessHours}</b>
              </>
            )}
          </div>
          <Link className="btn btn-light" href="/contact">
            {t.nav.contact}
            <HomeIcon name="arrow" />
          </Link>
        </div>
      </section>
    </main>
  );
}
 