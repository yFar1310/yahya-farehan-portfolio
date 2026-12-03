import Image from "next/image";
import { ArrowDown, FolderOpen, BriefcaseBusiness, CodeXml, MessageCircle } from "lucide-react";
import { assetPath } from "@/lib/asset-path";
import type { Locale, PortfolioData } from "@/types/portfolio";
import { t } from "@/types/portfolio";

const copy = {
  fr: { eyebrow: "Produit. Ingénierie. Perspective.", portrait: "Portrait professionnel de Yahya Farehan", caption: "Comprendre la technique. Donner du sens au produit.", current: "Aujourd’hui", foundations: "Le socle", horizon: "L’horizon", practice: "Produit & delivery chez WebTales", engineering: "Ingénierie logicielle Full Stack", education: "Double cursus · Diplômes attendus en 2027", scroll: "Découvrir le parcours", location: "Basé en France · Parcours international" },
  en: { eyebrow: "Product. Engineering. Perspective.", portrait: "Professional portrait of Yahya Farehan", caption: "Understand the technology. Give the product purpose.", current: "Today", foundations: "The foundation", horizon: "Looking ahead", practice: "Product & delivery at WebTales", engineering: "Full Stack software engineering", education: "Dual degree · Expected graduation 2027", scroll: "Explore my experience", location: "Based in France · An international journey" },
};

export function HeroSection({ locale, data }: { locale: Locale; data: PortfolioData }) {
  const text = copy[locale];
  return <section id="hero" className="hero-section container" aria-labelledby="hero-title">
    <div className="hero-topline"><span className="eyebrow">{text.eyebrow}</span><span className="hero-location"><span aria-hidden="true" />{text.location}</span></div>
    <div className="hero-grid">
      <div className="hero-copy">
        <h1 id="hero-title">Yahya<br /><em>Farehan<span>.</span></em></h1>
        <p className="hero-role">Technical Product Manager</p>
        <p className="hero-intro">{t(locale, data.hero.intro)}</p>
        <div className="hero-actions"><a href="#projects" className="button-primary">{t(locale, data.hero.primaryCta)}<FolderOpen size={18} aria-hidden /></a><a href="#contact" className="text-link"><MessageCircle size={18} aria-hidden />{t(locale, data.hero.secondaryCta)}</a></div>
        <div className="hero-socials"><a href={data.profile.linkedin} target="_blank" rel="noopener noreferrer"><BriefcaseBusiness size={16} aria-hidden />LinkedIn</a><span aria-hidden="true">/</span><a href={data.profile.github} target="_blank" rel="noopener noreferrer"><CodeXml size={17} aria-hidden />GitHub</a></div>
      </div>
      <figure className="hero-portrait">
        <div className="portrait-frame"><Image src={assetPath("/images/profile/yahya-portrait.webp")} alt={text.portrait} width={1000} height={1000} sizes="(max-width: 700px) 90vw, (max-width: 1100px) 40vw, 430px" preload /><span className="portrait-corner corner-top" aria-hidden="true" /><span className="portrait-corner corner-bottom" aria-hidden="true" /></div>
        <figcaption><span className="portrait-caption-line" aria-hidden="true" /><span>{text.caption}</span><span className="portrait-caption-mark" aria-hidden="true">YF.</span></figcaption>
      </figure>
    </div>
    <div className="hero-facts">
      <div><span className="eyebrow">01 / {text.current}</span><p>{text.practice}</p></div>
      <div><span className="eyebrow">02 / {text.foundations}</span><p>{text.engineering}</p></div>
      <div><span className="eyebrow">03 / {text.horizon}</span><p>ENSIIE × Évry Paris-Saclay<small>{text.education}</small></p></div>
      <a href="#experience" className="hero-scroll icon-button" aria-label={text.scroll}><ArrowDown size={20} aria-hidden /></a>
    </div>
  </section>;
}
