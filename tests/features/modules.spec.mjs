// v1.88: modules, several calculations at the same time, and large data that does not freeze the page.
import { test, expect, FILE_URL } from './_app.mjs';
import fs from 'node:fs';
const T = n => fs.readFileSync(new URL('../../examples/module-template/' + n, import.meta.url), 'utf8');

test.describe('a new module', () => {
// a module added by hand is not in the list of scripts that the build writes into the security policy
test.use({ bypassCSP: true });
test('a module that waits: in the menu and the search at once, its code only when the page is opened', async ({ app }) => {
  const { page } = app; const meta = /data-fcmod='([^']+)'/.exec(T('open.html'))[1];
  await page.evaluate(([meta, code]) => { const s = document.createElement('script'); s.type = 'text/plain'; s.dataset.fcmod = meta; s.textContent = code; document.body.appendChild(s); fcModScan(); }, [meta, T('engine.js') + T('page.js')]);
  const b = page.locator('.sidebar button[data-page="toolkit"]'); await expect(b).toBeVisible(); expect(await page.evaluate(() => [typeof rtkPage, !!FC_ENGINES['rtk-bootstrap'], FC_MODS.get('research-toolkit').waits])).toEqual(['undefined', false, true]);
  await page.locator('#globalSearch').fill('bootstrap resampling'); await expect(page.locator('body')).toContainText('Research Toolkit'); await page.locator('#globalSearch').fill('');
  await b.click(); await expect(page.locator('#content h2')).toHaveText('Research Toolkit'); await expect(b).toHaveClass(/active/); expect(await page.evaluate(() => [typeof rtkPage, FC_MODS.get('research-toolkit').waits])).toEqual(['function', false]);
  // small: on the page at once. Large: in a worker that knows the new method; the same numbers
  await page.fill('#rtkX', '4.1, 5.0, 3.8, 4.4, 5.9'); await page.getByRole('button', { name: 'Calculate' }).click(); const small = await page.locator('#rtkOut').innerText(); expect(small).toContain('4.64');
  const same = await page.evaluate(async () => { const i = { x: [4.1, 5, 3.8, 4.4, 5.9], times: 1000 }; return JSON.stringify((await fcRunAsync('rtk-bootstrap', i)).raw) === JSON.stringify(fcRun('rtk-bootstrap', i).raw); }); expect(same).toBe(true);
  await page.fill('#rtkN', '100000'); await page.getByRole('button', { name: 'Calculate' }).click(); await expect.poll(() => page.evaluate(() => RTK.res.times)).toBe(100000);
  // the other pages are as they were, and a second module cannot take a page or a method that exists
  for (const k of ['stats', 'teaching', 'validation']) { await page.evaluate(k => go(k), k); await expect(page.locator('#content h2').first()).toBeVisible(); }
  expect(await page.evaluate(() => [{ id: 'x1', pages: { stats: { title: 'X', fn: 'home' } } }, { id: 'stats2', engines: { E: { descriptive: {} } } }, { id: 'Bad id' }].map(m => { try { fcModule(m); return 'ok'; } catch (e) { return e.message; } }))).toEqual(['The page “stats” belongs to the module “statistics”.', 'The method “descriptive” exists already.', 'A module needs an id of small letters, digits and hyphens.']);
});
});

test('the validation page is loaded when it is opened', async ({ app }) => {
  const { page } = app; expect(await page.evaluate(() => [typeof validationPage, FC_MODS.get('validation').waits])).toEqual(['undefined', true]);
  await page.locator('.sidebar button[data-page="validation"]').click(); await expect(page.locator('#content h2').first()).toContainText('Validation'); expect(await page.evaluate(() => FC_MODS.get('validation').waits)).toBe(false);
});

