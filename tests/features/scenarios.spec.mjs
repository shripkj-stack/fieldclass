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
    const c = tgCfg(), scn = tgScenario(c), plan = String(tgPlan(scn, c) || '').replace(/<[^>]+>/g, '');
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
  await expect(page.locator('#valRegistry')).toBeVisible({ timeout: 60000 });
  const n = await page.evaluate(() => FC_METHODS.methods.length);
  await expect(page.locator('#valRegistry + .card details.valcase')).toHaveCount(n);
  const report = await page.evaluate(() => valMethodsReport());
  expect(report).toContain('<h2>Method registry</h2>');
  expect((report.match(/<tr><td>/g) || []).length).toBe(n);
});

test('questions about diversity, numbers of animals and meta-analysis lead to the page of the method', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { state.testGuide = null; go('testguide'); });
  const main = page.locator('#content');
  const press = n => main.getByRole('button', { name: n }).first().click();
  await press(/How many animals are there/);
  await expect(main).not.toContainText('Recommendation');
  await press(/Catch, mark and release/); await press(/^Hardly/); await press(/^Twice/);
  await expect(main).toContainText('Lincoln–Petersen with Chapman’s correction');
  // an earlier answer that changes takes the later questions with it
  await press(/^Yes/); await expect(main).not.toContainText('Recommendation');
  await press(/How many animals there are/); await expect(main).toContainText('Jolly–Seber model');
  // every method opens on its own page, and on its own part of the page
  const got = await page.evaluate(() => { const r = {}; for (const id of Object.keys(FG_TEXT)) { if (id.startsWith('meta')) continue; tgOpenField(id); r[id] = document.getElementById('tlTitle').textContent + ' / ' + (document.querySelector('.tlsub .active')?.textContent || ''); } return r; });
  expect(got).toMatchObject({ 'diversity-indices': 'Diversity indices / ', 'hill-numbers': 'Rarefaction & extrapolation / ', 'similarity-indices': 'Compare communities / ', 'multivariate-groups': 'Many sites: cluster & ordination / ', 'incidence-richness': 'Richness & accumulation / ', 'mark-recapture-closed': 'Mark–recapture & removal / Two samples (Chapman)', schnabel: 'Mark–recapture & removal / Several samples (Schnabel)', removal: 'Mark–recapture & removal / Removal', cjs: 'Mark–recapture & removal / Survival (CJS)', popan: 'Mark–recapture & removal / Size and arrivals (POPAN)', 'distance-sampling': 'Distance sampling / ', 'n-mixture': 'Repeated counts / ', occupancy: 'Occupancy & detection / ' });
  await page.evaluate(() => tgOpenField('meta-random-effects'));
  await expect(page.locator('#metaModel')).toHaveValue('reml'); await expect(page.locator('#metaKH')).toHaveValue('yes');
});
