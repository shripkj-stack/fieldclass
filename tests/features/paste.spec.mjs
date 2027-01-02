// v1.76: cells copied from a spreadsheet can be pasted into every data box, with headings, thousands and two columns at once.
import { test, expect } from './_app.mjs';
// what Excel puts on the clipboard: text with tabs, and HTML
const paste = (page, sel, rows, o = {}) => page.evaluate(([sel, rows, o]) => { const t = document.querySelector(sel); t.focus(); if (o.over) t.select(); const d = new DataTransfer(); d.setData('text/plain', rows.map(r => [].concat(r).join('\t')).join('\r\n') + '\r\n'); if (!o.plain) d.setData('text/html', '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><table></table></html>'); const e = new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true }); t.dispatchEvent(e); return e.defaultPrevented; }, [sel, rows, o]);
const val = (page, id) => page.evaluate(id => document.getElementById(id).value, id), note = (page, id) => page.locator('#pbn_' + id);

test('every example gives the same result when it is pasted as cells, with or without a heading row', async ({ app }) => {
  test.setTimeout(400_000); const { page } = app; const bad = [];
  const units = await page.evaluate(() => [...SL_PAGES.map(x => ['stats', x[0], 0]), ...BIO_TABS.flatMap(([k]) => { go('biology'); bioSetTab(k); return [...document.querySelectorAll('#bioBody > .tlunit')].map((u, i) => u.querySelector('.slform:not(.brform) textarea') && !u.querySelector('.brform') ? ['biology', k, i] : null).filter(Boolean); })]);
  expect(units.length).toBeGreaterThan(30);
  for (const [p, k, i] of units) { const out = [];
    for (const mode of ['', 'cells', 'heading']) {
      await page.evaluate(([p, k, i]) => { go('home'); RS_SL = null; go(p); if (p === 'stats') slOpen(k); else { bioSetTab(k); tlShow(i); } window.unit = () => p === 'stats' ? document.querySelector(`[data-sl="${k}"]`) : document.querySelectorAll('#bioBody > .tlunit')[i]; [...unit().querySelectorAll('button')].find(b => /Use example/.test(b.textContent)).click(); }, [p, k, i]); await page.waitForTimeout(250);
      if (mode) await page.evaluate(mode => { const H = ['Name', 'Value', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh'];
        for (const t of unit().querySelectorAll('.slform textarea')) { if (!t.value.trim() || !pbKind(t) || /^#/m.test(t.value)) continue; const K = pbKind(t); let R;
          if (K === 'groups') { const G = t.value.split('\n').map(l => l.split(':')); const V = G.map(g => parseNumList(g[1])); R = [G.map(g => g[0]), ...Array.from({ length: Math.max(...V.map(v => v.length)) }, (_, j) => V.map(v => v[j] ?? ''))]; }
          else if (K === 'counts') { R = pbCounts(t.value).M; if (mode === 'heading') R = [['', ...R[0].map((_, j) => 'Kind ' + 'ABCDE'[j])], ...R.map((r, j) => ['Row ' + 'ABCDE'[j], ...r])]; }
          else if (K === 'list') { R = numTokens(t.value).map(v => [v]); if (mode === 'heading') R.unshift(['Plot 1']); }
          else { R = t.value.split('\n').filter(l => l.trim()).map(l => l.split(/\t|,|;/).map(x => x.trim())); if (mode === 'heading' && !R[0].slice(1).every(x => !pbIsNum(x))) R.unshift(R[0].map((_, j) => H[j] || 'More')); }
          t.focus(); t.select(); const d = new DataTransfer(); d.setData('text/plain', R.map(r => r.join('\t')).join('\r\n') + '\r\n'); d.setData('text/html', '<table></table>'); t.dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); } }, mode);
      await page.evaluate(() => unit().querySelector('button.main')?.click()); await page.waitForTimeout(450); await page.waitForFunction(() => !document.querySelector('.fcbusy [role=status] button'));
      out.push(await page.evaluate(() => { const o = unit().querySelector('.slout'); return ((o.querySelector('.slmain') || o).innerText).replace(/\s+/g, ' ').slice(0, 200); })); }
    if (k !== 'units' && (out[1] !== out[0] || out[2] !== out[0])) bad.push([k + i, ...out].join('\n   ')); }
  expect(bad.join('\n')).toBe('');
});

test('lists: thousands, headings with a number, and the note', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('stats'); slOpen('desc'); }); await expect(note(page, 'statvals')).toHaveText('Copy the cells in Excel and paste them here (Ctrl+V).');
  await paste(page, '#statvals', ['Plot 1', '1,234', '2,500', '980', '1,02,300']); expect(await page.evaluate(() => parseNums('statvals'))).toEqual([1234, 2500, 980, 102300]); await expect(note(page, 'statvals')).toHaveText('Read: 4 values, without the heading “Plot 1”.');
  await paste(page, '#statvals', ['12,5', '13,25', '0,125'], { over: true }); expect(await page.evaluate(() => parseNums('statvals'))).toEqual([12.5, 13.25, .125]);
  await page.fill('#statvals', '1,234\n2,500'); await expect(note(page, 'statvals')).toContainText('write 1,234 as 1234'); await page.fill('#statvals', '12, <b>x</b>, 14'); await expect(note(page, 'statvals')).toContainText('Not numbers: “<b>x</b>”');
  expect(await paste(page, '#statvals', ['5, 6'], { plain: true })).toBe(false); // ordinary text is pasted by the browser
});

