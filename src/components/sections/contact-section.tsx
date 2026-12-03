import { CodeXml, MessageCircle, MessagesSquare } from "lucide-react";
import type { Locale, PortfolioData } from "@/types/portfolio";
import { t } from "@/types/portfolio";

const copy = {
  fr: { kicker: "La suite commence par un échange.", title: "Construisons quelque chose", italic: "qui a du sens.", lead: "Un projet, une question, une perspective à partager ? Parlons produit, ingénierie et de ce que nous pourrions construire ensemble.", cta: "Échangeons sur LinkedIn", github: "Explorer mon GitHub", location: "France · Ouvert au dialogue, ici et ailleurs." },
  en: { kicker: "What comes next starts with a conversation.", title: "Let’s build something", italic: "meaningful.", lead: "A project, a question, a perspective to share? Let’s talk about product, engineering, and what we could build together.", cta: "Connect on LinkedIn", github: "Explore my GitHub", location: "France · Open to conversations, near and far." },
};

export function ContactSection({ locale, data }: { locale: Locale; data: PortfolioData }) {
  const text = copy[locale];
  return <section id="contact" className="contact-section" aria-labelledby="contact-title"><div className="container"><div className="contact-topline"><span className="eyebrow">06 — {t(locale, data.labels.contactEyebrow)}</span><span className="eyebrow contact-invitation">{text.kicker}</span></div><div className="contact-grid"><h2 id="contact-title">{text.title}<br /><em>{text.italic}</em></h2><MessagesSquare className="contact-illustration" size={76} strokeWidth={1} aria-hidden /></div><p className="contact-lead">{text.lead}</p><div className="contact-actions"><a href={data.profile.linkedin} className="button-primary" target="_blank" rel="noopener noreferrer"><MessageCircle size={19} aria-hidden />{text.cta}</a><a href={data.profile.github} className="text-link" target="_blank" rel="noopener noreferrer"><CodeXml size={20} aria-hidden />{text.github}</a></div><p className="contact-location">{text.location}</p></div></section>;
}
