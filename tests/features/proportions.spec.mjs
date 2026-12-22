// v1.67: the interval for a proportion. Wilson score is the default; Clopper–Pearson stays available; the R script and
// the methods text follow the choice. Expected values from R: prop.test(17, 40, p = 0.5, correct = FALSE)$conf.int and
// binom.test(17, 40)$conf.int.
import { test, expect } from './_app.mjs';

test('two categories get a Wilson interval by default, with Clopper–Pearson available', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => go('stats'));
  await page.evaluate(() => slOpen('gof'));
  await page.fill('#gofText', 'Male, 17, 1\nFemale, 23, 1');
  await page.evaluate(() => runGof());
  const out = page.locator('#gofout');
  await expect(out).toContainText('Wilson score');
  await expect(out).toContainText('0.2851 to 0.578');          // Wilson 95% CI (R: 0.2851, 0.5780)
  await expect(out).toContainText('Clopper–Pearson exact interval for comparison: 0.2704 to 0.5911');
  expect(await page.evaluate(() => rxGof().body.join('\n'))).toContain('correct = FALSE');
  expect(await page.evaluate(() => RXM.gof().t)).toContain('Wilson score interval');
  await page.selectOption('#gofCI', 'cp');
  await page.evaluate(() => runGof());
  await expect(out).toContainText('(Clopper–Pearson exact) 0.2704 to 0.5911');
  expect(await page.evaluate(() => rxGof().checks.map(c => c[1]).join(' '))).toContain('bt$conf.int[1]');
});
