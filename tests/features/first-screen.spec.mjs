// The first screen for a new user (v2.4): three examples open ready made, change no records, and it goes when there is work.
import { test, expect, axe } from './_app.mjs';
const records = page => page.evaluate(() => JSON.stringify(['projects', 'datasets', 'questions', 'courses', 'literature', 'paperDrafts'].map(k => (state[k] || []).length)));
test('three examples show a result, change no records, and Home stays simple', async ({ app }) => {
  const { page } = app; await expect(page.locator('.fscard')).toHaveCount(3); const before = await records(page);
  await page.locator('[data-fcx=fsPaper]').click(); await expect(page.locator('.tdq')).toHaveCount(9); await expect(page.locator('#content')).toContainText('20 marks of 20'); await expect(page.getByRole('button', { name: /question paper/ })).toBeVisible();
  await page.evaluate(() => go('home')); await page.locator('[data-fcx=fsGroups]').click(); await expect(page.locator('#ttout')).toContainText('The mean was higher for Group 1');
  await page.evaluate(() => go('home')); await page.locator('[data-fcx=fsDiversity]').click(); await expect(page.locator('#divOut')).toContainText('1.2471');
  await page.waitForTimeout(900); expect(await page.evaluate(() => document.getElementById('divOut').getBoundingClientRect().top)).toBeGreaterThan(60);
  await page.evaluate(() => go('home')); await expect(page.locator('.fs')).toBeVisible(); expect(await records(page)).toBe(before); await expect(page.locator('#fcBkStat')).toHaveCount(0);
});
test('a draft with questions is never replaced; it goes with work, a choice or a click', async ({ app }) => {
  const { page } = app; await page.locator('[data-fcx=fsPaper]').click(); await page.evaluate(() => { tExamState().draft.title = 'MY PAPER'; save(); go('home'); }); await page.locator('[data-fcx=fsPaper]').click(); expect(await page.evaluate(() => tExamState().draft.title)).toBe('MY PAPER');
  await page.evaluate(() => { state.datasets.push({ id: 5, name: 'Mine', columns: ['a'], rows: [['1']], schema: {} }); go('home'); }); await expect(page.locator('.fs')).toHaveCount(0);
  await page.evaluate(() => { state.datasets = []; go('home'); }); await page.getByRole('button', { name: 'Go to the normal Home' }).click(); await expect(page.locator('.fs')).toHaveCount(0); await expect(page.getByRole('heading', { name: 'What would you like to do?' })).toBeVisible();
});
test('a name typed in the profile is greeted as text, and the example paper carries the institution', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { state.profile = { ...pf(), title: 'Dr.', name: 'Test <b>Person</b>', institution: 'Example College' }; save(); go('home'); });
  await expect(page.locator('.fshero h2')).toContainText('Welcome to FieldClass, Dr.'); expect(await page.locator('.fshero h2 b').count()).toBe(0);
  await page.locator('[data-fcx=fsPaper]').click(); expect(await page.evaluate(() => tExamState().draft.institution)).toBe('Example College');
});
test('phone, dark mode, keyboard and accessibility', async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: 390, height: 844 }); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(await page.evaluate(() => document.querySelectorAll('.fscard')[2].getBoundingClientRect().bottom < innerHeight)).toBe(true); expect(await axe(page, '#content')).toEqual([]);
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); expect(await axe(page, '#content')).toEqual([]);
  await page.getByRole('button', { name: 'I used FieldClass before' }).click(); await expect(page.locator('#fcRecover')).toHaveAttribute('open', ''); expect(await axe(page, '#content')).toEqual([]);
  await page.locator('[data-fcx=fsPaper]').focus(); await page.keyboard.press('Enter'); await expect(page.locator('.tdq').first()).toBeVisible(); expect(await page.evaluate(() => document.querySelector('.tdq>div').getBoundingClientRect().width)).toBeGreaterThan(200);
});
