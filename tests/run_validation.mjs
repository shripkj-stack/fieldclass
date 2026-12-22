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

const v = await page.evaluate(async () => {
  await valReady(); const rows = valRun(BRTD_REFERENCE), s = valSummary(rows);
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

// Example data (v1.41): the workbook's sheets build, and the Statistics Lab examples still give the results listed on its "Expected results" sheet
const ex = await page.evaluate(async () => {
  const sheets = exwbSheets(), bad = sheets.filter(x => !x.d || x.d.length < 2).map(x => x.n);
  go('stats');
  const want = { statvals: ['calcStats', 'statout', ['28.8000', '0.7952']], tt1: ['runTtest', 'ttout', ['4.9752', '16.5228']], pr1: ['runPaired', 'prout', ['-6.1279']],
    corrx: ['runCorr', 'corrout', ['0.9664']], anovaGroups: ['runAnova', 'anovaout', ['34.9177']], chiTable: ['runChi', 'chiout', ['10.5452']],
    gofText: ['runGof', 'gofout', ['12.1917']], frTable: ['runFriedman', 'frout', ['15.5484']] };
  const miss = [];
  for (const [k, [fn, out, vals]] of Object.entries(want)) { exStats(k); window[fn](); const t = (document.getElementById(out) || {}).innerText || '';
    vals.forEach(v => { if (!t.includes(v)) miss.push(`${k}: ${v}`) }) }
  return { n: sheets.length, expected: EXWB_EXPECTED.length, bad, miss };
});
console.log(`Example data: ${ex.n} workbook sheets, ${ex.expected} expected results; Statistics Lab examples checked`);
ex.bad.forEach(b => errors.push('Empty example sheet: ' + b));
ex.miss.forEach(m => errors.push('Example result changed: ' + m));
errors.forEach(e => console.log('  ERROR ' + e));
await browser.close();
process.exit(v.passed === v.checks && errors.length === 0 ? 0 : 1);
