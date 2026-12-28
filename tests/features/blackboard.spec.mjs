// v1.82: the blackboard (drawing, pages, undo, saving, PDF, files from outside) and the clock with timer in the top banner.
import { test, expect, answer, axe } from './_app.mjs';
import fs from 'node:fs';
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAACgAAAAeCAIAAADRv8uKAAAALElEQVR4nO3NMQ0AAAgDsMlBBP6DLGTA0aR/M10nIhaLxWKxWCwWi8Xiv/ECXGd+jLiIbqkAAAAASUVORK5CYII=';
const start = async p => { await p.evaluate(() => { go('teaching'); teachSetTab('boards'); }); await p.getByRole('button', { name: 'New blackboard' }).first().click(); await expect(p.locator('.bd')).toBeVisible(); await p.waitForTimeout(150); };
const at = (p, x, y) => p.evaluate(([x, y]) => { const r = BD.cv[2].getBoundingClientRect(); return [r.left + (x - BD.v.x) * BD.k * BD.v.z, r.top + (y - BD.v.y) * BD.k * BD.v.z]; }, [x, y]);
const drag = async (p, ...L) => { await p.mouse.move(...await at(p, ...L[0])); await p.mouse.down(); for (const q of L.slice(1)) await p.mouse.move(...await at(p, ...q), { steps: 6 }); await p.mouse.up(); };
const items = p => p.evaluate(() => bdP().it.map(i => i.k + (i.s && i.k === 'shape' ? ':' + i.s : '')));
const ptr = (p, type, id, kind, x, y, o = {}) => p.evaluate(([type, id, kind, x, y, o]) => BD.cv[2].dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: kind, clientX: x, clientY: y, button: type === 'pointermove' ? -1 : 0, buttons: 1, bubbles: true, cancelable: true, ...o })), [type, id, kind, x, y, o]);

test('write, rub out, shapes, text, undo and redo', async ({ app }) => {
  const { page } = app; await start(page);
  await drag(page, [100, 200], [700, 200]); expect(await items(page)).toEqual(['pen']);
  await page.keyboard.press('e'); await drag(page, [400, 100], [400, 300]); expect(await items(page)).toEqual(['pen', 'pen']);
  await page.keyboard.press('Control+z'); expect(await items(page)).toEqual(['pen']); await page.keyboard.press('Control+y'); expect(await items(page)).toEqual(['pen', 'pen']);
  await page.locator('[data-t=shape]').click(); await page.locator('[data-a="sh:axes"]').click(); await drag(page, [100, 800], [500, 500]);
  expect(await page.evaluate(() => { const a = bdP().it.at(-1); return [a.y1 < a.y2, a.x1 < a.x2]; })).toEqual([true, true]);
  await page.keyboard.press('t'); await page.mouse.click(...await at(page, 900, 200)); await page.keyboard.type('H~2~O, then 3 e'); await page.keyboard.press('Control+Enter');
  expect(await page.evaluate(() => [bdP().it.at(-1).t, bdP().it.at(-1).w > 100, BD.tool, BD.ov.className])).toEqual(['H~2~O, then 3 e', true, 'text', 'bd']);
  // text is changed again with a click; an emptied text is removed
  await page.mouse.click(...await at(page, 930, 205)); await expect(page.locator('.bdtext')).toHaveValue('H~2~O, then 3 e'); await page.locator('.bdtext').fill(''); await page.keyboard.press('Escape'); expect((await items(page)).includes('text')).toBe(false);
  // select, move, copy, colour, delete
  await page.keyboard.press('v'); await page.keyboard.press('Control+a'); expect(await page.evaluate(() => BD.sel.length)).toBe(3); const x0 = await page.evaluate(() => bdUnion(BD.sel).x);
  await drag(page, [300, 600], [360, 600]); expect(Math.abs(await page.evaluate(() => bdUnion(BD.sel).x) - x0 - 60)).toBeLessThan(3);
  await page.getByRole('button', { name: 'Copy', exact: true }).last().click(); expect((await items(page)).length).toBe(6); await page.keyboard.press('3'); expect(await page.evaluate(() => BD.sel.every(i => i.c === 2))).toBe(true); await page.keyboard.press('Delete'); expect((await items(page)).length).toBe(3);
});

test('pages, reset with undo, saving, closing and opening again', async ({ app }) => {
  const { page } = app; await start(page); await drag(page, [100, 200], [600, 300]); await page.keyboard.press('n'); await drag(page, [100, 500], [600, 600]); await page.locator('.bdbar [data-a=add]').click(); await expect(page.locator('[data-no]')).toHaveText('3 / 3');
  await page.keyboard.press('g'); await expect(page.locator('.bdone')).toHaveCount(3); await page.getByRole('button', { name: 'Delete page 3' }).click(); await expect(page.locator('.bdone')).toHaveCount(2); await page.getByRole('button', { name: 'Move page 2 forward' }).click();
  expect(await page.evaluate(() => BD.pages.map(p => p.it[0].p[1] > 400))).toEqual([true, false]); await page.getByRole('button', { name: 'Page 2', exact: true }).click(); await expect(page.locator('[data-no]')).toHaveText('2 / 2');
  await page.locator('[data-p=clear]').click(); await page.getByRole('button', { name: 'Reset the board (all pages)' }).click(); await answer(page, 'Reset'); await expect(page.locator('[data-no]')).toHaveText('1 / 1'); expect(await items(page)).toEqual([]);
  await page.locator('[data-a=undo]').click(); await expect(page.locator('[data-no]')).toHaveText('2 / 2');
  await page.locator('[data-a=close]').click(); await expect(page.locator('.bd')).toHaveCount(0); await expect(page.locator('.bdthumb img')).toHaveCount(1); await page.waitForTimeout(1200);
  await page.reload(); await page.waitForFunction(() => storageReady === true); await page.evaluate(() => bdOpen(state.boards[0].id)); await expect(page.locator('.bd')).toBeVisible(); expect(await page.evaluate(() => BD.pages.map(p => p.it.length))).toEqual([1, 1]);
  // a board that was only opened and closed is not changed; an empty new one is not kept
  const u = await page.evaluate(() => state.boards[0].updated); await page.locator('[data-a=close]').click(); expect(await page.evaluate(() => state.boards[0].updated)).toBe(u); await start(page); await page.locator('[data-a=close]').click(); expect(await page.evaluate(() => state.boards.length)).toBe(1);
  // delete and bring back; the clean-up of files keeps the writing
  await page.evaluate(() => bdDelete(state.boards[0].id)); const id = await page.evaluate(() => { const s = t152FileRefs(); return [...s].some(x => /^b/.test(x)); }); expect(id).toBe(true);
});

