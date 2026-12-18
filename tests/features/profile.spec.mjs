// v1.55: profile (name, title, photo) — greeting, avatar, outputs, backup, clearing; no HTML injection.
import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);
import { test, expect, answer, open } from './_app.mjs';

test('profile: set with a photo, used in greeting and outputs, kept in backups, cleared', async ({ app }, info) => {
  const { page } = app;
  await expect(page.locator('.welcome h2')).toHaveText(/^Welcome to FieldClass/);
  const jpg = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 400; const x = c.getContext('2d'); x.fillStyle = '#3a7'; x.fillRect(0, 0, 400, 400); return c.toDataURL('image/jpeg').split(',')[1]; });

  await page.click('.topright .avatar');
  await page.selectOption('#pf_title', 'Dr.');
  await page.fill('#pf_name', 'Test Person'); await page.fill('#pf_designation', 'Assistant Professor');
  await page.fill('#pf_department', 'Department of Zoology'); await page.fill('#pf_institution', 'Example College');
  await page.setInputFiles('#pf_file', { name: 'face.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(jpg, 'base64') });
  await expect(page.locator('.pfpick')).toContainText('Change photo');
  await page.click('#tModal [data-ok]');

  await expect(page.locator('.welcome h2')).toContainText('Dr. Person');
  await expect(page.locator('.topright .avatar img')).toHaveCount(1);
  const photo = await page.evaluate(() => state.profile.photo);
  expect(photo.startsWith('data:image/')).toBe(true);

  await page.waitForTimeout(500);
  await page.reload(); await open(page);
  await expect(page.locator('.welcome h2'), 'kept after reload').toContainText('Dr. Person');

  await page.evaluate(() => { fcLoadSample(); delete state.examWorking; });
  expect(await page.evaluate(() => tExamState().draft.institution)).toContain('Example College');

  const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => v10ExportBackup())]);
  const f = info.outputPath('b.json'); await d.saveAs(f);
  expect(JSON.parse(require('node:fs').readFileSync(f, 'utf8')).state.profile.name).toBe('Test Person');

  await page.evaluate(() => { state.profile.name = '<img src=x onerror=window.__x=1>'; state.profile.greet = ''; state.profile.designation = '<b onmouseover=x>'; save(); go('home'); pfEdit(); });
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => !!window.__x), 'names are shown as text, not HTML').toBe(false);
  await page.evaluate(() => tCloseModal());

  await page.evaluate(() => { go('settings'); setTimeout(pfClear, 0); });
  await answer(page, 'Clear profile');
  await expect(page.locator('.topright .avatar')).toHaveText('FC');
});
