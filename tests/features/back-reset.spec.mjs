// v1.75: Back shows the previous page of FieldClass, inner pages link to the page above, and each calculation has a Reset with Undo.
import { test, expect } from './_app.mjs';
const where = page => page.evaluate(() => [current, current === 'biology' ? bioTab : current === 'stats' ? SL.key : null].filter(Boolean).join('/'));

test('Back and Forward move through the pages, tools and tests that were opened', async ({ app }) => {
  const { page } = app; const back = page.getByRole('button', { name: 'Previous page' }); await expect(back).toBeDisabled();
  await page.locator('.sidebar').getByRole('button', { name: 'Biology Toolkit' }).click(); await page.locator('.slitem', { hasText: 'Functional response' }).click(); await page.fill('#bta_frText', 'a,b\n1,1');
  await page.locator('.sidebar').getByRole('button', { name: 'Statistics Lab' }).click(); await page.locator('.slitem').first().click(); const first = await where(page); await page.locator('.sidebar').getByRole('button', { name: 'Data Laboratory' }).click();
  await page.goBack(); await expect.poll(() => where(page)).toBe(first); await page.goBack(); await expect.poll(() => where(page)).toBe('stats'); await back.click(); await expect.poll(() => where(page)).toBe('biology/feeding'); await expect(page.locator('#bta_frText')).toHaveValue('a,b\n1,1');
  await page.goBack(); await expect.poll(() => where(page)).toBe('biology'); await page.goBack(); await expect.poll(() => where(page)).toBe('home'); await expect(back).toBeDisabled();
  await page.goForward(); await page.goForward(); await expect.poll(() => where(page)).toBe('biology/feeding'); expect(page.url()).toMatch(/fieldclass\.html$/);
});

test('Back closes an open dialog first; typed values of a test stay', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('stats'); slOpen('two'); }); await page.waitForTimeout(50); const f = page.locator('[data-sl=two] textarea').first(); await f.fill('Pond A: 1, 2, 3'); await page.evaluate(() => go('data')); await page.waitForTimeout(50);
  await page.evaluate(() => { appAlert('Hello'); }); await expect(page.locator('#appMsg')).toBeVisible(); await page.goBack(); await expect(page.locator('#appMsg')).toHaveCount(0); expect(await where(page)).toBe('data');
  await page.goBack(); await expect.poll(() => where(page)).toBe('stats/two'); await expect(f).toHaveValue('Pond A: 1, 2, 3');
});

test('every inner page has a link to the page above', async ({ app }) => {
  const { page } = app;
  for (const [k, up] of [['project', 'Research Hub'], ['prisma', 'Research Hub'], ['review', 'Research Hub'], ['history', 'Statistics Lab'], ['models', 'Statistics Lab'], ['mixed', 'Statistics Lab'], ['power', 'Statistics Lab'], ['groupchart', 'Statistics Lab'], ['dataviz', 'Statistics Lab'], ['testguide', 'Statistics Lab'], ['sheetdesign', 'Data Laboratory']]) {
    await page.evaluate(k => go(k), k); await expect(page.getByRole('button', { name: '← ' + up }), k).toHaveCount(1); await page.getByRole('button', { name: '← ' + up }).click(); await expect(page.locator('#content h2').first()).toHaveText(up);
  }
});

test('Statistics Lab: Reset clears the boxes and the result, Undo brings them back', async ({ app }) => {
  test.setTimeout(120_000); const { page } = app;
  for (const k of await page.evaluate(() => SL_PAGES.map(x => x[0]))) {
    await page.evaluate(k => { go('stats'); slOpen(k); }, k); const s = page.locator(`[data-sl="${k}"]`), vals = () => page.evaluate(k => rsRead(document.querySelector(`[data-sl="${k}"]`)).join('|'), k), empty = await vals();
    await s.getByRole('button', { name: 'Use example data' }).click(); await s.locator('button.main').first().click(); await expect(s.locator('.slmain')).toBeVisible(); const full = await vals(), res = await s.locator('.slmain').innerText();
    await s.getByRole('button', { name: 'Reset' }).click(); expect(await vals(), k).toBe(empty); await expect(s.locator('.slmain')).toHaveCount(0); await expect(s.locator('.slempty')).toBeVisible();
    await page.locator('#appToasts').getByRole('button', { name: 'Undo' }).click(); expect(await vals(), k).toBe(full); await expect(s.locator('.slmain')).toHaveText(res);
  }
});

