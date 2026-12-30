// v1.98: opening a backup that is cut off, changed, empty or from a newer version: a clear message, what can be read is offered,
// and the work that is here stays as it was until the user decides.
import { test, expect, answer } from './_app.mjs';
const M = page => page.locator('#appMsg'), put = (page, name, text) => page.evaluate(([n, t]) => { window.__r = fcRestoreFile(new File([t], n), null); return null; }, [name, text]);
const seed = page => page.evaluate(() => { state.projects.push({ id: 1, title: 'Sparrow nests', type: 'Study', status: 'Planning' }); state.datasets.push({ id: 5, name: 'Nests', columns: ['site', 'eggs'], rows: [['A', 3], ['B', 4], ['C', 5]] }); save(); });
const text = (page, indent = 2) => page.evaluate(async i => fcBackupText({}, i, { fA: { name: 'a.txt', type: 'text/plain', size: 3, data: btoa('abc') }, fB: { name: 'b.txt', type: 'text/plain', size: 9, data: btoa('abc') } }), indent);

test('a cut-off backup: what is in it is shown and merged; the current work stays', async ({ app }) => {
  const { page } = app; await seed(page); const full = await text(page), cut = full.slice(0, full.indexOf('"C"'));
  await page.evaluate(() => { state.projects = [{ id: 2, title: 'New work', type: 'Study', status: 'Planning' }]; state.datasets = []; save(); });
  await put(page, 'cut.json', cut); await expect(M(page)).toContainText('This file is not complete'); await expect(M(page)).toContainText('“Nests (incomplete)” holds only its first 2 rows'); await expect(M(page).locator('button').last()).toHaveText('Merge…');
  await answer(page, 'Merge…'); await answer(page, 'Merge'); await expect.poll(() => page.evaluate(() => [state.projects.map(p => p.title), state.datasets.map(d => [d.name, d.rows.length])])).toEqual([['New work', 'Sparrow nests'], [['Nests (incomplete)', 2]]]);
  // Check a backup file says the same and changes nothing
  await page.evaluate(t => { fcwCheckFile(new File([t], 'cut.json'), null); }, cut); await expect(M(page)).toContainText('can be restored, but not completely'); await answer(page, 'OK');
});

test('a changed digit, a newer version, attached files after the decision, damaged attached files', async ({ app }) => {
  const { page } = app; await seed(page); const full = await text(page), keys = () => page.evaluate(() => t152FileKeys());
  await put(page, 'ok.json', full); await expect(M(page)).toContainText('Restore backup'); await expect(M(page).locator('.fcbnote')).toHaveCount(0); await answer(page, 'Cancel'); expect(await keys()).toEqual([]);
  await put(page, 'changed.json', full.replace('"eggs"', '"eggz"')); await expect(M(page)).toContainText('do not match the check value'); await answer(page, 'Cancel');
  await put(page, 'newer.json', full.replace(/"version": "[^"]+"/, '"version": "9.1"')); await expect(M(page)).toContainText('Made with a newer version (9.1)'); await answer(page, 'Cancel');
  await put(page, 'ok.json', full); await answer(page, 'Replace everything'); await expect(page.locator('#appToasts')).toContainText('1 attached file in the backup is damaged and was left out'); expect(await keys()).toEqual(['fcfile:fA']);
  // files from before 1.98 have no check value and open as before
  await put(page, 'old.json', full.replace(/"check": "[^"]+",/, '')); await expect(M(page)).toContainText('Restore backup'); await expect(M(page).locator('.fcbnote')).toHaveCount(0); await answer(page, 'Cancel');
});

test('files that cannot be used are refused in plain words, and nothing changes', async ({ app }) => {
  const { page } = app; await seed(page); const before = await page.evaluate(() => JSON.stringify(state.projects) + JSON.stringify(state.datasets));
  for (const [t, say] of [['', 'This file is empty'], ['\0\0\0\0', 'holds no data'], ['<!doctype html>', 'not a FieldClass backup'], ['{"app":"FieldClass","ver', 'damaged at its beginning'], ['{"a":1}', 'not a FieldClass backup'], ['[1]', 'not a FieldClass backup']]) { await put(page, 'x.json', t); await expect(M(page)).toContainText(say); await expect(M(page)).toContainText('Your workspace was not changed'); await answer(page, 'OK'); }
  await page.evaluate(async () => { const salt = crypto.getRandomValues(new Uint8Array(16)); FC_PROT = { on: true, salt, iter: 20000, key: await fcDeriveKey('green river stone', salt, 20000), hint: '' }; }); const sealed = await page.evaluate(async () => fcEncryptText(await fcBackupText({}, 2)));
  await put(page, 'p.json', sealed.slice(0, sealed.length - 40)); await expect(M(page)).toContainText('protected with a password and is not complete'); await answer(page, 'OK');
  expect(await page.evaluate(() => JSON.stringify(state.projects) + JSON.stringify(state.datasets))).toBe(before);
});

test('automatic backups: the last one of each day stays for a week of work', async ({ app }) => {
  const { page } = app; expect(await page.evaluate(() => { const N = []; for (let d = 1; d <= 9; d++) for (let h = 10; h < 13; h++) N.push(`fieldclass_autobackup_2026-12-0${d}_${h}-00-00_aaaaa.json`); const gone = new Set(fcwPrune(N, 'aaaaa', 4, false, 7)); return N.filter(n => !gone.has(n)).map(n => n.slice(22, 35)); })).toEqual(['2026-12-03_12', '2026-12-04_12', '2026-12-05_12', '2026-12-06_12', '2026-12-07_12', '2026-12-08_12', '2026-12-09_10', '2026-12-09_11', '2026-12-09_12']);
  // many attached files: put into groups that fit
  expect(await page.evaluate(async () => { const keep = [t152FileRefs, t152FileGet]; window.__sz = { f1: 60, f2: 50, f3: 200, f4: 10 }; t152FileRefs = () => new Set(Object.keys(__sz)); t152FileGet = async id => ({ size: __sz[id] }); const P = await t152FileParts(100); [t152FileRefs, t152FileGet] = keep; return P; })).toEqual([['f1'], ['f2'], ['f3'], ['f4']]);
});
