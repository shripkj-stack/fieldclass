// Review reproducibility (v1.62): provenance, likely duplicates, the change log, conflict resolution, versioned extraction,
// risk of bias, GRADE, the PRISMA audit trail and the Review Reproducibility Package.
import { test, expect, answer } from './_app.mjs';
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';

const RIS = [
  ['Jana, P.K.', '2022', 'Reproductive behaviour of Onychargia atrocyana in rice fields', '10.1000/abc.1'],
  ['Mallick, P.H.', '2021', 'Community structure of damselflies in Paschim Medinipur', '10.1000/abc.2'],
  ['Jana, P.K.', '2022', 'Reproductive behaviour of Onychargia atrocyana in rice fields', '10.1000/abc.1'], // exact duplicate
  ['Bhattacharya, T.', '2024', 'Oviposition host preference of a damselfly', ''],
].map(([a, y, t, d]) => `TY  - JOUR\nAU  - ${a}\nPY  - ${y}\nTI  - ${t}\nDB  - Scopus\n${d ? `DO  - ${d}\n` : ''}ER  - \n`).join('\n');

/** Files in a ZIP written by FieldClass (stored, not compressed). */
function unzip(buf) {
  const out = {}; let p = 0;
  while (buf.readUInt32LE(p) === 0x04034b50) {
    const size = buf.readUInt32LE(p + 18), nl = buf.readUInt16LE(p + 26), xl = buf.readUInt16LE(p + 28);
    const name = buf.slice(p + 30, p + 30 + nl).toString('utf8'), start = p + 30 + nl + xl;
    out[name] = buf.slice(start, start + size); p = start + size;
  }
  return out;
}

test('imports keep their provenance; likely duplicates are merged and counted in PRISMA', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => go('research'));
  await page.setInputFiles('input[type=file][data-onchange="importReferences(event)"]', { name: 'scopus_2026.ris', mimeType: 'text/plain', buffer: Buffer.from(RIS) });
  await page.locator('.tmodal [data-ok]').click();
  await expect.poll(() => page.evaluate(() => state.literature.length)).toBe(3);
  const s = await page.evaluate(() => ({ lit: state.literature.map(l => l.prov), b: state.importBatches }));
  expect(s.lit.length).toBe(3);
  expect(s.lit.every(p => p && p.file === 'scopus_2026.ris' && p.format === 'RIS')).toBe(true);
  expect(s.b.length).toBe(1);
  expect(s.b[0]).toMatchObject({ n: 4, added: 3, dup: 1, database: 'Scopus' });
  expect(s.b[0].skipped[0].rec).toBe(3);
  await expect.poll(() => page.evaluate(() => state.importBatches[0].sha256)).toBe(crypto.createHash('sha256').update(RIS).digest('hex'));
  // the duplicate skipped at import is an identified record and a removed duplicate
  let n = await page.evaluate(() => prismaCounts().n);
  expect(n.databases).toBe(4); expect(n.duplicates).toBe(1);

  // a likely duplicate: same paper, title written differently, no DOI
  await page.evaluate(() => { state.literature.push({ id: 9001, author: 'Mallick P H', year: '2021', title: 'Community-structure of Damselflies in Paschim Medinipur.', source: 'Google Scholar', prov: { manual: true, at: '2026-12-19', by: 'me' } }); save(); });
  await page.evaluate(() => go('review'));
  await page.getByRole('tab', { name: 'Duplicates' }).click();
  await expect(page.locator('#rvOut')).toContainText('Group 1');
  await page.locator('#rvOut button', { hasText: 'Keep this one' }).first().click();
  await answer(page, 'Merge');
  const m = await page.evaluate(() => ({ n: state.literature.length, merged: state.literature.flatMap(l => l.mergedFrom || []).length, trash: state.trash.length, groups: litFuzzyDuplicates(state.literature).length }));
  expect(m).toEqual({ n: 3, merged: 1, trash: 1, groups: 0 });
  n = await page.evaluate(() => prismaCounts().n);
  expect(n.databases).toBe(5); expect(n.duplicates).toBe(2);
});

