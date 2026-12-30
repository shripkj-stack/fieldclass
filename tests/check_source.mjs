// Two rules for the source in src/js, checked on every change:
// 1. Every function is defined once (v1.59): no second `function name`, no `window.name = …` and no `name = function…`
//    for a function defined elsewhere. To add to an earlier function, use a step: fcStep('name') (docs/DEVELOPING.md).
// 2. Calculations are separate from the interface (v1.60): files in src/js/*/engine/ may use only JavaScript itself and
//    other engine files — not the page (document, window, dialogs…), the workspace (state, save…), the browser's
//    storage or network, or anything defined outside engine/.
// 3. Colours come from the design tokens (v1.60): a colour typed into a style="…" attribute in the interface code must
//    use var(--token) from src/css/main.css. The count left (export templates and charts, whose files need fixed
//    colours) may only go down: lower MAX_TYPED_COLOURS when you remove some.
// 4. Embedded third-party code is recorded (v1.60): every file in src/vendor/ must match its version and SHA-256 in
//    tools/vendor.json, so a library cannot change without its record (see src/vendor/README.md).
// 5. One way into a calculation (v1.63): a method registered on the engine contract (FC_ENGINES in
//    src/js/platform/engine/1120-engine-contract.js) is called through fcRun everywhere outside engine/. Its engine
//    functions may be called directly only by other engine code, so pages, R export and validation share one path.
// 6. Lists of any length (v1.77): fcMax(list), fcMin(list) and fcPush(to, list) instead of Math.max(...list) and push(...list),
//    which stop with an error above about 125,000 values. The quiz runtime (032) is copied out of the app and is left out.
// Exit code 1 if a rule is broken.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import * as acorn from 'acorn'; import * as walk from 'acorn-walk';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = fs.readFileSync(path.join(ROOT, 'tools/manifest.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => s.endsWith('.js'));
const BUILTIN = new Set('encodeURI Math Number String Array Object JSON Set Map WeakMap WeakSet Date RegExp Infinity NaN undefined isFinite isNaN parseFloat parseInt Float64Array Float32Array Int32Array Uint8Array Uint8ClampedArray Uint16Array Uint32Array Int8Array Int16Array ArrayBuffer DataView Error TypeError RangeError SyntaxError Symbol BigInt Boolean Promise console encodeURIComponent decodeURIComponent escape unescape TextEncoder TextDecoder btoa atob Intl Reflect Proxy arguments structuredClone'.split(' '));
const parse = src => acorn.parse(src, { ecmaVersion: 'latest', allowReturnOutsideFunction: true, locations: true });
const engineNames = new Set(), problems = [];
const topNames = ast => ast.body.flatMap(st => st.type === 'FunctionDeclaration' ? [st.id.name] : st.type === 'VariableDeclaration' ? st.declarations.filter(d => d.id.type === 'Identifier').map(d => d.id.name) : []);
const engines = files.filter(f => /\/engine\/[^/]+\.js$/.test(f)).map(f => ({ f, ast: parse(fs.readFileSync(path.join(ROOT, f), 'utf8')) }));
engines.forEach(e => topNames(e.ast).forEach(n => engineNames.add(n)));
function free(node) {
  const refs = new Set(), dec = new Set();
  const pat = p => { if (!p) return; if (p.type === 'Identifier') dec.add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach(q => pat(q.type === 'RestElement' ? q.argument : q.value)); else if (p.type === 'ArrayPattern') p.elements.forEach(pat); else if (p.type === 'RestElement') pat(p.argument); else if (p.type === 'AssignmentPattern') pat(p.left); };
  walk.fullAncestor(node, (n, anc) => { const par = anc[anc.length - 2];
    if (n.type === 'Identifier') { if (par && par.type === 'MemberExpression' && par.property === n && !par.computed) return; if (par && /^(Property|MethodDefinition|PropertyDefinition)$/.test(par.type) && par.key === n && !par.computed && !par.shorthand) return; if (par && /^(LabeledStatement|BreakStatement|ContinueStatement)$/.test(par.type)) return; refs.add(n.name); }
    if (n.type === 'VariableDeclarator') pat(n.id); if (/Function/.test(n.type)) { if (n.id && n !== node) dec.add(n.id.name); n.params.forEach(pat); }
    if (n.type === 'CatchClause') pat(n.param); if (n.type === 'ClassDeclaration' && n.id) dec.add(n.id.name); });
  return [...refs].filter(r => !dec.has(r) && !BUILTIN.has(r) && !engineNames.has(r));
}
for (const e of engines) for (const st of e.ast.body) {
  if (st.type !== 'FunctionDeclaration' && st.type !== 'VariableDeclaration') { problems.push(`${e.f}: only functions and constants belong in an engine file (found ${st.type})`); continue; }
  const bad = free(st); if (bad.length) problems.push(`${e.f}: ${topNames({ body: [st] }).join(', ')} uses ${bad.slice(0, 6).join(', ')}`);
}
// ---- rule 1: one definition per function ----
const all = files.filter(f => !/\/05(1|2|2b)-/.test(f)).map(f => ({ f, ast: parse(fs.readFileSync(path.join(ROOT, f), 'utf8')) }));
const defs = {};
for (const a of all) for (const st of a.ast.body) if (st.type === 'FunctionDeclaration') (defs[st.id.name] ||= []).push(a.f + ':' + st.loc?.start?.line);
const declaredIn = (scope, name) => { // does this function or block declare `name` itself?
  const own = []; if (/Function/.test(scope.type)) { scope.params.forEach(p => walk.simple({ type: 'Program', body: [{ type: 'ExpressionStatement', expression: p }] }, { Identifier(n) { own.push(n.name) } })); if (scope.id) own.push(scope.id.name); }
  const body = scope.type === 'BlockStatement' ? scope.body : scope.body && scope.body.type === 'BlockStatement' ? scope.body.body : [];
  for (const st of body || []) { if (st.type === 'FunctionDeclaration') own.push(st.id.name); if (st.type === 'VariableDeclaration') st.declarations.forEach(d => d.id.type === 'Identifier' && own.push(d.id.name)); }
  return own.includes(name); };
