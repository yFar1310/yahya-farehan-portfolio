import { chromium } from '@playwright/test';
import { mkdir, copyFile } from 'node:fs/promises';

const base = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173/';
const directory = 'docs/audit/screenshots/after';
await mkdir(directory, { recursive: true });
const browser = await chromium.launch();
try {
  for (const width of [1440, 390]) {
    for (const theme of ['light', 'dark']) {
      const context = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce' });
      const page = await context.newPage();
      await page.addInitScript(value => localStorage.setItem('theme', value), theme);
      await page.goto(base);
      await page.evaluate(() => document.fonts.ready);
      await page.locator('#hero img').evaluate(image => image.decode());
      await page.screenshot({ path: `${directory}/hero-${width}-${theme}.png`, animations: 'disabled' });
      for (const section of ['experience', 'projects', 'skills', 'education', 'about', 'contact']) {
        const target = page.locator(`#${section}`);
        await target.scrollIntoViewIfNeeded();
        for (const image of await target.locator('img:visible').all()) await image.evaluate(image => image.decode());
        await target.screenshot({ path: `${directory}/${section}-${width}-${theme}.png`, animations: 'disabled', style: '.site-header, .skip-link { position: absolute !important; top: 0 !important; }' });
      }
      if (width === 390) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.getByRole('button', { name: /menu/i }).click();
        await page.screenshot({ path: `${directory}/mobile-navigation-${theme}.png`, animations: 'disabled', style: '.site-header, .skip-link { position: absolute !important; top: 0 !important; }' });
      }
      for (const slug of ['derichebourg', 'testpilot', 'insurance-claims-e2e']) {
        await page.goto(new URL(`projects/${slug}/`, base).href);
        await page.evaluate(() => document.fonts.ready);
        for (const image of await page.locator('img:visible').all()) {
          await image.scrollIntoViewIfNeeded();
          await image.evaluate(image => image.decode());
        }
        await page.screenshot({ path: `${directory}/case-${slug}-${width}-${theme}.png`, fullPage: true, animations: 'disabled', style: '.site-header, .skip-link { position: absolute !important; top: 0 !important; }' });
      }
      await context.close();
    }
  }
  for (const width of [1440, 390]) await copyFile(`tests/e2e/visual.spec.ts-snapshots/homepage-${width}-fr-light-chromium-darwin.png`, `${directory}/homepage-${width}.png`);
} finally { await browser.close(); }
console.log(`Review captures saved to ${directory}`);
