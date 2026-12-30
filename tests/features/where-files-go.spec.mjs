// v2.0: where files are saved: Downloads (as before), “Save as” each time, or the FieldClass folder.
// A folder of the browser's own file system stands for the folders that a user chooses.
import { test, expect, axe, HTTP_URL } from './_app.mjs';
test.use({ appUrl: HTTP_URL });
const tree = page => page.evaluate(async () => { const out = {}, go = async (d, p) => { for await (const [n, h] of d.entries()) if (h.kind === 'file') try { out[p + n] = await (await h.getFile()).text(); } catch (e) { /* the browser’s own temporary file, gone again */ } else await go(h, p + n + '/'); }; await go(await (await navigator.storage.getDirectory()).getDirectoryHandle('usb', { create: true }), ''); return out; });
const saved = async page => Object.fromEntries(Object.entries(await tree(page)).filter(([n]) => n.includes('Saved files/')));
const fake = page => page.evaluate(async () => { const r = await navigator.storage.getDirectory(), d = await r.getDirectoryHandle('usb', { create: true }); window.showDirectoryPicker = async () => d; window.asked = []; window.answerSave = 'ok';
  window.showSaveFilePicker = async o => { asked.push(o); if (answerSave === 'cancel') throw new DOMException('x', 'AbortError'); if (answerSave === 'refuse') throw new DOMException('x', 'SecurityError'); if (answerSave === 'types' && o.types) throw new TypeError('bad type'); const h = await d.getFileHandle(o.suggestedName, { create: true }); if (answerSave !== 'full') return h; return { name: h.name, createWritable: async () => ({ write: async () => { throw new DOMException('full', 'QuotaExceededError'); }, abort: async () => {}, close: async () => {} }) }; }; });
const setTo = async (page, name) => { await page.evaluate(() => go('settings')); await page.locator('#fsCard').getByRole('radio', { name }).check(); };
const give = (page, name, text = 'a,b\n1,2', type = 'text/csv') => page.evaluate(async a => { const b = document.createElement('button'); b.id = 'zz'; b.textContent = 'zz'; document.body.prepend(b); return a; }, 0).then(async () => { await page.evaluate(([n, t, y]) => { document.getElementById('zz').onclick = () => { window.last = download(t, n, y); }; }, [name, text, type]); await page.locator('#zz').click(); const r = await page.evaluate(async () => { const v = await window.last; document.getElementById('zz').remove(); return v; }); return r; });

test('Downloads is the way unless something else is chosen; without folders the other ways cannot be chosen', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { delete window.showSaveFilePicker; window.showSaveFilePicker = undefined; go('settings'); }); const c = page.locator('#fsCard');
  await expect(c.getByRole('radio', { name: 'Downloads folder' })).toBeChecked(); await expect(c.getByRole('radio', { name: 'Ask me each time' })).toBeDisabled(); await expect(c).toContainText('need Chrome or Edge'); expect(await axe(page, '#fsCard')).toEqual([]);
  const d = page.waitForEvent('download'); expect(await give(page, 'counts.csv')).toBe(true); expect((await d).suggestedFilename()).toBe('counts.csv');
});

