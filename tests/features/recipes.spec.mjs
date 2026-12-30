// Recipes (v1.91): the same analyses on new data, and two runs side by side.
import { test, expect, answer, AXE_PATH } from './_app.mjs';
import fs from 'node:fs';

/* invented field data: seedlings of a tree in two kinds of soil and three light levels */
const ds = (id, name, shift = 0, cols = ['Plot', 'Soil', 'Light', 'Height', 'Leaves', 'Before', 'Alive', 'Later']) => {
  const rows = []; let s = 7 + shift; const u = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 48; i++) { const so = i % 2 ? 'Clay' : 'Sand', l = ['Low', 'Mid', 'High'][i % 3], h = 10 + (i % 2) * 2 + (i % 3) * 1.5 + 4 * u() + shift;
    rows.push(['P' + (1 + i % 8), so, l, i === 5 ? '' : h.toFixed(1), String(Math.floor(4 + 9 * u() + (i % 3))), (h - 2 + 2 * u()).toFixed(1), u() > .4 ? 'yes' : 'no', u() > .5 ? 'yes' : 'no']); }
  return { id, name, description: '', columns: cols, rows, schema: {} };
};
const add = (page, ...L) => page.evaluate(L => { for (const d of L) { ensureSchema(d); state.datasets.push(d); } save(); }, L);
const last = (page, kind) => page.evaluate(k => { const r = state.analyses.filter(a => a.kind === k).at(-1); return r && { id: r.id, setup: r.setup, how: r.data && r.data.how, checks: fcRcChecks(r.spec) }; }, kind);
const make = (page, ids, name) => page.evaluate(({ ids, name }) => { go('history'); RC.make = false; FCX.rcNew(); document.getElementById('rcName').value = name; document.querySelectorAll('[data-rcpick]').forEach(e => { e.checked = ids.includes(e.dataset.rcpick); }); FCX.rcMake(); return state.recipes.at(-1).id; }, { ids, name });
const run = async (page, id, dsId) => { await page.evaluate(({ id, dsId }) => { if (current !== 'history') go('history'); RC.run = null; FCX.rcOpenRun(id); const e = document.getElementById('rcDs'); e.value = String(dsId); FCX.rcDs('', e); }, { id, dsId }); await page.locator('[data-fcx=rcGo]').click(); await page.waitForFunction(() => !RC_PLAY && !document.getElementById('rcPlay'), null, { timeout: 90000 }); return page.evaluate(id => fcRcById(id).runs.at(-1), id); };

const TESTS = [
  ['two', 'ttest', 'runTtest()', { v: 'Height', g: 'Soil' }], ['two', 'mw', 'runMannWhitney()', { v: 'Leaves', g: 'Soil' }], ['paired', 'paired', 'runPaired()', { a: 'Before', b: 'Height' }], ['paired', 'signrank', 'runSignedRank()', { a: 'Before', b: 'Height' }],
  ['anova', 'anova', 'runAnova()', { v: 'Height', g: 'Light' }], ['anova', 'kruskal', 'runKruskal()', { v: 'Height', g: 'Light' }], ['corr', 'corr', 'runCorr()', { x: 'Height', y: 'Leaves' }], ['corr', 'linreg', 'runLinReg()', { x: 'Height', y: 'Leaves' }],
  ['chi', 'chi', 'runChi()', { r: 'Soil', c: 'Alive' }], ['chi', 'fisher', 'runFisher()', { r: 'Soil', c: 'Alive' }], ['gof', 'gof', 'runGof()', { g: 'Light', e: '1:1:1' }], ['mcnemar', 'mcnemar', 'runMcNemar()', { a: 'Alive', b: 'Later' }], ['desc', 'desc', 'calcStats()', { v: 'Height' }], ['friedman', 'friedman', 'runFriedman()', {}],
  ['two', 'bayest', 'runBayesT()', { v: 'Height', g: 'Soil' }], ['paired', 'bayespaired', 'runBayesPaired()', { a: 'Before', b: 'Height' }], ['corr', 'bayescorr', 'runBayesCorr()', { x: 'Height', y: 'Leaves' }], ['prop', 'bayesprop', 'runBayesProp()', { g: 'Alive', a: 'yes', h: 'Soil' }]];
