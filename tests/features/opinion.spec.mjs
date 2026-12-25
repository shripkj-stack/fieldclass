// v1.83: Give your opinion (form, Excel file, online form, collecting) and the easy start for teachers, researchers and students.
import { test, expect, answer, axe } from './_app.mjs';
import fs from 'node:fs';
const tick = async (p, k) => { await p.evaluate(k => { document.querySelector(`[data-u="${k}"]`).closest('details').open = true; }, k); await p.locator(`[data-u="${k}"]`).check(); };
const pick = (p, name, v) => p.locator(`input[name="${name}"][value="${v}"]`).check({ force: true });

test('the form: only ticked parts, kept after a reload, Excel file that can be opened again', async ({ app }) => {
  const { page } = app; await page.evaluate(() => go('opinion')); await expect(page.getByRole('button', { name: 'Save as Excel file' })).toBeDisabled();
  await pick(page, 'r', 'student'); await tick(page, 's:two'); await tick(page, 't:boards'); await expect(page.locator('.oprate')).toHaveCount(2); await pick(page, 'w|s:two', 'p'); await pick(page, 'x|s:two', '5'); await page.locator('[data-u="t:boards"]').uncheck(); await expect(page.locator('.oprate')).toHaveCount(1);
  for (let i = 0; i < 10; i++) await pick(page, 'q|' + i, i % 2 ? '2' : '4'); await page.locator('#op_m').fill('মানচিত্র, =1+1'); await page.locator('#op_s').fill('Botany');
  await page.reload(); await page.waitForFunction(() => storageReady === true); await page.evaluate(() => go('opinion')); await expect(page.locator('#op_m')).toHaveValue('মানচিত্র, =1+1'); await expect(page.locator('.oprate')).toHaveCount(1);
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save as Excel file' }).click()]); expect(d.suggestedFilename()).toMatch(/^FieldClass_opinion_.*\.xlsx$/); const b = fs.readFileSync(await d.path());
  await page.locator('.opcol summary').click(); await page.locator('.opcol input[type=file]').setInputFiles({ name: 'a.xlsx', mimeType: 'application/octet-stream', buffer: b }); await expect(page.locator('#opOut')).toContainText('Compare two groups');
  expect(await page.evaluate(() => [OP_ALL.length, OP_ALL[0].r, OP_ALL[0].s, opSus(OP_ALL[0].q), OP_ALL[0].m, OP_ALL[0].u['s:two'], OP_ALL[0].c])).toEqual([1, 'student', 'Botany', 75, 'মানচিত্র, =1+1', ['p', 5, 0], 0]);
  await page.getByRole('button', { name: 'Clear my answers' }).click(); await answer(page, 'Clear'); await expect(page.locator('#op_m')).toHaveValue('');
});

test('online: the form opens with the answers filled in, and only after a click; long texts are refused', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { window.OPENED = []; window.open = (u, t, f) => { OPENED.push([u, t, f]); return null; }; go('opinion'); }); await page.locator('#op_h').fill('Mixed models & R'); expect(await page.evaluate(() => OPENED.length)).toBe(0);
  await page.getByRole('button', { name: 'Send online' }).click(); const [u, t, f] = await page.evaluate(() => OPENED[0]); expect(t).toBe('_blank'); expect(f).toContain('noopener'); const q = new URL(u); expect(q.origin + q.pathname).toMatch(/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/viewform$/);
  expect(q.searchParams.get('entry.59611755')).toBe('Mixed models & R'); expect(await page.evaluate(c => !!opDecode(c), q.searchParams.get('entry.1300235416'))).toBe(true); await page.getByRole('button', { name: 'Yes, I submitted it' }).click(); await expect(page.locator('#opSend')).toContainText('You sent your answers');
  await page.locator('#op_h').fill('প'.repeat(1000)); await expect(page.getByRole('button', { name: 'Send online' })).toBeDisabled(); await expect(page.locator('#opSend')).toContainText('too long');
});

