"use client";

import { getTranslations } from "../../lib/i18n";
import { chitSchemes } from "../../features/schemes/data/schemes.static";
import { formatRupees } from "../../features/schemes/format-rupees";
import { usePublicLanguage } from "./public-language-provider";
import PageHero from "./page-hero";
import SchemeCard from "./scheme-card";

export default function ChitSchemesPage() {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);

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
            {chitSchemes.map((scheme) => (
              <SchemeCard
                key={scheme.id}
                title={`${formatRupees(scheme.chitValue)} ${t.schemePages.chit.cardTitleSuffix}`}
                applyLabel={t.nav.apply}
                applyHref={`/apply?schemeId=${encodeURIComponent(scheme.id)}`}
                selectPlanLabel={t.schemePages.chit.selectPlan}
              >
                <dl className="scheme-facts">
                  <div>
                    <dt>{t.schemePages.chit.schemeValue}</dt>
                    <dd>{formatRupees(scheme.chitValue)}</dd>
                  </div>
                </dl>
              </SchemeCard>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
