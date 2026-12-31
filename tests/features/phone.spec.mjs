// v1.74: phones (menu, field size, results in view, nothing wider than the screen) and the reports of the smaller tools.
import { test, expect } from './_app.mjs';
const phone = page => page.setViewportSize({ width: 360, height: 740 });

test('phone: the menu opens from a button, closes by itself and keeps the keyboard inside', async ({ app }) => {
  const { page } = app; await phone(page); const side = page.locator('.sidebar'), btn = page.getByRole('button', { name: 'Menu', exact: true });
  await expect(side).toBeHidden(); expect(await page.evaluate(() => document.querySelector('.main').getBoundingClientRect().width)).toBeGreaterThan(355);
  await btn.click(); await expect(side).toBeVisible(); await expect(side.getByText('Biology Toolkit')).toBeVisible(); await expect(page.locator('#navBtn')).toHaveAttribute('aria-expanded', 'true');
  for (let i = 0; i < 25; i++) await page.keyboard.press('Tab'); expect(await page.evaluate(() => !!document.activeElement.closest('.sidebar'))).toBe(true);
  await page.keyboard.press('Escape'); await expect(side).toBeHidden(); expect(await page.evaluate(() => document.activeElement.id)).toBe('navBtn');
  await btn.click(); await page.locator('.navback').click({ position: { x: 340, y: 400 } }); await expect(side).toBeHidden();
  await btn.click(); await side.getByRole('button', { name: 'Biology Toolkit' }).click(); await expect(side).toBeHidden(); expect(await page.evaluate(() => current + document.querySelector('.main').inert)).toBe('biologyfalse');
  await btn.click(); await page.setViewportSize({ width: 1200, height: 800 }); await expect(side).toBeVisible(); await expect(btn).toBeHidden(); expect(await page.evaluate(() => document.querySelector('.main').inert)).toBe(false);
});

test('phone: the last entries of the menu can be reached on small screens', async ({ app }) => {
  const { page } = app; const side = page.locator('.sidebar');
  for (const [width, height] of [[360, 560], [360, 740], [412, 780]]) { await page.setViewportSize({ width, height }); await page.getByRole('button', { name: 'Menu', exact: true }).click(); await expect(side).toBeVisible(); await expect.poll(async () => (await side.boundingBox()).x).toBe(0);
    const b = await side.boundingBox(); expect(b.y + b.height).toBeLessThanOrEqual(height + 1); // not longer than the screen: it scrolls inside
    await page.mouse.move(100, 300); await page.mouse.wheel(0, 3000); const s = side.locator('[data-page=settings]'); await expect.poll(async () => { const x = await s.boundingBox(); return x.y + x.height <= height; }).toBe(true);
    await s.click(); await expect.poll(() => page.evaluate(() => current)).toBe('settings'); await expect(side).toBeHidden(); }
});

test('phone: every page and tool fits the screen, with fields that do not make the page zoom', async ({ app }) => {
  test.setTimeout(180_000); const { page } = app; await phone(page);
  const bad = await page.evaluate(async () => {
    const out = [], look = n => { const W = innerWidth; if (document.documentElement.scrollWidth > W + 1) out.push(n + ': wider than the screen');
      for (const e of document.querySelectorAll('#content input, #content select, #content textarea')) if (e.offsetParent && !/checkbox|radio|range|color|file/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16) { out.push(n + ': small field ' + (e.id || e.name || e.className)); break; }
      for (const e of document.querySelectorAll('#content button, #content summary')) { const r = e.getBoundingClientRect(); if (e.offsetParent && r.width && (r.height < 24 || r.width < 24)) { out.push(n + ': small button ' + e.textContent.trim().slice(0, 30)); break; } } };
    for (const [k] of WS_TOOLS) { go(k); await new Promise(r => setTimeout(r, 60)); look(k); }
    for (const [k] of SL_PAGES) { go('stats'); slOpen(k); look('stats ' + k); }
    for (const [k] of BIO_TABS) { go('biology'); bioSetTab(k); look('biology ' + k); }
    return out; });
  expect(bad).toEqual([]);
});

test('phone: a Run button brings the result into view', async ({ app }) => {
  const { page } = app; await phone(page); const seen = () => page.evaluate(() => { const f = [...document.querySelectorAll('.slfound')].find(x => x.offsetParent); if (!f) return -1; return f.getBoundingClientRect().top; });
  await page.evaluate(() => { go('biology'); bioSetTab('diversity'); }); await page.locator('#content').getByRole('button', { name: 'Use example data' }).first().click(); await page.getByRole('button', { name: 'Calculate indices' }).click();
  await expect.poll(seen).toBeGreaterThan(50); await expect.poll(seen).toBeLessThan(270);
  await page.evaluate(() => { go('stats'); slOpen('two'); }); const s = page.locator('[data-sl=two]'); await s.getByRole('button', { name: 'Use example data' }).click(); await s.locator('button.main').first().click(); await expect.poll(seen).toBeGreaterThan(50); await expect.poll(seen).toBeLessThan(270);
});

