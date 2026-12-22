// v1.71: distance sampling, the field recorder of behaviour, and the analysis of behaviour records.
import { test, expect } from './_app.mjs';
const open = (page, k) => page.evaluate(k => { go('biology'); bioSetTab(k); }, k);

test('distance sampling: lines and points, a transect without sightings, and the total number', async ({ app }) => {
  const { page } = app; await open(page, 'distance');
  await page.getByRole('button', { name: 'Use example data' }).click(); const out = page.locator('#dsOut');
  await expect(out.locator('.slmain')).toHaveText('About 92.5 deer were present in each square kilometre (95% interval 65.9 to 130).'); await expect(out.locator('.slmore').first()).toContainText('about 1,294 (923 to 1,815)');
  await expect(out).toContainText('Half-normal (used)'); await expect(out).toContainText('at its limit'); await expect(out.locator('svg')).toHaveCount(1);
  for (const n of ['Add to manuscript', 'Methods text', 'R script']) await expect(out.getByRole('button', { name: n })).toBeVisible();
  // one more transect of the same length without a sighting lowers the density; it is not ignored
  await page.evaluate(() => { const t = document.getElementById('bta_dsText'); t.value += '\nT99\t28.5\t\t'; t.dispatchEvent(new Event('input')); }); await page.getByRole('button', { name: 'Estimate density' }).click();
  await expect(out).toContainText('13 transects, 57 km'); await expect(out.locator('.slmain')).toContainText('About 46.2 deer');
  await page.selectOption('#dsExSel', 'point'); await page.getByRole('button', { name: 'Use example data' }).click();
  await expect(out.locator('.slmain')).toHaveText('About 1.82 birds were present in each hectare (95% interval 1.31 to 2.54).'); await expect(page.locator('#dsCols')).toContainText('Number of visits');
});

test('distance sampling says what is missing, warns when data are few and shows typed names as text', async ({ app }) => {
  const { page } = app; await open(page, 'distance'); await page.getByRole('button', { name: 'Estimate density' }).click(); await expect(page.locator('#dsOut')).toContainText('Paste the sightings');
  await page.fill('#bta_dsText', 'Line,Km,Distance\nA,1,5\nA,1,8\nA,1,12\nA,1,x\nB,2,3\nB,2,14\nB,2,22\nC,1,\nB,2,9'); await page.fill('[data-bio=dsWhat]', '<img src=x onerror=alert(1)>'); await page.fill('[data-bio=dsW]', '30');
  await page.getByRole('button', { name: 'Estimate density' }).click(); const o = page.locator('#dsOut');
  await expect(o).toContainText('1 row without a transect'); await expect(o).toContainText('Only 7 sightings'); await expect(o).toContainText('Only 3 transects'); await expect(o.locator('img')).toHaveCount(0);
});

