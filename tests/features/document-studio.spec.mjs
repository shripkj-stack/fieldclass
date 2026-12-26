// v1.85.1: the PDF tools are used through the page, and the files that they save are examined.
import { test, expect } from './_app.mjs';
import fs from 'node:fs';
/** build a PDF inside the page; code gets (d, L) = document and pdf-lib */
const make = async (page, name, code) => { const b = await page.evaluate(async code => { const { PDFLib } = await pdftLoad(), d = await PDFLib.PDFDocument.create(); await new (Object.getPrototypeOf(async function () {}).constructor)('d', 'L', code)(d, PDFLib); const u = await d.save({ useObjectStreams: false }); let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); }, code); return { name, mimeType: 'application/pdf', buffer: Buffer.from(b, 'base64') }; };
const PAGES = n => `for (let i = 1; i <= ${n}; i++) d.addPage([595, 842]).drawText('Page text ' + i, { x: 60, y: 760, size: 14 });`;
const tool = (page, t) => page.evaluate(t => { if (current !== 'documents') go('documents'); pdftSetTab(t); }, t);
const load = async (page, t, f) => { await page.evaluate(() => { PDFT.one = {}; PDFT.org = null; }); await tool(page, t); await page.setInputFiles('#pdftOneDrop input', f); await expect.poll(() => page.evaluate(() => PDFT.one.pages || PDFT.one.error || 0)).toBeTruthy(); };
const save = async (page, sel) => { const [d] = await Promise.all([page.waitForEvent('download'), page.locator(sel).first().click()]); return { name: d.suggestedFilename(), u: [...fs.readFileSync(await d.path())] }; };
/** all text stored in any object of a saved file, also the hidden ones */
const stored = (page, u) => page.evaluate(async u => { const d = await pdftOpenLib(new Uint8Array(u), 'x'); return d.context.enumerateIndirectObjects().map(([, o]) => o instanceof PDFLib.PDFStream ? String(o.dict) + new TextDecoder('latin1').decode(o.contents || new Uint8Array()) : String(o)).join('\n'); }, u);
const texts = (page, u) => page.evaluate(async u => { const d = await pdftOpenJS(new Uint8Array(u)), out = []; for (let i = 1; i <= d.numPages; i++) { const p = await d.getPage(i), v = p.view; out.push((await p.getTextContent()).items.filter(x => x.str).map(x => ({ s: x.str, in: x.transform[4] >= v[0] && x.transform[4] < v[2] && x.transform[5] >= v[1] && x.transform[5] < v[3] }))); } return out; }, u);

test('a cleaned PDF no longer stores attachments, scripts, comments or metadata', async ({ app }) => {
  const { page } = app;
  const f = await make(page, 'marks.pdf', PAGES(2) + `const c = d.context, N = L.PDFName.of; d.setAuthor('SECRET-AUTHOR');
    await d.attach(new TextEncoder().encode('SECRET-MARKS,42'), 'marks.csv', { mimeType: 'text/csv' });
    d.catalog.set(N('OpenAction'), c.register(c.obj({ S: 'JavaScript', JS: L.PDFString.of('SECRET-SCRIPT') })));
    d.catalog.set(N('Metadata'), c.register(c.stream('<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:creator>SECRET-XMP</dc:creator></rdf:Description></rdf:RDF></x:xmpmeta>', { Type: 'Metadata', Subtype: 'XML' })));
    const a = c.register(c.obj({ Type: 'Annot', Subtype: 'Text', Rect: [100, 500, 120, 520], Contents: L.PDFString.of('SECRET-COMMENT'), T: L.PDFString.of('SECRET-REVIEWER') })); d.getPage(0).node.set(N('Annots'), c.obj([a]));
    d.catalog.set(N('StructTreeRoot'), c.register(c.obj({ Type: 'StructTreeRoot', K: c.obj({ Type: 'OBJR', Obj: a }) })));`);
  await load(page, 'privacy', f); await page.getByRole('button', { name: 'Inspect this PDF' }).click(); const out = page.locator('#pdftPrivOut');
  await expect(out).toContainText('marks.csv'); await expect(out).toContainText('⚠ XMP metadata block'); await expect(out).toContainText('annotations (1)');
  for (const k of ['info', 'xmp', 'att', 'js', 'annots']) await page.check('#pdftRm_' + k);
  const r = await save(page, 'button:has-text("Save cleaned copy")'); expect(r.name).toBe('marks_clean.pdf'); expect(await stored(page, r.u)).not.toMatch(/SECRET/); expect((await texts(page, r.u))[1][0].s).toBe('Page text 2');
  // only what is ticked is taken out
  await page.uncheck('#pdftRm_annots'); const k = await stored(page, (await save(page, 'button:has-text("Save cleaned copy")')).u); expect(k).toContain('SECRET-COMMENT'); expect(k).not.toContain('SECRET-MARKS');
  // a copy "cleaned" by an earlier version still holds the script: Inspect says so
  const old = await make(page, 'old.pdf', PAGES(1) + `d.context.register(d.context.obj({ S: 'JavaScript', JS: L.PDFString.of('LEFT') }));`);
  await load(page, 'privacy', old); await page.getByRole('button', { name: 'Inspect this PDF' }).click(); await expect(out).toContainText('Leftovers of removed'); expect(await stored(page, (await save(page, 'button:has-text("Save cleaned copy")')).u)).not.toContain('LEFT');
});

