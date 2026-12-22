// v1.67: a locked analysis plan on the Analysis history page; results on its dataset are marked planned or
// exploratory, the methods text says so, a locked version cannot be edited, and a new version needs a reason.
import { test, expect } from './_app.mjs';

test('a locked plan marks results planned or exploratory and cannot be changed silently', async ({ app }) => {
  const { page } = app;
  const id = await page.evaluate(() => { const L = GLM_EX.trim().split('\n').map(l => l.split('\t')), d = { id: Date.now(), name: 'Larvae survey', columns: L[0], rows: L.slice(1), schema: {} };
    ensureSchema(d); state.datasets.push(d); save(); return String(d.id); });
  await page.evaluate(() => go('history'));
  await page.locator('#content button', { hasText: '+ New plan' }).click();
  await page.fill('#apTitle', 'Larval counts 2026');
  await page.selectOption('#apDs', id);
  await page.fill('#apAim', 'Counts differ between habitats');
  await page.locator('#content button', { hasText: '+ Planned analysis' }).click();
  await page.locator('#apItems [data-k="question"]').first().fill('Counts by habitat');
  await page.locator('#apItems [data-k="method"]').first().selectOption('kruskal-wallis');
  await page.locator('#content button', { hasText: 'Lock version 1' }).click();
  await page.locator('#appMsg button', { hasText: 'Lock the plan' }).click();
  await expect(page.locator('#content')).toContainText('🔒 intact');
  await expect(page.locator('#apItems [data-k="question"]').first()).toBeDisabled();
  // a GLM on the plan's dataset: not in the plan, so exploratory
  await page.evaluate(() => { glmExample(); go('models'); });
  await page.evaluate(id => { const s = document.getElementById('xads_glmText'); s.value = id; xaDsLoad('glmText'); }, id);
  await page.evaluate(() => glmRun());
  await expect(page.locator('#content .fcplan')).toContainText('Exploratory');
  expect(await page.evaluate(() => RX_LAST.glm.methods.text)).toMatch(/This analysis was exploratory: it was not part of the analysis plan “Larval counts 2026” \(version 1, locked on/);
  // a new version that adds the GLM needs a reason; then the GLM is planned
  await page.evaluate(() => go('history'));
  await page.locator('#content button', { hasText: 'Start a new version' }).click();
  await page.locator('#content button', { hasText: '+ Planned analysis' }).click();
  await page.locator('#apItems [data-k="method"]').nth(1).selectOption('glm');
  await page.locator('#content button', { hasText: 'Lock version 2' }).click();
  await page.locator('#appMsg button', { hasText: 'Lock the plan' }).click();
  await expect(page.locator('#appMsg')).toContainText('Say why the plan changed');
  await page.locator('#appMsg button').first().click();
  await page.fill('#apReason', 'Counts are overdispersed; a GLM was added after the pilot');
  await page.locator('#content button', { hasText: 'Lock version 2' }).click();
  await page.locator('#appMsg button', { hasText: 'Lock the plan' }).click();
  await expect(page.locator('#content')).toContainText('version 2 locked');
  await page.evaluate(() => { go('models'); glmRun(); });
  await expect(page.locator('#content .fcplan')).toContainText('Planned');
  // tampering with a locked version shows on the history page
  await page.evaluate(() => { state.analysisPlans[0].versions[0].items[0].method = 'anova-one-way'; go('history'); });
  await expect(page.locator('#content')).toContainText('version 1 changed after locking');
});