test('PDF: all pages, white paper, empty pages left out, one page', async ({ app }) => {
  const { page } = app; await start(page); await drag(page, [100, 200], [600, 300]); await page.keyboard.press('n'); await page.keyboard.press('n'); await drag(page, [100, 500], [600, 600]);
  const pdf = async set => { await page.locator('.bdbar [data-a=pdf]').click(); await set(); const [d] = await Promise.all([page.waitForEvent('download'), page.locator('.tmodal-back [data-ok]').click()]); expect(d.suggestedFilename()).toMatch(/\.pdf$/); const b = fs.readFileSync(await d.path()); return page.evaluate(async a => { const { PDFLib } = await pdftLoad(), q = await PDFLib.PDFDocument.load(new Uint8Array(a)); return [q.getPageCount(), q.getPage(0).getWidth()]; }, [...b]); };
  expect(await pdf(async () => {})).toEqual([2, 960]); expect(await pdf(async () => { await page.locator('#bp_e').uncheck(); await page.locator('#bp_w').check(); })).toEqual([3, 960]); expect(await pdf(async () => page.locator('[name=bp_p][value=one]').check())).toEqual([1, 960]);
  expect(await page.evaluate(() => { const f = o => [...bdPicture(BD.pages[0], 160, o).getContext('2d').getImageData(2, 2, 1, 1).data.slice(0, 3)]; return [f({}).join() !== '255,255,255', f({ bg: 'white', nl: 1 }).join()]; })).toEqual([true, '255,255,255']);
  // pages of a PDF become pages to write on
  await page.evaluate(async () => { const b = await bdPdfBytes(BD.pages, {}); await bdAddPages([new File([b], 'x.pdf', { type: 'application/pdf' })], false, 'board'); }); await expect(page.locator('[data-no]')).toHaveText('4 / 6'); await expect.poll(() => page.evaluate(() => !!bdP().im && !!BD_IM[bdKeyOf(bdP())] && BD_IM[bdKeyOf(bdP())].naturalWidth > 1000)).toBe(true);
});

test('touch: a finger writes, two fingers zoom without a stray line, a pen shuts out the hand', async ({ app }) => {
  const { page } = app; await start(page); const [x, y] = await at(page, 400, 400);
  await ptr(page, 'pointerdown', 11, 'touch', x, y); await ptr(page, 'pointermove', 11, 'touch', x + 80, y + 10); await ptr(page, 'pointerup', 11, 'touch', x + 80, y + 10); expect(await items(page)).toEqual(['pen']);
  await ptr(page, 'pointerdown', 12, 'touch', x, y); await ptr(page, 'pointermove', 12, 'touch', x + 6, y); await ptr(page, 'pointerdown', 13, 'touch', x + 100, y); await ptr(page, 'pointermove', 13, 'touch', x + 306, y); await ptr(page, 'pointerup', 13, 'touch', x + 306, y); await ptr(page, 'pointermove', 12, 'touch', x + 90, y + 50); await ptr(page, 'pointerup', 12, 'touch', x + 90, y + 50);
  expect(await items(page)).toEqual(['pen']); expect(await page.evaluate(() => [BD.v.z > 2.5, BD.tp.size, BD.pinch])).toEqual([true, 0, null]); await page.keyboard.press('0'); expect(await page.evaluate(() => BD.v.z)).toBe(1);
  await ptr(page, 'pointerdown', 21, 'pen', x, y + 60, { pressure: .3 }); await ptr(page, 'pointermove', 21, 'pen', x + 90, y + 60, { pressure: .9 }); await ptr(page, 'pointerup', 21, 'pen', x + 90, y + 60); expect(await page.evaluate(() => bdP().it[1].q.length === bdP().it[1].p.length / 2)).toBe(true);
  await ptr(page, 'pointerdown', 22, 'touch', x, y + 90); await ptr(page, 'pointermove', 22, 'touch', x + 90, y + 90); await ptr(page, 'pointerup', 22, 'touch', x + 90, y + 90); expect((await items(page)).length).toBe(2);
  await page.evaluate(() => { BD.finger = true; }); await ptr(page, 'pointerdown', 23, 'touch', x, y + 90); await ptr(page, 'pointermove', 23, 'touch', x + 90, y + 90); await ptr(page, 'pointerup', 23, 'touch', x + 90, y + 90); expect((await items(page)).length).toBe(3);
});

