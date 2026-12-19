// Methodological validation (v1.61): every design scenario in validation/scenarios.json goes through the test guide,
// which must recommend the method a statistician would choose for that design, and give the warnings the scenario asks for.
import { test, expect } from './_app.mjs';
import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync(new URL('../../validation/scenarios.json', import.meta.url), 'utf8')).scenarios;

test('the test guide recommends the right method for every design scenario', async ({ app }) => {
  const { page } = app;
  const results = await page.evaluate(S => S.map(sc => {
    state.testGuide = { goal: '', outcome: '', ng: '', design: '', aim: '', rtype: '', tdesign: '', mout: '', mstruct: '', src: 'paste', t: {}, ds: '', c: {}, ...sc.answers, t: { ...sc.inputs } };
    TG.res = null; go('testguide');
    const c = tgCfg(), scn = tgScenario(c), plan = String(tgPlanBase(scn, c) || '').replace(/<[^>]+>/g, '');
    if (sc.check === 'scenario') return { id: sc.id, got: scn, why: '', plan };
    tgCheck(); const r = TG.res && TG.res.rec;
    return { id: sc.id, got: r ? r.id : 'no recommendation: ' + (document.getElementById('tgOut')?.innerText || '').slice(0, 120), why: r ? r.why.join(' ').replace(/<[^>]+>/g, '') : '', plan };
  }), S);
  const problems = [];
  for (const [i, sc] of S.entries()) {
    const r = results[i];
    if (r.got !== sc.expect) problems.push(`${sc.id}: recommended ${r.got}, expected ${sc.expect} (${sc.expect_label})`);
    for (const w of sc.why_contains) if (!r.why.includes(w)) problems.push(`${sc.id}: the reasons do not mention “${w}”`);
    for (const w of sc.plan_contains) if (!r.plan.includes(w)) problems.push(`${sc.id}: the plan does not mention “${w}”`);
  }
  expect(problems).toEqual([]);
});

test('the Validation page and its report show the method registry', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => go('validation'));
  await expect(page.locator('#valMethods')).toBeVisible({ timeout: 60000 });
  const n = await page.evaluate(() => FC_METHODS.methods.length);
  await expect(page.locator('#valMethods + .card details.valcase')).toHaveCount(n);
  const report = await page.evaluate(() => valMethodsReport());
  expect(report).toContain('<h2>Method registry</h2>');
  expect((report.match(/<tr><td>/g) || []).length).toBe(n);
});