test('page numbers and footer stand in the visible part of cropped, shifted and rotated pages, also in Bengali', async ({ app }) => {
  const { page } = app;
  const f = await make(page, 'crop.pdf', PAGES(4) + `const P = d.getPages(); P[0].setCropBox(50, 100, 495, 642); P[1].setMediaBox(-300, -200, 595, 842); P[1].setCropBox(-300, -200, 595, 842); P[2].setCropBox(50, 100, 495, 642); P[2].setRotation(L.degrees(90)); P[3].setRotation(L.degrees(270));`);
  await load(page, 'stamp', f); await page.fill('#pdftFootText', 'Demo College'); const t = await texts(page, (await save(page, 'button:has-text("Apply and save copy")')).u);
  t.forEach((p, i) => { for (const s of [`Page ${i + 1} of 4`, 'Demo College', 'DRAFT']) expect(p.find(x => x.s === s)?.in, `${s} on page ${i + 1}`).toBe(true); });
  await page.fill('#pdftPnFmt', 'পৃষ্ঠা {n}'); await save(page, 'button:has-text("Apply and save copy")'); await expect(page.locator('#pdftStampOut')).toContainText('4 pages stamped');
});

test('merge, extract and compress say what they do; bookmarks keep every script', async ({ app }) => {
  const { page } = app; const a = await make(page, 'কোষ বিভাজন.pdf', PAGES(2)), b = await make(page, 'notes) a.pdf', PAGES(1) + `const f = d.getForm().createTextField('n'); f.setText('Rina'); f.addToPage(d.getPage(0), { x: 60, y: 600 });`);
  await tool(page, 'merge'); await page.setInputFiles('#pdftMergeDrop input', [a, b]); await expect(page.locator('#pdftBody tbody tr')).toHaveCount(2);
  const m = await save(page, '#pdftBody button:text-matches("^Merge ")'); await expect(page.locator('#pdftMergeOut')).toContainText('fillable form fields are not kept');
  expect(await page.evaluate(async u => (await (await pdftOpenJS(new Uint8Array(u))).getOutline()).map(o => o.title), m.u)).toEqual(['কোষ বিভাজন', 'notes) a']);
  await load(page, 'split', await make(page, 'five.pdf', PAGES(5))); await page.selectOption('#pdftSplitMode', 'extract'); await page.fill('#pdftSplitRanges', '1; 4-5'); expect((await texts(page, (await save(page, '#pdftBody button:has-text("Split")')).u)).map(p => p[0].s)).toEqual(['Page text 1', 'Page text 4', 'Page text 5']);
  await load(page, 'split', a); await expect(page.locator('#pdftSplitRanges')).toHaveValue('');
  const pic = await make(page, 'pic.pdf', `const c = document.createElement('canvas'); c.width = c.height = 500; const g = c.getContext('2d'), im = g.createImageData(500, 500); for (let i = 0; i < im.data.length; i++) im.data[i] = i % 4 === 3 ? 255 : (i * 7919) % 251; g.putImageData(im, 0, 0); const j = await d.embedJpg(c.toDataURL('image/jpeg', .95)); d.addPage([500, 500]).drawImage(j, { x: 0, y: 0 });`);
  let n = 0; page.on('download', () => n++); await load(page, 'compress', pic); await page.locator('#pdftBody button:has-text("Compress")').click(); await expect(page.locator('#pdftCompOut')).toContainText('no new file was made'); expect(n).toBe(0);
});

test('text read from one scan is never put on another PDF', async ({ app }) => {
  const { page } = app; await load(page, 'compress', await make(page, 'a.pdf', PAGES(1)));
  await page.evaluate(() => { OCR.res = { pages: [], isPdf: true, src: PDFT.one.bytes, dpi: 300, name: 'a.pdf', secs: 1 }; }); expect(await page.evaluate(() => ocrResFits())).toBe(true);
  await load(page, 'compress', await make(page, 'b.pdf', PAGES(1))); expect(await page.evaluate(() => ocrResFits())).toBe(false); await tool(page, 'ocr'); await expect(page.locator('#ocrInstallBtn')).toBeVisible(); expect(await page.evaluate(() => OCR.res)).toBeNull();
});

test('files and pages can be reached with the keyboard; a selected page is readable in the dark', async ({ app }) => {
  const { page } = app; await tool(page, 'organize'); await page.locator('#pdftOneDrop input').focus(); expect(await page.evaluate(() => document.activeElement.type)).toBe('file');
  await load(page, 'organize', await make(page, 'k.pdf', PAGES(4))); await expect(page.locator('.pdftthumb')).toHaveCount(4); await expect.poll(() => page.evaluate(() => PDFT.busy)).toBe(false);
  await page.locator('.pdftthumb').first().focus(); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); await expect(page.locator('.pdftthumb').nth(1)).toHaveAttribute('aria-pressed', 'true'); await expect(page.locator('.pdftthumb').nth(1)).toBeFocused();
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); expect(await page.locator('.pdftthumb').nth(1).evaluate(e => getComputedStyle(e).backgroundColor)).not.toBe('rgb(238, 245, 255)');
});