/* by hand: open the test, load the dataset with the box, press the button */
async function byHand(page, [key, , btn, roles], id) {
  await page.evaluate(k => { go('stats'); slOpen(k); }, key);
  await page.locator(`[data-slds=${key}] > summary`).click();
  await page.locator('#slds_' + key).selectOption(String(id));
  for (const [r, c] of Object.entries(roles)) { const e = page.locator(`#sld_${key}_${r}`); if (await e.evaluate(x => x.tagName) === 'SELECT') await e.selectOption(c); else await e.fill(c); }
  if (key === 'friedman') for (const e of await page.locator('[data-sldm]').all()) await e.setChecked(['Height', 'Leaves', 'Before'].includes(await e.getAttribute('data-sldm')));
  await page.locator(`[data-sl=${key}] [data-fcx=slDsLoad]`).click();
  await page.locator(`[data-sl=${key}] [data-onclick="${btn}"]`).click();
}

test('every test of the Statistics Lab takes data from a dataset and can be repeated on another one', async ({ app }) => {
  test.setTimeout(240000);
  const { page } = app;
  await add(page, ds(11, 'March'), ds(12, 'April', 3));
  const ids = [], hand = [];
  for (const t of TESTS) { await byHand(page, t, 11); const r = await last(page, t[1]); expect(r, t[1]).toBeTruthy(); expect(r.how, t[1]).toBe('loaded'); expect(r.setup, t[1]).toBeTruthy(); expect(r.checks.length).toBeGreaterThan(0); ids.push(r.id); }
  const id = await make(page, ids, 'Monthly seedlings');
  // the same data: the same numbers
  const a = await run(page, id, 11);
  const ref = await page.evaluate(id => fcRcById(id).steps.map(s => s.ref), id);
  a.steps.forEach((s, i) => { expect(s.error, TESTS[i][1]).toBeUndefined(); expect(s.checks, TESTS[i][1]).toEqual(ref[i]); });
  await expect(page.locator('#rcRes')).toContainText('all numbers the same');
  // other data: the numbers that come out by hand
  const b = await run(page, id, 12);
  for (const t of TESTS) { await byHand(page, t, 12); hand.push((await last(page, t[1])).checks); }
  b.steps.forEach((s, i) => { expect(s.error, TESTS[i][1]).toBeUndefined(); expect(s.checks, TESTS[i][1]).toEqual(hand[i]); });
  expect(b.steps[0].checks).not.toEqual(ref[0]);
  expect(await page.evaluate(() => fcAnLogCheck().ok)).toBe(true);
});

test('the numbers from a dataset are those of the columns, also with missing cells, two columns and a filter', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(() => { const D = { columns: ['A', 'B', 'G', 'W'], rows: [['1', '4', 'x', 'dry'], ['2', '', 'y', 'dry'], ['3,5', '6', 'x', 'wet'], ['n/a', '7', 'y', 'wet'], ['5', '8', 'y', 'dry']] };
    return { long: slDsMake('two', D, { v: 'A', g: 'G', a: 'x', b: 'y' }), wide: slDsMake('two', D, { how: 'wide', v: 'A', g: 'B' }), corr: slDsMake('corr', D, { x: 'A', y: 'B' }), f: slDsMake('desc', D, { v: 'A' }, { col: 'W', val: 'dry' }), chi: slDsMake('chi', D, { r: 'G', c: 'W' }), cnt: slDsMake('gof', D, { g: 'G', n: 'B', e: '' }), bad: slDsMake('gof', D, { g: 'G', e: '1:2:1' }), none: slDsMake('desc', D, { v: 'Z' }) }; });
  expect([r.long.fields.tt1, r.long.fields.tt2, r.long.left]).toEqual(['1\n3.5', '2\n5', 1]);
  expect([r.wide.fields.tt1, r.wide.fields.tt2, r.wide.left]).toEqual(['1\n2\n3.5\n5', '4\n6\n7\n8', 2]);
  expect([r.corr.fields.corrx, r.corr.fields.corry, r.corr.left]).toEqual(['1\n3.5\n5', '4\n6\n8', 2]);
  expect(r.f.fields.statvals).toBe('1\n2\n5');
  expect(r.chi.fields.chiTable).toBe('1, 1; 2, 1');
  expect(r.cnt.fields.gofText).toBe('x, 10, 1\ny, 15, 1');
  expect(r.bad.error).toContain('2 numbers'); expect(r.none.error).toContain('Choose the column');
});

