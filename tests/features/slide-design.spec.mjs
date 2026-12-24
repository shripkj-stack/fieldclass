// v1.80: themes, own colours, college name and logo, new layouts, questions with a hidden answer, linked diagrams and charts, handouts, alignment lines, shapes.
import { test, expect } from './_app.mjs';
const open = (p, slides, more = {}) => p.evaluate(([S, m]) => { go('teaching'); teachSetTab('decks'); t152Norm(); t153Norm(); state.decks.push({ id: 'd1', title: 'Plants', courseId: '', topicIds: [], theme: 'classic', created: '', updated: '', slides: S.map(s => t154NewSlide(...s)), ...m }); t154Open('d1'); }, [slides, more]);
const deck = (p, f) => p.evaluate(`(${f})(t154Deck('d1'))`);
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAACgAAAAeCAIAAADRv8uKAAAALElEQVR4nO3NMQ0AAAgDsMlBBP6DLGTA0aR/M10nIhaLxWKxWCwWi8Xiv/ECXGd+jLiIbqkAAAAASUVORK5CYII=', 'base64');

test('every theme and every own colour gives text that can be read', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(() => { const bad = [], own = []; Object.keys(DK_THEMES).forEach(k => { const T = dkT({ theme: k }); [['fg', 'bg', 4.5], ['title', 'bg', 4.5], ['muted', 'bg', 4.5], ['fg', 'soft', 4.5], ['title', 'soft', 4.5], ['muted', 'soft', 4.5], ['on', 'accent', 3], ['on2', 'accent2', 3]].forEach(([a, b, m]) => { const c = dkContrast(T[a], T[b]); if (c < m) bad.push([k, a, b, +c.toFixed(2)]); }); });
    const H = ['00', '40', '80', 'C0', 'FF'], C = H.flatMap(a => H.flatMap(b => H.map(c => a + b + c))); C.forEach((bg, i) => { const T = dkT({ theme: 'own', own: { bg, accent: C[(i * 37 + 11) % C.length], accent2: C[(i * 53 + 5) % C.length], style: 'band' } }); [['fg', 'bg'], ['title', 'bg'], ['muted', 'bg'], ['fg', 'soft'], ['title', 'soft'], ['muted', 'soft']].forEach(([a, b]) => { if (dkContrast(T[a], T[b]) < 4.5) own.push([bg, a, +dkContrast(T[a], T[b]).toFixed(2)]); }); if (dkContrast(T.on, T.accent) < 3) own.push(['on', T.accent]); }); return { n: Object.keys(DK_THEMES).length, bad, own: own.slice(0, 8) }; });
  expect(r.n).toBe(13); expect(r.bad).toEqual([]); expect(r.own).toEqual([]);
});

test('design dialog: theme, own colours, font, college name and logo; undo', async ({ app }) => {
  const { page } = app; await open(page, [['title', 'Plants', 'One'], ['bullets', 'Leaves', 'A\nB']]);
  await page.getByRole('button', { name: 'Design' }).click(); const m = page.locator('.t152mbody');
  await m.locator('.t154th', { hasText: 'Your own colours' }).click();
  await m.locator('[data-own=accent]').evaluate(e => { e.value = '#7a1f5c'; e.dispatchEvent(new Event('change', { bubbles: true })); });
  await m.locator('[data-own=style]').selectOption('band'); await m.locator('#ds_f').selectOption('Georgia'); await m.locator('#ds_b').selectOption('1');
  await m.locator('#ds_logo input').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: PNG }); await expect(m.locator('#ds_logo img')).toBeVisible(); await m.locator('#ds_n').fill('Green Valley College');
  await page.locator('[data-ok]').click(); await expect(m).toHaveCount(0);
  expect(await deck(page, d => [d.theme, d.own.accent, d.own.style, d.font, d.brand])).toEqual(['own', '7A1F5C', 'band', 'Georgia', 1]);
  await page.locator('.t154li').nth(1).click(); const s = page.locator('#t154big .dkslide'); await expect(s).toContainText('Green Valley College'); await expect(s.locator('img')).toHaveCount(1); expect(await s.evaluate(e => getComputedStyle(e).fontFamily)).toContain('Georgia');
  expect(await page.evaluate(() => [t152FileRefs().has(state.profile.logo.fileId), pf().institution])).toEqual([true, 'Green Valley College']);
  await page.locator('#t154un').click(); expect(await deck(page, d => [d.theme, d.font || '', d.brand || 0])).toEqual(['classic', '', 0]);
});

