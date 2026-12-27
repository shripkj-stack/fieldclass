// v1.85.1: the PDF tools are used through the page, and the files that they save are examined.
import { test, expect } from './_app.mjs';
import fs from 'node:fs';
/** build a PDF inside the page; code gets (d, L) = document and pdf-lib */
const make = async (page, name, code) => { await page.evaluate(`window.__mk = async (d, L) => {${code}\n}; 0`); const b = await page.evaluate(async code => { const { PDFLib } = await pdftLoad(), d = await PDFLib.PDFDocument.create(); await window.__mk(d, PDFLib); const u = await d.save({ useObjectStreams: false }); let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); }, code); return { name, mimeType: 'application/pdf', buffer: Buffer.from(b, 'base64') }; };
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
  const m = await save(page, '#pdftBody button:text-matches("^Merge ")'); await expect(page.locator('#pdftMergeOut')).toContainText('1 fillable field');
  expect(await page.evaluate(async u => (await pdftOpenLib(new Uint8Array(u), 'x')).getForm().getTextField('n').getText(), m.u)).toBe('Rina');
  expect(await page.evaluate(async u => (await (await pdftOpenJS(new Uint8Array(u))).getOutline()).map(o => o.title), m.u)).toEqual(['কোষ বিভাজন', 'notes) a']);
  await load(page, 'split', await make(page, 'five.pdf', PAGES(5))); await page.selectOption('#pdftSplitMode', 'extract'); await page.fill('#pdftSplitRanges', '1; 4-5'); expect((await texts(page, (await save(page, '#pdftBody button:has-text("Split")')).u)).map(p => p[0].s)).toEqual(['Page text 1', 'Page text 4', 'Page text 5']);
  await load(page, 'split', a); await expect(page.locator('#pdftSplitRanges')).toHaveValue('');
  const pic = await make(page, 'pic.pdf', `const c = document.createElement('canvas'); c.width = c.height = 500; const g = c.getContext('2d'), im = g.createImageData(500, 500); for (let i = 0; i < im.data.length; i++) im.data[i] = i % 4 === 3 ? 255 : (i * 7919) % 251; g.putImageData(im, 0, 0); const j = await d.embedJpg(c.toDataURL('image/jpeg', .95)); d.addPage([500, 500]).drawImage(j, { x: 0, y: 0 });`);
  let n = 0; page.on('download', () => n++); await load(page, 'compress', pic); await page.selectOption('#pdftCompMode', 'lossless'); await page.locator('#pdftBody button:has-text("Compress")').click(); await expect(page.locator('#pdftCompOut')).toContainText('no new file was made'); expect(n).toBe(0);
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

// v1.86
const LINKED = PAGES(5) + `const c = d.context, N = L.PDFName.of, P = d.getPages(); P[0].node.set(N('Annots'), c.obj([1, 3].map(k => c.register(c.obj({ Type: 'Annot', Subtype: 'Link', Rect: [0, 0, 50, 50 + k], Dest: [P[k].ref, 'Fit'] })))));
  const f = d.getForm().createTextField('name'); f.setText('Rina'); f.addToPage(P[1], { x: 60, y: 600 }); f.addToPage(P[4], { x: 60, y: 600 }); pdftAddOutline(d, [{ title: 'পর্ব ১', page: 0, kids: [{ title: 'Second', page: 1 }, { title: 'Fourth', page: 3 }] }, { title: 'Last', page: 4 }]);`;
const facts = (page, u) => page.evaluate(async u => { const d = await pdftOpenLib(new Uint8Array(u), 'x'), ix = pdftPageIndex(d), links = []; d.getPages().forEach((p, i) => pdftLinks(p.node, (a, k, o, A) => links.push([i, pdftDest(d, (A || o).get(PDFLib.PDFName.of(A ? 'D' : 'Dest')), ix)?.page]))); const flat = L => L.flatMap(b => [[b.title, b.page], ...flat(b.kids)]); return { pages: d.getPageCount(), ghosts: pdftGhosts(d).length, links, marks: flat(pdftReadOutline(d)), fields: d.getForm().getFields().map(f => [f.getName(), f.acroField.getWidgets().length]) }; }, u);

