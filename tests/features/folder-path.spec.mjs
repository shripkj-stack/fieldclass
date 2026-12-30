// v2.2.1: the place of the backups in Settings & Backup: the names the browser tells, and the full path that the user adds.
import { test, expect, HTTP_URL } from './_app.mjs';
test.use({ appUrl: HTTP_URL });
test('a pasted path is read, or refused in plain words', async ({ app }) => {
  expect(await app.page.evaluate(() => [fpClean(' "D:\\FC\\Backups\\" ', 'Backups'), fpClean('D:/FC/backups', 'Backups'), fpClean('E:', 'x'), fpClean('\\\\srv\\share\\Backups', 'Backups'), fpClean('/Users/me/Backups/', 'Backups'), fpClean('', 'x'), fpClean('This PC > Backups', 'Backups').error.slice(0, 22), fpClean('D:\\Other', 'Backups').error.slice(0, 18), fpClean('file:///D:/Backups', 'Backups').error.slice(0, 14),
    fpJoin('E:\\', ['FieldClass', 'Backups']), fpJoin('/a/b', ['c']), fpOuter('D:\\FC\\FieldClass\\Backups', ['Backups']), fpOuter('E:\\Backups', ['Backups']), fpOuter('D:\\x\\Copies', ['Backups'])]))
    .toEqual([{ path: 'D:\\FC\\Backups' }, { path: 'D:\\FC\\backups' }, { path: 'E:\\' }, { path: '\\\\srv\\share\\Backups' }, { path: '/Users/me/Backups' }, { path: '' }, 'This is not a full pat', 'The path must end ', 'Paste the path', 'E:\\FieldClass\\Backups', '/a/b/c', 'D:\\FC\\FieldClass', 'E:\\', '']);
});
test.describe('with folders', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'folders need Chrome or Edge');
  test('names at once, one path for the FieldClass folder and its backups, gone with another folder', async ({ app }) => {
    const { page } = app, at = k => page.locator(`[data-fp="${k}"]`), say = page.locator('#tModalErr');
    await page.evaluate(async () => { window.FCW_WAIT = 1e9; const r = await navigator.storage.getDirectory(), u = await r.getDirectoryHandle('usb', { create: true }); window.pick = u; window.showDirectoryPicker = async () => window.pick; await fcdPick(); abDir2 = await r.getDirectoryHandle('Copies', { create: true }); ab2State = 'on'; go('settings'); });
    await expect(at('fc')).toHaveText('FieldClass'); await expect(at('bk')).toHaveText('FieldClass › Backups'); await expect(at('bk2')).toHaveText('Copies'); await expect(page.locator('[data-fpdl]')).toHaveText('Downloads folder');
    await page.locator('[data-fpb="bk"]').getByRole('button', { name: 'Add full path…' }).click(); const box = page.locator('#fpText'), ok = page.locator('#tModal [data-ok]');
    await box.fill('D:\\Work\\Pictures'); await ok.click(); await expect(say).toContainText('must end with the name of the folder: “Backups”'); await box.fill('D:\\Work\\Other\\Backups'); await ok.click(); await expect(say).toContainText('FieldClass\\Backups');
    await box.fill('"D:\\Work\\FieldClass\\Backups"'); await ok.click(); await expect(at('bk')).toHaveText('D:\\Work\\FieldClass\\Backups'); await expect(at('fc')).toHaveText('D:\\Work\\FieldClass'); await expect(at('bk2')).toHaveText('Copies');
    await page.locator('[data-fpb="bk2"]').getByRole('button', { name: 'Add full path…' }).click(); await box.fill('E:\\Copies'); await ok.click(); await expect(at('bk2')).toHaveText('E:\\Copies'); await expect(at('bk')).toHaveText('D:\\Work\\FieldClass\\Backups');
    await page.reload(); await page.waitForFunction(() => typeof FCD !== 'undefined' && FCD.st === 'on'); await page.evaluate(() => go('settings')); await expect(at('bk')).toHaveText('D:\\Work\\FieldClass\\Backups');
    expect(await page.evaluate(async () => { const t = new TextDecoder().decode((await fcBackupMake({ indent: 1 })).bytes); return t.includes('Work\\\\') || JSON.stringify(prInfo('x')).includes('Work'); }), 'the path is not in a backup or a problem report').toBe(false);
    await page.evaluate(async () => { const r = await navigator.storage.getDirectory(); window.showDirectoryPicker = async () => r.getDirectoryHandle('elsewhere', { create: true }); await abChooseFolder(); go('settings'); }); await expect(at('bk')).toHaveText('elsewhere'); await expect(at('fc')).toHaveText('D:\\Work\\FieldClass');
    await page.locator('[data-fpb="fc"]').getByRole('button', { name: 'Change path…' }).click(); await box.fill(''); await ok.click(); await expect(at('fc')).toHaveText('FieldClass');
  });
});