test('new layouts are drawn, exported to PowerPoint and read again', async ({ app }) => {
  const { page } = app; await open(page, [['bullets', 'Start', 'x']]);
  for (const l of ['quiz', 'number', 'quote', 'timeline', 'equation', 'refs', 'photos']) { await page.locator('#t154newl').selectOption(l); await page.locator('.t154add button').first().click(); }
  const up = page.locator('.t154phs ~ .toolbar input[type=file]'); await up.setInputFiles([1, 2, 3].map(i => ({ name: `p${i}.png`, mimeType: 'image/png', buffer: PNG }))); await expect(page.locator('.t154ph')).toHaveCount(3);
  await page.getByLabel('Caption of picture 2').fill('Root tip'); await expect(page.locator('#t154big')).toContainText('Root tip');
  await page.getByRole('button', { name: 'Move picture 2 earlier' }).click(); expect(await deck(page, d => d.slides[7].images.map(i => i.cap))).toEqual(['Root tip', '', '']);
  const r = await page.evaluate(async () => { const _d = window.download; let b; window.download = x => { b = x; }; await dkPptx(state.decks[0]); window.download = _d; const R = await t154ReadPptx(await b.arrayBuffer()); return { n: R.slides.length, t: R.slides.map(s => s.els.filter(e => e.k === 'text').map(e => dkElText(e)).join(' ')), notes: R.slides[1].notes, pics: R.slides[8].els.filter(e => e.k === 'img').length }; });
  expect(r.n).toBe(9); expect(r.t[1]).toContain('**B** Carbon dioxide'); expect(r.t[1]).not.toContain('stomata'); expect(r.t[2]).toContain('**✓** **Carbon dioxide**'); expect(r.t[2]).toContain('stomata'); expect(r.notes).toContain('Answer: B. Carbon dioxide'); expect(r.pics).toBe(3);
  expect(r.t[4]).toContain('Name, year'); expect(r.t[6]).toContain('K~m~');
  await page.locator('.t154li').nth(5).click(); await page.locator('#sf_t').focus(); await page.locator('#sf_t').evaluate(t => { t.value = 'x'; t.setSelectionRange(1, 1); }); await page.getByRole('button', { name: 'Δ', exact: true }).click(); await page.getByTitle('Subscript').click(); await page.keyboard.type('2'); expect(await page.locator('#sf_t').inputValue()).toBe('xΔ~2~');
});

test('a question from the bank hides its answer until the next click', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { state.questions.push({ id: 1, subject: 'Botany', topic: 'Enzymes', type: 'MCQ', question: 'Which vitamin is a coenzyme of\ndecarboxylation?', options: ['Vitamin C', 'Thiamine', 'Biotin', 'Vitamin K'], correct: 'B', marks: 1 }, { id: 2, subject: 'Botany', topic: 'Enzymes', type: 'Short answer', question: 'Define Km.', answer: 'Substrate concentration at half of the highest rate.', marks: 2 }); });
  await open(page, [['bullets', 'Start', 'x'], ['quiz', 'Question', '']]); await page.locator('.t154li').nth(1).click(); await page.getByRole('button', { name: 'From the question bank' }).click();
  await page.locator('#sq_q').fill('zzz'); await expect(page.locator('#sq_l label:visible')).toHaveCount(0); await page.locator('#sq_q').fill(''); for (const c of await page.locator('#sq_l input').all()) await c.check(); await page.locator('[data-ok]').click(); await expect(page.locator('.t154li')).toHaveCount(3);
  expect(await deck(page, d => d.slides[1].text)).toBe('Which vitamin is a coenzyme of decarboxylation?\n\nVitamin C\n*Thiamine\nBiotin\nVitamin K');
  await page.evaluate(() => t154Present('d1', 1)); const st = page.locator('[data-main]'), vis = t => st.locator('.dkf', { hasText: t }).last().evaluate(e => getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > 0);
  await page.waitForTimeout(300); expect(await vis('✓')).toBe(false); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(400); expect(await vis('✓')).toBe(true);
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(300); expect(await vis('half of the highest')).toBe(false); await page.keyboard.press('Escape');
  const h = await page.evaluate(async () => [false, true].map(ans => t154HandoutHTML(t154Deck('d1'), { per: 2, lines: true, ans }, {}))); expect(h[0]).not.toContain('half of the highest'); expect(h[1]).toContain('half of the highest'); expect(h[0].match(/class="pg /g).length).toBe(2);
});

