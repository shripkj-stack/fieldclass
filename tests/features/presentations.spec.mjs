// v1.79: slides from PowerPoint, PDF, Word and text; free slides; undo; presenter view with a projector window, pen and points one by one.
import { test, expect, freshApp } from './_app.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const FX = f => path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../fixtures', f);
const decks = p => p.evaluate(() => { go('teaching'); teachSetTab('decks'); });
const imp = async (page, file, into) => { const [fc] = await Promise.all([page.waitForEvent('filechooser'), page.evaluate(i => t154ImportFile(i), into)]); await fc.setFiles(file); await page.waitForSelector('.t154pick'); };
const ok = async page => { await page.locator('[data-ok]').click(); await page.waitForSelector('.t154ed'); await expect(page.locator('.t154pick')).toHaveCount(0); };
const last = (page, f) => page.evaluate(`(${f})(state.decks[state.decks.length-1])`);

test('a PowerPoint file keeps its look, notes, tables, charts and hidden slides', async ({ app }) => {
  const { page } = app; await decks(page); await imp(page, FX('photosynthesis.pptx'));
  const note = await page.locator('.t152mbody .notice').innerText();
  for (const t of ['Animations on 1 slide', '4 charts redrawn', '1 hidden slide', 'empty margin']) expect(note).toContain(t);
  await ok(page);
  const r = await last(page, d => ({ t: d.title, n: d.slides.map(s => s.title), notes: d.slides[0].notes, hide: d.slides.map(s => s.hide || 0),
    lv: d.slides[1].els.find(e => !e.title).paras.map(p => [p.bu, Math.round(p.ml)]), tb: d.slides[2].els.find(e => e.k === 'tbl').rows.map(x => x.map(c => c.skip || c.paras.map(p => p.runs.map(q => q.t).join('')).join('/'))),
    sub: d.slides[0].els[1].paras[0].c, ox: d.slides[4].els.filter(e => e.k === 'img').map(e => [Math.round(e.w), Math.round(e.h)]), rot: d.slides[4].els.filter(e => e.k === 'path' && e.rot).map(e => Math.round(e.rot)), cx: d.slides[4].els.filter(e => e.cx).map(e => [e.prst, e.te]), chem: d.slides[4].els.filter(e => e.k === 'text').pop().paras[0].runs.map(q => q.t + (q.sub ? '_' : '')).join('') }));
  expect(r.t).toBe('Photosynthesis for beginners');
  expect(r.n).toEqual(['Photosynthesis', 'Where does it happen?', 'Compare the reactions', 'Charts', '6 CO2 + 6 H2O → sugar + 6 O2', 'Spare slide', 'What did we learn?']);
  expect(r.notes).toBe('Ask what plants need.\nWait for three answers.'); expect(r.hide).toEqual([0, 0, 0, 0, 0, 1, 0]);
  expect(r.lv.map(x => x[0])).toEqual(['•', '–', '–', '•', '–']); expect(r.lv[1][1]).toBeGreaterThan(r.lv[0][1]);
  expect(r.tb[1]).toEqual(['Place', 'Thylakoid', 'Stroma']); expect(r.tb[3]).toEqual(['Makes', 'ATP, NADPH, O2/Sugar', 'h']);
  expect(r.sub).toBe('898989'); // text colour of PowerPoint's own subtitle (black, tint 75%)
  expect(r.rot).toEqual([20, 15, 15]); expect(r.cx).toEqual([['bentConnector3', 1]]); expect(r.chem).toBe('6 CO2_ + 6 H2_O → sugar + 6 O2_');
  // the pictures are stored, counted and part of a backup
  expect(await page.evaluate(async () => { const f = dkSlideFiles(state.decks[0].slides[4])[0]; return [!!(await t152FileGet(f)), t152FileRefs().has(f)]; })).toEqual([true, true]);
});