test('the smaller tools give a methods text with references and an R script', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(() => {
    const go1 = (tab, inp, fn, kind) => { go('biology'); Object.assign(bioInputs, inp); bioSetTab(tab); window[fn](); const s = RX_LAST[kind]; return s ? { t: s.methods.text, refs: s.methods.refs.length, n: s.checks.length, r: rxScript(s), files: (s.files || []).map(f => f.name) } : null; };
    return {
      schnabel: go1('markrecap', { snText: EXD.snText }, 'snRun', 'schnabel'), removal: go1('markrecap', { rmText: '38, 26, 12', rmMethod: 'Zippin' }, 'rmRun', 'removal'), two: go1('population', { grN0: '120', grNt: '410', grT: '3' }, 'grRun', 'growthtwo'),
      logistic: go1('population', { lgN0: '20', lgR: '0.6', lgK: '800', lgT: '15' }, 'lgRun', 'logistic'), dd: go1('population', { ddText: EXD.ddText, ddTL: '10', ddTU: '', ddTarget: '', ddMethod: 'sine' }, 'ddRun', 'degreedays'),
      hwe: go1('lab', { hwAA: '298', hwAa: '489', hwaa: '213' }, 'hweRun', 'hwe'), pcq: go1('ivi', { pcqText: '1, Sal "x", 2.5\n1, Teak, 3\n2, Sal "x", 1.5\n2, Teak, 4' }, 'pcqRun', 'pcq'),
      bad: go1('markrecap', { rmText: '38', rmMethod: 'Zippin' }, 'rmRun', 'removal'), badDD: go1('population', { ddText: 'x, 5' }, 'ddRun', 'degreedays') };
  });
  expect(r.schnabel.t).toContain('Schnabel 1938'); expect(r.removal.t).toContain('Zippin 1958'); expect(r.removal.r).toContain('FSA::removal'); expect(r.two.t).toContain('no measure of uncertainty'); expect(r.logistic.t).toContain('K = 800');
  expect(r.dd.t).toContain('single-sine'); expect(r.dd.files).toEqual(['temperatures.csv']); expect(r.hwe.t).toContain('Wigginton'); expect(r.pcq.t).toContain('Pollard 1971'); expect(r.pcq.r).toContain('Sal \\"x\\"'); expect(r.bad).toBeNull(); expect(r.badDD).toBeNull();
  for (const k of ['schnabel', 'removal', 'two', 'logistic', 'dd', 'hwe', 'pcq']) { expect(r[k].n, k).toBeGreaterThan(1); expect(r[k].refs, k).toBeGreaterThan(1); }
  await page.evaluate(() => { bioSetTab('lab'); hweRun(); }); await expect(page.locator('#hweOut').getByRole('button', { name: 'Methods text' })).toBeVisible();
});

// v2.4: text that is squeezed to one word a line, words cut in two, and tabs outside the screen
test('phone: words stay whole, text is not squeezed and every tab is in sight', async ({ app }) => {
  test.setTimeout(240_000); const { page } = app; await phone(page); await page.evaluate(() => fcLoadSample()); await page.waitForTimeout(800);
  const bad = await page.evaluate(async () => {
    const out = [], wait = ms => new Promise(r => setTimeout(r, ms));
    const look = n => { for (const e of document.querySelectorAll('#content *')) {
      if (!e.offsetParent || /^(SCRIPT|STYLE|OPTION|TEXTAREA|CODE|PRE)$/.test(e.tagName) || e.closest('svg,pre,code')) continue;
      const own = [...e.childNodes].filter(t => t.nodeType === 3).map(t => t.textContent).join('').trim(); if (!own) continue;
      for (const t of e.childNodes) if (t.nodeType === 3) for (const m of t.textContent.matchAll(/\p{L}{3,15}/gu)) { const g = document.createRange(); g.setStart(t, m.index); g.setEnd(t, m.index + m[0].length);
        if (new Set([...g.getClientRects()].filter(q => q.width > 0).map(q => Math.round(q.top))).size > 1) out.push(n + ': word cut in two: ' + m[0]); }
      if (own.length >= 14 && own.split(/\s+/).length >= 3 && !e.closest('td,th')) { const g = document.createRange(); g.selectNodeContents(e); const q = g.getBoundingClientRect(), s = getComputedStyle(e), lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.4;
        if (q.width < 92 && q.height / lh >= 4) out.push(n + ': squeezed: ' + own.slice(0, 40)); } }
      for (const e of document.querySelectorAll('#content [role=tab]')) if (e.offsetParent) { const r = e.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1) out.push(n + ': tab outside the screen: ' + e.textContent.trim()); } };
    for (const [k] of WS_TOOLS) { go(k); await wait(60); look(k); }
    for (const [k] of TEACH_TABS) { teachTab = k; go('teaching'); await wait(60); look('teaching ' + k); }
    for (const [k] of BIO_TABS) { go('biology'); bioSetTab(k); await wait(20); const c = document.getElementById('content'), ex = [...c.querySelectorAll('button')].find(b => b.offsetParent && /example/i.test(b.textContent)); if (ex) { ex.click(); await wait(20); const run = [...c.querySelectorAll('button')].find(b => b.offsetParent && !b.disabled && /^(Run|Calculate|Compare|Fit|Estimate|Analy)/.test(b.textContent.trim())); if (run) { run.click(); await wait(120); } } look('biology ' + k); }
    return [...new Set(out)]; });
  expect(bad).toEqual([]);
});
