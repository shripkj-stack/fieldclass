// Opening FieldClass on a slow computer: the page is drawn only after every part of the file has loaded,
// so Home shows the greeting, backup status and recovery card, and nothing fails while loading.
import { test, expect, open } from './_app.mjs';

test('slow computer: Home is complete after opening, with no errors', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { state.profile = { name: 'Test Person', title: 'Dr.' }; state.projects.push({ id: 1, title: 'Mine', type: 'Study', status: 'Planning' }); save(); });
  await page.waitForTimeout(300);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 8 });
  for (let i = 0; i < 2; i++) {
    await page.reload(); await open(page);
    await expect(page.locator('.welcome h2')).toContainText('Dr. Person');
    await expect(page.locator('#fcBkStat')).toHaveAttribute('data-lv', 'red');
    await expect(page.locator('.topright .avatar')).toHaveAttribute('aria-label', /Person/);
  }
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
});

test('slow computer: an empty workspace shows the recovery card', async ({ app }) => {
  const { page } = app;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 8 });
  await page.reload(); await open(page);
  await expect(page.locator('#fcRecover')).toBeVisible();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
});
