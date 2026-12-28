// v1.66: experimental-unit prompts. For every design scenario of the test guide (validation/scenarios.json) the guide
// asks what was treated or sampled independently, unless the design already has repeated measures per unit (nested);
// "a larger unit" gives the pseudoreplication warning, "not sure" explains the experimental unit, "each individual" says nothing.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ctx = vm.createContext({});
const f = fs.readdirSync(path.join(ROOT, 'src/js/statistics/engine')).find(x => x.startsWith('048-'));
vm.runInContext(fs.readFileSync(path.join(ROOT, 'src/js/statistics/engine', f), 'utf8'), ctx);
const S = JSON.parse(fs.readFileSync(path.join(ROOT, 'validation/scenarios.json'), 'utf8')).scenarios, fail = [];
let asked = 0;
for (const s of S) {
  // models ask instead whether observations are grouped (mstruct), and about blocks and dependence in space or time
  ctx.c = s.answers; const own = s.answers.design === 'nested' || ['model', 'diversity', 'popsize', 'meta'].includes(s.answers.goal), applies = vm.runInContext('fcUnitApplies(c)', ctx);
  if (applies === own) { fail.push(`${s.id}: the unit question is ${applies ? 'asked' : 'not asked'}`); continue }
  if (!applies) continue; asked++;
  const w = vm.runInContext("fcUnitNote({...c,unit:'cluster'})", ctx), u = vm.runInContext("fcUnitNote({...c,unit:'unsure'})", ctx), n = vm.runInContext("fcUnitNote({...c,unit:'same'})", ctx);
  if (!w || w.level !== 'warn' || !/pseudoreplication/.test(w.text)) fail.push(`${s.id}: no pseudoreplication warning`);
  if (!u || u.level !== 'info' || !/experimental unit/.test(u.text)) fail.push(`${s.id}: no explanation when unsure`);
  if (n) fail.push(`${s.id}: a note although every value is an independent individual`);
}
if (fail.length) { console.log(fail.join('\n')); process.exit(1) }
console.log(`Experimental-unit prompts: asked in ${asked} of ${S.length} design scenarios (the rest are nested designs, already a mixed model, or questions that ask about their own design); each warns of pseudoreplication for a larger unit.`);