test('export to PowerPoint and import again gives the same slides', async ({ app }) => {
  const { page } = app; await decks(page); await imp(page, FX('photosynthesis.pptx')); await ok(page);
  const d = await page.evaluate(async () => { const _d = window.download; let b; window.download = x => { b = x; }; await dkPptx(state.decks[0]); window.download = _d;
    const R = await t154ReadPptx(await b.arrayBuffer()), f = s => s.els.filter(e => e.k !== 'img').map(e => [e.k, e.k === 'text' ? dkElText(e) : e.k === 'path' ? [e.prst, e.fill, e.line].join() : e.rows.length].concat(['x', 'y', 'w', 'h'].map(k => Math.round(e[k])))), diff = [];
    state.decks[0].slides.forEach((s, i) => { const a = f(s), c = f(R.slides[i]); if (a.length !== c.length) diff.push([i, a.length, c.length]); else a.forEach((x, k) => { if (x.slice(0, 2).join() !== c[k].slice(0, 2).join() || x.slice(2).some((v, q) => Math.abs(v - c[k][q + 2]) > 1)) diff.push([i, x, c[k]]); }); });
    return { diff: diff.slice(0, 5), notes: R.slides[0].notes, pics: R.rep.pic }; });
  expect(d).toEqual({ diff: [], notes: 'Ask what plants need.\nWait for three answers.', pics: [] });
});

test('text only: the slides take a FieldClass theme', async ({ app }) => {
  const { page } = app; await decks(page); await imp(page, FX('photosynthesis.pptx')); await page.getByLabel(/Text only/).check(); await ok(page);
  const s = await last(page, d => d.slides.map(s => [s.layout, s.title, s.text]));
  expect(s[1]).toEqual(['bullets', 'Where does it happen?', 'In the chloroplast\n  Thylakoid: light reactions\n  Stroma: Calvin cycle\nCO2 enters by stomata\n  Guard cells open and close them']);
  expect(s.some(x => x[0] === 'table' && x[2].startsWith(' | Light reactions | Calvin cycle'))).toBe(true);
});

test('PDF pages, Word and text become slides; slides go into an open presentation', async ({ app }) => {
  const { page } = app; await decks(page); await imp(page, FX('photosynthesis.pdf')); await ok(page);
  expect(await last(page, d => [d.slides.length, d.slides[1].title, d.slides[0].els.length, d.slides[0].els[0].k])).toEqual([6, 'Where does it happen?', 1, 'img']);
  const id = await last(page, d => String(d.id));
  await page.evaluate(async id => { let b; const _d = window.download; window.download = x => { b = x; }; t152Docx('x', [{ h: 1, text: 'Digestion' }, { h: 2, text: 'Mouth' }, { ul: ['Saliva', 'Chewing'] }, { h: 2, text: 'Enzymes' }, { table: [['Enzyme', 'Food'], ['Amylase', 'Starch']] }], 'x.docx'); window.download = _d; await t154ImportRead(new File([b], 'Digestion.docx'), id); }, id);
  await ok(page);
  expect(await last(page, d => d.slides.slice(1, 4).map(s => [s.layout, s.title, s.text]))).toEqual([['title', 'Digestion', ''], ['bullets', 'Mouth', 'Saliva\nChewing'], ['table', 'Enzymes', 'Enzyme | Food\nAmylase | Starch']]);
  await page.evaluate(() => t154ImportRead(new File(['Rocks\nIgneous\nSedimentary\n\nSoil:\n- Sand\n- Clay'], 'earth.txt'))); await ok(page);
  expect(await last(page, d => d.slides.slice(1).map(s => [s.title, s.text]))).toEqual([['Rocks', 'Igneous\nSedimentary'], ['Soil', 'Sand\nClay']]);
  // slides of another presentation
  await page.evaluate(() => t154Reuse()); await page.waitForSelector('.t154pick'); await page.locator('.t154pick input').nth(2).check(); await ok(page);
  await expect.poll(() => last(page, d => d.slides.length)).toBe(4); // the slide is added just after the window has closed
});

test('files that cannot be read are explained', async ({ app }) => {
  const { page } = app; await decks(page);
  for (const [name, bytes, msg] of [['old.ppt', [1, 2], 'save it as PowerPoint (.pptx)'], ['locked.pptx', [0xD0, 0xCF, 0x11, 0xE0], 'password'], ['broken.pptx', [80, 75, 3, 4, 0, 0], 'not a complete Office file'], ['empty.txt', [], 'no text was found']]) {
    await page.evaluate(([n, b]) => t154ImportRead(new File([new Uint8Array(b)], n)), [name, bytes]);
    await expect(page.locator('#appMsg')).toContainText(`“${name}” could not be imported`); expect(await page.locator('#appMsg').textContent(), name).toContain(msg);
    await page.locator('#appMsg button').last().click(); await expect(page.locator('.t154busy')).toHaveCount(0);
  }
});