test('board colours change the chalk; pictures, drawings, curtain and the window for sharing', async ({ app }) => {
  const { page } = app; await start(page); const c = () => page.evaluate(() => bdColour(0, bdP().bg)); const a = await c(); await page.locator('[data-p=board]').click(); await page.locator('[data-a="bg:white"]').click(); await page.locator('[data-a="pat:grid"]').click(); expect(await c()).not.toBe(a); expect(await page.evaluate(() => bdP().pat)).toBe('grid'); await page.keyboard.press('Escape');
  await page.locator('[data-p=ins]').click(); await page.locator('.bdpop [data-f=pic]').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from(PNG, 'base64') }); await expect.poll(() => items(page)).toEqual(['img']);
  await page.locator('[data-p=ins]').click(); await page.locator('[data-a=diag]').click(); await page.locator('input[value="d:heart"]').check({ force: true }); await page.locator('.tmodal-back [data-ok]').click(); await expect.poll(() => items(page)).toEqual(['img', 'img']);
  await page.locator('[data-p=more]').click(); const [w] = await Promise.all([page.waitForEvent('popup'), page.locator('[data-a=share]').click()]); await expect.poll(() => w.evaluate(() => document.getElementById('c').width)).toBeGreaterThan(300);
  await page.evaluate(() => ftDo('set', 5)); await expect(w.locator('.bdtime')).toBeVisible(); await page.locator('[data-p=more]').click(); await page.locator('[data-a=cur]').click(); expect(await page.evaluate(() => BD.cur)).toBe(120); await drag(page, [800, 140], [800, 540]); expect(await page.evaluate(() => Math.round(BD.cur / 10))).toBe(52); expect((await items(page)).length).toBe(2);
  await page.locator('[data-a=close]').click(); await expect.poll(() => w.isClosed()).toBe(true);
});

test('write on pictures; the PDF has the size of the picture; graph lines, snapping; a folder on the computer', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('teaching'); teachSetTab('boards'); });
  const big = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 600; c.height = 800; const g = c.getContext('2d'); g.fillStyle = '#8cf'; g.fillRect(0, 0, 600, 800); return c.toDataURL('image/png').split(',')[1]; });
  const f = n => ({ name: n, mimeType: 'image/png', buffer: Buffer.from(big, 'base64') }); await page.locator('.tfilebtn input[multiple]').setInputFiles([f('Mitosis slide.png'), f('b.png')]); await expect(page.locator('[data-no]')).toHaveText('1 / 2'); expect(await page.evaluate(() => [BD.b.title, !!bdP().im])).toEqual(['Mitosis slide', true]);
  await page.waitForTimeout(300); await drag(page, [700, 300], [900, 300]); const size = () => page.evaluate(async () => { const { PDFLib } = await pdftLoad(), q = await PDFLib.PDFDocument.load(await bdPdfBytes(BD.pages, {})), s = q.getPage(0).getSize(); return [Math.round(s.width), Math.round(s.height)]; });
  expect(await size()).toEqual([632, 842]); await drag(page, [100, 300], [300, 300]); expect((await size())[0]).toBeGreaterThan(1000 * .8);
  await page.evaluate(() => { window.F = {}; BD_DIR = { name: 'Lessons', queryPermission: async () => 'granted', getFileHandle: async (n, o) => { if (!F[n] && !(o && o.create)) throw new Error('none'); return { createWritable: async () => ({ write: async d => { F[n] = d.length; }, close: async () => {} }) }; } }; F['Mitosis slide.pdf'] = 5; });
  await page.locator('[data-a=close]').click(); await expect.poll(() => page.evaluate(() => Object.keys(F).length)).toBe(2); expect(await page.evaluate(() => [F['Mitosis slide.pdf'], F[state.boards[0].dirName] > 1000])).toEqual([5, true]); await expect(page.locator('.bddir')).toContainText('Lessons');
  await page.evaluate(() => bdOpen(state.boards[0].id)); await expect(page.locator('.bd')).toBeVisible(); await drag(page, [700, 500], [900, 500]); await page.locator('[data-a=close]').click(); await page.waitForTimeout(800); expect(await page.evaluate(() => Object.keys(F).length)).toBe(2);
  await start(page); expect(await page.evaluate(() => bdP().pat)).toBe('graph'); await page.locator('[data-t=shape]').click(); await page.locator('[data-a="sh:rect"]').click(); await drag(page, [203, 206], [497, 411]); expect(await page.evaluate(() => { const i = bdP().it[0]; return [i.x1, i.y1, i.x2, i.y2]; })).toEqual([200, 200, 500, 420]);
});

test('pointer: trail that goes away, dot, spotlight; nothing is written; choice is kept', async ({ app }) => {
  const { page } = app; await start(page); await page.keyboard.press('l'); await expect(page.locator('.bdpop')).toContainText('Spotlight'); await drag(page, [200, 300], [500, 350], [800, 300]); const n = await page.evaluate(() => [BD.tr.length > 5, BD.tr.some(q => q.d), bdP().it.length, BD.undo.length]); expect(n).toEqual([true, true, 0, 0]);
  await expect.poll(() => page.evaluate(() => [BD.tr.length, BD.raf]), { timeout: 5000 }).toEqual([0, 0]);
  expect(await page.evaluate(() => { const L = Array.from({ length: 9 }, (_, i) => ({ x: i * 10, y: 0, t: i, d: false, s: i < 5 ? 1 : 2 })); return [bdTrail(L, 10, 10).length, bdTrail(L, 5000, 10).length, bdTrail([], 0, 10).length]; })).toEqual([2, 0, 0]);
  await page.keyboard.press('l'); await page.locator('[data-a="ptr:spot"]').click(); await page.keyboard.press('Escape'); await page.mouse.move(...await at(page, 800, 400)); const px = (x, y) => page.evaluate(([x, y]) => BD.g[1].getImageData(Math.round(x * BD.k * BD.dpr), Math.round(y * BD.k * BD.dpr), 1, 1).data[3], [x, y]); expect(await px(800, 400)).toBe(0); expect(await px(100, 100)).toBeGreaterThan(150);
  await page.locator('[data-a=close]').click(); await start(page); expect(await page.evaluate(() => [BD.ptr, bdPrefs().bg])).toEqual(['spot', 'green']);
});

