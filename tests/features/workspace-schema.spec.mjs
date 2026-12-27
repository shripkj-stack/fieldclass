// v1.60: every kind of record FieldClass keeps is described once (FC_WORKSPACE); loading and restoring repair
// records of the wrong shape, and the description covers everything the app writes.
import { test, expect, answer, PAGES } from './_app.mjs';
import fs from 'node:fs';

test('every kind of record the app writes is described in FC_WORKSPACE', async ({ app }) => {
  const { page } = app;
  await page.evaluate(async () => { await fcLoadSample(); state.profile = { name: 'A' }; state.welcomeDone = true; save(); });
  for (const p of PAGES) { await page.evaluate(p => go(p), p); await page.waitForTimeout(120); }
  await page.evaluate(() => { go('teaching'); for (const t of TEACH_TABS.map(t => t[0] || t.id || t)) teachSetTab(t); });
  for (const t of ['hist', 'scatter', 'heat']) await page.evaluate(t => { go('dataviz'); dvSetType(t); }, t);
  const unknown = await page.evaluate(() => Object.keys(state).filter(k => !FC_WS[k]));
  expect(unknown).toEqual([]);
  // the old lists are all derived from it (v1.62: 3 more kinds of your own work — searches, risk of bias, GRADE; v1.64: the analysis history; v1.65: its log; v1.67: analysis plans; v1.82: blackboards; v1.85: reviews; v1.91: recipes)
  expect(await page.evaluate(() => [FC_DATA_KEYS.length, FC_RECORD_LISTS.includes('quizzes'), STATE_LABELS.metaStudies])).toEqual([25, true, 'Meta-analysis effects']);
});

test('a damaged backup is repaired on restore and FieldClass keeps working', async ({ app }, info) => {
  const { page } = app;
  const bad = { app: 'FieldClass', version: '1.59', state: { projects: [{ id: 1, title: 'Kept', type: 'Study', status: 'Planning' }, null, 'junk'],
    datasets: [], courseTopics: { not: 'a list' }, questions: 'oops', courses: [], profile: ['not', 'an', 'object'], prisma: 5, welcomeDone: 'yes',
    metaAnalysis: [1, 2], futureFeature: { kept: true } } };
  const f = info.outputPath('damaged.json'); fs.writeFileSync(f, JSON.stringify(bad));
  await page.evaluate(() => go('settings'));
  await page.setInputFiles('input[type=file][data-onchange="restore(event)"]', f);
  await answer(page, 'Replace everything');
  await page.waitForFunction(() => state.projects.length === 1);
  const st = await page.evaluate(() => ({ ds: Array.isArray(state.courseTopics), q: Array.isArray(state.questions), prof: !Array.isArray(state.profile) && typeof (state.profile ?? {}) === 'object', prisma: typeof (state.prisma ?? {}), w: state.welcomeDone, ma: state.metaAnalysis, future: state.futureFeature }));
  expect(st).toEqual({ ds: true, q: true, prof: true, prisma: 'object', w: false, ma: null, future: { kept: true } });
  await expect(page.locator('#appToasts .fctoast[data-kind=warn]')).toContainText('repaired');
  for (const p of ['home', 'data', 'teaching', 'research', 'meta', 'settings']) { await page.evaluate(p => go(p), p); await page.waitForTimeout(150); }
});

test('fcUpdate changes one kind of record and saves it', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(() => { fcUpdate('tasks', l => { l.push({ id: 't1', title: 'X' }); }); fcUpdate('dvCfg', c => ({ ...c, type: 'bar' }));
    let err = ''; try { fcUpdate('nope', x => x); } catch (e) { err = e.message; }
    return [state.tasks.length, state.dvCfg.type, JSON.parse(localStorage.getItem(KEY)).tasks.length, err]; });
  expect(r.slice(0, 3)).toEqual([1, 'bar', 1]);
  expect(r[3]).toContain('Unknown kind of record');
});