test('undo, redo, dragging slides, and moving and rewriting things on a slide', async ({ app }) => {
  const { page } = app; await decks(page); await imp(page, FX('photosynthesis.pptx')); await ok(page);
  const names = () => last(page, d => d.slides.map(s => s.title));
  const first = await names();
  await page.locator('.t154li').nth(1).focus(); await page.keyboard.press('Alt+ArrowUp');
  expect((await names()).slice(0, 2)).toEqual([first[1], first[0]]);
  await page.locator('.t154li').nth(0).dragTo(page.locator('.t154li').nth(3), { targetPosition: { x: 60, y: 100 } });
  expect((await names()).indexOf(first[1])).toBe(3);
  await page.locator('#t154un').click(); await page.locator('#t154un').click(); expect(await names()).toEqual(first); await expect(page.locator('#t154un')).toBeDisabled();
  await page.locator('#t154re').click(); expect((await names())[0]).toBe(first[1]); await page.locator('#t154un').click();
  // a text on a free slide
  await page.locator('.t154li').nth(1).click(); await page.locator('#t154big').scrollIntoViewIfNeeded();
  const pos = () => last(page, d => { const e = d.slides[1].els[1]; return [Math.round(e.x), Math.round(e.y)]; }), a = await pos(), h = page.locator('.t154hits>div').nth(1);
  const b = await h.boundingBox(); await page.mouse.move(b.x + 60, b.y + 20); await page.mouse.down(); await page.mouse.move(b.x + 90, b.y + 50, { steps: 4 }); await page.mouse.up();
  const c = await pos(); expect(c[0]).toBeGreaterThan(a[0] + 20); expect(c[1]).toBeGreaterThan(a[1] + 20);
  const box = page.locator('#t154el textarea'); await box.fill((await box.inputValue()).replace('CO2 enters by stomata', 'CO~2~ enters by **stomata**')); await page.waitForTimeout(350);
  await expect(page.locator('#t154big sub')).toHaveText('2');
  expect(await last(page, d => d.slides[1].els[1].paras.map(p => !!p.runs))).toEqual([true, true, true, false, true]); // other lines keep their fonts
  await page.locator('#t154big').click({ position: { x: 4, y: 4 } }); await page.locator('h2').first().click(); await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z'); expect(await pos()).toEqual(a);
  // a FieldClass layout becomes free without losing its place, and back
  await page.evaluate(() => { t154AddSlide('two'); }); const txt = await page.locator('#t154big').innerText(); await page.locator('#sf_l').selectOption('free'); expect((await page.locator('#t154big').innerText()).replace(/\s+/g, ' ')).toBe(txt.replace(/\s+/g, ' ').replace(/ \S+ · .*$/, m => m));
});

test('presenting: points one by one, pen, blank screens, hidden slides', async ({ app }) => {
  const { page } = app; await decks(page); await imp(page, FX('photosynthesis.pptx')); await ok(page);
  await page.locator('.t154li').nth(1).click(); await page.getByLabel('Show points one by one').check(); await page.waitForTimeout(250);
  await page.locator('.t154bar button', { hasText: 'Present' }).first().click();
  const shown = () => page.evaluate(() => [...document.querySelectorAll('.t154show [data-main] [data-st]')].filter(x => x.style.visibility !== 'hidden').length), no = page.locator('.t154show [data-no]');
  expect(await shown()).toBe(0); await page.keyboard.press('ArrowRight'); expect(await shown()).toBe(3); await page.keyboard.press(' '); expect(await shown()).toBe(5);
  await page.keyboard.press('ArrowRight'); await expect(no).toHaveText('3 / 7'); await page.keyboard.press('ArrowLeft'); await expect(no).toContainText('point 2 of 2');
  await page.keyboard.press('5'); await page.keyboard.press('Enter'); await expect(no).toHaveText('5 / 7'); await page.keyboard.press('ArrowRight'); await expect(no).toHaveText('7 / 7'); // slide 6 is hidden
  await page.keyboard.press('p'); const m = await page.locator('.t154show [data-main]').boundingBox(); await page.mouse.move(m.x + 200, m.y + 200); await page.mouse.down(); await page.mouse.move(m.x + 400, m.y + 260, { steps: 5 }); await page.mouse.up();
  await expect(page.locator('.t154show polyline')).toHaveCount(1); await expect(no).toHaveText('7 / 7');
  await page.keyboard.press('b'); await expect(page.locator('.t154blank')).toHaveCount(1); await page.keyboard.press('b'); await page.keyboard.press('z'); await expect(page.locator('.t154show polyline')).toHaveCount(0);
  await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await expect(page.locator('.t154show')).toHaveCount(0);
});

