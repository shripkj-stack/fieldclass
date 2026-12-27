// v1.68: the project workflow, results linked into a manuscript, and the exchange files — what the user sees and saves.
import { test, expect, answer, refusedOnPurpose } from './_app.mjs';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const DATA = { id: 501, name: 'Larvae', description: '', columns: ['Shade', 'Length', 'Species', 'Date'], schema: {}, rows: [] };
for (let i = 0; i < 16; i++) DATA.rows.push([i % 2 ? 'open' : 'shaded', String((20 + (i * 7 % 11) / 3 + (i % 2 ? 2.4 : 0)).toFixed(2)), 'Onychargia atrocyana', '2026-07-0' + (1 + i % 9)]);

async function seed(page) {
  await page.evaluate(d => { state.datasets.push(d); state.projects.push({ id: 'p-1', title: 'Shade and larvae', description: 'Pond study', type: 'Field study', status: 'Planning' }); save(); }, DATA);
}
/** a Welch t-test on the dataset, run through the page's own functions; shift: added to the open group */
async function runT(page, shift = 0) {
  await page.evaluate(s => { const d = tById(state.datasets, 501); if (s) { d.rows.forEach(r => { if (r[0] === 'open') r[1] = String(+r[1] + s) }); save(); }
    const g = k => d.rows.filter(r => r[0] === k).map(r => +r[1]), o = fcRun('t-test-two-sample', { a: g('shaded'), b: g('open') });
    fcAnData = () => ({ d, how: 'used' }); content.insertAdjacentHTML('beforeend', '<div id="tOut"></div>');
    rxAttach('tOut', 'ttest', { title: "Welch's t-test", slug: 't', body: ['x <- 1'], packages: [], checks: [['t', 'x', o.raw?.t ?? 2.5 + s], ['p', 'x', 0.0004 + s / 1000]] }); }, shift);
}
const zipText = (file, name) => execFileSync('unzip', ['-p', file, name]).toString();
const dl = async (page, act) => { const [d] = await Promise.all([page.waitForEvent('download'), act()]); return { path: await d.path(), name: d.suggestedFilename() }; };

test('a project shows its five steps and what is missing in each', async ({ app }) => {
  const { page } = app; await seed(page);
  await page.evaluate(() => go('project')); await page.getByRole('button', { name: 'Open Shade and larvae' }).click();
  const step = k => page.locator(`[data-step="${k}"]`);
  await expect(step('question')).toHaveAttribute('data-state', 'empty'); await expect(step('question')).toContainText('Write down the aim');
  await step('data').getByRole('button', { name: '＋ Link datasets' }).click(); await page.getByLabel(/Larvae/).check(); await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(step('data')).toHaveAttribute('data-state', 'ready'); await expect(step('data')).toContainText('16 rows');
  await page.getByRole('button', { name: 'Make active' }).click(); await runT(page); await page.evaluate(() => projectPage());
  await expect(step('analysis')).toContainText("Welch's t-test"); await step('analysis').getByRole('button', { name: '☆' }).click();
  await expect(step('result')).toHaveAttribute('data-state', 'ready'); await expect(step('result')).toContainText('p < 0.001');
  // the data change: the step says so
  await page.evaluate(() => { state.datasets.find(d => d.id === 501).rows[0][1] = '99'; save(); projectPage(); });
  await expect(step('analysis')).toHaveAttribute('data-state', 'check'); await expect(step('result')).toContainText('data that have changed');
});

