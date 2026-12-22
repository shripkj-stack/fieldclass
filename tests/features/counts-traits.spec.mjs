// v1.72: abundance from repeated counts, and functional diversity.
import { test, expect } from './_app.mjs';
const open = (page, k) => page.evaluate(k => { go('biology'); bioSetTab(k); }, k);

test('repeated counts: total, fit, models and number at each site', async ({ app }) => {
  const { page } = app; await open(page, 'counts'); await page.getByRole('button', { name: 'Use example data' }).click(); const o = page.locator('#nmOut');
  await expect(o.locator('.slmain')).toHaveText('About 210 turtles were present at the 40 sites (95% interval 142 to 311).'); await expect(o.locator('.slmore').first()).toContainText('add up to only 122');
  await expect(o).toContainText('gives the same result'); await expect(o).toContainText('negative binomial'); await o.getByRole('button', { name: 'Check the fit' }).click(); await expect(o).toContainText('as variable as the model expects', { timeout: 90_000 });
  for (const n of ['Add to manuscript', 'Methods text', 'R script']) await expect(o.getByRole('button', { name: n })).toHaveCount(1);
  expect(await page.evaluate(() => RXM.counts().t)).toContain('parametric bootstrap');
});

test('repeated counts: refuses what cannot be estimated and says when the answer is not to be trusted', async ({ app }) => {
  const { page } = app; await open(page, 'counts'); const o = page.locator('#nmOut'), run = async t => { await page.fill('#bta_nmDet', t); await page.getByRole('button', { name: 'Estimate abundance' }).click(); };
  await run('Site,V1\na,3\nb,4\nc,5'); await expect(o).toContainText('At least two visits'); await run('Site,V1,V2\na,3.5,2\nb,4,1'); await expect(o).toContainText('not a whole number'); await run('Site,V1,V2\na,0,0\nb,0,0\nc,0,0'); await expect(o).toContainText('No animal was counted');
  await page.fill('[data-bio=nmWhat]', '<img src=x onerror=alert(1)>'); await run('Site,V1,V2\n' + [[3, 5], [5, 2], [4, 6], [6, 4], [2, 4], [5, 5], [6, 3], [4, 7], [3, 2], [5, 6]].map((r, i) => `<b>s${i}</b>,${r}`).join('\n'));
  await expect(o).toContainText('Do not report this abundance', { timeout: 60_000 }); await expect(o.locator('img')).toHaveCount(0); await expect(o.locator('td b', { hasText: 's0' })).toHaveCount(0);
});

test('functional diversity: indices, comparison with chance, trait space, and gaps in the tables', async ({ app }) => {
  const { page } = app; await open(page, 'functional'); await page.getByRole('button', { name: 'Use example data' }).click(); const o = page.locator('#fdOut');
  await expect(o.locator('.slmain')).toHaveText('Individuals differ most in their traits at Pool 1 and least at Upstream 1 (functional dispersion 0.387 and 0.262).'); await expect(o.locator('.slmore').first()).toContainText('Upstream 1 fills less of the trait space');
  await page.selectOption('#fdSite', { label: 'Middle 3' }); await expect(page.locator('#fdSite')).toBeFocused(); await expect(o.locator('svg polygon')).toHaveCount(2); await expect(o.getByRole('button', { name: 'R script' })).toHaveCount(1);
  await page.fill('#bta_fdTr', 'Species,Mass,Food\nLion,150,meat\nZebra,300,grass\nImpala,50,grass\nBuffalo,,grass\nHyena,60,meat\nGhost,1,meat'); await page.fill('#bta_fdCom', 'Site,lion,ZEBRA,Impala,Buffalo,Hyena,Unicorn\nNorth,2,40,60,10,4,1\nSouth,0,5,9,0,0,3\nEmpty,0,0,0,0,0,2'); await page.getByRole('button', { name: 'Calculate functional diversity' }).click();
  for (const t of ['Unicorn', 'One species of the trait table does not occur', 'One site has none of these species', 'fewer than three species with different traits', 'Gower distance']) await expect(o).toContainText(t);
});

test('the comparison with chance agrees with all possible arrangements of the traits', async ({ app }) => {
  const { page } = app; const r = await page.evaluate(() => {
    const X = { species: ['a', 'b', 'c', 'd', 'e'], traits: [{ name: 't', num: true, v: [1, 2, 4, 9, 12] }, { name: 'u', num: true, v: [3, 1, 7, 2, 8] }], sites: ['s'], A: [[6, 3, 1, 0, 0]] }, R = fcRun('functional-diversity', { op: 'fdRun', X }).raw, N = fcRun('functional-diversity', { op: 'fdNull', X, R, perm: 20000, seed: 3 }).raw.sites[0];
    const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])), v = perms([0, 1, 2, 3, 4]).map(p => fdOne(X.A[0], R, p).fdis), m = v.reduce((a, b) => a + b, 0) / 120, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / 120), x = R.sites[0].fdis, p = 2 * Math.min(v.filter(q => q <= x + 1e-9).length, v.filter(q => q >= x - 1e-9).length) / 120;
    return [N.fdis.mean - m, N.fdis.sd - sd, N.fdis.p - Math.min(1, p), sd]; });
  expect(Math.abs(r[0])).toBeLessThan(4 * r[3] / Math.sqrt(20000)); expect(Math.abs(r[1])).toBeLessThan(.02 * r[3] + .002); expect(Math.abs(r[2])).toBeLessThan(.02);
});

test('the new tools fit a phone', async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: 390, height: 844 });
  for (const k of ['counts', 'functional']) { await page.evaluate(k => UG_TRY[k](), k); await expect(page.locator('.slmain').first()).toBeVisible({ timeout: 60_000 }); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390); }
});
