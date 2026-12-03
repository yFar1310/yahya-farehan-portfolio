import Link from "next/link";
import type { MouseEventHandler } from "react";
import type { Locale } from "@/types/portfolio";

interface SiteWordmarkProps {
  locale: Locale;
  href?: string;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

/** A single personal identity shared by the homepage, case studies and credits. */
export function SiteWordmark({ locale, href = "/", onClick }: SiteWordmarkProps) {
  const label = locale === "fr" ? "Yahya Farehan — Accueil" : "Yahya Farehan — Home";
  const content = <>
    <span className="wordmark-monogram" aria-hidden="true">yf<span>.</span></span>
    <span className="wordmark-name">Yahya<br />Farehan</span>
  </>;

  return href.startsWith("#")
    ? <a href={href} className="wordmark" onClick={onClick} aria-label={label}>{content}</a>
    : <Link href={href} className="wordmark" onClick={onClick} aria-label={label}>{content}</Link>;
}
