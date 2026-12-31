// v1.87: the FieldClass folder. A folder of the browser's own file system stands for the folder that a user chooses.
import { test, expect, answer, HTTP_URL } from './_app.mjs';
import fs from 'node:fs';
test.use({ appUrl: HTTP_URL });
/** all files and folders under the chosen place: {path: size} (folders end with /) */
const tree = page => page.evaluate(async () => { const out = {}, go = async (d, p) => { for await (const [n, h] of d.entries()) if (h.kind === 'file') { try { out[p + n] = (await h.getFile()).size; } catch (e) { if (e.name !== 'NotFoundError') throw e; /* the browser's own temporary file of a write went away */ } } else { out[p + n + '/'] = 0; await go(h, p + n + '/'); } }; await go(await (await navigator.storage.getDirectory()).getDirectoryHandle('usb'), ''); return out; });
const read = (page, path) => page.evaluate(async path => { let d = await (await navigator.storage.getDirectory()).getDirectoryHandle('usb'); const P = path.split('/'), n = P.pop(); for (const x of P) d = await d.getDirectoryHandle(x); return (await (await d.getFileHandle(n)).getFile()).text(); }, path);
const write = (page, path, text) => page.evaluate(async ([path, text]) => { let d = await (await navigator.storage.getDirectory()).getDirectoryHandle('usb'); const P = path.split('/'), n = P.pop(); for (const x of P) d = await d.getDirectoryHandle(x); const w = await (await d.getFileHandle(n, { create: true })).createWritable(); await w.write(text); await w.close(); }, [path, text]);
const picker = page => page.evaluate(async () => { const r = await navigator.storage.getDirectory(), d = await r.getDirectoryHandle('usb', { create: true }); window.showDirectoryPicker = async () => d; });
const pdf = async (page, name, text) => ({ name, mimeType: 'application/pdf', buffer: Buffer.from(await page.evaluate(async text => { const { PDFLib } = await pdftLoad(), d = await PDFLib.PDFDocument.create(), p = d.addPage(); text.split('\n').forEach((l, i) => p.drawText(l, { x: 40, y: 700 - i * 20, size: 12 })); return [...await d.save()]; }, text)) });
const REFS = () => { state.projects.push({ id: 11, title: 'Mangrove: roots / salt?', type: 'Field study', status: 'Planning', aim: 'Does salt change root growth?' });
  state.literature.push({ id: 1, type: 'article', author: 'Rahman, S.; Das, P.', year: '2021', title: 'Shade and the growth of tree seedlings in a wet forest', journal: 'Forest Notes', doi: '10.1234/fn.2021.17', project: 'Mangrove: roots / salt?' },
    { id: 2, type: 'article', author: 'Okafor, C.', year: '2019', title: 'Breathing roots of mangrove trees under long flooding', journal: 'Shore Ecology', doi: '', project: 'Mangrove: roots / salt?' },
    { id: 3, type: 'article', author: 'সেন, অ.', year: '2020', title: 'নদীর মাছ', journal: 'Fish Notes', doi: '' }); save(); };

