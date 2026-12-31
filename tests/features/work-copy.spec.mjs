// v1.89: the copy of the work in the FieldClass folder; several computers with one drive; backups are read back; closing during a calculation.
import { test, expect, answer, freshApp, open, HTTP_URL } from './_app.mjs';
test.use({ appUrl: HTTP_URL });
/** the drive as {path: base64}; a folder of the browser's own file system stands for it */
const dump = page => page.evaluate(async () => { const out = {}, go = async (d, p) => { for await (const [n, h] of d.entries()) if (h.kind === 'file') { let u; try { u = new Uint8Array(await (await h.getFile()).arrayBuffer()); } catch (e) { continue; /* the browser's own temporary file of a write went away */ } let s = ''; for (const b of u) s += String.fromCharCode(b); out[p + n] = btoa(s); } else { out[p + n + '/'] = ''; await go(h, p + n + '/'); } }; await go(await (await navigator.storage.getDirectory()).getDirectoryHandle('usb', { create: true }), ''); return out; });
/** carry the drive to another computer */
const carry = (page, F) => page.evaluate(async F => { const r = await navigator.storage.getDirectory(), dir = async (P, x = r) => { for (const n of P) x = await x.getDirectoryHandle(n, { create: true }); return x; }, u = await r.getDirectoryHandle('usb', { create: true });
  const have = async (d, p, out) => { for await (const [n, h] of d.entries()) { if (h.kind === 'file') out.push([d, n, p + n]); else await have(h, p + n + '/', out); } return out; };
  for (const [d, n, p] of await have(u, '', [])) if (!(p in F)) await d.removeEntry(n);
  for (const [p, b] of Object.entries(F)) { const P = p.split('/'), n = P.pop(), d = await dir(['usb', ...P]); if (!n) continue; const w = await (await d.getFileHandle(n, { create: true })).createWritable(); await w.write(Uint8Array.from(atob(b), c => c.charCodeAt(0))); await w.close(); } }, F);
const picker = page => page.evaluate(async () => { window.FCW_WAIT = 100; const r = await navigator.storage.getDirectory(), d = await r.getDirectoryHandle('usb', { create: true }); window.showDirectoryPicker = async () => d; });
const addD = (page, id, name) => page.evaluate(([id, name]) => { state.datasets.push({ id, name, columns: ['depth', 'algae'], rows: Array.from({ length: 30 }, (_, i) => [String(i), String(i * id % 7)]), schema: {} }); save(); }, [id, name]);
const names = page => page.evaluate(() => state.datasets.map(d => d.name).sort());
const txt = b => Buffer.from(b, 'base64').toString();
const work = F => Object.keys(F).filter(n => /Workspace\/Work of/.test(n));
const settled = page => page.waitForFunction(() => FCW.st === 'ok' && !FCW.busy && !FCW.t && !abRunning);
const M = page => page.locator('#tModal');

