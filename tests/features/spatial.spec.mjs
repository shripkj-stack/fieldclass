// v1.94: point pattern and spatial autocorrelation in the Biology Toolkit.
import { test, expect, AXE_PATH } from './_app.mjs';
import fs from 'node:fs';
const start = async (page, tab, text, set = {}) => { await page.evaluate(({ tab, text, set }) => { [...SP_KEYS, ...SA_KEYS, ...SP_PLOT, 'spR', 'saNb', 'saN', 'saW'].forEach(k => delete bioInputs[k]); SP.res = SA.res = null; go('biology'); Object.assign(bioInputs, { [tab === 'points' ? 'spText' : 'saText']: text, ...set }); bioTab = ''; bioSetTab(tab); }, { tab, text, set }); };
const run = async (page, p) => { await page.locator(`[data-onclick="${p === 'sp' ? 'spRun()' : 'saGo()'}"]`).click(); await page.waitForFunction(p => !FC_BUSY_ON.size && ((p === 'sp' ? SP : SA).res || document.querySelector(`#${p}Out .notice`)), p, { timeout: 60000 }); };
const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const axe = async page => { await expect(page.locator('#bioBody .rxbar').first()).toBeVisible(); await page.waitForTimeout(500); await page.evaluate(fs.readFileSync(AXE_PATH, 'utf8') + ';0'); for (const theme of ['light', 'dark']) { await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme); expect(await page.evaluate(async () => (await window.axe.run('#bioBody', { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(v => v.id + ': ' + v.nodes[0].html.slice(0, 160))), theme).toEqual([]); } };

test('point pattern, the example: finding, charts, tests, methods text, R script, reset, accessible', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.points()); const o = page.locator('#spOut'); await expect(o.locator('.tlfound')).toContainText('The points are clustered, most clearly within 1.15 m of each other');
  await expect(o.locator('.tlfound')).toContainText('R = 0.81, p = 0.010'); await expect(o.locator('svg[role=img]')).toHaveCount(2); await expect(o).toContainText('84 points on 200 m²: 0.42 per m² (4,200 per hectare)'); await expect(o.locator('[data-plaus]')).toHaveCount(0);
  const r = await page.evaluate(() => ({ m: RXM.points().t, s: rxScript(RX_LAST.points), a: state.analyses.at(-1).methods, c: bioLast.points.rows.length, p: SP.res.p, out: SP.res.sign.some(Boolean) })); expect(r.m).toContain('199 random patterns'); expect(r.s).toContain('Kest('); expect(r.a).toContain('point-pattern'); expect(r.c).toBeGreaterThan(50); expect(r.out).toBe(r.p <= 0.05);
  await axe(page); await page.locator('.fcreset').first().click(); await expect(page.locator('#bta_spText')).toHaveValue(''); await expect(o).toHaveText('');
});

test('spatial autocorrelation, the example and its choices', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.moran()); const o = page.locator('#saOut'); await expect(o.locator('.tlfound')).toContainText('Organic carbon (%): places close together have similar values (Moran’s I = 0.69, p = 0.001)'); await expect(o.locator('.tlfound')).toContainText('reaches to about 62 m'); await expect(o.locator('svg[role=img]')).toHaveCount(3);
  const r = await page.evaluate(() => ({ m: RXM.moran().t, s: rxScript(RX_LAST.moran), a: state.analyses.at(-1).methods })); expect(r.m).toContain('Places within 31.1 m'); expect(r.s).toContain('moran.test('); expect(r.a).toContain('spatial-autocorrelation'); await axe(page);
  await page.locator('[data-bio="saNb"]').selectOption('k'); await run(page, 'sa'); await expect(o).toContainText('Give the number of neighbours'); await page.locator('[data-bio="saN"]').fill('5'); await run(page, 'sa'); await expect(o).toContainText('the 5 nearest places');
  await page.locator('[data-bio="saNb"]').selectOption('d'); await page.locator('[data-bio="saN"]').fill('22'); await run(page, 'sa'); await expect(o.locator('[data-plaus="sa-no-neighbour"]')).toContainText('no neighbour within this distance'); await page.locator('[data-bio="saN"]').fill('900'); await run(page, 'sa'); await expect(o).toContainText('Every place is a neighbour of all others');
});

