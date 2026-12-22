// v1.73: matrix population models, functional response, interaction networks, and the packed reference values.
import { test, expect } from './_app.mjs';
const tryIt = (page, k) => page.evaluate(k => UG_TRY[k](), k);
const buttons = async (o, page, kind) => { for (const n of ['Add to manuscript', 'Methods text', 'R script']) await expect(o.getByRole('button', { name: n })).toHaveCount(1); return page.evaluate(k => RXM[k]().t, kind); };

test('matrix model: growth, what matters most, several years, individuals followed', async ({ app }) => {
  const { page } = app; await tryIt(page, 'matrixpop'); const o = page.locator('#mpOut');
  await expect(o.locator('.slmain')).toHaveText('The number of turtles falls by 5.5% a year (λ = 0.945) and halves in about 12 years.'); await expect(o.locator('.slmore').first()).toContainText('Survival of Mature matters most');
  expect(await buttons(o, page, 'matrixpop')).toContain('matrix');
  await page.fill('[data-bio=mpNs]', '500, 300, 200, 100, 40, 40, 60'); await page.getByRole('button', { name: 'Analyse the population' }).click(); await expect(o.locator('.slmore').first()).toContainText('95% interval of λ', { timeout: 60_000 });
  await page.selectOption('#mpExSel', 'herb'); await page.getByRole('button', { name: 'Use example data' }).click(); await expect(o.locator('.slmain')).toContainText('in the long run', { timeout: 60_000 }); await expect(o.locator('.slmain')).toContainText('8.6%');
});

test('matrix model: refuses what is not a matrix, warns about impossible survival', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('biology'); bioSetTab('matrixpop'); }); const o = page.locator('#mpOut'), run = async t => { await page.fill('#bta_mpText', t); await page.getByRole('button', { name: 'Analyse the population' }).click(); };
  await run('0, 1, 2\n0.5, 0, 0'); await expect(o).toContainText('not square'); await run('0, 2\n-0.5, 0'); await expect(o).toContainText('0 or more'); await run('0, 2\n0, 0'); await expect(o).toContainText('dies out at once');
  await run('0, 2\n1.4, 0.3'); await expect(o.locator('.slmain')).toBeVisible(); await expect(o).toContainText(/more than 1|above 1/i);
  await page.fill('[data-bio=mpWhat]', '<img src=x onerror=alert(1)>'); await run('To \\ From, <b>Young</b>, Old\n<b>Young</b>, 0, 1.2\nOld, 0.4, 0.8'); await expect(o.locator('.slmain')).toContainText('<img'); await expect(o.locator('img')).toHaveCount(0); await expect(o.locator('td b b')).toHaveCount(0);
});

test('functional response: groups, replaced food, no limit, and refusals', async ({ app }) => {
  const { page } = app; await tryIt(page, 'feeding'); const o = page.locator('#frOut');
  await expect(o.locator('.slmain')).toHaveText('One animal can eat at most about 3.1 items per hour (15 C) and about 6.5 items per hour (22 C).'); await expect(o.locator('.slmore').first()).toContainText('The groups differ (p < 0.0001)');
  expect(await buttons(o, page, 'feeding')).toContain('random predator equation');
  await page.selectOption('[data-bio=frRep]', 'yes'); await page.getByRole('button', { name: 'Fit the curve' }).click(); await expect(o).not.toContainText('Rogers’ equation'); await expect(o.locator('.slmain')).toBeVisible();
  const run = async t => { await page.evaluate(t => { Object.assign(bioInputs, { frText: t, frRep: 'no', frType: 'best' }); FR_COLK.forEach(k => delete bioInputs[k]); bioFeedingPage(); return frRun(); }, t); };
  await run('offered,eaten\n5,2\n10,12\n20,9\n40,11\n'); await expect(o).toContainText('More was eaten than offered in row 2');
  await run('offered,eaten\n' + [2, 4, 8, 16].flatMap(n => [n, n, n]).map(n => `${n},0`).join('\n')); await expect(o).toContainText('Nothing was eaten');
  await run('offered,eaten\n' + [4, 8, 16, 32].flatMap(n => [[n, n / 2], [n, n / 2 - 1], [n, n / 2 + 1]]).map(r => r.join(',')).join('\n')); await expect(o.locator('.slmain')).toContainText('no upper limit was found');
  await run('offered,eaten,kind\n' + ['<img src=x>', 'B'].flatMap(g => [2, 4, 8, 16, 32, 64].flatMap(n => [0, 1].map(k => [n, Math.max(1, Math.round(n * .8 / (1 + .06 * n)) - k), g]))).map(r => r.join(',')).join('\n')); await page.evaluate(() => { bioInputs.frG = '2'; bioFeedingPage(); return frRun(); }); await expect(o.locator('.slmain')).toContainText('<img'); await expect(o.locator('img')).toHaveCount(0);
});

