import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';

// Run against an already-running production static export, never next dev:
// PLAYWRIGHT_BASE_URL=http://127.0.0.1:4173/ node scripts/performance-check.mjs
const target = new URL(process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173/');
if (!['http:', 'https:'].includes(target.protocol)) throw new Error('PLAYWRIGHT_BASE_URL must use HTTP or HTTPS.');
const output = new URL('../docs/audit/performance-results.json', import.meta.url);
const variants = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: false, hasTouch: false },
  { name: 'mobile-emulated', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
];
const round = value => value == null ? null : Math.round(value * 100) / 100;
const browser = await chromium.launch();
const results = [];

try {
  // Sequential samples avoid competition between measurements in this script.
  for (const variant of variants) {
    for (let sample = 1; sample <= 3; sample++) {
      const { name, ...emulation } = variant;
      const context = await browser.newContext({ ...emulation, reducedMotion: 'reduce', colorScheme: 'light', locale: 'fr-FR', serviceWorkers: 'block' });
      try {
        const page = await context.newPage();
        page.setDefaultTimeout(20_000);
        const pageErrors = [];
        const failedRequests = [];
        page.on('pageerror', error => pageErrors.push(error.message));
        page.on('requestfailed', request => failedRequests.push({ url: request.url(), error: request.failure()?.errorText }));
        page.on('response', response => {
          if (response.status() >= 400) failedRequests.push({ url: response.url(), status: response.status() });
        });
        const cdp = await context.newCDPSession(page);
        await cdp.send('Network.enable');
        await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
        await page.addInitScript(() => {
          const metrics = { lcp: null, cls: 0, clsWindow: 0, clsWindowStart: 0, previousShift: 0 };
          const observers = [];
          if (PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint')) {
            const recordLcp = entries => {
              for (const entry of entries) metrics.lcp = {
                startTimeMs: entry.startTime,
                renderTimeMs: entry.renderTime,
                loadTimeMs: entry.loadTime,
                size: entry.size,
                url: entry.url || null,
                element: entry.element ? { tag: entry.element.tagName.toLowerCase(), id: entry.element.id || null } : null,
              };
            };
            const observer = new PerformanceObserver(list => recordLcp(list.getEntries()));
            observer.observe({ type: 'largest-contentful-paint', buffered: true });
            observers.push({ observer, record: recordLcp });
          }
          if (PerformanceObserver.supportedEntryTypes.includes('layout-shift')) {
            const recordShifts = entries => {
              for (const entry of entries) {
                if (entry.hadRecentInput) continue;
                if (entry.startTime - metrics.previousShift > 1000 || entry.startTime - metrics.clsWindowStart > 5000) {
                  metrics.clsWindow = entry.value;
                  metrics.clsWindowStart = entry.startTime;
                } else metrics.clsWindow += entry.value;
                metrics.previousShift = entry.startTime;
                metrics.cls = Math.max(metrics.cls, metrics.clsWindow);
              }
            };
            const observer = new PerformanceObserver(list => recordShifts(list.getEntries()));
            observer.observe({ type: 'layout-shift', buffered: true });
            observers.push({ observer, record: recordShifts });
          }
          window.__portfolioLab = { metrics, observers, interaction: null };
        });
        const response = await page.goto(target.href, { waitUntil: 'load' });
        if (!response?.ok()) throw new Error(`Homepage returned HTTP ${response?.status() ?? 'no response'}.`);
        await page.getByRole('heading', { level: 1 }).waitFor({ state: 'visible' });
        const portrait = page.locator('#hero img');
        await portrait.waitFor({ state: 'attached' });
        await portrait.evaluate(async image => {
          await document.fonts.ready;
          await image.decode();
          if (!image.complete || !image.naturalWidth) throw new Error('Hero portrait did not decode.');
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        });
        await page.waitForFunction(() => !PerformanceObserver.supportedEntryTypes.includes('largest-contentful-paint') || window.__portfolioLab.metrics.lcp !== null);
        await page.waitForFunction(() => performance.getEntriesByName('first-contentful-paint').length > 0);

        // Capture loading metrics before any input or programmatic scrolling.
        const loading = await page.evaluate(() => {
          const state = window.__portfolioLab;
          for (const { observer, record } of state.observers) {
            record(observer.takeRecords());
            observer.disconnect();
          }
          const nav = performance.getEntriesByType('navigation')[0];
          const resources = performance.getEntriesByType('resource');
          const byInitiator = {};
          for (const resource of resources) {
            const group = byInitiator[resource.initiatorType] ||= { count: 0, transferBytes: 0, encodedBodyBytes: 0, decodedBodyBytes: 0 };
            group.count++;
            group.transferBytes += resource.transferSize;
            group.encodedBodyBytes += resource.encodedBodySize;
            group.decodedBodyBytes += resource.decodedBodySize;
          }
          return {
            observedAtMs: performance.now(),
            lcp: state.metrics.lcp,
            cls: state.metrics.cls,
            fcpMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? null,
            navigation: {
              durationMs: nav.duration,
              domContentLoadedMs: nav.domContentLoadedEventEnd,
              loadEventEndMs: nav.loadEventEnd,
              documentTransferBytes: nav.transferSize,
              documentEncodedBodyBytes: nav.encodedBodySize,
              documentDecodedBodyBytes: nav.decodedBodySize,
            },
            resources: {
              count: resources.length,
              transferBytes: resources.reduce((sum, resource) => sum + resource.transferSize, 0),
              encodedBodyBytes: resources.reduce((sum, resource) => sum + resource.encodedBodySize, 0),
              decodedBodyBytes: resources.reduce((sum, resource) => sum + resource.decodedBodySize, 0),
              byInitiator,
            },
            userAgent: navigator.userAgent,
          };
        });
        if (await page.locator('html').getAttribute('lang') !== 'fr') throw new Error('Fresh context did not start in French.');
        const english = page.getByRole('button', { name: 'EN', exact: true });
        await english.evaluate(button => {
          button.addEventListener('click', () => {
            const startedAt = performance.now();
            const observer = new MutationObserver(() => {
              if (document.documentElement.lang === 'en') {
                window.__portfolioLab.interaction = { durationMs: performance.now() - startedAt, completion: 'document.lang=en' };
                observer.disconnect();
              }
            });
            observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
          }, { once: true, capture: true });
        });
        await english.click();
        await page.waitForFunction(() => window.__portfolioLab.interaction !== null);
        const interaction = await page.evaluate(() => window.__portfolioLab.interaction);
        if (pageErrors.length || failedRequests.length) throw new Error(`Runtime errors invalidate this sample: ${JSON.stringify({ pageErrors, failedRequests })}`);
        const result = {
          variant: name,
          sample,
          viewport: variant.viewport,
          deviceScaleFactor: variant.deviceScaleFactor,
          ...loading,
          languageInteraction: { metric: 'click-event-to-document-language-update', ...interaction },
          pageErrors,
          failedRequests,
        };
        results.push(result);
        console.log(`${name} ${sample}/3: LCP ${round(loading.lcp?.startTimeMs)} ms, FCP ${round(loading.fcpMs)} ms, CLS ${round(loading.cls)}, language update ${round(interaction.durationMs)} ms`);
      } finally {
        await context.close();
      }
    }
  }
  const summarize = (values, precision = 2) => {
    const sorted = values.filter(value => value != null).sort((a, b) => a - b);
    if (!sorted.length) return null;
    const format = value => Number(value.toFixed(precision));
    return { min: format(sorted[0]), median: format(sorted[Math.floor(sorted.length / 2)]), max: format(sorted.at(-1)) };
  };
  const summary = Object.fromEntries(variants.map(({ name }) => {
    const samples = results.filter(result => result.variant === name);
    return [name, {
      samples: samples.length,
      lcpMs: summarize(samples.map(result => result.lcp?.startTimeMs)),
      fcpMs: summarize(samples.map(result => result.fcpMs)),
      cls: summarize(samples.map(result => result.cls), 4),
      navigationDurationMs: summarize(samples.map(result => result.navigation.durationMs)),
      initialResourceEncodedBytes: summarize(samples.map(result => result.resources.encodedBodyBytes)),
      languageUpdateMs: summarize(samples.map(result => result.languageInteraction.durationMs)),
    }];
  }));
  const report = {
    generatedAt: new Date().toISOString(),
    methodology: {
      tool: 'Playwright Chromium browser performance APIs; this is not Lighthouse',
      browserVersion: browser.version(),
      nodeVersion: process.version,
      platform: process.platform,
      target: target.href,
      samplesPerVariant: 3,
      context: 'New browser context for each sample; HTTP cache disabled with CDP; service workers blocked; samples run sequentially',
      pageState: 'French, light theme, reduced motion; first viewport only; waits for page load, document fonts, hero portrait decode and two animation frames',
      network: 'No network throttling; local server when using the default URL',
      cpu: 'No CPU throttling; host load is uncontrolled',
      mobile: 'Chromium viewport/touch/DPR emulation; not a physical mobile device or Safari',
      lcp: 'Latest observed initial-viewport LCP candidate before interaction or scrolling; not a field metric',
      cls: 'Maximum layout-shift session-window score before the loading snapshot, excluding recent-input shifts',
      resources: 'PerformanceResourceTiming entries observed at the initial loading snapshot, excluding later lazy loads and user exploration; document sizes are reported separately',
      interaction: 'Trusted button click: capture-handler start until the document language attribute changes to English; excludes automation dispatch overhead and is not INP',
      limitations: ['No Lighthouse score or field Core Web Vitals are claimed.', 'No comparable before-redesign production performance run was captured.', 'Loading metrics describe this controlled snapshot, not an entire browsing session.'],
    },
    summary,
    results,
  };
  await mkdir(new URL('./', output), { recursive: true });
  await writeFile(output, `${JSON.stringify(report, null, 2)}\n`);
  console.log(`Saved ${output.pathname}`);
} finally {
  await browser.close();
}
