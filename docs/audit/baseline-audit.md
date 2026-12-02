# Baseline audit — 2 December 2026

The initial Git working tree was clean. The local Next.js 16.2.1 development site was inspected before the redesign. Installed framework documentation, source, content, assets, deployment configuration and the existing README were reviewed. Baseline ESLint and TypeScript results are recorded in the final audit if available from the parent run.

## Evidence and limits

- Chromium 159 at 1440 × 900: captured the hero, seven section views and a full-page screenshot in [screenshots/before](screenshots/before/). The hero, projects and education images were inspected visually. Some section captures include an entrance transition; no measured contrast finding is inferred from their apparent opacity.
- Firefox 159 at 390 × 844: the captured hero was still in its entrance animation. `hero-390-transitional.png` is retained as a transitional diagnostic, **not** a settled mobile comparison or proof of permanently missing content.
- Chromium screenshots intermittently failed with `Page.captureScreenshot: Unable to capture screenshot` or timed out waiting for fonts. Some retries succeeded. Baseline axe and the complete requested viewport/interaction matrix were not completed before implementation; no baseline accessibility score or performance score is claimed.
- The Browser plugin could not initialize because its module imported unavailable `node:process`. Repository Playwright automation was used for browser evidence. The LinkedIn and production site fetches also failed, so professional facts were reconciled against the owner-supplied brief and existing content rather than independently verified LinkedIn dates.

## Findings

| ID / severity | Component and reproduction | Actual behavior and impact | Expected change / verification |
| --- | --- | --- | --- |
| B01 · P1 | Homepage hero and metadata; load `/` at 1440 × 900 | Hero leads with “Apprenti chef de projet”; product, engineering and data identity is unclear. Verified visually and in metadata source. | Current Technical Product Manager positioning, visible engineering foundation and expected graduation; inspect both locales and page metadata. Evidence: `screenshots/before/hero-1440.png`. |
| B02 · P1 | Experience; inspect content model and scroll to `#experience` | Earlier WebTales engineering work is not clearly separated from project management; Marsa Maroc is absent. Source-verified. | Explicit career progression, neutral 2023 internship, unknown transition dates omitted; verify bilingual entries against supplied brief. Evidence: `screenshots/before/experience-1440.png`. |
| B03 · P1 | Education data | Master dates conflate the earlier engineering curriculum with the 2026–2027 Master 2. Source-verified. | Separate expected 2027 engineering and IMSD qualifications; test both translations. |
| B04 · P2 | Hero right panel at 1440 × 900 | Large steering dashboard repeats the introduction; arbitrary project counters compete with identity. Visually verified. | Portrait, concise context and clear actions; remove unverified numerical claims. Evidence: `screenshots/before/hero-1440.png`. |
| B05 · P1 | Project cards and detail source | Flip-card mechanics and modal-only details obscure evidence and offer no directly shareable case route. Source-verified; full modal/touch journeys not completed. | Visible summaries and native links to statically generated case studies; test direct loads, refresh, history and return links. Evidence: `screenshots/before/projects-1440.png`. |
| B06 · P2 | Header navigation source | Scroll buttons do not create native anchor history. Deep-link and Back behavior is harder to predict. Source-verified. | Native anchor links, sticky-header offsets and active location state; Playwright navigation/history tests. |
| B07 · P1 | Locale state in `portfolio-page.tsx` | French-only initial state; language selection is not persisted and document language is not updated. Source-verified. | Persist language with hydration-safe state, update `html[lang]`, preserve section/project context; test switches and reloads. |
| B08 · P2 | Globe source and education view | Portugal is absent. Continuous auto-rotation and wheel zoom add unnecessary work and can interfere with reading/scrolling. Source-verified; touch performance not measured. | Include Leiria, retain a useful text journey, lazy initialization, calm rendering and no wheel interception; test controls/fallback/reduced motion. Evidence: `screenshots/before/education-1440.png`. |
| B09 · P2 | Global styling and reveal source | Cyan glows, custom cursor, colorful pills and repeated hover decoration overwhelm an editorial identity. Reveals start at opacity zero without honoring reduced motion. Source-verified and visible in desktop screenshots. | Restrained tokens, readable static content, normal pointer affordances, motion preference support; final visual/keyboard/axe checks. |
| B10 · P2 | README and package scripts | README recommends `next start` even though deployment uses `output: export`; no repository E2E scripts were present. Source-verified. | Document static serving, real repository basePath validation and repeatable Playwright checks. |

## Editorial boundaries

Exact WebTales role transition dates, the dates/exact title of the Portugal placement, the official expanded IMSD name, detailed Marsa Maroc responsibilities, a current CV, an authorized email address and measured professional impact were not supplied. These must not be invented. Security coordination remains unpublished as a detailed case study pending explicit publication authorization.

The supplied portrait replaces the previous image without altering the face. Existing company marks are treated as supplied identity assets, not as evidence of endorsement.