test.describe('with folders', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'folders need Chrome or Edge');

  test('ask each time: name and kind are suggested, cancelling saves nothing, and a problem never loses the file', async ({ app }) => {
    const { page } = app, T = page.locator('#appToasts'), down = []; page.on('download', d => down.push(d.suggestedFilename())); await fake(page); await setTo(page, 'Ask me each time');
    expect(await give(page, 'tree: heights.csv')).toBe(true); expect(await page.evaluate(() => asked[0])).toMatchObject({ suggestedName: 'tree heights.csv', types: [{ description: 'Table (CSV)', accept: { 'text/csv': ['.csv'] } }] }); expect((await tree(page))['tree heights.csv']).toBe('a,b\n1,2'); expect(down).toEqual([]);
    await page.evaluate(() => { answerSave = 'cancel'; }); expect(await give(page, 'no.csv')).toBe(false); await expect(T).toContainText('“no.csv” was not saved'); expect(down).toEqual([]);
    await page.evaluate(() => { answerSave = 'types'; }); expect(await give(page, 'odd.r2d2', 'x', 'strange')).toBe(true); expect((await tree(page))['odd.r2d2']).toBe('x');
    for (const how of ['refuse', 'full']) { await page.evaluate(h => { answerSave = h; }, how); expect(await give(page, how + '.csv')).toBe(true); await expect.poll(() => down).toContain(how + '.csv'); await expect(T).toContainText(`“${how}.csv” is in the Downloads folder`); }
    // long after the click the browser would refuse the question: Downloads
    await page.evaluate(() => { answerSave = 'ok'; Object.defineProperty(navigator, 'userActivation', { value: { isActive: false }, configurable: true }); }); expect(await page.evaluate(() => download('x', 'late.txt', 'text/plain'))).toBe(true); await expect.poll(() => down).toContain('late.txt');
    // the choice is kept, for this computer only
    await page.reload(); await page.waitForFunction(() => typeof FS_MODE !== 'undefined'); expect(await page.evaluate(() => [FS_MODE, JSON.stringify(state).includes('save_to')])).toEqual(['ask', false]);
  });

  test('a cancelled backup does not count as a backup', async ({ app }) => {
    const { page } = app; await fake(page); await page.evaluate(() => { state.projects.push({ id: 5, title: 'Pond' }); save(); }); await setTo(page, 'Ask me each time'); await page.evaluate(() => { answerSave = 'cancel'; }); const at = () => page.evaluate(() => abCfg.lastManualAt || null); expect(await at()).toBe(null);
    await page.evaluate(() => v10ExportBackup()); expect(await at()).toBe(null);
    await page.evaluate(() => { answerSave = 'ok'; }); const b = page.getByRole('button', { name: /Download.*backup/i }).first(); await b.click(); await expect.poll(at).not.toBe(null); const t = await tree(page), n = Object.keys(t).find(k => /^fieldclass_backup_/.test(k)); expect(JSON.parse(t[n]).state.projects[0].title).toBe('Pond');
  });

  test('the FieldClass folder: a place for each part, nothing is written over, two files at once, an unplugged drive', async ({ app }) => {
    const { page } = app, down = []; page.on('download', d => down.push(d.suggestedFilename())); await fake(page); await page.evaluate(() => go('settings'));
    await page.locator('#fsCard').getByRole('radio', { name: 'My FieldClass folder' }).check(); await page.getByRole('button', { name: 'Choose where…' }).click(); await expect(page.locator('#fsCard').getByRole('radio', { name: 'My FieldClass folder' })).toBeChecked(); await expect(page.locator('#fcdProt')).toContainText('Protect them with a password');
    await page.evaluate(() => go('biology')); await give(page, 'home_range.csv', 'one'); await give(page, 'home_range.csv', 'two'); await page.evaluate(() => { go('documents'); return Promise.all([download('A', 'same.pdf'), download('B', 'same.pdf'), download('C', 'same.pdf')]); }); await page.evaluate(() => { go('settings'); return download('{}', 'fieldclass_backup_v2.json'); });
    const S = 'FieldClass/Saved files/'; expect(await saved(page)).toEqual({ [S + 'Biology/home_range.csv']: 'one', [S + 'Biology/home_range (2).csv']: 'two', [S + 'Documents/same.pdf']: 'A', [S + 'Documents/same (2).pdf']: 'B', [S + 'Documents/same (3).pdf']: 'C', [S + 'Backups by hand/fieldclass_backup_v2.json']: '{}' }); expect(down).toEqual([]);
    await expect(page.locator('#appToasts')).toContainText('Saved in FieldClass › Saved files › Backups by hand');
    // a figure and a PDF go the same way
    await page.evaluate(() => { go('meta'); svgToPng('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10"><rect width="20" height="10"/></svg>', 'fig.png', 2); }); await expect.poll(async () => Object.keys(await saved(page))).toContain(S + 'Meta-analysis/fig.png');
    // the drive is unplugged
    await page.evaluate(() => { FCD.dir = { name: 'FieldClass', getDirectoryHandle: async () => { throw new DOMException('gone', 'NotFoundError'); }, queryPermission: async () => 'granted', keys: () => { throw new DOMException('gone', 'NotFoundError'); } }; }); expect(await give(page, 'late.csv')).toBe(true); expect(await give(page, 'later.csv')).toBe(true); await expect.poll(() => down).toEqual(['late.csv', 'later.csv']);
    // stop using the folder: back to Downloads
    await page.evaluate(() => { FCX.fcdStop(); }); await page.getByRole('button', { name: 'Stop using it' }).last().click(); await expect.poll(() => page.evaluate(() => FS_MODE)).toBe('dl');
  });
});
