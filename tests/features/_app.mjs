// Shared helpers for the feature tests.
// The `app` fixture opens FieldClass in a fresh browser context and fails the test if the
// page throws an error or tries to reach the internet.
import { test as base, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
export const FILE_URL = pathToFileURL(path.resolve(here, '../../fieldclass.html')).href;
export const HTTP_URL = 'http://127.0.0.1:8771/fieldclass.html';
export const AXE_PATH = createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const LOCAL = /^(file:|data:|blob:|about:|http:\/\/127\.0\.0\.1:8771\/)/;

/** Watch a page: page errors, console errors (optional) and any request that leaves the computer. */
export function watch(page, { console: con = false } = {}) {
  const errors = [];
  page.on('pageerror', e => errors.push('page error: ' + String(e).slice(0, 300)));
  page.on('request', r => { if (!LOCAL.test(r.url())) errors.push('network request: ' + r.url()); });
  if (con) page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 300)); });
  // v1.90: the security policy of the page refused something (code in the HTML, text run as code, a foreign address)
  page.on('console', m => { if (/Content[- ]Security[- ]Policy/i.test(m.text()) && !/report-only/i.test(m.text())) errors.push('security policy: ' + m.text().slice(0, 300)); });
  page.on('dialog', d => { errors.push('browser dialog: ' + d.message().slice(0, 200)); d.dismiss(); });
  return errors;
}

/** Open FieldClass in `page` and wait until the app (including its last layers) is ready. */
export async function open(page, url = FILE_URL) {
  await page.goto(url);
  await page.waitForFunction(() => typeof go === 'function' && typeof fcBkStatus === 'function' && typeof state === 'object' && document.getElementById('content') && typeof storageReady !== 'undefined' && storageReady === true);
  await page.waitForTimeout(300);
}

/** A second, independent "computer": a new browser context with its own storage. */
export async function freshApp(browser, url = FILE_URL) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = watch(page);
  await open(page, url);
  return { ctx, page, errors };
}

export const test = base.extend({
  appUrl: [FILE_URL, { option: true }],
  app: async ({ page, appUrl }, use) => {
    const errors = watch(page);
    await open(page, appUrl);
    await use({ page, errors });
    expect(errors, 'no page errors or network requests').toEqual([]);
  },
});
export { expect };

/** For tests that try an attack on purpose: the refusals of the security policy are expected. */
export function refusedOnPurpose(errors, sure = true) { if (sure) expect(errors.filter(e => e.startsWith('security policy')).length).toBeGreaterThan(0); errors.splice(0, errors.length, ...errors.filter(e => !e.startsWith('security policy'))); }

/** Click a button in the app's own message box (appConfirm / appDialog). */
export async function answer(page, label) {
  const b = page.locator('#appMsg button', { hasText: label }).first();
  await b.waitFor({ state: 'visible' });
  await b.click();
}

/** Run axe (WCAG 2.2 A/AA) on the page or a part of it; returns a readable list of violations. */
export async function axe(page, selector = 'document') {
  if (!(await page.evaluate(() => !!window.axe))) await page.evaluate(fs.readFileSync(AXE_PATH, 'utf8'));
  const r = await page.evaluate(sel => axe.run(sel === 'document' ? document : document.querySelector(sel),
    { resultTypes: ['violations'], runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }), selector);
  // the small pictures of slides and diagrams contain text, but as a picture: the button is named after the record (WCAG 2.5.3 does not apply)
  for (const v of r.violations) if (v.id === 'label-content-name-mismatch') v.nodes = v.nodes.filter(n => !/t15[45]thumb/.test(n.html));
  return r.violations.filter(v => v.nodes.length).map(v => `${v.id} (${v.nodes.length}): ${v.nodes[0].target[0]}`);
}

/** Pages reachable from go(), used by several tests. */
export const PAGES = ['home', 'research', 'project', 'prisma', 'review', 'data', 'sheetdesign', 'dataquality', 'stats', 'testguide', 'models', 'mixed',
  'power', 'groupchart', 'dataviz', 'history', 'meta', 'teaching', 'biology', 'documents', 'help', 'validation', 'settings', 'update', 'opinion'];

/** Text that should never appear on a page (a sign of a missing value). */
export const BAD_TEXT = /\bNaN\b|\bundefined\b|\[object Object\]|\bnull\b|Infinity/;
