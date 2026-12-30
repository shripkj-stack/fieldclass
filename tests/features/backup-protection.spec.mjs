// v1.57: password-protected backups (AES-256-GCM, PBKDF2-SHA-256).
import { test, expect, answer, freshApp, open } from './_app.mjs';
import fs from 'node:fs';

const PW = 'correct horse battery';

async function protect(page, pw = PW, hint = 'xkcd comic') {
  await page.evaluate(() => go('settings'));
  await page.getByRole('button', { name: 'Protect backups with a password…' }).click();
  await expect(page.locator('#fcP1')).toBeFocused(); /* the window puts the cursor there 30 ms after it opens */
  await page.fill('#fcP1', pw); await page.fill('#fcP2', pw); await page.fill('#fcPh', hint);
  await page.click('#tModal [data-ok]');
  await expect(page.locator('#tModalErr'), 'cannot turn on without confirming the password is written down').toContainText(/written/i);
  await page.check('#fcPok'); await page.click('#tModal [data-ok]');
  await page.waitForFunction(() => fcProtOn() && idbGet('backupProtection').then(x => !!(x && x.key)));
  await page.waitForTimeout(300);
}

async function download(page, info) {
  const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(() => v10ExportBackup())]);
  const file = info.outputPath(d.suggestedFilename());
  await d.saveAs(file);
  return { name: d.suggestedFilename(), file, text: fs.readFileSync(file, 'utf8') };
}

async function restoreFile(page, file) {
  await page.evaluate(() => go('settings'));
  await page.setInputFiles('input[type=file][data-onchange="restore(event)"]', file);
}

test('protected backup: encrypted, restorable only with the password, tampering detected', async ({ app, browser }, info) => {
  const { page } = app;
  await page.evaluate(() => { state.profile = { name: 'Test Person' }; state.projects.push({ id: 99, title: 'SECRET-PROJECT-XYZ', type: 'Study', status: 'Planning' }); save(); });

  const plain = await download(page, info);
  expect(plain.text, 'an unprotected backup is still plain JSON').toContain('SECRET-PROJECT-XYZ');

  await protect(page);
  expect(await page.evaluate(() => FC_PROT.key.extractable), 'key is not extractable').toBe(false);
  expect(await page.evaluate(() => idbGet('backupProtection').then(x => !!(x && x.key)))).toBe(true);

  const prot = await download(page, info);
  expect(prot.name).toMatch(/_protected\.json$/);
  expect(prot.text).not.toContain('SECRET-PROJECT-XYZ');
  expect(prot.text).not.toContain('Test Person');
  const o = JSON.parse(prot.text);
  expect(o).toMatchObject({ app: 'FieldClass', encrypted: 'AES-256-GCM', hint: 'xkcd comic', kdf: { name: 'PBKDF2-SHA-256', iterations: 600000 } });

  // A tampered copy: one bit flipped in the ciphertext
  const raw = Buffer.from(o.data, 'base64'); raw[100] ^= 1;
  const tampered = info.outputPath('tampered.json');
  fs.writeFileSync(tampered, JSON.stringify({ ...o, data: raw.toString('base64') }));

  // Another computer (no key stored): wrong password, right password, tampered file
  const other = await freshApp(browser);
  const q = other.page;
  await restoreFile(q, prot.file);
  await expect(q.locator('#tModal')).toContainText('xkcd comic');
  await q.fill('#fcPw', 'wrong password!'); await q.click('#tModal [data-ok]');
  await expect(q.locator('#tModal')).toContainText('Wrong password');
  await q.fill('#fcPw', PW); await q.click('#tModal [data-ok]');
  await answer(q, 'Replace');
  await q.waitForFunction(() => state.projects.some(p => p.title === 'SECRET-PROJECT-XYZ'));
  expect(await q.evaluate(() => state.profile.name)).toBe('Test Person');

  await restoreFile(q, tampered);
  await q.fill('#fcPw', PW); await q.click('#tModal [data-ok]');
  await expect(q.locator('#tModal')).toContainText('changed or damaged');
  await q.evaluate(() => tCloseModal());
  expect(other.errors).toEqual([]);
  await other.ctx.close();
});

test('check, change and turn off the password; erase everything removes the key', async ({ app }, info) => {
  const { page } = app;
  await page.evaluate(() => { state.projects.push({ id: 1, title: 'P', type: 'Study', status: 'Planning' }); save(); });
  await protect(page, 'first pass 1', 'one');

  await page.getByRole('button', { name: 'Check the password' }).click();
  await page.fill('#fcPw', 'nope nope'); await page.click('#tModal [data-ok]');
  await expect(page.locator('#appMsg')).toContainText('not the password');
  await answer(page, 'OK');
  await page.getByRole('button', { name: 'Check the password' }).click();
  await page.fill('#fcPw', 'first pass 1'); await page.click('#tModal [data-ok]');
  await expect(page.getByText('That is the right password.')).toBeVisible();

  await page.getByRole('button', { name: 'Change password' }).click(); await expect(page.locator('#tModal :focus')).toHaveCount(1); // the window first puts the cursor in its first box
  await page.fill('#fcP1', 'second pass 2'); await page.fill('#fcP2', 'second pass 2'); await page.fill('#fcPh', 'second'); await page.check('#fcPok');
  await page.click('#tModal [data-ok]');
  await expect(page.locator('#tModalErr'), 'a hint that contains the password is refused').toContainText('gives the password away');
  await page.fill('#fcPh', 'number two'); await page.click('#tModal [data-ok]');
  await expect(page.locator('#tModal')).toBeHidden();

  const b = await download(page, info);
  const opens = pw => page.evaluate(([t, pw]) => fcOpenSealed(JSON.parse(t), pw).then(() => true, () => false), [b.text, pw]);
  expect(await opens('second pass 2')).toBe(true);
  expect(await opens('first pass 1')).toBe(false);

  await page.evaluate(() => go('settings'));
  await page.getByRole('button', { name: 'Turn off' }).click();
  await answer(page, 'Turn off protection');
  await page.waitForFunction(() => !fcProtOn());
  expect((await download(page, info)).text).not.toContain('"encrypted"');

  await protect(page, 'x y z 1234', '');
  // Erase everything deletes the browser storage and reloads the page
  await Promise.all([page.waitForEvent('load'), page.evaluate(() => { fcEraseNow(); })]);
  await open(page);
  expect(await page.evaluate(() => idbGet('backupProtection').then(x => !x))).toBe(true);
  expect(await page.evaluate(() => fcProtLoad().then(() => fcProtOn()))).toBe(false);
});
