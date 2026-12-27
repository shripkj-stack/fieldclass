// v1.84: tools while presenting slides: pointer with trail and spotlight, zoom, neat lines, eraser, keys, projector window.
import { test, expect } from './_app.mjs';
const open = async (page, pv) => { await page.evaluate(() => { t152Norm(); state.decks.push({ id: 'd1', title: 'Leaf', theme: 'forest', topicIds: [], slides: [1, 2, 3].map(i => ({ id: 's' + i, layout: 'bullets', title: 'Slide ' + i, text: 'One\nTwo', notes: '' })) }); go('teaching'); teachSetTab('decks'); }); if (!pv) { await page.evaluate(() => t154Present('d1', 0)); await page.waitForTimeout(300); return null; } const [w] = await Promise.all([page.waitForEvent('popup'), page.evaluate(() => t154Present('d1', 0, 1))]); await page.waitForTimeout(400); return w; };
const at = (p, x, y) => p.evaluate(([x, y]) => { const r = document.querySelector('[data-main]').getBoundingClientRect(); return [r.left + x / 1600 * r.width, r.top + y / 900 * r.height]; }, [x, y]);
const drag = async (p, L, hold = 0) => { await p.mouse.move(...await at(p, ...L[0])); await p.mouse.down(); for (const q of L.slice(1)) await p.mouse.move(...await at(p, ...q), { steps: 4 }); if (hold) await p.waitForTimeout(hold); await p.mouse.up(); };
const S = (p, f) => p.evaluate(f);

test('pointer: trail goes away, a drag does not turn the slide, a click does; spotlight', async ({ app }) => {
  const { page } = app; await open(page); await page.keyboard.press('l'); await drag(page, [[300, 300], [900, 350]]); expect(await S(page, () => [T154S.i, T154S.tr.length > 3, document.querySelectorAll('.t154ptr path').length >= 3])).toEqual([0, true, true]); await expect.poll(() => S(page, () => T154S.tr.length), { timeout: 5000 }).toBe(0);
  await page.locator('.t154hud').hover(); await page.locator('.t154hud [data-t=pointer]').click(); await page.locator('.t154hud [data-t=pointer]').click(); await page.locator('[data-pp="ptr:spot"]').click(); expect(await S(page, () => bdPrefs().ptr)).toBe('spot'); await page.mouse.move(...await at(page, 500, 300)); await expect(page.locator('[data-main] .t154ptr path')).toHaveCount(1); await expect(page.locator('.t154menu')).toHaveCount(1);
  await page.mouse.click(...await at(page, 1000, 400)); await page.waitForTimeout(350); await expect(page.locator('.t154menu')).toHaveCount(0); expect(await S(page, () => T154S.i)).toBe(1);
});

test('zoom: part of the slide, keys, moving, whole again on the next slide; Escape goes back step by step', async ({ app }) => {
  const { page } = app; await open(page); const v = () => S(page, () => T154S.v); await page.keyboard.press('a'); await drag(page, [[400, 200], [800, 425]]); const a = await v(); expect([Math.round(a.z), Math.round(a.x / 20), Math.round(a.y / 20)]).toEqual([4, 20, 10]); expect(await S(page, () => [T154S.tool, T154S.i, /scale/.test(document.querySelector('[data-main] .dkslide').style.transform)])).toEqual([null, 0, true]);
  await drag(page, [[800, 400], [600, 400]]); expect((await v()).x).toBeGreaterThan(a.x + 30); expect(await S(page, () => T154S.i)).toBe(0); await page.keyboard.press('-'); expect((await v()).z).toBeLessThan(3); await page.keyboard.press('0'); expect((await v()).z).toBe(1); await page.keyboard.press('+'); await page.keyboard.press('ArrowRight'); expect([(await v()).z, await S(page, () => T154S.i)]).toEqual([1, 1]);
  await page.keyboard.press('1'); await page.keyboard.press('Enter'); expect(await S(page, () => T154S.i)).toBe(0); await page.keyboard.press('+'); await page.keyboard.press('p'); await page.keyboard.press('Escape'); expect((await v()).z).toBe(1.5); await page.keyboard.press('Escape'); expect((await v()).z).toBe(1); await page.keyboard.press('Escape'); expect(await S(page, () => T154S)).toBe(null);
});

