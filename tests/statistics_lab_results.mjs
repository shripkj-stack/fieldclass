// The result of an everyday test (v1.69, src/js/statistics/engine/1140): the sentence must say what the numbers say,
// typed names must be escaped, and the pictures must hold every value. Run in Node with the engine files alone.
import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url), ctx = { console, document: undefined };
vm.createContext(ctx);
const engine = fs.readFileSync(new URL('tools/manifest.txt', root), 'utf8').split('\n').map(l => l.trim()).filter(l => /\/engine\/.*\.js$/.test(l));
for (const f of engine) try { vm.runInContext(fs.readFileSync(new URL(f.startsWith('src/') ? f : 'src/' + f, root), 'utf8'), ctx); } catch (e) { throw new Error(`${f}: ${e.message}`); }
const $ = code => vm.runInContext(code, ctx);
let n = 0; const t = (name, fn) => { try { fn(); n++; } catch (e) { e.message = `${name}: ${e.message}`; throw e; } };
const text = s => s.replace(/<[^>]*>/g, ' ');

t('two groups: the higher one is named', () => {
  const r = $(`slTwo(12,9,0.003,{l1:'Pond',l2:'Canal',stat:'Mean',measure:'eggs',lo:1,hi:5})`);
  assert.match(r.h, /^Mean eggs was higher for Pond \(12\.0\) than for Canal \(9\.00\)\.$/); assert.match(r.m, /statistically significant/); assert.match(r.m, /Pond minus Canal/);
  assert.match($(`slTwo(9,12,0.003,{l1:'Pond',l2:'Canal',stat:'Mean'})`).h, /^The mean was higher for Canal/);
});
t('two groups, p of 0.05 or more: no claim of a difference or of equality', () => {
  for (const p of [0.05, 0.4, 1]) { const r = $(`slTwo(12,9,${p},{l1:'A',l2:'B',stat:'Mean'})`); assert.doesNotMatch(r.h, /higher|lower/); assert.match(r.h, /did not differ clearly/); assert.match(r.m, /not statistically significant/); assert.match(r.m, /does not show that they are equal/); }
});
t('a rank test follows the ranks when the medians are equal or point the other way', () => {
  assert.equal($(`slTwo(5,5,0.01,{l1:'A',l2:'B',stat:'Median',dir:-1})`).h, 'Values tended to be higher for B than for A.');
  assert.equal($(`slTwo(6,5,0.01,{l1:'A',l2:'B',stat:'Median',dir:-1})`).h, 'Values tended to be higher for B than for A.');
  assert.match($(`slTwo(6,5,0.01,{l1:'A',l2:'B',stat:'Median',dir:1})`).h, /^The median was higher for A \(6/);
});
t('several groups: the lowest and the highest', () => {
  assert.match($(`slGroups(['a','b','c'],[5,9,2],0.001,'Mean','')`).h, /from 2\.00 \(c\) to 9\.00 \(b\)/);
  assert.match($(`slGroups(['a','b','c'],[5,9,2],0.2,'Mean','')`).h, /did not differ clearly/);
});
t('correlation: direction, strength and no claim of cause', () => {
  const up = $(`slCorr(0.8,0.001,'linear','Depth','Larvae')`), down = $(`slCorr(-0.45,0.01,'linear','Depth','Larvae')`), none = $(`slCorr(0.1,0.6,'linear','Depth','Larvae')`);
  assert.match(up.h, /Larvae tended to increase as Depth increased: a strong positive/); assert.match(up.m, /does not show that one causes/);
  assert.match(down.h, /decrease as Depth increased: a moderate negative/); assert.match(none.h, /No clear linear relationship/); assert.match(none.m, /does not show that there is none/);
});
t('typed names are escaped in the sentence and in every picture', () => {
  const x = `'<img src=x onerror=1>'`;
  const all = [$(`JSON.stringify(slTwo(1,2,0.01,{l1:${x},l2:${x},stat:'Mean',measure:${x},lo:1,hi:2}))`), $(`JSON.stringify(slGroups([${x},'b'],[1,2],0.01,'Mean',${x}))`), $(`JSON.stringify(slCorr(.5,.01,'linear',${x},${x}))`),
    $(`slDots([slMeanCI(${x},[1,2,3])],${x})`), $(`slPairs([1,2],[3,4],${x},${x},${x})`), $(`slScatter([1,2,3],[3,4,6],${x},${x},[1,1],${x})`), $(`slBars([{label:${x},v:[1,2]}],[${x},${x}],${x})`)];
  for (const s of all) assert.ok(!s.includes('<img'), s.slice(0, 200));
});
t('pictures hold every value and only finite positions', () => {
  const d = $(`slDots([slMeanCI('a',[1,2,3,4]),slMeanCI('b',[5])],'x')`); assert.equal((d.match(/fill-opacity="\.45"/g) || []).length, 5);
  const s = $(`slScatter([1,2,3,4],[2,2,2,2],'x','y',[2,0],'z')`); assert.equal((s.match(/fill-opacity="\.6"/g) || []).length, 4);
  for (const g of [d, s, $(`slDots([slMedianIQR('a',[3,3,3])],'x')`), $(`slBars([{label:'a',v:[0,0]}],['p','q'],'x')`), $(`slPairs([1,1],[1,1],'a','b','x')`)]) { assert.doesNotMatch(g, /NaN|Infinity|undefined/); for (const m of g.matchAll(/ (?:cy|y)="(-?[\d.]+)"/g)) assert.ok(+m[1] >= -1 && +m[1] <= 291, m[0]); }
});
t('the interval column appears only when a row has an interval', () => {
  assert.match($(`slTable([['t','2'],['d','1','0 to 2']])`), /95% interval/); assert.doesNotMatch($(`slTable([['t','2']])`), /interval/);
  assert.match(text($(`slResultHTML({title:'T',h:'H',rows:[['t','2']]})`)), /T\s+H\s+Statistic/);
});
t('exact p-values with ties agree with counting every arrangement', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-12, `${a} / ${b}`), sum = a => a.reduce((x, y) => x + y, 0);
  const tail = (all, w) => Math.min(1, 2 * Math.min(all.filter(v => v <= w + 1e-9).length, all.filter(v => v >= w - 1e-9).length) / all.length);
  let seed = 7; const rnd = k => (seed = (seed * 48271) % 2147483647) % k;
  for (let run = 0; run < 25; run++) {
    const nx = 2 + rnd(4), ny = 2 + rnd(4), x = Array.from({ length: nx }, () => rnd(5)), y = Array.from({ length: ny }, () => rnd(5)), all = [...x, ...y], rk = v => all.filter(u => u < v).length + (all.filter(u => u === v).length + 1) / 2, r = all.map(rk), S = [];
    for (let m = 0; m < 2 ** all.length; m++) { const pick = r.filter((_, i) => m >> i & 1); if (pick.length === nx) S.push(sum(pick)); }
    near($(`exactRankSumTies(${JSON.stringify(r)},${nx})`), tail(S, sum(r.slice(0, nx))));
    const pos = r.map(() => rnd(2) === 1), V = []; for (let m = 0; m < 2 ** r.length; m++) V.push(sum(r.filter((_, i) => m >> i & 1)));
    near($(`exactSignedRankTies(${JSON.stringify(r)},${JSON.stringify(pos)})`), tail(V, sum(r.filter((_, i) => pos[i]))));
  }
  // the two examples, as R 4.6.2 prints them
  assert.equal($(`statMannWhitney([42,38,51,47,35,44,49,40,46,39],[31,36,28,33,40,29,34,30,37,32],'exact').p`).toFixed(10), '0.0002273269');
  assert.equal($(`statSignedRank([14,9,22,17,11,25,8,19,13,16],[21,12,30,19,18,33,10,27,15,24],'exact').p`), 0.001953125);
  // without ties nothing changes
  assert.equal($(`statMannWhitney([1,2,3,4],[5,6,7,9],'exact').p`), $(`statMannWhitney([1,2,3,4],[5,6,7,9]).p`));
});
console.log(`Statistics Lab results: ${n} checks of the sentences, the escaping and the pictures passed.`);
