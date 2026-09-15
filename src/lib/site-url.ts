/**
 * Computes the real, deployed URL of the site so SEO metadata (canonical,
 * Open Graph, sitemap, robots) points somewhere that actually exists,
 * instead of a placeholder domain.
 *
 * This mirrors the exact basePath logic in `next.config.ts`: the site is
 * statically exported (`output: "export"`) and published to GitHub Pages
 * via the `deploy-pages.yml` workflow, where `GITHUB_ACTIONS` and
 * `GITHUB_REPOSITORY` are available at build time. Locally (no CI env),
 * this falls back to the GitHub Pages URL the repository would resolve to,
 * since that's the only real hosting target this project is configured
 * for (see `README.md` "Deploy on GitHub Pages").
 */

const FALLBACK_OWNER = "yFar1310";
const FALLBACK_REPO = "yahya-farehan-portfolio";

function resolveOwnerAndRepo(): { owner: string; repo: string } {
  const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? "").split("/");
  return {
    owner: owner || FALLBACK_OWNER,
    repo: repo || FALLBACK_REPO,
  };
}

function resolveBasePath(repo: string): string {
  const isUserSite = repo.toLowerCase().endsWith(".github.io");
  return isUserSite ? "" : `/${repo}`;
}

const { owner, repo } = resolveOwnerAndRepo();
const basePath = resolveBasePath(repo);

/** Origin only, e.g. `https://yFar1310.github.io` (no trailing slash). */
export const SITE_ORIGIN = `https://${owner.toLowerCase()}.github.io`;

/** Full deployed base URL, e.g. `https://yFar1310.github.io/yahya-farehan-portfolio` (no trailing slash). */
export const SITE_URL = `${SITE_ORIGIN}${basePath}`;
