// v1.66: the multiple-testing safeguard. Holm and Benjamini-Hochberg agree with R's p.adjust() (values from R 4.3.3,
// with a tie), the family-wise error is 1 - 0.95^m, and the tests counted are exactly those on the same dataset version.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/js/platform/engine/1126-multiple-testing.js'), 'utf8'), ctx);
const R = { p: [0.01, 0.04, 0.03, 0.005, 0.2, 0.04], holm: [0.05, 0.12, 0.12, 0.03, 0.2, 0.12], BH: [0.03, 0.048, 0.048, 0.03, 0.2, 0.048], fw: 0.264908109375 };
const fail = []; const near = (a, b) => Math.abs(a - b) < 1e-12;
for (const m of ['holm', 'BH']) { const a = vm.runInContext(`fcPAdjust(${JSON.stringify(R.p)},'${m}')`, ctx); if (!a.every((v, i) => near(v, R[m][i]))) fail.push(`${m}: ${a} vs R ${R[m]}`) }
if (!near(vm.runInContext('fcFamilyError(6)', ctx), R.fw)) fail.push('family-wise error');
const T = 1e-6, chk = p => ({ checks: [['t', 't', 2.1], ['p', 'p', p, T]] });
const recs = [{ id: 'a', at: 1, title: 'A', data: { ds: 'd1', v: 2 }, spec: chk(0.01) }, { id: 'b', at: 2, title: 'B', data: { ds: 'd1', v: 2 }, spec: chk(0.04) },
  { id: 'c', at: 3, title: 'C', data: { ds: 'd1', v: 3 }, spec: chk(0.02) }, { id: 'd', at: 4, title: 'D', data: { ds: 'd2', v: 2 }, spec: chk(0.03) },
  { id: 'e', at: 5, title: 'E', data: { ds: 'd1', v: 2 }, spec: { checks: [['mean', 'm', 4]] } }, { id: 'f', at: 6, title: 'F', data: { ds: 'd1', v: 2 }, spec: chk(0.5) }];
ctx.recs = recs; const got = vm.runInContext(`fcTestsOnSameData(recs,recs[5],${T}).map(t=>t.id).join('')`, ctx);
if (got !== 'abf') fail.push(`tests on the same dataset version: ${got}, expected abf`);
if (vm.runInContext(`fcTestsOnSameData(recs,{data:null},${T}).length`, ctx) !== 0) fail.push('an analysis without a dataset counts no tests');
const s = vm.runInContext(`fcMultSentence(fcTestsOnSameData(recs,recs[5],${T}),'holm')`, ctx);
if (!/3 hypothesis tests/.test(s) || !/Holm/.test(s)) fail.push('methods sentence: ' + s);
if (fail.length) { console.log(fail.join('\n')); process.exit(1) }
console.log('Multiple testing: Holm and Benjamini–Hochberg agree with R p.adjust(); tests are counted per dataset version.');