test('zoom bar: larger, part of the page, page width for a PDF, moving, page down', async ({ app }) => {
  const { page } = app; await start(page); const v = () => page.evaluate(() => BD.v); const bar = page.locator('.bdzoom'); await bar.getByRole('button', { name: 'Larger' }).click(); expect((await v()).z).toBe(1.5); await expect(bar).toContainText('150%'); await bar.locator('[data-a=zfit]').click(); expect((await v()).z).toBe(1); await expect(bar.locator('[data-a=zwide]')).toBeHidden();
  await page.keyboard.press('z'); await drag(page, [400, 200], [800, 425]); const a = await v(); expect([Math.round(a.z), Math.round(a.x / 10), Math.round(a.y / 10), await page.evaluate(() => BD.tool)]).toEqual([4, 40, 20, 'pen']); expect(await items(page)).toEqual([]);
  await bar.getByRole('button', { name: 'Move the page' }).click(); await drag(page, [600, 300], [500, 300]); expect((await v()).x).toBeGreaterThan(a.x + 60); expect(await items(page)).toEqual([]); await bar.getByRole('button', { name: 'Move the page' }).click(); expect(await page.evaluate(() => BD.tool)).toBe('pen');
  const x = (await v()).x; await page.keyboard.down(' '); await drag(page, [600, 300], [650, 300]); await page.keyboard.up(' '); expect((await v()).x).toBeLessThan(x); expect(await items(page)).toEqual([]); await drag(page, [600, 300], [650, 300]); expect(await items(page)).toEqual(['pen']);
  await page.evaluate(async () => { const { PDFLib } = await pdftLoad(), d = await PDFLib.PDFDocument.create(); d.addPage([595, 842]); d.addPage([595, 842]); await bdAddPages([new File([await d.save()], 'a.pdf', { type: 'application/pdf' })], false, 'board'); }); await bar.locator('[data-a=zwide]').click(); const w = await v(); expect(w.z).toBeGreaterThan(2.2); expect(w.y).toBe(0); await expect(page.locator('[data-no]')).toHaveText('2 / 3');
  await page.keyboard.press('PageDown'); expect((await v()).y).toBeGreaterThan(200); await page.keyboard.press('PageDown'); await page.keyboard.press('PageDown'); await expect(page.locator('[data-no]')).toHaveText('3 / 3'); await expect.poll(v).toEqual(w); await page.keyboard.press('0'); expect((await v()).z).toBe(1);
});

test('keys and buttons: hide and show the tools, full screen, list of all keys', async ({ app }) => {
  const { page } = app; await start(page); const tools = page.locator('.bdbar'); const h = () => page.evaluate(() => BD.st.clientHeight); const h0 = await h(); await page.keyboard.press('h'); await expect(tools).toBeHidden(); await expect(page.locator('.bdzoom')).toBeHidden(); await expect.poll(h).toBeGreaterThan(h0); await drag(page, [200, 200], [500, 300]); expect(await items(page)).toEqual(['pen']);
  await page.keyboard.press('h'); await expect(tools).toBeVisible(); await page.locator('.bdzoom').getByRole('button', { name: 'Hide the tools' }).click(); await expect(tools).toBeHidden(); await page.getByRole('button', { name: 'Show the tools' }).click(); await expect(tools).toBeVisible();
  const full = () => page.evaluate(() => !!document.fullscreenElement); const a = await full(); await page.keyboard.press('f'); await expect.poll(full).toBe(!a); await page.locator('.bdzoom').getByRole('button', { name: 'Full screen' }).click(); await expect.poll(full).toBe(a);
  await page.keyboard.press('?'); await expect(page.locator('.bdkeys')).toContainText('Hide or show the tools'); await page.keyboard.press('h'); await expect(tools).toBeVisible(); await page.locator('.tmodal-back [data-ok]').click(); await expect(page.locator('.bdkeys')).toHaveCount(0); await page.keyboard.press('h'); await expect(tools).toBeHidden();
});

test('neat lines: a held line and circle are straightened, letters are not; can be switched off', async ({ app }) => {
  const { page } = app; await start(page); const go2 = async (L, hold = 750) => { await page.mouse.move(...await at(page, ...L[0])); await page.mouse.down(); for (const q of L.slice(1)) await page.mouse.move(...await at(page, ...q)); await page.waitForTimeout(hold); await page.mouse.up(); };
  const line = Array.from({ length: 25 }, (_, i) => [200 + i * 15, 300 + (i % 3) * 4]), ring = Array.from({ length: 41 }, (_, i) => [900 + 120 * Math.cos(i / 40 * 6.283), 400 + 118 * Math.sin(i / 40 * 6.283)]), letter = [[1200, 200], [1200, 260], [1200, 330], [1230, 340], [1280, 320], [1240, 260], [1280, 230], [1330, 340]];
  await go2(line); await go2(ring); await go2(letter); await go2(line, 0); expect(await page.evaluate(() => bdP().it.map(i => i.s || i.p.length))).toEqual([4, 'oval', expect.any(Number), expect.any(Number)]); expect(await page.evaluate(() => [bdP().it[0].p[1] === bdP().it[0].p[3], bdP().it[2].p.length > 10, bdP().it[3].p.length > 20])).toEqual([true, true, true]);
  await page.keyboard.press('Control+z'); expect((await items(page)).length).toBe(3); await page.locator('[data-p=more]').click(); await page.locator('[data-a=neat]').click(); await go2(line); expect(await page.evaluate(() => bdP().it.at(-1).p.length > 20)).toBe(true);
});

