// v1.56 Data visualisation: every chart type draws its example; awkward data give a message, not an error;
// names and values are never run as HTML.
import { test, expect } from './_app.mjs';

const TYPES = ['hist', 'violin', 'scatter', 'line', 'bar', 'qq', 'corr', 'heat'];
const X = '<img src=x onerror="window.__x=1">';

test('each chart type draws its example with a figure legend', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => go('dataviz'));
  for (const t of TYPES) {
    await page.evaluate(t => dvSetType(t), t);
    await expect(page.locator('#dvFig svg'), t).toHaveCount(1);
    expect(await page.evaluate(() => document.querySelector('#dvOut .empty')?.textContent || ''), t).toBe('');
    expect((await page.evaluate(() => DV.res && DV.res.caption)).length, t + ' caption').toBeGreaterThan(20);
  }
});

const CASES = [
  ['paste: one row', { src: 'paste', text: 'a\tb\n1\t2', type: 'scatter', x: 'a', y: 'b' }],
  ['paste: empty', { src: 'paste', text: '', type: 'hist', x: 'a' }],
  ['decimal commas and semicolons', { src: 'paste', text: 'x;y\n1,5;2\n2,5;3\n3,5;3,9\n4,1;5', type: 'scatter', x: 'x', y: 'y', fit: 'lm', stats: true }],
  ['violin with a constant group', { src: 'paste', text: 'v\tg\n5\tA\n5\tA\n5\tA\n6\tB\n7\tB\n8\tB', type: 'violin', y: 'v', g: 'g', style: 'violinpts' }],
  ['histogram FD with an outlier', { src: 'paste', text: 'v\n1\n2\n3\n4\n1000000', type: 'hist', x: 'v', rule: 'fd' }],
  ['Q-Q of constant values', { src: 'paste', text: 'v\n3\n3\n3', type: 'qq', y: 'v' }],
  ['log scale with non-positive values', { src: 'paste', text: 'x\ty\n1\t0\n2\t5\n3\t-1', type: 'scatter', x: 'x', y: 'y', logy: true }],
  ['bar with 80 categories', { src: 'paste', text: 'c\n' + Array.from({ length: 80 }, (_, i) => 'cat' + i).join('\n'), type: 'bar', x: 'c' }],
  ['line with dates', { src: 'paste', text: 'd\tv\n2026-01-05\t3\n2026-02-10\t5\n2026-03-01\t4\n2026-01-05\t4', type: 'line', x: 'd', y: 'v', err: 'se' }],
  ['HTML in names and values (bar)', { src: 'paste', text: `${X}\t${X}"\n1\t${X}\n2\t${X}\n3\tB`, type: 'bar', x: `${X}"`, g: X, title: X }],
  ['HTML in names (correlation)', { src: 'paste', text: `${X}\tq\n1\t2\n2\t4\n3\t5\n4\t9`, type: 'corr', title: X }],
  ['HTML in names (heatmap)', { src: 'paste', text: `r\t${X}\n${X}\t2\nB\t4\nC\t5`, type: 'heat', hmode: 'wide', rowlab: 'r', hvalues: true }],
];

test('awkward data and HTML in names are handled', async ({ app }) => {
  const { page } = app;
  for (const [label, cfg] of CASES) {
    await page.evaluate(c => { state.dvCfg = Object.assign({}, c); save(); go('dataviz'); }, cfg);
    await page.waitForTimeout(250);
    const drawn = await page.evaluate(() => !!document.querySelector('#dvFig svg') || !!document.querySelector('#dvOut .empty'));
    expect(drawn, label + ': a chart or a message').toBe(true);
  }
  expect(await page.evaluate(() => !!window.__x), 'no HTML ran').toBe(false);
});

test('sample dataset opens in every chart type', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => fcLoadSample());
  await page.waitForTimeout(500);
  const ds = await page.evaluate(() => state.datasets[0].id);
  for (const cfg of [{ type: 'hist', x: 'Eggs_inserted', g: 'Substrate' }, { type: 'scatter', x: 'Temp_C', y: 'Eggs_inserted', g: 'Substrate', fit: 'lm', band: true, stats: true },
    { type: 'line', x: 'Minutes', y: 'Eggs_inserted', g: 'Pond', err: 'ci' }, { type: 'bar', x: 'Substrate', g: 'Pond', arr: 'fill', labels: true }, { type: 'corr', vars: [] },
    { type: 'heat', hmode: 'pivot', pr: 'Pond', pc: 'Substrate', agg: 'mean', pv: 'Eggs_inserted', clr: 'average', clc: 'complete', hvalues: true },
    { type: 'violin', y: 'Temp_C', g: 'Substrate', style: 'density' }, { type: 'qq', y: 'Temp_C', g: '' }]) {
    await page.evaluate(c => { state.dvCfg = c; save(); go('dataviz'); }, { src: 'dataset', ds, ...cfg });
    await expect(page.locator('#dvFig svg'), cfg.type).toHaveCount(1);
  }
});
