// v1.60: one set of messages — toasts, Undo, form errors and the error safety net.
import { test, expect, answer, axe } from './_app.mjs';

test('toasts: Undo after deleting, Undo after a reset, short notes', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => fcLoadSample());
  const n = await page.evaluate(() => state.datasets.length);
  await page.evaluate(() => setTimeout(() => deleteDataset(state.datasets[0].id), 0));
  await answer(page, 'Delete');
  const t = page.locator('#appToasts .fctoast[data-kind=deleted]');
  await expect(t).toContainText('Deleted');
  await t.getByRole('button', { name: 'Undo' }).click();
  await page.waitForFunction(n => state.datasets.length === n, n);

  await page.evaluate(() => setTimeout(clearData, 0));
  await answer(page, 'Reset everything');
  const u = page.locator('#appToasts .fctoast', { hasText: 'Workspace reset' });
  await u.getByRole('button', { name: 'Undo' }).click();
  await page.waitForFunction(n => state.datasets.length === n, n);

  await page.evaluate(() => { tToast('Saved.'); appNotice('Done.'); });
  await expect(page.locator('#appToasts .fctoast[data-kind=info]', { hasText: 'Saved.' })).toBeVisible();
  await expect(page.locator('#appToasts .fctoast[data-kind=ok]', { hasText: 'Done.' })).toBeVisible();
  await expect(page.locator('#appToasts')).toHaveAttribute('aria-live', 'polite');
  for (const theme of ['light', 'dark']) {
    await page.evaluate(t => { document.documentElement.dataset.theme = t; fcToast('A warning', { kind: 'warn' }); fcToast('An error', { kind: 'error' }); }, theme);
    expect(await axe(page, '#appToasts'), theme).toEqual([]);
  }
});

test('forms show what is missing in an announced error line', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => openForm({ title: 'Test', fields: [{ key: 'a', label: 'Name', required: true }], onSave: () => true }));
  await page.click('#tModalForm button[type=submit]');
  await expect(page.locator('#tModalErr')).toHaveText('Please fill in: Name');
  await expect(page.locator('#tModalErr')).toHaveAttribute('role', 'alert');
  await page.click('#tModal [data-x]');
  await expect(page.locator('#tModal')).toHaveCount(0);
});

test('an unexpected error shows a note with details, not a broken page', async ({ app, browserName }) => {
  const { page, errors } = app;
  // a button whose own code fails, as a real bug in the page would (errors from test code are not the app's)
  await page.evaluate(() => document.body.insertAdjacentHTML('beforeend', '<button id="boom" onclick="throw new Error(\'test failure XYZ\')">x</button>'));
  await page.click('#boom');
  const t = page.locator('#appToasts .fctoast[data-kind=error]');
  await expect(t).toContainText('Something went wrong');
  await t.getByRole('button', { name: 'Details' }).click();
  // Safari's engine hides an error's message from a page opened as a file ("Script error."); the note still appears
  await expect(page.locator('#appCopyText')).toHaveValue(browserName === 'webkit' ? /FieldClass 1\.\d+/ : /test failure XYZ/);
  errors.splice(0, errors.length, ...errors.filter(e => !e.includes('test failure XYZ')));
});