test('models, mixed models and group charts can be repeated, also with other column names and groups', async ({ app }) => {
  test.setTimeout(180000);
  const { page } = app;
  const other = ds(22, 'May', 2, ['pond', 'Ground', 'light', 'Height cm', 'Leaves', 'Before', 'Alive', 'Later']); other.rows.forEach(r => { r[1] = r[1] === 'Clay' ? 'Heavy clay' : 'Fine sand'; });
  await add(page, ds(21, 'April'), other);
  const glm = async (id, y, soil, light, fam) => { await page.evaluate(id => { GLM.text = ''; GLM.cfg = {}; GLM.res = null; go('models'); document.querySelector('details.bioload').open = true; document.getElementById('xads_glmText').value = String(id); }, id); await page.locator('button', { hasText: 'Load the dataset' }).click(); await page.locator('button', { hasText: 'Read columns' }).click();
    await page.locator('#glmY').selectOption(y); await page.locator('#glmFam').selectOption(fam); await page.locator(`table.glmroles select[data-col="${soil}"]`).selectOption('factor'); await page.locator(`table.glmroles select[data-col="${light}"]`).selectOption('factor'); const n = await page.evaluate(() => (state.analyses || []).filter(a => a.kind === 'glm').length); await page.locator('button', { hasText: 'Fit model' }).click(); await page.waitForFunction(n => (state.analyses || []).filter(a => a.kind === 'glm').length > n, n); return last(page, 'glm'); };
  const mixed = async (id, y, g, p) => { await page.evaluate(({ id, y, g, p }) => { state.mixedCfg = { ds: String(id), y, fam: 'gaussian', preds: [p], types: { [p]: 'fac' }, refs: { [p]: tById(state.datasets, id).rows[1][1] }, g1: g }; mmCfg(); MM.res = null; go('mixed'); }, { id, y, g, p }); const n = await page.evaluate(() => (state.analyses || []).filter(a => a.kind === 'mixed').length); await page.locator('button[data-onclick="mmRun()"]').click(); await page.waitForFunction(n => (state.analyses || []).filter(a => a.kind === 'mixed').length > n, n, { timeout: 60000 }); return last(page, 'mixed'); };
  const chart = async (id, g, v) => { await page.evaluate(({ id, g, v }) => { state.groupChart = { src: 'dataset', ds: String(id), gcol: g, vcol: v, text: 'typed by me: 1, 2, 3' }; gcCfg(); go('groupchart'); }, { id, g, v }); return last(page, 'gchart'); };
  const g = await glm(21, 'Height', 'Soil', 'Light', 'gaussian'), z = await glm(21, 'Leaves', 'Soil', 'Light', 'nbinom'), m = await mixed(21, 'Height', 'Plot', 'Soil'), c = await chart(21, 'Light', 'Height');
  for (const r of [g, z, m, c]) expect(r.setup).toBeTruthy();
  const id = await make(page, [g.id, z.id, m.id, c.id], 'Models'), a = await run(page, id, 21);
  a.steps.forEach((s, i) => { expect(s.error, 'step ' + i).toBeUndefined(); expect(s.checks).toEqual([g, z, m, c][i].checks); });
  // the settings of the page are as before
  expect(await page.evaluate(() => [state.groupChart.text, state.groupChart.ds])).toEqual(['typed by me: 1, 2, 3', '21']);
  // other names: Light fits light by itself, the rest is chosen
  await page.evaluate(id => { FCX.rcOpenRun(id); const e = document.getElementById('rcDs'); e.value = '22'; FCX.rcDs('', e); }, id);
  await expect(page.locator('#rcRun')).toContainText('Some names differ'); await expect(page.locator('[data-fcx=rcGo]')).toBeDisabled();
  await page.locator('[data-rcmap=Plot]').selectOption('pond'); await page.locator('[data-rcmap=Soil]').selectOption('Ground'); await page.locator('[data-rcmap=Height]').selectOption('Height cm');
  await expect(page.locator('#rcRun')).toContainText('“Clay” in Ground'); await page.locator('[data-rclev]').selectOption('Heavy clay');
  await page.locator('[data-fcx=rcGo]').click(); await page.waitForFunction(() => !RC_PLAY && fcRcAll()[0].runs.length === 2, null, { timeout: 90000 });
  const b = await page.evaluate(() => fcRcAll()[0].runs.at(-1));
  const hand = [await glm(22, 'Height cm', 'Ground', 'light', 'gaussian'), await glm(22, 'Leaves', 'Ground', 'light', 'nbinom'), await mixed(22, 'Height cm', 'pond', 'Ground'), await chart(22, 'light', 'Height cm')];
  b.steps.forEach((s, i) => { expect(s.error, 'step ' + i).toBeUndefined(); expect(s.checks.map(x => x[1])).toEqual(hand[i].checks.map(x => x[1])); });
});

