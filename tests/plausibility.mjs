// Scientific validation (v1.61): validation/plausibility.json lists every plausibility check.
// Engine rules are run on their examples (each "trigger" must give a message, each "ok" none);
// page rules must still be in the app (their message text is searched in fieldclass.html).
import fs from 'node:fs';
import vm from 'node:vm';
const root = new URL('../', import.meta.url);
const reg = JSON.parse(fs.readFileSync(new URL('validation/plausibility.json', root), 'utf8'));
const html = fs.readFileSync(new URL('fieldclass.html', root), 'utf8');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(new URL('src/js/validation/engine/1100-plausibility.js', root), 'utf8') + '\nthis.FC_PLAUS=FC_PLAUS;this.fcPlaus=fcPlaus;', ctx);
const problems = [];
const engineIds = new Set(Object.keys(ctx.FC_PLAUS));
const listed = new Set();
for (const r of reg.rules) {
  if (listed.has(r.id)) problems.push(`${r.id}: listed twice`);
  listed.add(r.id);
  for (const k of ['method', 'condition', 'rationale', 'reference']) if (!r[k]) problems.push(`${r.id}: no ${k}`);
  if (r.where === 'engine') {
    const R = ctx.FC_PLAUS[r.id];
    if (!R) { problems.push(`${r.id}: not in the plausibility engine`); continue; }
    if (R.method !== r.method) problems.push(`${r.id}: method ${R.method} in the engine, ${r.method} in the registry`);
    for (const c of r.examples.trigger) if (!ctx.fcPlaus([r.id], c).length) problems.push(`${r.id}: no message for ${JSON.stringify(c)}`);
    for (const c of r.examples.ok) if (ctx.fcPlaus([r.id], c).length) problems.push(`${r.id}: a message for the plausible case ${JSON.stringify(c)}`);
    if (!html.includes(`'${r.id}'`)) problems.push(`${r.id}: no page uses this rule`);
  } else if (r.where === 'page') {
    if (!html.includes(r.source_contains)) problems.push(`${r.id}: “${r.source_contains}” is no longer in the app`);
  } else problems.push(`${r.id}: where must be engine or page`);
}
for (const id of engineIds) if (!listed.has(id)) problems.push(`${id}: in the engine but not in validation/plausibility.json`);
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`${reg.rules.length} plausibility checks: ${engineIds.size} engine rules pass their examples; ${reg.rules.length - engineIds.size} page checks are in place.`);
