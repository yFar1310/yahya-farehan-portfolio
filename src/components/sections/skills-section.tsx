import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { TechnologyLabel } from "@/components/shared/brand-logo";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Locale, PortfolioData } from "@/types/portfolio";
import { t, tList } from "@/types/portfolio";

const copy = {
  fr: { title: "Relier les disciplines.", description: "La technique pour comprendre les contraintes. Le produit pour garder le cap. La donnée pour enrichir les décisions.", proof: "Voir une mise en pratique" },
  en: { title: "Connecting disciplines.", description: "Engineering to understand constraints. Product thinking to keep direction. Data to inform better decisions.", proof: "Explore an application" },
};

export function SkillsSection({ locale, data }: { locale: Locale; data: PortfolioData }) {
  const text = copy[locale];
  return <section id="skills" className="section-shell container" aria-label={t(locale, data.skills.heading)}><SectionHeading index={3} eyebrow={t(locale, data.labels.skillsEyebrow)} title={text.title} description={text.description} /><div className="expertise-grid">{data.skills.groups.map((group, index) => <article key={group.id} className="expertise-item"><div className="expertise-top"><span className="expertise-index" aria-hidden="true">0{index + 1}</span>{group.scope && <span className="eyebrow">{t(locale, group.scope)}</span>}</div><h3>{t(locale, group.category)}</h3>{group.id === "software-engineering" && <div className="expertise-technologies"><TechnologyLabel name="TypeScript" /><TechnologyLabel name="Vue.js" /><TechnologyLabel name="Cloudflare" /><TechnologyLabel name="Clerk" /></div>}{group.id === "data-science" && <div className="expertise-technologies"><TechnologyLabel name="Python" /><TechnologyLabel name="R" /><TechnologyLabel name="scikit-learn" /><TechnologyLabel name="TensorFlow" /><TechnologyLabel name="Keras" /></div>}{group.description && <p>{t(locale, group.description)}</p>}<ul>{(group.localizedItems ? tList(locale, group.localizedItems) : group.items).map(item => <li key={item}>{item}</li>)}</ul>{group.evidenceSlug && <Link href={`/projects/${group.evidenceSlug}/`} className="text-link expertise-proof">{text.proof}<ArrowUpRight size={15} aria-hidden /></Link>}</article>)}</div></section>;
}
