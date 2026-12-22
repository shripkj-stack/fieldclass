// v1.72: limits on speed (tests/limits.json). Large but realistic data go through the slow tools while a clock in the page
// measures the longest time in which the page could not react.
import { test, expect, FILE_URL } from './_app.mjs';
import fs from 'node:fs';
const L = JSON.parse(fs.readFileSync(new URL('../limits.json', import.meta.url), 'utf8'));

test('FieldClass starts, opens its pages and saves a large dataset within the limits', async ({ browser }) => {
  const start = []; let page, ctx;
  for (let i = 0; i < 3; i++) {
    if (ctx) await ctx.close(); ctx = await browser.newContext(); page = await ctx.newPage();
    if (browser.browserType().name() === 'chromium') { const s = await ctx.newCDPSession(page); await s.send('Emulation.setCPUThrottlingRate', { rate: L.startCpuSlowdown }); }
    const t = Date.now(); await page.goto(FILE_URL); await page.waitForFunction(() => typeof storageReady !== 'undefined' && storageReady); start.push(Date.now() - t);
  }
  const best = Math.min(...start); // the other two may have waited for something else on the computer
  const open = await page.evaluate(() => Object.fromEntries(['home', 'stats', 'meta', 'biology', 'teaching', 'documents', 'research'].map(k => { const t = performance.now(); go(k); void document.body.offsetHeight; return [k, Math.round(performance.now() - t)]; })));
  await ctx.close(); ctx = await browser.newContext(); page = await ctx.newPage(); await page.goto(FILE_URL); await page.waitForFunction(() => typeof storageReady !== 'undefined' && storageReady);
  const save1 = await page.evaluate(n => { state.datasets.push({ id: 1, name: 'large', columns: ['a', 'b', 'c', 'd'], rows: Array.from({ length: n }, (_, i) => [String(i), String(i * 1.37), 'site' + i % 50, 'species' + i % 200]), schema: {} }); const t = performance.now(); save(); return Math.round(performance.now() - t); }, L.saveRows);
  await ctx.close(); console.log('start', start.join(' '), 'ms; pages', JSON.stringify(open), '; save', save1, 'ms');
  expect(best).toBeLessThan(L.startMs); expect(Math.max(...Object.values(open))).toBeLessThan(L.openPageMs); expect(save1).toBeLessThan(L.saveMs);
});

