import { BriefcaseBusiness, CodeXml, FolderOpen, Globe, Monitor } from "lucide-react";
import { OrganizationLogo } from "@/components/shared/brand-logo";
import { experienceLogoIds } from "@/data/brands";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Locale, PortfolioData } from "@/types/portfolio";
import { t, tList } from "@/types/portfolio";

const roleIcons = {
  "webtales-portugal": Globe,
  "webtales-engineering": CodeXml,
  "marsa-maroc": Monitor,
};

const copy = {
  fr: { title: "Du code au produit.", description: "Un parcours construit sur le terrain : développer, comprendre les enjeux métier, puis faire le lien entre les deux.", present: "Expérience actuelle", company: "WebTales", link: "Les projets en pratique" },
  en: { title: "From code to product.", description: "A path shaped by practice: building software, understanding business needs, and connecting the two.", present: "Current experience", company: "WebTales", link: "See the work behind it" },
};

export function ExperienceSection({ locale, data }: { locale: Locale; data: PortfolioData }) {
  const text = copy[locale];
  return <section id="experience" className="section-shell container" aria-label={t(locale, data.experience.heading)}>
    <SectionHeading index={1} eyebrow={t(locale, data.labels.experienceEyebrow)} title={text.title} description={text.description} />
    <div className="experience-list">
      {data.experience.items.map((item, index) => {
        const Icon = roleIcons[item.id as keyof typeof roleIcons] ?? BriefcaseBusiness;
        return <article key={item.id} className={`experience-row ${index === 0 ? "experience-current" : ""}`}>
        <div className="experience-context">{experienceLogoIds[item.id] && <OrganizationLogo id={experienceLogoIds[item.id]!} compact />}<span className="experience-order" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><p>{t(locale, item.period)}</p><span>{t(locale, item.location)}</span>{item.employmentType && <small>{t(locale, item.employmentType)}</small>}</div>
        <div className="experience-main"><div className="experience-title"><div><p className="eyebrow">{item.company}</p><h3>{t(locale, item.role)}</h3></div>{index === 0 ? <span className="current-marker" aria-hidden="true" /> : <Icon className="experience-role-icon" size={22} strokeWidth={1.6} aria-hidden />}</div><p className="experience-summary">{t(locale, item.summary)}</p>{item.bullets[locale].length > 0 && <ul className="experience-bullets">{tList(locale, item.bullets).slice(0, 3).map(bullet => <li key={bullet}>{bullet}</li>)}</ul>}{item.tag && <span className="experience-note">{t(locale, item.tag)}</span>}</div>
      </article>;
      })}
    </div>
    <div className="section-end-link"><a href="#projects" className="text-link"><FolderOpen size={18} aria-hidden />{text.link}</a></div>
  </section>;
}
