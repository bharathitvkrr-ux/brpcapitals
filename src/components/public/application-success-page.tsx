"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getTranslations } from "../../lib/i18n";
import PageHero from "./page-hero";
import PublicIcon from "./public-icon";
import { usePublicLanguage } from "./public-language-provider";

export default function ApplicationSuccessPage() {
  const searchParams = useSearchParams();
  const applicationId = searchParams.get("applicationId")?.trim() ?? "";
  const { language } = usePublicLanguage();
  const t = getTranslations(language);

  return (
    <main className="application-success-page">
      <PageHero
        eyebrow={t.applicationSuccess.eyebrow}
        title={t.applicationSuccess.title}
        text={t.applicationSuccess.subtitle}
      />
      <section className="section cream">
        <div className="container">
          <div className="success-card" role="status">
            <span className="success-icon">
              <PublicIcon name="shield" size={34} />
            </span>
            <h2>{t.applicationSuccess.message}</h2>
            {applicationId && (
              <p className="success-reference">
                <span>{t.applicationSuccess.reference}</span>
                <b>{applicationId}</b>
              </p>
            )}
            <Link className="btn btn-primary" href="/plans">
              {t.applicationSuccess.back}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