test('plots of another shape, points outside, one species, evenly spaced points', async ({ app }) => {
  const { page } = app, o = page.locator('#spOut'), g = rnd(7), L = ['Species,x,y']; for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) if (!(i > 2 && j > 1)) L.push(`Sal,${(i * 5 + 2.5 + g() - 0.5).toFixed(2)},${(j * 5 + 2.5 + g() - 0.5).toFixed(2)}`); for (let i = 0; i < 12; i++) L.push(`Mahua,${(g() * 12).toFixed(2)},${(g() * 10).toFixed(2)}`); L.push('Sal,28,24', 'Sal,,3');
  await start(page, 'points', L.join('\n'), { spPlot: 'poly', spPoly: '0,0\n30,0\n30,10\n15,10\n15,25\n0,25' }); await page.locator('#spG').selectOption({ label: 'Species' }); await page.locator('#spL').selectOption('Sal'); await run(page, 'sp');
  await expect(o.locator('.tlfound')).toContainText('Sal: the points are evenly spaced'); await expect(o).toContainText('1 point outside the plot was left out (row 34)'); await expect(o).toContainText('1 row without a usable position was left out (row 35)'); await expect(o.locator('[data-plaus="pp-few-points"]')).toContainText('Only 21 points'); expect(await page.evaluate(() => [SP.res.area, SP.res.RD])).toEqual([525, null]);
  await page.locator('#spPoly').fill('0,0\n30,10\n30,0\n0,25'); await run(page, 'sp'); await expect(o).toContainText('sides of the plot cross each other'); await page.locator('#spPoly').fill('0,0\n30,10'); await run(page, 'sp'); await expect(o).toContainText('at least three corners');
  await page.locator('#spPlot').selectOption('auto'); await run(page, 'sp'); await expect(o.locator('[data-plaus="pp-plot-guessed"]')).toHaveCount(1); await page.locator('#spPlot').selectOption('rect'); await run(page, 'sp'); await expect(o).toContainText('Give the size of the plot');
});

test('going from box to box with mouse and keyboard keeps every size of the plot', async ({ app }) => {
  const { page } = app; await start(page, 'points', 'x,y\n1,1\n12,3\n4,5\n16,6\n8,8\n2,9'); await page.locator('#spX0').click(); await page.keyboard.type('0'); await page.locator('#spX1').click(); await page.keyboard.type('20'); await page.keyboard.press('Tab'); await page.keyboard.type('0'); await page.keyboard.press('Tab'); await page.keyboard.type('10');
  await run(page, 'sp'); expect(await page.evaluate(() => SP.res.area)).toBe(200); await page.locator('#spPlot').selectOption('auto'); await page.locator('#spPlot').selectOption('rect'); expect(await page.evaluate(() => ['spX0', 'spX1', 'spY0', 'spY1'].map(k => document.getElementById(k).value))).toEqual(['0', '20', '0', '10']);
});

