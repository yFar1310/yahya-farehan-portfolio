import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const sections = ['hero', 'experience', 'projects', 'skills', 'education', 'about', 'contact'];
const projects = ['derichebourg', 'testpilot', 'dam-platform', 'planwatch', 'insurance-claims-e2e'];

async function home(page: Page) {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(/Yahya\s*Farehan/);
}

async function noOverflow(page: Page) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
}

test('homepage identity, sections, assets and runtime @smoke', async ({ page }) => {
  const errors: string[] = [];
  const failed: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => { if (response.status() >= 400 && new URL(response.url()).origin === new URL(page.url()).origin) failed.push(`${response.status()} ${response.url()}`); });
  await home(page);
  await expect(page.getByText('Technical Product Manager', { exact: true }).first()).toBeVisible();
  for (const id of sections) await expect(page.locator(`main #${id}`)).toBeAttached();
  const portrait = page.locator('#hero img').first();
  await expect(portrait).toBeVisible();
  await expect.poll(() => portrait.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await noOverflow(page);
  expect(errors).toEqual([]);
  expect(failed).toEqual([]);
});

test('portrait and identity assets load locally with image alternatives', async ({ page, baseURL }) => {
  const externalAssets: string[] = [];
  const origin = new URL(baseURL!).origin;
  page.on('request', request => {
    const url = new URL(request.url());
    if (['image', 'font'].includes(request.resourceType()) && /^https?:$/.test(url.protocol) && url.origin !== origin) externalAssets.push(request.url());
  });
  await home(page);
  const images = page.locator('img');
  expect(await images.count()).toBeGreaterThan(1);
  for (const image of await images.all()) {
    expect(await image.getAttribute('alt')).not.toBeNull();
    if (!await image.isVisible()) continue;
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  expect(externalAssets).toEqual([]);
});

test('native section navigation preserves hashes, offsets and history', async ({ page }) => {
  await home(page);
  const navigation = page.locator('header').getByRole('navigation').first();
  const anchors = await navigation.getByRole('link').evaluateAll(nodes => nodes.map(node => ({ text: node.textContent?.trim() || '', href: node.getAttribute('href') || '' })).filter(node => node.href.startsWith('#')));
  expect(anchors.length).toBeGreaterThan(3);
  for (const { text, href } of anchors) {
    await navigation.getByRole('link', { name: text, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect.poll(async () => (await page.locator(href).boundingBox())?.y ?? -1).toBeGreaterThanOrEqual(60);
    await expect(navigation.getByRole('link', { name: text, exact: true })).toHaveAttribute('aria-current', 'location');
  }
  await page.goto('./#experience');
  await expect.poll(async () => (await page.locator('#experience').boundingBox())?.y ?? -1).toBeGreaterThanOrEqual(60);
  await navigation.getByRole('link', { name: /Projets|Work|Projects/ }).click();
  await expect(page).toHaveURL(/#projects$/);
  await page.goBack();
  await expect(page).toHaveURL(/#experience$/);
  await page.goForward();
  await expect(page).toHaveURL(/#projects$/);
});

test('mobile navigation opens, closes, handles Escape and resizing', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await home(page);
  const menu = page.getByRole('button', { name: /menu|Fermer|Close/i, includeHidden: true });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.locator('header').getByRole('link', { name: 'Projets', exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await noOverflow(page);
});

test('language changes are complete, persist and preserve section', async ({ page }) => {
  await page.goto('./#projects');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveURL(/#projects$/);
  await expect(page.locator('#experience')).toContainText('Full Stack');
  await expect(page.locator('#experience')).toContainText('Morocco');
  await expect(page.locator('#education')).toContainText('2027');
  await expect(page.locator('#contact')).toContainText('meaningful');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('button', { name: 'EN', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'FR', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
});

test('theme changes in both directions and persists', async ({ page }) => {
  await home(page);
  const toggle = page.getByRole('button', { name: /thème|theme/i });
  const wasDark = await page.locator('html').evaluate(node => node.classList.contains('dark'));
  await toggle.click();
  await expect.poll(() => page.locator('html').evaluate(node => node.classList.contains('dark'))).toBe(!wasDark);
  await page.reload();
  await expect.poll(() => page.locator('html').evaluate(node => node.classList.contains('dark'))).toBe(!wasDark);
  await toggle.click();
  await expect.poll(() => page.locator('html').evaluate(node => node.classList.contains('dark'))).toBe(wasDark);
});

test('language remains usable when preference storage rejects writes', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('Storage disabled', 'SecurityError'); };
  });
  await home(page);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.getByRole('button', { name: 'FR', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
});

test('identity and case studies remain readable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  try {
    const page = await context.newPage();
    await home(page);
    await expect(page.locator('#experience')).toContainText('Full Stack');
    await page.locator('#projects a[href*="/projects/testpilot/"]').first().click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('TestPilot');
    await noOverflow(page);
  } finally { await context.close(); }
});

test('invalid direct project URL returns the static 404', async ({ page }) => {
  const response = await page.goto('./projects/unpublished-project/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: '404', exact: true })).toBeVisible();
});

test('200 percent equivalent desktop reflow keeps navigation usable', async ({ page }) => {
  // A 1440 × 900 viewport at 200% browser zoom has 720 × 450 CSS pixels.
  // This checks equivalent CSS reflow, not the browser toolbar zoom setting.
  await page.setViewportSize({ width: 720, height: 450 });
  await home(page);
  await noOverflow(page);
  await page.getByRole('button', { name: /menu/i }).click();
  await page.locator('header').getByRole('link', { name: 'Projets', exact: true }).click();
  await expect(page).toHaveURL(/#projects$/);
  await noOverflow(page);
});

test('320 pixel case study reflows in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./projects/insurance-claims-e2e/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Insurance Claims E2E');
  await noOverflow(page);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await noOverflow(page);
  await page.getByRole('button', { name: 'FR', exact: true }).click();
  await noOverflow(page);
});

test('globe remains coherent after repeated selection, theme and language changes', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await home(page);
  await page.locator('#about canvas').scrollIntoViewIfNeeded();
  const reset = page.getByRole('button', { name: /Recentrer le globe|Reset globe view/ });
  const fallback = page.locator('#about').getByRole('status');
  await expect.poll(async () => await reset.isEnabled() || await fallback.isVisible()).toBe(true);
  if (await reset.isEnabled()) {
    for (const city of ['Leiria', 'Dijon', 'Leiria']) {
      const selector = page.getByRole('button', { name: new RegExp(city) });
      await selector.click();
      await expect(selector).toHaveAttribute('aria-pressed', 'true');
    }
    const canvas = page.locator('#about canvas');
    await canvas.scrollIntoViewIfNeeded();
    const bounds = await canvas.boundingBox();
    expect(bounds).not.toBeNull();
    if (bounds) {
      await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
      await page.mouse.down();
      await page.mouse.move(bounds.x + bounds.width / 2 + 40, bounds.y + bounds.height / 2, { steps: 4 });
      await page.mouse.up();
      await expect(page.getByRole('button', { name: /Leiria/ })).toHaveAttribute('aria-pressed', 'false');
    }
  }
  const initiallyDark = await page.locator('html').evaluate(node => node.classList.contains('dark'));
  await page.getByRole('button', { name: /thème|theme/i }).click();
  await expect.poll(() => page.locator('html').evaluate(node => node.classList.contains('dark'))).toBe(!initiallyDark);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('#about canvas').scrollIntoViewIfNeeded();
  await expect.poll(async () => await reset.isEnabled() || await fallback.isVisible()).toBe(true);
  if (await reset.isEnabled()) {
    await reset.click();
    await expect(page.getByRole('button', { name: /Leiria/ })).toHaveAttribute('aria-pressed', 'false');
  } else await expect(page.getByText('Leiria, Portugal', { exact: true })).toBeVisible();
  await noOverflow(page);
  expect(errors).toEqual([]);
});

test('throttled Chromium keeps identity and mobile controls usable', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Network and CPU profiling uses Chromium CDP; other engines have functional coverage.');
  test.setTimeout(90_000);
  const session = await context.newCDPSession(page);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.setViewportSize({ width: 390, height: 844 });
  await session.send('Network.enable');
  await session.send('Network.emulateNetworkConditions', {
    offline: false, latency: 150, downloadThroughput: 200 * 1024, uploadThroughput: 90 * 1024,
  });
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  try {
    await home(page);
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    const menu = page.getByRole('button', { name: /menu/i });
    await menu.click();
    await page.locator('header').getByRole('link', { name: /Work|Projects/, exact: true }).click();
    await expect(page).toHaveURL(/#projects$/);
    await noOverflow(page);
    expect(errors).toEqual([]);
  } finally { await session.detach(); }
});

for (const slug of projects) {
  test(`case study ${slug}: card, direct URL, refresh and return`, async ({ page }) => {
    await home(page);
    const link = page.locator(`#projects a[href*="/projects/${slug}/"]`).first();
    await expect(link).toHaveAccessibleName(/.+/);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`/projects/${slug}/$`));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Ce que j’ai apporté|What I contributed/ })).toBeVisible();
    if (['planwatch', 'insurance-claims-e2e'].includes(slug)) {
      await expect(page.getByRole('link', { name: /Explorer le code sur GitHub|Explore the code on GitHub/ })).toHaveAttribute('href', /^https:\/\/github\.com\//);
    } else await expect(page.getByRole('heading', { name: /Code source privé|Private source code/ })).toBeVisible();
    await noOverflow(page);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goBack();
    await expect(page.locator('#projects')).toBeAttached();
    await page.goto(`./projects/${slug}/`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('link', { name: /Retour aux réalisations|Back to selected work/ }).first().click();
    await expect(page).toHaveURL(/#projects$/);
  });
}

test('project context and language persist across routes', async ({ page }) => {
  await home(page);
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await page.locator('#projects a[href*="/projects/testpilot/"]').first().click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('link', { name: 'Back to selected work' }).first()).toBeVisible();
  await page.getByRole('button', { name: 'FR', exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/testpilot\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
});

test('contact has verified destinations and no dummy actions', async ({ page }) => {
  await home(page);
  await expect(page.locator('#contact').getByRole('link', { name: /LinkedIn/i })).toHaveAttribute('href', /^https:\/\/www\.linkedin\.com\/in\/yahya-farehan-534427282\/?$/);
  await expect(page.locator('#contact').getByRole('link', { name: /GitHub/i })).toHaveAttribute('href', /^https:\/\/github\.com\/yFar1310\/?$/);
  expect(await page.locator('a[href=""], a[href="#"], a[href="javascript:void(0)"]').count()).toBe(0);
});

test('globe offers keyboard city selection or a readable fallback', async ({ page }) => {
  await home(page);
  await page.locator('#about canvas').scrollIntoViewIfNeeded();
  const reset = page.getByRole('button', { name: /Recentrer le globe|Reset globe view/ });
  const fallback = page.locator('#about').getByRole('status');
  await expect.poll(async () => await reset.isEnabled() || await fallback.isVisible()).toBe(true);
  if (await fallback.isVisible()) {
    await expect(page.locator('#about').getByText('Leiria, Portugal', { exact: true })).toBeVisible();
    test.info().annotations.push({ type: 'WebGL', description: 'Headless engine used the readable text fallback.' });
    return;
  }
  const leiria = page.getByRole('button', { name: /Leiria/ });
  await expect(leiria).toBeVisible();
  await leiria.focus();
  await page.keyboard.press('Enter');
  await expect(leiria).toHaveAttribute('aria-pressed', 'true');
  await noOverflow(page);
});

test('scrolling over the globe continues the page', async ({ page }) => {
  await home(page);
  const globe = page.locator('#about canvas');
  await globe.scrollIntoViewIfNeeded();
  await globe.hover();
  const previous = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 240);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(previous);
});

test('globe keeps its text journey when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, ...args: Parameters<HTMLCanvasElement['getContext']>) {
      if (String(args[0]).includes('webgl')) return null;
      return original.apply(this, args);
    } as typeof HTMLCanvasElement.prototype.getContext;
  });
  await home(page);
  await page.locator('#about canvas').scrollIntoViewIfNeeded();
  await expect(page.locator('#about').getByRole('status')).toBeVisible();
  await expect(page.locator('#about').getByText('Leiria, Portugal', { exact: true })).toBeVisible();
  await noOverflow(page);
});

