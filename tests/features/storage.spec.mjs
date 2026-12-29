// Storage split (v1.65): the workspace is kept as one database entry per kind of record; a save writes only the
// entries that changed; a workspace saved by an earlier version (one 'state' entry) is upgraded with a safety copy.
import { test, expect, answer, open } from './_app.mjs';

const keys = page => page.evaluate(() => new Promise(res => { const os = idbDB.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE), q = os.getAllKeys(); q.onsuccess = () => res(q.result.map(String)); }));

test('the workspace is kept in parts, and a save writes only what changed', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { state.projects.push({ id: 7, title: 'Kept', type: 'Study', status: 'Planning' }); save(); });
  await page.evaluate(() => storageFlush());
  const k = await keys(page);
  expect(k).toContain('ws:meta');
  expect(k).toContain('ws:k:projects');
  expect(k).toContain('ws:k:datasets');
  expect(k).not.toContain('state');
  // a change to one kind of record writes that kind and the small bookkeeping entries, not the whole workspace
  await page.evaluate(() => { state.datasets.push({ id: 1, name: 'Big', columns: ['x'], rows: Array.from({ length: 20000 }, (_, i) => [String(i)]), schema: {} }); save(); });
  await page.evaluate(() => storageFlush());
  await page.evaluate(() => { state.projects[0].title = 'Kept, renamed'; save(); });
  await page.evaluate(() => storageFlush());
  const w = await page.evaluate(() => idbLastWrite);
  expect(w.put).toBeLessThanOrEqual(4);
  expect(w.bytes).toBeLessThan(20000);
  expect(w.parts).toBeGreaterThan(20);
  await page.reload(); await open(page);
  expect(await page.evaluate(() => [state.projects[0].title, state.datasets[0].rows.length])).toEqual(['Kept, renamed', 20000]);
  // a kind that disappears from the workspace disappears from the database
  await page.evaluate(() => { state.zzTemporary = [1, 2]; save(); });
  await page.evaluate(() => storageFlush());
  expect(await keys(page)).toContain('ws:k:zzTemporary');
  await page.evaluate(() => { delete state.zzTemporary; save(); });
  await page.evaluate(() => storageFlush());
  expect(await keys(page)).not.toContain('ws:k:zzTemporary');
  await page.evaluate(() => go('settings'));
  await expect(page.locator('#storageInfo')).toContainText('parts; the last save wrote');
});

test('a workspace saved by an earlier version is upgraded, with a safety copy first', async ({ app }) => {
  const { page } = app;
  // what version 1.64 left behind: one 'state' entry, and no second copy in basic browser storage
  await page.evaluate(() => new Promise(res => {
    const old = { ...state, projects: [{ id: 3, title: 'From 1.64', type: 'Study', status: 'Planning' }], _savedAt: Date.now() + 60000 };
    const tx = idbDB.transaction(IDB_STORE, 'readwrite'), os = tx.objectStore(IDB_STORE), q = os.getAllKeys();
    q.onsuccess = () => { for (const k of q.result) if (String(k).startsWith('ws:')) os.delete(k); os.put(JSON.stringify(old), 'state'); };
    tx.oncomplete = () => { try { localStorage.removeItem(KEY); } catch (e) {} res(); };
  }));
  await page.reload(); await open(page);
  expect(await page.evaluate(() => state.projects.map(p => p.title))).toEqual(['From 1.64']);
  await page.evaluate(() => storageFlush());
  const k = await keys(page);
  expect(k).toContain('ws:meta');
  expect(k).not.toContain('state');
  const copies = await page.evaluate(() => safetyList());
  expect(copies.some(c => /storage upgrade/.test(c.label))).toBe(true);
  await page.reload(); await open(page);
  expect(await page.evaluate(() => state.projects.map(p => p.title))).toEqual(['From 1.64']);
});

test('a damaged part is reported, kept, and the rest of the workspace still loads', async ({ app }) => {
  const { page } = app;
  page.removeAllListeners('dialog');
  const said = [];
  page.on('dialog', d => { said.push(d.message()); d.accept(); });
  await page.evaluate(() => { state.projects.push({ id: 9, title: 'Still here', type: 'Study', status: 'Planning' }); state.literature.push({ id: 1, title: 'Lost paper' }); save(); });
  await page.evaluate(() => storageFlush());
  // damage one entry and remove the second copy, so the database is the only source
  await page.evaluate(() => new Promise(res => { const tx = idbDB.transaction(IDB_STORE, 'readwrite'); tx.objectStore(IDB_STORE).put('{not json', 'ws:k:literature'); tx.oncomplete = () => { try { localStorage.removeItem(KEY); } catch (e) {} res(); }; }));
  await page.reload(); await open(page);
  expect(said.join(' ')).toMatch(/could not be read \(literature\)/);
  expect(await page.evaluate(() => state.projects.map(p => p.title))).toEqual(['Still here']);
  expect((await keys(page)).some(k => k.startsWith('ws_damaged_'))).toBe(true);
});

test('changes that cannot be saved stay announced on every page until saving works again', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { window.__w = idbWriteParts; idbWriteParts = () => Promise.reject(new DOMException('full', 'QuotaExceededError')); window.__m = fcMirror; fcMirror = () => { lsMirrorOK = false; }; state.projects.push({ id: 1, title: 'Unsaved' }); save(); });
  const bar = page.locator('#fcSaveBar'); await expect(bar).toContainText('Your latest changes are not saved. The browser storage may be full or blocked (QuotaExceededError)'); await answer(page, 'OK'); await page.evaluate(() => go('stats')); await expect(bar).toBeVisible();
  const [d] = await Promise.all([page.waitForEvent('download'), bar.getByRole('button', { name: 'Download backup' }).click()]); expect(d.suggestedFilename()).toContain('fieldclass_backup'); await page.evaluate(() => { idbWriteParts = window.__w; fcMirror = window.__m; save(); }); await expect(bar).toHaveCount(0);
  expect(await page.evaluate(() => fcSaveWhy({ projects: '[]', datasets: 'a'.repeat(131e6) }))).toContain('“Datasets” is too large for the browser: 131 MB');
});

test('a very large safety copy or attached file is kept as a file object and comes back unchanged', async ({ app }) => {
  const { page } = app; expect(await page.evaluate(async () => { const t = 'ক'.repeat(70e6); await idbPut('zz1', t); const a = await idbGet('zz1'); await idbPut('zz2', { name: 'a', data: new Uint8Array(140e6).fill(7).buffer }); const b = await idbGet('zz2'); await idbPut('zz3', 'small'); const c = await idbGetRaw('zz3'); for (const k of ['zz1', 'zz2', 'zz3']) await idbDel(k); return [a === t, b.data instanceof ArrayBuffer, b.data.byteLength, new Uint8Array(b.data)[139999999], c]; })).toEqual([true, true, 140000000, 7, 'small']);
});
