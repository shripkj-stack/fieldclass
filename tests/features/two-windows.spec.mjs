// v1.77: FieldClass open in two windows never loses work; long data files; the logo and name; the audit faults.
import fs from 'node:fs';
import { test, expect, watch, open, FILE_URL, HTTP_URL } from './_app.mjs';

const add = (p, name) => p.evaluate(n => { state.datasets.push({ id: Date.now() + Math.random(), name: n, columns: ['a'], rows: [{ a: 1 }] }); save(); }, name);
const names = p => p.evaluate(() => state.datasets.map(d => d.name).sort());

for (const [label, url] of [['file', FILE_URL], ['web address', HTTP_URL]]) test(`two windows keep the work of both (${label})`, async ({ browser }) => {
  const ctx = await browser.newContext(), A = await ctx.newPage(), B = await ctx.newPage(), e = [watch(A), watch(B)];
  await open(A, url); await open(B, url);
  await add(B, 'B0'); await add(A, 'A0');
  for (let i = 1; i < 6; i++) await Promise.all([add(A, 'A' + i), add(B, 'B' + i)]);
  const all = ['A0', 'A1', 'A2', 'A3', 'A4', 'A5', 'B0', 'B1', 'B2', 'B3', 'B4', 'B5'];
  await expect.poll(() => names(A)).toEqual(all); await expect.poll(() => names(B)).toEqual(all);
  // a deletion counts in both; a dataset changed in both is kept twice
  await A.evaluate(() => { state.datasets = state.datasets.filter(d => d.name !== 'B2'); save(); });
  await expect.poll(() => names(B)).not.toContain('B2');
  await Promise.all([A, B].map((p, i) => p.evaluate(v => { state.datasets.find(d => d.name === 'A1').rows = [{ a: v }]; save(); }, 'v' + i)));
  await expect.poll(async () => (await names(A)).length).toBe(12); await expect.poll(async () => (await names(B)).length).toBe(12);
  expect((await names(A)).filter(n => n.startsWith('A1'))).toEqual(['A1', 'A1 (from the other window)']);
  // an analysis in each window: the tamper-evident log stays intact
  await Promise.all([A, B].map((p, i) => p.evaluate(k => { (state.analyses ||= []).push({ id: 'r' + k, title: 'run ' + k, app: APP_VERSION }); fcAnLogSync('run'); save(); }, i)));
  for (const p of [A, B]) await expect.poll(() => p.evaluate(() => { const c = fcAnLogCheck(); return [state.analyses.length, c.ok]; })).toEqual([2, true]);
  // no window goes on writing when nothing changes
  await A.waitForTimeout(400); const r = await A.evaluate(() => idbRev); await A.waitForTimeout(800); expect(await A.evaluate(() => idbRev)).toBe(r);
  await A.close(); await B.close(); const C = await ctx.newPage(); await open(C, url); expect(await names(C)).toHaveLength(12);
  expect(e.flat()).toEqual([]); await ctx.close();
});

test('the message about the other window, and an open form keeps its record', async ({ browser }) => {
  const ctx = await browser.newContext(), A = await ctx.newPage(), B = await ctx.newPage();
  await open(A); await add(A, 'one'); await open(B);
  await A.evaluate(() => { window.held = state.datasets[0]; }); await B.evaluate(() => { state.datasets[0].note = 'from B'; save(); }); await add(B, 'two');
  await expect.poll(() => A.evaluate(() => held.note + held.name + (held === state.datasets.find(d => d.name === 'one')))).toBe('from Bonetrue');
  await A.bringToFront(); await A.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(A.locator('.fctoast', { hasText: 'open in another window' })).toBeVisible();
  await ctx.close();
});