test('the change log, conflict resolution and versioned extraction', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => {
    state.screenDual = { on: true, a: 'Pathik', b: 'Tanmay', me: 'a' };
    state.literature.push({ id: 1, author: 'A', year: '2020', title: 'First study of damselfly oviposition' }, { id: 2, author: 'B', year: '2021', title: 'Second study of damselfly oviposition' });
    save();
    state.screening.push({ id: 11, litId: 1, referenceTitle: 'First', stage: 'Title/Abstract', decision: 'Include', reviewer: 'a' }); save();
    state.screening.find(s => s.id === 11).decision = 'Exclude'; save();                       // a change of mind
    state.screening.push({ id: 12, litId: 1, referenceTitle: 'First', stage: 'Title/Abstract', decision: 'Include', reviewer: 'b' }); save();
    state.extractions.push({ id: 21, study: 'A (2020)', species: 'Ceriagrion' }); save();
    state.extractions.find(x => x.id === 21).species = 'Ceriagrion cerinorubellum'; save();
  });
  const log = await page.evaluate(() => state.reviewLog.filter(e => e.coll === 'screening').map(e => [e.act, e.by, e.detail.decision, e.detail.from && e.detail.from.decision]));
  expect(log).toEqual([['added', 'Pathik', 'Include', undefined], ['changed', 'Pathik', 'Exclude', 'Include'], ['added', 'Pathik', 'Include', undefined]]);
  const x = await page.evaluate(() => ({ v: state.extractions[0].version, old: state.extractionVersions.map(v => [v.version, v.data.species]) }));
  expect(x).toEqual({ v: 2, old: [[1, 'Ceriagrion']] });

  // resolve the conflict with a rationale
  await page.evaluate(() => go('review'));
  await page.getByRole('tab', { name: 'Screening & conflicts' }).click();
  await expect(page.locator('#rvOut')).toContainText('Conflicts between reviewers');
  await page.locator('#rvOut button', { hasText: 'Resolve' }).click();
  await page.selectOption('#tf_decision', 'Include');
  await page.selectOption('#tf_method', 'third');
  await page.fill('#tf_by', 'Dr. Mallick');
  await page.fill('#tf_rationale', 'Oviposition is reported in the abstract.');
  await page.click('#tModalForm button[type=submit]');
  const c = await page.evaluate(() => ({ final: scFinal('Title/Abstract').get('1'), res: state.screening.find(s => s.reviewer === 'consensus').resolution }));
  expect(c.final.decision).toBe('Include');
  expect(c.res).toMatchObject({ method: 'third', by: 'Dr. Mallick', a: { decision: 'Exclude' }, b: { decision: 'Include' } });

  // restore an earlier extraction version
  await page.getByRole('tab', { name: 'Extraction versions' }).click();
  await page.locator('#rvOut button', { hasText: 'History' }).click();
  await page.locator('#tModal button', { hasText: 'Restore' }).click();
  const r = await page.evaluate(() => ({ sp: state.extractions[0].species, v: state.extractions[0].version, n: state.extractionVersions.length }));
  expect(r).toEqual({ sp: 'Ceriagrion', v: 3, n: 2 });
});

