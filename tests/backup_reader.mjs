// v1.98: a backup file that was cut anywhere, or has one damaged byte anywhere, is never read as if it were whole, and no record is
// changed or filed under another kind. Incomplete datasets carry a mark in their name.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), J = JSON.stringify;
const ctx = vm.createContext({ console });
for (const f of fs.readFileSync(path.join(R, 'tools/manifest.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => /\/engine\/[^/]+\.js$/.test(s))) vm.runInContext(fs.readFileSync(path.join(R, f), 'utf8'), ctx, { filename: f });
const read = t => { ctx.fcTestText = t; return vm.runInContext('fcBackupRead(fcTestText)', ctx); };
const st = { projects: [{ id: 1, title: 'Snails "A"' }, { id: 2, title: 'Path C:\\x\\' }], literature: Array.from({ length: 30 }, (_, i) => ({ id: 'l' + i, title: `Paper ${i}: সুন্দরবন {[,]}`, year: 2000 + i })),
  datasets: [{ id: 9, name: 'Pond', columns: ['depth', 'fish'], rows: Array.from({ length: 40 }, (_, i) => [i / 4, i * 25]) }, { id: 10, name: 'Trees', columns: ['h'], rows: [[1e21], [-0.5]] }],
  questions: Array.from({ length: 12 }, (_, i) => ({ id: 'q' + i, question: 'Q' + i, options: ['x', 'y'] })), welcomeDone: true, quizzes: [{ id: 'z', title: 'Quiz', questions: [{ id: 1 }] }],
  reviews: [{ id: 'r2', title: 'Bats', data: { literature: Array.from({ length: 5 }, (_, i) => ({ id: 'b' + i, title: 'B' + i })) } }] };
const problems = [], first = {}; let cuts = 0, bytes = 0;
const check = (s, where) => { for (const k in s) if (Array.isArray(s[k])) for (const x of s[k]) { const o = (st[k] || []).find(y => String(y.id) === String(x.id)); if (J(o) === J(x)) continue;
  if (k === 'datasets' && o && x.name === o.name + ' (incomplete)' && J(x.columns) === J(o.columns) && x.rows.every((w, i) => J(w) === J(o.rows[i]))) continue;
  if (k === 'reviews' && o && x.title === o.title + ' (incomplete)' && (x.data.literature || []).every((w, i) => J(w) === J(o.data.literature[i]))) continue;
  problems.push(`${where}: wrong record in ${k}: ${J(x).slice(0, 100)}`); } };
for (const indent of [0, 1, 2]) {
  const full = J({ app: 'FieldClass', version: '1.98', check: null, state: st, files: { f1: { name: 'a', data: 'AAAA' }, f2: { name: 'b', data: 'BBBB' } } }, null, indent);
  if (J(read(full).data.state) !== J(st) || read(full).broken) problems.push('a complete file is not read as complete');
  for (let c = 1; c < full.length; c++) { cuts++; const r = read(full.slice(0, c)); if (r.error) { first[indent] = c; continue; } if (!r.broken || !r.broken.cut) problems.push(`cut at ${c}: not noticed`); check(r.data.state, `indent ${indent}, cut at ${c}`); }
  for (let c = 60; c < full.length - 90; c += indent ? 1 : 7) { bytes++; const r = read(full.slice(0, c) + '\u0000' + full.slice(c + 1)); if (r.error) continue; if (!r.broken) problems.push(`damaged byte at ${c}: not noticed`); check(r.data.state, `indent ${indent}, byte ${c}`); }
}
/* the damage costs one record, not everything after it */
const pretty = J({ app: 'FieldClass', state: st }, null, 2), at = pretty.indexOf('Paper 3:'), one = read(pretty.slice(0, at - 1) + '\u0000' + pretty.slice(at)).data.state;
if (one.literature.length !== 29 || one.questions.length !== 12 || one.datasets.length !== 2) problems.push('damage in the middle takes more than one record');
for (const [t, want] of [['', 'empty'], ['\0\0\0', 'blank'], ['<html>', 'other'], ['hello', 'other'], ['null', 'other'], ['{"a":1', 'nothing'], ['{"app":"FieldClass","encrypted":"x","data":"abc', 'sealed']]) if (read(t).error !== want) problems.push(`${J(t)}: ${read(t).error}, not ${want}`);
const V = vm.runInContext("[fcVersionAfter('2.0','1.98'),fcVersionAfter('1.98.1','1.98'),fcVersionAfter('1.98','1.98'),fcVersionAfter('1.9','1.98'),fcVersionAfter('','1.98')]", ctx); if (J(V) !== '[true,true,false,false,false]') problems.push('version order ' + V);
/* fields of the wrong shape inside a record: repaired, and said so; good records are not touched */
const shape = vm.runInContext(`(() => { const out = []; for (const k in FC_WS_SHAPE) for (const f in FC_WS_SHAPE[k]) for (const bad of [null, 7, 'x', [null], { a: 1 }, undefined]) { const t = FC_WS_SHAPE[k][f], list = FC_WS[k].kind === 'list', r = { id: 1, [f]: bad }; if (bad === undefined) delete r[f]; const st = { [k]: list ? [r] : r }; let fixed; try { fixed = fcWsRepair(st); } catch (e) { out.push(k + '.' + f + ' ' + e.message); continue; } const v = (list ? st[k][0] : st[k])[f], low = t.toLowerCase(), none = v === undefined || v === null;
  if (low === 's' ? typeof v !== 'string' && !none : none ? t !== low : !Array.isArray(v) || low === 'r' && v.some(x => !x || typeof x !== 'object')) out.push(k + '.' + f + ' stays wrong with ' + JSON.stringify(bad)); if (bad && typeof bad === 'object' && !Array.isArray(bad) && !fixed.length) out.push(k + '.' + f + ' repaired without saying so'); }
 const d = { datasets: [{ id: 1, columns: ['a'], rows: [['1'], null, ['3']], schema: { a: null } }] }; fcWsRepair(d); if (JSON.stringify(d.datasets[0]) !== '{"id":1,"columns":["a"],"rows":[["1"],[],["3"]],"schema":{}}') out.push('dataset ' + JSON.stringify(d.datasets[0])); return out; })()`, ctx);
problems.push(...shape); ctx.fcGood = JSON.parse(J(st)); if (vm.runInContext('fcWsRepair(fcGood).length', ctx)) problems.push('a good workspace is reported as damaged');
if (problems.length) { console.error(`Backup reader: ${problems.length} problems\n` + problems.slice(0, 20).join('\n')); process.exit(1); }
console.log(`Backup reader: ${cuts} cut files and ${bytes} files with a damaged byte; no record is wrong, all damage is noticed. Something can be read from character ${first[2]} on.`);
