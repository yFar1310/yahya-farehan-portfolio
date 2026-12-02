import Link from "next/link";
import { ArrowUp } from "lucide-react";

interface SiteFooterProps { locale: "fr" | "en"; name: string; rights: string; builtWith: string; humanLabel: string; interests: string[]; }
export function SiteFooter({ locale, name, rights }: SiteFooterProps) {
  return <footer className="site-footer"><div className="container footer-inner"><a href="#hero" className="footer-wordmark" aria-label={locale === "fr" ? "Retour à l’accueil" : "Back to home"}>yf<span>.</span></a><p>© {new Date().getFullYear()} {name}<span>{rights}</span></p><a href="#hero" className="text-link">{locale === "fr" ? "Retour en haut" : "Back to top"}<ArrowUp size={15} aria-hidden /></a></div><div className="container footer-brand-credits"><Link href="/credits/">{locale === "fr" ? "Crédits des marques" : "Brand credits"}</Link></div></footer>;
}