test('risk of bias, GRADE from the meta-analysis, and the reproducibility package', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => {
    state.metaStudies = [['S1', 0.42, 0.04], ['S2', 0.31, 0.05], ['S3', 0.55, 0.03], ['S4', 0.12, 0.06], ['S5', 0.38, 0.02]].map(([study, yi, vi], i) => ({ id: i + 1, study, measure: 'SMD', yi, vi, se: Math.sqrt(vi), raw: { m1: 10 + i, sd1: 2, n1: 20, m0: 9, sd0: 2, n0: 20 } }));
    state.metaAnalysis = metaFit(state.metaStudies, 'reml', false, 1.959963984540054); save();
  });
  await page.evaluate(() => go('review'));
  await page.getByRole('tab', { name: 'Risk of bias' }).click();
  // RoB 2: two studies
  for (const [study, j] of [['S1', ['Low', 'Low', 'Low', 'Low', 'Low']], ['S2', ['Low', 'High', 'Low', 'Some concerns', 'Low']]]) {
    await page.locator('#rvOut button', { hasText: 'Assess a study' }).click();
    await page.fill('#tf_study', study);
    for (const [i, v] of j.entries()) await page.selectOption(`#tf_j_D${i + 1}`, v);
    await page.click('#tModalForm button[type=submit]');
  }
  const ov = await page.evaluate(() => state.robAssessments.map(a => a.overall));
  expect(ov).toEqual(['Low', 'High']);
  await expect(page.locator('#rvOut svg.rvrobsvg')).toHaveCount(2);
  expect(await page.evaluate(() => [rvRobOverall('robins', { D1: 'Low', D2: 'Moderate', D3: 'Low', D4: 'Low', D5: 'No information', D6: 'Low', D7: 'Low' }), rvRobOverall('cee', { 1: 'Low', 2: 'Medium', 3: 'Low', 4: 'Low', 5: 'Low', 6: 'Low', 7: 'Low' })])).toEqual(['No information', 'Medium']);

  // GRADE pre-filled from the current meta-analysis
  await page.getByRole('tab', { name: 'Certainty (GRADE)' }).click();
  await page.locator('#rvOut button', { hasText: 'pre-filled' }).click();
  await expect(page.locator('#tModal')).toContainText('Suggested:');
  await page.fill('#tf_outcome', 'Oviposition success');
  await page.click('#tModalForm button[type=submit]');
  const g = await page.evaluate(() => state.gradeAssessments[0]);
  expect(g.fromMeta).toBe(true);
  expect(g.k).toBe(5);
  expect(g.certainty).toBeTruthy();
  await expect(page.locator('#rvOut')).toContainText('Summary of findings');

  // one assessment with each of the other tools, so the robvis script draws all four
  await page.evaluate(() => {
    const all = (t, v) => Object.fromEntries(RV_ROB[t].domains.map((d, i) => [d[0], v[i % v.length]]));
    state.robAssessments.push({ id: 801, tool: 'robins', study: 'S3', judg: all('robins', ['Low', 'Moderate', 'Serious']), overall: 'Serious' },
      { id: 802, tool: 'syrcle', study: 'S4', judg: all('syrcle', ['Low', 'Unclear', 'High']) },
      { id: 803, tool: 'cee', study: 'S5', judg: all('cee', ['Low', 'Medium', 'Unclear']), overall: 'Unclear' }); save();
  });
  // the package
  await page.evaluate(() => { state.searchStrategies = [{ id: 5, database: 'Scopus', date: '2026-12-01', query: 'TITLE-ABS-KEY(damselfl* AND oviposit*)', results: 4 }]; save(); });
  const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => rvPackage())]);
  expect(d.suggestedFilename()).toMatch(/^review_reproducibility_package_\d{4}-\d{2}-\d{2}\.zip$/);
  const files = unzip(fs.readFileSync(await d.path()));
  for (const f of ['README.md', 'MANIFEST-SHA256.txt', 'review_project.json', '1_references/references.csv', '2_searches/search_strategies.csv', '2_searches/search_strategies.md',
    '3_screening/screening_decisions.csv', '4_exclusion_reasons/full_text_exclusion_reasons.csv', '5_extraction/extracted_data.csv', '5_extraction/risk_of_bias_rob2.csv',
    '5_extraction/grade_summary_of_findings.csv', '6_effect_sizes/effect_size_calculations.csv', '7_analysis/meta_analysis.R', '7_analysis/risk_of_bias_plots.R',
    '8_prisma/prisma_counts.json', '8_prisma/prisma_audit_trail.csv', '9_software/software_versions.json', '9_software/change_log.csv']) expect(Object.keys(files)).toContain(f);
  // every file listed in the manifest has that checksum
  const man = files['MANIFEST-SHA256.txt'].toString().trim().split('\n').map(l => l.split('  '));
  expect(man.length).toBeGreaterThan(15);
  for (const [h, name] of man) expect(crypto.createHash('sha256').update(files[name]).digest('hex'), name).toBe(h);
  expect(files['2_searches/search_strategies.md'].toString()).toContain('TITLE-ABS-KEY(damselfl* AND oviposit*)');
  expect(files['6_effect_sizes/effect_size_calculations.csv'].toString()).toContain('input_sd1');
  expect(JSON.parse(files['9_software/software_versions.json']).fieldclass).toBe(await page.evaluate(() => APP_VERSION));
  const proj = JSON.parse(files['review_project.json']);
  expect(proj.state.robAssessments.length).toBe(5);
  // for CI: the package's R scripts are run in R (tools/run_rscripts.R)
  if (process.env.FC_RSCRIPTS) {
    const root = process.env.FC_RSCRIPTS + '/review_package';
    for (const [n, b] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(root, n)), { recursive: true }); fs.writeFileSync(path.join(root, n), b); }
    fs.writeFileSync(process.env.FC_RSCRIPTS + '/review_index.json', JSON.stringify([
      { dir: 'review_package/7_analysis', script: 'meta_analysis.R', kind: 'review package', packages: ['metafor'] },
      { dir: 'review_package/7_analysis', script: 'risk_of_bias_plots.R', kind: 'review package', packages: ['robvis'], compare: false }]));
  }
  expect(proj.state.gradeAssessments.length).toBe(1);
  // the review project opens in another FieldClass through Settings & Backup → Restore
  const f = test.info().outputPath('review_project.json'); fs.writeFileSync(f, files['review_project.json']);
  await page.evaluate(() => { state.robAssessments = []; state.gradeAssessments = []; state.metaStudies = []; save(); go('settings'); });
  await page.setInputFiles('input[type=file][data-onchange="restore(event)"]', f);
  await answer(page, 'Replace everything');
  await expect.poll(() => page.evaluate(() => [state.robAssessments.length, state.gradeAssessments.length, state.metaStudies.length, state.searchStrategies.length])).toEqual([5, 1, 5, 1]);
});

