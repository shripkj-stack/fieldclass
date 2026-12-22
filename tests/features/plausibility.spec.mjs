// Scientific validation (v1.61): a correctly computed but implausible result is flagged on the page.
import { test, expect } from './_app.mjs';

test('length–weight: an exponent outside 2.5–3.5 is flagged, a usual one is not', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { go('biology'); bioSetTab('population'); tlShow(3); });
  const fit = async rows => { await page.fill('[data-bio="lwText"]', rows.map(([l, w]) => `${l}, ${w}`).join('\n')); await page.evaluate(() => lwRun()); };
  await fit([[10, 1.2], [12, 2.4], [14, 4.5], [16, 7.6], [18, 12.4], [20, 19]]); // b ≈ 4.4
  await expect(page.locator('#lwOut [data-plaus="lw-b-range"]')).toBeVisible();
  await fit([[10, 10.1], [12, 17.5], [14, 27.6], [16, 41.3], [18, 58.6], [20, 80.4]]); // b ≈ 3
  await expect(page.locator('#lwOut [data-plaus]')).toHaveCount(0);
});

test('meta-analysis: τ² at 0 with few studies is flagged', async ({ app }) => {
  const { page } = app;
  const html = await page.evaluate(() => fcPlausHTML(['meta-few-studies', 'meta-tau-zero'], { model: 'reml', k: 3, tau2: 0, kh: false }));
  expect(html).toContain('data-plaus="meta-few-studies"');
  expect(html).toContain('data-plaus="meta-tau-zero"');
  // the page itself: three studies with identical effects give τ² = 0
  await page.evaluate(() => { go('meta'); fsShow('model'); const arr = [{ yi: 0.3, vi: 0.04 }, { yi: 0.3, vi: 0.05 }, { yi: 0.3, vi: 0.06 }]; renderMetaOutput(metaFit(arr, 'reml', false, 1.96)); });
  await expect(page.locator('#metaOutput [data-plaus="meta-tau-zero"]')).toBeVisible();
  await expect(page.locator('#metaOutput [data-plaus="meta-few-studies"]')).toBeVisible();
});
