// v1.66: the laboratory calculators in the page: percentage solutions, pH and buffers, dissolved oxygen, and the
// dilution and temperature checks that refuse impossible inputs.
import { test, expect } from './_app.mjs';

test('laboratory calculators give hand-checked answers and refuse impossible inputs', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { go('biology'); bioSetTab('lab'); });
  const set = (k, v) => page.evaluate(([k, v]) => { const e = document.querySelector(`[data-bio="${k}"]`); e.value = v; }, [k, v]);
  await set('pcP', '0.9'); await set('pcV', '500'); await set('pcMW', '58.44');
  await page.evaluate(() => pctRun());
  await expect(page.locator('#pctOut')).toContainText('Solute: 4.5 g');
  await expect(page.locator('#pctOut')).toContainText('0.154');
  await set('phK', '7.21'); await set('phT', '7.21'); await set('phC', '100'); await set('phV', '500');
  await page.evaluate(() => phRun());
  await expect(page.locator('#phOut')).toContainText('25 mmol acid form');
  await set('doT', '20'); await set('doS', '0'); await set('doH', '0'); await set('doM', '4.546');
  await page.evaluate(() => doRun());
  await expect(page.locator('#doOut')).toContainText('9.09 mg/L');
  await expect(page.locator('#doOut')).toContainText('50.0% saturation');
  await set('c1', '0.5'); await set('v1', ''); await set('c2', '10'); await set('v2', '100');
  await page.evaluate(() => c1v1Run());
  await expect(page.locator('#c1v1Out')).toContainText('cannot');
  await set('doT', '45');
  await page.evaluate(() => doRun());
  await expect(page.locator('#doOut')).toContainText('0–40 °C');
});
