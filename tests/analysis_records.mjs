// Analysis records and dataset versions (v1.64): engine/1121-analysis-records.js, run in Node.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ROOT = new URL('../', import.meta.url);
const ctx = vm.createContext({});
const f = 'src/js/platform/engine/1121-analysis-records.js';
vm.runInContext(fs.readFileSync(new URL(f, ROOT), 'utf8'), ctx, { filename: f });
// results come back through JSON so that arrays and objects compare as plain values outside the VM
const run = (code, vars = {}) => { Object.assign(ctx, vars); const r = vm.runInContext(code, ctx); return r === undefined ? r : JSON.parse(JSON.stringify(r)); };
const checks = [];
const t = (name, fn) => { fn(); checks.push(name); };
const ds = (id, rows) => ({ id, name: 'Eggs ' + id, columns: ['Plant', 'Eggs'], rows });

t('fingerprints', () => {
  const h = run('fcHash("abc")');
  assert.match(h, /^[0-9a-f]{16}$/);
  assert.equal(run('fcHash("abc")'), h, 'the same text gives the same fingerprint');
  assert.notEqual(run('fcHash("abd")'), h);
  const a = ds(1, [['E', '3'], ['F', '5']]);
  assert.equal(run('fcDsHash(a)', { a }), run('fcDsHash(b)', { b: { ...a, name: 'renamed', description: 'x', schema: { Eggs: { type: 'number' } } } }), 'name, description and variable settings are not content');
  assert.notEqual(run('fcDsHash(a)', { a }), run('fcDsHash(b)', { b: ds(1, [['E', '3'], ['F', '6']]) }), 'one changed value is a change');
});
t('dataset versions', () => {
  let V = [];
  const step = (d, at) => { const r = run('fcDsVersionStep(V,d,at)', { V, d, at }); V = r.versions; return r; };
  const d = ds(7, [['E', '3']]);
  let r = step(d, 1); assert.equal(r.added, true); assert.equal(r.entry.v, 1); assert.ok(r.entry.snap, 'a small dataset keeps a copy');
  r = step(d, 2); assert.equal(r.added, false, 'unchanged data: no new version'); assert.equal(V.length, 1);
  d.rows.push(['F', '4']); r = step(d, 3); assert.equal(r.entry.v, 2); assert.equal(r.entry.rows, 2);
  assert.deepEqual(V[0].snap.rows, [['E', '3']], 'the copy is the data as they were, not a reference to the dataset');
  for (let i = 0; i < 4; i++) { d.rows.push(['S', String(i)]); step(d, 10 + i); }
  assert.equal(V.length, 6); assert.equal(V.filter(v => v.snap).length, 3, 'only the newest three versions keep a copy');
  assert.deepEqual(V.filter(v => v.snap).map(v => v.v), [4, 5, 6]);
  assert.ok(V.every(v => v.hash), 'every version keeps its fingerprint');
  step(ds(8, [['x', '1']]), 20); assert.equal(run('fcDsVersionsOf(V,8).length', { V }), 1, 'versions are counted per dataset');
  const big = ds(9, Array.from({ length: 140000 }, (_, i) => ['Plant' + i, String(i)]));
  r = step(big, 30); assert.equal(r.entry.snap, undefined, 'a dataset larger than 2 MB keeps its fingerprint only');
});
t('analysis records', () => {
  const spec = { title: 'Welch t-test', kind: 'ttest', checks: [['t', 'r$statistic', 2.5], ['p', 'r$p.value', 0.03], ['note', 'x', 'text']], methods: { text: 'A Welch t-test was used.' } };
  const data = { ds: 7, name: 'Eggs 7', v: 2, hash: 'h2', how: 'loaded' };
  const rec = run('fcAnalysisMake({id:"a1",at:1,kind:"ttest",spec,methods:["t-test-two-sample","descriptive","descriptive"],data})', { spec, data });
  assert.deepEqual(rec.methods, ['t-test-two-sample', 'descriptive']);
  assert.deepEqual(rec.results, [['t', 2.5], ['p', 0.03]], 'only numeric results are key results');
  assert.equal(rec.methodsText, 'A Welch t-test was used.'); assert.deepEqual(rec.spec, spec, 'the inputs are kept for the R script');
  let L = run('fcAnalysisAdd([],rec)', { rec });
  L = run('fcAnalysisAdd(L,{...rec,id:"a2",at:2})', { L });
  assert.equal(L.length, 1, 'the same analysis on the same data again only updates the record'); assert.equal(L[0].at, 2); assert.equal(L[0].runs, 2);
  L = run('fcAnalysisAdd(L,{...rec,id:"a3",at:3,data:{...rec.data,v:3,hash:"h3"}})', { L });
  assert.equal(L.length, 2, 'on new data it is a new record');
  for (let i = 0; i < 205; i++) L = run('fcAnalysisAdd(L,{...rec,id:"b"+i,at:10+i,specHash:"s"+i})', { L, i });
  assert.equal(L.length, 200, 'the newest 200 are kept'); assert.equal(L[199].id, 'b204');
  const huge = { title: 'Huge', checks: [], x: 'y'.repeat(400000) };
  assert.equal(run('fcAnalysisMake({id:"h",at:1,kind:"k",spec:huge}).spec', { huge }), null, 'inputs too large to keep');
});
t('where the data stand now', () => {
  const st = (data, now) => run('fcAnalysisStatus({data},now).code', { data, now });
  assert.equal(st(null, undefined), 'typed');
  assert.equal(st({ ds: 1, hash: 'a', how: 'loaded' }, 'a'), 'same');
  assert.equal(st({ ds: 1, hash: 'a', how: 'used' }, 'b'), 'changed');
  assert.equal(st({ ds: 1, hash: 'a', how: 'loaded' }, null), 'gone');
  assert.equal(st({ ds: 1, hash: 'a', how: 'edited' }, 'a'), 'edited');
  assert.equal(st({ ds: 'meta', hash: 'a', how: 'meta' }, 'b'), 'changed');
});
console.log(`Analysis records: ${checks.length} groups of checks pass (${checks.join('; ')}).`);
