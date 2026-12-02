"use client";

import { useSyncExternalStore } from "react";
import type { Locale } from "@/types/portfolio";

interface LanguageToggleProps {
  locale: Locale;
  onChange: (locale: Locale) => void;
  ariaLabel: string;
  compact?: boolean;
}

export function LanguageToggle({ locale, onChange, ariaLabel }: LanguageToggleProps) {
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  return (
    <div role="group" aria-label={ariaLabel} className="language-switch">
      <button type="button" disabled={!mounted} lang="fr" onClick={() => onChange("fr")} aria-pressed={locale === "fr"}>FR</button>
      <span aria-hidden="true">/</span>
      <button type="button" disabled={!mounted} lang="en" onClick={() => onChange("en")} aria-pressed={locale === "en"}>EN</button>
    </div>
  );
}
