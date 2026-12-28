// Storage split (v1.65): engine/1123-workspace-parts.js, run in Node.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ctx = vm.createContext({});
for (const f of ['000a-workspace-schema', '1124-analysis-log', '1123-workspace-parts', '../../research/engine/1194-reviews']) vm.runInContext(fs.readFileSync(new URL(`../src/js/platform/engine/${f}.js`, import.meta.url), 'utf8'), ctx, { filename: f });
const run = (code, vars = {}) => { Object.assign(ctx, vars); const r = vm.runInContext(code, ctx); return r === undefined ? r : JSON.parse(JSON.stringify(r)); };
const st = { projects: [{ id: 1, title: 'A “quoted” ünïcode\n' }], datasets: [], gone: undefined, fn: () => 1, n: 3, s: 'x', _savedAt: 5 };
const parts = run('fcWsParts(st)', { st });
assert.deepEqual(Object.keys(parts), ['projects', 'datasets', 'n', 's', '_savedAt'], 'undefined and functions are skipped, as JSON does');
assert.equal(run('fcWsJoin(p)', { p: parts }), JSON.stringify(st), 'the joined parts are the JSON of the whole workspace');
assert.equal(run('fcWsLength(p)', { p: parts }), JSON.stringify(st).length, 'the length is known without joining');
assert.deepEqual(run('fcWsPlan(null,p)', { p: parts }), { put: Object.keys(parts), del: [] }, 'nothing known: everything is written');
const next = { ...parts, projects: '[]', added: '1' }; delete next.s;
assert.deepEqual(run('fcWsPlan(w,p)', { w: parts, p: next }), { put: ['projects', 'added'], del: ['s'] }, 'only what changed, and what is gone');
assert.deepEqual(run('fcWsPlan(w,w)', { w: parts }), { put: [], del: [] });
const meta = run('fcWsMeta(p,9,"1.65")', { p: parts });
assert.deepEqual(meta, { format: 2, savedAt: 9, appVersion: '1.65', keys: Object.keys(parts) });
const R = run('fcWsRestore(m,g)', { m: meta, g: parts });
assert.deepEqual(R.state, JSON.parse(JSON.stringify(st))); assert.deepEqual([R.missing, R.bad], [[], []]);
const g2 = { ...parts, datasets: '{oops' }; delete g2.n;
const R2 = run('fcWsRestore(m,g)', { m: meta, g: g2 });
assert.deepEqual([R2.missing, R2.bad], [['n'], ['datasets']], 'a missing or damaged part is reported');
assert.equal(R2.state.datasets, undefined, 'and never replaced by an empty one');
// Two windows (v1.77): both copies are combined
const J = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, JSON.stringify(v)]));
const merge = (b, m, t) => { const r = run('fcWsMerge(b,m,t,i=>i+"_copy")', { b: b && J(b), m: J(m), t: J(t) }); r.st = Object.fromEntries(Object.entries(r.parts).map(([k, v]) => [k, JSON.parse(v)])); return r; };
const d = (id, x, name = 'd' + id) => ({ id, name, x });
let q = merge({ datasets: [d(1, 0)] }, { datasets: [d(1, 0), d(2, 0)] }, { datasets: [d(1, 0), d(3, 0)] });
assert.deepEqual(q.st.datasets.map(r => r.id).sort(), [1, 2, 3], 'additions of both windows are kept'); assert.equal(q.added, 1);
q = merge({ datasets: [d(1, 0), d(2, 0), d(3, 0)] }, { datasets: [d(1, 0), d(3, 0)] }, { datasets: [d(2, 0), d(3, 9)] });
assert.deepEqual(q.st.datasets, [d(3, 9)], 'deletions of both windows count, and a change made there is taken');
q = merge({ datasets: [d(1, 0), d(2, 0)] }, { datasets: [d(1, 5)] }, { datasets: [d(2, 7)] });
assert.deepEqual(q.st.datasets.map(r => [r.id, r.x]).sort(), [[1, 5], [2, 7]], 'a record changed on one side and deleted on the other is kept');
q = merge({ datasets: [d(1, 0)] }, { datasets: [d(1, 5)] }, { datasets: [d(1, 7)] });
assert.deepEqual(q.st.datasets, [d(1, 5)], 'changed in both: this version stays in the data (v1.96.1)'); assert.equal(q.copies, 1);
assert.deepEqual(q.st.otherVersions.map(o => [o.list, o.rid, o.label, o.rec]), [['datasets', 1, 'd1', d(1, 7)]], 'and the other one is kept whole, beside the data');
// every kind of list keeps both versions, with or without a name; two windows, and a third that saves later (v1.96.1)
const LISTS = run('FC_WS_LISTS.filter(k=>!FC_WS_AUTO.has(k))'); assert.ok(LISTS.length > 30 && ['questions', 'extractions', 'screening', 'metaStudies', 'robAssessments', 'gradeAssessments', 'quizResults', 'courseTopics', 'teachingSchedule'].every(k => LISTS.includes(k)));
for (const k of LISTS) { const r = x => ({ id: 'a', note: x }), one = merge({ [k]: [r('0')] }, { [k]: [r('A')] }, { [k]: [r('B')] });
  assert.deepEqual([one.st[k].map(x => x.note), one.st.otherVersions.map(o => o.rec.note), one.copies], [['A'], ['B'], 1], k);
  const two = merge({ [k]: [r('0')] }, { [k]: [r('C')] }, one.st); assert.deepEqual([two.st[k].map(x => x.note), two.st.otherVersions.map(o => o.rec.note).sort()], [['C'], ['A', 'B']], k + ', third window');
  assert.deepEqual(merge({ [k]: [r('0')] }, { [k]: [] }, { [k]: [r('B')] }).st[k].map(x => x.note), ['B'], k + ': deleted here, changed there');
  assert.deepEqual(merge({ [k]: [r('0')] }, { [k]: [r('A')] }, { [k]: [] }).st[k].map(x => x.note), ['A'], k + ': changed here, deleted there');
  assert.equal(merge(null, { [k]: [r('A')] }, { [k]: [r('B')] }).st.otherVersions.length, 1, k + ': also when the start is not known'); }
