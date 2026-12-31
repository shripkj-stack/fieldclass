// v2.2: backups are made in the background: the same file as before, from the worker and from the page; nothing is lost when the worker fails.
import { test, expect, answer, freshApp, HTTP_URL } from './_app.mjs';
import fs from 'node:fs';
/** a workspace with many kinds of values, and two attached files */
const fill = page => page.evaluate(async () => {
  state.projects.push({ id: 1, title: 'Weir “ü” 𝒳 \u2028 @@CHECK@@ $& $1', none: null, un: undefined, n: -0, f: 1e-7 }); state.datasets.push({ id: 2, name: 'Rainfall', columns: ['day', 'mm'], rows: Array.from({ length: 500 }, (_, i) => [String(i), (i * 0.37).toFixed(2)]), schema: { 10: 'b', 2: 'a' } });
  for (const [f, n] of [['fA', 100001], ['fB', 7]]) { const u = new Uint8Array(n).map((_, i) => i * 31 & 255); await idbPut('fcfile:' + f, { name: f + '.pdf', type: 'application/pdf', size: n, data: u.buffer, saved: 1 }); state.teachingMaterials.push({ id: 'r' + f, title: f, fileId: f }); } save(); await storageFlush(); });
const download = async (page, info) => { const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => v10ExportBackup())]), f = info.outputPath(Math.random().toString(36).slice(2) + '.json'); await d.saveAs(f); return f; };
const protect = page => page.evaluate(async () => { const salt = crypto.getRandomValues(new Uint8Array(16)); FC_PROT = { on: true, salt, iter: 20000, key: await fcDeriveKey('correct horse', salt, 20000), hint: 'h' }; await idbPut(FC_PROT_KEY, FC_PROT); });

test('the worker and the page make the same file as the writer of 2.1, byte for byte', async ({ app }) => {
  const { page } = app; await fill(page);
  const r = await page.evaluate(async () => {
    const T = b => new TextDecoder().decode(b), at = '2026-12-31T00:00:00.000Z', out = {}, files = {}; for (const f of ['fA', 'fB']) { const x = await t152FileGet(f); files[f] = { name: x.name, type: x.type, size: x.size, data: t152B64(x.data) }; }
    const old = [await fcBackupText({ exported: at }, 2, files), await fcBackupText({ exported: at, automatic: true }, 1), JSON.stringify({ app: 'FieldClass', version: APP_VERSION, exported: at, fieldclassAttachments: true, files })];
    const make = async () => [await fcBackupMake({ extra: { exported: at }, indent: 2, files: ['fA', 'fB'] }), await fcBackupMake({ extra: { exported: at, automatic: true }, indent: 1 }), await fcBackupMake({ only: true, extra: { exported: at, fieldclassAttachments: true }, files: ['fA', 'fB', 'gone'] })];
    const was = { ...FC_BKW }, W = await make(); out.worker = FC_BKW.worker - was.worker; FC_BKW_OFF = true; const P = await make(); out.page = FC_BKW.page - was.page; FC_BKW_OFF = false;
    out.same = old.map((t, i) => [t === T(W[i].bytes), t === T(P[i].bytes), W[i].hash === P[i].hash]); out.check = [await fcBackupSame(() => W[0].bytes.slice(), W[0]), await fcBackupSame(() => { const b = W[0].bytes.slice(); b[50] ^= 1; return b; }, W[0]), await fcBackupSame(() => null, W[0]), await fcBackupSame(() => new Uint8Array(), W[0])]; return out; });
  expect(r).toEqual({ worker: 3, page: 3, same: [[true, true, true], [true, true, true], [true, true, true]], check: [true, false, false, false] });
});

test('a protected backup from the worker: only the password opens it, a changed file is noticed', async ({ app, browser }, info) => {
  const { page } = app; await fill(page); await protect(page);
  const r = await page.evaluate(async () => { const was = FC_BKW.worker, M = await fcBackupMake({ extra: { automatic: true }, indent: 1 }), o = JSON.parse(new TextDecoder().decode(M.bytes)), t = await fcOpenSealed(o, 'correct horse'); let wrong = false; try { await fcOpenSealed(o, 'other'); } catch (e) { wrong = e.wrongPassword; }
    const other = await fcBackupMake({ extra: { automatic: true }, indent: 1 }); return [FC_BKW.worker - was, o.encrypted, o.automatic, o.hint, 'state' in o, JSON.parse(t).state.datasets[0].rows.length, wrong, await fcBackupSame(() => M.bytes.slice(), M), await fcBackupSame(() => other.bytes.slice(), M)]; });
  expect(r).toEqual([2, 'AES-256-GCM', true, 'h', false, 500, true, true, false]);
  const f = await download(page, info); expect(fs.readFileSync(f, 'utf8')).not.toContain('Rainfall');
  const { ctx, page: B, errors } = await freshApp(browser, page.url()); await B.evaluate(() => go('settings')); await B.setInputFiles('input[type=file][data-onchange="restore(event)"]', f); await B.fill('#fcPw', 'correct horse'); await B.click('#tModal [data-ok]'); await answer(B, 'Replace everything');
  await expect.poll(() => B.evaluate(async () => [state.projects[0]?.title, (await t152FileGet('fA'))?.data.byteLength, new Uint8Array((await t152FileGet('fB'))?.data || 0).join()])).toEqual(['Weir “ü” 𝒳 \u2028 @@CHECK@@ $& $1', 100001, '0,31,62,93,124,155,186']); expect(errors).toEqual([]); await ctx.close();
});