test.describe('with folders', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'folders need Chrome or Edge');

  test('a copy a moment after each change; nothing is written when nothing changed', async ({ app }) => {
    const { page } = app; await picker(page); await addD(page, 1, 'Lake'); await page.evaluate(() => fcdPick()); await settled(page);
    let F = await dump(page); expect(work(F)).toHaveLength(1); expect(JSON.parse(txt(F[work(F)[0]])).state.datasets.map(d => d.name)).toEqual(['Lake']); await expect(page.locator('#fcwBtn')).toContainText('Copied');
    await addD(page, 2, 'River'); await expect(page.locator('#fcwBtn')).toContainText(/Not copied yet|Copying|Copied/); await expect.poll(async () => txt((F = await dump(page))[work(F)[0]]).includes('River')).toBe(true); await settled(page);
    await page.evaluate(() => { go('data'); save(); }); await settled(page);/* the data page adds the description of the columns once */
    const at = () => page.evaluate(async () => (await fcwOthers()).map(x => x.at)), t = await at(); await page.evaluate(() => { save(); go('data'); save(); }); await page.waitForTimeout(500); await page.reload(); await page.waitForFunction(() => typeof FCW !== 'undefined' && FCW.st === 'ok'); await page.waitForTimeout(700); expect(await at()).toEqual(t);
  });

  test('one drive, two computers: open the work, no computer touches the files of the other', async ({ app, browser }) => {
    const { page: A } = app; await picker(A); await addD(A, 1, 'Lake'); await addD(A, 2, 'River'); await A.evaluate(async () => { await idbPut('fcfile:f1', { name: 'plan.pdf', type: 'application/pdf', size: 3, data: new Uint8Array([1, 2, 3]).buffer, saved: 1 }); state.teachingMaterials.push({ id: 5, title: 'Plan', fileId: 'f1' }); save(); await fcdPick(); }); await settled(A);
    await A.evaluate(async () => { for (let i = 0; i < 2; i++) { await new Promise(r => setTimeout(r, 1100)); await abBackupNow(false); } }); const F1 = await dump(A), bkA = Object.keys(F1).filter(n => /autobackup/.test(n)); expect(bkA.length).toBeGreaterThan(1); expect(Object.keys(F1).filter(n => /fieldclass_attachments_/.test(n))).toHaveLength(1);
    // the new computer
    const { ctx, page: B, errors } = await freshApp(browser, HTTP_URL); await carry(B, F1); await picker(B); await B.locator('#fcRecover summary').click(); await B.locator('#fcRecover').getByRole('button', { name: 'Open my FieldClass folder…' }).click();
    await expect(M(B)).toContainText('1 dataset'.replace('1', '2')); expect(await names(B)).toEqual([]); await M(B).locator('[data-fcw]').first().click(); await expect(B.locator('#appMsg')).toContainText('Restore backup'); await answer(B, 'Replace everything'); await expect.poll(() => names(B)).toEqual(['Lake', 'River']);
    await expect.poll(() => B.evaluate(async () => (await t152FileGet('f1'))?.name)).toBe('plan.pdf');
    // many backups there, only one is kept: those of the first computer stay, byte for byte
    await B.evaluate(async () => { abCfg.keep = 1; for (let i = 0; i < 3; i++) { await new Promise(r => setTimeout(r, 1100)); await abBackupNow(false); } }); await addD(B, 3, 'Pond'); await expect.poll(async () => work(await dump(B)).length).toBe(2); await settled(B);
    const F2 = await dump(B); for (const [n, b] of Object.entries(F1)) expect(F2[n], n).toBe(b); expect(Object.keys(F2).filter(n => /autobackup/.test(n) && !bkA.includes(n))).toHaveLength(1);
    // back at the first computer, which has changed too: told, not taken over
    await addD(A, 4, 'Spring'); await settled(A); const own = work(F1)[0], F3 = await dump(A); await carry(A, { ...F2, [own]: F3[own] }); await A.reload(); await picker(A);
    await expect(A.locator('#appToasts')).toContainText('Newer work from', { timeout: 15_000 }); expect(await names(A)).toEqual(['Lake', 'River', 'Spring']); await A.locator('#appToasts').getByRole('button', { name: 'Look at it' }).click();
    await expect(A.locator('#fcOnlyHere')).toContainText('Datasets 1'); await answer(A, 'Merge…'); await answer(A, 'Merge'); await expect.poll(() => names(A)).toEqual(['Lake', 'Pond', 'River', 'Spring']); expect(await A.evaluate(async () => (await safetyList()).length)).toBeGreaterThan(0);
    expect(errors).toEqual([]); await ctx.close();
  });

  test('backups from before 1.89, a drive that writes wrongly, and a workspace that is emptied', async ({ app }) => {
    const { page } = app; await picker(page); for (let i = 1; i < 8; i++) await addD(page, i, 'Set ' + i); await page.evaluate(() => fcdPick()); await settled(page);
    // rules for deleting
    expect(await page.evaluate(() => { const o = d => `fieldclass_autobackup_2026-12-0${d}_10-00-00.json`, t = (d, x) => o(d).replace('.json', `_${x}.json`); return [fcwPrune([o(1), o(2), t(3, 'aaaaa')], 'aaaaa', 1, true).length, fcwPrune([o(1), o(2), t(3, 'aaaaa')], 'aaaaa', 1, false).length, fcwPrune([o(1), o(2), t(3, 'aaaaa'), t(4, 'bbbbb')], 'aaaaa', 1, true).length, fcwPrune([t(1, 'bbbbb'), t(2, 'bbbbb'), 'my notes.json', 'fieldclass_backup_v1.56_2026-12-16.json'], 'aaaaa', 1, true).length]; })).toEqual([2, 0, 0, 0]);
    // the drive gives back something else: said, and no older backup is deleted
    const before = Object.keys(await dump(page)).filter(n => /autobackup/.test(n)); const r = await page.evaluate(async () => { const real = fcdRead; window.fcdRead = async (d, n) => { const u = await real(d, n); if (u && /autobackup|Work of/.test(n)) u[9] ^= 1; return u; }; abCfg.keep = 1; await new Promise(r => setTimeout(r, 1100)); const ok = await abBackupNow(false); state.datasets[0].name = 'X'; save(); for (let i = 0; i < 200 && FCW.st !== 'err'; i++) await new Promise(r => setTimeout(r, 50)); const st = FCW.st, chip = document.getElementById('fcwBtn').innerText; window.fcdRead = real; return [ok, abCfg.lastError, st, chip]; });
    expect(r).toEqual([false, expect.stringContaining('could not be read back'), 'err', expect.stringContaining('Not copied')]); const after = Object.keys(await dump(page)); for (const n of before) expect(after).toContain(n);
    await page.evaluate(() => FCX.fcwNow()); await expect(page.locator('#appToasts')).toContainText('You can eject the drive now'); await expect(page.locator('#fcwBtn')).toContainText('Copied');
    // most of the work is removed: the earlier copy stays beside the new one
    await page.evaluate(() => { state.datasets = []; save(); }); await expect.poll(async () => work(await dump(page)).length).toBe(2); const F = await dump(page), old = work(F).find(n => / before /.test(n)); expect(JSON.parse(txt(F[old])).state.datasets).toHaveLength(7);
  });

  test('protected copy, a new name, unplugged and back', async ({ app }) => {
    const { page } = app; await picker(page); await addD(page, 1, 'Secret pond'); await page.evaluate(async () => { const salt = crypto.getRandomValues(new Uint8Array(16)); FC_PROT = { on: true, salt, iter: 20000, key: await fcDeriveKey('green river stone', salt, 20000), hint: '', since: new Date().toISOString() }; await fcdPick(); }); await settled(page);
    let F = await dump(page); for (const [n, b] of Object.entries(F)) if (/\.json$/.test(n) && /Workspace|Backups/.test(n)) { expect(txt(b), n).not.toContain('Secret pond'); expect(txt(b)).toContain('"encrypted"'); }
    await page.evaluate(() => go('settings')); await page.locator('#fcwName').fill('College: room 3'); await page.getByRole('button', { name: 'Save name' }).click(); await expect(page.locator('#appToasts')).toContainText('now called “College room 3”'); F = await dump(page); expect(work(F)).toHaveLength(1); expect(work(F)[0]).toContain('Work of College room 3 (');
    await page.evaluate(() => fcwList()); await expect(M(page)).toContainText('protected with a password'); await M(page).locator('[data-fcw]').click(); await page.locator('#fcPw').fill('green river stone'); await page.getByRole('button', { name: 'Unlock' }).click(); await expect(page.locator('#appMsg')).toContainText('Restore backup'); await answer(page, 'Cancel');
    await page.evaluate(() => { window.__d = FCD.dir; const gone = () => { throw new DOMException('gone', 'NotFoundError'); }; FCD.dir = { name: 'FieldClass', kind: 'directory', getDirectoryHandle: async () => gone(), keys: gone }; }); await addD(page, 2, 'While away'); await expect(page.locator('#fcwBtn')).toContainText('Folder not found'); expect(await names(page)).toContain('While away');
    await page.evaluate(() => { FCD.dir = window.__d; }); await expect(page.locator('#fcwBtn')).toContainText('Copied', { timeout: 30_000 });
    // no copy when it is switched off
    await page.evaluate(() => go('settings')); await page.locator('[data-fcwopt]').uncheck(); await expect(page.locator('#fcwBtn')).toHaveCount(0);
  });
});

