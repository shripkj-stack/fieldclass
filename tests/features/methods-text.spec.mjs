// v1.68: the methods text a user sees. In v1.66–1.67 the multiple-testing and analysis-plan sentences were written to
// a field nothing displayed (methods.t instead of methods.text), and the history had no Methods button. These tests
// read the dialog and the exported R script, not the internal field.
import { test, expect } from './_app.mjs';

const dialog = page => page.locator('#rxMethText');
const run = page => page.evaluate(() => { go('stats'); document.querySelector('#gofText').value = 'Male, 17, 1\nFemale, 23, 1'; runGof(); });

test('the analysis-plan sentence is in the methods dialog, the R script and the history', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { const at = Date.now() - 1000; let p = fcPlanNew('Sex ratio 2026', '', '', at); p = fcPlanEdit(p, { items: [{ id: 'a', question: 'Is the ratio 1:1?', method: 'goodness-of-fit' }] }); state.analysisPlans = [fcPlanLock(p, at)]; });
  await run(page);
  await page.evaluate(() => rxMethodsOpen('gof'));
  await expect(dialog(page)).toHaveValue(/chi-square goodness-of-fit test[\s\S]*This analysis was specified in advance in the analysis plan “Sex ratio 2026”/);
  await page.evaluate(() => tCloseModal());
  expect((await page.evaluate(() => rxScript(RX_LAST.gof))).replace(/\n# /g, ' ')).toContain('specified in advance in the analysis plan');
  await page.evaluate(() => go('history'));
  await page.locator('#content button', { hasText: 'Methods' }).first().click();
  await expect(dialog(page)).toHaveValue(/specified in advance/);
  expect((await dialog(page).inputValue()).match(/specified in advance/g).length).toBe(1);
});

test('adding a multiple-testing adjustment changes the methods text the user sees, once', async ({ app }) => {
  const { page } = app;
  await run(page);
  await page.evaluate(() => { const d = { ds: 'x', name: 'X', v: 1, hash: 'h', how: 'dataset' }, r = RX_LAST.gof._rec; r.data = d;
    state.analyses = [{ id: 'e1', at: 1, kind: 'tt', title: 'Earlier t-test', methods: [], data: d, results: [], spec: { checks: [['p', 'p', 0.02]] } }, r]; });
  for (const m of ['holm', 'BH']) await page.evaluate(m => fcMultAdd('gof', m), m);
  const t = await dialog(page).inputValue();
  expect(t).toContain('chi-square goodness-of-fit test');
  expect(t).toContain('Benjamini–Hochberg');
  expect(t.match(/adjusted for multiple testing/g).length).toBe(1);
});
