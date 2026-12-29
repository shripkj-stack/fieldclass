// v1.97: a table with several kinds of columns is never used as a whole without asking; codes for “missing” are pointed out;
// the types of an imported file are recognised and can be corrected, and no cell is changed unless the user says so.
import { test, expect } from './_app.mjs';
const paste = (page, sel, rows) => page.evaluate(([sel, rows]) => { const t = document.querySelector(sel); t.focus(); t.select(); const d = new DataTransfer(); d.setData('text/plain', rows.map(r => r.join('\t')).join('\r\n') + '\r\n'); d.setData('text/html', '<table></table>'); t.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, [sel, rows]);
const val = (page, id) => page.evaluate(id => document.getElementById(id).value, id), form = page => page.locator('#tModal');
const SOIL = [['Plot', 'Manure', 'Rows', 'Height', 'Leaves', 'Side'], ['P1', 'Compost', 3, 42, 9, 'E'], ['P2', 'Dung', 3, 31, 7, 'E'], ['P3', 'None', 4, 25, 6, 'W'], ['P4', 'Compost', 4, 38, 8, 'W'], ['P5', 'Dung', 3, 36, 7, 'W'], ['P6', 'None', 4, 'NA', 5, 'E'], ['P7', 'Compost', 4, 51, 9, 'E'], ['P8', 'None', 3, 22, 5, 'W']];

test('a mixed table in the box for groups: value and group column are chosen', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('stats'); slOpen('anova'); });
  await paste(page, '#anovaGroups', SOIL); await expect(form(page)).toContainText('Which columns do you want to use?'); expect(await val(page, 'anovaGroups')).toBe('');
  await page.getByRole('button', { name: 'Fill the box' }).click(); await expect(form(page)).toContainText('Please fill in: Column with the values'); // nothing is chosen for the user
  await page.selectOption('#tf_v', { label: 'Height' }); await page.selectOption('#tf_g', { label: 'Manure (3 groups)' }); await form(page).getByRole('button', { name: 'Fill the box' }).click();
  expect(await val(page, 'anovaGroups')).toBe('Compost: 42, 38, 51\nDung: 31, 36\nNone: 25, 22'); expect(await val(page, 'sl_anova_m')).toBe('Height'); await expect(page.locator('#appToasts')).toContainText('1 row without a value or a group was left out');
  // closing the question leaves the box as it was
  await paste(page, '#anovaGroups', SOIL); await page.keyboard.press('Escape'); await expect(form(page)).toHaveCount(0); expect(await val(page, 'anovaGroups')).toContain('Compost: 42');
  // each column a group: only the ticked ones
  await paste(page, '#anovaGroups', SOIL); await page.selectOption('#tf_how', 'wide'); await form(page).getByRole('checkbox', { name: 'Rows' }).uncheck(); await form(page).getByRole('button', { name: 'Fill the box' }).click(); expect(await val(page, 'anovaGroups')).toBe('Height: 42, 31, 25, 38, 36, 51, 22\nLeaves: 9, 7, 6, 8, 7, 5, 9, 5');
  // a row number is not a group
  await paste(page, '#anovaGroups', [['No', 'Wheat', 'Rice'], [1, 5, 6], [2, 7, 8]]); await page.getByRole('button', { name: 'Fill the box' }).click(); expect(await val(page, 'anovaGroups')).toBe('Wheat: 5, 7\nRice: 6, 8');
});

test('a mixed table in the boxes for one list, two groups and pairs', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('stats'); slOpen('desc'); }); await paste(page, '#statvals', SOIL); await page.selectOption('#tf_v', { label: 'Leaves' }); await page.getByRole('button', { name: 'Fill the box' }).click(); expect(await page.evaluate(() => parseNums('statvals'))).toEqual([9, 7, 6, 8, 7, 5, 9, 5]);
  await page.evaluate(() => slOpen('two')); await paste(page, '#tt1', SOIL); await page.selectOption('#tf_v', { label: 'Height' }); await page.selectOption('#tf_g', { label: 'Side (2 groups)' }); await page.getByRole('button', { name: 'Fill the box' }).click();
  expect([await val(page, 'tt1'), await val(page, 'tt2'), await val(page, 'sl_two_a'), await val(page, 'sl_two_b')]).toEqual(['42\n31\n51', '25\n38\n36\n22', 'E', 'W']);
  await page.evaluate(() => slOpen('corr')); await paste(page, '#corrx', SOIL); await page.selectOption('#tf_a', { label: 'Height' }); await page.selectOption('#tf_b', { label: 'Height' }); await page.getByRole('button', { name: 'Fill the box' }).click(); await expect(form(page)).toContainText('Choose two different columns');
  await page.selectOption('#tf_b', { label: 'Leaves' }); await page.getByRole('button', { name: 'Fill the box' }).click(); expect(await page.evaluate(() => [numTokens(document.getElementById('corrx').value).length, numTokens(document.getElementById('corry').value).length])).toEqual([8, 8]);
});