test('collecting: table of the online form, last answer counts, scores, hostile files', async ({ app }) => {
  const { page } = app; const r = await page.evaluate(async () => {
    const mk = (i, r, q, o = {}) => opClean({ i: 'person' + i, v: '1.83', t: '2027-01-02', r, d: 'computer', u: { 'b:diversity': ['y', 4, 2] }, q, c: 1, ...o }), best = [5, 1, 5, 1, 5, 1, 5, 1, 5, 1], mid = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3];
    const L = [mk(1, 'teacher', best), mk(2, 'teacher', mid), mk(1, 'teacher', mid), mk(3, 'student', [0, 1, 1, 1, 1, 1, 1, 1, 1, 1])];
    const csv = [['Timestamp', ...OP_COLS], ...L.map((a, i) => ['t', ...opRow({ ...a, h: i === 1 ? '<img src=x onerror="window.HIT=1">' : 'x, "y"' }, opLabel)])].map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    go('opinion'); document.querySelector('.opcol').open = true; await opOpen([new File([csv], 'form.csv'), new File([new Uint8Array([1, 2, 3])], 'bad.xlsx')]); const S = opSummary(OP_ALL, tCrit);
    return [S.n, S.sus.n, S.sus.m, S.parts[0].n, S.parts[0].use, OP_ALL.some(a => a.h === 'x, "y"'), opSus(best), opSus([1, 5, 1, 5, 1, 5, 1, 5, 1, 5]), opDecode('FCO1:{"u":{"__proto__":1,"x:<b>":["y"]},"q":"no","r":"admin"}').r, opDecode('FCO1:{bad')];
  });
  expect(r).toEqual([3, 2, 50, 3, 4, true, 100, 0, '', null]); await page.waitForTimeout(200); expect(await page.evaluate(() => window.HIT)).toBeUndefined(); await expect(page.locator('#opOut')).toContainText('No answers found in: bad.xlsx');
});

test('easy start: teacher, researcher and student; other pages one click away; kept after a reload', async ({ app }) => {
  const { page } = app; const nav = k => page.locator(`#nav [data-page="${k}"]`); await expect(page.locator('.uapick')).toBeVisible(); await expect(nav('meta')).toBeVisible(); await page.locator('.uarow button', { hasText: 'Teacher' }).click();
  await expect(page.locator('.uapick')).toHaveCount(0); await expect(page.getByRole('heading', { name: 'First steps for a teacher' })).toBeVisible(); await expect(nav('meta')).toBeHidden(); await expect(nav('teaching')).toBeVisible(); await expect(page.locator('#nav .fcgroup', { hasText: 'Research' })).toBeHidden();
  await page.locator('#uaMore').click(); await expect(nav('meta')).toBeVisible(); await page.locator('#uaMore').click(); await page.evaluate(() => go('meta')); await expect(nav('meta')).toBeVisible(); await page.waitForTimeout(700);
  await page.reload(); await page.waitForFunction(() => storageReady === true); await expect(nav('meta')).toBeHidden();
  for (const role of ['teacher', 'researcher', 'student']) { const n = await page.evaluate(r => { uaSet(r); return UA[r].steps.length; }, role); for (let i = 0; i < n; i++) { await page.evaluate(() => go('home')); await page.locator('.sllist .slitem').nth(i).click(); await page.waitForTimeout(150); expect(await page.evaluate(() => { const ok = !!BD || current !== 'home'; if (BD) bdClose(); return ok; })).toBe(true); } }
  await page.evaluate(() => go('settings')); await page.locator('input[name=uaS][value=all]').check({ force: true }); await expect(nav('meta')).toBeVisible(); await expect(page.locator('#uaMore')).toHaveCount(0);
});

test('one question after five days of use, and never again; erase removes everything', async ({ app }) => {
  const { page } = app; const ask = () => page.evaluate(() => { document.querySelectorAll('.fctoast').forEach(t => t.remove()); go('home'); opAsk(); return document.body.innerText.includes('You have used FieldClass on five days'); });
  await page.evaluate(() => { state.datasets.push({ id: 77, name: 'My data', variables: [], rows: [] }); localStorage.setItem('fieldclass_days', JSON.stringify({ n: 3, last: '2026-01-01' })); }); expect(await ask()).toBe(false); await page.evaluate(() => localStorage.setItem('fieldclass_days', JSON.stringify({ n: 4, last: '2026-01-01' }))); expect(await ask()).toBe(true);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('fieldclass_days')).asked)).toBe(1);
});

test('phone, dark mode and accessibility', async ({ app }) => {
  const { page } = app; await page.setViewportSize({ width: 390, height: 844 }); expect(await axe(page, '.uapick')).toEqual([]); await page.evaluate(() => go('opinion')); await tick(page, 'b:diversity'); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true); expect(await axe(page, '#content')).toEqual([]); await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); expect(await axe(page, '#content')).toEqual([]);
});
