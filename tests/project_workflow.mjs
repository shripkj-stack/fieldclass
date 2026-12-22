// v1.68: the project workflow, linked results, the PRISMA checklist and the Quarto report (engine/1131), run in Node.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ctx = vm.createContext({});
for (const f of ['1124-analysis-log.js', '1128-analysis-plan.js', '1131-project-workflow.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/js/platform/engine', f), 'utf8'), ctx);
const run = (code, vars = {}) => { Object.assign(ctx, vars); const r = vm.runInContext(code, ctx); return r === undefined ? r : JSON.parse(JSON.stringify(r)); };
const fail = []; let n = 0; const ok = (c, m) => { n++; if (!c) fail.push(m) }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);
// numbers as they are written in a sentence
eq(run("[pwValue('p value',0.0004),pwValue('p',0.0123),pwValue('t',-2.34567),pwValue('AIC',1234.567),pwValue('b',0.00001234),pwValue('n',12000000),pwValue('x',0),pwValue('Pielou J',0.5)]"),
  ['p value < 0.001', 'p = 0.012', 't = −2.346', 'AIC = 1235', 'b = 1.23 × 10⁻⁵', 'n = 1.20 × 10⁷', 'x = 0', 'Pielou J = 0.5'], 'values');
const rec = (id, at, t, o = {}) => ({ id, at, kind: 'ttest', title: "Welch's t-test", methods: ['t-test-two-sample'], data: { ds: 7, name: 'Larvae', v: 1, hash: 'h' }, results: [['t', t], ['p', 0.01]], methodsText: '', ...o });
const A = [rec('a', 1, 2.5)], same = r => ({ code: 'same', label: '' }), st = (b, records, code) => run('pwBlockState(b,records,r=>({code,label:"x"})).code', { b, records, code: code || 'same' }), b = run("pwBlock(r,'sentence','b1',5)", { r: A[0] });
eq(run('pwSentence(b)', { b }), "Welch's t-test (Larvae, version 1): t = 2.5, p = 0.010.", 'the sentence');
eq(st(b, A), 'ok', 'nothing changed'); eq(st(b, A, 'changed'), 'data', 'the dataset changed'); eq(st(b, []), 'gone', 'the record was deleted'); eq(st(b, [rec('a', 9, 2.6)]), 'changed', 'the same record with other numbers');
eq(st(b, [...A, rec('c', 9, 3)]), 'later', 'a later run gave other numbers'); eq(st(b, [...A, rec('c', 9, 2.5)]), 'ok', 'a later run gave the same numbers'); eq(st({ ...b, kept: 'c' }, [...A, rec('c', 9, 3)]), 'ok', 'kept on purpose');
eq(st({ ...b, kept: 'c' }, [...A, rec('c', 9, 3), rec('d', 10, 4)]), 'later', 'a still later run is asked about again');
eq(st(b, [...A, rec('c', 9, 3, { data: { ds: 8, name: 'Other', v: 1 } })]), 'ok', 'another dataset does not matter'); eq(st(b, [...A, rec('c', 9, 3, { title: 'Other test' })]), 'ok', 'another analysis does not matter');
const typed = rec('t1', 1, 2, { data: null }), tb = run("pwBlock(r,'sentence','b2',5)", { r: typed }); eq(st(tb, [typed, rec('t2', 9, 5, { data: null })], 'typed'), 'ok', 'typed data: other runs are not compared');
// what belongs to a project, and its steps
const S = { datasets: [{ id: 7, name: 'Larvae', rows: [['1']], columns: ['x'], updated: 50 }, { id: 8, name: 'Other', rows: [], columns: ['x'] }], analyses: [A[0], rec('m', 3, 1, { data: { ds: 'meta', name: 'Meta' } }), rec('o', 4, 1, { data: { ds: 8, name: 'Other' } })], manuscripts: [{ id: 20, title: 'MS', blocks: [b] }], literature: [{ project: 'P' }], analysisPlans: [], courses: [] };
const p = { id: 1, title: 'P', aim: 'Why?', registration: 'osf.io/x', unit: 'pond', links: { datasets: ['7'], results: ['a'], manuscripts: ['20'] } };
eq(run('pwHolds(p,S).analyses.map(a=>a.id)', { p, S }), ['a'], 'analyses of the project datasets only'); eq(run('pwHolds({...p,review:true},S).analyses.map(a=>a.id)', { p, S }), ['a', 'm'], 'a review holds the meta-analyses');
eq(run('pwSteps(p,S,r=>({code:"same"})).map(s=>s.state)', { p, S }), ['ready', 'ready', 'ready', 'ready', 'ready'], 'everything in place'); eq(run('pwSteps(p,S,r=>({code:"changed"})).map(s=>s.state)', { p, S }), ['ready', 'ready', 'check', 'check', 'check'], 'changed data reach the report');
eq(run('pwSteps({id:2,title:"Q"},S).map(s=>s.state)', { S }), ['empty', 'empty', 'empty', 'empty', 'empty'], 'an empty project'); eq(run('pwRecent(S,p).map(r=>r.type)', { S, p }), ['dataset', 'analysis'], 'recent work, newest first');
eq(run('pwCourseChain({id:"c",title:"Zoology"},{courseTopics:[{courseId:"c"}],questions:[{subject:"zoology "},{subject:"Botany"}],quizzes:[{id:3,course:"Zoology"}],quizResults:[{quizId:3},{quizId:4}]}).map(x=>x[1])'), [1, 0, 0, 1, 0, 1, 1], 'a course from outline to item analysis');
// PRISMA
const pr = run("prismaChecklist(prismaFacts(P,{dual:true,reviewers:'A and B',flow:{databases:10,registers:0,duplicates:1,screened:9,assessed:4,included:3}}),{7:' p. 3 '})", { P: { searchStrategies: [{ database: 'Scopus', date: '2026-01-02', query: 'x' }, { database: 'WoS' }], screening: [{ litId: 1, stage: 'Full text', decision: 'Exclude', reason: 'wrong taxon' }], gradeAssessments: [{ outcome: 'Eggs', certainty: 'Low' }], analyses: [] } });
const it = k => pr.find(r => r.item === k); eq([pr.length, new Set(pr.map(r => r.item)).size, new Set(pr.map(r => parseInt(r.item))).size], [42, 42, 27], '27 items, 42 with their parts');
eq([it('6').held, it('7').held, it('7').where, it('22').held, it('1').held], ['Scopus (2026-01-02); WoS (date not recorded)', 'Full strategy recorded for 1 of 2 sources', 'p. 3', 'Eggs: Low', ''], 'what the records say'); ok(/two reviewers independently \(A and B\)/.test(it('8').held) && /included 3/.test(it('16a').held), 'screening and flow');
// Quarto and Markdown
const q = run("pwQuarto({project:{title:'A \"quoted\" \\\\ title',aim:'x\\n```{r}\\nstop()\\n```\\n<script>'},date:'2026-12-22',analyses:[{rec:r,script:'x <- 1\\n```\\n',status:'ok'}],datasets:[],manuscripts:[m],refs:2,version:'1.68',at:'T'})", { r: A[0], m: { title: 'MS', blocks: [{ type: 'text', heading: 'Results', text: 'a' }, b, { ...b, form: 'table' }] } });
eq((q.match(/^```\{r\}/gm) || []).length, 2, 'only the analysis and the session are run: typed text cannot start a chunk'); ok(q.startsWith('---\ntitle: "A \\"quoted\\" \\\\ title"') && !/<script>/.test(q) && /### Results/.test(q) && /\| t \| 2\.5 \|/.test(q), 'title, text and table are written safely');
if (fail.length) { console.error('Project workflow:\n - ' + fail.join('\n - ')); process.exit(1) } console.log(`Project workflow: ${n} checks passed (linked results, steps, PRISMA 2020 checklist, Quarto report).`);
