// v1.57: backup status indicator, firmer reminder, recovery of an empty workspace;
// automatic folder backups (v1.43/1.44/1.52) written plain or encrypted.
import { test, expect, answer, freshApp, HTTP_URL } from './_app.mjs';

const level = page => page.evaluate(() => { fcBkStatus(); const b = document.getElementById('fcBkStat'); return b ? [b.dataset.lv, b.textContent.trim()] : null; });
const ago = (page, hours) => page.evaluate(h => { abCfg.lastManualAt = new Date(Date.now() - h * 3600e3).toISOString(); abCfg.lastBackupAt = null; abCfg.itemsAt = fcUserItems(); }, hours);

test('status indicator: hidden, red, amber, green; click opens the backup settings', async ({ app }) => {
  const { page } = app;
  expect(await level(page), 'hidden while there is no work of your own').toBeNull();
  await page.evaluate(() => { fcLoadSample(); });
  await page.waitForTimeout(800);
  expect(await level(page), 'sample data alone does not count').toBeNull();

  await page.evaluate(() => { state.projects.push({ id: 1, title: 'Mine', type: 'Study', status: 'Planning' }); save(); go('home'); });
  expect((await level(page))[0]).toBe('red');
  expect((await level(page))[1]).toContain('Not backed up');
  await ago(page, 72); expect((await level(page))[0]).toBe('amber');
  await ago(page, 9 * 24); expect((await level(page))[0]).toBe('red');
  await ago(page, 2); expect(await level(page)).toEqual(['green', expect.stringContaining('2 h ago')]);

  // Many items added a day after the last backup: amber, plus the firmer reminder bar
  await ago(page, 30);
  await page.evaluate(() => { for (let i = 0; i < 120; i++) state.questions.push({ id: 'q' + i, question: 'Q' + i, type: 'MCQ' }); save(); abRenderBar(); });
  expect((await level(page))[0]).toBe('amber');
  await expect(page.locator('#bkBar')).toContainText('since your last backup');

  await page.click('#fcBkStat');
  await page.waitForFunction(() => current === 'settings');
  await expect(page.locator('.fcflash')).toHaveCount(1);
});

test.describe('folder backups (served over http, needed for the browser file system)', () => {
  test.use({ appUrl: HTTP_URL });

  test('automatic backups are encrypted when protection is on, and an empty workspace recovers from the newest one', async ({ app, browser }) => {
    const { page } = app;
    await page.evaluate(async () => {
      const fid = 'ftest';
      await t152FilePut(fid, new File(['%PDF-1.4 hello'], 'notes.pdf', { type: 'application/pdf' }));
      state.teachingMaterials.push({ id: 'rx', title: 'Attached notes', kind: 'Notes', fileId: fid, fileName: 'notes.pdf' });
      state.projects.push({ id: 98, title: 'AUTO-SECRET', type: 'Study', status: 'Planning' }); save();
      // Use the browser's private file system as the "backup folder"
      const root = await navigator.storage.getDirectory(), d = await root.getDirectoryHandle('bk', { create: true });
      if (typeof d.queryPermission !== 'function') { d.queryPermission = async () => 'granted'; d.requestPermission = async () => 'granted'; }
      abDir = d; abState = 'on';
    });
    const files = () => page.evaluate(async () => { const out = {}; for await (const [n, h] of abDir.entries()) { const t = await (await h.getFile()).text(); out[n] = { enc: t.includes('"encrypted"'), secret: t.includes('AUTO-SECRET') || t.includes('JVBERi0xLjQgaGVsbG8'), text: t }; } return out; });
    const backUp = async () => { await page.evaluate(() => abBackupNow(true)); await page.waitForTimeout(1500); };

    await backUp();
    let f = Object.values(await files());
    expect(f.length).toBeGreaterThanOrEqual(2);
    expect(f.every(x => !x.enc && x.secret), 'unprotected automatic backups are plain').toBe(true);

    await page.evaluate(async () => {
      const salt = crypto.getRandomValues(new Uint8Array(16)), key = await fcDeriveKey('pass word 123', salt, FC_KDF_ITER);
      FC_PROT = { on: true, salt, iter: FC_KDF_ITER, key, hint: '', since: new Date().toISOString() }; await idbPut(FC_PROT_KEY, FC_PROT);
      abCfg.filesSig = null; for await (const [n] of abDir.entries()) await abDir.removeEntry(n);
    });
    await backUp();
    const all = await files(); f = Object.values(all);
    expect(f.length).toBeGreaterThanOrEqual(2);
    expect(f.every(x => x.enc && !x.secret), 'workspace and attachments backups are encrypted').toBe(true);
    expect(await level(page)).toEqual(['green', expect.stringContaining('🔒')]);

    // Another browser opens FieldClass empty
    const other = await freshApp(browser, HTTP_URL), q = other.page;
    await q.getByRole('button', { name: 'I used FieldClass before' }).click(); await expect(q.locator('#fcRecover')).toHaveAttribute('open', '');
    expect(await level(q)).toBeNull();
    await q.evaluate(async files => {
      const root = await navigator.storage.getDirectory(), d = await root.getDirectoryHandle('copy', { create: true });
      for (const [n, t] of Object.entries(files)) { const w = await (await d.getFileHandle(n, { create: true })).createWritable(); await w.write(t); await w.close(); }
      window.showDirectoryPicker = async () => d;
    }, Object.fromEntries(Object.entries(all).map(([n, x]) => [n, x.text])));
    await q.getByRole('button', { name: 'Find the newest backup in a folder…' }).click();
    await answer(q, 'Open this backup');
    await q.fill('#fcPw', 'pass word 123'); await q.click('#tModal [data-ok]');
    await answer(q, 'Replace');
    await q.waitForFunction(() => state.projects.some(p => p.title === 'AUTO-SECRET'));
    await answer(q, 'Restore attached files');/* the password is asked once for all files (v2.3) */
    await q.waitForFunction(() => t152FileGet('ftest').then(f => !!f));
    await q.evaluate(() => go('home'));
    await expect(q.locator('#fcRecover'), 'the recovery card goes once work is back').toHaveCount(0);
    expect(other.errors).toEqual([]);
    await other.ctx.close();
  });
});