test('keyboard skip link reaches main content', async ({ page, browserName }) => {
  await home(page);
  // Safari on macOS uses Option+Tab to include links in native keyboard traversal.
  await page.keyboard.press(browserName === 'webkit' ? 'Alt+Tab' : 'Tab');
  const skip = page.getByRole('link', { name: /Aller au contenu|Skip to content/ });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#(?:hero|main-content|content)$/);
});

for (const viewport of [
  { width: 320, height: 568 }, { width: 375, height: 812 }, { width: 390, height: 844 },
  { width: 430, height: 932 }, { width: 768, height: 1024 }, { width: 1024, height: 768 },
  { width: 1280, height: 800 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 },
]) {
  test(`reflow ${viewport.width}x${viewport.height}`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Viewport matrix runs once in Chromium; functional suites cover all engines.');
    await page.setViewportSize(viewport);
    await home(page);
    await noOverflow(page);
    await page.getByRole('button', { name: 'EN', exact: true }).click();
    await noOverflow(page);
  });
}

for (const theme of ['light', 'dark']) {
  test(`homepage and case study axe ${theme} @a11y`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'axe is engine-independent; keyboard journeys cover all engines.');
    await page.addInitScript(value => localStorage.setItem('theme', value), theme);
    for (const route of ['./', './projects/dam-platform/', './credits/']) {
      await page.goto(route);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
      expect(results.violations).toEqual([]);
    }
  });
}