test('the tools of the Biology Toolkit that read a dataset can be repeated', async ({ app }) => {
  test.setTimeout(300000);
  const { page } = app;
  const T = await page.evaluate(async () => { const W = ms => new Promise(r => setTimeout(r, ms)), out = [];
    for (const [tab, box] of [['distance', 'dsText'], ['feeding', 'frText'], ['network', 'niText'], ['waterquality', 'bwText'], ['behaviour', 'bhText'], ['doseresp', 'drText'], ['survival', 'svText'], ['cox', 'cxText'], ['home', 'hmText'], ['points', 'spText'], ['moran', 'saText'], ['circular', 'ciText'], ['enzyme', 'ezText'], ['growth', 'gwText']]) {
      go('biology'); bioSetTab(tab); await W(50); const ex = [...document.querySelectorAll('#bioBody button')].find(b => /UseExample|useExample/.test(b.dataset.onclick || '')); ex.click(); await W(150);
      const P = xaTableParse(fcAnField(box).value), id = 100 + out.length; const d = { id, name: 'Example ' + tab, description: '', columns: P.cols, rows: P.rows, schema: {} }; ensureSchema(d); state.datasets.push(d); out.push([tab, box, id, P.cols.length, P.rows.length]); }
    return out; });
  const bad = [];
  for (const [tab, box, id] of T) {
    await page.evaluate(({ tab }) => { go('biology'); bioSetTab(tab); }, { tab }); const n = await page.evaluate(() => (state.analyses || []).length);
    await page.evaluate(({ box, id }) => { const s = document.getElementById('xads_' + box); s.closest('details').open = true; s.value = String(id); }, { box, id }); await page.locator(`[data-onclick="xaDsLoad('${box}')"]`).click(); await page.waitForTimeout(150);
    await page.locator('#bioBody .slrun button.main:visible').first().click(); const got = await page.waitForFunction(n => (state.analyses || []).length > n && !document.querySelector('.fcbusy') && !FC_BUSY_ON.size, n, { timeout: 40000 }).then(() => 1, () => 0);
    if (!got) { bad.push(tab + ': no record; ' + await page.evaluate(() => (document.querySelector('#bioBody .slout') || {}).textContent?.slice(0, 200) + ' | ' + window.appMessages.at(-1))); continue; }
    const r = await page.evaluate(() => { const r = state.analyses.at(-1); return { id: r.id, setup: !!r.setup, checks: fcRcChecks(r.spec), how: r.data && r.data.how }; }); if (!r.setup) { bad.push(tab + ': no setup, ' + r.how); continue; }
    const rid = await make(page, [r.id], tab), a = await run(page, rid, id); if (a.steps[0].error) bad.push(tab + ': ' + a.steps[0].error); else if (JSON.stringify(a.steps[0].checks) !== JSON.stringify(r.checks)) bad.push(tab + ': other numbers'); }
  expect(bad).toEqual([]);
});