test('a result inserted into a manuscript is flagged when the analysis gives other numbers', async ({ app }) => {
  const { page } = app; await seed(page); await page.evaluate(() => { state.activeProject = 'p-1'; go('stats'); }); await runT(page);
  await page.locator('#tOut').getByRole('button', { name: 'Add to manuscript' }).click();
  await expect(page.locator('#tModalForm')).toContainText("Welch's t-test (Larvae, version 1)"); await page.getByRole('button', { name: 'Save', exact: true }).click();
  await page.evaluate(() => pwOpenMs(state.manuscripts[0].id));
  await expect(page.locator('[data-block]')).toHaveAttribute('data-state', 'ok'); await expect(page.locator('#content')).toContainText('p < 0.001'); await expect(page.locator('#content')).toContainText('Every linked result still says');
  await page.evaluate(() => go('stats')); await runT(page, 1.5); await page.evaluate(() => pwOpenMs(state.manuscripts[0].id));
  const b = page.locator('[data-block]'); await expect(b).toHaveAttribute('data-state', 'later'); await expect(b).toContainText('The numbers differ'); await expect(page.locator('#msIssues')).toBeVisible();
  await b.getByRole('button', { name: 'Take the new numbers' }).click(); await expect(b).toHaveAttribute('data-state', 'ok'); await expect(b).toContainText('p = 0.002');
  // text parts and the Markdown file
  await page.getByRole('button', { name: '＋ Text' }).click(); await page.getByLabel('Heading').fill('Discussion'); await page.getByLabel('Text', { exact: true }).fill('Shade matters.'); await page.getByLabel('Text', { exact: true }).blur();
  const f = await dl(page, () => page.getByRole('button', { name: '⤓ Markdown' }).click()), md = fs.readFileSync(f.path, 'utf8');
  expect(md).toContain('## Discussion\n\nShade matters.'); expect(md).toContain('p = 0.002'); expect(md).toMatch(/<!-- FieldClass analysis an/);
});

test('a figure goes into the manuscript with its result', async ({ app }) => {
  const { page, errors } = app; await page.evaluate(() => { go('stats'); });
  await page.evaluate(() => { content.insertAdjacentHTML('beforeend', '<div id="fOut"><svg width="300" height="200" viewBox="0 0 300 200"><rect width="100" height="80" fill="var(--ok-text)" onclick="alert(1)"/></svg></div>'); fcRun('t-test-two-sample', { a: [1, 2, 3, 4], b: [2, 4, 5, 7] }); rxAttach('fOut', 'ttest', { title: 'T', body: ['x <- 1'], checks: [['t', 'x', 2]] }); });
  await page.locator('#fOut').getByRole('button', { name: 'Add to manuscript' }).click(); await page.locator('#tf_form').selectOption('figure'); await page.getByRole('button', { name: 'Save', exact: true }).click();
  const svg = await page.evaluate(() => state.manuscripts[0].blocks[0].svg); expect(svg).toContain('<rect'); expect(svg).not.toContain('onclick'); expect(svg).not.toContain('var(');
  await page.evaluate(() => pwOpenMs(state.manuscripts[0].id)); await expect(page.locator('[data-block] img')).toBeVisible(); refusedOnPurpose(errors);
});

test('a dataset leaves as a Data Package and comes back the same', async ({ app }) => {
  const { page } = app; await seed(page); await page.evaluate(() => { const d = state.datasets[0]; ensureSchema(d); Object.assign(d.schema.Length, { type: 'number', unit: 'mm', description: 'Total length' }); save(); openDataset(501); });
  const f = await dl(page, () => page.getByRole('button', { name: '📦 Data Package' }).click()); expect(f.name).toBe('larvae_datapackage.zip');
  const p = JSON.parse(zipText(f.path, 'datapackage.json')); expect(p.resources[0].schema.fields[1]).toMatchObject({ name: 'Length', type: 'number', unit: 'mm' });
  // compressed by another program
  const dir = f.path + '_x', z = f.path + '_y.zip'; fs.mkdirSync(dir); execFileSync('unzip', ['-q', f.path, '-d', dir]); execFileSync('python3', ['-c', 'import shutil,sys;shutil.make_archive(sys.argv[2][:-4],"zip",sys.argv[1])', dir, z]);
  await page.evaluate(() => { currentDataset = null; go('data'); }); const [ch] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: '📦 Import Data Package' }).click()]); await ch.setFiles(z);
  await page.waitForFunction(() => state.datasets.length === 2);
  const [a, b] = await page.evaluate(() => state.datasets.map(d => [d.name, d.columns, d.rows, d.schema.Length.unit])); expect(b).toEqual(a);
});

test('Darwin Core: what GBIF needs is asked for, then the archive is saved', async ({ app }) => {
  const { page } = app; await seed(page); await page.evaluate(() => openDataset(501)); await page.getByRole('button', { name: /Darwin Core/ }).click();
  await expect(page.locator('[data-dwc="scientificName"]')).toHaveValue('Species'); await expect(page.locator('#dwcMsg')).toContainText('16 records with every required term');
  await page.locator('[data-dwc="eventDate"]').selectOption(''); await expect(page.locator('#dwcMsg')).toContainText('eventDate is required by GBIF');
  await page.locator('[data-dwc="eventDate"]').selectOption('Date'); await page.locator('[data-dwcf="countryCode"]').fill('IN'); await page.locator('[data-dwcf="countryCode"]').blur();
  const f = await dl(page, () => page.getByRole('button', { name: '⤓ Save the archive' }).click()); expect(zipText(f.path, 'occurrence.csv').split('\r\n')[1]).toContain('HumanObservation'); expect(zipText(f.path, 'meta.xml')).toContain('terms/scientificName');
});

