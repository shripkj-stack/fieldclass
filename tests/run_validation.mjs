// Runs FieldClass's built-in validation suite (all reference values computed with R)
// and opens every page, in headless Chromium. Exit code 1 on any failure.
import { chromium } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const file = pathToFileURL(path.resolve(process.argv[2] || 'fieldclass.html')).href;
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});  // optional: use an installed Chromium
const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
const errors = [];
page.on('pageerror', e => errors.push(String(e)));
page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) errors.push('Network request: ' + r.url()); });
await page.goto(file);
await page.waitForFunction(() => typeof valRun === 'function' && typeof BRTD_REFERENCE === 'object');

const v = await page.evaluate(() => {
  const rows = valRun(BRTD_REFERENCE), s = valSummary(rows);
  return { version: APP_VERSION, cases: BRTD_REFERENCE.cases.length, checks: s.checks, passed: s.passed,
    failed: rows.filter(r => !r.pass).slice(0, 25).map(r => `${r.case.id} ${r.key}: app ${JSON.stringify(r.app)} vs R ${JSON.stringify(r.ref)}`) };
});
console.log(`FieldClass ${v.version}: ${v.passed} of ${v.checks} values agree with R (${v.cases} reference cases)`);
v.failed.forEach(f => console.log('  FAIL ' + f));

const pages = await page.evaluate(() => [...document.querySelectorAll('.sidebar button[data-page]')].map(b => b.dataset.page)
  .concat(['mixed', 'testguide', 'models', 'power', 'sheetdesign', 'prisma']));
for (const p of pages) { await page.evaluate(pg => go(pg), p); await page.waitForTimeout(150); }
const tabs = await page.evaluate(() => BIO_TABS.map(t => t[0]));
for (const t of tabs) { await page.evaluate(tb => { go('biology'); bioSetTab(tb); }, t); await page.waitForTimeout(100); }
console.log(`Opened ${pages.length} pages and ${tabs.length} Biology Toolkit tabs`);
errors.forEach(e => console.log('  ERROR ' + e));
await browser.close();
process.exit(v.passed === v.checks && errors.length === 0 ? 0 : 1);
