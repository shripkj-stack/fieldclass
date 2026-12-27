// v1.92: Cox regression in the Biology Toolkit.
import { test, expect, AXE_PATH } from './_app.mjs';
import fs from 'node:fs';
const start = async (page, text, set = {}) => { await page.evaluate(({ text, set }) => { CX_KEYS.forEach(k => delete bioInputs[k]); CX.res = null; go('biology'); Object.assign(bioInputs, { cxText: text, ...set }); bioSetTab('cox'); }, { text, set }); };
const run = async page => { await page.locator('[data-onclick="cxRun()"]').click(); await page.waitForFunction(() => !FC_BUSY_ON.size && (CX.res || CX.err || document.querySelector('#cxOut .notice')), null, { timeout: 30000 }); };
const fit = page => page.evaluate(() => { const f = CX.res.fit; return { hr: f.coef.map(c => +c.hr.toFixed(4)), lab: f.coef.map(c => c.level), p: f.lr.p, n: f.n, ev: f.events, zph: f.zph.global.p, lo: f.coef[0].lo, ids: f.ids }; });

test('the example: result in words, numbers, chart, methods text, R script, CSV', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.cox()); const o = page.locator('#cxOut'); await expect(o).toContainText('Hazard ratios');
  await expect(o.locator('.tlfound')).toContainText('sooner for Grassland than for Forest (Habitat: hazard ratio 2.81, 95% interval 1.45 to 5.46)'); await expect(o.locator('.tlfound')).toContainText('later with a higher Birth mass (kg)');
  expect(await fit(page)).toMatchObject({ hr: [0.294, 2.8138, 0.9162], n: 60, ev: 40 });
  await expect(o.locator('svg[aria-label^="Hazard"]')).toHaveCount(1); await expect(o.locator('svg[aria-label^="Expected"]')).toHaveCount(1);
  const r = await page.evaluate(() => ({ m: RXM.cox().t, s: rxScript(RX_LAST.cox), c: bioLast.cox.rows.length, h: state.analyses.at(-1) }));
  expect(r.m).toContain('60 individuals with 40 events'); expect(r.s).toContain('coxph(Surv(time, status) ~ x1 + x2 + x3'); expect(r.c).toBeGreaterThan(20); expect(r.h.methods).toContain('cox-regression');
  await page.evaluate(fs.readFileSync(AXE_PATH, 'utf8') + ';0');
  for (const theme of ['light', 'dark']) { await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme); expect(await page.evaluate(async () => (await axe.run('#bioBody', { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(v => v.id + ': ' + v.nodes[0].html.slice(0, 160))), theme).toEqual([]); }
  await page.locator('.fcreset').first().click(); await expect(page.locator('#bta_cxText')).toHaveValue(''); await expect(o).toHaveText('');
});

test('choices: reference group, numbers as groups, a factor added and removed, curves of a number', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.cox()); await page.waitForFunction(() => CX.res); await page.locator('#cxR2').selectOption('Grassland'); await run(page); let f = await fit(page); expect(f.lab[1]).toBe('Forest'); expect(f.hr[1]).toBeCloseTo(1 / 2.8138, 3);
  await page.locator('#cxV3').selectOption({ label: 'Not used' }); await expect(page.locator('#cxV4')).toHaveCount(0); await page.locator('#cxCols details > summary').click(); await page.locator('#cxCur').selectOption({ label: 'Birth mass (kg)' }); await run(page); f = await fit(page); expect(f.hr.length).toBe(2);
  await expect(page.locator('#cxOut')).toContainText('Expected curves for Birth mass (kg)');
  await page.locator('#cxV1').selectOption({ label: 'Days' }); await run(page); await expect(page.locator('#cxOut')).toContainText('Each column can be used only once');
});

test('strata, several rows of one individual, missing cells, and a changing hazard', async ({ app }) => {
  const { page } = app;
  // hazards that cross: the shade group dies early, the sun group late (invented)
  const L = ['Plant,Weeks,Dead,Light,Water']; for (let i = 0; i < 48; i++) { const s = i % 2; L.push([`P${i >> 1}`, s ? 14 + (i * 7) % 11 : i < 34 ? 1 + (i * 5) % 9 : 30, s || i < 34 ? 'yes' : 'no', s ? 'Sun' : 'Shade', 10 + (i * 13) % 17].join()); } L.push('P99,,yes,Sun,12', 'P98,4,yes,,12');
  await start(page, L.join('\n'), { cxCt: '1', cxCs: '2', cxEv: 'yes', cxV1: '3', cxV2: '4' }); await run(page); const o = page.locator('#cxOut');
  await expect(o).toContainText('2 rows without all values were left out (row 49, 50)'); await expect(o.locator('[data-plaus="cox-hazards-change"]')).toContainText('Light');
  await page.locator('#cxV1').selectOption({ label: 'Water' }); await page.locator('#cxV2').selectOption({ label: 'Not used' }); await page.locator('#cxCols details > summary').click(); await page.locator('#cxStr').selectOption({ label: 'Light' }); await run(page); await expect(o).toContainText('Separate baseline for each group of Light (2)'); await expect(o.locator('[data-plaus="cox-hazards-change"]')).toHaveCount(0);
  await page.locator('#cxId').selectOption({ label: 'Plant' }); await run(page); expect((await fit(page)).ids).toBe(24); await expect(o).toContainText('Robust standard errors, summed over 24 individuals'); await expect(o).toContainText('Wald tests with the robust standard errors');
  expect(await page.evaluate(() => rxScript(RX_LAST.cox))).toContain('+ strata(stratum) + cluster(id)');
});

test('refusals and warnings in plain words; names from the data are only text', async ({ app }) => {
  const { page } = app, o = page.locator('#cxOut');
  await start(page, 'T,E,G\n1,1,a\n2,1,a\n3,1,a\n4,1,a\n5,0,b\n6,0,b\n7,0,b', { cxCt: '0', cxCs: '1', cxEv: '1', cxV1: '2' }); await run(page); await expect(o).toContainText('No event happened in the group “b” of “G”');
  await start(page, 'T,E,X\n1,1,1\n2,1,2\n3,1,3\n4,1,4\n5,1,5\n6,1,6', { cxCt: '0', cxCs: '1', cxEv: '1', cxV1: '2' }); await run(page); await expect(o).toContainText('grows without limit');
  await start(page, 'T,E,X\n1,1,5\n6,1,2\n3,0,3\n9,1,4\n5,1,1\n8,1,6\n2,1,3', { cxCt: '0', cxCs: '1', cxEv: '1', cxV1: '2' }); await run(page); await expect(o.locator('[data-plaus="cox-few-events"]')).toContainText('Only 6 events for 1 effect');
  const x = '<img src=x onerror=alert(1)>'; await start(page, `T,E,${x}\n` + [3, 5, 2, 8, 6, 9, 4, 7, 1, 10].map((t, i) => `${t},1,${i % 2 ? x : 'b'}`).join('\n'), { cxCt: '0', cxCs: '1', cxEv: '1', cxV1: '2' }); await run(page); await expect(o).toContainText('Hazard ratios'); expect(await page.locator('#bioBody img').count()).toBe(0);
});
