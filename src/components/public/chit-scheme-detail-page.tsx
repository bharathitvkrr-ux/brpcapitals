"use client";

import Link from "next/link";
import type { ChitScheme } from "../../features/schemes/types";
import { formatRupees } from "../../features/schemes/format-rupees";
import { getTranslations } from "../../lib/i18n";
import { usePublicLanguage } from "./public-language-provider";

export default function ChitSchemeDetailPage({
  scheme,
}: {
  scheme: ChitScheme;
}) {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);
  const copy = t.schemePages.chit;

  return (
    <main className="chit-scheme-detail">
      <section className="chit-detail-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label={t.nav.mainNavigation}>
            <Link href="/">{t.nav.home}</Link>
            <span aria-hidden="true">/</span>
            <Link href="/chit-schemes">{copy.backToSchemes}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{scheme.name[language]}</span>
          </nav>

          <div className="chit-detail-heading">
            <h1 lang={language}>{scheme.name[language]}</h1>
            <dl className="chit-detail-facts">
              <div>
                <dt>{copy.schemeValue}</dt>
                <dd>{formatRupees(scheme.chitValue)}</dd>
              </div>
              <div>
                <dt>{copy.duration}</dt>
                <dd>
                  {scheme.durationMonths} {t.schemePages.shared.months}
                </dd>
              </div>
              <div>
                <dt>{copy.monthlyPayment}</dt>
                <dd>{formatRupees(scheme.monthlyBaseAmount)}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section
        className="section chit-detail-summary"
        aria-labelledby="chit-summary-heading"
      >
        <div className="container">
          <h2 id="chit-summary-heading">{copy.summaryTitle}</h2>
          <dl className="chit-summary-grid">
            <div>
              <dt>{copy.schemeValue}</dt>
              <dd>{formatRupees(scheme.chitValue)}</dd>
            </div>
            <div>
              <dt>{copy.totalAmountPaid}</dt>
              <dd>{formatRupees(scheme.totalAmountPaid)}</dd>
            </div>
            <div>
              <dt>{copy.totalAmountYouGet}</dt>
              <dd>
                {formatRupees(scheme.totalAmountYouGet)} + {copy.bonus}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section
        className="section chit-detail-schedule"
        aria-labelledby="chit-schedule-heading"
      >
        <div className="container">
          <h2 id="chit-schedule-heading">{copy.monthlySchedule}</h2>
          <div
            className="chit-schedule-scroll"
            role="region"
            aria-label={copy.monthlySchedule}
            tabIndex={0}
          >
            <table className="chit-schedule">
              <caption>{copy.monthlySchedule}</caption>
              <thead>
                <tr>
                  <th scope="col">{copy.month}</th>
                  <th scope="col">{copy.payment}</th>
                  <th scope="col">{copy.dividend}</th>
                  <th scope="col">{copy.prizeMoney}</th>
                  <th scope="col">{copy.comparison}</th>
                </tr>
              </thead>
              <tbody>
                {scheme.schedule.map((row) => (
                  <tr key={row.month}>
                    <th scope="row">{row.month}</th>
                    <td>{formatRupees(row.payment)}</td>
                    <td>{formatRupees(row.dividend)}</td>
                    <td>{formatRupees(row.prizeMoney)}</td>
                    <td>{formatRupees(row.comparison)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section
        className="chit-detail-close"
        aria-labelledby="chit-bottom-summary-heading"
      >
        <div className="container">
          <h2 id="chit-bottom-summary-heading">{copy.bottomSummaryTitle}</h2>
          <dl className="chit-bottom-summary">
            <div>
              <dt>{copy.totalAmountPaid}</dt>
              <dd>{formatRupees(scheme.totalAmountPaid)}</dd>
            </div>
            <div>
              <dt>{copy.totalAmountYouGet}</dt>
              <dd>
                {formatRupees(scheme.totalAmountYouGet)} + {copy.bonus}
              </dd>
            </div>
          </dl>
          <div className="chit-detail-actions">
            <Link
              className="btn btn-primary"
              href={`/apply?schemeId=${encodeURIComponent(scheme.id)}`}
            >
              {t.nav.apply}
            </Link>
            <Link className="btn btn-secondary" href="/chit-schemes">
              {copy.backToSchemes}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
