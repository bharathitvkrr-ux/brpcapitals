"use client";

import { getTranslations } from "../../lib/i18n";
import { kulukalSchemes } from "../../features/schemes/data/schemes.static";
import { usePublicLanguage } from "./public-language-provider";
import PageHero from "./page-hero";
import SchemeCard from "./scheme-card";

export default function KulukalPage() {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);

  return (
    <main className="kulukal-page">
      <PageHero
        eyebrow={t.schemePages.kulukal.eyebrow}
        title={t.schemePages.kulukal.title}
        text={t.schemePages.kulukal.intro}
      />
      <section className="section scheme-section">
        <div className="container">
          <div className="scheme-grid scheme-grid--two">
            {kulukalSchemes.map((scheme) => {
              const prizeMoneyReward = scheme.eligibleWinnerRewardOptions.find(
                (reward) => reward.kind === "prizeMoney",
              );

              if (!prizeMoneyReward) {
                throw new Error(
                  `Missing prize-money reward for scheme ${scheme.id}`,
                );
              }

              return (
                <SchemeCard
                  key={scheme.id}
                  title={scheme.name[language]}
                  applyLabel={t.nav.apply}
                  applyHref={`/apply?schemeId=${encodeURIComponent(scheme.id)}`}
                >
                  <dl className="scheme-facts">
                    <div>
                      <dt>{t.schemePages.kulukal.duration}</dt>
                      <dd>
                        {scheme.durationWeeks} {t.schemePages.shared.weeks}
                      </dd>
                    </div>
                    <div>
                      <dt>{t.schemePages.kulukal.weeklyPayment}</dt>
                      <dd>{scheme.weeklyPayment}</dd>
                    </div>
                    <div>
                      <dt>{t.schemePages.kulukal.eligibleWinner}</dt>
                      <dd>
                        {t.schemePages.kulukal.giftBoxOr}{" "}
                        {prizeMoneyReward.amount}{" "}
                        {t.schemePages.kulukal.prizeMoney}
                      </dd>
                    </div>
                    <div>
                      <dt>{t.schemePages.kulukal.festivalWinner}</dt>
                      <dd>
                        {scheme.festivalWinnerReward.prizeMoney}{" "}
                        {t.schemePages.kulukal.plusFullAmountPaidBack}
                      </dd>
                    </div>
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
