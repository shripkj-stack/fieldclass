// Runs FieldClass's R validation suite in Node, without a browser: it loads only the engine files
// (src/js/*/engine/*.js — calculations that touch neither the page nor the workspace) and the R reference values.
// That every case runs here shows the statistics are separate from the interface. Exit code 1 on any failure.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const engines = fs.readFileSync(path.join(ROOT, 'tools/manifest.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => /\/engine\/[^/]+\.js$/.test(s));
const ctx = vm.createContext({ console });
for (const f of engines) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
ctx.BRTD_REFERENCE = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/r-reference.json'), 'utf8'));
const t0 = Date.now();
const r = vm.runInContext(`(() => { const rows = valRun(BRTD_REFERENCE), s = valSummary(rows);
  return { checks: s.checks, passed: s.passed, cases: BRTD_REFERENCE.cases.length,
    failed: rows.filter(x => !x.pass).slice(0, 25).map(x => x.case.id + ' ' + x.key + ': ' + (x.note || JSON.stringify(x.app) + ' vs R ' + JSON.stringify(x.ref))) } })()`, ctx);
console.log(`Engines only (${engines.length} files, no browser): ${r.passed} of ${r.checks} values agree with R (${r.cases} reference cases) in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
r.failed.forEach(f => console.log('  FAIL ' + f));
process.exit(r.passed === r.checks && r.checks > 0 ? 0 : 1);
