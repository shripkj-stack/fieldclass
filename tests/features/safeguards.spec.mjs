// v1.55.1 safeguards: attachments that can run code are downloaded, Content Security Policy,
// reset keeps a safety copy, safety copies can be deleted, Erase everything.
import { test, expect, answer, watch, open, FILE_URL } from './_app.mjs';

const EVIL = async () => {
  const src = '<script>document.title="RAN"</scr' + 'ipt>';
  for (const [n, t] of [['evil.html', 'text/html'], ['evil.svg', 'image/svg+xml'], ['notes.pdf', 'application/pdf']]) {
    const fid = tUid(); await t152FilePut(fid, new File([n.endsWith('pdf') ? '%PDF-1.4' : src], n, { type: t }));
    state.teachingMaterials.push({ id: 'ev_' + n, title: n, kind: 'Notes', fileId: fid, fileName: n });
  }
  save();
};

for (const [label, url, args] of [['opened as a file', FILE_URL, []],
  ['served from another computer over http', 'http://college.example:8771/fieldclass.html', ['--host-resolver-rules=MAP college.example 127.0.0.1']]]) {
  test(`attached HTML and SVG are downloaded, not opened (${label})`, async ({ browserName, playwright }) => {
    test.skip(args.length > 0 && browserName !== 'chromium', 'host mapping needs Chromium');
    const exe = browserName === 'chromium' && process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {};
    const browser = await playwright[browserName].launch({ ...exe, args });
    const ctx = await browser.newContext({ acceptDownloads: true }), page = await ctx.newPage();
    const errors = watch(page).filter(() => false); // network to college.example is the app itself
    page.on('pageerror', e => errors.push(String(e)));
    await open(page, url);
    expect(await page.evaluate(() => !!document.getElementById('fcHttpBar')), 'red warning only when served over plain http').toBe(url.startsWith('http'));
    await page.evaluate(EVIL);
    for (const n of ['evil.html', 'evil.svg']) {
      const [d] = await Promise.all([page.waitForEvent('download'), page.evaluate(n => t152OpenFile('ev_' + n), n)]);
      expect(d.suggestedFilename()).toBe(n);
    }
    const [tab] = await Promise.all([ctx.waitForEvent('page'), page.evaluate(() => t152OpenFile('ev_notes.pdf'))]);
    // A PDF opens in a new tab. (Headless Chromium has no PDF viewer, so the tab's address is not checked.)
    expect(tab).toBeTruthy(); await tab.close();
    expect(await page.title()).not.toBe('RAN');
    expect(errors).toEqual([]);
    await browser.close();
  });
}

test('Content Security Policy blocks connections to other sites', async ({ app }) => {
  const { page } = app;
  expect(await page.locator('meta[http-equiv="Content-Security-Policy"]').count()).toBe(1);
  const blocked = await page.evaluate(() => fetch('https://example.com/x').then(() => false, () => true));
  expect(blocked).toBe(true);
  // The attempted request is refused by the browser itself; drop it from the fixture's network log
  app.errors.splice(0, app.errors.length, ...app.errors.filter(e => !e.includes('example.com')));
});

test('reset keeps a safety copy; deleting it removes its files; Erase everything removes everything', async ({ app }) => {
  const { page } = app;
  await page.evaluate(async () => {
    fcLoadSample();
    const fid = tUid(); await t152FilePut(fid, new File(['%PDF'], 'a.pdf', { type: 'application/pdf' }));
    state.teachingMaterials.push({ id: 'r1', title: 'Attached', fileId: fid });
    state.profile = { name: 'Test Person', title: 'Dr.' }; localStorage.setItem('fieldclass_theme', 'dark'); save();
  });
  expect(await page.evaluate(() => t152FileKeys().then(k => k.length))).toBe(1);

  await page.evaluate(() => setTimeout(clearData, 0));
  await answer(page, 'Reset everything');
  await page.waitForFunction(() => safetyList().then(l => l.length === 1));
  expect(await page.evaluate(() => t152FileKeys().then(k => k.length)), 'the safety copy still needs the file').toBe(1);

  await page.evaluate(() => go('settings'));
  const sid = await page.evaluate(() => safetyList().then(l => l[0].id));
  await page.evaluate(id => setTimeout(() => safetyDelete(id), 0), sid);
  await answer(page, 'Delete');
  await page.waitForFunction(() => safetyList().then(l => l.length === 0));
  await page.waitForFunction(() => t152FileKeys().then(k => k.length === 0));

  await page.evaluate(() => { fcLoadSample(); state.profile = { name: 'Test Person' }; save(); safetySave('test copy'); });
  await page.evaluate(() => go('settings'));
  await page.click('#feBtn');
  await expect(page.locator('#tModal [data-ok]'), 'erase needs the tick').toBeDisabled();
  await page.check('#fe_ok');
  await Promise.all([page.waitForEvent('load'), page.click('#tModal [data-ok]')]);
  await open(page);
  expect(await page.evaluate(() => [state.datasets.length, state.questions.length, (state.profile || {}).name || '', localStorage.getItem('fieldclass_theme')]))
    .toEqual([0, 0, '', null]);
  expect(await page.evaluate(() => safetyList().then(l => l.length))).toBe(0);
  await expect(page.locator('.welcome h2')).toHaveText(/^Welcome to FieldClass/);
});
