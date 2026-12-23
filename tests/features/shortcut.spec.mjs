// v1.75: the steps after "Create desktop app shortcut" are shown in Settings & Backup (Windows, app opened from its file).
import { test, expect } from './_app.mjs';
for (const [browser, exe] of [['Chrome', 'chrome.exe'], ['Edge', 'msedge.exe']]) test(`Windows shortcut steps, ${browser}`, async ({ app }) => {
  const { page } = app; await page.evaluate(b => { const o = brtdContext; window.brtdContext = () => ({ ...o(), os: 'Windows', file: true, browser: b, url: 'file:///D:/My%20apps/fieldclass.html' }); go('settings'); }, browser);
  const box = page.locator('#content .card').filter({ has: page.getByRole('button', { name: /Create desktop app shortcut/ }) }).last();
  await expect(box).toContainText('tick Unblock and click OK'); await expect(box).toContainText('More info → Run anyway');
  await box.getByText('make the shortcut by hand').click(); await expect(box.locator('#scLine')).toHaveText(`${exe} --app="file:///D:/My%20apps/fieldclass.html"`); await box.getByRole('button', { name: 'Copy' }).click(); await expect(box.getByRole('button', { name: /Copied|Selected/ })).toBeVisible();
  await box.screenshot({ path: `/tmp/sc_${browser}.png` }).catch(() => {});
  const [d] = await Promise.all([page.waitForEvent('download'), box.getByRole('button', { name: /Create desktop app shortcut/ }).click()]); expect(d.suggestedFilename()).toBe('Create FieldClass shortcut.cmd'); await expect(page.getByText('Almost done')).toBeVisible();
});
