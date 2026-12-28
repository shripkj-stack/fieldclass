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
  await expect.poll(async () => (await names(A)).length).toBe(11);
  for (const p of [A, B]) await expect.poll(() => p.evaluate(() => (state.otherVersions || []).map(o => [o.list, o.label]))).toEqual([['datasets', 'A1']]);
  const v = await A.evaluate(() => [state.datasets.find(d => d.name === 'A1').rows[0].a, state.otherVersions[0].rec.rows[0].a]); expect(v.sort()).toEqual(['v0', 'v1']);
  // an analysis in each window: the tamper-evident log stays intact
  await Promise.all([A, B].map((p, i) => p.evaluate(k => { (state.analyses ||= []).push({ id: 'r' + k, title: 'run ' + k, app: APP_VERSION }); fcAnLogSync('run'); save(); }, i)));
  for (const p of [A, B]) await expect.poll(() => p.evaluate(() => { const c = fcAnLogCheck(); return [state.analyses.length, c.ok]; })).toEqual([2, true]);
  // no window goes on writing when nothing changes
  await A.waitForTimeout(400); const r = await A.evaluate(() => idbRev); await A.waitForTimeout(800); expect(await A.evaluate(() => idbRev)).toBe(r);
  await A.close(); await B.close(); const C = await ctx.newPage(); await open(C, url); expect(await names(C)).toHaveLength(11);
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

// ---------- v1.96.1 ----------
const pair = async (browser, seed) => { const ctx = await browser.newContext(), A = await ctx.newPage(), B = await ctx.newPage(), e = [watch(A), watch(B)]; await open(A); await A.evaluate(seed); await A.evaluate(() => storageFlush()); await open(B); return { ctx, A, B, e }; };
const Q = () => { state.questions.push({ id: 'q1', question: 'What is a niche?', subject: 'Ecology', topic: 'T', marks: 2, difficulty: 'Easy', type: 'Short answer', options: [], answer: 'old' }); save(); };

test('a form that was open keeps what the other window changed, and asks about the same field', async ({ browser }) => {
  const { ctx, A, B, e } = await pair(browser, Q);
  await A.evaluate(() => { go('teaching'); teachEditQuestion('q1'); });
  await B.evaluate(() => { state.questions[0].answer = 'new answer from B'; save(); });
  await expect.poll(() => A.evaluate(() => state.questions[0].answer)).toBe('new answer from B');
  await A.fill('#tf_marks', '5'); await A.locator('#tModalForm button[type=submit]').click();
  await expect(A.locator('#tModal')).toHaveCount(0);
  for (const p of [A, B]) await expect.poll(() => p.evaluate(() => [state.questions[0].marks, state.questions[0].answer, (state.otherVersions || []).length])).toEqual([5, 'new answer from B', 0]);
  // the same field in both
  await A.evaluate(() => teachEditQuestion('q1')); await B.evaluate(() => { go('teaching'); state.questions[0].marks = 3; save(); });
  await expect.poll(() => A.evaluate(() => state.questions[0].marks)).toBe(3);
  await A.fill('#tf_marks', '8'); await A.locator('#tModalForm button[type=submit]').click();
  await expect(A.locator('#tModalErr')).toContainText('Marks: “3”'); await A.locator('#tModalForm button[type=submit]').click();
  await expect.poll(() => B.evaluate(() => [state.questions[0].marks, (state.otherVersions || []).map(o => o.rec.marks)])).toEqual([8, [3]]);
  expect(await A.evaluate(() => state.questions.length)).toBe(1);
  // a new form shows the values of now: no question, no further version
  await A.evaluate(() => teachEditQuestion('q1')); await A.fill('#tf_marks', '9'); await A.locator('#tModalForm button[type=submit]').click(); await expect(A.locator('#tModal')).toHaveCount(0);
  expect(await A.evaluate(() => [state.questions[0].marks, state.otherVersions.length])).toEqual([9, 1]);
  expect(e.flat()).toEqual([]); await ctx.close();
});

test('a record deleted in the other window while its form was open is kept when you save it', async ({ browser }) => {
  const { ctx, A, B } = await pair(browser, Q);
  await A.evaluate(() => { go('teaching'); teachEditQuestion('q1'); }); await B.evaluate(() => { state.questions = []; save(); });
  await expect.poll(() => A.evaluate(() => state.questions.length)).toBe(0);
  await A.fill('#tf_answer', 'my long answer'); await A.locator('#tModalForm button[type=submit]').click();
  await expect.poll(() => B.evaluate(() => state.questions.map(q => q.answer))).toEqual(['my long answer']); await ctx.close();
});

