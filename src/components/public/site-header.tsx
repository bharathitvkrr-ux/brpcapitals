"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { getTranslations } from "../../lib/i18n";
import { isSchemeLandingPath } from "../../lib/public-routes";
import { usePublicLanguage } from "./public-language-provider";
import { siteConfig } from "../../lib/site-config";
import Image from "next/image";
import logo from "../../../public/logo.png"

export default function SiteHeader() {
  const pathname = usePathname();
  const { language, setLanguage } = usePublicLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const t = getTranslations(language);
  const isSchemeLanding = isSchemeLandingPath(pathname);

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/about", label: t.nav.about },
    { href: "/plans/weekly", label: t.nav.weekly },
    { href: "/plans/monthly", label: t.nav.monthly },
    { href: "/kulukal", label: t.nav.kulukal },
    { href: "/chit-schemes", label: t.nav.chitSchemes },
    { href: "/contact", label: t.nav.contact },
  ];

  const isActive = (href: string) => {
    const currentPath = pathname ?? "/";
    return href === "/"
      ? currentPath === href
      : currentPath === href || currentPath.startsWith(`${href}/`);
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={
        isSchemeLanding ? "site-header site-header--scheme-page" : "site-header"
      }
    >
      <div className="container nav-wrap">
        <Link
          className="brand"
          href="/"
          aria-label={siteConfig.brand.name}
          onClick={closeMenu}
        >
          <Image
            src={logo}
            alt={siteConfig.logo.alt}
            width={1744}
            height={901}
          />
        </Link>

        <nav className="desktop-nav" aria-label={t.nav.mainNavigation}>
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={isActive(href) ? "active" : undefined}
              aria-current={isActive(href) ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <div
            className="language"
            role="group"
            aria-label={t.nav.languageSwitcher}
          >
            <button
              type="button"
              className={language === "en" ? "selected" : undefined}
              lang="en"
              aria-pressed={language === "en"}
              onClick={() => setLanguage("en")}
            >
              English
            </button>
            <span aria-hidden="true">|</span>
            <button
              type="button"
              className={language === "ta" ? "selected" : undefined}
              lang="ta"
              aria-pressed={language === "ta"}
              onClick={() => setLanguage("ta")}
            >
              தமிழ்
            </button>
          </div>
          {isSchemeLanding ? (
            <span className="header-apply-notice">
              {t.schemePages.shared.applicationsComingSoon}
            </span>
          ) : (
            <Link className="btn btn-primary header-apply" href="/apply">
              {t.nav.apply}
            </Link>
          )}
          <button
            className="menu-btn"
            type="button"
            aria-label={t.nav.menu}
            aria-expanded={menuOpen}
            aria-controls="public-mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path d="m6 6 12 12M18 6 6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="mobile-nav"
          id="public-mobile-nav"
          aria-label={t.nav.mobileNavigation}
        >
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={isActive(href) ? "active" : undefined}
              aria-current={isActive(href) ? "page" : undefined}
              onClick={closeMenu}
            >
              {label}
            </Link>
          ))}
          {isSchemeLanding ? (
            <span className="mobile-nav-apply-notice">
              {t.schemePages.shared.applicationsComingSoon}
            </span>
          ) : (
            <Link href="/apply" onClick={closeMenu}>
              {t.nav.apply}
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
