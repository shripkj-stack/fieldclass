// v1.66: every result shows how far each of its methods is checked (the status ladder, linking to the method card),
// and a multiple-testing note when several tests were run on the same dataset version.
import { test, expect } from './_app.mjs';

test('a result shows the status of its method and links to the method card', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => go('stats'));
  await (await page.evaluate(() => slOpen('desc')), page).fill('#statvals', '12, 15, 9, 22, 18, 11, 14');
  await page.evaluate(() => calcStats());
  const badge = page.locator('#content .fclevel').first();
  await expect(badge).toBeVisible();
  const { level, want, green } = await page.evaluate(() => { const b = document.querySelector('#content .fclevel'), m = FC_METHODS.methods.find(x => x.id === 'descriptive');
    return { level: Number(b.dataset.level), want: m.level, green: /ok-soft/.test(b.getAttribute('style') || '') }; });
  expect(level).toBe(want);
  expect(green).toBe(level >= 4);   // nothing green below level 4
  await badge.click();
  await expect(page.locator('#valm_descriptive')).toHaveAttribute('open', '');
  await expect(page.locator('#valm_descriptive')).toContainText(`level ${want} of 5`);
});

test('several tests on one dataset version bring a multiple-testing note with Holm and BH', async ({ app }) => {
  const { page } = app;
  const id = await page.evaluate(() => { const L = GLM_EX.trim().split('\n').map(l => l.split('\t')), d = { id: Date.now(), name: 'Larvae survey', columns: L[0], rows: L.slice(1), schema: {} };
    ensureSchema(d); state.datasets.push(d); save(); return d.id; });
  await page.evaluate(() => { glmExample(); go('models'); });
  await page.evaluate(id => { const s = document.getElementById('xads_glmText'); s.value = String(id); xaDsLoad('glmText'); }, id);
  await page.evaluate(() => glmRun());
  await expect.poll(() => page.evaluate(() => (state.analyses || []).filter(a => a.kind === 'glm').length), { timeout: 30000 }).toBe(1);
  // one result on these data: no note
  await expect(page.locator('#content .fcmult')).toHaveCount(0);
  // two earlier tests on the same dataset version (as the test guide leaves them), then the model again; the model's
  // likelihood-ratio tests are not counted (it records no p-value), and a normality check is not a test of the question
  await page.evaluate(() => { const g = state.analyses.filter(a => a.kind === 'glm').at(-1);
    state.analyses.unshift({ id: 'earlier1', at: g.at - 2000, kind: 'tt', title: 'Earlier t-test', methods: ['t-test-two-sample'], data: { ...g.data }, results: [], spec: { checks: [['p (two-sided)', 'p', 0.02, RX_CHECK_P]] } },
      { id: 'earlier2', at: g.at - 1000, kind: 'mw', title: 'Earlier Mann–Whitney test', methods: ['mann-whitney'], data: { ...g.data }, results: [], spec: { checks: [['Shapiro–Wilk p (residuals)', 'p', 0.4, RX_CHECK_P], ['p', 'p', 0.03, RX_CHECK_P]] } }); });
  await page.evaluate(() => glmRun());
  await expect(page.locator('#content .fcmult')).toContainText('You have run 2 tests on this dataset');
  await page.locator('#content .fcmult button', { hasText: 'Show adjusted p-values' }).click();
  await expect(page.locator('#content .fcmult table')).toContainText('Holm');
  await page.locator('#content .fcmult button', { hasText: 'Add Holm' }).click();
  expect(await page.evaluate(() => RX_LAST.glm.methods.text)).toMatch(/2 hypothesis tests were carried out on the same data; their p-values were adjusted for multiple testing with Holm/);
});

test('the test guide asks for the experimental unit and warns of pseudoreplication', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { go('testguide'); });
  await page.evaluate(() => { tgSet('goal', 'groups'); tgSet('outcome', 'meas'); tgSet('ng', '2'); tgSet('design', 'ind'); });
  await expect(page.locator('#content')).toContainText('What was given the treatment, or sampled independently?');
  await expect(page.locator('#content .tgunit')).toHaveCount(0);
  await page.locator('#content .tgchip', { hasText: 'A larger unit' }).click();
  await expect(page.locator('#content .tgunit')).toContainText('Likely pseudoreplication');
  await page.locator('#content .tgunit button', { hasText: 'Use a mixed model instead' }).click();
  expect(await page.evaluate(() => tgCfg().design)).toBe('nested');
  await expect(page.locator('#content')).toContainText(/mixed model/i);
});

test('the test guide asks about factors, effort, blocks and dependence for a model (v1.67)', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { go('testguide'); tgSet('goal', 'model'); tgSet('mout', 'count'); tgSet('mstruct', 'none'); });
  for (const q of ['What explains the outcome?', 'Was the effort the same for every count?', 'Were the treatments laid out in blocks?', 'Were observations made close together in space or time?'])
    await expect(page.locator('#content')).toContainText(q);
  await page.locator('#content .tgchip', { hasText: 'Two or more factors' }).click();
  await page.locator('#content .tgchip', { hasText: 'different trap-nights' }).click();
  await page.locator('#content .tgchip', { hasText: 'A sequence in time' }).click();
  await expect(page.locator('#content')).toContainText('offset');
  await expect(page.locator('#content')).toContainText('FieldClass does not model this yet');
  await page.locator('#content button', { hasText: 'Open Linear models' }).click();
  expect(await page.evaluate(() => current)).toBe('models');
});