for (const a of all) walk.ancestor(a.ast, {
  AssignmentExpression(n, anc) {
    let name = null;
    if (n.left.type === 'Identifier') name = n.left.name;
    else if (n.left.type === 'MemberExpression' && !n.left.computed && n.left.object.type === 'Identifier' && n.left.object.name === 'window' && /Function/.test(n.right.type)) {
      (defs[n.left.property.name] ||= []).push(a.f + ' (window.' + n.left.property.name + ' = …)'); return; }
    if (!name || !defs[name]) return;
    if (anc.slice(0, -1).some(s => s !== a.ast && (/Function/.test(s.type) || s.type === 'BlockStatement') && declaredIn(s, name))) return;
    defs[name].push(a.f + ' (' + name + ' = …)');
  } });
for (const [n, where] of Object.entries(defs)) if (where.length > 1) problems.push(`${n} is defined or replaced ${where.length} times: ${where.join(', ')}`);
// ---- rule 6: long lists ----
for (const a of all) if (!/\/03[23]-/.test(a.f)) walk.simple(a.ast, { CallExpression(n) { const c = n.callee, long = x => x.type === 'SpreadElement' && x.argument.type !== 'ArrayExpression';
  if (c.type === 'MemberExpression' && ((c.object.name === 'Math' && /^(max|min)$/.test(c.property.name) && n.arguments.some(long)) || (c.property.name === 'push' && n.arguments.length === 1 && long(n.arguments[0])))) problems.push(`${a.f}:${n.loc.start.line} uses ${c.property.name}(...list): use fcMax, fcMin or fcPush`); } });
