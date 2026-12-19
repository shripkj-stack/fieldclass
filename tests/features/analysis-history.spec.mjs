// Analysis records and dataset versions (v1.64): every analysis is kept with the methods it ran (through fcRun),
// the dataset and version it used, and its R script; the Analysis history says when the data have changed since.
import { test, expect } from './_app.mjs';

test('an analysis on typed data is kept with its methods, results and R script', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => go('stats'));
  await page.fill('#statvals', '12, 15, 9, 22, 18, 11, 14');
  await page.evaluate(() => calcStats());
  const r = await page.evaluate(() => state.analyses.at(-1));
  expect(r.kind).toBe('desc');
  expect(r.methods).toContain('descriptive');
  expect(r.data).toBeNull();
  expect(r.results.length).toBeGreaterThan(0);
  expect(r.spec).toBeTruthy();
  // the same run again: one record, run twice
  await page.evaluate(() => calcStats());
  expect(await page.evaluate(() => state.analyses.filter(a => a.kind === 'desc').length)).toBe(1);
  expect(await page.evaluate(() => state.analyses.at(-1).runs)).toBe(2);
  await page.evaluate(() => go('history'));
  await expect(page.locator('#content')).toContainText('Descriptive statistics');
  await expect(page.locator('#content')).toContainText('typed or pasted');
  const dl = page.waitForEvent('download');
  await page.locator('#content button', { hasText: 'R script' }).first().click();
  expect((await dl).suggestedFilename()).toMatch(/descriptive/i);
  // the R script from the history is the one the page gave
  const same = await page.evaluate(() => { const a = state.analyses.at(-1); return rxScript(a.spec) === rxScript(RX_LAST.desc); });
  expect(same).toBe(true);
});

test('an analysis on a dataset records its version and shows when the data change', async ({ app }) => {
  const { page } = app;
  // a dataset made from the GLM example, loaded into the GLM page with "Load from a Data Laboratory dataset"
  const id = await page.evaluate(() => { const L = GLM_EX.trim().split('\n').map(l => l.split('\t')), d = { id: Date.now(), name: 'Larvae survey', columns: L[0], rows: L.slice(1), schema: {} };
    ensureSchema(d); state.datasets.push(d); save(); return d.id; });
  await page.evaluate(() => { glmExample(); });
  await page.evaluate(() => go('models'));
  await page.evaluate(id => { const s = document.getElementById('xads_glmText'); s.value = String(id); xaDsLoad('glmText'); }, id);
  await page.evaluate(() => glmRun());
  await expect.poll(() => page.evaluate(() => (state.analyses || []).filter(a => a.kind === 'glm').length), { timeout: 30000 }).toBe(1);
  const r = await page.evaluate(() => state.analyses.filter(a => a.kind === 'glm').at(-1));
  expect(r.methods).toContain('glm');
  expect(r.data).toMatchObject({ ds: id, name: 'Larvae survey', v: 1, how: 'loaded' });
  expect(await page.evaluate(() => state.datasetVersions.length)).toBe(1);
  await page.evaluate(() => go('history'));
  await expect(page.locator('#content')).toContainText('Data unchanged since this analysis');
  // a value changes in the Data Laboratory: the record says so, and the data as used can be opened again
  const before = await page.evaluate(id => { const d = state.datasets.find(x => x.id === id), v = d.rows[0][d.columns.indexOf('Larvae')]; d.rows[0][d.columns.indexOf('Larvae')] = '999'; save(); return v; }, id);
  await page.evaluate(() => go('history'));
  await expect(page.locator('#content')).toContainText('The data have changed since this analysis');
  await expect(page.locator('#content')).toContainText('1 on data that have changed since');
  await page.locator('#content button', { hasText: 'Data as used' }).first().click();
  const copy = await page.evaluate(() => { const d = state.datasets.at(-1); return { name: d.name, v: d.rows[0][d.columns.indexOf('Larvae')] }; });
  expect(copy.name).toMatch(/Larvae survey — version 1/);
  expect(copy.v).toBe(before);
  // run again on the changed data (loaded again): version 2
  await page.evaluate(() => go('models'));
  await page.evaluate(id => { const s = document.getElementById('xads_glmText'); s.value = String(id); xaDsLoad('glmText'); }, id);
  await page.evaluate(() => glmRun());
  await expect.poll(() => page.evaluate(() => state.analyses.filter(a => a.kind === 'glm').at(-1).data.v), { timeout: 30000 }).toBe(2);
  expect(await page.evaluate(id => fcDsVersionsOf(state.datasetVersions, id).map(v => v.v), id)).toEqual([1, 2]);
  // edited in the page after loading
  await page.evaluate(() => go('models'));
  await page.evaluate(id => { const s = document.getElementById('xads_glmText'); s.value = String(id); xaDsLoad('glmText'); const t = xaTarget('glmText'); t.value = t.value.replace(/\n[^\n]*$/, ''); t.dispatchEvent(new Event('input', { bubbles: true })); }, id);
  await page.evaluate(() => glmRun());
  await expect.poll(() => page.evaluate(() => state.analyses.filter(a => a.kind === 'glm').at(-1).data.how), { timeout: 30000 }).toBe('edited');
  // the history survives a reload and is part of the workspace
  await page.reload(); await page.waitForFunction(() => typeof go === 'function' && typeof storageReady !== 'undefined' && storageReady === true);
  expect(await page.evaluate(() => state.analyses.filter(a => a.kind === 'glm').length)).toBe(3);
  expect(await page.evaluate(() => FC_WS.analyses.kind + ' ' + FC_WS.datasetVersions.kind)).toBe('list list');
});

test('pages with their own dataset setting (mixed models) and the Meta-Analysis Studio are linked to their data', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => go('mixed'));
  await page.evaluate(() => mmExampleDataset());
  await page.evaluate(() => mmRun());
  await expect.poll(() => page.evaluate(() => (state.analyses || []).filter(a => a.kind === 'mixed').length), { timeout: 60000 }).toBe(1);
  const r = await page.evaluate(() => state.analyses.find(a => a.kind === 'mixed'));
  expect(r.data).toMatchObject({ how: 'used', v: 1 });
  expect(r.data.name).toMatch(/damselfly oviposition/);
  expect(r.methods.some(m => m === 'lmm' || m === 'glmm')).toBe(true);
  await page.evaluate(() => go('meta'));
  await page.locator('#content button', { hasText: /Use example|Load example/ }).first().click();
  await page.evaluate(() => runMetaModel());
  await expect.poll(() => page.evaluate(() => (state.analyses || []).filter(a => a.kind === 'meta').length), { timeout: 30000 }).toBe(1);
  const m = await page.evaluate(() => state.analyses.find(a => a.kind === 'meta'));
  expect(m.data).toMatchObject({ ds: 'meta', how: 'meta' });
  expect(m.methods).toContain('meta-random-effects');
});