test('pages that are left out are not stored in the new file; links, bookmarks and fields go with their pages', async ({ app }) => {
  const { page } = app; const f = await make(page, 'linked.pdf', LINKED);
  await load(page, 'split', f); await page.selectOption('#pdftSplitMode', 'extract'); await page.fill('#pdftSplitRanges', '1-2'); const r = await save(page, '#pdftBody button:has-text("Split 5")');
  expect(await facts(page, r.u)).toEqual({ pages: 2, ghosts: 0, links: [[0, 1]], marks: [['পর্ব ১', 0], ['Second', 1]], fields: [['name', 1]] }); await expect(page.locator('#pdftSplitOut')).toContainText('2 bookmarks to pages that are not in the new file');
  // a file that still hides a page, as earlier versions made it: found, and taken out
  const old = await make(page, 'old.pdf', PAGES(2) + `const c = d.context, N = L.PDFName.of, P = d.getPages(); P[0].node.set(N('Annots'), c.obj([c.register(c.obj({ Type: 'Annot', Subtype: 'Link', Rect: [0, 0, 9, 9], Dest: [P[1].ref, 'Fit'] }))])); d.removePage(1);`);
  expect((await facts(page, [...old.buffer])).ghosts).toBe(1); await load(page, 'privacy', old); await page.getByRole('button', { name: 'Inspect this PDF' }).click(); await expect(page.locator('#pdftPrivOut')).toContainText('Hidden pages (1)');
  const c = await facts(page, (await save(page, 'button:has-text("Save cleaned copy")')).u); expect([c.pages, c.ghosts, c.links.length]).toEqual([1, 0, 0]);
  // two files with a field of the same name
  await tool(page, 'merge'); await page.setInputFiles('#pdftMergeDrop input', [f, { ...f, name: 'b.pdf' }]); await expect(page.locator('#pdftBody tbody tr')).toHaveCount(2); const m = await facts(page, (await save(page, '#pdftBody button:text-matches("^Merge ")')).u); expect(m.fields).toEqual([['name', 2], ['name_2', 2]]); expect(m.links).toHaveLength(4); expect(m.marks).toContainEqual(['b', 5]); expect(m.marks).toContainEqual(['Last', 9]);
});

test('smaller pictures: the file shrinks, colours and text stay', async ({ app }) => {
  const { page } = app; const f = await make(page, 'photo.pdf', PAGES(1) + `const k = document.createElement('canvas'); k.width = 2000; k.height = 1000; const g = k.getContext('2d'), im = g.createImageData(2000, 1000); let s = 5; for (let i = 0; i < im.data.length; i += 4) { s = s * 16807 % 2147483647; const n = s % 30; im.data[i] = 180 + n; im.data[i + 1] = 60 + n; im.data[i + 2] = 20 + n; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
    const p = d.getPage(0); p.drawImage(await d.embedJpg(k.toDataURL('image/jpeg', .95)), { x: 60, y: 400, width: 400, height: 200 }); p.drawImage(await d.embedPng(k.toDataURL('image/png')), { x: 60, y: 100, width: 400, height: 200 });`);
  await load(page, 'compress', f); const r = await save(page, '#pdftBody button:text-is("Compress")'); await expect(page.locator('#pdftCompOut')).toContainText('2 of 2 pictures made smaller'); expect(r.u.length).toBeLessThan(f.buffer.length / 10); expect((await texts(page, r.u))[0][0].s).toBe('Page text 1');
  const [a, b] = await page.evaluate(async L => { const out = []; for (const u of L) { const d = await pdftOpenJS(new Uint8Array(u)), c = await createImageBitmap(await pdftRender(await d.getPage(1), 1)), k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const g = k.getContext('2d'); g.drawImage(c, 0, 0); const mean = y => { const q = g.getImageData(100, y, 200, 60).data, s = [0, 0, 0]; for (let i = 0; i < q.length; i += 4) for (let j = 0; j < 3; j++) s[j] += q[i + j]; return s.map(x => x / (q.length / 4)); }; out.push([...mean(300), ...mean(600)]); } return out; }, [[...f.buffer], r.u]); a.forEach((v, i) => expect(Math.abs(v - b[i])).toBeLessThan(4));
});

test('handouts and booklet: every page is on the sheets, in the right order', async ({ app }) => {
  const { page } = app; await load(page, 'sheets', await make(page, 'nine.pdf', PAGES(9) + `d.getPage(2).setRotation(L.degrees(90)); d.getPage(3).setCropBox(50, 300, 400, 500);`)); const T = async u => (await texts(page, u)).map(p => p.filter(x => /^Page text/.test(x.s)).map(x => +x.s.slice(10)));
  await page.selectOption('#pdftSh_kind', '4'); await page.fill('#pdftSh_head', 'উদ্ভিদবিদ্যা'); let r = await save(page, 'text=Save handout'); expect(r.name).toBe('nine_handout.pdf'); expect(await T(r.u)).toEqual([[1, 2, 3, 4], [5, 6, 7, 8], [9]]); expect((await texts(page, r.u)).flat().every(x => x.in)).toBe(true); expect((await facts(page, r.u)).ghosts).toBe(0);
  await page.selectOption('#pdftSh_kind', 'book'); r = await save(page, 'text=Save handout'); expect(r.name).toBe('nine_booklet.pdf'); expect(await T(r.u)).toEqual([[1], [2], [3], [4, 9], [8, 5], [6, 7]]);
});

