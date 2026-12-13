import type { ReactNode } from "react";
import Link from "next/link";

export default function SchemeCard({
  title,
  applyLabel,
  applyHref,
  details,
  selectPlanLabel,
  children,
}: {
  title: string;
  applyLabel: string;
  applyHref: string;
  details?: { label: string; href: string };
  selectPlanLabel?: string;
  children: ReactNode;
}) {
  return (
    <article className="scheme-card">
      <header className="scheme-card__header">
        {selectPlanLabel && (
          <p className="scheme-card__select-plan">{selectPlanLabel}</p>
        )}
        <h2>{title}</h2>
      </header>
      <div className="scheme-card__details">{children}</div>
      <div className="scheme-card__actions">
        {details && (
          <Link
            className="btn btn-secondary"
            href={details.href}
            aria-label={`${details.label}: ${title}`}
          >
            {details.label}
          </Link>
        )}
        <Link
          className="btn btn-primary"
          href={applyHref}
          aria-label={`${applyLabel}: ${title}`}
        >
          {applyLabel}
        </Link>
      </div>
    </article>
  );
}