test('a diagram and a chart on a slide know where they came from', async ({ app }) => {
  const { page } = app; await open(page, [['image', 'Cycle', '']]);
  await page.evaluate(() => { grNorm(); const e = { id: 'e1', t: 'rect', x: 100, y: 100, w: 400, h: 200, fill: '#1d4ed8', text: 'Leaf', fs: 40 }; state.graphics.push({ id: 'g1', title: 'Leaf', size: 'slide', bg: '#FFFFFF', els: [e], topicIds: [], courseId: '' }); t155PickForSlide(); });
  await page.locator('[data-ok]').click(); await expect(page.locator('.t154link')).toContainText('This is the current drawing'); const f = await deck(page, d => d.slides[0].image.fileId);
  await page.evaluate(() => { state.graphics[0].els[0].fill = '#b91c1c'; t154EditorRender(); }); await expect(page.locator('.t154link')).toContainText('was changed'); await page.getByRole('button', { name: 'Take the current drawing' }).click(); await expect(page.locator('.t154link')).toContainText('This is the current drawing'); expect(await deck(page, d => d.slides[0].image.fileId)).not.toBe(f);
  // a chart of an analysis
  await page.evaluate(() => { T154E = null; const s = document.createElement('div'); s.id = 'zz'; s.innerHTML = `<svg viewBox="0 0 400 200" width="400" height="200" aria-label="Growth"><rect x="10" y="50" width="80" height="140" fill="var(--primary)"/></svg>${rxBarHTML('zz')}`; document.getElementById('content').prepend(s); RX_LAST.zz = { _rec: { id: 'a1', kind: 'zz', specHash: 'h' } }; (state.analyses ||= []).push({ id: 'a1', kind: 'zz', specHash: 'h', title: 'One-way ANOVA', at: new Date().toISOString(), results: [['F', 4.2], ['P', 0.013]], methods: [] }); });
  await page.locator('#zz').getByRole('button', { name: 'Chart to slide' }).click(); await page.locator('[data-ok]').click(); await expect(page.locator('.t152mbody')).toHaveCount(0);
  expect(await deck(page, d => { const s = d.slides[1]; return [s.layout, s.title, s.text, s.link.an, !!s.image.fileId]; })).toEqual(['image', 'One-way ANOVA', 'F = 4.2\nP = 0.013', 'a1', true]);
  await page.evaluate(() => { document.getElementById('zz').remove(); state.analyses.find(a => a.id === 'a1').results[0][1] = 9.9; t154Open('d1'); }); await page.locator('.t154li').nth(1).click(); await expect(page.locator('.t154link.warn')).toContainText('One-way ANOVA');
});

