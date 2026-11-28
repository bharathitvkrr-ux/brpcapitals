"use client";

import Link from "next/link";
import { getTranslations } from "../../lib/i18n";
import { usePublicLanguage } from "./public-language-provider";
import { getConfirmedContactDetails, siteConfig } from "../../lib/site-config";

export default function SiteFooter() {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);
  const contact = getConfirmedContactDetails();
  const hasContactDetails = Object.keys(contact).length > 0;

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <div className="footer-brand">{siteConfig.brand.name}</div>
          <p>{t.footer.description}</p>
        </div>
        <div>
          <h3>{t.footer.quick}</h3>
          <Link href="/">{t.nav.home}</Link>
          <Link href="/about">{t.nav.about}</Link>
          <Link href="/contact">{t.nav.contact}</Link>
        </div>
        <div>
          <h3>{t.footer.plans}</h3>
          <Link href="/plans/weekly">{t.nav.weekly}</Link>
          <Link href="/plans/monthly">{t.nav.monthly}</Link>
          <Link href="/apply">{t.nav.apply}</Link>
        </div>
        <div>
          <h3>{t.footer.contact}</h3>
          {contact.phone && (
            <a href={`tel:${contact.phone}`}>{contact.phone}</a>
          )}
          {contact.email && (
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          )}
          {contact.address && <p>{contact.address}</p>}
          {contact.businessHours && (
            <p>
              {t.contact.hours}: {contact.businessHours}
            </p>
          )}
          {!hasContactDetails && <p>{t.contact.detailsUnavailable}</p>}
        </div>
      </div>
      <div className="container copyright">
        © {new Date().getFullYear()} {siteConfig.brand.name}. {t.footer.rights}
      </div>
    </footer>
  );
}