test('two calculations run side by side; Stop ends only its own; a result is announced on another page', async ({ app }) => {
  const { page } = app; if (test.info().project.name !== 'chromium') test.skip();
  const r = await page.evaluate(async () => {
    const heavy = () => ({ op: 'msPermanova', D: Array.from({ length: 60 }, (_, i) => Array.from({ length: 60 }, (_, j) => Math.abs(i - j) % 7)), groups: Array.from({ length: 60 }, (_, i) => 'g' + i % 3), perm: 400000, seed: 1 });
    Object.defineProperty(navigator, 'hardwareConcurrency', { value: 4 }); document.body.insertAdjacentHTML('beforeend', '<div id="aaOut"></div><div id="bbOut"></div>'); const got = {};
    const run = id => fcBusy(id, 'Job ' + id, () => fcRunAsync('multivariate-groups', heavy()), v => { got[id] = v.raw; }, () => {}); const a = run('aaOut'), b = run('bbOut'); await new Promise(r => setTimeout(r, 700));
    const st = fcWorkerStatus(), badge = document.getElementById('runBtn')?.innerText.trim(), quick = await fcRunAsync('descriptive', { x: [1, 2, 3] }), third = !got.aaOut && !got.bbOut; fcRunStop('aaOut'); const A = await a, B = await b; return { workers: st.workers, badge, quick: quick.values.mean, third, A, B, stopped: document.getElementById('aaOut').innerText, both: [!!got.aaOut, !!got.bbOut], left: !!document.getElementById('runBtn') };
  });
  expect(r).toEqual({ workers: 2, badge: '2 running', quick: 2, third: true, A: false, B: true, stopped: expect.stringContaining('Stopped'), both: [false, true], left: false });
  await page.evaluate(() => { go('models'); GLM.text = 'y,x,g\n' + Array.from({ length: 6000 }, (_, i) => [i * 7 % 9, (i * 13 % 101) / 10, 't' + i % 4].join(',')).join('\n'); GLM.cfg = { y: 'y', fam: 'poisson', roles: { x: 'cov', g: 'factor' }, ff: true }; glmPage(); glmRun(); go('home'); });
  await expect(page.locator('#appToasts')).toContainText('Finished: Fitting the model', { timeout: 30000 }); await page.getByRole('button', { name: 'Show the result' }).click(); await expect(page.locator('#glmOut')).toContainText('Results');
});

test('large data: the same numbers from the page and from the background, and a picture with fewer dots', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(async () => { const fit = async n => { go('models'); GLM.text = 'y,x,g\n' + Array.from({ length: n }, (_, i) => [i * 7 % 9, (i * 13 % 101) / 10, 't' + i % 4].join(',')).join('\n'); GLM.cfg = { y: 'y', fam: 'poisson', roles: { x: 'cov', g: 'factor' }, ff: true }; glmPage(); const p = glmRun(), bg = p instanceof Promise; await p; return { bg, b: GLM.res.fit.b || GLM.res.fit.beta, aic: GLM.res.fit.ll, th: GLM.res.tests.rows.length }; };
    const small = await fit(300), big = await fit(5000), M = GLM.res.M, here = fcRun(fcXaMethod(M), { op: 'xaFitModel', M }).raw; return { small: small.bg, big: big.bg, same: here.ll === GLM.res.fit.ll }; });
  expect(r).toEqual({ small: false, big: true, same: true });
  await page.evaluate(() => { go('stats'); slOpen('two'); document.getElementById('tt1').value = Array.from({ length: 20000 }, (_, i) => i * 37 % 1009).join('\n'); document.getElementById('tt2').value = Array.from({ length: 20000 }, (_, i) => i * 41 % 1013).join('\n'); runTtest(); });
  await expect(page.locator('.slthin')).toContainText('of 40,000 values'); expect(await page.locator('.slres svg circle').count()).toBeLessThan(2600);
  await page.evaluate(() => { slOpen('chi'); document.getElementById('chiTable').value = '9000,8000\n8000,9500'; return runFisher(); }); await expect(page.locator('#chiout')).toContainText('Odds ratio'); expect(await page.evaluate(() => fcRun('fisher-exact', { op: 'tgFisher2', t: [[3, 9], [10, 2]] }).raw.or)).toBeCloseTo(0.077368717, 8);
});

test('at the start the recovery page is never shown, also not for a moment', async ({ page }) => {
  const caught = []; page.on('console', m => { if (m.type() === 'error') caught.push(m.text().slice(0, 200)); });
  await page.addInitScript(() => { window.__seen = []; new MutationObserver(() => { const c = document.getElementById('content'); if (c && /could not be shown|damaged/i.test(c.textContent)) window.__seen.push(c.textContent.slice(0, 80)); }).observe(document, { childList: true, subtree: true }); });
  await page.goto(FILE_URL); await page.waitForFunction(() => storageReady === true); await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__seen)).toEqual([]); expect(caught).toEqual([]);
});