test('species lists and sites tables with a filter, and background work', async ({ app }) => {
  test.setTimeout(180000);
  const { page } = app;
  const mk = (id, name, k) => ({ id, name, description: '', columns: ['Site', 'Bird', 'Count', 'Season'], rows: Array.from({ length: 160 }, (_, i) => ['S' + (1 + i % 10), 'Species ' + String.fromCharCode(65 + (i * 7 + k) % 13), String(1 + (i * i + k) % 9), i % 2 ? 'Winter' : 'Summer']), schema: {} });
  await add(page, mk(31, 'Birds 2025', 0), mk(32, 'Birds 2026', 4));
  await page.evaluate(() => { go('biology'); bioSetTab('diversity'); const d = document.getElementById('bioDs'); d.closest('details').open = true; d.value = '31'; bioLoaderCols(); document.getElementById('bioSpCol').value = '1'; document.getElementById('bioCntCol').value = '2'; document.getElementById('bioFiltCol').value = '3'; document.getElementById('bioFiltVal').value = 'Winter'; });
  await page.locator(`[data-onclick="bioLoadInto('divText')"]`).click(); await page.waitForTimeout(100); await page.evaluate(() => appDialogClose());
  await page.locator('[data-onclick="bioRunDiversity()"]').click(); const d = await page.evaluate(() => { const r = state.analyses.at(-1); return { id: r.id, setup: r.setup, checks: fcRcChecks(r.spec), kind: r.kind }; });
  expect(d.setup.picks[0]).toMatchObject({ fn: 'bio', sp: 'Bird', cnt: 'Count', filt: 'Season', val: 'Winter' });
  await page.evaluate(() => { bioSetTab('multisite'); const s = document.getElementById('msDs'); s.closest('details') && (s.closest('details').open = true); s.value = '31'; msLoaderCols(); document.getElementById('msSiteCol').value = '0'; document.getElementById('msSpCol').value = '1'; document.getElementById('msCntCol').value = '2'; msLoadDataset(); });
  await page.locator('[data-onclick="msRun()"]').click(); await page.waitForFunction(() => !FC_BUSY_ON.size && MS.res && !MS.busy && state.analyses.at(-1).page === 'biology' && state.analyses.at(-1).kind !== state.analyses[0].kind, null, { timeout: 60000 }); await page.waitForTimeout(800);
  const m = await page.evaluate(() => state.analyses.filter(r => r.kind !== state.analyses[0].kind).map(r => ({ id: r.id, kind: r.kind, setup: !!r.setup, checks: fcRcChecks(r.spec) })));
  expect(m.length).toBeGreaterThan(0); expect(m.every(r => r.setup)).toBe(true);
  const id = await make(page, [d.id, m.at(-1).id], 'Birds'), a = await run(page, id, 31);
  expect(a.steps.map(s => s.error)).toEqual([undefined, undefined]); expect(a.steps[0].checks).toEqual(d.checks); expect(a.steps[1].checks).toEqual(m.at(-1).checks);
  const b = await run(page, id, 32); expect(b.steps.map(s => s.error)).toEqual([undefined, undefined]); expect(b.steps[0].checks).not.toEqual(d.checks);
  // what was in the tool before is still there
  expect(await page.evaluate(() => { go('biology'); bioSetTab('diversity'); const v = fcAnField('divText').value; go('history'); return [v.length > 20, state.multiSite.comm.length > 20]; })).toEqual([true, true]);
  // two runs side by side
  await page.locator('#rcA').selectOption(String(a.at)); await expect(page.locator('#rcRes')).toContainText('numbers differ');
});