test('two columns fill both boxes; wrong tables are refused with a reason', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('stats'); slOpen('two'); });
  await paste(page, '#tt1', [['Compost', 'Cow dung'], [12, 9], [14, 11], [15, '']]); expect([await val(page, 'tt1'), await val(page, 'tt2'), await val(page, 'sl_two_a'), await val(page, 'sl_two_b')]).toEqual(['12\n14\n15', '9\n11', 'Compost', 'Cow dung']);
  await page.locator('[data-sl=two]').getByRole('button', { name: 'Reset' }).click(); await paste(page, '#tt1', [['Site', 'Height'], ['North', 3], ['South', 5], ['North', 4], ['South', 7]]); expect([await val(page, 'tt1'), await val(page, 'tt2'), await val(page, 'sl_two_b')]).toEqual(['3\n4', '5\n7', 'South']);
  await paste(page, '#tt1', [['A', 1], ['B', 2], ['C', 3]]); await expect(page.locator('#appMsg')).toContainText('3 different names'); await page.keyboard.press('Escape'); await paste(page, "#tt1", [[1, 2, 3], [4, 5, 6]]); await expect(page.locator("#tModal")).toContainText("Which columns do you want to use?"); await page.keyboard.press("Escape"); expect(await val(page, 'tt1')).toBe('3\n4');
  await page.evaluate(() => slOpen('paired')); await paste(page, '#pr1', [['Before', 'After'], [5, 6], ['', 7], [8, 9]]); expect(await page.evaluate(() => [parseNums('pr1'), parseNums('pr2')])).toEqual([[5, 8], [6, 9]]);
});

test('groups in two columns, group and value, one group in a row; counts with names', async ({ app }) => {
  const { page } = app; const G = async rows => { await paste(page, '#anovaGroups', rows, { over: true }); return val(page, 'anovaGroups'); }; await page.evaluate(() => { go('stats'); slOpen('anova'); });
  expect(await G([['Compost', 'Dung'], [12, 14], [13, 16]])).toBe('Compost: 12, 13\nDung: 14, 16'); expect(await G([['Plot', 'Yield'], ['A', 3], ['A', 4], ['B', 5]])).toBe('A: 3, 4\nB: 5'); expect(await G([['Site: 1', 2, 3], ['Site: 2', 4, 5]])).toBe('Site 1: 2, 3\nSite 2: 4, 5'); expect(await G([['Block', 'N', 'P'], ['I', '1,200', 3], ['II', 4, 5]])).toBe('N: 1200, 4\nP: 3, 5'); await expect(note(page, 'anovaGroups')).toHaveText('Read: 2 groups: N (2), P (2).');
  await page.evaluate(() => slOpen('chi')); await paste(page, '#chiTable', [['', 'Tree', 'Pole'], ['Crow', '1,012', 4], ['Myna', 3, 9]]); expect([await val(page, 'chiTable'), await val(page, 'sl_chi_r'), await val(page, 'sl_chi_c')]).toEqual(['1012, 4; 3, 9', 'Crow; Myna', 'Tree; Pole']); await expect(note(page, 'chiTable')).toHaveText('Read: 2 rows and 2 columns of counts.');
  await page.fill('#chiTable', '20 15\n10 25'); expect(await page.evaluate(() => tgParseTable('chiTable'))).toEqual([[20, 15], [10, 25]]);
});

