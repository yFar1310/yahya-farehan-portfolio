"use client";

import Link from "next/link";
import { ArrowLeft, Globe, Scale } from "lucide-react";
import { useLocale } from "@/hooks/use-locale";
import { SiteWordmark } from "@/components/shared/site-wordmark";
import { LanguageToggle } from "@/components/shared/language-toggle";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const sources = [
  { name: "WebTales", source: "https://webtales.pt/", policy: "https://webtales.pt/terms" },
  { name: "Marsa Maroc", source: "https://www.marsamaroc.co.ma/fr", policy: "https://www.marsamaroc.co.ma/fr/conditions-generales-dutilisation" },
  { name: "Derichebourg", source: "https://www.derichebourg.com/" },
  { name: "ENSIIE", source: "https://www.ensiie.fr/", policy: "https://www.ensiie.fr/informations-legales" },
  { name: "Université Évry Paris-Saclay", source: "https://www.univ-evry.fr/universite/luniversite-evry-paris-saclay/identite-visuelle.html" },
  { name: "Université de Bourgogne", source: "https://documents.u-bourgogne.fr/communication/charte-graphique/charte-graphique-uB.pdf" },
  { name: "Cloudflare", source: "https://www.cloudflare.com/en-gb/logo/" },
  { name: "Clerk", source: "https://clerk.com/", policy: "https://clerk.com/legal/website-terms" },
  { name: "scikit-learn", source: "https://github.com/scikit-learn/scikit-learn/blob/main/doc/logos/README.md" },
  { name: "Keras", source: "https://keras.io/" },
  { name: "TensorFlow", source: "https://github.com/devicons/devicon/tree/v2.17.0/icons/tensorflow" },
  { name: "R", source: "https://www.r-project.org/logo/", policy: "https://creativecommons.org/licenses/by-sa/4.0/" },
  { name: "Devicon artwork", source: "https://github.com/devicons/devicon/tree/v2.17.0", policy: "https://github.com/devicons/devicon/blob/v2.17.0/LICENSE" },
  { name: "TypeScript", source: "https://www.typescriptlang.org/branding/" },
  { name: "Astro", source: "https://astro.build/press/" },
  { name: "Playwright", source: "https://github.com/microsoft/playwright", policy: "https://github.com/microsoft/playwright/blob/main/LICENSE" },
];

export function BrandCreditsPage() {
  const { locale, setLocale } = useLocale();
  const english = locale === "en";
  return <div className="credits-page">
    <header className="site-header"><div className="container header-inner"><SiteWordmark locale={locale} /><div className="header-controls"><LanguageToggle locale={locale} onChange={setLocale} ariaLabel={english ? "Language" : "Langue"} /><ThemeToggle ariaLabel={english ? "Change theme" : "Changer le thème"} /></div></div></header>
    <main className="container section-shell" id="credits-content"><Link href="/" className="text-link"><ArrowLeft size={17} aria-hidden />{english ? "Back to portfolio" : "Retour au portfolio"}</Link><h1>{english ? "Brand credits." : "Crédits des marques."}</h1><p className="credits-intro">{english ? "The marks identify the organizations and technologies discussed in this portfolio. They belong to their respective owners; their presence does not imply sponsorship or endorsement. Artwork is displayed without changing its proportions or colors." : "Les marques identifient les organismes et technologies présentés dans ce portfolio. Elles appartiennent à leurs titulaires ; leur présence ne constitue pas un parrainage ou une approbation. Les proportions et couleurs des visuels sont conservées."}</p>
      <div className="credits-notices"><p>{english ? "The Vue.js logo was designed by Evan You and is reproduced unchanged under the Creative Commons Attribution–NonCommercial–ShareAlike 4.0 International license, with the artwork repository’s express permission for portfolios and personal websites." : "Le logo Vue.js a été conçu par Evan You. Il est reproduit sans modification sous licence Creative Commons Attribution–Pas d’Utilisation Commerciale–Partage dans les Mêmes Conditions 4.0 International, selon l’autorisation explicite du dépôt pour les portfolios et sites personnels."} <a href="https://github.com/vuejs/art" target="_blank" rel="noopener noreferrer">Vue.js artworks</a> · <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a></p><p>{english ? "Python and the Python logo are trademarks of the Python Software Foundation. This portfolio is not affiliated with or sponsored by the PSF. The unchanged logo identifies the Python programming language." : "Python et son logo sont des marques de la Python Software Foundation. Ce portfolio n’est ni affilié à la PSF, ni parrainé par elle. Le logo non modifié désigne le langage Python."} <a href="https://www.python.org/community/logos/" target="_blank" rel="noopener noreferrer">Python logos</a> · <a href="https://www.python.org/psf/trademarks/" target="_blank" rel="noopener noreferrer">{english ? "Trademark policy" : "Règles d’utilisation"}</a></p><p>{english ? "The R logo is © 2016 The R Foundation, reproduced unchanged under CC BY-SA 4.0. Additional engineering icons are supplied by Devicon (© konpa and contributors), under the MIT license. Brand and trademark rights remain with their respective owners." : "Le logo R est © 2016 The R Foundation, reproduit sans modification sous licence CC BY-SA 4.0. Des icônes d’ingénierie supplémentaires proviennent de Devicon (© konpa et contributeurs), sous licence MIT. Les droits sur les marques restent ceux de leurs titulaires."} <a href="https://www.r-project.org/logo/" target="_blank" rel="noopener noreferrer">R Foundation</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a> · <a href="https://github.com/devicons/devicon/blob/v2.17.0/LICENSE" target="_blank" rel="noopener noreferrer">Devicon MIT</a></p></div>
      <h2>{english ? "Official sources" : "Sources officielles"}</h2><ul className="credits-sources">{sources.map(source => <li key={source.name}><span>{source.name}</span><a className="text-link" href={source.source} target="_blank" rel="noopener noreferrer"><Globe size={16} aria-hidden />{english ? "Official source" : "Source officielle"}</a>{source.policy && <a className="text-link" href={source.policy} target="_blank" rel="noopener noreferrer"><Scale size={16} aria-hidden />{english ? "Terms / license" : "Conditions / licence"}</a>}</li>)}</ul>
    </main>
  </div>;
}
