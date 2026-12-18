// Keeps calculations separate from the interface. Files in src/js/*/engine/ may use only JavaScript itself
// and other engine files: not the page (document, window, dialogs…), not the workspace (state, save…),
// not the browser's storage or network, and not anything defined outside engine/. Exit code 1 if one does.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn'; import * as walk from 'acorn-walk';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = fs.readFileSync(path.join(ROOT, 'tools/manifest.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => s.endsWith('.js'));
const BUILTIN = new Set('Math Number String Array Object JSON Set Map WeakMap WeakSet Date RegExp Infinity NaN undefined isFinite isNaN parseFloat parseInt Float64Array Float32Array Int32Array Uint8Array Uint8ClampedArray Uint16Array Uint32Array Int8Array Int16Array ArrayBuffer DataView Error TypeError RangeError SyntaxError Symbol BigInt Boolean Promise console encodeURIComponent decodeURIComponent escape unescape TextEncoder TextDecoder btoa atob Intl Reflect Proxy arguments structuredClone'.split(' '));
const parse = src => acorn.parse(src, { ecmaVersion: 'latest', allowReturnOutsideFunction: true });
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
if (problems.length) { problems.forEach(p => console.log(p)); console.log(`\n${problems.length} engine item(s) reach outside the engines. Move them to the file beside engine/, or pass what they need as arguments.`); process.exit(1); }
console.log(`Engines are separate: ${engines.length} files, ${engineNames.size} functions and constants use nothing outside engine/.`);