test('typed and edited data give no step; a step that fails says why and the others go on', async ({ app }) => {
  const { page } = app;
  const q = ds(41, 'Quadrats'), one = ds(42, 'One soil'); one.rows = one.rows.filter(r => r[1] === 'Clay');
  await add(page, q, one);
  await byHand(page, TESTS[0], 41); await page.fill('#tt1', '1, 2, 3'); await page.locator('[data-onclick="runTtest()"]').click();
  expect((await last(page, 'ttest'))).toMatchObject({ how: 'edited' }); expect((await last(page, 'ttest')).setup).toBeUndefined();
  await byHand(page, TESTS[0], 41); const t = await last(page, 'ttest'); await byHand(page, TESTS[12], 41); const d = await last(page, 'desc');
  const id = await make(page, [t.id, d.id], 'Two steps');
  // the dialog asks for the missing group; a recipe that is run all the same reports the step
  await page.evaluate(id => { FCX.rcOpenRun(id); const e = document.getElementById('rcDs'); e.value = '42'; FCX.rcDs('', e); }, id);
  await expect(page.locator('#rcRun')).toContainText('Sand'); await expect(page.locator('[data-fcx=rcGo]')).toBeDisabled();
  const out = await page.evaluate(id => fcRcPlay('x', fcRcById(id).steps, '42'), id);
  expect(out[0].error).toContain('Sand'); expect(out[1].checks.length).toBeGreaterThan(0);
  await expect(page.locator('#appMsg')).toHaveCount(0);
  // boxes typed before a recipe are still there after it
  await page.evaluate(() => { go('stats'); slOpen('two'); }); await page.fill('#tt1', '9, 8, 7'); await page.evaluate(() => go('history')); await page.evaluate(id => fcRcPlay('x', fcRcById(id).steps, '41'), id); await page.evaluate(() => { go('stats'); slOpen('two'); }); await expect(page.locator('#tt1')).toHaveValue('9, 8, 7');
});