test('tables: empty corner, thousands, commas in names, cells that are not numbers', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('biology'); bioSetTab('network'); }); await paste(page, '#bta_niText', [['', 'Fig, wild', 'Neem'], ['Myna, common', '1,200', 3], ['Koel', 4, 0], ['Crow', 2, 6]]); await page.getByRole('button', { name: 'Analyse the network' }).click();
  await expect.poll(() => page.evaluate(() => NI.res && JSON.stringify([NI.res.rows, NI.res.cols, NI.res.W[0]]))).toBe('[["Myna, common","Koel","Crow"],["Fig, wild","Neem"],[1200,3]]'); await expect(note(page, 'bta_niText')).toHaveText('Read: 3 rows and 3 columns, and the headings.');
  await page.evaluate(() => bioSetTab('diversity')); await paste(page, '#bta_divText', [['Species', 'Plot 1'], ['Tiger', 3], ['Gaur', 5]]); expect(await page.evaluate(() => parseAbundance(document.getElementById('bta_divText').value).items.map(x => [x.name, x.count]))).toEqual([['Tiger', 3], ['Gaur', 5]]);
  await page.evaluate(() => bioSetTab('feeding')); await paste(page, '#bta_frText', [['offered', 'eaten'], [2, 1], [4, '<2'], [8, 5], [16, 9], [32, 11], [64, 15]]); await expect(note(page, 'bta_frText')).toContainText('Not numbers: “<2”');
});

test('a table with an empty top-left cell, or without one, keeps every column under its own name', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(() => {
    const body = 'Shorea\t12\t3\t0\nMadhuca\t2\t9\t4\nTerminalia\t0\t5\t11', H = 'Apis\tBombus\tXylocopa\n';
    const o = t => { const T = occTable(t); return [T.cols.join(), T.names.join(), T.vals.map(r => r.join()).join('|')].join(' / '); };
    const m = t => { const M = msParseComm(t, 'sites'); return [M.species.join(), M.sites.join(), M.X.map(r => r.join()).join('|')].join(' / '); };
    return { named: o('Plant\t' + H + body), empty: o('\t' + H + body), none: o(H + body), blankColumn: o(('\tPlant\t' + H + body).split('\n').map((l, i) => i ? '\t' + l : l).join('\n')), commas: o((',' + H + body).replace(/\t/g, ',')),
      many: m('\t' + H + body), manyNone: m(H + body), site: occTable('Site\tA\tB\na\t1\t0\t5\nb\t0\t1\t6').cols.join(), gaps: occTable('\tA\tB\tC\na\t1\t0\t\nb\t0\t1\t1').vals.map(r => r.map(v => v ?? 'NA').join()).join('|'), plain: occTable('a\t1\t0\nb\t0\t1').cols.join() };
  });
  const good = 'Apis,Bombus,Xylocopa / Shorea,Madhuca,Terminalia / 12,3,0|2,9,4|0,5,11';
  for (const k of ['named', 'empty', 'none', 'blankColumn', 'commas', 'many', 'manyNone']) expect(r[k], k).toBe(good);
  expect(r.site, 'a column of notes without a heading is not a shift').toBe('A,B');
  expect(r.gaps).toBe('1,0,NA|0,1,1'); expect(r.plain).toBe('V1,V2');
});