test('a crafted file cannot do harm', async ({ app }) => {
  const { page } = app; const r = await page.evaluate(async () => { const evil = [{ bg: 'constructor', pat: '<b>', im: '../x', it: [{ k: 'pen', c: '"><img src=x onerror=alert(1)>', w: 1e9, p: [1, 'x', NaN, 4, 1e99, 5] }, { k: 'shape', s: '__proto__', x1: 1, y1: 1, x2: 5, y2: 5 }, { k: 'text', t: '<img src=x onerror="window.HIT=1">', x: 5, y: 5, s: 1e9 }, { k: 'img', id: 'a"b', x: 1, y: 1, w: -5, h: 5 }, null, 7] }, null, 'x'];
    const b = { ...bdMake(), id: '"><img src=x onerror="window.HIT=1">', title: '<img src=x onerror="window.HIT=1">', thumb: 'data:image/svg+xml,<svg onload=alert(1)>' }; await bdWrite(b, evil); state.boards = [b, null, 5]; go('teaching'); teachSetTab('boards'); const id = state.boards[0].id; await bdOpen(id); const ok = !!BD && BD.pages.length >= 1; if (BD) { bdDraw(); await bdPdfBytes(BD.pages, {}); } return [ok, /^[\w-]+$/.test(id), state.boards.length, state.boards[0].thumb, window.HIT]; });
  expect(r).toEqual([true, true, 1, '', undefined]); await page.locator('[data-a=close]').click(); await page.waitForTimeout(200); expect(await page.evaluate(() => window.HIT)).toBeUndefined();
});

test('clock and timer: on every page, after a reload, stopwatch, end of time', async ({ app }) => {
  const { page } = app; const c = page.locator('#clockBtn'); await expect(c.locator('[data-ftc]')).toHaveText(/\d{1,2}:\d\d/); await expect(c.locator('[data-ftt]')).toBeHidden();
  await c.click(); await page.locator('#ftPanel').getByRole('button', { name: '10 min' }).click(); await expect(c.locator('[data-ftt]')).toHaveText(/09:5\d|10:00/); await page.keyboard.press('Escape'); await expect(page.locator('#ftPanel')).toHaveCount(0);
  await page.evaluate(() => go('stats')); await expect(c.locator('[data-ftt]')).toBeVisible(); await page.reload(); await page.waitForFunction(() => storageReady === true); await expect(c.locator('[data-ftt]')).toHaveText(/09:\d\d/);
  await c.click(); const P = page.locator('#ftPanel'); await P.getByRole('button', { name: 'Pause' }).click(); const t = await c.locator('[data-ftt]').textContent(); await page.waitForTimeout(1200); await expect(c.locator('[data-ftt]')).toHaveText(t); await P.getByRole('button', { name: 'Go on' }).click();
  await page.evaluate(() => { FTM.at = Date.now() - 9.99e5; FTM.acc = 0; FTM.total = 1e6; ftStore(); }); await expect(c.locator('[data-ftt]')).toHaveClass(/done/, { timeout: 4000 }); await expect(page.locator('body')).toContainText('Time is up'); await P.getByRole('button', { name: '1 min', exact: true }).last().click();
  await P.getByRole('button', { name: 'Stopwatch' }).click(); await expect(c.locator('[data-ftt]')).toBeHidden(); await P.getByRole('button', { name: 'Start' }).click(); await expect(c.locator('[data-ftt]')).toHaveText('00:01', { timeout: 3000 }); await P.getByRole('button', { name: 'Reset' }).click(); await expect(c.locator('[data-ftt]')).toBeHidden();
  expect(await page.evaluate(() => [ftText(3661000, true), ftText(59001), ftClean({ m: 'x', total: -5, acc: 'a', at: 1e99 }).total, ftClean(null).run])).toEqual(['1:01:01', '01:00', 0, false]);
});

test('phone, dark mode and accessibility', async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => ftDo('set', 60)); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); await page.locator('#clockBtn').click(); expect(await page.evaluate(() => { const r = document.getElementById('ftPanel').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })).toBe(true);
  expect(await axe(page, '#ftPanel')).toEqual([]); await page.keyboard.press('Escape'); await start(page); expect(await page.evaluate(() => { const r = BD.ov.querySelector('.bdbar').getBoundingClientRect(); return [BD.ov.scrollWidth <= innerWidth, r.bottom <= innerHeight + 1, BD.k > .2]; })).toEqual([true, true, true]); expect(await axe(page, '.bd')).toEqual([]);
  await page.locator('[data-a=close]').click(); await page.setViewportSize({ width: 1366, height: 768 }); await page.evaluate(() => document.getElementById('themeBtn').click()); await page.locator('#clockBtn').click(); await page.waitForTimeout(300); expect(await axe(page, '#ftPanel')).toEqual([]); expect(await axe(page, '.topbar')).toEqual([]);
});

// v1.85: a PDF opens in a tab of its own, to scroll or page by page; its pages are drawn when they are shown
const pdfFile = (page, name, n, w = 595, h = 842) => page.evaluate(async ([n, w, h, name]) => { const { PDFLib } = await pdftLoad(), d = await PDFLib.PDFDocument.create(); for (let i = 0; i < n; i++) d.addPage([w, h]).drawText(`${name} ${i + 1}`, { x: 40, y: h - 60, size: 24 }); return btoa(String.fromCharCode(...await d.save())); }, [n, w, h, name]).then(b => ({ name, mimeType: 'application/pdf', buffer: Buffer.from(b, 'base64') }));
const tabs = page => page.evaluate(() => bdTabsOf(BD.pages).map(t => `${t.n}:${t.c}`));