test('the field recorder keeps an observation when the page is closed, and its records reach the analysis', async ({ app }) => {
  const { page } = app; await open(page, 'behaviour');
  await page.getByRole('button', { name: 'Start observation' }).click(); await page.getByRole('button', { name: 'OK' }).click(); // no animal named
  await page.fill('#brSub', 'K<b>1'); await page.fill('#brGrp', 'Herd A'); await page.fill('#brStates', 'Graze, Rest, Walk, Out of sight'); await page.fill('#brEvents', 'Call');
  await page.getByRole('button', { name: 'Start observation' }).click(); const L = page.locator('#brLive'); await expect(L.locator('.brhead b')).toHaveText('K<b>1');
  await page.keyboard.press('1'); await expect(L.locator('.brbtn.on')).toContainText('Graze'); await L.getByRole('button', { name: /^Call/ }).click(); await L.getByRole('button', { name: /^Call/ }).click(); await expect(L.locator('.ev .brn')).toHaveText('2');
  await L.getByRole('button', { name: 'Undo last tap' }).click(); await expect(L.locator('.ev .brn')).toHaveText('1');
  await page.waitForTimeout(1500); await page.reload(); await page.waitForFunction(() => typeof storageReady !== 'undefined' && storageReady); await page.waitForTimeout(500);
  await open(page, 'behaviour'); await expect(L.locator('.brnow')).toContainText('Now: Graze'); // the observation went on
  await L.getByRole('button', { name: 'Rest' }).click(); await page.waitForTimeout(300); await L.getByRole('button', { name: 'Out of sight' }).click(); await L.getByRole('button', { name: 'Walk' }).click(); await page.waitForTimeout(300);
  await L.getByRole('button', { name: 'End observation' }).click();
  const d = await page.evaluate(() => state.behaviourRec.done); expect(d.map(r => r[3])).toEqual(['Graze', 'Call', 'Rest', 'Out of sight', 'Walk']); expect(d[0][5]).toBe(d[2][4]); expect(d[0][5]).toBeGreaterThan(1.4); expect(d[1][5]).toBe('');
  await page.getByRole('button', { name: 'Add to the Data Laboratory' }).click(); await page.getByRole('button', { name: 'OK' }).click(); expect(await page.evaluate(() => { const x = state.datasets.at(-1); return [x.columns.length, x.rows.length]; })).toEqual([6, 5]);
  await page.getByRole('button', { name: 'Analyse these records' }).click(); const o = page.locator('#bhOut'); await expect(o.locator('.slmain').first()).toContainText('Most time went to Graze'); await expect(o).toContainText('one subject only'); await expect(o).toContainText('1 record of Out of sight left out');
  await page.getByRole('tab', { name: 'Record in the field' }).click(); await page.getByRole('button', { name: 'Delete records' }).click(); await page.locator('#appMsg').getByRole('button', { name: 'Delete records' }).click(); await expect(page.getByText('No records yet')).toBeVisible();
});

test('behaviour: the animal is the unit, groups are compared, and scans need no times', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.behaviour()); const o = page.locator('#bhOut');
  await expect(o.locator('.slmain').first()).toHaveText('Most time went to Resting (33%, mean of 12 subjects), then Feeding (32%).'); await expect(o.locator('.slmore').first()).toContainText('Vigilant differed between the groups: Town 19%, Forest 2%');
  await expect(o).toContainText('χ² = 31.08, df = 11'); await expect(o.locator('svg')).toHaveCount(3);
  // ten times as many rows for one animal do not change the number of subjects
  const n = await page.evaluate(() => { const T = xaTableParse(BH_EX), c = { obs: 0, sub: 1, g: 2, b: 3, s: 4, e: 5 }, R = bhRead(T.rows, c).R, more = Array.from({ length: 9 }, (_, k) => R.filter(r => r.sub === 'F1').map(r => ({ ...r, obs: 'x' + k }))).flat(), a = bhBudget(R), b = bhBudget([...R, ...more]); return [a.n, b.n, Math.max(...a.states.map((s, i) => Math.abs(s.m - b.states.find(z => z.b === s.b).m)))]; });
  expect(n[0]).toBe(12); expect(n[1]).toBe(12); expect(n[2]).toBeLessThan(1e-9);
  await page.fill('#bta_bhText', 'Animal,Activity\n' + ['c1', 'c2', 'c3', 'c4', 'c5'].map(a => `${a},Graze\n${a},Graze\n${a},Rest`).join('\n')); await page.getByRole('button', { name: 'Analyse behaviour' }).click();
  await expect(o.locator('.slmain').first()).toHaveText('Most scans went to Graze (67%, mean of 5 subjects), then Rest (33%).'); await expect(o).not.toContainText('What follows what');
  await page.fill('#bta_bhText', 'Subject,Behaviour,Start,End\na,Eat,0,20\na,Walk,10,30\nb,Eat,0,9'); await page.getByRole('button', { name: 'Analyse behaviour' }).click(); await expect(o).toContainText('only one at a time');
});

test('the new tools fit a phone, in light and dark', async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: 390, height: 844 });
  for (const t of ['light', 'dark']) { await page.evaluate(t => { fcThemeSet(t); UG_TRY.distance(); }, t); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390); await page.evaluate(() => UG_TRY.behaviour()); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390); }
  await page.evaluate(() => { UG_TRY.recorder(); tlShow(0); document.getElementById('brSub').value = 'M1'; FCX.brStart(); }); await expect(page.locator('.brform')).toBeHidden();
  expect(await page.locator('#brLive .brbtn').first().evaluate(b => b.getBoundingClientRect().height)).toBeGreaterThan(60);
});
