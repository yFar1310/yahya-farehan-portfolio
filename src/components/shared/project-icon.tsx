import { CalendarCheck, FlaskConical, FolderOpen, Images, PanelsTopLeft, Workflow } from "lucide-react";

const projectIcons = {
  derichebourg: PanelsTopLeft,
  testpilot: FlaskConical,
  "dam-platform": Images,
  planwatch: CalendarCheck,
  "insurance-claims-e2e": Workflow,
};

export function ProjectIcon({ slug, size = 24 }: { slug: string; size?: number }) {
  const Icon = projectIcons[slug as keyof typeof projectIcons] ?? FolderOpen;
  return <Icon size={size} strokeWidth={1.6} aria-hidden="true" />;
}
