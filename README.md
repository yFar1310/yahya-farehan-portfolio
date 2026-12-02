# Yahya Farehan — portfolio

Bilingual editorial portfolio for Technical Product Management, software engineering and an ongoing data-science education. Next.js 16.2.1, React 19, TypeScript, Tailwind CSS v4 and static GitHub Pages export.

## Develop

```sh
npm ci
npm run dev -- --hostname 127.0.0.1
```

Open http://127.0.0.1:3000/. Development uses Next.js’s supported Webpack mode after repeated Turbopack dynamic-chunk failures in local verification; the production static build retains its existing default bundler. The installed framework has local documentation in `node_modules/next/dist/docs/`; read `AGENTS.md` before changing framework code.

## Build and preview

```sh
npm run build
npm run preview
```

The preview serves `out/` at http://127.0.0.1:4173/. `npm start` is the same static server. A persistent Next.js server is not required.

To reproduce this repository's actual GitHub Pages subdirectory:

```sh
GITHUB_ACTIONS=true GITHUB_REPOSITORY=yFar1310/yahya-farehan-portfolio npm run build
STATIC_BASE_PATH=/yahya-farehan-portfolio npm run test:static
STATIC_BASE_PATH=/yahya-farehan-portfolio npm run preview
```

Open http://127.0.0.1:4173/yahya-farehan-portfolio/. Test nested project URLs directly and refresh them. Stop a running development server before production verification to avoid stale development chunks. The static server is a local QA utility; GitHub Pages hosts the exported files in production.

## Verify

```sh
npm run lint
npm run typecheck
npx playwright install chromium firefox webkit
npm run test:e2e -- --grep-invert @visual
npm run test:a11y -- --project chromium
```

Playwright starts/reuses the development server by default. To test the running export:

```sh
PLAYWRIGHT_BASE_URL=http://127.0.0.1:4173/yahya-farehan-portfolio/ npm run test:e2e -- --grep-invert @visual
PLAYWRIGHT_BASE_URL=http://127.0.0.1:4173/yahya-farehan-portfolio/ npm run test:visual -- --project chromium
PLAYWRIGHT_BASE_URL=http://127.0.0.1:4173/yahya-farehan-portfolio/ node scripts/performance-check.mjs
```

Visual tests must target the running production export with `PLAYWRIGHT_BASE_URL`, as shown above; the complete `npm test` suite includes visual comparisons. For development-only functional checks, use `--grep-invert @visual`. Visual baselines use Chromium on macOS and live beside the tests. Review changes manually before updating them with `--update-snapshots`; other platforms may need separate approved baselines. Traces and the HTML report are ignored run artifacts.

## Content and architecture

- `src/data/portfolio.ts` and `src/types/portfolio.ts`: typed bilingual professional content, verified facts, stable ids, project slugs and publication status.
- `src/components/sections/`: semantic homepage sections and local typed editorial/interface copy.
- `src/app/projects/[slug]/`: five case studies generated at build time with unique metadata and canonical URLs. No runtime route server.
- `src/hooks/use-locale.ts`: shared, persisted language preference with French prerendering and correct document language. English metadata is not separately indexed because locales share URLs.
- `src/app/globals.css`: theme tokens, editorial layout and responsive styles; case-study styles stay beside the case component.
- `src/data/brands.ts` and `public/logos/`: authentic local company/university/technology marks, with responsive contain sizing and original colors. `/credits/` carries public attribution. See [brand sources and usage requirements](docs/brand-assets.md); publication permissions remain unverified where rights holders require written consent.
- `public/images/profile/`: owner-supplied portrait optimized before deployment. `public/fonts/`: self-hosted Manrope with its license.
- The globe loads COBE only on visibility, offers a full text journey and respects reduced motion. Project diagrams are conceptual illustrations, not product screenshots.

No CV button, email address, contact form or unverified professional metric is published. Exact role transition dates remain an editorial follow-up. There is no tracking or external contact backend.

## Deploy

`.github/workflows/deploy-pages.yml` installs with the lockfile, validates, builds and uploads `out/` to GitHub Pages. `next.config.ts` derives `basePath`, asset prefix and `NEXT_PUBLIC_BASE_PATH` from the repository name. Do not remove `output: "export"`, `trailingSlash` or static image configuration without changing the hosting design.

The workflow deploys when an authorized push reaches `main`, or when manually dispatched. Configure repository **Settings → Pages → Source → GitHub Actions**. The owner authorized publishing this revision to `main` after local verification. Check the latest GitHub Actions run for the current deployment result.

## Handover

See [baseline audit](docs/audit/baseline-audit.md), [final audit](docs/audit/final-audit.md), [design system](docs/design-system.md), [content and asset guide](docs/content-guide.md), and [testing notes](docs/testing.md). Dependency advisories and their relevance to the static deployment are recorded in the final audit; no forced upgrades were applied.
