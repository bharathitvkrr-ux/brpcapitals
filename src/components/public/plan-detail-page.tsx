"use client";

import Link from "next/link";
import type { Plan } from "../../features/plans/types";
import { getTranslations } from "../../lib/i18n";
import { usePublicLanguage } from "./public-language-provider";
import PublicIcon from "./public-icon";

export default function PlanDetailPage({ plan }: { plan: Plan }) {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);
  const isWeekly = plan.category === "weekly";
  const categoryName = isWeekly ? t.details.weekly : t.details.monthly;
  const period = isWeekly ? t.common.week : t.common.month;

  return (
    <main className="section details-page">
      <div className="container">
        <nav className="breadcrumbs" aria-label={t.details.category}>
          <Link href="/">{t.nav.home}</Link>
          <span aria-hidden="true">/</span>
          <Link href={`/plans/${plan.category}`}>
            {isWeekly ? t.nav.weekly : t.nav.monthly}
          </Link>
          <span aria-hidden="true">/</span>
          <b>
            {t.planPrefixes[plan.category]} {plan.name[language]}
          </b>
        </nav>

        <div className="details-grid">
          <div className="details-copy">
            <span className="eyebrow">{categoryName}</span>
            <h1>
              {t.planPrefixes[plan.category]} {plan.name[language]}
            </h1>
            <p>{t.details.intro}</p>
            <div className="detail-actions">
              <Link
                className="btn btn-primary"
                href={`/apply/${plan.id}`}
              >
                {t.details.apply}
                <PublicIcon name="arrow" />
              </Link>
              <Link
                className="btn btn-secondary"
                href={`/plans/${plan.category}`}
              >
                {t.common.back}
              </Link>
            </div>
          </div>

          <div className="detail-card">
            <div className="detail-price">
              <span>
                {isWeekly
                  ? t.common.weeklyContribution
                  : t.common.monthlyContribution}
              </span>
              <b>{plan.amount}</b>
              <small>
                / {period}
              </small>
            </div>
            <div className="detail-rows">
              <div>
                <span>{t.common.duration}</span>
                <b>{plan.duration[language]}</b>
              </div>
              <div>
                <span>{t.common.total}</span>
                <b>{plan.total}</b>
              </div>
              <div>
                <span>{t.common.advertised}</span>
                <b>{plan.advertised}</b>
              </div>
            </div>
            <div className="bonus-note">
              <PublicIcon name="shield" />
              <div>
                <b>{t.details.noteTitle}</b>
                <p>{t.details.note}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
