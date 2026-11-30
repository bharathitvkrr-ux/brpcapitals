"use client";

import Link from "next/link";
import { plans } from "../../features/plans/data/plans.static";
import type { PlanCategory } from "../../features/plans/types";
import { getTranslations } from "../../lib/i18n";
import { usePublicLanguage } from "./public-language-provider";
import PageHero from "./page-hero";
import PlanCard from "./plan-card";
import PublicIcon from "./public-icon";

function PlanDisclosure({ text }: { text: string }) {
  return (
    <div className="disclosure">
      <PublicIcon name="shield" />
      <p>{text}</p>
    </div>
  );
}

export default function PlanListPage({
  category,
}: {
  category?: PlanCategory;
}) {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);
  const categories: PlanCategory[] = category
    ? [category]
    : ["weekly", "monthly"];
  const pageTitle =
    category === "weekly"
      ?  t.list.weeklyTitle
      : category === "monthly"
        ? t.list.monthlyTitle
        : t.home.plansTitle;
  const pageText =
    category === "weekly"
      ? t.list.weeklyText
      : category === "monthly"
        ? t.list.monthlyText
        : t.home.plansText;
  const eyebrow =
    category === "weekly"
      ? t.nav.weekly
      : category === "monthly"
        ? t.nav.monthly
        : t.home.plansEyebrow;

  return (
    <main className="plans-page">
      <PageHero eyebrow={eyebrow} title={pageTitle} text={pageText} />

      <section className="section cream">
        <div className="container">
          {category ? (
            <div
              className={`plans-grid${plans.filter((plan) => plan.category === category).length === 3 ? " three" : ""}`}
            >
              {plans
                .filter((plan) => plan.category === category)
                .map((plan) => (
                  <PlanCard key={plan.id} plan={plan} />
                ))}
            </div>
          ) : (
            categories.map((planCategory) => {
              const categoryPlans = plans.filter(
                (plan) => plan.category === planCategory,
              );
              const isWeekly = planCategory === "weekly";
              const title = isWeekly ?  t.home.weeklyTitle : t.home.monthlyTitle;
              const text = isWeekly ? t.home.weeklyText : t.home.monthlyText;

              return (
                <section
                  className="plan-list-group"
                  key={planCategory}
                  aria-labelledby={`plans-${planCategory}-heading`}
                >
                  <div className="plan-category-head">
                    <div>
                      <h2 id={`plans-${planCategory}-heading`}>{title}</h2>
                      <p>{text}</p>
                    </div>
                    <Link
                      className="btn btn-secondary"
                      href={`/plans/${planCategory}`}
                    >
                      {isWeekly ? t.home.allWeekly : t.home.allMonthly}
                    </Link>
                  </div>
                  <div
                    className={`plans-grid${categoryPlans.length === 3 ? " three" : ""}`}
                  >
                    {categoryPlans.map((plan) => (
                      <PlanCard key={plan.id} plan={plan} />
                    ))}
                  </div>
                </section>
              );
            })
          )}
          <PlanDisclosure text={t.disclosure} />
        </div>
      </section>
    </main>
  );
}
