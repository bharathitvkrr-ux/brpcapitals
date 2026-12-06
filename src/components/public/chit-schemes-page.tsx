"use client";

import { getTranslations } from "../../lib/i18n";
import { chitSchemes } from "../../features/schemes/data/schemes.static";
import type { ChitPendingDetail } from "../../features/schemes/types";
import { usePublicLanguage } from "./public-language-provider";
import PageHero from "./page-hero";
import SchemeCard from "./scheme-card";

export default function ChitSchemesPage() {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);
  const pendingDetailLabels: Record<ChitPendingDetail["id"], string> = {
    monthWiseSchedule: t.schemePages.chit.monthWiseSchedule,
    paymentSchedule: t.schemePages.chit.paymentSchedule,
    duration: t.schemePages.chit.duration,
    dividendDetails: t.schemePages.chit.dividendDetails,
    prizeDetails: t.schemePages.chit.prizeDetails,
  };

  return (
    <main className="chit-schemes-page">
      <PageHero
        eyebrow={t.schemePages.chit.eyebrow}
        title={t.schemePages.chit.title}
        text={t.schemePages.chit.intro}
      />
      <section className="section scheme-section">
        <div className="container">
          <div className="scheme-grid scheme-grid--three">
            {chitSchemes.map((scheme) => {
              return (
                <SchemeCard
                  key={scheme.id}
                  title={scheme.name[language]}
                  applyLabel={t.nav.apply}
                  applyHref={`/apply?schemeId=${encodeURIComponent(scheme.id)}`}
                >
                  <dl className="scheme-facts">
                    {scheme.monthlyPayment && (
                      <div>
                        <dt>{t.schemePages.chit.monthlyPayment}</dt>
                        <dd>{scheme.monthlyPayment}</dd>
                      </div>
                    )}
                    {scheme.durationMonths && (
                      <div>
                        <dt>{t.schemePages.chit.duration}</dt>
                        <dd>
                          {scheme.durationMonths} {t.schemePages.shared.months}
                        </dd>
                      </div>
                    )}
                    {scheme.pendingDetails.map((detail) => (
                      <div className="scheme-fact-pending" key={detail.id}>
                        <dt>{pendingDetailLabels[detail.id]}</dt>
                        <dd>
                          <span className="scheme-coming-soon">
                            {t.schemePages.shared.comingSoon}
                          </span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </SchemeCard>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
