import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyPage } from "@/components/projects/case-study-page";
import { portfolioData } from "@/data/portfolio";
import { SITE_URL } from "@/lib/site-url";

export const dynamicParams = false;

type ProjectPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return portfolioData.projects.items
    .filter((project) => project.visibility === "published")
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = portfolioData.projects.items.find(
    (item) => item.slug === slug && item.visibility === "published"
  );
  if (!project) notFound();
  return {
    title: `${project.title} — Étude de cas`,
    description: project.summary.fr,
    alternates: { canonical: `${SITE_URL}/projects/${slug}/` },
    openGraph: {
      title: `${project.title} | Yahya Farehan`,
      description: project.summary.fr,
      type: "article",
      url: `${SITE_URL}/projects/${slug}/`,
      locale: "fr_FR",
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | Yahya Farehan`,
      description: project.summary.fr,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = portfolioData.projects.items.find(
    (item) => item.slug === slug && item.visibility === "published"
  );
  if (!project) notFound();
  return <CaseStudyPage project={project} />;
}
