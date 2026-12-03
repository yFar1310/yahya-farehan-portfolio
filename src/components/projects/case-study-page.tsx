"use client";

import Link from "next/link";
import { ArrowDown, ArrowLeft, BookOpen, CodeXml, FolderOpen, MessageCircle } from "lucide-react";
import { OrganizationLogo, TechnologyLabel } from "@/components/shared/brand-logo";
import { SiteWordmark } from "@/components/shared/site-wordmark";
import { LanguageToggle } from "@/components/shared/language-toggle";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ProjectIcon } from "@/components/shared/project-icon";
import { ProjectVisual } from "@/components/shared/project-visual";
import { portfolioData } from "@/data/portfolio";
import { useLocale } from "@/hooks/use-locale";
import type { Locale, ProjectItem } from "@/types/portfolio";
import { t, tList } from "@/types/portfolio";
import "./case-study.css";

const copy = {
  fr: {
    skip: "Aller à l’étude de cas", back: "Retour aux réalisations", home: "Retour à l’accueil",
    caseStudy: "Étude de cas", role: "Ma contribution", context: "Le contexte", problem: "La problématique",
    contributions: "Ce que j’ai apporté", architecture: "L’approche technique", focus: "Les enjeux d’ingénierie",
    decisions: "Les choix structurants", validation: "Validation", lessons: "Ce que j’en retiens", technologies: "Les technologies",
    source: "Explorer le code sur GitHub", private: "Code source privé", privateDetail: "Cette présentation décrit les contributions et les principes techniques du projet. Le code professionnel et les informations internes ne sont pas publiés.",
    public: "Code source public", publicDetail: "Le dépôt public permet d’explorer le projet et ses choix d’implémentation.",
    related: "Poursuivre l’exploration", read: "Lire l’étude de cas", contact: "Un sujet à partager ?", connect: "Échangeons sur LinkedIn", contents: "Dans cette étude", scroll: "Découvrir l’étude", rights: "Conçu et développé par Yahya Farehan.",
    migrationDiagram: "Schéma conceptuel : migration des contenus et de la navigation de Rubedo/Angular vers Astro et la génération statique.",
    testDiagram: "Schéma conceptuel : des scénarios utilisateurs à leur exécution automatisée et aux rapports de tests.",
  },
  en: {
    skip: "Skip to case study", back: "Back to selected work", home: "Back to home",
    caseStudy: "Case study", role: "My contribution", context: "The context", problem: "The problem",
    contributions: "What I contributed", architecture: "The technical approach", focus: "Engineering priorities",
    decisions: "Key decisions", validation: "Validation", lessons: "What I take from it", technologies: "The technologies",
    source: "Explore the code on GitHub", private: "Private source code", privateDetail: "This presentation describes contributions and technical principles. Professional source code and internal information are not published.",
    public: "Public source code", publicDetail: "The public repository offers a closer look at the project and its implementation choices.",
    related: "Continue exploring", read: "Read case study", contact: "Something to discuss?", connect: "Connect on LinkedIn", contents: "In this study", scroll: "Explore the study", rights: "Designed and built by Yahya Farehan.",
    migrationDiagram: "Conceptual diagram: migrating content and navigation from Rubedo/Angular to Astro and static generation.",
    testDiagram: "Conceptual diagram: from user scenarios to automated execution and test reports.",
  },
} satisfies Record<Locale, Record<string, string>>;

