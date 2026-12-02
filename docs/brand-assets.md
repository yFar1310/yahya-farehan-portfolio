# University brand assets

Checked on 2 December 2026. These files identify the institutions in Yahya Farehan’s education history, as requested by the portfolio owner. They remain the respective institutions’ marks. No open reuse license or additional permission from an institution is asserted.

Use the supplied artwork without redrawing, stretching, recoloring, CSS inversion, shadows or animation. Preserve its intrinsic proportions and enough clear space. Prefer official light/dark artwork variants; a neutral light surface can support a color logo in either portfolio theme. Adjacent institution names remain real text. Use an empty image alternative when that adjacent text already identifies the institution; use a descriptive alternative for a standalone logo.

## ENSIIE

- **Light asset:** `public/logos/ensiie.png`, 292 × 87, transparent PNG, downloaded unchanged from the [official homepage logo source](https://www.ensiie.fr/sites/default/files/ensiie_logo_fx_RVB_1.png). This is the file currently served by the [ENSIIE homepage](https://www.ensiie.fr/), rather than a recreated wordmark. Display at a restrained size, approximately 140 × 42 CSS pixels or smaller for a sharp result.
- **Dark asset:** `public/logos/ensiie-dark.svg`, viewBox `0 0 1574 469`, downloaded unchanged from the [official dark-theme asset](https://www.ensiie.fr/themes/custom/ensiie/logo-dark-mode.svg). The university’s SVG wraps an embedded PNG; it is authentic supplied artwork, rather than a vector reconstruction. It contains no scripts or externally loaded resources.
- **Rights:** the [ENSIIE legal notice](https://www.ensiie.fr/informations-legales) reserves the site artwork’s rights and states that reproduction requires prior written agreement. No separate written agreement was supplied in this task. The portfolio owner requested use to identify their school; the asset must not be presented as an institutional endorsement.
- The previous `ensiie.svg` in repository history was a custom rounded rectangle, gradient and text substitute. It is not the official artwork and should not be used.

## Université Évry Paris-Saclay

- **Preferred light asset:** `public/logos/evry-paris-saclay.svg`, official blue vector artwork, viewBox `0 0 1986.1 1000`, approximately 10.7 KB.
- **Dark-theme handling:** the official white SVG was inspected but contains live text requiring unembedded Open Sans and Yanone Kaffeesatz fonts. It rendered with substituted, clipped lettering in the browser, so it is excluded from public assets. The intact, fully outlined blue SVG is used on a neutral light plate in dark mode. No logo paths or colors were altered.
- **Official source:** the university’s [visual identity page](https://www.univ-evry.fr/universite/luniversite-evry-paris-saclay/identite-visuelle.html) links to its [logo download share](https://uevecloud.univ-evry.fr/d/b92ec2014cf4451ab581/). The files were downloaded unchanged from its `logo usuel/svg` directory: [blue SVG](https://uevecloud.univ-evry.fr/d/b92ec2014cf4451ab581/files/?p=/logo%20usuel/svg/Logo_usuel_bleu.svg&dl=1), [white SVG](https://uevecloud.univ-evry.fr/d/b92ec2014cf4451ab581/files/?p=/logo%20usuel/svg/Logo_usuel_blanc.svg&dl=1).
- This is the university’s identity introduced in 2025 and applicable to the owner’s 2026–2027 study period. It identifies **Évry Paris-Saclay**, rather than the separate generic Université Paris-Saclay mark. Preserve the supplied full lockup and its internal clear space.
- **PNG alternatives:** `evry-paris-saclay.png` and `evry-paris-saclay-black.png`, each 575 × 289, came from the visual identity page’s [blue preview](https://www.univ-evry.fr/fileadmin/_processed_/4/6/csm_Logo_usuel_bleu_c32397bb9b.png) and [black preview](https://www.univ-evry.fr/fileadmin/_processed_/a/d/csm_Logo_usuel_noir_633bbdc55a.png). Prefer the SVGs for display.
- **Rights and guidance:** the [official brand book](https://www.calameo.com/universite-evry/books/007231032a7af09d97f46) is linked from the identity page. The inspected page supplies downloadable logos, without an identified open reuse license. The university retains its mark; no additional publication authorization was obtained. The deployed blue SVG contains outlined text and has no script, font or external resource dependencies.

## Université de Bourgogne

- **Asset:** `public/logos/bourgogne.png`, 2560 × 1565, transparent PNG, downloaded unchanged from the [university-hosted original](https://artstudentwiki.u-bourgogne.fr/images/6/6a/Logo-uB.png). Its [university-hosted file record](https://artstudentwiki.u-bourgogne.fr/index.php?title=Fichier:Logo-uB.png) documents the full-resolution image and its 2023 upload.
- This is the historic orange **Université de Bourgogne** identity, appropriate to the owner’s 2021–2024 studies. It is not replaced with the subsequent Université Bourgogne Europe identity or the separate UBFC federation mark.
- **Usage guidance:** the university’s [historic concise brand guide](https://documents.u-bourgogne.fr/communication/charte-graphique/logos/lessentiel-HD.pdf) and [full identity guide](https://documents.u-bourgogne.fr/communication/charte-graphique/charte-graphique-uB.pdf) specify authorized versions, institutional colors, minimum sizing and protection space. The orange institutional mark belongs on a light neutral surface; do not recolor it to the portfolio accent or translate text inside the artwork.
- **Rights:** no open reuse license was established from the inspected university file record or guide. Use is limited here to identifying the institution in the owner’s education history. A suitable official SVG for this historic mark was not found; the original high-resolution university-hosted PNG is retained instead.

## Technology artwork and attribution

Technology marks identify demonstrated tools, not a purported partnership. The expertise section shows TypeScript, Vue.js and Playwright for engineering and Python for current data-science study; case-study stack labels add marks only when a matching technology is actually listed. No proficiency rating or decorative logo wall is created.

| Local asset | Official source / guidance | Terms checked and implementation |
| --- | --- | --- |
| `public/logos/technology/typescript.svg` | [TypeScript branding](https://www.typescriptlang.org/branding/), official `typescript-design-assets.zip`, unchanged `ts-logo-128.svg` | The branding page permits the blue/white mark for personal marketing. Original colors and outline retained; no endorsement or incorporation into the portfolio identity. |
| `public/logos/technology/vue.svg` | [vuejs/art](https://github.com/vuejs/art), unchanged `logo.svg` | CC BY-NC-SA 4.0 with explicit portfolio/resume/personal-site permission. Credited to Evan You on `/credits/`, with source and license links. Upstream artwork README is retained in `public/licenses/vue-artworks.txt`. No derivative artwork created. |
| `public/logos/technology/playwright.svg` | [Official Playwright site](https://playwright.dev/img/playwright-logo.svg), [project license](https://github.com/microsoft/playwright/blob/main/LICENSE) | Source is the project's own logo. Apache-2.0 software license retained in `public/licenses/playwright-LICENSE.txt`; it does not itself grant trademark rights. The unchanged mark only identifies the testing framework. |
| `public/logos/technology/python.svg` | [PSF logos](https://www.python.org/community/logos/) and [trademark policy](https://www.python.org/psf/trademarks/); official `python-logo-only.svg` | PSF encourages unaltered logos to identify Python use. `/credits/` states PSF ownership and non-affiliation. No modification, endorsement or new product branding. |
| `public/logos/technology/astro.svg` | [Astro press resources](https://astro.build/press/), unchanged `astro-logo-dark.svg` | The official full wordmark is displayed on a light plate, at least 24px high, linking to Astro. No isolated logomark requiring separate consent, recoloring, app icon use or mascot. |

All assets load locally through the basePath helper. Company and academic identities use contain sizing with reserved layout space, never cropping or CSS color filters. Supplied light/dark versions are used where available; original white or dark marks receive suitable neutral backplates. A public bilingual `/credits/` page carries attribution; it is linked from homepage and case-study footers.

Company-specific provenance and terms are in [company-brand-sources.md](company-brand-sources.md). In particular, ENSIIE and Marsa Maroc state a prior-written-permission requirement. Their authentic artwork is prepared in the local implementation for review; publication permission has not been established. These source checks do not establish rights-holder clearance; the owner subsequently requested publication to `main`.

## Expanded technology coverage and explicit theme selection

The owner confirmed scikit-learn, Keras, TensorFlow and R as IMSD studies on 2 December 2026. They are now presented with Python/SQL and an explicit academic-in-progress scope, without implying completed professional ML projects.

- scikit-learn: unchanged `doc/logos/scikit-learn-logo-without-subtitle.svg` from the official [project repository](https://github.com/scikit-learn/scikit-learn/tree/main/doc/logos). Its guidelines permit referencing work with scikit-learn, require original colors/proportions and a minimum width of 50px. Rendered at 64px or greater, on a light neutral plate for its brown lettering.
- R: unchanged SVG from [The R Foundation](https://www.r-project.org/logo/Rlogo.svg). © 2016 The R Foundation, CC BY-SA 4.0 selected; unchanged artwork/source/license attribution appears on `/credits/`.
- Keras: official [K graphic](https://keras.io/img/k-logo.png), obtained from the current Keras homepage. Original raster colors preserved.
- Cloudflare: official [light-background logo](https://cf-assets.www.cloudflare.com/slt3lc6tev37/1wf4qdGsPqa2UUSEoa4Yyg/3250a65f210bbb7062ab4dd9a9bdf213/logo-cloudflare-dark.svg) and [dark-background logo](https://cf-assets.www.cloudflare.com/dzlvafdwdttg/735eoClKJf9XfkqCJs1mfZ/b6767158f39af8d538517df918b8fc2e/logo-white-desktop.svg), observed on the [official logo page](https://www.cloudflare.com/en-gb/logo/). Both local files switch with the site's explicit theme.
- Clerk: original SVG extracted from its official homepage, whose own markup defines `--logo-fill:#131316` and a dark-state `#F7F7F8`. The two local SVGs resolve those published tokens without altering the paths or gradients. No external resources/scripts remain. Brand ownership terms are linked on `/credits/`.
- Astro: official gradient white-letter variant from its press resources is now paired with the original dark-letter full wordmark. Both remain at least 24px high and link to Astro.
- Hono: official SVG from `honojs/website/public/images/logo.svg` in its project repository.
- TensorFlow, Node.js, SQLite, PostgreSQL, MongoDB, Docker, GraphQL, Tailwind CSS, Vite, gRPC, OpenAPI, Git and JavaScript: locally stored SVGs from the version-pinned Devicon v2.17.0 artwork repository. These are documented community-distributed artwork fallbacks, not claimed as separately supplied official brand kits. The repository's MIT license and copyright notice are retained in `public/licenses/devicon-LICENSE.txt`, with attribution on `/credits/`. Trademark rights are separate from that collection license.

Colored symbol marks stay in their approved colors where one version already works across themes. Dark/light pairs use two local images selected by the actual `.dark` class, independently of the operating system setting. No icon-font CDN or external runtime image request is used.

## Company/university theme refinements

- ENSIIE uses its official separate light/dark artwork.
- Évry uses its outlined blue SVG for light mode and the official white PNG from the same university download share (`logo usuel/png/Logo_usuel_blanc.png`) for dark mode. The 5959×3000 source was resized proportionally to 800px wide, with no redrawing or recoloring; this avoids the missing-font problem of the official white SVG.
- Derichebourg uses the official original in light mode and the dark-background SVG made publicly available on [CompaniesLogo](https://www.companieslogo.com/derichebourg-sa/logo/) (`DBG.PA_BIG.D-0db47d0e.svg`) in dark mode. The latter is a third-party distributed variant, not asserted as independently licensed by the company.
- WebTales' published white vector is retained for dark mode. For the owner's requested light presentation, a local monochrome ink rendering changes only its solid fill, keeping all original paths/proportions. It is an adaptation for contrast, not falsely described as a separately downloaded official black asset.
- Marsa Maroc's publicly served blue PNG has an opaque white field. Its light presentation is unchanged; the requested dark presentation uses a scoped monochrome screen treatment of that exact raster outline. A separately published current dark asset was not located. No geometry was traced or invented. The historic Bourgogne mark retains its original orange on a light neutral plate.

These refinements supersede the earlier single-plate descriptions. Published permission restrictions already recorded above are unchanged; freely downloadable files do not themselves establish an open brand license. These notes were prepared before the owner’s subsequent publication request; current deployment status is recorded in GitHub Actions.