test('long calculations leave the page free', async ({ app }) => {
  test.setTimeout(400_000); const { page } = app;
  await page.evaluate(() => {
    window.U = mmRng(5); window.S = mmSampler(9);
    window.timed = async (name, job) => { let last = performance.now(), gap = 0; const tick = () => { const t = performance.now(); gap = Math.max(gap, t - last); last = t; }, h = setInterval(tick, 10), t0 = performance.now(); await job(); await new Promise(r => setTimeout(r, 60)); tick(); clearInterval(h); return { name, gap: Math.round(gap), ms: Math.round(performance.now() - t0) }; };
    window.table = (n, p, f, a = 'Site', b = 'sp') => [[a, ...Array.from({ length: p }, (_, j) => b + (j + 1))], ...Array.from({ length: n }, (_, i) => ['s' + (i + 1), ...Array.from({ length: p }, (_, j) => f(i, j))])].map(r => r.join(',')).join('\n');
  });
  const jobs = {
    'Mantel test, 80 sites, 9999 permutations': () => { bioSetTab('mantel'); bioInputs.mtA = table(80, 30, () => Math.floor(U() * 6)); bioInputs.mtB = table(80, 2, () => (U() * 10).toFixed(3), 'Site', 'x'); bioInputs.mtDB = 'euclid'; bioInputs.mtPerm = '9999'; bioInputs.mtMeth = 'spearman'; bioMantelPage(); return mtRun(); },
    'Occupancy, 200 sites': () => { bioSetTab('occupancy'); bioInputs.occDet = table(200, 6, i => i % 3 ? +(U() < .4) : 0, 'Site', 'v'); bioInputs.occSite = table(200, 1, () => (U() * 9).toFixed(2), 'Site', 'cover'); bioInputs.occPsi = 'cover1'; bioInputs.occP = ''; bioOccPage(); return occRun(); },
    'Repeated counts, 80 sites': () => { bioSetTab('counts'); const N = Array.from({ length: 80 }, () => S.pois(9)); bioInputs.nmDet = table(80, 4, i => S.binom(N[i], .5), 'Site', 'v'); bioInputs.nmSite = bioInputs.nmObs = bioInputs.nmLam = bioInputs.nmP = ''; bioCountsPage(); return nmRun(); },
    'Survival, 500 animals': () => { bioSetTab('cjs'); window.H = Array.from({ length: 500 }, () => { const f = Math.floor(U() * 9), h = Array(10).fill(0); h[f] = 1; let a = true; for (let t = f + 1; t < 10; t++) { a = a && U() < .75; if (a && U() < .5) h[t] = 1; } return h.join(''); }).join('\n'); bioInputs.cjsText = H; (window.bioCjsPage || (() => {}))(); return cjsRun(); },
    'Population size, 500 animals': () => { bioSetTab('popan'); bioInputs.popText = H; (window.bioPopPage || (() => {}))(); return popRun(); },
    'Functional diversity, 9999 random communities': () => { bioSetTab('functional'); bioInputs.fdTr = table(40, 4, () => (U() * 9).toFixed(2), 'Species', 't'); bioInputs.fdCom = ['Site,' + Array.from({ length: 40 }, (_, i) => 's' + (i + 1)).join(','), ...Array.from({ length: 30 }, (_, i) => 'p' + i + ',' + Array.from({ length: 40 }, () => U() < .4 ? 1 + Math.floor(U() * 9) : 0).join(','))].join('\n'); bioInputs.fdPerm = '9999'; bioFunctionalPage(); return fdGo(); },
    'Many sites, 60 sites and 40 species, 9999 permutations, with every test': async () => { bioSetTab('multisite'); const c = msCfg(); Object.assign(c, { comm: table(60, 40, (i, j) => S.pois((i + j) % 3 ? 2 : 6)), info: ['Site,Habitat,Depth,Cover,pH', ...Array.from({ length: 60 }, (_, i) => `s${i + 1},${['Pond', 'River', 'Marsh'][i % 3]},${(U() * 4).toFixed(2)},${(U() * 90).toFixed(1)},${(6 + U() * 2).toFixed(2)}`)].join('\n'), group: 'Habitat', perm: '9999', orient: 'sites' }); bioMultiPage(); msRun(); await new Promise(r => { const h = setInterval(() => { if (MS.res && !MS.busy) { clearInterval(h); r(); } }, 20); }); if (!MS.res.ind || !MS.res.constr || !MS.res.Bp) throw new Error('a part is missing'); },
    'Matrix model, four years, 50,000 random years': () => { bioSetTab('matrixpop'); Object.assign(bioInputs, { mpText: MP_EX.herb.m, mpLimit: '20', mpN0: '' }); bioMatrixPage(); return mpRun(); },
    'Interaction network, 30 × 40 species, 4999 random networks': () => { bioSetTab('network'); Object.assign(bioInputs, { niText: table(30, 40, (i, j) => U() < 8 / (2 + i + j) ? S.pois(6) : 0, 'Bird', 'tree'), niPerm: '4999' }); bioNetworkPage(); return niGo(); },
    'Zero-inflated models, example data': async () => { go('models'); glmZiExample(); await new Promise(r => setTimeout(r, 200)); await glmRun(); if (!GLM.res || !GLM.res.zi) throw new Error('no result'); },
  };
  const out = [];
  for (const [n, f] of Object.entries(jobs)) out.push(await page.evaluate(([n, s]) => { go('biology'); return timed(n, () => (0, eval)('(' + s + ')')()); }, [n, f.toString()]));
  console.log(out.map(r => `${r.name}: ${r.ms} ms, longest pause ${r.gap} ms`).join('\n'));
  const err = await page.evaluate(() => [MT.res, OCC.res, NM.res, CJS.res, POP.res, FD.res, MP.res, NI.res].map(r => !!r)); expect(err).toEqual(Array(8).fill(true));
  for (const r of out) expect(r.gap, r.name).toBeLessThan(L.longestPauseMs);
});

test('a calculation can be stopped, an older run is ignored, and leaving the page does no harm', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.counts()); const o = page.locator('#nmOut'); await expect(o.locator('.slmain')).toContainText('About 210 turtles', { timeout: 60_000 });
  await o.getByRole('button', { name: 'Check the fit' }).click(); await o.getByRole('button', { name: 'Stop' }).click(); await expect(o.getByRole('button', { name: 'Check the fit' })).toBeVisible();
  // two runs at once: only the second is shown; then the page is left while a run goes on
  await page.evaluate(() => { bioInputs.nmWhat = document.querySelector('[data-bio=nmWhat]').value = 'terrapins'; nmRun(); document.querySelector('[data-bio=nmWhat]').value = 'turtles'; return nmRun(); }); await expect(o.locator('.slmain')).toContainText('turtles'); await expect(o.locator('.slgood, .slmain')).toHaveCount(1);
  await page.evaluate(() => { const r = nmRun(); go('home'); return r; }); await page.evaluate(() => { go('biology'); bioSetTab('counts'); }); await expect(o.locator('.slmain')).toContainText('About 210 turtles'); await expect(o.getByRole('button', { name: 'R script' })).toHaveCount(1);
});