test('compare two records, open one in its tool, and pages, keyboard and contrast', async ({ app }) => {
  const { page } = app;
  await add(page, ds(51, 'North'), ds(52, 'South', 2));
  await byHand(page, TESTS[4], 51); await byHand(page, TESTS[4], 52); await page.evaluate(() => go('history'));
  await page.locator('[data-fcx=rcCompare]').nth(0).click(); await page.locator('[data-fcx=rcCompare]', { hasText: 'Compare with the chosen one' }).click();
  await expect(page.locator('#rcCmp')).toContainText('North'); await expect(page.locator('#rcCmp')).toContainText('South'); await expect(page.locator('#rcCmpT')).toBeFocused();
  await page.locator('#rcNew').click(); await expect(page.locator('#rcName')).toBeFocused(); await page.locator('#rcMake input[type=checkbox]').first().check(); await page.locator('#rcMake [data-fcx=rcMake]').click();
  await run(page, await page.evaluate(() => state.recipes[0].id), 51); await expect(page.locator('#rcResT')).toBeFocused();
  await page.addScriptTag({ content: '' }).catch(() => {});
  for (const theme of ['light', 'dark']) { await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme); await page.evaluate(fs.readFileSync(AXE_PATH, 'utf8') + ';0'); const v = await page.evaluate(async () => (await axe.run('#rcCard', { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(v => v.id + ': ' + v.nodes[0].html.slice(0, 160))); expect(v, theme).toEqual([]); }
  await page.locator('#rcRes [data-fcx=rcAgain]').first().click(); await expect(page.locator('#anovaout')).toContainText('F'); await expect(page.locator('#sldn_anova')).toContainText('left out'); expect(await page.evaluate(() => [current, SL.key])).toEqual(['stats', 'anova']);
});

test('a recipe file: no data in it, and a harmful file does nothing', async ({ app }) => {
  const { page } = app;
  await add(page, ds(61, 'Secret meadow')); await byHand(page, TESTS[0], 61); const id = await make(page, [(await last(page, 'ttest')).id], 'Soil & <b>height</b>');
  await expect(page.locator('#rcCard')).toContainText('Soil & <b>height</b>');
  await page.evaluate(id => { FCX.rcExport(id); }, id); const dl = page.waitForEvent('download'); await answer(page, 'Steps only'); const text = fs.readFileSync(await (await dl).path(), 'utf8');
  expect(text).not.toContain('Secret meadow'); expect(text).toContain('Height'); expect(JSON.parse(text).steps[0].ref).toBeUndefined();
  const r = await page.evaluate(t => { const o = JSON.parse(t), bad = f => { const x = JSON.parse(t); f(x.steps[0].setup, x); return fcRcClean(x, 'q', 1); }; return { ok: !!fcRcClean(o, 'q', 1).recipe, run: bad(s => { s.run = 'fcAnClear();go(1)'; }).error, page: bad(s => { s.page = 'settings'; }).error, none: fcRcClean({}, 'q', 1).error, clear: bad(s => { s.run = 'slBack()'; }) }; }, text);
  expect(r.ok).toBe(true); expect(r.run).toBeTruthy(); expect(r.page).toBeTruthy(); expect(r.none).toBeTruthy();
  const out = await page.evaluate(x => fcRcPlay('x', x.recipe.steps, '61'), r.clear); expect(out[0].error).toContain('button');
  await page.evaluate(() => go('history')); const fc = page.waitForEvent('filechooser'); await page.locator('[data-fcx=rcImport]').click(); await (await fc).setFiles({ name: 'r.json', mimeType: 'application/json', buffer: Buffer.from(text) });
  await expect.poll(() => page.evaluate(() => state.recipes.length)).toBe(2);
});

test('an old history without setups is unchanged, and Stop ends a recipe', async ({ app }) => {
  const { page } = app;
  await add(page, ds(71, 'Old')); await byHand(page, TESTS[0], 71);
  const r = await page.evaluate(() => { const A = JSON.parse(JSON.stringify(state.analyses)); A.forEach(a => { delete a.setup; }); state.analyses = A; state.analysisLog = null; fcAnLogStart(); const before = JSON.stringify(state.analyses); go('history'); return { same: before === JSON.stringify(state.analyses), ok: fcAnLogCheck().ok, eligible: (FCX.rcNew(), document.querySelectorAll('[data-rcpick]').length) }; });
  expect(r).toEqual({ same: true, ok: true, eligible: 0 });
  await byHand(page, TESTS[4], 71); const id = (await last(page, 'anova')).id; await make(page, [id], 'Stop me');
  const out = await page.evaluate(async () => { const s = state.recipes[0].steps[0], p = fcRcPlay('Stop me', [s, s, s], '71'); document.querySelector('#rcPlay button').click(); return p; });
  expect(out.at(-1).error).toContain('stopped'); await expect(page.locator('#rcPlay')).toHaveCount(0);
});

test('a point pattern in a plot with corners: the plot and the species come back', async ({ app }) => {
  test.setTimeout(120000);
  const { page } = app; const rows = Array.from({ length: 60 }, (_, i) => [i % 3 ? 'Sal' : 'Mahua', (1 + (i * 7.31) % 12).toFixed(2), (1 + (i * 4.17) % 20).toFixed(2)]);
  await add(page, { id: 71, name: 'Trees 2025', description: '', columns: ['Species', 'x', 'y'], rows, schema: {} }, { id: 72, name: 'Trees 2026', description: '', columns: ['Species', 'x', 'y'], rows, schema: {} });
  await page.evaluate(() => { go('biology'); bioSetTab('points'); const s = document.getElementById('xads_spText'); s.closest('details').open = true; s.value = '71'; }); await page.locator(`[data-onclick="xaDsLoad('spText')"]`).click();
  await page.locator('#spG').selectOption({ label: 'Species' }); await page.locator('#spL').selectOption('Sal'); await page.locator('#spPlot').selectOption('poly'); await page.locator('#spPoly').fill('0,0\n14,0\n14,22\n6,24\n0,22'); await page.locator('[data-onclick="spRun()"]').click(); await page.waitForFunction(() => SP.res && !FC_BUSY_ON.size);
  const r = await page.evaluate(() => { const r = state.analyses.at(-1); return { id: r.id, setup: !!r.setup, n: SP.res.n, checks: fcRcChecks(r.spec) }; }); expect(r.setup).toBe(true); expect(r.n).toBe(40);
  const rid = await make(page, [r.id], 'plot'); await page.evaluate(() => { [...SP_KEYS, ...SP_PLOT, 'spText'].forEach(k => delete bioInputs[k]); go('home'); });
  const a = await run(page, rid, 72); expect(a.steps[0].error).toBeUndefined(); expect(a.steps[0].checks).toEqual(r.checks);
});
