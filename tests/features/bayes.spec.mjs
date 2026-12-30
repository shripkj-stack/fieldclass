// v2.1: Bayesian tests beside the ordinary ones, proportions, and the Bayesian section of the Meta-Analysis Studio.
import { test, expect, axe } from './_app.mjs';
const open = (page, k) => page.evaluate(k => { go('stats'); slOpen(k); }, k);

test('t-test, pairs and correlation: a button on the same data; prior and direction change the answer as they should', async ({ app }) => {
  const { page } = app; await open(page, 'two'); await page.locator('[data-exkey=tt1]').click(); const out = page.locator('#ttout'), run = () => page.getByRole('button', { name: 'Bayesian t-test', exact: true }).click();
  await run(); await expect(out.locator('.slmain')).toHaveText('Mean seedling height (cm) was higher for Compost (43.1) than for Cow dung (33.0).'); await expect(out).toContainText('201 times more likely with a difference'); await expect(out).toContainText('the conclusion is the same for all of them'); await expect(out.locator('tr.byused')).toContainText('Medium (0.707) (used here)');
  await page.locator('[data-sl=two] .byopts summary').click(); await page.selectOption('#by_two_side', '1'); await run(); await expect(out).toContainText('401 times more likely with a higher mean for Compost'); await page.selectOption('#by_two_side', '-1'); await run(); await expect(out.locator('.slmain')).toContainText('The data speak against a higher mean for Cow dung');
  // few data
  await page.selectOption('#by_two_side', '0'); await page.fill('#tt1', '5.1, 6.2, 7.4, 5.6, 5.9, 6.0'); await page.fill('#tt2', '4.8, 5.0, 6.1, 5.2, 5.6, 4.9'); await run(); await expect(out).toContainText('It stays open');
  await page.fill('#tt1', '5.1, 6.2, 7.3, 6.4, 5.9, 6.8'); await run(); await expect(out).toContainText('the conclusion changes with the prior');
  await page.fill('#tt2', '4, 4, 4'); await page.fill('#tt1', '4, 4'); await run(); await expect(out).toContainText('no spread'); expect(await out.locator('.rxbar').count()).toBe(0);
  await open(page, 'corr'); await page.locator('[data-exkey=corrx]').click(); await page.getByRole('button', { name: 'Bayesian correlation', exact: true }).click(); await expect(page.locator('#corrout .slmain')).toHaveText('Seedlings per m² tended to increase as Soil moisture (%) increased.'); await expect(page.locator('#corrout')).toContainText('1198 times');
  await page.fill('#corry', '1,2,3,4,5,6,7,8,9,10,11,12'); await page.fill('#corrx', '1,2,3,4,5,6,7,8,9,10,11,12'); await page.getByRole('button', { name: 'Bayesian correlation', exact: true }).click(); await expect(page.locator('#corrout')).toContainText('exactly 1 or −1');
  // methods text and script name the prior
  await open(page, 'paired'); await page.locator('[data-exkey=pr1]').click(); await page.getByRole('button', { name: 'Bayesian paired t-test', exact: true }).click(); const s = await page.evaluate(() => [RX_LAST.bayespaired.methods.text || JSON.stringify(RX_LAST.bayespaired.methods), rxScript(RX_LAST.bayespaired)]); expect(s[0]).toContain('Cauchy prior with scale 0.707'); expect(s[0]).toContain('Rouder'); expect(s[1]).toContain('ttestBF(g1, g2, paired = TRUE');
});

test('proportions: one, two, earlier data, a fixed value, wrong numbers', async ({ app }) => {
  const { page } = app; await open(page, 'prop'); const out = page.locator('#propout'), run = () => page.locator('[data-sl=prop] .slrun button').click();
  await run(); await expect(out).toContainText('Give the numbers of group 1'); await expect(page.locator('#prOwn')).toBeHidden();
  await page.fill('#prx1', '0'); await page.fill('#prn1', '12'); await page.selectOption('#prPrior', 'jeff'); await run(); await expect(out.locator('.slmain')).toHaveText('The proportion with the event is about 1.8%.');
  await page.fill('#prp0', '25'); await run(); await expect(out).toContainText('Bayes factor'); await page.fill('#prx1', '13'); await run(); await expect(out).toContainText('two whole numbers'); await page.fill('#prx1', '2.5'); await run(); await expect(out).toContainText('two whole numbers');
  await page.locator('[data-exkey=prx1]').click(); await page.selectOption('#prPrior', 'own'); await expect(page.locator('#prOwn')).toBeVisible(); await run(); await expect(out).toContainText('Give the numbers of the earlier data'); await page.fill('#prx0', '12'); await page.fill('#prn0', '30'); await run(); await expect(out).toContainText('beta(13, 19)'); await expect(out).toContainText('count as much as your own');
  await page.selectOption('#prPrior', 'flat'); await run(); await expect(out.locator('.slmain')).toHaveText('The proportion with germination was higher for With smoke (67.5%) than for Without smoke (42.2%).'); await expect(out).toContainText('7.20');
  await page.locator('[data-sl=prop] .slnames summary').click(); await page.fill('#sl_prop_a', '<img src=x>'); await run(); expect(await out.locator('img').count()).toBe(0);
});