test('presenter view: the projector window follows, and closes at the end', async ({ browser }) => {
  const { ctx, page, errors } = await freshApp(browser); await decks(page); await imp(page, FX('photosynthesis.pptx')); await ok(page);
  const [pop] = await Promise.all([page.waitForEvent('popup'), page.locator('button', { hasText: 'Presenter view' }).click()]);
  await expect(pop.locator('#s')).toContainText('Light and dark reactions'); await expect(page.locator('.t154pv .t154notes')).toContainText('Ask what plants need.');
  await expect(page.locator('[data-next]')).toContainText('Where does it happen?'); expect(await pop.locator('body').innerText()).not.toContain('Ask what');
  await page.locator('.t154pvbar .hot').click(); await expect(pop.locator('#s')).toContainText('In the chloroplast');
  await pop.keyboard.press('ArrowRight'); await expect(page.locator('.t154pv [data-no]')).toHaveText('3 / 7');
  await pop.close(); await expect(page.locator('[data-pop]')).toBeVisible({ timeout: 3000 });
  await page.locator('.t154pv [data-x]').click(); await expect(page.locator('.t154pv')).toHaveCount(0);
  expect(errors).toEqual([]); await ctx.close();
});

test('names, colours and fonts from a file cannot run code', async ({ app }) => {
  const { page } = app; await decks(page);
  const n = await page.evaluate(async () => { window.hit = 0; const x = '"><img src=x onerror=hit=1>', e = [{ k: 'text', x, y: 1, w: 100, h: 50, rot: x, valign: x, paras: [{ runs: [{ t: x, c: x, f: x, s: 30, hl: x }], al: x, bu: x, buc: x, s: 30, lh: x, ml: x }] }, { k: 'path', x: 1, y: 1, w: 9, h: 9, p: [[x, 1, x], ['L', 2, 2]], fill: x, line: x, lw: x, dash: x, te: 1 }, { k: 'img', x: 1, y: 1, w: 9, h: 9, fileId: x, name: x, fit: x, clip: x, line: x, lw: x }, { k: 'tbl', x: 1, y: 1, w: 9, h: 9, cs: [x], hs: [x], rows: [[{ cs: x + 2, rs: x, fill: x, line: x, valign: x, paras: [{ text: x }] }]] }];
    state.decks.push({ id: 'evil', title: x, theme: x, topicIds: [], slides: [{ id: 'e1', layout: 'free', title: x, text: '', notes: x, bg: x, els: e }] }); t154Open('evil'); await new Promise(r => setTimeout(r, 500)); await t154Present('evil'); await new Promise(r => setTimeout(r, 300)); t154ShowEnd(); return hit + document.querySelectorAll('#t154big img[src=x]').length; });
  expect(n).toBe(0); await page.evaluate(() => { state.decks = []; T154E = null; });
});

test('dark mode does not change the colours of slides; the editor fits a phone', async ({ app }) => {
  const { page } = app; await decks(page); await imp(page, FX('photosynthesis.pptx')); await ok(page); await page.locator('.t154li').nth(4).click();
  const cols = () => page.evaluate(() => [...document.querySelectorAll('.t154ed .dkslide *')].map(e => { const c = getComputedStyle(e); return e.tagName === 'IMG' ? c.filter : c.color + c.backgroundColor; }).join());
  const a = await cols(); await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); expect(await cols()).toBe(a);
  await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => t154EditorRender()); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