test('things line up with each other; shapes; hidden parts of a free slide', async ({ app }) => {
  const { page } = app; await open(page, [['free', 'Mine', '']]);
  await page.evaluate(() => { const s = t154Deck('d1').slides[0]; s.bg = 'FFFFFF'; s.els = [{ k: 'path', x: 200, y: 150, w: 300, h: 200, prst: 'rect', p: dkGeom('rect', 300, 200), fill: '3568D4' }, { k: 'path', x: 900, y: 500, w: 200, h: 100, prst: 'rect', p: dkGeom('rect', 200, 100), fill: 'B45309' }]; t154EditorRender(); });
  const big = page.locator('#t154big'); await big.scrollIntoViewIfNeeded(); const b = await big.boundingBox(), k = b.width / 1600, el = page.locator('.t154hits [data-e="1"]'), q = await el.boundingBox(), at = (x, y) => [q.x + q.width / 2 + x * k, q.y + q.height / 2 + y * k];
  await page.mouse.move(...at(0, 0)); await page.mouse.down(); await page.mouse.move(...at(-300, -100), { steps: 4 }); await page.mouse.move(...at(-694, -146), { steps: 4 }); await expect(page.locator('.t154gl')).toHaveCount(2); await page.mouse.up(); await expect(page.locator('.t154gl')).toHaveCount(0);
  expect(await deck(page, d => [d.slides[0].els[1].x, d.slides[0].els[1].y])).toEqual([200, 350]);
  await page.locator('#t154el').getByLabel('Add a shape').selectOption('heart'); await page.getByLabel(/Hidden until the last click/).check();
  expect(await deck(page, d => { const e = d.slides[0].els[2]; return [e.prst, e.ans, dkExpand(d).length]; })).toEqual(['heart', 1, 2]);
  await page.locator('#t154el').getByLabel('Turn').fill('45'); await page.keyboard.press('Tab'); expect(await deck(page, d => d.slides[0].els[2].rot)).toBe(45);
  // shapes that PowerPoint knows have their own outline, all inside sensible limits
  const g = await page.evaluate(() => ['teardrop', 'sun', 'moon', 'heart', 'lightningBolt', 'frame', 'pie', 'chord', 'arc', 'blockArc', 'wave', 'flowChartDocument', 'notchedRightArrow', 'snip1Rect', 'snip2SameRect', 'snip2DiagRect', 'snipRoundRect', 'round1Rect', 'round2SameRect', 'round2DiagRect'].map(n => { const p = dkGeom(n, 200, 100, {}); return [n, dkGeomRough(n), p.length, p.flatMap(c => c.slice(1)).every(v => Number.isFinite(v) && v > -120 && v < 320)]; }).filter(x => x[1] || x[2] < 4 || !x[3])); expect(g).toEqual([]);
});

test('from a layout to a free slide everything stays, the answer stays hidden', async ({ app }) => {
  const { page } = app; await open(page, [['quiz', 'Question', 'Why?\n\nA\n*B\n\nAnswer: because']], { theme: 'chalk' });
  await page.getByRole('button', { name: 'Move things on this slide' }).click();
  expect(await deck(page, d => { const s = d.slides[0]; return [s.layout, s.bg, s.notes, s.els.filter(e => e.ans).length > 2, dkExpand(d).length]; })).toEqual(['free', '24312C', 'Answer: B. B — because', true, 2]);
});

test('texts, colours and names from a file cannot run code in the new layouts', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { window.hit = 0; const x = `"><img src=x onerror="hit++">';}</style>`; go('teaching'); teachSetTab('decks'); t152Norm(); t153Norm(); state.profile = { ...state.profile, institution: x, logo: { fileId: x, w: 3, h: 4 } };
    state.decks.push({ id: 'evil', title: x, theme: 'own', own: { bg: x, accent: x, accent2: x, style: x }, font: x, brand: 2, topicIds: [], slides: ['quiz', 'photos', 'number', 'quote', 'timeline', 'equation', 'refs', 'free', 'bullets'].map((l, i) => ({ id: 'e' + i, layout: l, title: x, text: `${x} | ${x}\n\n*${x}\n\nAnswer: ${x}`, notes: x, image: { fileId: x, w: x, h: x, name: x, gr: { id: x, key: x } }, images: [{ fileId: x, w: x, h: x, cap: x }], els: [], link: { title: x, results: [], an: x } })) }); T154E = { id: 'evil', sel: 0 }; });
  for (let i = 0; i < 9; i++) await page.evaluate(k => { T154E.sel = k; t154EditorRender(); }, i);
  await page.evaluate(async () => { const f = document.createElement('iframe'); f.srcdoc = t154HandoutHTML(t154Deck('evil'), { per: 3, lines: 1, ans: 1, ink: 1 }, {}); document.body.append(f); t154Design(); t154Handout('evil'); }); await page.waitForTimeout(500);
  expect(await page.evaluate(() => [window.hit, document.querySelectorAll('img[src="x"]').length, [...document.querySelectorAll('iframe')].reduce((a, f) => a + (f.contentDocument ? f.contentDocument.querySelectorAll('img[src="x"]').length : 0), 0)])).toEqual([0, 0, 0]);
});
