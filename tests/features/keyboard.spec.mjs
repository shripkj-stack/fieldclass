// v1.90: the app with the keyboard only, and what the browser tells a screen reader.
import { test, expect } from './_app.mjs';
const focus = page => page.evaluate(() => { const e = document.activeElement; return e === document.body ? 'nothing' : `${e.tagName} ${(e.getAttribute('aria-label') || e.textContent || e.id || '').trim().slice(0, 60)}`; });

test('after a choice the focus stays on it, on every page', async ({ app }) => {
  test.setTimeout(240_000); const { page } = app; await page.evaluate(() => fcLoadSample()); await page.waitForTimeout(800); const lost = []; let n = 0; const Q = 'select,input[type=checkbox],[role=tab],button[aria-pressed]';
  for (const k of await page.evaluate(() => Object.keys(FC_PAGES).filter(k => k !== 'update')/* its boxes switch on a look at GitHub */)) { await page.evaluate(k => go(k), k); await page.waitForTimeout(60); const m = await page.evaluate(Q => content.querySelectorAll(Q).length, Q);
    for (let i = 0; i < Math.min(m, 8); i++) { const s = await page.evaluate(([Q, i]) => { const e = [...content.querySelectorAll(Q)][i]; if (!e || !e.getClientRects().length || e.disabled) return null; e.focus(); return document.activeElement === e ? e.tagName + (e.type || '') + ' ' + (e.id || e.textContent).slice(0, 40) : null; }, [Q, i]); if (!s) continue; n++;
      await page.keyboard.press(/^SELECT/.test(s) ? 'ArrowDown' : /checkbox/.test(s) ? 'Space' : 'Enter'); await expect.poll(() => focus(page), { timeout: 1500 }).not.toBe('nothing').catch(() => lost.push(k + ': ' + s)); await page.evaluate(k => { document.querySelectorAll('#tModal,#appMsg').forEach(x => x.remove()); if (current !== k) go(k); }, k); } }
  expect(lost).toEqual([]); expect(n).toBeGreaterThan(60);
});

test('a t-test with the keyboard only; the page and the result are told', async ({ app, browserName }) => {
  const { page } = app; test.skip(browserName === 'webkit', 'Safari reaches buttons with Option+Tab');
  await page.evaluate(() => document.querySelector('.fc-skip').focus()); for (let i = 0; i < 40 && !/Statistics Lab/.test(await focus(page)); i++) await page.keyboard.press('Tab'); expect(await focus(page)).toContain('Statistics Lab'); await page.keyboard.press('Enter');
  await expect.poll(() => focus(page)).toMatch(/^H\d Statistics Lab/); await expect(page).toHaveTitle(/^Statistics Lab · FieldClass/);
  await page.evaluate(() => { slOpen('two'); document.querySelector('#tt1').focus(); }); await page.keyboard.type('4.1, 5.0, 3.8, 4.4, 5.9'); await page.evaluate(() => document.querySelector('#tt2').focus()); await page.keyboard.type('6.1, 7.2, 5.8, 6.4, 7.9');
  for (let i = 0; i < 25 && !/runTtest/.test(await page.evaluate(() => document.activeElement.getAttribute('data-onclick') || '')); i++) await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
  await expect(page.locator('#fcLive')).toContainText(/^Result: .{20,}/, { timeout: 5000 }); expect(await page.locator('#fcLive').getAttribute('role')).toBe('status'); expect(await focus(page)).not.toBe('nothing');
});

test('buttons in tables say what they act on; after deleting, the focus goes to the next row', async ({ app, browserName }) => {
  const { page } = app; await page.evaluate(() => { for (let i = 1; i <= 3; i++) state.datasets.push({ id: i, name: 'Lake ' + i, columns: ['a'], rows: [['1'], ['2']], schema: {} }); save(); go('data'); });
  await expect(page.getByRole('button', { name: 'Open: Lake 2' })).toBeVisible(); const b = page.getByRole('button', { name: 'Delete: Lake 2' }); await expect(b).toBeVisible(); await b.focus(); await page.keyboard.press('Enter');
  const box = page.locator('#appMsg'); await expect(box).toBeVisible(); expect(await page.evaluate(() => !!document.activeElement.closest('#appMsg'))).toBe(true); for (let i = 0; i < 6 && !/^(BUTTON) (Delete|Move|OK)/.test(await focus(page)); i++) await page.keyboard.press('Tab'); await page.keyboard.press('Enter'); await expect.poll(() => page.evaluate(() => state.datasets.length)).toBe(2); await expect.poll(() => focus(page), { timeout: 3000 }).not.toBe('nothing');
});