test('PDF files open in tabs: scrolling, page by page, closing, saving and exporting', async ({ app }) => {
  const { page } = app; await start(page); await drag(page, [100, 200], [600, 300]);
  const a = await pdfFile(page, 'cells.pdf', 30), b = await pdfFile(page, 'water.pdf', 12), pick = async (f, how, only) => { await page.locator('[data-f=pdf]').last().setInputFiles(f); await page.locator(`[name=bq_h][value=${how}]`).check(); if (only) await page.fill('#bq_p', only); await page.locator('.tmodal-back [data-ok]').click(); };
  await page.locator('[data-p=ins]').click(); await pick(a, 'scroll'); await expect(page.locator('[data-no]')).toHaveText('1 / 30'); expect(await tabs(page)).toEqual(['Board:1', 'cells:30']);
  // only the pages near the screen are drawn, and the PDF is kept once
  await expect.poll(() => page.evaluate(() => !!BD_IM[bdKeyOf(bdP())])).toBe(true); expect(await page.evaluate(() => [Object.keys(BD_IM).length < 5, bdFiles(BD.pages).length])).toEqual([true, 1]);
  const box = await page.locator('.bdtop').boundingBox(); await page.mouse.move(box.x + 300, box.y + 200); for (let i = 0; i < 8; i++) await page.mouse.wheel(0, 600); await expect.poll(() => page.evaluate(() => BD.i)).toBeGreaterThan(2);
  // writing goes to the page under the pen, also when two pages are on the screen
  await page.evaluate(() => { bdGo(5); BD.v.y = 700; BD.v.z = 1.5; bdDraw(); }); await drag(page, [700, 1000], [900, 1010]); expect(await page.evaluate(() => [BD.i, BD.pages[6].it.length, BD.pages[5].it.length, BD.pages[6].it[0].p[1] < 120])).toEqual([6, 1, 0, true]);
  await page.keyboard.press('Control+z'); expect(await page.evaluate(() => BD.pages[6].it.length)).toBe(0); await page.keyboard.press('Control+y');
  // the scroll bar goes to the end
  const r = await page.locator('.bdrail i').boundingBox(); await page.mouse.move(r.x + 8, r.y + 10); await page.mouse.down(); await page.mouse.move(r.x + 8, r.y + 2000, { steps: 4 }); await page.mouse.up(); await expect(page.locator('[data-no]')).toHaveText('30 / 30'); expect(await page.evaluate(() => { const v = { ...BD.v }; bdClampV(v); return v.y === BD.v.y; })).toBe(true);
  // a second PDF has its own tab; the first one stays where it was
  await page.locator('.bdplus input').setInputFiles(b); await page.locator('[name=bq_h][value=pages]').check(); await page.fill('#bq_p', '20'); await page.locator('.tmodal-back [data-ok]').click(); await expect(page.locator('#tModalErr')).toContainText('pages 1 to 12'); await page.fill('#bq_p', '1-3, 8'); await page.locator('.tmodal-back [data-ok]').click();
  await expect(page.locator('[data-no]')).toHaveText('1 / 4'); expect(await tabs(page)).toEqual(['Board:1', 'cells:30', 'water:4']); expect(await page.evaluate(() => BD.pages.slice(-4).map(p => p.pg))).toEqual([1, 2, 3, 8]);
  await page.keyboard.press('ArrowLeft'); await expect(page.locator('[data-no]')).toHaveText('1 / 4'); await page.keyboard.press('ArrowRight'); await expect(page.locator('[data-no]')).toHaveText('2 / 4');
  await page.locator('.bdtab', { hasText: 'cells' }).locator('button').first().click(); await expect(page.locator('[data-no]')).toHaveText('30 / 30'); expect(await page.evaluate(() => BD.v.z)).toBeCloseTo(1.5);
  await page.getByRole('button', { name: 'Page by page' }).click(); await expect(page.locator('.bdrail')).toBeHidden(); await page.getByRole('button', { name: 'Scroll' }).click(); await expect(page.locator('.bdrail')).toBeVisible();
  // closing a tab, and taking it back
  await page.getByRole('button', { name: 'Close water' }).click(); expect(await tabs(page)).toEqual(['Board:1', 'cells:30']); await page.locator('.bdbar [data-a=undo]').click(); expect(await tabs(page)).toEqual(['Board:1', 'cells:30', 'water:4']);
  // PDF of this tab: pages without writing are copied, so that they stay text
  await page.locator('.bdbar [data-a=pdf]').click(); await page.locator('[name=bp_p][value=tab]').check(); const [d] = await Promise.all([page.waitForEvent('download'), page.locator('.tmodal-back [data-ok]').click()]); expect(d.suggestedFilename()).toBe('cells.pdf'); const len = fs.statSync(await d.path()).size;
  const u = [...fs.readFileSync(await d.path())]; expect(await page.evaluate(async u => { const q = await pdftOpenJS(new Uint8Array(u)); const t = async n => (await (await q.getPage(n)).getTextContent()).items.map(i => i.str).join(''); return [q.numPages, await t(3), await t(6)]; }, u)).toEqual([30, 'cells.pdf 3', '']); expect(len).toBeLessThan(1500000);
  // closed and opened again
  await page.locator('[data-a=close]').click(); await expect(page.locator('.bd')).toHaveCount(0); await page.locator('.bdthumb').first().click(); await expect(page.locator('.bdtab')).toHaveCount(3); await page.locator('.bdtab', { hasText: 'cells' }).locator('button').first().click(); await expect.poll(() => page.evaluate(() => !!BD_IM[bdKeyOf(bdP())])).toBe(true); expect(await page.evaluate(() => BD.pages[6].it.length)).toBe(1); await axe(page, '.bd');
});

