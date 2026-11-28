"use client";

import { getTranslations } from "../../lib/i18n";
import { getConfirmedContactDetails } from "../../lib/site-config";
import { usePublicLanguage } from "./public-language-provider";
import PageHero from "./page-hero";

export default function ContactPage() {
  const { language } = usePublicLanguage();
  const t = getTranslations(language);
  const contact = getConfirmedContactDetails();
  const hasContactDetails = Object.keys(contact).length > 0;

  return (
    <main className="contact-page">
      <PageHero
        eyebrow={t.nav.contact}
        title={t.contact.title}
        text={t.contact.subtitle}
      />

      <section className="section cream">
        <div className="container">
          {hasContactDetails ? (
            <div className="approach-grid">
              {contact.phone && (
                <article className="approach-card">
                  <h3>{t.contact.phone}</h3>
                  <p>
                    <a href={`tel:${contact.phone}`}>{contact.phone}</a>
                  </p>
                </article>
              )}
              {contact.email && (
                <article className="approach-card">
                  <h3>{t.contact.email}</h3>
                  <p>
                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                  </p>
                </article>
              )}
              {contact.address && (
                <article className="approach-card">
                  <h3>{t.contact.address}</h3>
                  <p>{contact.address}</p>
                </article>
              )}
              {contact.businessHours && (
                <article className="approach-card">
                  <h3>{t.contact.hours}</h3>
                  <p>{contact.businessHours}</p>
                </article>
              )}
            </div>
          ) : (
            <p className="centered">{t.contact.detailsUnavailable}</p>
          )}
        </div>
      </section>
    </main>
  );
}
