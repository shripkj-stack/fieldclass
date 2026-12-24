// v1.78: enzyme kinetics and growth curves; the button that opens the narrow side menu.
import { test, expect, axe } from './_app.mjs';

const run = (page, kind, text, set = {}) => page.evaluate(([k, t, s]) => { go('biology'); bioSetTab(k); const p = CV_K[k].p; Object.assign(bioInputs, { [p + 'Text']: t, [p + 'Model']: 'best', [p + 'Err']: 'add' }); CV_K[k].keys.forEach(x => delete bioInputs[x]); Object.assign(bioInputs, s); cvPage(k); return cvRun(k); }, [kind, text, set]);
const PURO = 'Conc (ppm), Rate (counts/min), State\n' + [[.02, 76, 47, .06, 97, 107, .11, 123, 139, .22, 159, 152, .56, 191, 201, 1.1, 207, 200].reduce((a, v, i, z) => i % 3 ? a : a + `${v}, ${z[i + 1]}, treated\n${v}, ${z[i + 2]}, treated\n`, ''), [.02, 67, 51, .06, 84, 86, .11, 98, 115, .22, 131, 124, .56, 144, 158].reduce((a, v, i, z) => i % 3 ? a : a + `${v}, ${z[i + 1]}, untreated\n${v}, ${z[i + 2]}, untreated\n`, ''), '1.1, 160, untreated'].join('');

test('enzyme with an inhibitor: the example', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.enzyme()); const o = page.locator('#ezOut');
  await expect(o.locator('.slmain')).toContainText('is 46.7 µmol/min (95% interval 45.8 to 47.6)'); await expect(o).toContainText('competitive inhibition with Ki = 1.79 mM');
  await expect(o).toContainText('Double-reciprocal plot'); await expect(o.locator('svg[role=img]')).toHaveCount(2); expect(await axe(page, '#content')).toEqual([]);
  // another choice of the inhibitor changes the list of curves; Reset empties the tool
  await page.selectOption('#ezI', '-1'); await expect(page.locator('[data-bio=ezModel]')).toContainText('Michaelis–Menten');
  await page.locator('.fcreset').first().click(); await expect(page.locator('#bta_ezText')).toHaveValue(''); await expect(o).toHaveText('');
});

test('enzyme: Puromycin groups as in R, and refusals in plain words', async ({ app }) => {
  const { page } = app; const o = page.locator('#ezOut');
  await run(page, 'enzyme', PURO, { ezModel: 'mm' }); await expect(o).toContainText('F = 24.14, df = 2 and 19'); await expect(o).toContainText('213'); await expect(o).toContainText('0.0641');
  await run(page, 'enzyme', 'S,Rate\n1,2\n2,4\n3,6.1\n4,8\n5,10\n6,12.1\n7,14\n8,16'); await expect(o).toContainText('Higher concentrations of substrate are needed');
  await run(page, 'enzyme', 'S,Rate\n1,2\n2,4\n-3,6\n4,8\n5,9\n6,10'); await expect(o).toContainText('below 0 in row 3');
  await run(page, 'enzyme', 'S,Rate\n0,0\n1,9\n2,15\n4,21\nx,3\n8,27\n16,31\n32,33', { ezErr: 'mult' }); await expect(o).toContainText('1 row without all values was left out (row 5)'); await expect(o).toContainText('1 row with 0 was left out');
  await run(page, 'enzyme', 'S,Rate\n4,30\n6,33\n8,35\n12,36.5\n16,37.4\n24,38.6\n32,38.7', { ezModel: 'mm' }); await expect(o).toContainText('All concentrations are above Km');
  await run(page, 'enzyme', 'S,<img src=x onerror=alert(1)>,Rate\n' + [1, 2, 4, 8, 16].flatMap(s => [0, 5].map(i => `${s},${i},${(40 * s / (3 * (1 + i / 4) + s) + s % 3 * .1).toFixed(2)}`)).join('\n'), { ezX: '0', ezI: '1', ezY: '2' }); await expect(o.locator('.slmain')).toBeVisible(); expect(await o.locator('img').count()).toBe(0);
});

test('growth: the example, weights, numbers and an unfinished curve', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.growth()); const o = page.locator('#gwOut');
  await expect(o.locator('.slmain')).toHaveText('Growth levels off at about 99.1 cm (Female) and 80.8 cm (Male).'); await expect(o).toContainText('F = 67.75, df = 3 and 48'); await expect(o).toContainText('Growth performance index'); expect(await axe(page, '#content')).toEqual([]);
  const cells = Array.from({ length: 13 }, (_, h) => `${h},${(50 / (1 + Math.exp(-.8 * (h - 6))) * (1 + .02 * (h % 3 - 1))).toFixed(2)}`).join('\n');
  await run(page, 'growth', 'Hour,Cells\n' + cells, { gwMeas: 'number' }); await expect(o).toContainText('Shortest doubling time'); await expect(o).toContainText('The shaded area is the 95% interval');
  await run(page, 'growth', 'Age,Length\n1,5\n2,10.1\n3,15\n4,19.9\n5,25\n6,30.1\n7,35', { gwMeas: 'length' }); await expect(o).toContainText(/do not begin to level off|do not determine the curve|reaches only|no end on one side/);
});

test('the report of the growth rate from counts is not that of the growth curve', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.growth()); await expect(page.locator('#gwOut .slmain')).toBeVisible(); expect(await page.evaluate(() => RXM.growthcurve().t)).toContain('von Bertalanffy');
  const keys = await page.evaluate(() => Object.keys(RXM)); expect(new Set(keys).size).toBe(keys.length); expect(await page.evaluate(() => { bioSetTab('population'); return String(RXM.growth); })).not.toContain('CV_K');
});

test('the narrow side menu: the button that opens it is visible, not covered, and works', async ({ app }) => {
  const { page } = app; const b = page.locator('#sbToggle');
  await b.click(); await expect(page.locator('html')).toHaveClass(/sb-collapsed/); const r = await b.boundingBox(), n = await page.locator('.sidebar button[data-page=home]').boundingBox();
  expect(r.height).toBeGreaterThanOrEqual(30); expect(r.y + r.height).toBeLessThanOrEqual(n.y);
  await page.mouse.click(r.x + r.width / 2, r.y + r.height / 2); await expect(page.locator('html')).not.toHaveClass(/sb-collapsed/); await expect(page.locator('.brandtext')).toBeVisible();
});
