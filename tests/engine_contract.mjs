// The engine contract (v1.63): every method in FC_ENGINES is run through fcRun on each of its R reference cases.
// The result must have the standard shape, name its method, keep the engine's own result, and give every value the
// reference case compares (or, for a case FieldClass must refuse, an error and nothing else).
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ROOT = new URL('../', import.meta.url);
const files = fs.readFileSync(new URL('tools/manifest.txt', ROOT), 'utf8').split('\n').map(s => s.trim()).filter(s => /\/engine\/[^/]+\.js$/.test(s));
const ctx = vm.createContext({ console });
for (const f of files) vm.runInContext(fs.readFileSync(new URL(f, ROOT), 'utf8'), ctx, { filename: f });
ctx.REF = JSON.parse(fs.readFileSync(new URL('src/data/r-reference.json', ROOT), 'utf8'));
const out = JSON.parse(vm.runInContext(`(() => {
  const res = [];
  // methods with operations (v1.64): their reference cases are computed by the validation routers, which must reach
  // the method through fcRun — the same call the pages make
  const orig = fcRun, seen = [];
  globalThis.fcRun = (id, i, o) => { seen.push(id); return orig(id, i, o); };
  const viaOps = [];
  try {
    for (const id of Object.keys(FC_ENGINES)) { const E = FC_ENGINES[id]; if (E.run) continue;
      const cases = REF.cases.filter(c => E.cases.test(c.id));
      for (const c0 of cases) { seen.length = 0; let err = ''; try { valCompute(valPrep(c0)); } catch (e) { err = e.message; } viaOps.push({ id, case: c0.id, through: seen.includes(id), err }); }
      if (!cases.length) viaOps.push({ id, case: null, through: true });
    }
  } finally { globalThis.fcRun = orig; }
  for (const id of Object.keys(FC_ENGINES)) {
    const E = FC_ENGINES[id]; if (!E.run) continue; const cases = REF.cases.filter(c => E.cases.test(c.id));
    for (const c0 of cases) {
      const c = valPrep(c0), R = fcRun(id, c.inputs, {});
      const pOk = v => v === undefined || (Array.isArray(v) ? v.every(x => x >= 0 && x <= 1) : (v >= 0 && v <= 1));
      res.push({ id, case: c0.id, refuse: c0.expect === 'error', error: R.error || null, method: R.method && R.method.id, hasRaw: !!R.raw,
        missing: R.error ? [] : Object.keys(c0.ref).filter(k => !(k in R.values) && k !== 'groups'), pOk: !R.test || pOk(R.test.p), hasN: R.error || R.n !== undefined || (R.raw && R.raw.grid) });
    }
    if (!cases.length) res.push({ id, case: null });
  }
  let unknown = ''; try { fcRun('no-such-method', {}); } catch (e) { unknown = e.message; }
  return JSON.stringify({ res, viaOps, unknown, n: Object.keys(FC_ENGINES).length });
})()`, ctx));
const problems = [];
for (const r of out.res) {
  if (!r.case) { problems.push(`${r.id}: no reference case`); continue; }
  if (r.method !== r.id) problems.push(`${r.case}: result names method ${r.method}`);
  if (!r.hasRaw) problems.push(`${r.case}: the engine's own result is not kept (raw)`);
  if (r.refuse && !r.error) problems.push(`${r.case}: should be refused, but gave a result`);
  if (!r.refuse && r.error) problems.push(`${r.case}: refused (${r.error})`);
  if (r.missing.length) problems.push(`${r.case}: values missing ${r.missing.join(', ')}`);
  if (!r.pOk) problems.push(`${r.case}: test.p outside 0–1`);
  if (!r.hasN) problems.push(`${r.case}: no n in the standard result`);
}
for (const r of out.viaOps) if (r.case && !r.through) problems.push(`${r.case}: the validation does not reach ${r.id} through fcRun`);
assert.match(out.unknown, /No engine is registered/, 'an unknown method must be refused');
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Engine contract: ${out.n} methods. ${out.res.length} reference cases give the standard result; ${out.viaOps.filter(r => r.case).length} more reach their method's operations through fcRun.`);
