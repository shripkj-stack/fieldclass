// v2.0: the list of a section in the menu closes with a second click; long backups and drives that do not answer are explained.
import { test, expect, HTTP_URL } from './_app.mjs';
const nav = (page, p) => page.locator(`.sidebar .nav > button[data-page="${p}"]`), box = (page, p) => page.locator(`.sidebar .navsub[data-parent="${p}"]`);

test('menu: a second click closes the list, a third opens it, another page starts afresh', async ({ app }) => {
  const { page } = app;
  for (const p of ['research', 'data', 'stats']) {
    await expect(nav(page, p)).toHaveAttribute('aria-expanded', 'false'); await nav(page, p).click(); await expect(box(page, p)).toBeVisible(); await expect(nav(page, p)).toHaveAttribute('aria-expanded', 'true');
    await nav(page, p).click(); await expect(box(page, p)).toBeHidden(); await expect(nav(page, p)).toHaveAttribute('aria-expanded', 'false'); await expect(nav(page, p)).toHaveClass(/active/);
    await nav(page, p).click(); await expect(box(page, p)).toBeVisible(); await nav(page, p).click(); await expect(box(page, p)).toBeHidden();
  }
  // closed, then away and back: open again. A page of the section, opened from elsewhere, shows its list
  await nav(page, 'home').click(); await nav(page, 'stats').click(); await expect(box(page, 'stats')).toBeVisible();
  await nav(page, 'stats').click(); await page.evaluate(() => go('mixed')); await expect(box(page, 'stats')).toBeVisible(); await expect(box(page, 'stats').locator('.active')).toHaveCount(1);
  // from a page of the section the first click goes to the section, the second closes
  await nav(page, 'stats').click(); expect(await page.evaluate(() => current)).toBe('stats'); await expect(box(page, 'stats')).toBeVisible(); await nav(page, 'stats').click(); await expect(box(page, 'stats')).toBeHidden();
  // with the keyboard
  await nav(page, 'stats').focus(); for (const open of [true, false, true]) { await page.keyboard.press('Enter'); await expect(box(page, 'stats')).toBeVisible({ visible: open }); await page.waitForTimeout(150); /* another page would now have moved the focus to its heading */ await expect(nav(page, 'stats')).toBeFocused(); }
});

test('menu: from a tool, the click goes back to the overview and leaves the list open', async ({ app }) => {
  const { page } = app; await nav(page, 'stats').click(); const back = page.locator('#content .slback:visible');
  await page.evaluate(() => slOpen(SL_PAGES[0][0])); await expect(back).toHaveCount(1); await nav(page, 'stats').click(); await expect(back).toHaveCount(0); await expect(box(page, 'stats')).toBeVisible(); await nav(page, 'stats').click(); await expect(box(page, 'stats')).toBeHidden();
});

test('menu on a phone: the second click closes the list and keeps the menu open', async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: 390, height: 800 }); const open = () => page.locator('#navBtn').click(), shown = () => page.evaluate(() => document.documentElement.classList.contains('nav-open'));
  await open(); await nav(page, 'stats').click(); expect(await shown()).toBe(false); await open(); await expect(box(page, 'stats')).toBeVisible();
  await nav(page, 'stats').click(); await expect(box(page, 'stats')).toBeHidden(); expect(await shown()).toBe(true); await nav(page, 'stats').click(); await box(page, 'stats').locator('button').first().click(); expect(await shown()).toBe(false);
});

