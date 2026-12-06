"use client";

import Link from "next/link";
import type { Plan } from "../../features/plans/types";
import { getTranslations } from "../../lib/i18n";
import { usePublicLanguage } from "./public-language-provider";

export default function PlanCard({ plan }: { plan: Plan }) {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);
  const isWeekly = plan.category === "weekly";
  const frequency = isWeekly
    ? t.common.weeklyContribution
    : t.common.monthlyContribution;
  const period = isWeekly ? t.common.week : t.common.month;

  return (
    <article className="plan-card ">
      <div className="plan-top">
        <span>{isWeekly ? t.form.weekly : t.form.monthly}</span>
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
        <Link className="btn btn-secondary" href={`/plans/${plan.id}`}>
          {t.common.view}
        </Link>
        <Link className="btn btn-primary" href={`/apply/${plan.id}`}>
          {t.common.apply}
        </Link>
      </div>
    </article>
  );
}
