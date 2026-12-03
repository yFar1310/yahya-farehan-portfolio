import dynamic from "next/dynamic";
import { Atom, Basketball, Dumbbell, Palette } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Locale, PortfolioData } from "@/types/portfolio";
import { t, tList } from "@/types/portfolio";

const TravelGlobe = dynamic(() => import("@/components/shared/travel-globe").then(module => module.TravelGlobe));
const interestIcons = [Palette, Basketball, Dumbbell, Atom];

const copy = {
  fr: { title: "Une perspective en mouvement.", languages: "Pour se comprendre", beyond: "Au-delà de la technologie", interests: ["Peinture & dessin", "Basketball", "Musculation", "Mathématiques & sciences"], journey: "Des lieux, des rencontres, un parcours.", personal: "Le dessin m’invite à observer. Le sport, à progresser. Les mathématiques, à questionner. Des intérêts qui accompagnent mon envie de comprendre et de construire." },
  en: { title: "A perspective in motion.", languages: "Finding common ground", beyond: "Beyond technology", interests: ["Painting & drawing", "Basketball", "Strength training", "Mathematics & science"], journey: "Places, people, and a path of my own.", personal: "Drawing invites me to observe. Sport, to improve. Mathematics, to question. Interests that accompany my desire to understand and build." },
};

export function AboutSection({ locale, data }: { locale: Locale; data: PortfolioData }) {
  const text = copy[locale];
  return <section id="about" className="section-shell container" aria-label={t(locale, data.about.heading)}><SectionHeading index={5} eyebrow={t(locale, data.labels.aboutEyebrow)} title={text.title} /><div className="about-grid"><div className="about-copy"><p className="about-lead">{t(locale, data.about.lead)}</p><p>{t(locale, data.about.paragraphTwo)}</p><div className="about-languages"><p className="eyebrow">{text.languages}</p><ul>{tList(locale, data.about.humanLanguages).map(language => <li key={language}>{language}</li>)}</ul></div></div><div className="about-journey"><p className="eyebrow">{text.journey}</p><TravelGlobe locale={locale} /></div></div><div className="personal-note"><div><p className="eyebrow">{text.beyond}</p><p>{text.personal}</p></div><ul>{text.interests.map((interest, index) => {
    const Icon = interestIcons[index];
    return <li key={interest}><Icon className="interest-icon" size={22} strokeWidth={1.6} aria-hidden="true" /><span>{interest}</span></li>;
  })}</ul></div></section>;
}