test('every control of every page has a name; no control is for the mouse only', async ({ app }) => {
  const { page } = app; await page.evaluate(() => fcLoadSample()); await page.waitForTimeout(800);
  const bad = await page.evaluate(async () => { const out = new Set(), F = 'a[href],button,input,select,textarea,summary,[tabindex]'; for (const k of Object.keys(FC_PAGES)) { go(k); await new Promise(r => setTimeout(r, 50)); for (const e of document.querySelectorAll('[data-onclick],[data-fcx]')) if (e.getClientRects().length && !e.matches(F) && !e.closest('label,button,a')) out.add(k + ': mouse only ' + e.outerHTML.slice(0, 90)); for (const e of document.querySelectorAll(F)) if (e.getClientRects().length && e.matches('button,a,select,textarea,input:not([type=hidden])') && !(e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.labels?.length || e.title || e.textContent.trim())) out.add(k + ': no name ' + e.outerHTML.slice(0, 90)); if (!document.title.includes('FieldClass')) out.add(k + ' title'); } return [...out]; });
  expect(bad).toEqual([]);
});

test('a problem report holds no research data', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { state.datasets.push({ id: 1, name: 'Secret mangrove', columns: ['toxin'], rows: [['3']], schema: {} }); state.projects.push({ id: 1, title: 'Hidden project' }); save(); const e = new Error('The column “toxin” of "Secret mangrove" in C:\\Users\\Rana Das\\thesis.xlsx has 9876543210 for rana@uni.edu'); e.stack = "TypeError: x\n    at runTtest (file:///D:/Rana%20Das/private/fieldclass.html:10:20)\n    at go (file:///home/rana/x.html:1:2)"; FC_ERRORS.push({ at: '2026-12-27', page: 'data', msg: e.message, stack: e.stack }); go('opinion'); });
  await page.getByRole('button', { name: 'Report a problem…' }).click(); await page.locator('#prWhat').fill('I clicked Calculate.'); const t = await page.locator('#prText').inputValue();
  for (const x of ['toxin', 'Secret', 'mangrove', 'Hidden', 'Rana', 'rana', 'thesis', 'uni.edu', '9876543210', 'private']) expect(t, x).not.toContain(x); for (const x of ['I clicked Calculate.', 'datasets: 1', 'at runTtest ([page]:10:20)', 'Version: ' + await page.evaluate(() => APP_VERSION), '[path]']) expect(t).toContain(x);
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save as a file' }).click()]); expect(d.suggestedFilename()).toMatch(/^fieldclass_problem_report_.*\.txt$/);
});

test('every chapter of the guide opens; search results can be reached with the keyboard', async ({ app }) => {
  const { page } = app; expect(await page.evaluate(() => { go('help'); return UG.filter(c => { try { helpShow(c.id); return !document.getElementById('ugBody').textContent.includes(c.title); } catch (e) { return true; } }).map(c => c.id); })).toEqual([]);
  await page.evaluate(() => helpSearch('backup')); const r = page.locator('.ugres').first(); await r.focus(); await page.keyboard.press('Enter'); await expect(page.locator('#ugBody h2')).toBeVisible();
});

test('the guide: every part of a chapter can be reached, and the printed guide has working links', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { go('help'); helpShow('documents'); });
  await page.getByRole('navigation', { name: 'In this chapter' }).getByRole('button', { name: 'Set or remove a password' }).click();
  await expect(page.locator('#ugBody h3:focus')).toContainText('Set or remove a password');
  // printed: all links inside the document lead somewhere, every chapter is listed once, and the icon font is in it
  const r = await page.evaluate(() => { const d = new DOMParser().parseFromString(ugDocHTML('9.9', '1 January 2027', { fonts: ugFontRule() }), 'text/html'), L = [...d.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)); return { dead: L.filter(x => !d.getElementById(x)), n: d.querySelectorAll('.ugrow').length, all: UG.length, order: UG.map(c => c.id).join() === Object.values(UG_AREAS).flatMap(a => a[1]).join(), font: d.querySelector('style').textContent.includes('FC Icons"; font-display') || /FC Icons/.test(ugFontRule()), v: d.body.textContent.includes('version 9.9') }; });
  expect(r).toEqual({ dead: [], n: r.all, all: r.all, order: true, font: true, v: true });
});