test('−999 is pointed out, and one click treats it as missing', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('stats'); slOpen('two'); }); await page.fill('#tt1', '12, 14, -999, 18'); await page.fill('#tt2', '10, 11, 13, 15'); const n = page.locator('#pbn_tt1'); await expect(n).toContainText('−999 is in 1 place'); await expect(page.locator('#pbn_tt2 button')).toHaveCount(0);
  await n.getByRole('button', { name: 'Treat −999 as missing' }).click(); expect(await val(page, 'tt1')).toBe('12, 14, NA, 18'); await expect(n).toHaveText('Read: 3 values.');
  await page.evaluate(() => slOpen('anova')); await page.fill('#anovaGroups', 'A: 3, 4, -99\nB: 5, -99.0, 7'); await page.locator('#pbn_anovaGroups button').click(); expect(await val(page, 'anovaGroups')).toBe('A: 3, 4, NA\nB: 5, NA, 7');
  expect(await page.evaluate(() => [fcMissText('-120.5, -99, -101', 'list'), fcMissText('-3, -99, 5', 'list').n, fcMissText('500, 3000, -99', 'list').n, fcMissText('x,y\n1,-999\n2,5\n3,6\n-999.5,7', 'table').text])).toEqual([null, 1, 1, 'x,y\n1,NA\n2,5\n3,6\n-999.5,7']);
});

test('an imported file: types are recognised and corrected; cells change only when the user asks', async ({ app }) => {
  const { page } = app; const csv = 'Code,Date,Height,Depth,Kind\n007,2026-05-01,12.5,-999,Neem\n008,2026-05-02,13,4,Sal\n009,2026-05-03,NA,5,Neem\n010,2026-05-04,14,6,Sal\n011,2026-05-05,15,7,Sal\n012,2026-05-06,16,8,Sal\n013,2026-05-07,abc,9,Sal\n';
  const load = () => page.evaluate(csv => { go('data'); importCSV({ target: { files: [new File([csv], 'trees.csv', { type: 'text/csv' })], value: '' } }); }, csv), last = () => page.evaluate(() => { const d = state.datasets.at(-1); return { types: d.columns.map(c => d.schema[c].type), rows: d.rows.map(r => r.join('|')) }; });
  await load(); await expect(form(page)).toContainText('Your file is imported'); await expect(form(page)).toContainText('1 cell not a number: “abc”'); await expect(form(page)).toContainText('−999 in 1 cell'); await page.keyboard.press('Escape');
  const a = await last(); expect(a.types).toEqual(['text', 'date', 'number', 'number', 'text']); expect(a.rows[0]).toBe('007|2026-05-01|12.5|-999|Neem'); expect(a.rows[2]).toContain('NA');
  await load(); await form(page).getByLabel('Type of Kind').selectOption('categorical'); await form(page).locator('[data-dmm="3"]').check(); await form(page).getByRole('button', { name: 'Use these types' }).click(); const b = await last(); expect(b.types[4]).toBe('categorical'); expect(b.rows[0]).toBe('007|2026-05-01|12.5||Neem'); expect(b.rows[2]).toContain('NA'); await expect(page.locator('#content')).toContainText('trees');
});

test('incidence table: an infinite cell is refused by the page, with its row', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('biology'); bioSetTab('incidence'); }); const u = page.locator('#bioBody > .tlunit').first(); await u.getByRole('button', { name: 'Use example data' }).click(); const t = u.locator('.slform textarea').first(); await t.fill((await t.inputValue()).replace(/\d+\s*$/, 'Infinity')); await u.locator('button.main').first().click(); await expect(u).toContainText('contains a non-numeric or negative value');
});

test('life table: a missing number of daughters is not counted as 0', async ({ app }) => {
  const { page } = app; const out = page.locator('#ltOut'), run = t => page.evaluate(t => { go('biology'); bioSetTab('population'); const e = document.querySelector('[data-bio="ltText"]') || document.getElementById('bta_ltText'); e.value = t; e.dispatchEvent(new Event('input', { bubbles: true })); ltRun(); }, t);
  await run('0, 100, 0\n1, 50, 1\n2, 20,\n3, 5, 1'); await expect(out).toContainText('missing for age 2'); await run('0, 100, 0\n1, 50, 1\n2, 20, 0\n3, 5, 1'); await expect(out).toContainText('daughters'); await expect(out).not.toContainText('missing'); await run('0, 100\n1, 50\n2, 20'); await expect(out).not.toContainText('missing');
});

test('an Excel sheet: the list of types opens after the sheet was chosen', async ({ app }) => {
  const { page } = app; await page.evaluate(async () => { go('data'); await ensureXLSX(); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Plot', 'Manure', 'Height'], ['P1', 'None', 25], ['P2', 'Dung', 31], ['P3', 'Dung', -999], ['P4', 'None', 22]]), 'Plots'); dmImportExcel(new File([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], 'plots.xlsx')); });
  await expect(form(page)).toContainText('Import an Excel sheet'); await form(page).locator('button[type=submit]').click(); await expect(form(page)).toContainText('Your file is imported'); await expect(form(page).getByLabel('Type of Height')).toHaveValue('number'); await form(page).locator('[data-dmm]').check(); await form(page).getByRole('button', { name: 'Use these types' }).click();
  await expect(form(page)).toHaveCount(0); expect(await page.evaluate(() => { const d = state.datasets.at(-1); return [d.rows.map(r => r[2]), d.columns.map(c => d.schema[c].type)]; })).toEqual([[25, 31, '', 22], ['text', 'text', 'number']]);
});