test('preview saves nothing; the result goes on to the next tool and to the blackboard', async ({ app }) => {
  const { page } = app; let n = 0; page.on('download', () => n++); await tool(page, 'stamp'); await page.getByRole('button', { name: 'Try it with a practice PDF' }).click(); await expect(page.locator('#pdftBody')).toContainText('8 pages');
  await page.locator('#pdftBody').getByRole('button', { name: 'Preview first' }).click(); await expect(page.locator('.pdftpeek [data-n]')).toContainText('page 1 of 8'); expect(n).toBe(0); await page.getByRole('button', { name: 'Next page' }).click(); await expect(page.locator('.pdftpeek [data-n]')).toContainText('page 2 of 8');
  await save(page, 'text=Save this PDF'); await page.locator('.pdftnext select').selectOption('organize'); await expect(page.locator('.pdftthumb')).toHaveCount(8); expect(await page.evaluate(() => PDFT.one.name)).toBe('practice lesson_stamped.pdf');
  await page.locator('#pdftBody').getByRole('button', { name: 'Open on the blackboard' }).click(); await page.getByRole('button', { name: 'Open', exact: true }).click(); await expect(page.locator('.bd .bdtabs')).toContainText('practice lesson'); await page.locator('.bd [data-a="close"]').click(); await expect(page.locator('.bd')).toHaveCount(0); await expect(page.locator('.pdftthumb')).toHaveCount(8);
});

test('OCR of a PDF that holds text: lines stay lines, broken Bengali is put together, and OCR can still be used', async ({ app }) => {
  const { page } = app; const f = await make(page, 'typed.pdf', "const p = d.addPage([595, 842]); p.drawText('Answer in your own', { x: 60, y: 760, size: 14 }); p.drawText('words as far as possible.', { x: 60, y: 740, size: 14 });");
  // the engine is not in the test; a stand-in gives a fixed text
  await page.evaluate(() => { window.ocrLoadEngine = async () => OCR.engine; OCR.engine = { version: 'x', langs: { eng: { version: '1', data: new Uint8Array(9) }, ben: { version: '1', data: new Uint8Array(9) } }, files: { tesseract: new Uint8Array(9), worker: new Uint8Array(9), coreSimd: new Uint8Array(9) }, installedAt: new Date().toISOString(), sha256: {}, ok: true }; OCR.loaded = true; window.ocrNewWorker = async langs => { window.__langs = langs.join('+'); return { recognize: async () => ({ text: 'READ BY OCR', confidence: 91, pdf: null }), terminate: async () => {} }; }; });
  await load(page, 'text', f); await tool(page, 'ocr'); await page.locator('#ocrGo').click(); const box = page.locator('#ocrTextBox'); await expect(box).toHaveValue('--- Page 1 ---\nAnswer in your own\nwords as far as possible.');
  await expect(page.locator('#ocrSkipNote')).toContainText('OCR was not needed'); await page.evaluate(() => { OCR.res.pages[0].existing += ' গাছ'; }); await page.getByRole('button', { name: 'Read these pages with OCR' }).click(); await expect(box).toHaveValue(/READ BY OCR/); expect(await page.evaluate(() => [window.__langs, OCR.res.pages[0].had, OCR.busy])).toEqual(['eng+ben', true, false]);
  // words of two scripts are named; Clear takes away the result, then the file
  await page.evaluate(() => { OCR.res.pages[0].text = 'গাছ 119০০9 এবং 5২4 Hydra-র ১২ মাছ'; ocrRenderResults(); }); await expect(page.locator('#ocrMixNote')).toContainText('119০০9 · 5২4'); await expect(page.locator('#ocrMixNote')).not.toContainText('Hydra');
  await page.getByRole('button', { name: 'Clear result' }).click(); await expect(box).toHaveCount(0); await expect(page.locator('#ocrGo')).toBeVisible(); await page.getByRole('button', { name: 'Clear', exact: true }).click(); await expect(page.getByText('Choose a scanned PDF').first()).toBeVisible(); expect(await page.evaluate(() => [PDFT.one.bytes, OCR.res, OCR.skipText])).toEqual([undefined, null, true]);
  expect(await page.evaluate(() => [['যেক োন ো প াঁ চটি গাছ', 'যেকোনো পাঁচটি গাছ'], ['পার্ থক্য লেখ ো এবং বর্ ণনা কর ো।', 'পার্থক্য লেখো এবং বর্ণনা করো।'], ['ত াঁ র সহয োগী', 'তাঁর সহযোগী'], ['হ্যাঁ আমি যাব, গাছ ও মাছ', 'হ্যাঁ আমি যাব, গাছ ও মাছ'], ['पर् वत क ी', 'पर्वत की'], ['café 2 + 3', 'café 2 + 3']].filter(([a, b]) => pdftCleanText(a) !== b))).toEqual([]);
});

