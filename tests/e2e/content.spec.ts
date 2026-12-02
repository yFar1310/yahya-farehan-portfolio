import { test, expect } from '@playwright/test';
import { portfolioData } from '../../src/data/portfolio';

// Editorial guardrails: a well-typed localized value may still be empty or incomplete.
test('bilingual content and publication invariants', ({ browserName }) => {
  test.skip(browserName !== 'chromium', 'Content invariants are independent of browser engines.');
  const localizedPaths: string[] = [];
  function visit(value: unknown, path: string) {
    if (!value || typeof value !== 'object') return;
    if ('fr' in value || 'en' in value) {
      expect(value, `${path}: both locales are required`).toHaveProperty('fr');
      expect(value, `${path}: both locales are required`).toHaveProperty('en');
      for (const [locale, text] of Object.entries(value)) {
        expect(Array.isArray(text) || typeof text === 'string', `${path}.${locale}: translation type`).toBe(true);
        for (const item of Array.isArray(text) ? text : [text]) {
          expect(typeof item === 'string' && item.trim().length > 0, `${path}.${locale}: empty translation`).toBe(true);
        }
      }
      localizedPaths.push(path);
      return;
    }
    for (const [key, nested] of Object.entries(value)) visit(nested, `${path}.${key}`);
  }
  visit(portfolioData, 'portfolio');
  expect(localizedPaths.length).toBeGreaterThan(100);
  const projects = portfolioData.projects.items;
  expect(new Set(projects.map(item => item.id)).size).toBe(projects.length);
  expect(new Set(projects.map(item => item.slug)).size).toBe(projects.length);
  const publishedSlugs = new Set(projects.filter(item => item.visibility === 'published').map(item => item.slug));
  for (const project of projects) {
    expect(project.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    if (project.github) {
      expect(new URL(project.github).protocol).toBe('https:');
      expect(new URL(project.github).hostname).toBe('github.com');
      expect(project.confidentiality).toBe('public-source');
    } else expect(project.confidentiality).toBe('private-source');
  }
  for (const group of portfolioData.skills.groups) {
    if (group.evidenceSlug) expect(publishedSlugs.has(group.evidenceSlug), `Missing evidence: ${group.evidenceSlug}`).toBe(true);
  }
  expect(new Set(portfolioData.experience.items.map(item => item.id)).size).toBe(portfolioData.experience.items.length);
  expect(new Set(portfolioData.education.items.map(item => item.id)).size).toBe(portfolioData.education.items.length);
});