test('latitude and longitude give the same result as metres', async ({ app }) => {
  const { page } = app, g = rnd(11), P = Array.from({ length: 40 }, () => [500000 + g() * 300, 2480000 + g() * 200]), C = [[500000, 2480000], [500300, 2480000], [500300, 2480200], [500000, 2480200]];
  const [ll, cc] = await page.evaluate(([P, C]) => [P, C].map(A => A.map(p => hrUtmBack(p[0], p[1], 45, false))), [P, C]);
  await start(page, 'points', 'x,y\n' + P.map(p => p.join()).join('\n'), { spPlot: 'poly', spPoly: C.map(c => c.join()).join('\n') }); await run(page, 'sp'); const a = await page.evaluate(() => [SP.res.T, SP.res.nn, SP.res.area]);
  await start(page, 'points', 'Latitude,Longitude\n' + ll.map(p => p.join()).join('\n')); await expect(page.locator('#spKind')).toHaveValue('ll'); await expect(page.locator('#spPlot')).toHaveValue('poly'); await page.locator('#spPoly').fill(cc.map(p => p.join()).join('\n')); await run(page, 'sp'); const b = await page.evaluate(() => [SP.res.T, SP.res.nn, SP.res.area]); a.forEach((v, i) => expect(Math.abs(b[i] / v - 1)).toBeLessThan(1e-4)); await expect(page.locator('#spOut')).toContainText('UTM zone 45N');
  await start(page, 'moran', 'Site,lat,lon,Moss cover\n' + ll.map((p, i) => `P${i},${p.join()},${(P[i][0] - 500000).toFixed(1)}`).join('\n')); expect(await page.evaluate(() => ['saV', 'saKind', 'saX', 'saY'].map(k => document.getElementById(k).selectedOptions[0].text))).toEqual(['Moss cover', 'latitude and longitude (degrees)', 'lon', 'lat']); await run(page, 'sa'); await expect(page.locator('#saOut .tlfound')).toContainText('Moss cover: places close together have similar values');
  await page.waitForFunction(() => state.analyses.at(-1).kind === 'moran'); expect(await page.evaluate(() => state.analyses.at(-1).methods)).not.toContain('home-range');
  expect(await page.evaluate(() => [FC_VIDEOS.length >= 19, FC_VIDEOS[16].where, FC_VIDEOS[17].where])).toEqual([true, 'Biology Toolkit → Point pattern', 'Biology Toolkit → Spatial autocorrelation']);
});

test('warnings and refusals in plain words; names from the data are only text', async ({ app }) => {
  const { page } = app, o = page.locator('#spOut'), q = page.locator('#saOut'), box = { spPlot: 'rect', spX0: '0', spX1: '10', spY0: '0', spY1: '10' };
  await start(page, 'points', 'x,y\n1,1\n1,1\n4,5\n4,5\n8,8\n2,7\n6,3\n9,1', box); await run(page, 'sp'); await expect(o.locator('[data-plaus="pp-same-place"]')).toContainText('2 points have the same position');
  await start(page, 'points', 'x,y\n101,1\n102,1\n104,5\n104,6\n108,8', box); await run(page, 'sp'); await expect(o).toContainText('Fewer than 5 points lie inside the plot'); await page.locator('[data-bio="spR"]').fill('9'); await start(page, 'points', 'x,y\n1,1\n2,1\n4,5\n4,6\n8,8', { ...box, spR: '9' }); await run(page, 'sp'); await expect(o).toContainText('at most half of the shorter side');
  await start(page, 'points', 'lat,lon\n22.41,87.12\n22.42,87.13\n22.43,87.11\n22.41,87.14\n22.44,87.12'); await page.locator('#spKind').selectOption('m'); await run(page, 'sp'); await expect(o).toContainText('look like latitudes and longitudes');
  await start(page, 'moran', 'x,y,v\n' + Array.from({ length: 10 }, (_, i) => `${i},${i * 2 % 5},3`).join('\n')); await run(page, 'sa'); await expect(q).toContainText('All values are the same');
  const x = '<img src=x onerror=alert(1)>', g = rnd(5); await start(page, 'moran', `x,y,${x}\n` + Array.from({ length: 12 }, () => [g() * 9, g() * 9, g()].join()).join('\n')); await run(page, 'sa'); await expect(q.locator('[data-plaus="sa-few-places"]')).toHaveCount(1); expect(await page.locator('#bioBody img').count()).toBe(0);
  await start(page, 'points', `kind,x,y\n` + Array.from({ length: 12 }, () => [x, g() * 9, g() * 9].join()).join('\n'), { ...box, spG: '0' }); await run(page, 'sp'); await expect(o.locator('.tlfound')).toContainText('points'); expect(await page.locator('#bioBody img').count()).toBe(0);
});

test('every page opens a current video, never one that was replaced', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(() => {
    const out = [], see = k => { const v = fcVidFor(); if (v) out.push([k, v.n, !!v.old]); };
    for (const p of Object.keys(pages)) { go(p); see(p); }
    for (const t of BIO_TABS) { go('biology'); bioSetTab(t[0]); see(t[0]); } return out;
  });
  expect(r.filter(x => x[2])).toEqual([]);
  const n = Object.fromEntries(r); expect([n.stats, n.testguide, n.settings, n.diversity, n.compare, n.inext]).toEqual([22, 22, 20, 23, 23, 23]);
});