test('an editor that writes its old text back does not lose the other text', async ({ browser }) => {
  const { ctx, A, B } = await pair(browser, () => { state.studyMaterials.push({ id: 'm1', title: 'Notes', md: '# Notes' }); save(); });
  await A.evaluate(() => { go('teaching'); }); await B.evaluate(() => { state.studyMaterials[0].md = '# Notes\nfrom B'; save(); });
  await expect.poll(() => A.evaluate(() => state.studyMaterials[0].md)).toContain('from B');
  await A.evaluate(() => { state.studyMaterials[0].md = '# Notes\nfrom A'; save(); state.studyMaterials[0].md += ' more'; save(); });
  await expect.poll(() => B.evaluate(() => [state.studyMaterials[0].md, (state.otherVersions || []).map(o => o.rec.md)])).toEqual(['# Notes\nfrom A more', ['# Notes\nfrom B']]); await ctx.close();
});

const T = () => { state.datasets.push({ id: 7, name: 'Leaves', columns: ['plant', 'cm'], rows: [['a', '1'], ['b', '2'], ['c', '3'], ['d', '4']] }); ensureSchema(state.datasets[0]); save(); go('data'); openDataset(7); save(); };
test('a cell of a table goes to its own row when the other window deleted a row above', async ({ browser }) => {
  const { ctx, A, B, e } = await pair(browser, T); const rows = p => p.evaluate(() => state.datasets[0].rows.map(r => r.join('')));
  await B.evaluate(() => { go('data'); openDataset(7); });
  const del = () => B.evaluate(() => { state.datasets[0].rows.splice(0, 1); save(); });
  // not typing: the table is drawn again
  await del(); await expect(A.locator('#tablewrap tbody tr')).toHaveCount(3);
  // typing in the row of c: the entry goes to c
  const cell = A.locator('td[data-ri="1"][data-ci="1"]'); await cell.click(); await A.keyboard.press('End'); await A.keyboard.type('3'); await del();
  await expect.poll(() => rows(A)).toEqual(['c3', 'd4']); await expect(A.locator('#tablewrap tbody tr')).toHaveCount(3);
  await A.keyboard.press('Tab'); await expect.poll(() => rows(B)).toEqual(['c33', 'd4']); await expect(A.locator('#tablewrap tbody tr')).toHaveCount(2);
  // typing in a row that is gone: nothing is written, and the entry is shown
  await A.locator('td[data-ri="0"][data-ci="1"]').click(); await A.keyboard.type('9'); await del(); await expect.poll(() => rows(A)).toEqual(['d4']);
  await A.evaluate(() => document.activeElement.blur()); await expect(A.locator('#appMsg')).toContainText('Your entry was not saved'); await A.locator('#appMsg button').click();
  expect(await rows(A)).toEqual(['d4']); expect(await A.evaluate(() => (state.otherVersions || []).length)).toBe(0);
  expect(e.flat()).toEqual([]); await ctx.close();
});

test('compare the versions: keep, use the other, keep both, undo; three windows', async ({ browser }) => {
  const { ctx, A, B, e } = await pair(browser, Q); const C = await ctx.newPage(); await open(C);
  const set = (p, v) => p.evaluate(v => { state.questions[0].answer = v; save(); }, v);
  await Promise.all([set(A, 'A'), set(B, 'B'), set(C, 'C')]);
  const all = p => p.evaluate(() => [state.questions[0].answer, ...(state.otherVersions || []).map(o => o.rec.answer)].sort().join(''));
  for (const p of [A, B, C]) await expect.poll(() => all(p)).toBe('ABC');
  await A.bringToFront(); await A.evaluate(() => go('home')); await A.getByRole('button', { name: 'Compare the versions' }).first().click();
  await expect(A.locator('#tModal .fcov')).toHaveCount(2); await expect(A.locator('#tModal .fcov').first()).toContainText('Answer');
  const now = () => A.evaluate(() => state.questions.map(q => q.answer)), was = (await now())[0], other = await A.evaluate(() => state.otherVersions[0].rec.answer);
  await A.locator('[data-fcx=ovUse]').first().click(); expect(await now()).toEqual([other]);
  await A.locator('[data-fcx=ovUndo]').click(); expect(await now()).toEqual([was]); await expect(A.locator('#tModal .fcov')).toHaveCount(2);
  await A.locator('[data-fcx=ovBoth]').first().click(); expect(await now()).toHaveLength(2); expect(await A.evaluate(() => state.questions[1].question)).toContain('(from the other window)');
  await A.locator('[data-fcx=ovKeep]').first().click(); await expect(A.locator('#tModal')).toHaveCount(0);
  for (const p of [B, C]) await expect.poll(() => p.evaluate(() => [state.questions.length, state.otherVersions.length])).toEqual([2, 0]);
  await A.evaluate(() => go('home')); await expect(A.locator('.fcovcard')).toHaveCount(0);
  expect(e.flat()).toEqual([]); await ctx.close();
});