test('the Meta-Analysis Studio: priors, few studies, effects in their own unit, changed data', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('meta'); fsShow('bayes'); }); await expect(page.locator('#byMetaSetup')).toContainText('at least two effects');
  await page.evaluate(() => exMetaLoad()); await page.waitForTimeout(150); const out = page.locator('#byMetaOut'), run = () => page.getByRole('button', { name: 'Run the Bayesian meta-analysis' }).click();
  await run(); await expect(out.locator('.slmain')).toContainText('The studies together show an effect: Hedges’ g'.replace('’', "'")); await expect(out).toContainText('No prior: REML, Knapp–Hartung'); await expect(out).not.toContainText('Bayes factor for an effect'); await expect(out.locator('.rxbar')).toHaveCount(1); await expect(out).toContainText('Bayesian random-effects meta-analysis · level');
  await expect(page.locator('#byMSdBox')).toBeHidden(); await page.selectOption('#byMMu', 'norm'); await expect(page.locator('#byMSdBox')).toBeVisible(); await run(); await expect(out).toContainText('Bayes factor for an effect');
  // left and opened again: the result is still there; other data: it is gone
  await page.evaluate(() => { go('home'); go('meta'); fsShow('bayes'); }); await expect(out.locator('.slmain')).toBeVisible(); await expect(out.locator('.rxbar')).toHaveCount(1);
  await page.evaluate(() => { state.metaStudies.length = 3; save(); renderMetaTable(); }); await expect(out).toBeEmpty(); await page.selectOption('#byMTau', 'uni'); await run(); await expect(out).toContainText('fewer than 5 studies'); await page.selectOption('#byMTau', 'hn:0.5'); await run(); await expect(out).toContainText('fewer than 5 studies the result depends clearly on the prior');
  await page.evaluate(() => { state.metaStudies.forEach((r, i) => { r.measure = 'MD'; r.yi = 12 + 5 * i; r.vi = 9; }); save(); renderMetaTable(); }); await expect(page.locator('#byMetaSetup')).toContainText('a unit of their own'); await expect(page.locator('#byMTau')).toHaveValue('own'); await expect(page.locator('#byMMu')).toHaveValue('flat'); /* the prior for ratios does not stay */ await run(); await expect(out).toContainText('Give the scale of the prior'); await page.fill('#byMScale', '8'); await run(); await expect(out).toContainText('mean difference 17'); await expect(out).toContainText('Half-normal 16');
  await page.selectOption('#byMMu', 'norm'); await run(); await expect(out).toContainText('Give the standard deviation'); await page.fill('#byMSd', '10'); await run(); await expect(out).toContainText('Bayes factor for an effect');
});

test('accessible, and fits a phone', async ({ app }) => {
  const { page } = app; for (const w of [1280, 360]) { await page.setViewportSize({ width: w, height: 800 }); for (const [k, ex, fn] of [['two', 'tt1', 'runBayesT'], ['prop', 'prx1', 'runBayesProp']]) { await open(page, k); await page.evaluate(([ex, fn]) => { exStats(ex); window[fn](); document.querySelectorAll('.byopts').forEach(d => { d.open = true; }); }, [ex, fn]); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); expect(await axe(page), k + w).toEqual([]); }
    await page.evaluate(async () => { state.metaStudies = []; go('meta'); await exMetaLoad(); await new Promise(r => setTimeout(r, 150)); fsShow('bayes'); runBayesMeta(); }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); expect(await axe(page), 'meta' + w).toEqual([]); }
});
