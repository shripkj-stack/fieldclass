// WCAG 2.2 A/AA checks with axe-core, light and dark, on every page (with the sample workspace),
// every Teaching Studio, Biology Toolkit and Document Studio tab, every chart type, and the main dialogs.
import { test, expect, axe, PAGES } from './_app.mjs';

for (const theme of ['light', 'dark']) {
  test(`accessibility: pages and tabs (${theme})`, async ({ app }) => {
    const { page } = app;
    await page.evaluate(t => { fcLoadSample(); state.projects.push({ id: 1, title: 'Mine', type: 'Study', status: 'Planning' }); save(); if (t === 'dark') document.documentElement.dataset.theme = 'dark'; }, theme);
    await page.waitForTimeout(500);
    const found = {};
    const run = async where => { const v = await axe(page); if (v.length) found[where] = v; };
    for (const p of PAGES) { await page.evaluate(p => go(p), p); await page.waitForTimeout(250); await run(p); }
    await page.evaluate(() => go('teaching'));
    for (const t of await page.evaluate(() => TEACH_TABS.map(t => t[0] || t.id || t))) { await page.evaluate(t => teachSetTab(t), t); await page.waitForTimeout(200); await run('teaching > ' + t); }
    for (const t of await page.evaluate(() => BIO_TABS.map(t => t[0]))) { await page.evaluate(t => { go('biology'); bioSetTab(t); }, t); await page.waitForTimeout(200); await run('biology > ' + t); }
    await page.evaluate(() => go('documents'));
    for (let i = 0, n = await page.locator('#content .ttab').count(); i < n; i++) { await page.locator('#content .ttab').nth(i).click(); await page.waitForTimeout(200); await run('documents > tab ' + i); }
    await page.evaluate(() => go('dataviz'));
    for (const t of ['hist', 'violin', 'scatter', 'line', 'bar', 'qq', 'corr', 'heat']) { await page.evaluate(t => dvSetType(t), t); await page.waitForTimeout(250); await run('chart > ' + t); }
    expect(found).toEqual({});
  });

  test(`accessibility: dialogs (${theme})`, async ({ app }) => {
    const { page } = app;
    await page.evaluate(t => { state.projects.push({ id: 1, title: 'Mine', type: 'Study', status: 'Planning' }); save(); if (t === 'dark') document.documentElement.dataset.theme = 'dark'; go('settings'); }, theme);
    const found = {};
    const dialog = async (name, openIt) => { await page.evaluate(openIt); await page.waitForTimeout(400); const v = await axe(page); if (v.length) found[name] = v; await page.evaluate(() => { try { tCloseModal(); } catch (e) {} }); };
    await dialog('backup protection set-up', () => { void fcProtSetup(false); });
    await dialog('password prompt', () => { void fcAskPassword({ hint: 'my hint', exported: new Date().toISOString(), version: '1.57' }, 'backup.json', true); });
    await dialog('profile', () => { pfEdit(); });
    await dialog('erase everything', () => { document.getElementById('feBtn').click(); });
    expect(found).toEqual({});
  });
}

test('the field with the keyboard focus can be seen on every page, also when going backwards', async ({ app }) => {
  const { page } = app; test.setTimeout(240_000); await page.evaluate(() => fcLoadSample()); await page.waitForTimeout(600); const bad = [];
  for (const p of ['home', 'research', 'prisma', 'sheetdesign', 'dataquality', 'groupchart', 'meta', 'teaching', 'help', 'settings']) {
    await page.evaluate(p => { go(p); window.scrollTo(0, 1e6); [...document.querySelectorAll('#content button,#content input,#content select,#content a')].filter(e => e.offsetParent).pop()?.focus(); }, p);
    for (let i = 0; i < 40; i++) { await page.keyboard.press('Shift+Tab'); const r = await page.evaluate(() => { const e = document.activeElement; if (!e || !e.closest('#content')) return 'end'; const R = e.getBoundingClientRect(); if (R.width < 2) return ''; const bar = document.querySelector('.topbar').getBoundingClientRect(); return R.bottom <= bar.bottom || R.top >= innerHeight ? (e.id || e.className || e.tagName) + ' ' + e.innerText.slice(0, 20) : ''; }); if (r === 'end') break; if (r) bad.push(p + ': ' + r); }
  }
  expect(bad).toEqual([]);
});
