import { cn } from "@/lib/utils";

interface SectionHeadingProps { eyebrow: string; title: string; description?: string; className?: string; index?: number; }
export function SectionHeading({ eyebrow, title, description, className, index }: SectionHeadingProps) {
  return <div className={cn("section-heading", className)}>
    <div className="section-topline"><span className="eyebrow">{typeof index === "number" && <span className="section-index">{String(index).padStart(2, "0")} — </span>}{eyebrow}</span></div>
    <div className="section-heading-grid"><h2>{title}</h2>{description && <p>{description}</p>}</div>
  </div>;
}
