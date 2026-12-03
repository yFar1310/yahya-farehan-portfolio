import { Activity, ArrowRight, CalendarCheck, Check, Code2, FileImage, FileText, Film, GitBranch, ListTodo, Play, ShieldCheck, Tags } from "lucide-react";
import type { Locale } from "@/types/portfolio";

const copy = {
  fr: { diagram: "Schéma de principe", pages: "Contenus & navigation", build: "Génération statique", scenario: "Scénarios", run: "Exécution", report: "Rapports", migrations: "Une nouvelle architecture pour les mêmes contenus.", tests: "Répéter les tests. Fiabiliser les livraisons.", media: "Médias", access: "Accès sécurisé", metadata: "Métadonnées", assets: "Organiser les médias. Structurer leurs accès.", plan: "Planifier", tasks: "Tâches", dependencies: "Dépendances", tracking: "Suivi", planning: "Relier les tâches. Rendre l’avancement lisible." },
  en: { diagram: "Conceptual diagram", pages: "Content & navigation", build: "Static generation", scenario: "Scenarios", run: "Execution", report: "Reports", migrations: "A new architecture for the same content.", tests: "Repeat the tests. Strengthen delivery.", media: "Media", access: "Secure access", metadata: "Metadata", assets: "Organize media. Structure access.", plan: "Planning", tasks: "Tasks", dependencies: "Dependencies", tracking: "Tracking", planning: "Connect tasks. Make progress visible." },
};

/** Original conceptual illustrations, not screenshots of private products. */
export function ProjectVisual({ kind, locale }: { kind: string; locale: Locale }) {
  const text = copy[locale];
  const migration = kind === "derichebourg";
  const media = kind === "dam-platform";
  const planning = kind === "planwatch";
  const number = migration ? "01" : media ? "03" : planning ? "04" : "02";
  return <div className={`project-visual ${migration || media ? "visual-migration" : "visual-tests"} ${media ? "visual-media" : planning ? "visual-planning" : ""}`} aria-hidden="true">
    <div className="visual-topline"><span>{text.diagram}</span><span>{number}—05</span></div>
    {migration ? <div className="migration-diagram"><div className="migration-old"><div className="diagram-icon"><FileText size={23} strokeWidth={1} /></div><strong>Rubedo</strong><small>Angular</small></div><div className="migration-connector"><span /><ArrowRight size={22} strokeWidth={1} /><span /></div><div className="migration-new"><div className="diagram-icon"><Code2 size={26} strokeWidth={1} /></div><strong>Astro</strong><small>{text.build}</small></div><span className="migration-orbit orbit-one" /><span className="migration-orbit orbit-two" /></div>
      : media ? <div className="media-diagram">
        <div className="media-collection"><div className="media-sheet media-sheet-back"><Film size={22} strokeWidth={1.4} /></div><div className="media-sheet media-sheet-front"><FileImage size={34} strokeWidth={1.3} /><span>{text.media}</span><span className="media-sheet-rule" /><span className="media-sheet-rule" /></div></div>
        <div className="media-services"><div><ShieldCheck size={23} strokeWidth={1.4} /><span>{text.access}</span></div><div><Tags size={23} strokeWidth={1.4} /><span>{text.metadata}</span></div></div>
      </div>
      : planning ? <div className="planning-diagram">
        <svg className="planning-connections" viewBox="0 0 360 180" preserveAspectRatio="none" fill="none"><path d="M43 90 180 38 317 90 180 133Z" vectorEffect="non-scaling-stroke" /></svg>
        <div className="planning-node planning-start"><ListTodo size={23} strokeWidth={1.4} /><span>{text.tasks}</span></div>
        <div className="planning-node planning-dependency"><GitBranch size={23} strokeWidth={1.4} /><span>{text.dependencies}</span></div>
        <div className="planning-node planning-activity"><Activity size={23} strokeWidth={1.4} /><span>{text.tracking}</span></div>
        <div className="planning-node planning-finish"><CalendarCheck size={23} strokeWidth={1.4} /><span>{text.plan}</span></div>
      </div>
      : <div className="testing-diagram"><div className="test-rail" /><div className="test-node"><FileText size={18} /><span>{text.scenario}</span></div><ArrowRight size={17} /><div className="test-node test-node-play"><Play size={22} fill="currentColor" /><span>{text.run}</span></div><ArrowRight size={17} /><div className="test-node"><Check size={20} /><span>{text.report}</span></div></div>}
    <div className="visual-bottomline"><span>{migration ? text.migrations : media ? text.assets : planning ? text.planning : text.tests}</span><span className="visual-dot" /></div>
  </div>;
}