test('text in review records is never run as HTML, on any tab', async ({ app }) => {
  const { page } = app;
  const X = '<img src=x onerror="window.__pwn=1">';
  await page.evaluate(X => {
    state.screenDual = { on: true, a: X, b: X, me: 'a' };
    state.literature.push({ id: 1, author: X, year: '2020', title: X + ' a title long enough', doi: X, source: X, prov: { batch: 7, rec: 1, file: X, format: 'RIS', at: X, by: X }, mergedFrom: [{ id: 2, title: X, source: X }] },
      { id: 3, author: X, year: '2020', title: X + ' a title long enough!', source: X });
    state.screening.push({ id: 4, litId: 1, referenceTitle: X, stage: 'Title/Abstract', decision: 'Include', reviewer: 'a', reason: X }, { id: 5, litId: 1, referenceTitle: X, stage: 'Title/Abstract', decision: 'Exclude', reviewer: 'b', reason: X });
    state.importBatches = [{ id: 7, file: X, format: X, at: X, by: X, n: 1, added: 1, dup: 0, skipped: [{ rec: 2, title: X }], database: X, strategyId: 8, sha256: X }];
    state.searchStrategies = [{ id: 8, database: X, platform: X, date: X, coverage: X, query: X, limits: X, results: X, notes: X }];
    state.extractions.push({ id: 9, study: X, species: X, version: 2, updatedBy: X }); state.extractionVersions = [{ id: 10, extId: 9, version: 1, savedAt: X, by: X, data: { study: X, species: X } }];
    state.robAssessments = ['rob2', 'robins', 'syrcle', 'cee'].map((tool, i) => ({ id: 20 + i, tool, study: X, outcome: X, judg: {}, support: {}, overall: X, by: X }));
    state.gradeAssessments = [{ id: 30, outcome: X, k: X, effect: X, start: 4, down: {}, up: {}, why: { rob: X }, notes: X, by: X }];
    state.reviewLog = [{ id: 40, at: X, by: X, coll: 'screening', act: 'changed', rid: 4, label: X, detail: { litId: 1, stage: X, reviewer: 'a', decision: X, reason: X, from: { decision: X } } }];
    RV.q = 'title'; save();
  }, X);
  for (const tab of ['overview', 'search', 'dups', 'screen', 'extract', 'rob', 'grade', 'prisma', 'log']) {
    for (const tool of tab === 'rob' ? ['rob2', 'robins', 'syrcle', 'cee'] : ['rob2']) {
      await page.evaluate(([t, tool]) => { RV.tab = t; RV.robTool = tool; go('review'); }, [tab, tool]);
      await page.waitForTimeout(80);
      expect(await page.locator('#content img').count(), tab).toBe(0);
    }
  }
  await page.evaluate(() => rvExtractHist(9));
  expect(await page.locator('#tModal img').count()).toBe(0);
  expect(await page.evaluate(() => window.__pwn)).toBeUndefined();
});
