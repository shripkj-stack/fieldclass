// v2.3: Statistical Validation in groups that open, readable on a phone; the button to the top of a long page.
import { test, expect } from './_app.mjs';
test('the registry: closed groups, search, a link to a method opens it', async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: 390, height: 800 }); await page.evaluate(() => go('validation')); const G = page.locator('#valReg .valgrp'); await expect(G.first()).toBeVisible({ timeout: 60000 });
  expect(await page.evaluate(() => [document.documentElement.scrollWidth <= innerWidth, document.documentElement.scrollHeight < 2500, document.querySelectorAll('#valReg .valm').length === FC_METHODS.methods.length])).toEqual([true, true, true]);
  await G.first().locator('summary').first().click(); expect(await G.first().locator('.valmt').first().evaluate(e => e.offsetWidth)).toBeGreaterThan(280);
  await page.fill('#valFind', 'cox regression'); await expect(page.locator('#valFound')).toContainText('found'); await expect(page.locator('#valReg .valm:visible').first()).toContainText('Cox'); await page.fill('#valFind', 'qqqq'); await expect(page.locator('#valFound')).toContainText('No method found'); await page.fill('#valFind', ''); await expect(G.filter({ visible: true })).toHaveCount(5); await expect(page.locator('#valReg .valm:visible')).toHaveCount(0);
  await page.evaluate(() => { go('home'); fcOpenMethodCard('descriptive'); }); await expect(page.locator('#valm_descriptive table').first()).toBeVisible();
});
test('a group with a failed check is open, the others are closed', async ({ app }) => {
  const { page } = app; await page.evaluate(() => go('validation')); await page.waitForFunction(() => typeof valSummary === 'function'); await page.evaluate(async () => { await valReady(); const C = BRTD_REFERENCE.cases, a = C[0], b = C.find(c => c.module !== a.module); valRanAt = new Date(); valRunMs = 1; valRows = [[a, false], [b, true]].map(([c, pass]) => ({ case: c, key: 'x', label: 'x', app: 1, ref: 1, maxRel: 0, tol: { rel: 1e-6 }, pass })); valRender(); });
  expect(await page.locator('#valOut .valgrp').evaluateAll(L => L.map(d => [d.open, /0\/1/.test(d.textContent)]).sort())).toEqual([[false, false], [true, true]]);
});
test('the button to the top: on a phone, after one screen, not while typing', async ({ app }) => {
  const { page } = app, b = page.locator('#topBtn'); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: 390, height: 800 }); await page.evaluate(() => go('help')); await page.waitForFunction(() => document.documentElement.scrollHeight > 3000); await expect(b).toBeHidden();
  await page.evaluate(() => scrollTo(0, 1500)); await expect(b).toBeVisible(); const r = await b.boundingBox(); expect([r.height >= 44, r.x + r.width <= 390, r.y + r.height <= 800]).toEqual([true, true, true]); await b.click(); await expect.poll(() => page.evaluate(() => scrollY)).toBe(0); await expect(b).toBeHidden();
  await page.evaluate(() => scrollTo(0, 1500)); await expect(b).toBeVisible(); await page.evaluate(() => { const i = document.createElement('input'); i.id = 'tt'; document.getElementById('content').append(i); i.focus({ preventScroll: true }); }); await expect(b).toBeHidden(); await page.evaluate(() => document.getElementById('tt').blur()); await expect(b).toBeVisible();
  await page.setViewportSize({ width: 1300, height: 800 }); await expect(b).toBeHidden();
});