test('pen on an enlarged slide, neat line, eraser, undo; hiding the tools; list of keys', async ({ app }) => {
  const { page } = app; await open(page); await page.keyboard.press('+'); await page.keyboard.press('p'); const L = Array.from({ length: 20 }, (_, i) => [200 + i * 40, 500 + (i % 2) * 5]); await drag(page, L, 800); await drag(page, [[300, 200], [400, 300], [500, 200], [600, 300]]); const ink = () => S(page, () => (T154S.ink.s1 || []).map(l => l.p.length)); const k = await ink(); expect(k[0]).toBe(2); expect(k[1]).toBeGreaterThan(5);
  expect(await S(page, () => Math.round(T154S.ink.s1[0].p[0][0] - T154S.v.x - 200 / 1.5))).toBe(0); await page.keyboard.press('e'); await drag(page, [[600, 420], [600, 580]]); expect((await ink()).length).toBe(1); await page.keyboard.press('Control+z'); expect((await ink()).length).toBe(0);
  await page.keyboard.press('h'); await expect(page.locator('.t154show')).toHaveClass(/nohud/); await page.getByRole('button', { name: 'Show the tools' }).click(); await expect(page.locator('.t154show')).not.toHaveClass(/nohud/); await page.keyboard.press('?'); await expect(page.locator('.t154keys')).toContainText('Enlarge a part'); await page.keyboard.press('ArrowRight'); expect(await S(page, () => T154S.i)).toBe(0); await page.keyboard.press('Escape'); await expect(page.locator('.t154keys')).toHaveCount(0); expect(await S(page, () => !!T154S)).toBe(true);
});

test('the projector window shows the same pointer and the same part; a finger tap and two fingers', async ({ app }) => {
  const { page } = app; const w = await open(page, true); await page.keyboard.press('+'); await page.keyboard.press('l'); await page.mouse.move(...await at(page, 500, 300)); await page.mouse.move(...await at(page, 560, 300)); expect(await w.evaluate(() => [/scale\(1\.5\)/.test(document.querySelector('.dkslide').style.transform), document.querySelectorAll('.t154ptr circle').length])).toEqual([true, 2]); await page.keyboard.press('Escape'); await page.keyboard.press('0');
  const t = (type, id, x, y) => page.evaluate(([type, id, x, y]) => { const el = document.querySelector('[data-main]'), r = el.getBoundingClientRect(); el.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', button: type === 'pointermove' ? -1 : 0, clientX: r.left + x * r.width / 1600, clientY: r.top + y * r.height / 900, bubbles: true, cancelable: true })); }, [type, id, x, y]);
  await t('pointerdown', 5, 600, 400); await t('pointerdown', 6, 800, 400); await t('pointermove', 6, 1000, 400); await t('pointerup', 6, 1000, 400); await t('pointerup', 5, 600, 400); expect(await S(page, () => [Math.round(T154S.v.z * 10) / 10, T154S.i])).toEqual([2, 0]);
});

test('a press on a picture does not drag the picture: trail and enlarging go on', async ({ app }) => {
  const { page } = app; await open(page); const pic = () => S(page, () => { const m = document.querySelector('[data-main] .dkslide'), i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="teal"/></svg>'); i.style.cssText = 'position:absolute;left:40%;top:30%;width:50%;height:50%'; m.append(i); return i.decode(); });
  await page.keyboard.press('l'); await pic(); await drag(page, [[800, 400], [900, 450], [1000, 500], [1200, 520]]); expect(await S(page, () => T154S.tr.at(-1).x)).toBeGreaterThan(1150);
  await page.keyboard.press('a'); await pic(); await drag(page, [[800, 400], [1000, 480], [1200, 625]]); expect(await S(page, () => Math.round(T154S.v.z))).toBe(4);
});

test('the video button on the blackboard and presentation pages opens video 12', async ({ app }) => {
  const { page } = app; const n = t => S(page, `(()=>{go('teaching');teachSetTab('${t}');return fcVidFor().n})()`); expect([await n('boards'), await n('decks'), await n('questions')]).toEqual([12, 12, 9]);
  await page.evaluate(() => teachSetTab('boards')); await expect(page.locator('#vidBtn')).toHaveAttribute('title', /Video tutorial 12/);
  // v1.91: Home opens the list of all videos, a tool its own video
  expect(await page.evaluate(() => { const u = [], o = window.open; window.open = x => { u.push(x); }; go('home'); fcVidOpen(); go('models'); fcVidOpen(); window.open = o; return u; })).toEqual(['https://www.youtube.com/playlist?list=PLO2b0mnKBkYE', 'https://youtu.be/0Ca5d099gpc']);
});