export function CaseStudyPage({ project }: { project: ProjectItem }) {
  const { locale, setLocale } = useLocale();
  const text = copy[locale];
  const otherProjects = portfolioData.projects.items
    .filter((item) => item.visibility === "published" && item.id !== project.id)
    .slice(0, 2);
  const paragraphs = [
    { id: "contribution", title: text.contributions, content: project.details.contributions },
    { id: "approach", title: text.architecture, content: project.details.architecture },
    { id: "engineering", title: text.focus, content: project.details.engineeringFocus },
  ];

  return (
    <div className="case-page">
      <a href="#case-content" className="case-skip">{text.skip}</a>
      <header className="case-header">
        <div className="container case-header-inner">
          <SiteWordmark locale={locale} />
          <div className="case-controls">
            <LanguageToggle locale={locale} onChange={setLocale} ariaLabel={t(locale, portfolioData.labels.languageSwitchLabel)} compact />
            <ThemeToggle ariaLabel={t(locale, portfolioData.labels.themeSwitchLabel)} />
          </div>
        </div>
      </header>
      <main id="case-content" className="container case-main" tabIndex={-1}>
        <Link href="/#projects" className="text-link case-back"><ArrowLeft size={16} aria-hidden />{text.back}</Link>
        <section className="case-hero" aria-labelledby="case-title">
          <div className="case-brand-row">{project.slug === "derichebourg" && <OrganizationLogo id="derichebourg" compact />}{project.confidentiality === "private-source" && <OrganizationLogo id="webtales" compact />}</div><div className="case-kicker"><span className="eyebrow">{text.caseStudy}</span><span>{t(locale, project.status)}</span></div>
          <h1 id="case-title">{project.title}<span aria-hidden="true">.</span></h1>
          <p className="case-summary">{t(locale, project.summary)}</p>
          <div className="case-facts">
            <div><span className="eyebrow">{text.role}</span><p>{t(locale, project.role)}</p></div>
            <div><span className="eyebrow">{text.technologies}</span><p>{project.tech.slice(0, 4).join(" · ")}</p></div>
            <a href="#context" className="case-discover" aria-label={text.scroll}><ArrowDown size={20} aria-hidden /></a>
          </div>
        </section>
        {(project.slug === "derichebourg" || project.slug === "testpilot") && <figure className="case-illustration">
          <ProjectVisual kind={project.slug} locale={locale} />
          <figcaption>{project.slug === "derichebourg" ? text.migrationDiagram : text.testDiagram}</figcaption>
        </figure>}
        <div className="case-body">
          <nav className="case-contents" aria-label={text.contents}>
            <span className="eyebrow">{text.contents}</span>
            <a href="#context">01 <span>{text.context}</span></a>
            {paragraphs.map((section, index) => <a key={section.id} href={`#${section.id}`}>{String(index + 2).padStart(2, "0")} <span>{section.title}</span></a>)}
            {project.details.lessons && <a href="#lessons">05 <span>{text.lessons}</span></a>}
          </nav>
          <article className="case-article" aria-label={`${text.caseStudy} — ${project.title}`}>
            <section id="context" className="case-section">
              <span className="eyebrow">01</span><h2>{text.context}</h2><p>{t(locale, project.details.context)}</p>
              {project.details.problem && <div className="case-problem"><h3>{text.problem}</h3><p>{t(locale, project.details.problem)}</p></div>}
            </section>
            {paragraphs.map((section, index) => (
              <section key={section.id} id={section.id} className="case-section">
                <span className="eyebrow">{String(index + 2).padStart(2, "0")}</span><h2>{section.title}</h2>
                <ul>{tList(locale, section.content).map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            ))}
            {project.details.decisions && <section className="case-section"><h2>{text.decisions}</h2><ul>{tList(locale, project.details.decisions).map((item) => <li key={item}>{item}</li>)}</ul></section>}
            {project.details.validation && <section className="case-section"><h2>{text.validation}</h2><p>{t(locale, project.details.validation)}</p></section>}
            {project.details.lessons && <section id="lessons" className="case-section case-lessons"><span className="eyebrow">05</span><h2>{text.lessons}</h2><p>{t(locale, project.details.lessons)}</p></section>}
            <section className="case-section case-stack"><h2>{text.technologies}</h2><ul>{project.tech.map((item) => <li key={item} className="tag"><TechnologyLabel name={item} /></li>)}</ul></section>
            <aside className="case-source" aria-label={project.github ? text.public : text.private}><h2>{project.github ? text.public : text.private}</h2><p>{project.github ? text.publicDetail : text.privateDetail}</p>{project.github && <a className="text-link" href={project.github} target="_blank" rel="noopener noreferrer"><CodeXml size={18} aria-hidden />{text.source}</a>}</aside>
          </article>
        </div>
        <section className="case-related" aria-labelledby="related-heading"><div className="section-topline"><span className="eyebrow">{text.related}</span><Link href="/#projects" className="text-link"><FolderOpen size={18} aria-hidden />{text.back}</Link></div><h2 id="related-heading">{text.related}<span aria-hidden="true">.</span></h2><div className="case-related-grid">{otherProjects.map((item) => <Link key={item.id} href={`/projects/${item.slug}/`} className="case-related-link"><span className="eyebrow">{t(locale, item.status)}</span><h3>{item.title}<ProjectIcon slug={item.slug} size={22} /></h3><p>{t(locale, item.summary)}</p><span className="text-link"><BookOpen size={17} aria-hidden />{text.read}</span></Link>)}</div></section>
      </main>
      <footer className="case-footer"><div className="container"><p>{text.contact}</p><a href={portfolioData.profile.linkedin} className="text-link" target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden />{text.connect}</a><Link href="/credits/" className="text-link">{locale === "fr" ? "Crédits des marques" : "Brand credits"}</Link><small>© {new Date().getFullYear()} Yahya Farehan · {text.rights}</small></div></footer>
    </div>
  );
}