test('Biology Toolkit: every calculation has a Reset that leaves the others alone', async ({ app }) => {
  test.setTimeout(240_000); const { page } = app; const missing = [], left = [];
  for (const t of await page.evaluate(() => BIO_TABS.map(x => x[0]))) {
    await page.evaluate(t => { go('biology'); bioSetTab(t); }, t); await page.waitForTimeout(30);
    const n = await page.locator('#bioBody > .tlunit').count(), read = () => page.evaluate(() => [...document.querySelectorAll('#bioBody > .tlunit')].map(u => rsRead(u).join('|')));
    const start = await read();
    for (let i = 0; i < n; i++) { if (t === 'behaviour' && i === 0) continue;
      await page.evaluate(i => tlShow(i), i); const u = page.locator('#bioBody > .tlunit').nth(i); if (await u.getByRole('button', { name: 'Reset' }).count() !== 1) { missing.push(t + i); continue; }
      const ex = u.getByRole('button', { name: 'Use example data' }); if (await ex.count()) await ex.first().click(); else await page.evaluate(i => document.querySelectorAll('#bioBody > .tlunit')[i].querySelectorAll('input[data-bio]').forEach(e => { e.value = '2'; }), i);
      if (await u.locator('.slfound').count() === 0 && await u.locator('button.main').count()) await u.locator('button.main').first().click(); await page.waitForTimeout(100); await expect.poll(() => page.evaluate(() => FC_BUSY_ON.size + (MS.busy ? 1 : 0)), { timeout: 60_000 }).toBe(0); await page.waitForTimeout(50); const mid = await read(), had = await u.locator('.slfound').count();
      await u.getByRole('button', { name: 'Reset' }).click(); await page.waitForTimeout(30); const now = await read(); if (now[i] !== start[i] || await u.locator('.slfound').count()) left.push(`${t}${i}: ${now[i].slice(0, 60)} <> ${start[i].slice(0, 60)}`); now.forEach((v, j) => { if (j !== i && v !== mid[j]) left.push(`${t}${i} changed ${j}`); });
      await page.locator('#appToasts').getByRole('button', { name: 'Undo' }).click(); await page.waitForTimeout(30); const undone = await read(); if (undone[i] !== mid[i] || await u.locator('.slfound').count() !== had) left.push(`${t}${i} undo`);
    }
  }
  expect(missing).toEqual([]); expect(left).toEqual([]);
});

test('Reset during a calculation, then Undo: the calculation starts again and gives its result', async ({ app }) => {
  const { page } = app;
  for (const wait of [10, 260]) { await page.evaluate(() => { go('biology'); bioSetTab('counts'); }); const u = page.locator('#bioBody > .tlunit').first(); await u.getByRole('button', { name: 'Use example data' }).click(); await page.waitForTimeout(wait);
    await u.getByRole('button', { name: 'Reset' }).click(); await expect(u.locator('.slout')).toHaveText(''); await page.waitForTimeout(300); await expect(u.locator('.slout')).toHaveText('');
    await page.locator('#appToasts').getByRole('button', { name: 'Undo' }).click(); await expect(u.locator('.slmain')).toBeVisible({ timeout: 60_000 }); await expect(u.locator('.fcbusy')).toHaveCount(0); }
});