test('a worker that cannot start, stops, answers with an error or not at all: the page makes the backup', async ({ app }) => {
  const { page } = app; await fill(page);
  expect(await page.evaluate(async () => { const Real = window.Worker, out = [], T = async () => { const M = await fcBackupMake({ indent: 1, files: ['fA'] }), o = JSON.parse(new TextDecoder().decode(M.bytes)); return [o.files.fA.data.length, o.state.datasets[0].rows.length, FC_BKW.why]; };
    window.Worker = function () { throw new Error('no workers'); }; out.push(await T());
    window.Worker = function () { const k = { postMessage() { }, terminate() { } }; setTimeout(() => k.onerror({ message: 'refused' }), 5); return k; }; out.push(await T());
    window.Worker = function (u) { const k = new Real(u), post = k.postMessage.bind(k); k.postMessage = (m, t) => m.op === 'make' ? k.onmessage({ data: { n: m.n, error: 'out of memory' } }) : post(m, t); return k; }; out.push(await T());
    window.FC_BKW_LIMIT = 700; window.Worker = function (u) { const k = new Real(u), post = k.postMessage.bind(k); k.postMessage = (m, t) => { if (m.op !== 'make') post(m, t); }; return k; }; out.push(await T());
    window.Worker = function () { return { postMessage() { }, terminate() { } }; }; out.push(await T());
    /* too large for one text: said, and not tried again on the page */window.FC_BKW_LIMIT = 0; const n = FC_BKW.page; window.Worker = function (u) { const k = new Real(u), post = k.postMessage.bind(k); k.postMessage = (m, t) => m.op === 'make' ? k.onmessage({ data: { n: m.n, error: 'Invalid string length', big: true } }) : post(m, t); return k; };
    try { await T(); } catch (e) { out.push([e.message.includes('too large for one backup file'), FC_BKW.page - n]); } window.Worker = Real; return out; }))
    .toEqual([[133336, 500, 'no workers'], [133336, 500, 'refused'], [133336, 500, 'out of memory'], [133336, 500, 'no answer'], [133336, 500, 'no answer at the start'], [true, 0]]);
});

test('a change while a backup is being made belongs to the next one', async ({ app }) => {
  const { page } = app; await fill(page);
  expect(await page.evaluate(async () => { const p = fcBackupMake({ indent: 1 }); state.datasets[0].name = 'CHANGED'; state.projects.length = 0; const s = JSON.parse(new TextDecoder().decode((await p).bytes)).state; return [s.datasets[0].name, s.projects.length]; })).toEqual(['Rainfall', 1]);
});

test.describe('folders', () => {
  test.use({ appUrl: HTTP_URL }); test.skip(({ browserName }) => browserName !== 'chromium', 'folders need Chrome or Edge');
  const setup = page => page.evaluate(async () => { window.FCW_WAIT = 1e9; const r = await navigator.storage.getDirectory(), d = n => r.getDirectoryHandle(n, { create: true }); abDir = await d('one'); abDir2 = await d('two'); abState = ab2State = 'on'; window.look = async h => { const o = {}; for await (const [n, f] of h.entries()) if (f.kind === 'file') o[n] = await (await f.getFile()).text(); return o; }; });
  test('both folders get the same file, made once; a change during the backup is still waiting afterwards', async ({ app }) => {
    const { page } = app; await fill(page); await setup(page);
    const r = await page.evaluate(async () => { const w = fcdWrite; let n = 0; window.fcdWrite = async (...a) => { if (!n++) { state.projects[0].title = 'later'; save(); } return w(...a); }; const real = fcBackupMake; let made = 0; window.fcBackupMake = o => { if (!o.only) made++; return real(o); }; backupDirty = true; const ok = await abBackupNow(false); window.fcdWrite = w; window.fcBackupMake = real;
      const A = await look(abDir), B = await look(abDir2), k = Object.keys(A).find(x => /autobackup/.test(x)); return [ok, made, backupDirty, JSON.stringify(A) === JSON.stringify(B), Object.keys(A).length, JSON.parse(A[k]).state.projects[0].title.slice(0, 4), FC_BKW.page]; });
    expect(r).toEqual([true, 1, true, true, 2, 'Weir', 0]);
  });
  test('the first folder fails: the second one still gets a backup, and the first is tried again', async ({ app }) => {
    const { page } = app; await fill(page); await setup(page);
    expect(await page.evaluate(async () => { const w = fcdWrite, one = abDir; window.fcdWrite = async (d, ...a) => { if (d === one) throw new Error('disk full'); return w(d, ...a); }; backupDirty = false; const ok = await abBackupNow(false); window.fcdWrite = w; return [ok, backupDirty, abCfg.lastError, Object.keys(await look(abDir2)).filter(n => /autobackup/.test(n)).length]; })).toEqual([false, true, 'disk full', 1]);
  });
  test('attached files that cannot be written to the folder: the user is told', async ({ app }) => {
    const { page } = app; await fill(page); await setup(page); await page.evaluate(async () => { const real = fcBackupMake; window.fcBackupMake = o => o.only ? Promise.reject(fcbTooBig()) : real(o); await abBackupNow(false); window.fcBackupMake = real; });
    await expect(page.locator('#appToasts')).toContainText('too large for one backup file');
  });
});