test('official identity marks preserve proportions and brand credits translate', async ({ page }) => {
  await home(page);
  for (const section of ['#experience', '#education']) {
    await page.locator(section).scrollIntoViewIfNeeded();
    const logos = page.locator(`${section} img[src*="/logos/"]:visible`);
    expect(await logos.count()).toBeGreaterThan(1);
    for (const logo of await logos.all()) {
      await logo.scrollIntoViewIfNeeded();
      await expect.poll(() => logo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      await expect(logo).toHaveCSS('object-fit', 'contain');
      await expect(logo).toHaveAttribute('alt', '');
    }
  }
  await expect(page.locator('#education')).toContainText('Évry');
  await page.getByRole('link', { name: 'Crédits des marques' }).click();
  await expect(page).toHaveURL(/\/credits\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Crédits des marques.');
  await expect(page.locator('main')).toContainText('Evan You');
  await page.getByRole('button', { name: 'EN', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Brand credits.');
  await noOverflow(page);
});

test('IMSD tools and engineering brands remain visible when the theme changes', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await home(page);
  for (const name of ['scikit-learn', 'Keras', 'TensorFlow', 'R']) await expect(page.locator('#skills')).toContainText(name);
  await expect(page.locator('#skills')).toContainText('académique en cours');
  const pairs = [
    ['#experience', 'company/webtales-light.svg', 'company/webtales.svg'],
    ['#education', 'ensiie.png', 'ensiie-dark.svg'],
    ['#education', 'evry-paris-saclay.svg', 'evry-paris-saclay-dark.png'],
    ['#skills', 'technology/clerk-light.svg', 'technology/clerk-dark.svg'],
    ['#skills', 'technology/cloudflare.svg', 'technology/cloudflare-dark.svg'],
  ];
  for (const [section, light, dark] of pairs) {
    await page.locator(section).scrollIntoViewIfNeeded();
    await expect(page.locator(`${section} img[src$="/logos/${light}"]`).first()).toBeVisible();
    await expect(page.locator(`${section} img[src$="/logos/${dark}"]`).first()).toBeHidden();
  }
  await page.getByRole('button', { name: /thème|theme/i }).click();
  for (const [section, light, dark] of pairs) {
    await page.locator(section).scrollIntoViewIfNeeded();
    const image = page.locator(`${section} img[src$="/logos/${dark}"]`).first();
    await expect(image).toBeVisible();
    await expect(page.locator(`${section} img[src$="/logos/${light}"]`).first()).toBeHidden();
    await expect.poll(() => image.evaluate(node => (node as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  await page.locator('#skills').scrollIntoViewIfNeeded();
  await noOverflow(page);
});

for (const width of [1440, 390]) {
  test(`personal logo remains visible on secondary pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of [...projects.map(slug => `projects/${slug}/`), 'credits/']) {
      await page.goto(`./${route}`);
      const homeLink = page.getByRole('banner').getByRole('link', { name: /Yahya Farehan/ });
      await expect(homeLink.getByText('yf.', { exact: true })).toBeVisible();
      await expect(homeLink).toHaveAttribute('href', /\/$/);
      await noOverflow(page);
    }
    await page.getByRole('banner').getByRole('link', { name: /Yahya Farehan/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Yahya\s*Farehan/);
  });
}
