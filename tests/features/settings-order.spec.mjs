// v2.2.1: Settings & Backup: every card in its section, none lost, also after the page is drawn again.
import { test, expect } from './_app.mjs';
const map = page => page.evaluate(() => [...document.querySelectorAll('#content .setsec')].map(s => [s.id, ...[...s.querySelectorAll('.setcols>div>.card')].map(c => (c.querySelector('h3').textContent.trim().replace(/^[^\w]+/, '')))]));
const WANT = [['set-backup', 'Manual backup and restore', 'Backup protection', 'Automatic backups to a folder'], ['set-folders', 'FieldClass folder', 'Where should files be saved?'], ['set-undo', 'Recently deleted', 'Safety copies'],
  ['set-you', 'Your profile', 'How you use FieldClass', 'Appearance'], ['set-more', 'Sample workspace', 'For other programs', 'Update & install'], ['set-storage', 'Storage', 'Workspace contents']];
test('six sections with every card, also when the page is drawn again', async ({ app }) => {
  const { page } = app; for (let i = 0; i < 3; i++) { await page.evaluate(() => go('settings')); await expect(page.locator('#fcProtCard')).toHaveCount(1); expect(await map(page)).toEqual(WANT); }
  await expect(page.locator('#content .card').filter({ has: page.locator('h3') })).toHaveCount(15); await expect(page.locator('.setnav button')).toHaveCount(6);
  await page.locator('.setnav').getByRole('button', { name: 'Get something back' }).click(); await expect(page.locator('#seth-undo')).toBeFocused(); await expect(page.locator('#seth-undo')).toBeInViewport();
});
test('a card without a place is shown; nothing is wider than a phone', async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: 390, height: 800 }); await page.evaluate(() => { const real = ioSettingsCard; window.ioSettingsCard = () => { real(); content.insertAdjacentHTML('beforeend', '<div class="card"><h3>New card</h3></div>'); }; go('settings'); });
  await expect(page.locator('#set-more')).toContainText('New card'); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