test('attached files: the fast conversion of the browser gives the same text and the same bytes', async ({ app }) => {
  expect(await app.page.evaluate(() => { const bad = [], P = Uint8Array.prototype, to = P.toBase64, from = Uint8Array.fromBase64, run = () => { const L = []; for (const n of [0, 1, 2, 3, 4, 255, 32767, 32768, 32769, 100001]) { const u = new Uint8Array(n); for (let i = 0; i < n; i++) u[i] = (i * 31 + (i >> 5)) & 255; const s = fcB64(u), t = t152B64(u.buffer), v = fcUnB64(s), w = t152FromB64(t); L.push([n, s, t, v.join(), new Uint8Array(w).join(), w.byteLength, w instanceof ArrayBuffer]); if (s !== t || v.join() !== u.join() || w.byteLength !== n) bad.push(n); } return JSON.stringify(L); };
    const a = run(); let b = a; if (to && from) { try { delete P.toBase64; delete Uint8Array.fromBase64; b = run(); } finally { P.toBase64 = to; Uint8Array.fromBase64 = from; } } let refused = 0; for (const f of [fcUnB64, t152FromB64]) try { f('%%%not'); } catch (e) { refused++; } return [bad, a === b, refused]; })).toEqual([[], true, 2]);
});

test('a second click while a backup is being made does not make another one', async ({ app }) => {
  const { page } = app; let n = 0; page.on('download', () => n++); await page.evaluate(async () => { await idbPut('fcfile:fscan', { name: 'scan.pdf', type: 'application/pdf', size: 3e6, data: new Uint8Array(3e6).buffer }); state.teachingMaterials.push({ id: 5, title: 'Scan', fileId: 'fscan' }); save(); });
  const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => { v10ExportBackup(); v10ExportBackup(); })]); await expect(page.locator('#appToasts')).toContainText('being made already'); await page.waitForTimeout(800); expect(n).toBe(1); await expect(page.locator('#appToasts')).not.toContainText('Making the backup');
  const o = JSON.parse(await (await import('node:fs')).promises.readFile(await d.path(), 'utf8')); expect([o.files.fscan.size, o.files.fscan.data.length]).toEqual([3e6, 4e6]);
  await Promise.all([page.waitForEvent('download'), page.evaluate(() => v10ExportBackup())]);
});

test.describe('a drive that does not answer', () => {
  test.use({ appUrl: HTTP_URL }); test.skip(({ browserName }) => browserName !== 'chromium', 'folders need Chrome or Edge');
  test('is reported; the app goes on, and a slow drive that finishes is all right again', async ({ app }) => {
    const { page } = app; await page.evaluate(async () => { window.FCW_LIMIT = 1500; window.FCW_WAIT = 1e9; const r = await navigator.storage.getDirectory(); state.projects.push({ id: 1, title: 'Trees' }); save(); await storageFlush(); FCD.dir = await r.getDirectoryHandle('FieldClass', { create: true }); FCD.st = 'on'; await fcdMake(true); await fcwWrite();
      window._w = fcdWrite; window._go = []; fcdWrite = (...a) => new Promise((res, rej) => _go.push(() => window._w(...a).then(res, rej))); });
    await page.evaluate(() => { state.projects[0].aim = 'x'; save(); FCX.fcwNow(); }); await expect(page.locator('#appMsg')).toContainText('no longer answers'); await expect(page.locator('#fcwBtn')).toContainText('Drive is slow'); await page.locator('#appMsg button').last().click();
    // asked again: an answer at once, and no second writer
    await page.evaluate(() => FCX.fcwNow()); await expect(page.locator('#appMsg')).toContainText('not finished yet'); await page.locator('#appMsg button').last().click(); expect(await page.evaluate(() => _go.length)).toBe(1);
    await nav(page, 'stats').click(); await expect(page.locator('#content h2').first()).toContainText('Statistics Lab');
    // a file for the folder, and the automatic backup, are reported too
    await page.evaluate(async () => { FS_MODE = 'folder'; download('a,b', 'table.csv', 'text/csv'); abDir = await fcdDir('Backups'); abState = 'on'; abBackupNow(false); }); await expect(page.locator('#appToasts')).toContainText('“table.csv” is not written yet'); await expect(page.locator('#appToasts')).toContainText('The backup in your backup folder is not finished yet');
    await page.evaluate(async () => { fcdWrite = window._w; _go.splice(0).forEach(f => f()); }); await expect(page.locator('#fcwBtn')).toContainText('Copied'); expect(await page.evaluate(() => FCW.busy)).toBe(false);
  });
});
