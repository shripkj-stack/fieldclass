// Review reproducibility (v1.62): the calculations of engine/1110-review-reproducibility.js, run in Node.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ROOT = new URL('../', import.meta.url);
const ctx = vm.createContext({});
for (const f of ['src/js/platform/engine/000b-lists.js', 'src/js/research/engine/009-v1-5-prisma-2020-flow-diagram.js', 'src/js/research/engine/1110-review-reproducibility.js'])
  vm.runInContext(fs.readFileSync(new URL(f, ROOT), 'utf8'), ctx, { filename: f });
const run = code => vm.runInContext(code, ctx);
const checks = [];
const t = (name, fn) => { fn(); checks.push(name); };

t('likely duplicates', () => {
  const L = [
    { id: 1, author: 'Jana, P.K.; Mallick, P.H.', year: '2022', title: 'Reproductive behaviour of Onychargia atrocyana (Odonata: Platycnemididae)', doi: '10.1000/x' },
    { id: 2, author: 'Jana PK', year: '2022', title: 'Reproductive Behavior of Onychargia atrocyana Odonata Platycnemididae.', doi: '' },          // spelling, punctuation
    { id: 3, author: 'Jana, P.K.', year: '2015', title: 'Reproductive behaviour of Onychargia atrocyana (Odonata: Platycnemididae)', doi: '' },     // other year
    { id: 4, author: 'Other, A.', year: '2022', title: 'Community structure of damselflies in Paschim Medinipur', doi: '10.1000/y' },
    { id: 5, author: 'Smith', year: '2023', title: 'Something unrelated about frogs and ponds', doi: '10.1000/y' },                                         // same DOI
    { id: 6, author: 'Çelik, Ö.', year: '2020', title: 'Écologie des libellules', doi: '' }, { id: 7, author: 'Celik, O.', year: '2020', title: 'Ecologie des libellules', doi: '' }]; // accents
  ctx.L = L;
  const G = run('litFuzzyDuplicates(L).map(g=>g.ids.join(","))');
  assert.ok(G.includes('1,2'), 'spelling and punctuation variants: ' + G);
  assert.ok(G.includes('4,5'), 'same DOI');
  assert.ok(G.includes('6,7'), 'accents');
  assert.ok(!G.some(g => g.split(',').includes('3')), 'a different year is not a likely duplicate');
  assert.deepEqual(run('litFuzzyDuplicates(L,{notDup:["1|2"]}).map(g=>g.ids.join(","))').includes('1,2'), false, 'pairs judged not duplicates are left out');
  assert.equal(run('rvDupScore({title:"Short",doi:""},{title:"Short",doi:""}).score'), 0, 'titles too short to compare');
  assert.equal(run('rvSurname("Jana, P.K.; Mallick, P.H.")'), 'jana'); assert.equal(run('rvSurname("P. K. Jana and P. H. Mallick")'), 'jana'); assert.equal(run('rvSurname("Jana PK, Mallick PH")'), 'jana'); assert.equal(run('rvSurname("Jana P K; Mallick P H")'), 'jana');
});
t('risk-of-bias overall judgements', () => {
  const o = (tool, j) => run(`rvRobOverall(${JSON.stringify(tool)},${JSON.stringify(j)})`);
  const rob2 = (...v) => Object.fromEntries(v.map((x, i) => ['D' + (i + 1), x]));
  assert.equal(o('rob2', rob2('Low', 'Low', 'Low', 'Low', 'Low')), 'Low');
  assert.equal(o('rob2', rob2('Low', 'Some concerns', 'Low', 'Low', 'Low')), 'Some concerns');
  assert.equal(o('rob2', rob2('Low', 'Some concerns', 'High', 'Low', 'Low')), 'High');
  assert.equal(o('rob2', rob2('Low', 'Low', 'Low', 'Low', '')), '', 'not all domains judged');
  const rob = (...v) => Object.fromEntries(v.map((x, i) => ['D' + (i + 1), x]));
  assert.equal(o('robins', rob('Low', 'Low', 'Low', 'Low', 'Low', 'Low', 'Low')), 'Low');
  assert.equal(o('robins', rob('Moderate', 'Low', 'Low', 'Low', 'Low', 'Low', 'Low')), 'Moderate');
  assert.equal(o('robins', rob('Moderate', 'Serious', 'Low', 'No information', 'Low', 'Low', 'Low')), 'Serious');
  assert.equal(o('robins', rob('Critical', 'Serious', 'Low', 'Low', 'Low', 'Low', 'Low')), 'Critical');
  assert.equal(o('robins', rob('Moderate', 'Low', 'No information', 'Low', 'Low', 'Low', 'Low')), 'No information');
  const cee = (...v) => Object.fromEntries(v.map((x, i) => [String(i + 1), x]));
  assert.equal(o('cee', cee('Low', 'Medium', 'Low', 'Low', 'Low', 'Low', 'Low')), 'Medium');
  assert.equal(o('cee', cee('Low', 'Medium', 'Unclear', 'Low', 'Low', 'Low', 'Low')), 'Unclear');
  assert.equal(o('cee', cee('High', 'Medium', 'Unclear', 'Low', 'Low', 'Low', 'Low')), 'High');
  assert.equal(o('syrcle', Object.fromEntries([...Array(10)].map((_, i) => [String(i + 1), 'Low']))), '', 'SYRCLE has no overall judgement');
  assert.equal(run('RV_ROB.rob2.domains.length'), 5); assert.equal(run('RV_ROB.robins.domains.length'), 7); assert.equal(run('RV_ROB.syrcle.domains.length'), 10); assert.equal(run('RV_ROB.cee.domains.length'), 7);
  ctx.A = [{ judg: { D1: 'Low', D2: 'High' } }, { judg: { D1: 'Some concerns' } }];
  assert.deepEqual(run('JSON.stringify(rvRobSummary("rob2",A)[0])'), JSON.stringify({ id: 'D1', name: 'Bias arising from the randomisation process', low: 1, some: 1, high: 0, unclear: 0, missing: 0 }));
});
t('GRADE certainty', () => {
  const c = (s, d, u) => run(`rvGradeCertainty(${s},${JSON.stringify(d)},${JSON.stringify(u)}).label`);
  assert.equal(c(4, {}, {}), 'High');
  assert.equal(c(4, { rob: 1, imprecision: 1 }, {}), 'Low');
  assert.equal(c(4, { rob: 2, inconsistency: 2, imprecision: 1 }, {}), 'Very low', 'never below very low');
  assert.equal(c(2, {}, { large: 1 }), 'Moderate');
  assert.equal(c(2, {}, { large: 2, dose: 1 }), 'High', 'never above high');
  assert.equal(c(2, { rob: 1 }, {}), 'Very low');
});
t('GRADE suggestions from a meta-analysis', () => {
  const fit = (o) => JSON.stringify({ k: 12, mu: 0.4, se: 0.1, lo: 0.2, hi: 0.6, I2: 20, tau2: 0.01, ...o });
  const s = (f, eg, rob) => run(`JSON.stringify(rvGradeSuggest(${f},${JSON.stringify(eg)},${JSON.stringify(rob)}))`);
  let S = JSON.parse(s(fit(), { p: 0.4 }, []));
  assert.deepEqual([S.inconsistency.d, S.imprecision.d, S.publication.d, S.rob.d], [0, 0, 0, 0]);
  S = JSON.parse(s(fit({ I2: 82, tau2: 0.3 }), { p: 0.04 }, [{ weight: 0.7, cls: 'high' }, { weight: 0.3, cls: 'low' }]));
  assert.deepEqual([S.inconsistency.d, S.publication.d, S.rob.d], [1, 1, 1]);
  assert.match(S.rob.why, /70 %/);
  S = JSON.parse(s(fit({ lo: -0.1, hi: 0.9, k: 4 }), null, []));
  assert.equal(S.imprecision.d, 1, 'CI includes no effect');
  assert.equal(S.publication.d, 0); assert.match(S.publication.why, /Fewer than 10/);
  S = JSON.parse(s(fit({ I2: 60, tau2: 0.2, se: 0.08, lo: 0.24, hi: 0.56 }), null, []));
  assert.equal(S.inconsistency.d, 1, 'I² 60 % with a prediction interval across no effect');
});
t('change log and files', () => {
  ctx.prev = run('new Map([["1",JSON.stringify({id:1,d:"Include"})],["2",JSON.stringify({id:2})]])');
  const D = run('(()=>{const D=rvDiff(prev,[{id:1,d:"Exclude"},{id:3}]);return JSON.stringify({a:D.added.map(r=>r.id),c:D.changed.map(x=>[x[0].d,x[1].d]),r:D.removed.map(r=>r.id),n:D.next.size})})()');
  assert.deepEqual(JSON.parse(D), { a: [3], c: [['Include', 'Exclude']], r: [2], n: 2 });
  assert.deepEqual(run('JSON.stringify(rvChangedFields({a:1,b:2,version:1},{a:1,b:3,version:2},["version"]))'), '["b"]');
  const csv = run(`rvCsv(['x','y'],[['=HYPERLINK("a")',-0.31],['-abc','a,b'],['say "hi"',null]])`);
  assert.equal(csv, '\ufeffx,y\r\n"\'=HYPERLINK(""a"")",-0.31\r\n\'-abc,"a,b"\r\n"say ""hi""",\r\n');
  assert.equal(run('rvManifest([["a/b.csv",3,"abc"]])'), 'abc  a/b.csv\n');
});
console.log(`Review reproducibility: ${checks.length} groups of checks pass (${checks.join('; ')}).`);