// ---- rule 3: typed-in colours ----
const MAX_TYPED_COLOURS = 58;
let typed = 0;
for (const f of files) { const src = fs.readFileSync(path.join(ROOT, f), 'utf8'); for (const m of src.matchAll(/style="([^"]*)"/g)) typed += (m[1].match(/#[0-9a-fA-F]{3,6}\b/g) || []).length; }
if (typed > MAX_TYPED_COLOURS) problems.push(`${typed} colours are typed into style="…" attributes (at most ${MAX_TYPED_COLOURS}): use var(--…) tokens from src/css/main.css`);
// ---- rule 4: vendor records ----
const vendor = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/vendor.json'), 'utf8'));
for (const f of fs.readdirSync(path.join(ROOT, 'src/vendor')).filter(f => /\.b64$/.test(f))) {
  const rec = vendor.find(v => v.file === 'src/vendor/' + f), buf = fs.readFileSync(path.join(ROOT, 'src/vendor', f));
  if (!rec) problems.push(`src/vendor/${f} has no record in tools/vendor.json`);
  else if (crypto.createHash('sha256').update(buf).digest('hex') !== rec.sha256) problems.push(`src/vendor/${f} changed: update its version, bytes and sha256 in tools/vendor.json`);
}
// ---- rule 5: methods on the engine contract are called through fcRun ----
const contractSrc = fs.readFileSync(path.join(ROOT, 'src/js/platform/engine/1120-engine-contract.js'), 'utf8');
const viaRun = new Map();
for (const m of contractSrc.matchAll(/'([a-z0-9-]+)':\{fn:\[([^\]]*)\]/g)) for (const n of m[2].match(/'([^']+)'/g) || []) viaRun.set(n.slice(1, -1), m[1]);
let directCalls = 0;
const walkCalls = (node, f) => { if (!node || typeof node.type !== 'string') return; if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && viaRun.has(node.callee.name)) { directCalls++; problems.push(`${f}:${node.loc.start.line}: ${node.callee.name}() is called directly; use fcRun('${viaRun.get(node.callee.name)}', …)`); }
  for (const k in node) { const v = node[k]; if (k === 'loc') continue; if (Array.isArray(v)) v.forEach(x => walkCalls(x, f)); else if (v && typeof v.type === 'string') walkCalls(v, f); } };
