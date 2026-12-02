import { ArrowUpRight } from "lucide-react";
import { OrganizationLogo } from "@/components/shared/brand-logo";
import { educationLogoIds } from "@/data/brands";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Locale, PortfolioData } from "@/types/portfolio";
import { t } from "@/types/portfolio";

const copy = {
  fr: { title: "Apprendre, en profondeur.", description: "Un double cursus en cours pour associer les fondations de l’ingénierie informatique à la Science des Données.", ongoing: "Diplôme attendu en 2027", foundation: "Les premières fondations", source: "Découvrir le programme IMSD" },
  en: { title: "Learning, in depth.", description: "An ongoing dual-degree pathway combining computer science engineering with data science.", ongoing: "Expected graduation in 2027", foundation: "The early foundations", source: "Explore the IMSD programme" },
};
const programme = "https://www.universite-paris-saclay.fr/formation/master/innovation-entreprise-et-societe/m2-innovation-marches-et-science-des-donnees-imsd";

export function EducationSection({ locale, data }: { locale: Locale; data: PortfolioData }) {
  const text = copy[locale];
  return <section id="education" className="education-section section-shell" aria-label={t(locale, data.education.heading)}><div className="container"><SectionHeading index={4} eyebrow={t(locale, data.labels.educationEyebrow)} title={text.title} description={text.description} />
    <div className="education-grid">{data.education.items.slice(0, 2).map(item => <article key={item.id} className="education-degree">{educationLogoIds[item.id] && <OrganizationLogo id={educationLogoIds[item.id]!} />}<span className="eyebrow">{t(locale, item.period)}</span><h3>{t(locale, item.institution)}</h3><p>{t(locale, item.degree)}</p><span className="degree-status"><span aria-hidden="true" />{text.ongoing}</span>{item.id === "imsd" && <a className="text-link" href={programme} target="_blank" rel="noopener noreferrer">{text.source}<ArrowUpRight size={15} aria-hidden /></a>}</article>)}</div>
    <div className="education-foundations"><p className="eyebrow">{text.foundation}</p>{data.education.items.slice(2).map(item => <article key={item.id} className="education-foundation-item">{item.id === "burgundy-cs" && <OrganizationLogo id="bourgogne" compact />}<span>{t(locale, item.period)}</span><h3>{t(locale, item.institution)}</h3><p>{t(locale, item.degree)}</p></article>)}</div>
  </div></section>;
}
