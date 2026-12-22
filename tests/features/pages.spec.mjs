// Every page and tab opens without errors, missing values ("NaN", "undefined"…) or content wider than the window,
// on a desktop, a phone and in dark mode. On the desktop, every "Use example" button is pressed and the
// page's main Run/Calculate button after it.
import { test, expect, PAGES, BAD_TEXT } from './_app.mjs';

const TABBED = ['teaching', 'documents'];
const OVERFLOW = () => { const W = document.documentElement.clientWidth, o = [];
  document.querySelectorAll('#content *').forEach(e => { const r = e.getBoundingClientRect();
    if (r.width > 0 && r.right > W + 2 && getComputedStyle(e).position !== 'fixed') { let p = e.parentElement, sc = false;
      while (p && p.id !== 'content') { if (/(auto|scroll|hidden)/.test(getComputedStyle(p).overflowX)) { sc = true; break; } p = p.parentElement; }
      if (!sc) o.push((e.tagName + '.' + e.className).slice(0, 40) + ':' + Math.round(r.right)); } });
  return o.slice(0, 5); };

for (const [label, vp, dark] of [['desktop', { width: 1280, height: 800 }, false], ['phone', { width: 390, height: 800 }, false], ['dark mode', { width: 1280, height: 800 }, true]]) {
  test(`all pages: ${label}`, async ({ app }) => {
    const { page, errors } = app;
    page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text().slice(0, 200)); });
    await page.setViewportSize(vp);
    if (dark) await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
    const problems = []; let actions = 0;
    const check = async where => {
      const t = await page.evaluate(() => document.getElementById('content').innerText.replace(/null alleles/g, ''));
      const m = t.match(BAD_TEXT); if (m) problems.push(`${where}: "${t.slice(Math.max(0, m.index - 50), m.index + 30).replace(/\n/g, ' ')}"`);
      const ov = await page.evaluate(OVERFLOW); if (ov.length) problems.push(`${where}: wider than the window ${ov.join(', ')}`);
    };
    // the Statistics Lab: the page of each test, with the result of each of its Run buttons
    for (const key of await page.evaluate(() => SL_PAGES.map(x => x[0]))) {
      await page.evaluate(k => { go('stats'); slOpen(k); }, key); await check(`stats > ${key}`);
      const sec = page.locator(`[data-sl="${key}"]`); await sec.getByRole('button', { name: 'Use example data' }).click(); await page.waitForTimeout(200); actions++;
      const runs = sec.locator('button.main, button.secondary:not(.small)', { hasNotText: /Chart with letters/ });
      for (let j = 0, m = await runs.count(); j < m; j++) { await runs.nth(j).click(); await page.waitForTimeout(300); await check(`stats > ${key} > ${j}`); }
    }
    // the Biology Toolkit: each tool and each method on its page (v1.70)
    for (const tab of await page.evaluate(() => BIO_TABS.map(x => x[0]))) {
      const n = await page.evaluate(k => { go('biology'); bioSetTab(k); return document.querySelectorAll('.tlunit').length; }, tab); expect(n, tab).toBeGreaterThan(0);
      for (let i = 0; i < n; i++) {
        await page.evaluate(i => tlShow(i), i); await page.waitForTimeout(120); await check(`biology > ${tab} > ${i}`);
        const unit = page.locator('.tlunit').nth(i), ex = unit.getByRole('button', { name: 'Use example data', exact: true });
        if (await ex.count()) { await ex.first().click(); await page.waitForTimeout(150); actions++; await page.locator('.tlunit').nth(i).locator('button.main').first().click(); await page.waitForTimeout(500); await check(`biology > ${tab} > ${i} result`); }
      }
    }
    // the sections of the long pages
    for (const p of ['research', 'meta']) for (const k of await page.evaluate(p => { go(p); return [...document.querySelectorAll('.fssec')].map(b => b.dataset.id); }, p)) { await page.locator(`.fssec[data-id="${k}"]`).click(); await check(`${p} > ${k}`); }
    for (const P of PAGES) {
      await page.evaluate(p => go(p), P); await page.waitForTimeout(300); await check(P);
      const ntabs = TABBED.includes(P) ? await page.locator('#content .ttab').count() : 0;
      for (let ti = 0; ti < Math.max(1, ntabs); ti++) {
        let name = '';
        if (ntabs) { await page.evaluate(p => go(p), P); const tb = page.locator('#content .ttab').nth(ti); name = (await tb.innerText()).trim().slice(0, 30); await tb.click(); await page.waitForTimeout(250); await check(`${P} > ${name}`); }
        if (label !== 'desktop' || P === 'stats' || P === 'biology') continue;
        const EX = /Use example|Load example|See an example/;
        const n = await page.locator('#content button', { hasText: EX }).count();
        for (let k = 0; k < n; k++) {
          if (k) { await page.evaluate(p => go(p), P); if (ntabs) await page.locator('#content .ttab').nth(ti).click(); }
          const bt = page.locator('#content button', { hasText: EX }).nth(k);
          const lab = (await bt.innerText()).trim().slice(0, 40);
          await bt.scrollIntoViewIfNeeded(); await bt.click({ timeout: 5000 }); await page.waitForTimeout(600); actions++;
          for (const rb of ['Run', 'Calculate', 'Compute', 'Analyse', 'Analyze', 'Fit']) {
            const r = page.locator('#content button.primary', { hasText: new RegExp('^\\W*' + rb) }).first();
            if (await r.count() && await r.isVisible()) { await r.click({ timeout: 5000 }); await page.waitForTimeout(600); actions++; break; }
          }
          await check(`${P} > ${name} > ${lab}`);
        }
      }
    }
    if (label === 'desktop') expect(actions, 'example buttons were found and pressed').toBeGreaterThan(40);
    expect(problems).toEqual([]);
  });
}