test('a PDF whose stored Bengali letters are wrong is read with OCR by itself', async ({ app }) => {
  const { page } = app; const f = await make(page, 'essay.pdf', "d.addPage([300, 300]);d.addPage([300, 300]);");
  const good = 'আমরা সকালে নদীর ধারে গিয়ে জলের নমুনা সংগ্রহ করি। প্রতিটি বোতলে তারিখ, স্থান ও সময় লেখা থাকে। তারপর পরীক্ষাগারে ফিরে এসে জলের অম্লতা, তাপমাত্রা এবং দ্রবীভূত অক্সিজেনের পরিমাণ মাপা হয়। ছাত্রছাত্রীরা নিজেরাই যন্ত্র চালায় এবং ফলাফল খাতায় লিখে রাখে।';
  await page.evaluate(good => { const d9 = new Uint8Array(9), L = { eng: { version: '1', data: d9 }, ben: { version: '1', data: d9 } }; window.ocrLoadEngine = async () => OCR.engine; OCR.engine = { version: 'x', langs: L, files: { tesseract: d9, worker: d9, coreSimd: d9 }, sha256: {}, ok: true, installedAt: new Date().toISOString() }; OCR.loaded = true; window.__starts = 0; window.ocrNewWorker = async langs => { window.__starts++; window.__langs = langs.join('+'); return { recognize: async () => ({ text: 'খতু আসে, ষড়খতু ও এতিহ্য, গ্রীম্মকাল', confidence: 91, pdf: null }), terminate: async () => {} }; };
    window.__good = good; window.__bad = good.replace(/ি/g, 'র').replace(/ে/g, 'দ').replace(/ো/g, 'দা'); window.__txt = [window.__bad, 'নদী ও জলদর কো']; let n = 0; window.pdftItemsText = () => window.__txt[n++ % 2]; }, good);
  await load(page, 'text', f); await tool(page, 'ocr'); await page.locator('#ocrGo').click(); await expect(page.locator('#ocrWrongNote')).toContainText('in Bengali only'); await expect(page.locator('#ocrFixNote')).toContainText('খতু → ঋতু'); expect(await page.evaluate(() => [OCR.res.pages[0].text, window.__langs, window.__starts, OCR.res.pages[0].had])).toEqual(['ঋতু আসে, ষড়ঋতু ও ঐতিহ্য, গ্রীষ্মকাল', 'ben', 1, false]);
  // Bengali not installed: said, and nothing is presented as good
  await page.evaluate(() => { delete OCR.engine.langs.ben; OCR.lang = 'eng'; ocrClearResult(); }); await page.locator('#ocrGo').click(); await expect(page.locator('#ocrSkipNote')).toContainText('The text stored in this PDF is wrong'); await expect(page.getByRole('button', { name: 'Add Bengali and read the pages' })).toBeVisible();
  // correct Bengali, English and old fonts
  expect(await page.evaluate(() => [pdftTextWrong(__good), pdftTextWrong(__bad), pdftTextWrong('The lake was sampled in May. '.repeat(40)), pdftTextWrong('Avgvi †mvbvi evsjv Avwg †Zvgvq fv‡jvevwm '.repeat(12)), pdftTextWrong('Smith† and Lee‡ (2020) sampled the lake. '.repeat(10))])).toEqual(['', 'letters', '', 'font', '']);
  // Extract text says it too
  await tool(page, 'text'); await page.evaluate(() => pdftTextRun()); await expect(page.locator('#pdftWrong')).toBeVisible();
  await page.evaluate(() => { OCR.engine.langs.ben = OCR.engine.langs.eng; }); await page.getByRole('button', { name: 'Read with OCR' }).click(); await expect(page.locator('#ocrTextBox')).toHaveValue(/ঋতু আসে/);
});
