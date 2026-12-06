"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { getTranslations } from "../../lib/i18n";
import {
  isApplicationReturnPath,
  type ApplicationReturnPath,
} from "../../lib/application-return-path";
import PageHero from "./page-hero";
import PublicIcon from "./public-icon";
import { usePublicLanguage } from "./public-language-provider";

export default function ApplicationSuccessPage() {
  const searchParams = useSearchParams();
  const applicationId = searchParams.get("applicationId")?.trim() ?? "";
  const { language } = usePublicLanguage();
  const t = getTranslations(language);
  const [verificationState, setVerificationState] = useState<
    "loading" | "valid" | "invalid"
  >(applicationId ? "loading" : "invalid");
  const [returnPath, setReturnPath] =
    useState<ApplicationReturnPath>("/plans");

  useEffect(() => {
    if (!applicationId) {
      return;
    }

    const controller = new AbortController();

    void fetch(
      `/api/applications?applicationId=${encodeURIComponent(applicationId)}`,
      { signal: controller.signal },
    )
      .then(async (response) => {
        if (!response.ok) {
          setVerificationState("invalid");
          return;
        }

        const result = (await response.json()) as {
          applicationId?: unknown;
          returnPath?: unknown;
        };
        const verifiedReturnPath = result.returnPath ?? "/plans";
        if (
          result.applicationId !== applicationId ||
          !isApplicationReturnPath(verifiedReturnPath)
        ) {
          setVerificationState("invalid");
          return;
        }

        setReturnPath(verifiedReturnPath);
        setVerificationState("valid");
      })
      .catch(() => setVerificationState("invalid"));

    return () => controller.abort();
  }, [applicationId]);

  const backLabel =
    returnPath === "/kulukal"
      ? t.applicationSuccess.backToKulukal
      : returnPath === "/chit-schemes"
        ? t.applicationSuccess.backToChitSchemes
        : t.applicationSuccess.back;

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
            {verificationState === "loading" && (
              <h2>{t.applicationSuccess.loading}</h2>
            )}
            {verificationState === "invalid" && (
              <h2>{t.applicationSuccess.invalidReference}</h2>
            )}
            {verificationState === "valid" && (
              <>
                <h2>{t.applicationSuccess.message}</h2>
                <p className="success-reference">
                  <span>{t.applicationSuccess.reference}</span>
                  <b>{applicationId}</b>
                </p>
              </>
            )}
            <Link className="btn btn-primary" href={returnPath}>
              {backLabel}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
