import { test, expect } from '@playwright/test';

for (const width of [1440, 390]) {
  for (const locale of ['fr', 'en']) {
    for (const theme of ['light', 'dark']) {
      test(`homepage ${width} ${locale} ${theme} @visual`, async ({ page, browserName }) => {
        test.skip(browserName !== 'chromium', 'Visual baselines use Chromium on the reference OS.');
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        await page.addInitScript(({ locale, theme }) => {
          localStorage.setItem('portfolio-locale', locale);
          localStorage.setItem('theme', theme);
        }, { locale, theme });
        await page.goto('./');
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(`hero-${width}-${locale}-${theme}.png`);
        await page.locator('#about canvas').scrollIntoViewIfNeeded();
        const reset = page.getByRole('button', { name: /Recentrer le globe|Reset globe view/ });
        const fallback = page.locator('#about').getByRole('status');
        await expect.poll(async () => await reset.isEnabled() || await fallback.isVisible()).toBe(true);
        await page.evaluate(() => window.scrollTo(0, 0));
        await expect(page).toHaveScreenshot(`homepage-${width}-${locale}-${theme}.png`, { fullPage: true });
      });
    }
  }
}

for (const width of [1440, 390]) {
  for (const locale of ['fr', 'en']) {
    for (const theme of ['light', 'dark']) {
      test(`case study ${width} ${locale} ${theme} @visual`, async ({ page, browserName }) => {
        test.skip(browserName !== 'chromium', 'Visual baselines use Chromium on the reference OS.');
        await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
        await page.addInitScript(({ locale, theme }) => {
          localStorage.setItem('portfolio-locale', locale);
          localStorage.setItem('theme', theme);
        }, { locale, theme });
        await page.goto('./projects/dam-platform/');
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(`case-study-${width}-${locale}-${theme}.png`, { fullPage: true });
      });
    }
  }
}

test('mobile navigation @visual', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Visual baselines use Chromium on the reference OS.');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  await page.getByRole('button', { name: /menu/i }).click();
  await expect(page).toHaveScreenshot('mobile-navigation.png');
});