test('erasing the workspace in one window empties the other', async ({ browser }) => {
  const ctx = await browser.newContext(), A = await ctx.newPage(), B = await ctx.newPage();
  await open(A); await add(A, 'one'); await open(B);
  await A.evaluate(() => { state = {}; normalizeState(false); save(); });
  await expect.poll(() => names(B)).toEqual([]);
  await add(B, 'after'); await expect.poll(() => names(A)).toEqual(['after']); await ctx.close();
});

test('a data file of 200,000 rows is read', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { const L = ['id,x']; for (let i = 0; i < 200000; i++) L.push(i + ',' + (i % 97)); importCSV({ target: { files: [new File([L.join('\n')], 'big.csv')], value: '' } }); });
  await expect.poll(() => page.evaluate(() => (state.datasets.at(-1) || { rows: [] }).rows.length), { timeout: 60000 }).toBe(200000);
  expect(await page.evaluate(() => { const a = Array.from({ length: 300000 }, (_, i) => i); return [fcMax(a), fcMin(a), fcPush([], a), fcMax([]), fcMin([]), fcMax([1, NaN]), fcMax(['3', 2]), fcMax([null, -1])]; })).toEqual([299999, 0, 300000, -Infinity, Infinity, NaN, 3, 0]);
});

test('repeated counts: visit conditions of other sites give a plain message', async ({ app }) => {
  const { page } = app;
  await page.evaluate(async () => { go('biology'); bioTab = 'counts'; biology(); await nmUseExample(); bta_nmDet.value = 'Site,V1,V2\nA,2,2\nB,2,2'; await nmRun(); });
  await expect(page.locator('#nmOut')).toContainText('Check that its table has the same site names');
  await page.evaluate(() => { bioInputs.nmP = ''; bioInputs.nmLam = ''; biology(); return nmRun(); });
  await expect(page.locator('#nmOut')).toContainText('About 4 turtles');
});

test('one species, the note of Many sites, the name and the logo', async ({ app }) => {
  const { page } = app;
  expect(await page.title()).toBe('FieldClass: Biology Research & Teaching');
  await expect(page.locator('.brandicon svg')).toBeVisible();
  expect(await page.evaluate(() => fnDiversity({ S: 1, N: 5, ints: true, H: 0, gini: 0, J: 0 }, { name: 'x', count: 5 }).h)).toContain('1 species was found among 5 individuals');
  await page.evaluate(() => { go('biology'); bioTab = 'multisite'; biology(); msComm.value = 'Site,a,b\nA,1,2\nB,3,4'; msComm.dispatchEvent(new Event('input', { bubbles: true })); });
  await expect(page.locator('#pbn_msComm')).toHaveText('Read: 2 rows and 3 columns, and the headings.');
  // the icon: blue above, green below, transparent corner when it is not maskable
  expect(await page.evaluate(() => [16, 256].map(S => { const x = brtdIconCanvas(S).getContext('2d'), p = (a, b) => [...x.getImageData(Math.floor(a * S), Math.floor(b * S), 1, 1).data]; return [p(.5, .02), p(.5, .97), p(0, 0)[3] < 9]; }))).toEqual(Array(2).fill([[31, 86, 196, 255], [14, 107, 79, 255], true]));
  // the C is green, the stem of the F white, the leaf yellow, at small and large sizes
  expect(await page.evaluate(() => [32, 256].map(S => { const x = brtdIconCanvas(S).getContext('2d'), p = (a, b) => [...x.getImageData(Math.floor(a / 512 * S), Math.floor(b / 512 * S), 1, 1).data].slice(0, 3).join(); return [p(S < 36 ? 72 : 88, 256), p(208, 290), p(290, 262)]; }))).toEqual(Array(2).fill(['127,232,168', '255,255,255', '255,203,69']));
  // the copy in the documents is the same drawing
  expect((await page.evaluate(() => fcLogoSVG(512, ''))).replace(' aria-hidden="true" focusable="false"', '')).toBe(fs.readFileSync(new URL('../../docs/logo.svg', import.meta.url), 'utf8').trim().replace(' role="img" aria-label="FieldClass logo"', ''));
});
