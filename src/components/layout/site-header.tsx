"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BriefcaseBusiness, FolderOpen, GraduationCap, House, Layers, Menu, MessageCircle, UserRound, X } from "lucide-react";
import { SiteWordmark } from "@/components/shared/site-wordmark";
import { LanguageToggle } from "@/components/shared/language-toggle";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { useActiveSection } from "@/hooks/use-active-section";
import type { Locale, NavItem, PortfolioData } from "@/types/portfolio";

const sectionIcons = {
  hero: House,
  experience: BriefcaseBusiness,
  projects: FolderOpen,
  skills: Layers,
  education: GraduationCap,
  about: UserRound,
  contact: MessageCircle,
};

interface SiteHeaderProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  navItems: NavItem[];
  profile: PortfolioData["profile"];
  githubUrl: string;
  linkedinUrl: string;
  labels: { languageSwitchLabel: string; themeSwitchLabel: string; menuLabel: string; closeLabel: string; };
}

export function SiteHeader({ locale, onLocaleChange, navItems, labels }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const sectionIds = useMemo(() => navItems.map(item => item.id), [navItems]);
  const activeSection = useActiveSection(sectionIds);
  const mainItems = navItems.filter(item => item.id !== "hero" && item.id !== "contact");

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1100px)");
    const closeOnDesktop = () => { if (media.matches) setOpen(false); };
    media.addEventListener("change", closeOnDesktop);
    return () => media.removeEventListener("change", closeOnDesktop);
  }, []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); menuButton.current?.focus(); }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <SiteWordmark locale={locale} href="#hero" onClick={() => setOpen(false)} />
        <nav className="desktop-nav" aria-label={locale === "fr" ? "Navigation principale" : "Main navigation"}>
          {mainItems.map(item => <a key={item.id} href={`#${item.id}`} aria-current={activeSection === item.id ? "location" : undefined}>{item.label[locale]}</a>)}
        </nav>
        <div className="header-controls">
          <LanguageToggle locale={locale} onChange={onLocaleChange} ariaLabel={labels.languageSwitchLabel} />
          <ThemeToggle ariaLabel={labels.themeSwitchLabel} />
          <a className="header-contact" href="#contact">Contact <MessageCircle size={16} aria-hidden /></a>
          <button ref={menuButton} type="button" className="icon-button menu-button" aria-label={open ? labels.closeLabel : labels.menuLabel} aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(!open)}>{open ? <X size={21} aria-hidden /> : <Menu size={21} aria-hidden />}</button>
        </div>
      </div>
      <nav id="mobile-navigation" className="mobile-nav container" hidden={!open} aria-label={locale === "fr" ? "Navigation mobile" : "Mobile navigation"}>
        {navItems.map((item, index) => {
          const Icon = sectionIcons[item.id as keyof typeof sectionIcons] ?? FolderOpen;
          return <a key={item.id} href={`#${item.id}`} aria-current={activeSection === item.id ? "location" : undefined} onClick={() => setOpen(false)}><span className="nav-number" aria-hidden="true">{String(index).padStart(2, "0")}</span>{item.label[locale]}<Icon size={20} strokeWidth={1.6} aria-hidden /></a>;
        })}
      </nav>
    </header>
  );
}
