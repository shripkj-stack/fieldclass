// v2.3: attached files in several backup files: nothing left out, nothing written again without need, the last copy of a file is never replaced.
import { test, expect, freshApp, answer, HTTP_URL } from './_app.mjs';
test('groups: a file keeps its place, new ones fill up, an empty group closes', async ({ app }) => {
  expect(await app.page.evaluate(() => { const f = (...L) => L.map(([a, b]) => [a, b]), s = P => P.map(g => g.map(x => x[0]).join('')); const A = fcwSplit([], f(['a', 60], ['b', 50], ['c', 200], ['d', 10]), 100), B = fcwSplit(A, f(['a', 60], ['c', 200], ['d', 10], ['e', 30], ['g', 95]), 100);
    return [s(A), s(B), s(fcwSplit(B, f(['c', 200], ['d', 10]), 100)), fcwSplit([], [], 100), fcwSplit([[['a', 60], ['b', 30]]], f(['a', 60], ['b', 70]), 100).length]; }))
    .toEqual([['a', 'bd', 'c'], ['a', 'de', 'c', 'g'], ['d', 'c'], [], 2]);
  expect(await app.page.evaluate(() => [fcwFile('files', 'PC', 'k7f3m', '', 1), fcwFile('files', 'PC', 'k7f3m', '', 3), fcwParse('Attached files of PC (k7f3m) part 3.json').part, fcwParse('Attached files of PC (k7f3m).json').part, fcwParse('Work of PC (k7f3m) part 2.json'), fcwParse('Attached files of PC (k7f3m) before 2026-12-31 2 part 2.json').old])).toEqual(['Attached files of PC (k7f3m).json', 'Attached files of PC (k7f3m) part 3.json', 3, 1, null, true]);
});
test.describe('in folders', () => {
  test.use({ appUrl: HTTP_URL }); test.skip(({ browserName }) => browserName !== 'chromium', 'folders need Chrome or Edge');
  const setup = page => page.evaluate(async () => { window.FCW_WAIT = 1e9; window.FCB_PART_LIMIT = 100; window.FCB_ONE_LIMIT = 1000; const r = await navigator.storage.getDirectory(), d = n => r.getDirectoryHandle(n, { create: true }); window.att = async (id, n, v = 7) => { await idbPut('fcfile:' + id, { name: id + '.pdf', type: 'application/pdf', size: n, data: new Uint8Array(n).fill(v).buffer, saved: 1 }); if (!state.teachingMaterials.some(m => m.fileId === id)) state.teachingMaterials.push({ id: 'r' + id, title: id, fileId: id }); save(); };
    window.gone = id => { state.teachingMaterials = state.teachingMaterials.filter(m => m.fileId !== id); state.trash = []; save(); }; abDir = await d('one'); abDir2 = await d('two'); abState = ab2State = 'on'; window.writes = []; const w = fcdWrite; window.fcdWrite = async (h, n, x) => { writes.push(h.name + ':' + n.replace(FCW.me.tag, 'T')); return w(h, n, x); };
    window.look = async h => { const o = {}; for await (const [n, f] of h.entries()) if (/attach/i.test(n)) { const t = await (await f.getFile()).text(); o[n.replace(FCW.me.tag, 'T')] = Object.keys(JSON.parse(t).files || {}).join(); } return Object.fromEntries(Object.entries(o).sort()); }; await fcwMe(); });
  const A = 'fieldclass_attachments_T';
  test('backups: groups in both folders, only the changed group is written again, a failed second folder catches up', async ({ app }) => {
    const { page } = app; await setup(page); await page.evaluate(async () => { for (const [i, n] of [['fa', 60], ['fb', 50], ['fc', 90]]) await att(i, n); await t152BackupAttachments(true); });
    const all = { [A + '.json']: 'fa', [A + '_2.json']: 'fb', [A + '_3.json']: 'fc' }; expect(await page.evaluate(async () => [await look(abDir), await look(abDir2)])).toEqual([all, all]);
    expect(await page.evaluate(async () => { writes.length = 0; await t152BackupAttachments(true); return writes.length; })).toBe(0);
    expect(await page.evaluate(async () => { await att('fd', 40); await t152BackupAttachments(true); return writes; })).toEqual(['one:' + A + '_2.json', 'two:' + A + '_2.json']);
    /* one folder lost a file */
    expect(await page.evaluate(async () => { writes.length = 0; await abDir2.removeEntry(`fieldclass_attachments_${FCW.me.tag}_3.json`); await t152BackupAttachments(true); return writes; })).toEqual(['two:' + A + '_3.json']);
    /* fewer files: the group left over goes away; the second folder fails once */
    expect(await page.evaluate(async () => { const w = fcdWrite; window.fcdWrite = async (h, ...a) => { if (h === abDir2) throw new Error('unplugged'); return w(h, ...a); }; gone('fa'); await t152BackupAttachments(true); window.fcdWrite = w; const a = [await look(abDir), Object.keys(await look(abDir2)).length]; await t152BackupAttachments(true); return [...a, await look(abDir2)]; }))
      .toEqual([{ [A + '.json']: 'fb,fd', [A + '_2.json']: 'fc' }, 3, { [A + '.json']: 'fb,fd', [A + '_2.json']: 'fc' }]);
    await expect(page.locator('#appToasts')).toContainText('unplugged');
  });
  test('a file that this browser has lost: the backup that still holds it is kept, also after an update from 2.2', async ({ app }) => {
    const { page } = app; await setup(page);
    const r = await page.evaluate(async () => { for (const [i, n] of [['fa', 60], ['fb', 30]]) await att(i, n); await t152BackupAttachments(true); /* as 2.2 left it */abCfg.bkParts = undefined; await idbDel('fcfile:fa'); await t152BackupAttachments(true); return [await look(abDir), await look(abDir2)]; });
    for (const F of r) { expect(Object.values(F).sort()).toEqual(['fa,fb', 'fb']); expect(Object.keys(F).some(n => /_before_\d{4}/.test(n))).toBe(true); }
    /* it stays, and is made once */expect(await page.evaluate(async () => { await att('fz', 5); await t152BackupAttachments(true); await att('fy', 5); await t152BackupAttachments(true); return Object.keys(await look(abDir)).length; })).toBe(2);
    expect(await page.evaluate(async () => { for (const k of await t152FileKeys()) await idbDel(k); writes.length = 0; await t152BackupAttachments(true); return [writes.length, Object.keys(await look(abDir)).length]; }), 'nothing is replaced when all files are gone').toEqual([0, 2]);
  });
  test('a file that is too large for any backup is named, and the others are backed up', async ({ app }) => {
    const { page } = app; await setup(page); expect(await page.evaluate(async () => { await att('fbig', 1001); await att('fs', 10); await t152BackupAttachments(true); return look(abDir); })).toEqual({ [A + '.json']: 'fs' });
    await expect(page.locator('#appToasts')).toContainText('too large for a backup file: “fbig.pdf”');
    const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => v10ExportBackup())]); const fs = await import('node:fs'); expect(Object.keys(JSON.parse(fs.readFileSync(await d.path(), 'utf8')).files)).toEqual(['fs']);
  });
  for (const lock of [false, true]) test(`the copy of the work: another computer gets every file${lock ? ', the password is asked once' : ''}`, async ({ app, browser }) => {
    const { page } = app; await setup(page); await page.evaluate(async lock => { if (lock) { const salt = crypto.getRandomValues(new Uint8Array(16)); FC_PROT = { on: true, salt, iter: 20000, key: await fcDeriveKey('correct horse', salt, 20000), hint: '' }; await idbPut(FC_PROT_KEY, FC_PROT); } for (const [i, n] of [['fa', 60], ['fb', 50], ['fc', 90]]) await att(i, n, i.charCodeAt(1)); state.projects.push({ id: 1, title: 'Moss' }); save(); const r = await navigator.storage.getDirectory(); window.showDirectoryPicker = async () => r.getDirectoryHandle('usb', { create: true }); await fcdPick(); for (let i = 0; i < 100 && FCW.st !== 'ok'; i++) { await new Promise(r => setTimeout(r, 100)); await fcwWrite(); } }, lock);
    await expect.poll(() => page.evaluate(() => FCW.st)).toBe('ok');
    const F = await page.evaluate(async () => { const o = {}; for await (const [n, h] of (await fcdDir('Workspace')).entries()) o[n] = await (await h.getFile()).text(); return o; }); expect(Object.keys(F).filter(n => /^Attached/.test(n)).map(n => /part \d/.exec(n)?.[0] || '').sort()).toEqual(['', 'part 2', 'part 3']);
    /* a new name for the computer: every part goes with it */
    expect(await page.evaluate(async () => { go('settings'); await new Promise(r => setTimeout(r, 300)); document.getElementById('fcwName').value = 'Lab'; await FCX.fcwRename(); return (await fcdNames(await fcdDir('Workspace'))).filter(n => /^Attached/.test(n)).map(n => /of Lab \(/.test(n)); })).toEqual([true, true, true]);
    const { ctx, page: B, errors } = await freshApp(browser, HTTP_URL); await B.evaluate(async F => { window.FCW_WAIT = 1e9; const r = await navigator.storage.getDirectory(), u = await (await r.getDirectoryHandle('usb', { create: true })).getDirectoryHandle('FieldClass', { create: true }), w = await u.getDirectoryHandle('Workspace', { create: true }); for (const [n, t] of Object.entries(F)) { const s = await (await w.getFileHandle(n, { create: true })).createWritable(); await s.write(t); await s.close(); } window.asked = 0; const ask = fcAskPassword; window.fcAskPassword = (...a) => { asked++; return ask(...a); }; FCD.dir = u; FCD.st = 'on'; window.done = fcwOthers().then(L => fcwOpen(L.find(x => !x.own))); }, F);
    if (lock) { await B.fill('#fcPw', 'correct horse'); await B.click('#tModal [data-ok]'); } await answer(B, 'Replace everything'); await B.evaluate(() => window.done);
    expect(await B.evaluate(async () => [state.projects[0].title, asked, ...await Promise.all(['fa', 'fb', 'fc'].map(async i => { const u = new Uint8Array((await t152FileGet(i)).data); return [u.length, u[0]]; }))])).toEqual(['Moss', lock ? 1 : 0, [60, 97], [50, 98], [90, 99]]); expect(errors).toEqual([]); await ctx.close();
  });
});