test('a PDF put between the pages of the board never splits another PDF; several files at once; cancel', async ({ app }) => {
  const { page } = app; await start(page); const a = await pdfFile(page, 'a.pdf', 3), b = await pdfFile(page, 'b.pdf', 2), open = async f => { await page.locator('[data-p=ins]').click(); await page.locator('.bdpop [data-f=pdf]').setInputFiles(f); };
  await open(a); await page.locator('[name=bq_h][value=board]').check(); await page.locator('.tmodal-back [data-ok]').click(); await expect(page.locator('[data-no]')).toHaveText('2 / 4');
  await open(b); await expect(page.locator('[name=bq_h][value=board]')).toBeChecked(); await page.locator('.tmodal-back [data-ok]').click(); await expect(page.locator('[data-no]')).toHaveText('5 / 6'); expect(await page.evaluate(() => { const L = BD.pages.map(p => p.im || '-'); return [L[1] === L[3], L[4] === L[5], L[3] !== L[4]]; })).toEqual([true, true, true]);
  await open([a, b]); await expect(page.locator('#bq_p')).toHaveCount(0); await page.locator('[name=bq_h][value=scroll]').check(); await page.locator('.tmodal-back [data-ok]').click(); await expect.poll(() => tabs(page)).toEqual(['Board:6', 'a:3', 'b:2']); await expect(page.locator('[data-no]')).toHaveText('1 / 3');
  await open(a); await page.locator('.tmodal-back [data-x]').first().click(); await page.waitForTimeout(200); expect(await tabs(page)).toEqual(['Board:6', 'a:3', 'b:2']);
  // from the list of boards: the PDF alone, and an empty board beside it when it is wanted
  await page.locator('[data-a=close]').click(); await page.locator('.tfilebtn input[multiple]').setInputFiles(b); await page.locator('.tmodal-back [data-ok]').click(); await expect(page.locator('.bdtab')).toHaveCount(2); expect(await tabs(page)).toEqual(['b:2']); await page.getByRole('button', { name: '＋ Board' }).click(); expect(await tabs(page)).toEqual(['Board:1', 'b:2']); await expect(page.locator('[data-no]')).toHaveText('1 / 1');
});

// ---------- v1.96.1 ----------
test('undo takes back the writing, never the PDF that was opened; closing its tab does, and can be undone', async ({ app }) => {
  const { page } = app; await start(page); await drag(page, [100, 200], [600, 300]); await drag(page, [100, 400], [600, 500]);
  const f = await pdfFile(page, 'cells.pdf', 3), g = await pdfFile(page, 'fig.pdf', 1), open = (x, how) => page.evaluate(async ([b, n, how]) => { await bdAddPages([new File([Uint8Array.from(atob(b), c => c.charCodeAt(0))], n, { type: 'application/pdf' })], false, how); }, [x.buffer.toString('base64'), x.name, how]);
  await open(f, 'scroll'); expect(await tabs(page)).toEqual(['Board:1', 'cells:3']); await drag(page, [700, 200], [900, 260]); await drag(page, [700, 300], [900, 360]);
  const n = () => page.evaluate(() => BD.pages.reduce((a, p) => a + p.it.length, 0)); for (const k of [3, 2]) { await page.keyboard.press('Control+z'); expect(await n()).toBe(k); expect(await tabs(page)).toEqual(['Board:1', 'cells:3']); }
  // the next step is on the board: it says so and stays in the PDF
  await page.keyboard.press('Control+z'); expect(await n()).toBe(2); await expect(page.locator('.fctoast').last()).toContainText('The next step is on “Board”'); expect(await page.evaluate(() => bdP().t.n)).toBe('cells');
  await page.locator('.fctoast button', { hasText: 'Undo it there' }).last().click(); expect(await n()).toBe(1); await page.keyboard.press('Control+z'); expect(await n()).toBe(0); await page.keyboard.press('Control+z'); expect(await tabs(page)).toEqual(['Board:1', 'cells:3']);
  await page.keyboard.press('Control+y'); expect([await n(), await tabs(page)]).toEqual([1, ['Board:1', 'cells:3']]);
  // pages put on the board stay too, at their place; writing on one of them does not appear in an earlier step
  await open(g, 'board'); expect(await tabs(page)).toEqual(['Board:2', 'cells:3']); await drag(page, [700, 200], [900, 260]); await page.keyboard.press('Control+z'); await page.keyboard.press('Control+z'); expect([await n(), await tabs(page)]).toEqual([0, ['Board:2', 'cells:3']]); expect(await page.evaluate(() => [!!BD.pages[0].im, !!BD.pages[1].im])).toEqual([false, true]);
  // closing is a step of its own
  await page.getByRole('button', { name: 'Close cells' }).click(); expect(await tabs(page)).toEqual(['Board:2']); await page.keyboard.press('Control+z'); expect(await tabs(page)).toEqual(['Board:2', 'cells:3']); await page.keyboard.press('Control+y'); expect(await tabs(page)).toEqual(['Board:2']);
});

test('a PDF opened as the first thing stays when everything is undone', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('teaching'); teachSetTab('boards'); }); const f = await pdfFile(page, 'leaf.pdf', 2);
  await page.locator('.tfilebtn input[multiple]').setInputFiles(f); await page.locator('.tmodal-back [data-ok]').click(); await expect(page.locator('[data-no]')).toHaveText('1 / 2'); await page.waitForTimeout(200);
  await drag(page, [700, 200], [900, 260]); for (let i = 0; i < 4; i++) await page.keyboard.press('Control+z'); expect(await tabs(page)).toEqual(['leaf:2']); expect(await items(page)).toEqual([]); await expect(page.locator('[data-a=undo]')).toBeDisabled(); await page.keyboard.press('Control+y'); expect(await items(page)).toEqual(['pen']);
});