test.describe('with folders', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'folders need Chrome or Edge');

  test('choosing a place makes every folder, for new projects too; backups go there', async ({ app }) => {
    const { page } = app; await page.evaluate(REFS); await picker(page); await page.evaluate(() => go('settings'));
    await page.locator('#fcdCard').getByRole('button', { name: 'Choose a place…' }).click(); await page.getByRole('button', { name: 'Choose where…' }).click(); await expect(page.locator('#fcdCard')).toContainText('✅ Ready');
    const P = 'FieldClass/Projects/Mangrove roots salt/', T = Object.keys(await tree(page));
    for (const n of ['FieldClass/About this folder.txt', 'FieldClass/Literature PDFs/', 'FieldClass/Teaching/Blackboards/', 'FieldClass/Backups/', P + '1 Data/', P + '2 Literature PDFs/', P + '3 Manuscripts/', P + '4 Results and figures/', P + '5 Reproducibility/']) expect(T, n).toContain(n);
    await expect.poll(async () => Object.keys(await tree(page)).some(n => /Backups\/fieldclass_autobackup_.*\.json$/.test(n))).toBe(true);
    // a new project gets its folders by itself
    await page.evaluate(() => addProject()); await page.locator('#tModal input').first().fill('Pond survey'); await page.locator('#tModal button[type=submit], #tModal [data-ok]').first().click(); await expect.poll(async () => Object.keys(await tree(page))).toContain('FieldClass/Projects/Pond survey/5 Reproducibility/');
    // a deleted folder comes back when FieldClass opens again
    await page.evaluate(async () => { const p = await fcdDir('Projects/Pond survey'); await p.removeEntry('1 Data', { recursive: true }); await FCD.dir.removeEntry('Literature PDFs', { recursive: true }); });
    await page.reload(); await page.waitForFunction(() => typeof FCD !== 'undefined' && FCD.st === 'on'); await expect.poll(async () => { const t = Object.keys(await tree(page)); return t.includes('FieldClass/Projects/Pond survey/1 Data/') && t.includes('FieldClass/Literature PDFs/'); }).toBe(true);
    // choosing the place again goes on with the same folder
    await picker(page); await page.evaluate(() => fcdPick()); expect(Object.keys(await tree(page)).filter(n => /FieldClass\/.*FieldClass\//.test(n))).toEqual([]);
  });

  test('PDFs find their references, get clear names and open again', async ({ app }) => {
    const { page } = app; await page.evaluate(REFS); await picker(page); await page.evaluate(() => fcdPick()); await page.evaluate(() => { FSEC.open.research = 'refs'; go('research'); });
    await expect(page.locator('#fcdCount')).toContainText('0 of 3 references have a PDF');
    const F = [await pdf(page, 'download (3).pdf', 'Forest Notes 12\nhttps://doi.org/10.1234/FN.2021.17\nAbstract'), await pdf(page, 's41.pdf', 'Shore Ecology\nBreathing roots of mangrove\ntrees under long flooding\nC. Okafor'), await pdf(page, 'other.pdf', 'Something else')];
    let ch = page.waitForEvent('filechooser'); await page.getByRole('button', { name: '＋ Add PDFs…' }).click(); await (await ch).setFiles(F);
    const M = page.locator('#tModal'); await expect(M).toContainText('found for 2 of 3 PDFs'); await expect(M).toContainText('found by its DOI'); await expect(M).toContainText('found by its title'); await M.locator('[data-ok]').click(); await expect(M).toHaveCount(0);
    const P = 'FieldClass/Projects/Mangrove roots salt/2 Literature PDFs/', a = P + 'Rahman 2021 Shade and the growth of tree seedlings in a wet forest.pdf', b = P + 'Okafor 2019 Breathing roots of mangrove trees under long flooding.pdf'; let t = await tree(page);
    expect(t[a]).toBe(F[0].buffer.length); expect(t[b]).toBe(F[1].buffer.length); await expect(page.locator('#fcdCount')).toContainText('2 of 3'); expect(await page.evaluate(() => state.literature.map(r => r.pdf ? r.pdf.path.split('/').pop().slice(0, 6) : ''))).toEqual(['Rahman', 'Okafor', '']);
    // one PDF for one reference; a paper of no project; Bengali name
    ch = page.waitForEvent('filechooser'); await page.getByRole('button', { name: 'Add the PDF of নদীর মাছ' }).click(); await (await ch).setFiles(F[2]); await expect(page.locator('#fcdCount')).toContainText('3 of 3'); expect(Object.keys(await tree(page))).toContain('FieldClass/Literature PDFs/সেন 2020 নদীর মাছ.pdf');
    await page.evaluate(() => { window.open = u => { window.opened = u; return {}; }; }); await page.getByRole('button', { name: 'Open the PDF of নদীর মাছ' }).click(); await page.waitForFunction(() => window.opened); expect(await page.evaluate(async () => { const b = await (await fetch(window.opened)).blob(); return [b.type, (await b.text()).slice(0, 5), b.size]; })).toEqual(['application/pdf', '%PDF-', F[2].buffer.length]);
    // renamed by the user in the folder: found again
    await page.evaluate(async () => { const d = await fcdDir('Literature PDFs'), L = await fcdNames(d), u = await fcdRead(d, L[0]); await fcdWrite(d, 'my name.pdf', u); await d.removeEntry(L[0]); });
    await page.getByRole('button', { name: 'Open the PDF of নদীর মাছ' }).click(); await answer(page, 'Look in the folder'); await expect(M).toContainText('my name.pdf'); await M.locator('input[data-i]').fill(await M.locator('datalist option').first().getAttribute('value')); await M.locator('[data-ok]').click(); await expect(M).toHaveCount(0);
    expect(await page.evaluate(() => state.literature[2].pdf.path)).toBe('Literature PDFs/my name.pdf');
    // a new title of the project does not break the links
    await page.evaluate(() => { state.projects[0].title = 'Another title'; state.literature.forEach(r => { if (r.project) r.project = 'Another title'; }); save(); }); expect(await page.evaluate(async () => (await fcdPdfFile(state.literature[0])).size)).toBe(F[0].buffer.length);
  });

  test('the browser asks again in a new session: one click brings back the folder and the backups', async ({ app }) => {
    const { page } = app; await page.evaluate(REFS); await picker(page); await page.evaluate(() => fcdPick()); await page.waitForFunction(() => abState === 'on' && !abRunning);
    await page.addInitScript(() => { window.allow = false; window.asked = 0; const P = FileSystemHandle.prototype; P.queryPermission = async () => window.allow ? 'granted' : 'prompt'; P.requestPermission = async () => { window.asked++; window.allow = true; return 'granted'; }; });
    await page.reload(); await page.waitForFunction(() => typeof FCD !== 'undefined' && FCD.st === 'ask'); await page.evaluate(() => go('settings')); await expect(page.locator('#fcdCard')).toContainText('Permission needed'); expect(await page.evaluate(() => abState)).toBe('paused');
    await page.locator('#fcdCard').getByRole('button', { name: 'Allow access' }).click(); await expect(page.locator('#fcdCard')).toContainText('✅ Ready'); expect(await page.evaluate(() => [abState, window.asked])).toEqual(['on', 1]);
    // the drive is gone: said plainly, nothing breaks
    await page.evaluate(() => { FCD.dir.keys = () => { throw new DOMException('gone', 'NotFoundError'); }; pwOpen(11); }); await page.getByRole('button', { name: 'Save to its folders' }).click(); await expect(page.locator('#appMsg')).toContainText('If it is on a USB drive, connect the drive'); await answer(page, 'Cancel');
  });

  test('a project is written into its folders; a file that the user changed is not written over', async ({ app }) => {
    const { page } = app; await page.evaluate(REFS); await picker(page); await page.evaluate(() => { fcdPick(); });
    await page.waitForFunction(() => FCD.st === 'on' && state.projects[0].folder); await page.evaluate(() => { const p = state.projects[0]; state.datasets.push({ id: 21, name: 'Root lengths', columns: ['site', 'cm'], rows: [['A', '4.1'], ['B', '5.2']] }); state.manuscripts.push({ id: 31, title: 'Salt and roots', blocks: [{ id: 'b1', type: 'text', heading: 'Methods', text: 'We measured roots.' }, { id: 'b2', type: 'result', form: 'figure', an: 'x', title: 'Roots', results: [], methods: [], ran: 1, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 20"><rect width="40" height="20" fill="red"/></svg>' }] }); pwLink(p, 'datasets', 21); pwLink(p, 'manuscripts', 31); save(); pwOpen(11); });
    const saveIt = async () => { await page.getByRole('button', { name: 'Save to its folders' }).click(); const d = page.locator('#appMsg'); await expect(d).toBeVisible(); const t = await d.innerText(); await d.getByRole('button', { name: 'OK' }).click(); return t; }; expect(await saveIt()).toContain('files written');
    const P = 'FieldClass/Projects/Mangrove roots salt/', T = await tree(page); for (const n of ['1 Data/root-lengths.csv', '1 Data/datapackage.json', '2 Literature PDFs/list of references.csv', '2 Literature PDFs/list of references.ris', '3 Manuscripts/Salt and roots.docx', '4 Results and figures/figure 1 Roots.svg', '4 Results and figures/figure 1 Roots.png', '5 Reproducibility/R report/report.qmd', 'About this project.txt', 'MANIFEST-SHA256.txt']) expect(T[P + n], n).toBeGreaterThan(20);
    expect(await read(page, P + '1 Data/root-lengths.csv')).toContain('B,5.2'); expect(JSON.parse(await read(page, P + '1 Data/datapackage.json')).resources[0].path).toBe('root-lengths.csv');
    await write(page, P + '3 Manuscripts/Salt and roots.docx', 'MY OWN CHANGES IN WORD'); await page.evaluate(() => { state.datasets[0].rows[1][1] = '9.9'; save(); }); const t = await saveIt(); expect(t).toContain('You changed this file yourself'); expect(t).toContain('unchanged');
    expect(await read(page, P + '3 Manuscripts/Salt and roots.docx')).toBe('MY OWN CHANGES IN WORD'); expect(Object.keys(await tree(page)).filter(n => /Salt and roots \(FieldClass .*\)\.docx$/.test(n))).toHaveLength(1); expect(await read(page, P + '1 Data/root-lengths.csv')).toContain('B,9.9');
    await saveIt(); expect(Object.keys(await tree(page)).filter(n => /3 Manuscripts\/.*docx$/.test(n)), 'no third copy').toHaveLength(2);
  });
});

test('every browser: a project as a ZIP file with the same folders', async ({ app }) => {
  const { page } = app; await page.evaluate(REFS); await page.evaluate(() => { state.datasets.push({ id: 21, name: 'Root lengths', columns: ['site', 'cm'], rows: [['A', '4.1']] }); pwLink(state.projects[0], 'datasets', 21); save(); pwOpen(11); });
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: '⤓ ZIP' }).click()]); expect(d.suggestedFilename()).toBe('Mangrove roots salt.zip');
  const F = await page.evaluate(async b => Object.keys(await fcUnzipText(new Uint8Array(b).buffer)), [...fs.readFileSync(await d.path())]); expect(F).toContain('1 Data/root-lengths.csv'); expect(F).toContain('2 Literature PDFs/list of references.csv'); expect(F).toContain('About this project.txt');
});

test('names are safe on every system, and a PDF is not given to the wrong paper', async ({ app }) => {
  const r = await app.page.evaluate(() => ({ n: ['a/b: c?', ' .x. ', 'CON', 'মাছ <১>', ''].map(x => fcdName(x)), long: [...fcdName('word '.repeat(60), 40)].length, u: fcdUnique('A.pdf', ['a.PDF', 'a (2).pdf']),
    m: fcdMatch([{ id: 1, author: 'Lee, A.', year: 2020, title: 'Growth', doi: '10.1000/ab1' }, { id: 2, author: 'Lee, A.', year: 2020, title: 'Growth of seedlings under shade', doi: '10.1000/ab12' }], [{ name: 'x.pdf', text: 'doi: 10.1000/ab12 Growth' }, { name: 'Lee 2020.pdf', text: '' }, { name: 'zz.pdf', text: 'growth' }]) }));
  expect(r.n).toEqual(['a b c', 'x', '_CON', 'মাছ ১', 'Untitled']); expect(r.long).toBeLessThanOrEqual(40); expect(r.u).toBe('A (3).pdf'); expect(r.m).toEqual([{ id: 2, by: 'doi' }, { id: 1, by: 'name' }, { id: null, by: '' }]);
});
