import { ArrowRight, Check, Code2, FileText, Play } from "lucide-react";
import type { Locale } from "@/types/portfolio";

const copy = {
  fr: { diagram: "Schéma de principe", pages: "Contenus & navigation", build: "Génération statique", scenario: "Scénarios", run: "Exécution", report: "Rapports", migrations: "Une nouvelle architecture pour les mêmes contenus.", tests: "Répéter les tests. Fiabiliser les livraisons." },
  en: { diagram: "Conceptual diagram", pages: "Content & navigation", build: "Static generation", scenario: "Scenarios", run: "Execution", report: "Reports", migrations: "A new architecture for the same content.", tests: "Repeat the tests. Strengthen delivery." },
};

/** Original conceptual illustrations, not screenshots of private products. */
export function ProjectVisual({ kind, locale }: { kind: string; locale: Locale }) {
  const text = copy[locale];
  const migration = kind === "derichebourg";
  return <div className={`project-visual ${migration ? "visual-migration" : "visual-tests"}`} aria-hidden="true">
    <div className="visual-topline"><span>{text.diagram}</span><span>{migration ? "01—05" : "02—05"}</span></div>
    {migration ? <div className="migration-diagram"><div className="migration-old"><div className="diagram-icon"><FileText size={23} strokeWidth={1} /></div><strong>Rubedo</strong><small>Angular</small></div><div className="migration-connector"><span /><ArrowRight size={22} strokeWidth={1} /><span /></div><div className="migration-new"><div className="diagram-icon"><Code2 size={26} strokeWidth={1} /></div><strong>Astro</strong><small>{text.build}</small></div><span className="migration-orbit orbit-one" /><span className="migration-orbit orbit-two" /></div> : <div className="testing-diagram"><div className="test-rail" /><div className="test-node"><FileText size={18} /><span>{text.scenario}</span></div><ArrowRight size={17} /><div className="test-node test-node-play"><Play size={22} fill="currentColor" /><span>{text.run}</span></div><ArrowRight size={17} /><div className="test-node"><Check size={20} /><span>{text.report}</span></div></div>}
    <div className="visual-bottomline"><span>{migration ? text.migrations : text.tests}</span><span className="visual-dot" /></div>
  </div>;
}