test('interaction network: birds and trees, parasites, yes/no tables, refusals', async ({ app }) => {
  const { page } = app; await tryIt(page, 'network'); const o = page.locator('#niOut');
  await expect(o.locator('.slmain')).toHaveText('The species are moderately choosy (H2′ = 0.36), more than chance would give.', { timeout: 60_000 }); expect(await buttons(o, page, 'network')).toContain('NODF');
  await page.selectOption('#niExSel', 'parasites'); await page.getByRole('button', { name: 'Use example data' }).click(); await expect(o.locator('.slmain')).not.toContainText('0.36', { timeout: 60_000 });
  const run = async t => { await page.fill('#bta_niText', t); await page.getByRole('button', { name: 'Analyse the network' }).click(); };
  await run('Bat,Fig,Agave\nA,0,0\nB,0,0'); await expect(o).toContainText('no interactions'); await run('Bat,Fig,Agave\nA,3,-1\nB,0,2'); await expect(o).toContainText('numbers of 0 or more'); await run('Bat,Fig,Agave\nA,3,1'); await expect(o).toContainText('At least two species');
  await run('Bat,<img src=x>,Agave,Kapok\n<b>A</b>,1,1,0\nB,1,0,0\nC,0,1,1'); await expect(o.locator('.slmain')).toContainText('of the 9 possible links', { timeout: 60_000 }); await expect(o.locator('img')).toHaveCount(0); await expect(o.locator('td b', { hasText: 'A' })).toHaveCount(0);
});

test('random years agree with the exact answer when all years are the same', async ({ app }) => {
  const { page } = app; const r = await page.evaluate(() => { const A = [[.5, 1.4], [.3, .7]], a = fcRun('matrix-population', { op: 'mpAnalyse', A }).raw.lambda, s = fcRun('matrix-population', { op: 'mpStochSim', Y: [A, A], A, o: { steps: 5000, seed: 1, n0: [10, 10], years: 20, limit: 1, runs: 100 } }).raw; return [a, Math.exp(s.log)]; });
  expect(Math.abs(r[0] - r[1])).toBeLessThan(1e-6);
});

test('the reference values are unpacked when they are needed', async ({ app }) => {
  const { page } = app; const r = await page.evaluate(async () => { const a = [BRTD_REFERENCE.cases.length, BRTD_REFERENCE.n, BRTD_R_SCRIPT.length]; await valReady(); return [...a, BRTD_REFERENCE.cases.length, BRTD_R_SCRIPT.length]; });
  expect(r[0]).toBe(0); expect(r[1]).toBeGreaterThan(500); expect(r[3]).toBe(r[1]); expect(r[4]).toBeGreaterThan(100_000);
  await page.evaluate(() => go('validation')); await page.getByRole('button', { name: /Run all checks/ }).click(); await expect(page.locator('#valOut')).toContainText('Checks passed', { timeout: 90_000 });
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /R script/ }).first().click()]); expect(d.suggestedFilename()).toBe('fieldclass_validation_reference.R');
});

test('the three tools fit a phone', async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: 390, height: 844 });
  for (const k of ['matrixpop', 'feeding', 'network']) { await tryIt(page, k); await expect(page.locator('.slmain').first()).toBeVisible({ timeout: 60_000 }); expect(await page.evaluate(() => document.documentElement.scrollWidth), k).toBeLessThanOrEqual(391); }
});