test('text on a PDF: move, width and size while writing and after; long lines are broken; saved', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('teaching'); teachSetTab('boards'); }); const f = await pdfFile(page, 'leaf.pdf', 2);
  await page.locator('.tfilebtn input[multiple]').setInputFiles(f); await page.locator('.tmodal-back [data-ok]').click(); await expect(page.locator('[data-no]')).toHaveText('1 / 2'); await page.waitForTimeout(300);
  const it = () => page.evaluate(() => ({ ...bdP().it[0] })), pull = async (sel, dx, dy) => { const b = await page.locator(sel).boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx, y + dy, { steps: 5 }); await page.mouse.up(); };
  await page.keyboard.press('t'); await page.mouse.click(...await at(page, 900, 200)); await page.keyboard.type('Stomata open in the light and close when the leaf is short of water, H~2~O');
  // the text ends at the edge of the paper
  const box = await page.evaluate(() => [BD.txt.b, BD.txt.x + BD.txt.b]); expect(box[0]).toBeGreaterThan(100); expect(box[1]).toBeLessThan(800 + 595 * 900 / 842 / 2);
  const a = await page.evaluate(() => [BD.txt.x, BD.txt.y, BD.txt.b, BD.txt.s]); await pull('.bdth[data-h=move]', -120, 60); const b = await page.evaluate(() => [BD.txt.x, BD.txt.y]); expect([b[0] < a[0] - 30, b[1] > a[1] + 15]).toEqual([true, true]);
  // a text longer than the screen: the page moves along, the PDF stays in sight
  const paper = () => page.evaluate(() => { const r = BD.cv[0].getBoundingClientRect(), o = BD.st.getBoundingClientRect(); return [BD.st.scrollTop, r.top <= o.top + 1, r.bottom >= o.bottom - 1]; });
  await page.locator('.bdtext').press('Control+End'); await page.keyboard.type('\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\nend'); await page.waitForTimeout(100); expect(await paper()).toEqual([0, true, true]); for (let i = 0; i < 19; i++) await page.keyboard.press('Backspace'); await page.keyboard.press('Control+Home'); await page.waitForTimeout(100); expect(await paper()).toEqual([0, true, true]);
  await pull('.bdth[data-h=wide]', 60, 0); expect(await page.evaluate(() => BD.txt.b)).toBeGreaterThan(a[2] + 15); await page.screenshot({ path: '/tmp/bt.png' }); await page.getByRole('button', { name: 'Smaller letters' }).click(); expect(await page.evaluate(() => BD.txt.s)).toBeLessThan(a[3]); await expect(page.locator('.bdtext')).toBeFocused();
  expect(await axe(page, '.bdst')).toEqual([]); await page.keyboard.press('Escape'); const t = await it(); expect([t.k, t.b > 100, t.h > t.s * 2.5]).toEqual(['text', true, true]);
  // selected: the right edge changes the width and so the height; the corner changes the size; undo goes back
  await page.keyboard.press('v'); await page.mouse.click(...await at(page, t.x + 20, t.y + 20)); await expect(page.getByRole('button', { name: 'Edit text' })).toBeVisible(); await drag(page, [t.x + t.w + 8, t.y + t.h / 2], [t.x + t.w / 2, t.y + t.h / 2]); const u = await it(); expect([u.b < t.b * .7, u.h > t.h, u.s === t.s]).toEqual([true, true, true]);
  await drag(page, [u.x + u.w + 8, u.y + u.h + 8], [u.x + u.w * 1.3, u.y + u.h * 1.3]); const v = await it(); expect([v.s > u.s * 1.1, v.b > u.b * 1.1]).toEqual([true, true]); await drag(page, [v.x + 30, v.y + 30], [v.x - 70, v.y + 30]); expect((await it()).x).toBeLessThan(v.x - 80);
  await page.keyboard.press('Control+z'); expect((await it()).x).toBe(v.x); await page.getByRole('button', { name: 'Edit text' }).isHidden();
  await page.locator('[data-a=close]').click(); await page.waitForTimeout(300); await page.evaluate(() => bdOpen(state.boards[0].id)); await expect(page.locator('.bd')).toBeVisible(); expect((await it()).b).toBe(v.b);
  expect(await page.evaluate(() => { const wd = q => q.t.length * 10, L = (t, b) => bdWrap(t, b, wd).map(l => l.map(q => q.t).join('')); return [L([{ t: 'one two three' }], 70), L([{ t: 'abcdefgh' }], 30), L([{ t: 'a H' }, { t: '2', m: '~' }, { t: 'O b' }], 40), L([{ t: '' }], 30), L([], 30)]; })).toEqual([['one two ', 'three'], ['abc', 'def', 'gh'], ['a ', 'H2O ', 'b'], [''], ['']]);
});

test('auto-hide: the tools go when you write and come back at the edge, with the button and with H', async ({ app }) => {
  const { page } = app; await start(page); const tools = page.locator('.bdbar'), away = () => page.evaluate(() => BD.ov.classList.contains('away')), size = () => page.evaluate(() => BD.st.clientHeight);
  await page.getByRole('button', { name: 'Auto-hide the tools' }).click(); await expect.poll(size).toBe(await page.evaluate(() => BD.ov.clientHeight)); const h = await size(); expect(await away()).toBe(false);
  await drag(page, [200, 200], [500, 300]); expect([await away(), await items(page), await size()]).toEqual([true, ['pen'], h]); await expect(tools).toBeHidden(); await expect(page.locator('.bdzoom')).toBeHidden();
  const e = await page.evaluate(() => [innerWidth / 2, innerHeight - 2]); await page.mouse.move(...e); await expect(tools).toBeVisible(); expect(await size()).toBe(h); await page.waitForTimeout(4600); expect(await away()).toBe(false);   // the pointer is on the tools
  await page.mouse.move(e[0], 200); await expect.poll(away, { timeout: 6000 }).toBe(true); await page.getByRole('button', { name: 'Show the tools' }).click(); await expect(tools).toBeVisible(); await page.keyboard.press('h'); await expect(tools).toBeHidden(); await page.keyboard.press('h'); await expect(tools).toBeVisible(); expect(await axe(page, '.bd')).toEqual([]);
  // an open menu keeps them; the choice is remembered; a second click switches it off
  await page.locator('[data-p=board]').click(); await page.mouse.move(e[0], 200); await page.waitForTimeout(4500); expect(await away()).toBe(false); await page.keyboard.press('Escape');
  await page.locator('[data-a=close]').click(); await start(page); await expect(page.locator('.bd')).toHaveClass(/auto/); await page.getByRole('button', { name: 'Auto-hide the tools' }).click(); await expect.poll(size).toBeLessThan(h); await drag(page, [200, 200], [500, 300]); await expect(tools).toBeVisible();
});
