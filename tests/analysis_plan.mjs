// v1.67: the locked analysis plan. A locked version cannot be edited, a new version needs a reason, every locked
// version is fingerprinted and chained to the one before (a change after locking is detected), and analysis records
// are marked planned or exploratory against the version locked before they ran.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ctx = vm.createContext({});
for (const f of ['src/js/platform/engine/1124-analysis-log.js', 'src/js/platform/engine/1128-analysis-plan.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx);
const E = s => vm.runInContext(s, ctx), fail = []; let n = 0; const ok = (c, m) => { n++; if (!c) fail.push(m) };
E(`var p = fcPlanNew('Larval survival', 'd1', 'Larvae 2026', 1000); p.id = 'planX';
 p = fcPlanEdit(p, { aim: 'Shade lowers survival', alpha: 0.05, items: [{ id: 'a', question: 'Survival by shade', method: 'glm', outcome: 'survived', explanatory: 'shade', note: '' }, { id: 'b', question: 'Size by shade', method: 't-test-welch', outcome: 'length', explanatory: 'shade', note: '' }] });`);
ok(E('fcPlanEdit(p,{alpha:0.7}).error'), 'an α of 0.7 is refused');
ok(E('fcPlanLock(fcPlanEdit(p,{items:[]}),2000).error'), 'an empty plan cannot be locked');
ok(E("fcPlanLock(fcPlanEdit(p,{items:[{id:'z',question:'q',method:''}]}),2000).error"), 'a planned analysis without a method cannot be locked');
E('var L1 = fcPlanLock(p, 5000);');
ok(E('L1.versions[0].status') === 'locked' && /^[0-9a-f]{64}$/.test(E('L1.versions[0].hash')), 'locking gives a SHA-256 fingerprint');
ok(E('fcPlanLock(p, 5000).versions[0].hash') === E('L1.versions[0].hash'), 'the same content and time give the same fingerprint');
ok(E("fcPlanEdit(L1,{aim:'changed'}).error"), 'a locked version cannot be edited');
ok(E('fcPlanVerify(L1).ok'), 'an untouched plan verifies');
E("var T = JSON.parse(JSON.stringify(L1)); T.versions[0].items[0].method = 'lmm';");
ok(!E('fcPlanVerify(T).ok') && E('fcPlanVerify(T).broken[0]') === 1, 'a locked version changed afterwards is detected');
E('var N2 = fcPlanNewVersion(L1, 6000);');
ok(E('N2.versions.length') === 2 && E('N2.versions[1].status') === 'draft', 'a new version starts as a draft copy');
ok(E('fcPlanLock(N2, 7000).error'), 'a new version cannot be locked without a reason');
E("var L2 = fcPlanLock(fcPlanEdit(N2, { reason: 'Added a mixed model for pond', items: N2.versions[1].items.concat([{ id: 'c', question: 'Pond effect', method: 'lmm', outcome: 'length', explanatory: 'shade + (1|pond)', note: '' }]) }), 8000);");
ok(E('L2.versions[1].prevHash') === E('L1.versions[0].hash') && E('fcPlanVerify(L2).ok'), 'version 2 is chained to version 1');
E("var T2 = JSON.parse(JSON.stringify(L2)); T2.versions[0].aim = 'rewritten';");
ok(!E('fcPlanVerify(T2).ok'), 'rewriting an earlier version breaks the chain');
const rec = (id, at, ds, methods) => `({id:'${id}',at:${at},title:'${id}',methods:${JSON.stringify(methods)},data:${ds ? `{ds:'${ds}',v:1}` : 'null'}})`;
ok(E(`fcPlanMatch([L2], ${rec('r0', 4000, 'd1', ['glm'])}).status`) === 'none', 'an analysis run before any locking is not marked');
ok(E(`fcPlanMatch([L2], ${rec('r1', 5500, 'd1', ['glm'])}).status`) === 'planned', 'a planned method after locking is planned');
ok(E(`fcPlanMatch([L2], ${rec('r1', 5500, 'd1', ['glm'])}).version.v`) === 1, 'it is matched to the version locked before it ran');
ok(E(`fcPlanMatch([L2], ${rec('r2', 6500, 'd1', ['lmm'])}).status`) === 'exploratory', 'a method added only in a later version is exploratory before that version');
ok(E(`fcPlanMatch([L2], ${rec('r3', 9000, 'd1', ['lmm'])}).status`) === 'planned', 'and planned after it');
ok(E(`fcPlanMatch([L2], ${rec('r4', 9000, 'd2', ['glm'])}).status`) === 'none', 'another dataset is not covered by the plan');
ok(E(`fcPlanMatch([L2], ${rec('r5', 9000, null, ['glm'])}).status`) === 'none', 'typed data are not covered by a dataset plan');
E(`var R = fcPlanReport(L2, [${rec('r3', 9000, 'd1', ['lmm'])}, ${rec('r6', 9100, 'd1', ['glm'])}, ${rec('r7', 9200, 'd1', ['kruskal-wallis'])}]);`);
ok(E('R.run.length') === 2 && E('R.notRun.map(i=>i.id).join()') === 'b' && E('R.exploratory.map(r=>r.id).join()') === 'r7', 'the report lists run, not run and exploratory analyses');
const s1 = E(`fcPlanSentence(fcPlanMatch([L2], ${rec('r3', 9000, 'd1', ['lmm'])}))`), s2 = E(`fcPlanSentence(fcPlanMatch([L2], ${rec('r7', 9200, 'd1', ['kruskal-wallis'])}))`);
ok(/specified in advance in the analysis plan “Larval survival” \(version 2, locked on/.test(s1), 'methods sentence for a planned analysis: ' + s1);
ok(/^This analysis was exploratory: it was not part of the analysis plan/.test(s2), 'methods sentence for an exploratory analysis: ' + s2);
if (fail.length) { console.log(fail.join('\n')); process.exit(1) }
console.log(`Analysis plans: ${n} checks pass (locking, fingerprints, versions with reasons, tamper detection, planned and exploratory).`);
