"use client";

import Link from "next/link";
import { getTranslations } from "../../lib/i18n";
import { usePublicLanguage } from "./public-language-provider";
import PageHero from "./page-hero";
import PublicIcon from "./public-icon";

export default function AboutPage() {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);

  return (
    <main className="about-page">
      <PageHero
        eyebrow={t.nav.about}
        title={t.about.title}
        text={t.about.subtitle}
      />

      <section className="section">
        <div className="container editorial-grid">
          <span className="section-number">01</span>
          <div className="section-heading">
            <h2>{t.about.business}</h2>
          </div>
          <p className="large-copy">{t.about.businessText}</p>
        </div>
      </section>

      <section className="section cream">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow">{t.about.focusEyebrow}</span>
            <h2>{t.about.approach}</h2>
            <p>{t.about.approachText}</p>
          </div>
          <div className="approach-grid">
            {t.about.points.map((point, index) => (
              <article className="approach-card" key={point[0]}>
                <span>0{index + 1}</span>
                <h3>{point[0]}</h3>
                <p>{point[1]}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-panel">
            <div>
              <h2>{t.about.explore}</h2>
              <p>{t.about.exploreText}</p>
            </div>
            <div className="about-actions">
              <Link className="btn btn-light" href="/plans/weekly">
                {t.nav.weekly}
              </Link>
              <Link className="btn btn-light" href="/plans/monthly">
                {t.nav.monthly}
              </Link>
              <Link className="btn btn-primary" href="/apply">
                {t.nav.apply}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section compact">
        <div className="container centered">
          <PublicIcon name="phone" size={32} />
          <h2>{t.about.contactTitle}</h2>
          <p>{t.about.contactText}</p>
          <Link className="btn btn-secondary" href="/contact">
            {t.nav.contact}
          </Link>
        </div>
      </section>
    </main>
  );
}
