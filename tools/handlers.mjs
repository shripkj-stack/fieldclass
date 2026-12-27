// The fixed list of names that a button may use (v1.90): node tools/handlers.mjs writes src/js/platform/1204-handler-names.js,
// node tools/handlers.mjs --check fails when it is out of date or when an instruction cannot be read.
// Buttons carry data-onclick="…" (data-onchange, data-oninput …). The text is read by src/js/platform/engine/1204-handlers.js.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = 'src/js/platform/1204-handler-names.js', rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const EV = 'click|change|input|keydown|keyup|blur|focus|dragstart|dragover|dragleave|drop|dragend|submit|toggle|paste|dblclick|mousedown|mouseup|pointerdown|scroll|load|error|mouseover|mouseout';
// Parts that are put together while the program runs, so that they cannot be found in the text: properties after a dot in `x.${key}=…`
const PROPS = 'institution exam duration fullMarks q kind status open course topic type difficulty bloom usage sort lang'.split(' ');
const BROWSER = 'document navigator setTimeout clearTimeout Blob URL location sessionStorage Math String Number JSON'.split(' ');
export function scan(s, pre = 'data-on') {
  const rx = new RegExp('(?<![\\w.\\-$])' + pre + '(' + EV + ')=(\\\\?["\'])', 'g'), out = []; let m;
  const skip = i => { let d = 1; while (i < s.length && d) { const c = s[i]; if (c === '\\') { i += 2; continue; } if (c === '{') d++; else if (c === '}') d--; else if (c === "'" || c === '"') { const k = i; i++; while (i < s.length && s[i] !== c && s[i] !== '\n') { if (s[i] === '\\') i++; i++; } if (s[i] !== c) i = k; } else if (c === '`') { i++; while (i < s.length && s[i] !== '`') { if (s[i] === '\\') { i += 2; continue; } if (s[i] === '$' && s[i + 1] === '{') { i = skip(i + 2); continue; } i++; } } i++; } return i; };
  while ((m = rx.exec(s))) { let i = rx.lastIndex; const a = i; while (i < s.length) { if (s[i] === '$' && s[i + 1] === '{') { i = skip(i + 2); continue; } if (s.startsWith(m[2], i)) break; i++; } out.push({ at: m.index, ev: m[1], raw: s.slice(a, i) }); }
  return out; }
/** the text with a stand-in for every ${…} */
function plain(raw) { let o = '', i = 0; while (i < raw.length) { if (raw[i] === '$' && raw[i + 1] === '{') { let d = 1; i += 2; while (i < raw.length && d) { if (raw[i] === '{') d++; if (raw[i] === '}') d--; i++; } o += (o.replace(/\\'/g, '').match(/'/g) || []).length % 2 || /\.$/.test(o) ? 'X' : '0'; } else o += raw[i++]; }
  return o.replace(/\\(['"])/g, '$1').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&'); }
const files = rd('tools/manifest.txt').split('\n').map(s => s.trim()).filter(f => /^src\/(js|page)\/.*\.(js|html)$/.test(f) && f !== OUT && !/1204-/.test(f) && fs.statSync(path.join(ROOT, f)).size < 1.2e6);
const C = vm.createContext({}); vm.runInContext(rd('src/js/platform/engine/1204-handlers.js') + ';globalThis.P=fchParse;globalThis.U=fchUses', C);
const ids = new Set(), sets = new Set(), props = new Set(PROPS), problems = [], top = new Set(), fns = new Set(), texts = files.map(f => [f, rd(f)]); let n = 0;
for (const [, s] of texts) for (const m of s.matchAll(/(?:^|[;}]\s*|^ +)(?:async )?function\*? ([\w$]+)|^(?:const|let|var) (.+)/gm)) { if (m[1]) { top.add(m[1]); fns.add(m[1]); } else for (const k of m[2].matchAll(/(?:^|,)\s*([A-Za-z_$][\w$]*)\s*(?==|,|;|$)/g)) top.add(k[1]); }
for (const [f, s] of texts) {
  for (const h of scan(s)) { n++; if (/[()]\\?\(\[\^|\\\(/.test(h.raw) || /engine\/1204-/.test(f)) continue; /* a search pattern, not a button */ const t = plain(h.raw); if (/^0;?$/.test(t.trim())) continue;
    if (h.raw.includes('\n/*')) continue;
    try { const u = C.U(C.P(t)); u.ids.forEach(x => ids.add(x)); u.props.forEach(x => props.add(x)); u.sets.forEach(x => sets.add(x)); } catch (e) { problems.push(`${f}: ${e.message}`); } }
  for (const h of scan(s, 'on')) if (!/engine\/1204-/.test(f)) problems.push(`${f}: on${h.ev}="${h.raw.slice(0, 60)}" is code in the page, which the security policy refuses. Write data-on${h.ev}="…".`);
  // instructions handed over as text, such as ["go('data')", 'Bring in your data']: functions of the app right after a quotation mark
  for (const m of s.matchAll(/(?<!\\)["'`]([A-Za-z_$][\w$]*)(\.[A-Za-z_$][\w$]*)?\(/g)) if (top.has(m[1])) { ids.add(m[1]); if (m[2]) props.add(m[2].slice(1)); }
  // … and names of functions handed over alone, such as 'runTtest'
  for (const m of s.matchAll(/(['"`])([A-Za-z_$][\w$]*)\1/g)) if (fns.has(m[2])) ids.add(m[2]); }
for (const x of ids) if (!top.has(x) && !BROWSER.includes(x) && !texts.some(([, s]) => new RegExp('function ' + x.replace(/\$/g, '\\$') + '\\(|[;,\\s]' + x.replace(/\$/g, '\\$') + '\\s*=[^=]').test(s))) problems.push(`“${x}” is used in a button but is not defined.`);
for (const x of sets) ids.add(x);
const text = `/* Written by tools/handlers.mjs. Do not edit: run node tools/handlers.mjs after adding a button.\n   The only names that the text of a button (data-onclick="…") may use, and the only properties. */\nconst FC_ON_NAMES={\n${[...ids].sort().map(x => `${x}:{get:()=>${x}${sets.has(x) ? `,set:v=>{${x}=v}` : ''}}`).join(',\n')}\n};\nconst FC_ON_PROPS=new Set('${[...props].sort().join(' ')}'.split(' '));\n`;
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
if (process.argv.includes('--check')) { if (!fs.existsSync(path.join(ROOT, OUT)) || rd(OUT) !== text) { console.error(`${OUT} is out of date. Run: node tools/handlers.mjs`); process.exit(1); } console.log(`Buttons: ${n} instructions can be read; ${ids.size} names and ${props.size} properties are allowed.`); }
else { fs.writeFileSync(path.join(ROOT, OUT), text); console.log(`${n} instructions, ${ids.size} names, ${props.size} properties`); }
