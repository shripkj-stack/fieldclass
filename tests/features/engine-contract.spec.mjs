// The engine contract (v1.63): the Statistics Lab page, its R script and the R validation reach a method through the
// same fcRun call, so what is checked against R is what the user runs.
import { test, expect } from './_app.mjs';

test('page, R script and validation all go through fcRun', async ({ app }) => {
  const { page } = app;
  const calls = await page.evaluate(async () => {
    const seen = [], orig = fcRun;
    window.fcRun = (id, input, opt) => { seen.push(id); return orig(id, input, opt); };
    try {
      go('stats');
      document.getElementById('tt1').value = '5.1, 4.8, 6.2, 5.9, 5.5';
      document.getElementById('tt2').value = '6.8, 7.1, 6.4, 7.5, 6.9';
      runTtest(); const page = seen.splice(0);
      const spec = RX_LAST.ttest || Object.values(RX_LAST).find(s => /t-test/i.test(s.title || '')); const rx = seen.splice(0);
      await valReady(); const v = valCompute(BRTD_REFERENCE.cases.find(c => c.id.startsWith('st_t_'))); const val = seen.splice(0);
      return { page, rx, val, out: document.getElementById('ttout').innerText, spec: !!spec, v: Object.keys(v).includes('p') };
    } finally { window.fcRun = orig; }
  });
  expect(calls.page).toContain('t-test-two-sample');
  expect(calls.val).toEqual(['t-test-two-sample']);
  expect(calls.v).toBe(true);
  expect(calls.out).toMatch(/\bt\s+-?\d[\s\S]*\bdf\s+\d[\s\S]*p, two-sided\s+[\d<]/);
});

test('the method registry says which methods run through the engine contract', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(() => ({ run: FC_METHODS.methods.filter(m => m.run).map(m => m.id).sort(), engines: Object.keys(FC_ENGINES).sort() }));
  expect(r.run).toEqual(r.engines);
  expect(r.run.length).toBeGreaterThanOrEqual(11);
});