test('Many sites: every view, and Reset with Undo, at any moment of the calculation', async ({ app }) => {
  const { page } = app; test.setTimeout(120_000);
  // the last part of the calculation is held back, so that the moment does not depend on the speed of the computer
  await page.evaluate(() => { window.__run = fcRunAsync; window.__held = []; fcRunAsync = (id, i, o) => i.op === 'msPermanova' || i.op === 'msEnvfit' ? new Promise((res, rej) => __held.push(() => __run(id, i, o).then(res, rej))) : __run(id, i, o); go('biology'); bioSetTab('multisite'); });
  const u = page.locator('#bioBody > .tlunit').first(); await u.getByRole('button', { name: 'Use example data' }).first().click(); if (!await page.evaluate(() => MS.busy)) await u.locator('button.main').first().click();
  await expect.poll(() => page.evaluate(() => !!MS.res?.nmds && __held.length > 0), { timeout: 60_000 }).toBe(true);
  await page.evaluate(() => { for (const [k] of MS_VIEWS) { MS.view = k; msRenderOut(); } MS.view = 'nmds'; msRenderOut(); });
  await u.getByRole('button', { name: 'Reset' }).click(); await page.waitForTimeout(100);
  await page.evaluate(() => { fcRunAsync = __run; }); await page.locator('#appToasts').getByRole('button', { name: 'Undo' }).click(); await page.evaluate(() => __held.forEach(f => f()));
  await expect.poll(() => page.evaluate(() => !!MS.res?.ef && !MS.busy), { timeout: 60_000 }).toBe(true); await expect(u.locator('.slfound')).toHaveCount(1); await expect(page.locator('#msFigNmds svg')).toBeVisible();
});

test('models, mixed models, power, charts and the sheet designer have a Reset with Undo', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('models'); glmExample(); return glmRun(); }); await page.waitForTimeout(300); const t = page.locator('#glmText'), v = await t.inputValue(); expect(v.length).toBeGreaterThan(50);
  await page.getByRole('button', { name: 'Reset', exact: true }).click(); await expect(t).toHaveValue(''); await expect(page.locator('#glmOut .slfound')).toHaveCount(0); await page.locator('#appToasts').getByRole('button', { name: 'Undo' }).click(); await expect(t).toHaveValue(v); await expect(page.locator('#glmOut .slfound')).toHaveCount(1);
  await page.evaluate(() => go('power')); await page.fill('#pw_delta', '2.5'); await page.evaluate(() => pwSave()); await page.getByRole('button', { name: 'Reset', exact: true }).click(); await expect(page.locator('#pw_delta')).toHaveValue('');
  await page.evaluate(() => { go('groupchart'); gcCfg().text = GC_EXAMPLE; save(); groupChartPage(); }); await page.getByRole('button', { name: 'Reset', exact: true }).click(); await expect(page.locator('[data-gc=text]')).toHaveValue(''); await page.locator('#appToasts').getByRole('button', { name: 'Undo' }).last().click(); await expect(page.locator('[data-gc=text]')).not.toHaveValue('');
  for (const k of ['mixed', 'dataviz', 'sheetdesign']) { await page.evaluate(k => go(k), k); await page.getByRole('button', { name: 'Reset', exact: true }).click(); await expect(page.locator('#content h2')).toBeVisible(); await expect(page.getByRole('button', { name: 'Reset', exact: true })).toHaveCount(1); }
});

test('Group charts leads back to the page that opened it', async ({ app }) => {
  const { page } = app, back = page.locator('#content .slback');
  await page.evaluate(() => go('dataviz')); await page.getByRole('button', { name: /Box & bar plots/ }).click();
  await expect(back).toHaveText('← Data visualisation'); await expect(page.getByRole('button', { name: '← Statistics Lab' })).toHaveCount(0);
  await page.evaluate(() => groupChartPage()); await expect(back).toHaveText('← Data visualisation');
  await back.click(); await expect(page.locator('#content h2').first()).toHaveText('Data visualisation'); await expect(back).toHaveText('← Statistics Lab');
  await page.evaluate(() => { go('stats'); go('groupchart'); }); await expect(back).toHaveText('← Statistics Lab');
});