for (const x of all) if (!/\/engine\//.test(x.f)) walkCalls(x.ast, x.f);
// ---- rule 6 (v1.65): engine files carry the markers by which the background worker copies them ----
let marked = 0;
for (const f of files.filter(f => /\/engine\/[^/]+\.js$/.test(f))) { const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
  if (src.startsWith('/*fc-engine:begin*/\n') && src.endsWith('/*fc-engine:end*/\n') && src.split('/*fc-engine:').length === 3) marked++;
  else problems.push(`${f} must begin with /*fc-engine:begin*/ and end with /*fc-engine:end*/ (once each): the background worker copies engine code by these markers`); }
// ---- rule 7 (v1.68): one top-level const, let or class per name: a second one stops the whole page from starting ----
{ const seen = new Map(); for (const x of all) for (const st of x.ast.body) { const ns = st.type === 'VariableDeclaration' && st.kind !== 'var' ? st.declarations.filter(d => d.id.type === 'Identifier').map(d => d.id.name) : st.type === 'ClassDeclaration' ? [st.id.name] : [];
  for (const n of ns) { if (seen.has(n)) problems.push(`${x.f}: ${n} is already declared in ${seen.get(n)}`); else seen.set(n, x.f); } }
  for (const n of Object.keys(defs)) if (seen.has(n)) problems.push(`${n} is both a function and a constant (${seen.get(n)})`); }
// ---- rule 8 (v1.69): the look: six text sizes, no coloured-emoji markers, and no growth of styles typed into pages ----
// ---- rule 10 (v1.72): the file does not grow past its limit (tests/limits.json) ----
{ const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/limits.json'), 'utf8')), n = fs.statSync(path.join(ROOT, 'fieldclass.html')).size;
  if (n > L.maxFileBytes) problems.push(`fieldclass.html is ${n} bytes, more than the limit of ${L.maxFileBytes} in tests/limits.json`); else console.log(`File size: ${(n / 1e6).toFixed(2)} MB (limit ${L.maxFileBytes / 1e6} MB).`); }
const MAX_INLINE_STYLES = 1817, SIZES = new Set(['12', '13', '14', '16', '20', '28', '40']);
let inline = 0;
for (const f of files.filter(f => /^src\/(js|css)\/.*\.(js|css)$/.test(f))) { const src = fs.readFileSync(path.join(ROOT, f), 'utf8'); inline += (src.match(/style="/g) || []).length;
  if (src.includes('\uFE0F')) problems.push(`${f}: a symbol is followed by U+FE0F, which makes it a coloured emoji: remove the marker and, for a new symbol, add it to tools/icons/map.json`);
  // printed papers, reports, exported quizzes and drawings have sizes of their own
  if (/engine\/(003|032|043|049)-|data\/005-|teaching\/033-/.test(f)) continue;
  src.split('\n').forEach((l, i) => { if (/<!DOCTYPE|@page|t152Print\(|printDoc|<svg/.test(l)) return; for (const m of l.matchAll(/font-size:\s?([\d.]+)px/g)) if (!SIZES.has(m[1])) problems.push(`${f}:${i + 1}: font-size ${m[1]}px: use 12, 13, 14, 16, 20 or 28`); }); }
if (inline > MAX_INLINE_STYLES) problems.push(`${inline} style="…" attributes (at most ${MAX_INLINE_STYLES}): put the style into a class in src/css/look.css`);
// 7. The guide in the app has every section of docs/USER_GUIDE.md (v1.79).
{ const plain = t => t.replace(/<[^>]+>|&\w+;/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), app = files.filter(f => /\/(049|085)-/.test(f)).map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n');
  const have = new Set([...app.matchAll(/<h[34][^>]*>(.*?)<\/h[34]>/g)].map(m => plain(m[1]))); for (const m of fs.readFileSync(path.join(ROOT, 'docs/USER_GUIDE.md'), 'utf8').matchAll(/^#{3,4} (.*)$/gm)) if (!have.has(plain(m[1]))) problems.push(`the guide in the app has no section “${m[1].trim()}” (docs/USER_GUIDE.md has)`); }

// 8. Every address that the project gives to people is https, never http (OSPS-BR-03.01).
for (const f of ['README.md', 'SECURITY.md', 'CONTRIBUTING.md', 'CODE_OF_CONDUCT.md', 'THIRD_PARTY_NOTICES.md', 'CITATION.cff', '.zenodo.json', 'docs/USER_GUIDE.md', 'docs/DEVELOPING.md', 'src/vendor/README.md', 'validation/README.md', ...fs.readdirSync(path.join(ROOT, '.github/ISSUE_TEMPLATE')).map(f => '.github/ISSUE_TEMPLATE/' + f)])
  for (const m of fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/http:\/\/(?!localhost|127\.0\.0\.1)[^\s)"'>`]+/g)) problems.push(`${f}: ${m[0]} must be https`);
// 9. Nothing compiled in the repository: programs, libraries, archives of code (OSPS-QA-05).
{ const BAD = /\.(exe|dll|so|dylib|a|o|lib|jar|war|class|pyc|pyd|wasm|node|msi|dmg|apk|deb|rpm|bin)$/i, SKIP = new Set(['node_modules', '.git', 'test-results', 'playwright-report', '__pycache__']);
  const go = d => { for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) { if (SKIP.has(e.name)) continue; const p = d ? d + '/' + e.name : e.name; if (e.isDirectory()) go(p); else if (BAD.test(e.name)) problems.push(`${p}: compiled files do not belong in the repository`); } }; go(''); }

// 8. The version is the same everywhere it is written (v2.2.1): 2.2 was published with the Zenodo details of 2.1.
{ const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), v = (/APP_VERSION='([^']+)'/.exec(rd('src/js/platform/engine/000-start.js')) || [])[1];
  for (const [f, rx] of [['.zenodo.json', /"version": "([^"]+)"/], ['CITATION.cff', /^version: "([^"]+)"/m], ['README.md', /badge\/version-([\d.]+)-/], ['README.md', /\(version ([\d.]+)\) \[Software\]/], ['docs/USER_GUIDE.md', /User guide \(version ([\d.]+)\)/], ['CHANGELOG.md', /^## ([\d.]+) /m]]) { const m = rx.exec(rd(f)); if (!m || m[1] !== v) problems.push(`${f}: version ${m ? m[1] : 'not found'}, but the app is ${v}`); } }
if (problems.length) { problems.forEach(p => console.log(p)); console.log(`\n${problems.length} problem(s). Fold a second definition into a step (fcStep); move engine code that needs the page into the file beside engine/, or pass what it needs as arguments.`); process.exit(1); }
console.log(`Every function is defined once (${Object.keys(defs).length} functions).`);
console.log(`Colours typed into style attributes: ${typed} (limit ${MAX_TYPED_COLOURS}).`);
console.log(`Third-party files match their records: ${vendor.length} in tools/vendor.json.`);
console.log(`One way in: ${new Set(viaRun.values()).size} methods (${viaRun.size} engine functions) are called only through fcRun outside engine/.`);
console.log(`Engine files marked for the background worker: ${marked}.`);
console.log(`Engines are separate: ${engines.length} files, ${engineNames.size} functions and constants use nothing outside engine/.`);
