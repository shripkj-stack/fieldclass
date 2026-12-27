// Core workspace safety (v1.39): saving across reloads, backup download/restore (replace and merge),
// safety copies with Undo, Recently deleted.
import { test, expect, answer, open } from './_app.mjs';

async function download(page, info, name) {
  const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => v10ExportBackup())]);
  const f = info.outputPath(name); await d.saveAs(f); return f;
}
const titles = page => page.evaluate(() => state.projects.map(p => p.title).sort());

test('work is kept after a reload', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { state.projects.push({ id: 7, title: 'Kept', type: 'Study', status: 'Planning' }); save(); });
  await page.waitForTimeout(500);
  await page.reload(); await open(page);
  expect(await titles(page)).toEqual(['Kept']);
});

test('restore a backup: replace, then merge', async ({ app }, info) => {
  const { page } = app;
  await page.evaluate(() => { state.projects.push({ id: 1, title: 'A', type: 'Study', status: 'Planning' }); save(); });
  const file = await download(page, info, 'a.json');
  await page.evaluate(() => { state.projects = [{ id: 2, title: 'B', type: 'Study', status: 'Planning' }]; save(); });

  // Replace: the workspace becomes the backup; a safety copy allows going back
  await page.evaluate(() => go('settings'));
  await page.setInputFiles('input[type=file][data-onchange="restore(event)"]', file);
  await answer(page, 'Replace everything');
  await page.waitForFunction(() => state.projects.length === 1 && state.projects[0].title === 'A');
  expect(await page.evaluate(() => safetyList().then(l => l.length))).toBeGreaterThanOrEqual(1);

  // Merge: keeps current work and adds what is new
  await page.evaluate(() => { state.projects = [{ id: 2, title: 'B', type: 'Study', status: 'Planning' }]; save(); go('settings'); });
  await page.setInputFiles('input[type=file][data-onchange="restore(event)"]', file);
  await answer(page, 'Merge…');
  await answer(page, 'Merge');
  await page.waitForFunction(() => state.projects.length === 2);
  expect(await titles(page)).toEqual(['A', 'B']);
});

test('a deleted dataset goes to Recently deleted and can be restored', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { fcLoadSample(); });
  await page.waitForTimeout(500);
  const { id, n } = await page.evaluate(() => ({ id: state.datasets[0].id, n: state.datasets.length }));
  await page.evaluate(id => setTimeout(() => deleteDataset(id), 0), id);
  await answer(page, 'Delete');
  await page.waitForFunction(n => state.datasets.length === n - 1, n);
  const tid = await page.evaluate(() => trashList()[0].id);
  await page.evaluate(t => trashRestore(t), tid);
  await page.waitForFunction(([id, n]) => state.datasets.length === n && state.datasets.some(d => d.id === id), [id, n]);
});