q = merge({ questions: [{ id: 1, a: 1, updated: 1 }] }, { questions: [{ id: 1, a: 1, updated: 2 }] }, { questions: [{ id: 1, a: 1, updated: 3 }] }); assert.equal(q.st.otherVersions, undefined, 'only the time differs: nothing to compare');
q = merge({ examWorking: { t: 0 } }, { examWorking: { t: 1 } }, { examWorking: { t: 2 } }); assert.deepEqual([q.st.examWorking, q.st.otherVersions[0].rec], [{ t: 1 }, { t: 2 }], 'the paper being written');
// a dataset: values in one window and the description in the other go together; two changes of the table do not
const D = o => ({ datasets: [{ id: 1, name: 'n', columns: ['x'], rows: [['1']], ...o }] });
q = merge(D({}), D({ rows: [['2']] }), D({ description: 'pond' })); assert.deepEqual([q.st.datasets, q.st.otherVersions], [D({ rows: [['2']], description: 'pond' }).datasets, undefined]);
q = merge(D({}), D({ rows: [['2']] }), D({ columns: ['y'] })); assert.deepEqual([q.st.datasets, q.st.otherVersions.length], [D({ rows: [['2']] }).datasets, 1]);
// a page that completes an old record is no second version: the text of the other window is taken
q = merge({ questions: [{ id: 1, answer: 'old' }] }, { questions: [{ id: 1, answer: 'old', bloom: '' }] }, { questions: [{ id: 1, answer: 'new' }] }); assert.deepEqual([q.st.questions, q.st.otherVersions], [[{ id: 1, answer: 'new', bloom: '' }], undefined]);
q = merge({ questions: [{ id: 1, answer: 'old' }] }, { questions: [{ id: 1, answer: 'new' }] }, { questions: [{ id: 1, answer: 'old', bloom: '' }] }); assert.deepEqual([q.st.questions, q.st.otherVersions], [[{ id: 1, answer: 'new', bloom: '' }], undefined]);
// an effect and its variance are never mixed from two windows
q = merge({ metaStudies: [{ id: 1, yi: 1, vi: 1 }] }, { metaStudies: [{ id: 1, yi: 2, vi: 1 }] }, { metaStudies: [{ id: 1, yi: 1, vi: 9 }] }); assert.deepEqual(q.st.metaStudies, [{ id: 1, yi: 2, vi: 1 }]); assert.equal(q.st.otherVersions.length, 1);
// a review that is not open keeps its own versions, with the review they belong to
q = merge({ reviewId: 'r2', reviews: [{ id: 'main', title: 'M', data: { extractions: [{ id: 5, n: 1 }] } }, { id: 'r2', title: 'R' }] }, { reviewId: 'r2', reviews: [{ id: 'main', title: 'M', data: { extractions: [{ id: 5, n: 2 }] } }, { id: 'r2', title: 'R' }] }, { reviewId: 'r2', reviews: [{ id: 'main', title: 'M', data: { extractions: [{ id: 5, n: 3 }] } }, { id: 'r2', title: 'R' }] });
assert.deepEqual([q.st.reviews[0].data.extractions, q.st.otherVersions.map(o => [o.list, o.rid, o.rec.n])], [[{ id: 5, n: 2 }], [['extractions', 5, 3]]]);
q = merge(null, { datasets: [d(1, 0)] }, { datasets: [d(2, 0)], tasks: [{ id: 9, title: 't' }] });
assert.equal(q.st.datasets.length, 2, 'nothing is known of the start: nothing counts as deleted'); assert.equal(q.st.tasks.length, 1);
q = merge({ dvCfg: { a: 1, b: 1 }, profile: { name: '' } }, { dvCfg: { a: 2, b: 1 }, profile: { name: '' } }, { dvCfg: { a: 1, b: 3 }, profile: { name: 'P' } });
assert.deepEqual(q.st, { dvCfg: { a: 2, b: 3 }, profile: { name: 'P' } }, 'settings are combined choice by choice');
q = merge({ dataQualityLogs: [{ t: 1 }] }, { dataQualityLogs: [{ t: 1 }, { t: 2 }] }, { dataQualityLogs: [{ t: 1 }, { t: 3 }] });
assert.deepEqual(q.st.dataQualityLogs.map(r => r.t).sort(), [1, 2, 3], 'records without an id');
// the tamper-evident log stays a valid chain
Object.assign(ctx, { A: [{ id: 'a', title: 'a' }], M: [{ id: 'm', title: 'm' }], T: [{ id: 't', title: 't' }] });
const L = run(`(()=>{const l0=fcAnLogAppend(null,A,1,'run',fcAnDigest),lm=fcAnLogAppend(l0,[...A,...M],2,'run',fcAnDigest),lt=fcAnLogAppend(l0,[...A,...T],3,'run',fcAnDigest),P=(a,l)=>({analyses:JSON.stringify(a),analysisLog:JSON.stringify(l)});
 const R=fcWsMerge(P(A,l0),P([...A,...M],lm),P([...A,...T],lt),x=>x).parts;return fcAnLogVerify(JSON.parse(R.analysisLog),JSON.parse(R.analyses),fcAnDigest)})()`);
assert.deepEqual([L.ok, L.n], [true, 3], JSON.stringify(L.issues));
console.log('Workspace parts: split, join, plan and restore agree with JSON of the whole workspace; two windows are combined without loss.');
