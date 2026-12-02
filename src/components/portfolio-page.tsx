"use client";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { AboutSection } from "@/components/sections/about-section";
import { ContactSection } from "@/components/sections/contact-section";
import { EducationSection } from "@/components/sections/education-section";
import { ExperienceSection } from "@/components/sections/experience-section";
import { HeroSection } from "@/components/sections/hero-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { useLocale } from "@/hooks/use-locale";
import { portfolioData } from "@/data/portfolio";
import { t, tList } from "@/types/portfolio";

export function PortfolioPage() {
  const { locale, setLocale } = useLocale();
  return <div className="portfolio-page">
    <a href="#main-content" className="skip-link">{locale === "fr" ? "Aller au contenu" : "Skip to content"}</a>
    <SiteHeader locale={locale} onLocaleChange={setLocale} navItems={portfolioData.navItems} profile={portfolioData.profile} githubUrl={portfolioData.profile.github} linkedinUrl={portfolioData.profile.linkedin} labels={{ languageSwitchLabel: t(locale, portfolioData.labels.languageSwitchLabel), themeSwitchLabel: t(locale, portfolioData.labels.themeSwitchLabel), menuLabel: t(locale, portfolioData.labels.menuLabel), closeLabel: t(locale, portfolioData.labels.closeLabel) }} />
    <main id="main-content" tabIndex={-1}>
      <HeroSection locale={locale} data={portfolioData} />
      <ExperienceSection locale={locale} data={portfolioData} />
      <ProjectsSection locale={locale} data={portfolioData} />
      <SkillsSection locale={locale} data={portfolioData} />
      <EducationSection locale={locale} data={portfolioData} />
      <AboutSection locale={locale} data={portfolioData} />
      <ContactSection locale={locale} data={portfolioData} />
    </main>
    <SiteFooter locale={locale} name={portfolioData.profile.name} rights={t(locale, portfolioData.footer.rights)} builtWith={t(locale, portfolioData.labels.footerBuiltWith)} humanLabel={t(locale, portfolioData.labels.footerHumanLabel)} interests={tList(locale, portfolioData.footer.interests)} />
  </div>;
}
