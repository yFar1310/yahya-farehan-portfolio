import Link from "next/link";
import { BookOpen, CodeXml } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { TechnologyLabel } from "@/components/shared/brand-logo";
import { ProjectVisual } from "@/components/shared/project-visual";
import { ProjectIcon } from "@/components/shared/project-icon";
import type { Locale, PortfolioData, ProjectItem } from "@/types/portfolio";
import { t } from "@/types/portfolio";

const copy = {
  fr: { title: "Des idées, mises en pratique.", description: "Une sélection de projets professionnels et académiques. Le contexte, les contributions et les choix techniques, sans raccourcis.", read: "Lire l’étude de cas", source: "Code source", private: "Code privé", contribution: "Ma contribution", more: "D’autres terrains d’exploration", diagram: "Illustrations conceptuelles des approches techniques." },
  en: { title: "Ideas, put into practice.", description: "Selected professional and academic work. The context, contributions and technical decisions behind each project.", read: "Read case study", source: "Source code", private: "Private source", contribution: "My contribution", more: "More ground to explore", diagram: "Conceptual illustrations of the technical approaches." },
};

function ProjectLinks({ project, locale }: { project: ProjectItem; locale: Locale }) {
  const text = copy[locale];
  return <div className="project-links"><Link className="text-link" href={`/projects/${project.slug}/`} aria-label={`${text.read} — ${project.title}`}><BookOpen size={17} aria-hidden />{text.read}</Link>{project.github ? <a href={project.github} target="_blank" rel="noopener noreferrer" className="project-source" aria-label={`${text.source} — ${project.title}`}><CodeXml size={16} aria-hidden />GitHub</a> : <span className="project-source">{text.private}</span>}</div>;
}

export function ProjectsSection({ locale, data }: { locale: Locale; data: PortfolioData }) {
  const text = copy[locale];
  const projects = data.projects.items.filter(item => item.visibility === "published");
  return <section id="projects" className="projects-section section-shell" aria-label={t(locale, data.projects.heading)}><div className="container">
    <SectionHeading index={2} eyebrow={t(locale, data.labels.projectsEyebrow)} title={text.title} description={text.description} />
    <div className="featured-projects">{projects.slice(0, 4).map(project => <article key={project.id} className="featured-project">
      <Link href={`/projects/${project.slug}/`} className="project-image-link" aria-label={`${text.read} — ${project.title}`}><ProjectVisual kind={project.slug} locale={locale} /></Link>
      <div className="project-card-copy"><span className="eyebrow">{t(locale, project.status)}</span><div className="project-title-line"><h3><Link href={`/projects/${project.slug}/`}>{project.title}</Link></h3><ProjectIcon slug={project.slug} size={25} /></div><p>{t(locale, project.summary)}</p><p className="project-role"><span>{text.contribution} — </span>{t(locale, project.role)}</p><div className="project-technologies">{project.tech.slice(0, 4).map(tech => <span key={tech}><TechnologyLabel name={tech} /></span>)}</div><ProjectLinks project={project} locale={locale} /></div>
    </article>)}</div>
    <p className="visual-disclaimer">{text.diagram}</p>
    <div className="additional-projects"><p className="eyebrow">{text.more}</p>{projects.slice(4).map((project, index) => <article key={project.id} className="project-row"><span className="project-row-index" aria-hidden="true">{String(index + 5).padStart(2, "0")}</span><div><span className="eyebrow">{t(locale, project.status)}</span><h3><Link href={`/projects/${project.slug}/`}>{project.title}</Link></h3><p>{t(locale, project.summary)}</p></div><ProjectLinks project={project} locale={locale} /></article>)}</div>
  </div></section>;
}
