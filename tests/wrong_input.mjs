// Wrong input (v1.97): no engine may give an ordinary-looking result for input it cannot use. For each method the smallest
// reference cases are taken; in every list, table and record a number is replaced by text, NaN or Infinity, a row is made
// shorter, or a list is emptied. The method must refuse (error), and it must end.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const ROOT = new URL('../', import.meta.url);
const files = fs.readFileSync(new URL('tools/manifest.txt', ROOT), 'utf8').split('\n').map(s => s.trim()).filter(s => /\/engine\/[^/]+\.js$/.test(s));
const ctx = vm.createContext({ console });
for (const f of files) vm.runInContext(fs.readFileSync(new URL(f, ROOT), 'utf8'), ctx, { filename: f });
ctx.REF = JSON.parse(fs.readFileSync(new URL('src/data/r-reference.json', ROOT), 'utf8'));
const J = s => JSON.parse(s);
// the input of each operation, as the reference cases give it
const ops = J(vm.runInContext(`(()=>{const got={},orig=fcRun,keep=(id,i)=>{const E=FC_ENGINES[id],op=E.run?'':(i.op||Object.keys(E.ops)[0]),k=id+' '+op;let s;try{s=JSON.stringify(E.run?i:{...fcNeedInput(id,op,E,i)})}catch(e){return}if(!got[k]||s.length<got[k].length)got[k]=s};
 globalThis.fcRun=(id,i,o)=>{keep(id,i);return orig(id,i,o)};for(const c of REF.cases){if(c.expect==='error')continue;const E=fcEngineFor(c.id);try{if(E&&E.run)fcRun(E.id,valPrep(c).inputs,{});else valCompute(valPrep(c))}catch(e){}}globalThis.fcRun=orig;return JSON.stringify(got)})()`, ctx));
const run = (id, op, input) => { ctx.fcTestInput = input; return J(vm.runInContext(`(()=>{const i=JSON.parse(fcTestInput,(k,v)=>v==='#NaN'?NaN:v==='#Inf'?Infinity:v);if(${JSON.stringify(op)})i.op=${JSON.stringify(op)};try{const r=fcRun(${JSON.stringify(id)},i,{});return JSON.stringify(r.error?'refused':'result')}catch(e){return JSON.stringify('error: '+e.message.slice(0,80))}})()`, ctx, { timeout: 20000 })); };
const need = J(vm.runInContext('JSON.stringify(FC_NEED)', ctx)), none = J(vm.runInContext('JSON.stringify(FC_NEED_NONE)', ctx)), ids = J(vm.runInContext('JSON.stringify(Object.keys(FC_ENGINES))', ctx));
for (const id of ids) assert.ok(none[id] || Object.keys(need).some(k => k === id || k.startsWith(id + ' ')), `${id}: no rule in FC_NEED and no reason in FC_NEED_NONE`);
for (const k of Object.keys(need)) assert.ok(ids.includes(k.split(' ')[0]), `FC_NEED names an unknown method: ${k}`);
const get = (o, p) => p.split('.').reduce((v, k) => v === null || v === undefined ? undefined : v[k], o), problems = []; let n = 0; const tried = new Set();
const bad = (k, what, input) => { const [id, op] = k.split(' '); n++; tried.add(id); let r; try { r = run(id, op, JSON.stringify(input)); } catch (e) { r = 'does not end'; } if (r !== 'refused') problems.push(`${k}: ${what} → ${r}`); };
for (const [k, s] of Object.entries(ops)) { const id = k.split(' ')[0], rules = need[k.trim()] || need[id]; if (!rules) continue;
  assert.equal(run(...k.split(' '), s), 'result', `${k}: the reference input itself must give a result`);
  for (const rule of rules.split(';').map(x => x.trim())) { const t = rule[0], [paths, f] = rule.slice(2).split(':');
    if (t === '=') { const P = paths.split(',').filter(p => Array.isArray(get(J(s), p))); if (P.length > 1) { const i = J(s); get(i, P[P.length - 1]).pop(); bad(k, `${P[P.length - 1]} one shorter`, i); } continue; }
    for (const p of paths.split(',')) { const v = get(J(s), p); if (v === undefined || v === null) continue; const parent = p.includes('.') ? p.slice(0, p.lastIndexOf('.')) : '', last = p.split('.').pop();
      for (const [name, w] of [['text', 'abc'], ['not a number', '#NaN'], ['infinite', '#Inf']]) { if (t === 'o' && name === 'not a number') continue;
        const i = J(s), x = get(i, p), up = parent ? get(i, parent) : i;
        if (t === 's' || t === 'p') up[last] = w; else if (t === 'r') { for (const g0 of f.split(',')) { const g = g0.replace('?', ''); if (g !== g0 && name === 'not a number') continue; const j = J(s), row = get(j, p)[0], q = g.split('.'); q.slice(0, -1).reduce((o, a) => o[a], row)[q.at(-1)] = w; bad(k, `${p}[0].${g} ${name}`, j); } continue; }
        else if (t === 'n' || t === 'c') x[x.length - 1] = w; else Object.values(x)[0][0] = w;
        bad(k, `${p} ${name}`, i); }
      if ('mto'.includes(t) && v.length > 1) { const i = J(s); get(i, p)[1].pop(); bad(k, `${p} row 2 one shorter`, i); }
      if (t === 'p') { const i = J(s); (parent ? get(i, parent) : i)[last] = -3; bad(k, `${p} below 0`, i); } else if (t !== 's') { const i = J(s), up = parent ? get(i, parent) : i; up[last] = Array.isArray(v) ? [] : {}; bad(k, `${p} empty`, i); } } } }
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`Wrong input: ${n} damaged inputs of ${tried.size} methods, all refused. ${Object.keys(none).length} methods need no rule, each with its reason.`);
