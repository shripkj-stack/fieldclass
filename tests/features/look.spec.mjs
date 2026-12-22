// v1.69: the Statistics Lab pages with the new result layout, Home, the icon font and the text sizes.
import { test, expect, PAGES } from './_app.mjs';

const RUN = { two: ['runTtest', 'runMannWhitney'], paired: ['runPaired', 'runSignedRank'], anova: ['runAnova', 'runKruskal'], friedman: ['runFriedman'], corr: ['runCorr', 'runLinReg'], chi: ['runChi'], gof: ['runGof'], mcnemar: ['runMcNemar'], desc: ['calcStats'] };

test('the Statistics Lab lists the tests, and each opens on its own page', async ({ app }) => {
  const { page } = app; await page.evaluate(() => go('stats'));
  await expect(page.locator('.slitem')).toHaveCount(15); await page.getByRole('button', { name: /^Compare two groups/ }).click();
  await expect(page.getByRole('heading', { name: 'Compare two groups' })).toBeVisible(); await expect(page.locator('#anovaGroups')).toBeHidden();
  await page.locator('[data-exkey="tt1"]').click(); await page.getByRole('button', { name: 'Run t-test' }).click();
  const out = page.locator('#ttout'); await expect(out.locator('.slmain')).toHaveText('Mean eggs per clutch was higher for Floating leaves (43.1) than for Emergent stems (33.0).');
  await expect(out).toContainText('4.9752'); await expect(out).toContainText('5.8075 to 14.3925'); await expect(out.locator('svg circle')).toHaveCount(22);
  for (const n of ['Add to manuscript', 'Methods text', 'R script']) await expect(out.getByRole('button', { name: n })).toBeVisible();
  // the names are the user's: they are shown as text, never as page code
  await page.locator('.slnames summary:visible').click(); await page.fill('#sl_two_a', '<img src=x onerror=alert(1)>'); await page.getByRole('button', { name: 'Run t-test' }).click(); await expect(out.locator('.slmain')).toContainText('<img src=x'); expect(await out.locator('img').count()).toBe(0);
  await page.fill('#sl_two_a', ''); await page.fill('#sl_two_b', ''); await page.fill('#sl_two_m', ''); await page.getByRole('button', { name: 'Run t-test' }).click(); await expect(out.locator('.slmain')).toHaveText('The mean was higher for Group 1 (43.1) than for Group 2 (33.0).');
  await page.getByRole('button', { name: '← Statistics Lab' }).click(); await expect(page.getByRole('heading', { name: 'Everyday tests' })).toBeVisible(); await expect(out).toBeHidden();
});

test('every test gives a finding, a chart, numbers and a report, in light and dark', async ({ app }) => {
  const { page } = app;
  for (const theme of ['light', 'dark']) { await page.evaluate(t => { fcThemeSet(t); go('stats'); }, theme);
    for (const [k, fns] of Object.entries(RUN)) for (const fn of fns) {
      const r = await page.evaluate(([k, fn]) => { exStats(SL_PAGES.find(x => x[0] === k)[4]); window[fn](); const s = document.querySelector(`[data-sl="${k}"]`), o = s.querySelector('.slout'), v = o.querySelector('.slbody svg');
        return { shown: !s.hidden && SL.key === k, main: o.querySelector('.slmain')?.textContent, rows: o.querySelectorAll('.sltab tbody tr').length, svg: v ? v.outerHTML : '', bar: !!o.querySelector('.rxbar .rxhead'), bad: /NaN|undefined|Infinity/.test(o.innerHTML), wide: o.scrollWidth > o.clientWidth + 1 }; }, [k, fn]);
      expect(r, `${fn} ${theme}`).toMatchObject({ shown: true, bar: true, bad: false, wide: false }); expect(r.main, fn).toMatch(/\.$/); expect(r.rows, fn).toBeGreaterThan(3); expect(r.svg.length, fn).toBeGreaterThan(300);
    } }
});

test('Home shows the current project with its next step, tasks and what is coming up', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { state.projects.push({ id: 5, title: 'Pond study', aim: 'Does shade matter?' }); state.welcomeDone = true; save(); go('home'); });
  await expect(page.locator('#hmProject')).toContainText('Does shade matter?'); await expect(page.locator('.hmsteps li')).toHaveCount(5); await expect(page.locator('.hmsteps li.next')).toContainText('Question');
  await page.getByRole('button', { name: 'Open project' }).click(); await expect(page.locator('[data-step="question"]')).toBeVisible();
});

test('symbols are drawn with the app\'s own icons, and no text is smaller than 12 pixels', async ({ app }) => {
  const { page } = app; await page.evaluate(async () => { await document.fonts.load('20px "FC Icons"', '🧪'); await fcLoadSample(); });
  expect(await page.evaluate(() => { const c = document.createElement('canvas').getContext('2d'); c.font = '100px "FC Icons"'; return ['🧪', '📊', '✅'].map(t => Math.round(c.measureText(t).width)); })).toEqual([100, 100, 100]);
  expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/^"?FC Icons/);
  const small = {}; for (const P of PAGES) { await page.evaluate(p => go(p), P); await page.waitForTimeout(150);
    const s = await page.evaluate(() => [...document.querySelectorAll('.app *')].filter(e => !e.closest('svg') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 12 && !/^(SUB|SUP)$/.test(e.tagName)).map(e => e.className + ':' + e.textContent.trim().slice(0, 30)).slice(0, 4)); if (s.length) small[P] = s; }
  expect(small).toEqual({});
});