test('closing the window: asked only while a calculation runs', async ({ browser }) => {
  const ctx = await browser.newContext(), page = await ctx.newPage(); await open(page); const seen = []; page.on('dialog', d => { seen.push(d.type()); d.accept(); });
  await page.locator('#globalSearch').click(); await page.keyboard.type('a'); await page.reload(); await open(page); expect(seen).toEqual([]);
  await page.locator('#globalSearch').click(); await page.keyboard.type('a'); await page.evaluate(() => { content.insertAdjacentHTML('afterbegin', '<div id="zzOut"></div>'); fcBusy('zzOut', 'Long job', () => new Promise(() => {}), () => {}, () => {}); }); await page.reload(); expect(seen).toEqual(['beforeunload']); await ctx.close();
});

test('a backup file can be checked without changing the workspace', async ({ app }) => {
  const { page } = app; await addD(page, 1, 'Lake'); await page.evaluate(() => go('settings')); const f = page.locator('label', { hasText: 'Check a backup file' }).locator('input'); const good = Buffer.from(JSON.stringify({ app: 'FieldClass', exported: '2026-12-20T10:00:00Z', state: { datasets: [{ id: 9, name: 'Q', columns: ['a'], rows: [['1']] }], projects: [{ id: 1, title: 'P' }] } }));
  await f.setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: good }); await expect(page.locator('#appMsg')).toContainText('This backup can be restored'); await answer(page, 'OK'); expect(await names(page)).toEqual(['Lake']);
  await f.setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: good.subarray(0, 90) }); await expect(page.locator('#appMsg')).toContainText('nothing in it can be read'); await answer(page, 'OK');
});
