import type { ReactNode } from "react";
import Link from "next/link";

export default function SchemeCard({
  title,
  applyLabel,
  applyHref,
  children,
}: {
  title: string;
  applyLabel: string;
  applyHref: string;
  children: ReactNode;
}) {
  return (
    <article className="scheme-card">
      <header className="scheme-card__header">
        <h2>{title}</h2>
      </header>
      <div className="scheme-card__details">{children}</div>
      <div className="scheme-card__actions">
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
