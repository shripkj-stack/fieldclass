// v2.2.1: Settings & Backup: every card in its section, none lost, also after the page is drawn again.
import { test, expect } from './_app.mjs';
const map = page => page.evaluate(() => [...document.querySelectorAll('#content .setsec')].map(s => [s.id, ...[...s.querySelectorAll('.setcols>div>.card')].map(c => (c.querySelector('h3').textContent.trim().replace(/^[^\w]+/, '')))]));
const WANT = [['set-backup', 'Manual backup and restore', 'Backup protection', 'Automatic backups to a folder'], ['set-folders', 'FieldClass folder', 'Where should files be saved?'], ['set-undo', 'Recently deleted', 'Safety copies'],
  ['set-you', 'Your profile', 'How you use FieldClass', 'Appearance', 'Scientific names in charts'], ['set-more', 'Sample workspace', 'For other programs', 'Update & install'], ['set-storage', 'Storage', 'Workspace contents']];
test('six sections with every card, also when the page is drawn again', async ({ app }) => {
  const { page } = app; for (let i = 0; i < 3; i++) { await page.evaluate(() => go('settings')); await expect(page.locator('#fcProtCard')).toHaveCount(1); expect(await map(page)).toEqual(WANT); }
  await expect(page.locator('#content .card').filter({ has: page.locator('h3') })).toHaveCount(16); await expect(page.locator('.setnav button')).toHaveCount(6);
  await page.locator('.setnav').getByRole('button', { name: 'Get something back' }).click(); await expect(page.locator('#seth-undo')).toBeFocused(); await expect(page.locator('#seth-undo')).toBeInViewport();
});
for (const [w, h] of [[1300, 800], [1300, 2000], [390, 800]]) test(`the links stay in place and mark the section, ${w} × ${h}`, async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: w, height: h }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.evaluate(() => go('settings')); const nav = page.locator('.setnav'), on = nav.locator('[aria-current=true]');
  for (const [id, , t] of await page.evaluate(() => SET_PARTS.map(p => [p[0], 0, p[1]]))) { await page.evaluate(i => setJump(i), id); await expect(on).toHaveText(t); await expect(on).toBeInViewport();
    expect(await page.evaluate(i => { const n = document.querySelector('.setnav').getBoundingClientRect(), b = document.querySelector('.topbar').getBoundingClientRect(); return [Math.abs(n.top - b.bottom) < 1 || scrollY < 90, document.getElementById('seth-' + i).getBoundingClientRect().top >= n.bottom]; }, id)).toEqual([true, true]); }
  await page.evaluate(() => scrollTo(0, 0)); await expect(on).toHaveText('Back up and restore');
});
test('a card without a place is shown; nothing is wider than a phone', async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: 390, height: 800 }); await page.evaluate(() => { const real = ioSettingsCard; window.ioSettingsCard = () => { real(); content.insertAdjacentHTML('beforeend', '<div class="card"><h3>New card</h3></div>'); }; go('settings'); });
  await expect(page.locator('#set-more')).toContainText('New card'); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
