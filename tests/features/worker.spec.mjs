// Background calculations (v1.65): long fits run in a Web Worker built from the engine files; the page stays
// responsive, the result is identical to the one computed on the page, and a fit can be stopped.
import { test, expect } from './_app.mjs';

test('the worker gives the same results as the page, keeps the page responsive, and can be stopped', async ({ app }) => {
  const { page } = app;
  // the same numbers, method by method
  const same = await page.evaluate(async () => {
    go('mixed'); mmExampleDataset(); const c = mmCfg(), D = mmDesign(mmBuildSpec(c, mmDs()).spec);
    const calls = [['descriptive', { x: [3, 1, 4, 1, 5, 9, 2, 6] }], ['t-test-two-sample', { a: [1, 2, 3, 4, 5], b: [3, 4, 5, 6, 8] }],
      [fcMmFamMethod(c.fam), { op: 'mmFitAny', args: [D, c.fam, { reml: true, nAGQ: 1 }] }],
      ['multivariate-groups', { op: 'msPermanova', D: [[0, 1, 2, 3], [1, 0, 2, 3], [2, 2, 0, 1], [3, 3, 1, 0]], groups: ['a', 'a', 'b', 'b'], perm: 99, seed: 1 }]];
    const out = [];
    for (const [id, input] of calls) { const a = await fcRunAsync(id, input), b = fcRun(id, input); out.push([id, JSON.stringify(a.raw) === JSON.stringify(b.raw)]); }
    return { out, st: fcWorkerStatus().state };
  });
  // Chromium runs workers from a file opened from disk; where a browser does not, the same calls run on the page
  if (test.info().project.name === 'chromium') expect(same.st).toBe('ready');
  else test.info().annotations.push({ type: 'worker', description: same.st });
  for (const [id, ok] of same.out) expect(ok, id).toBe(true);
  // the page keeps running while a model is fitted in the background
  const ticks = await page.evaluate(async () => {
    go('mixed'); mmExampleDataset(); const c = mmCfg(), D = mmDesign(mmBuildSpec(c, mmDs()).spec);
    let n = 0; const t = setInterval(() => n++, 10); const jobs = [];
    for (let i = 0; i < 4; i++) jobs.push(fcRunAsync(fcMmFamMethod(c.fam), { op: 'mmFitAny', args: [D, c.fam, { reml: true, nAGQ: 1 }] }));
    const t0 = performance.now(); await Promise.all(jobs); const ms = performance.now() - t0; clearInterval(t);
    return { n, ms };
  });
  if (same.st === 'ready') expect(ticks.n).toBeGreaterThan(ticks.ms / 10 * 0.5);
  // Stop ends the calculation; the next one starts a fresh worker
  const stopped = await page.evaluate(async () => {
    go('mixed'); mmExampleDataset(); const c = mmCfg(), D = mmDesign(mmBuildSpec(c, mmDs()).spec);
    const p = fcRunAsync(fcMmFamMethod(c.fam), { op: 'mmFitAny', args: [D, c.fam, { reml: true, nAGQ: 1 }] }).then(() => 'finished', e => e && e.stopped ? 'stopped' : 'error');
    if (!fcRunStop()) return ['stopped', (await fcRunAsync('descriptive', { x: [1, 2, 3] })).values.mean]; const r = await p; const again = await fcRunAsync('descriptive', { x: [1, 2, 3] });
    return [r, again.values.mean];
  });
  expect(stopped).toEqual(['stopped', 2]);
  // turned off (or unavailable), the same call runs on the page
  const off = await page.evaluate(async () => { FC_WORKER_OFF = true; const r = await fcRunAsync('descriptive', { x: [2, 4] }); FC_WORKER_OFF = false; return r.values.mean; });
  expect(off).toBe(3);
});

test('a mixed model fitted from the page uses the worker and is recorded with its methods', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { go('mixed'); mmExampleDataset(); mmRun(); });
  await expect(page.locator('#mmOut')).toContainText(/Fitting the model|Fixed effects|fixed/i);
  await expect.poll(() => page.evaluate(() => !!(MM.res && MM.res.M)), { timeout: 60000 }).toBe(true);
  if (test.info().project.name === 'chromium') expect(await page.evaluate(() => fcWorkerStatus().state)).toBe('ready');
  await expect.poll(() => page.evaluate(() => (state.analyses || []).filter(a => a.kind === 'mixed').length), { timeout: 30000 }).toBe(1);
  expect(await page.evaluate(() => state.analyses.find(a => a.kind === 'mixed').methods.some(m => m === 'lmm' || m === 'glmm'))).toBe(true);
});