test('references, questions, checklist and schema are saved; CSL-JSON is imported', async ({ app }, info) => {
  const { page } = app; const j = info.outputPath('z.json'); fs.writeFileSync(j, JSON.stringify([{ type: 'article-journal', title: 'Guarding in Zygoptera', author: [{ family: 'Rao', given: 'A.' }], issued: { 'date-parts': [[2019]] }, 'container-title': 'Odonatologica', DOI: '10.1/x' }]));
  await page.evaluate(() => { state.questions.push({ id: 1, question: 'Order?', type: 'MCQ', options: ['Odonata', 'Diptera'], correct: 'A', marks: 1, subject: 'Zoology' }, { id: 2, question: 'No key', type: 'MCQ', options: ['a', 'b'], marks: 1 }); save(); go('research'); });
  await page.setInputFiles('input[data-onchange="importReferences(event)"]', j); await page.locator('.tmodal [data-ok]').click(); await page.waitForFunction(() => state.literature.length === 1);
  expect(await page.evaluate(() => { const r = state.literature[0]; return [r.author, r.year, r.journal, r.doi, r.prov && r.prov.file]; })).toEqual(['Rao, A.', '2019', 'Odonatologica', '10.1/x', 'z.json']);
  await page.getByRole('tab', { name: /^References/ }).click();
  let f = await dl(page, () => page.selectOption('#rhExport', 'csl')); expect(JSON.parse(fs.readFileSync(f.path, 'utf8'))[0].DOI).toBe('10.1/x');
  await page.evaluate(() => { teachTab = 'questions'; go('teaching'); });
  f = await dl(page, () => page.getByRole('button', { name: 'Moodle XML' }).click()); expect(fs.readFileSync(f.path, 'utf8')).toContain('<question type="multichoice">'); await expect(page.locator('body')).toContainText('no correct option is recorded'); await page.keyboard.press('Escape');
  f = await dl(page, () => page.getByRole('button', { name: 'QTI 2.1' }).click()); expect(zipText(f.path, 'items/fc-q1.xml')).toContain('choiceInteraction'); await page.keyboard.press('Escape');
  await page.evaluate(() => rvGo('prisma')); await page.getByLabel('Where item 7 is reported').fill('p. 4, Table S1'); await page.getByLabel('Where item 7 is reported').blur(); await expect(page.locator('#prismaLeft')).toContainText('41 of 42');
  f = await dl(page, () => page.getByRole('button', { name: 'Checklist (CSV)' }).click()); expect(fs.readFileSync(f.path, 'utf8')).toContain('p. 4, Table S1');
  f = await dl(page, () => page.getByRole('button', { name: '⤓ Reproducibility package' }).click()); expect(JSON.parse(zipText(f.path, 'ro-crate-metadata.json'))['@graph'].length).toBeGreaterThan(15); expect(zipText(f.path, '8_prisma/prisma_2020_checklist.csv')).toContain('Eligibility');
  await page.evaluate(() => go('settings')); f = await dl(page, () => page.getByRole('button', { name: '⤓ JSON Schema of a backup' }).click()); expect(JSON.parse(fs.readFileSync(f.path, 'utf8')).title).toBe('FieldClass workspace backup');
});

test('search finds analyses and plans, and opens projects', async ({ app }) => {
  const { page } = app; await seed(page); await page.evaluate(() => go('stats')); await runT(page);
  expect(await page.evaluate(() => { fcPlanPut(fcPlanNew('Shade plan', '', '', Date.now())); return [wsSearch('welch').some(r => r.x.type === 'analysis'), wsSearch('shade plan').some(r => r.x.type === 'plan')]; })).toEqual([true, true]);
  await page.evaluate(() => wsSearch('shade and larvae').find(r => r.x.type === 'project').x.open()); await expect(page.locator('[data-step="report"]')).toBeVisible();
});
