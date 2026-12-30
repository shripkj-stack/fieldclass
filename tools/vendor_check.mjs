// Are the libraries inside fieldclass.html really the published ones? (OSPS-QA-05.02: no binary file that nobody can review)
// Installs the packages of src/vendor/package-lock.json (fixed versions, SHA-512 checked by npm, no scripts run) into a temporary folder,
// unpacks every file of src/vendor/ and the Bengali font, and compares them with the published files, byte for byte.
//   node tools/vendor_check.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), V = path.join(ROOT, 'src/vendor'), problems = [];
const FROM = { 'blob-pdfjs.b64': 'pdfjs-dist/legacy/build/pdf.min.mjs', 'blob-pdfworker.b64': 'pdfjs-dist/legacy/build/pdf.worker.min.mjs', 'blob-openjpeg.b64': 'pdfjs-dist/wasm/openjpeg.wasm', 'blob-qcms.b64': 'pdfjs-dist/wasm/qcms_bg.wasm',
  'blob-jbig2.b64': 'pdfjs-dist/wasm/jbig2.wasm', 'blob-pdflib.b64': 'pdf-lib/dist/pdf-lib.min.js', 'blob-sheetjs.b64': '@e965/xlsx/dist/xlsx.full.min.js' };
const FONT = 'src/js/teaching/engine/043-v1-21-bengali-bilingual-papers.js', FONTS = ['noto-serif-bengali-bengali-400-normal.woff', 'noto-serif-bengali-bengali-700-normal.woff'];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-vendor-'));
try {
  for (const f of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(V, f), path.join(tmp, f));
  execFileSync('npm', ['ci', '--ignore-scripts', '--omit=optional', '--no-audit', '--no-fund'], { cwd: tmp, stdio: ['ignore', 'ignore', 'inherit'] });
  const read = p => fs.readFileSync(path.join(tmp, 'node_modules', p)), version = p => JSON.parse(read(p + '/package.json')).version, records = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/vendor.json'), 'utf8'));
  const packed = fs.readdirSync(V).filter(f => /\.b64$/.test(f)); let n = 0;
  for (const f of packed) {
    if (!FROM[f]) { problems.push(`${f}: say in tools/vendor_check.mjs which published file it is`); continue; }
    const pkg = FROM[f].split('/').slice(0, FROM[f][0] === '@' ? 2 : 1).join('/'), rec = records.find(r => r.file === 'src/vendor/' + f); let b = Buffer.from(fs.readFileSync(path.join(V, f), 'latin1').trim(), 'base64'); if (b[0] === 0x1f && b[1] === 0x8b) b = zlib.gunzipSync(b);
    // SheetJS has a note about its source in front (one comment) and a line end behind; nothing else may differ
    if (f === 'blob-sheetjs.b64') { const s = b.toString('utf8'), end = s.indexOf('*/\n') + 3; if (!s.startsWith('/* Bundled dependency:') || end < 3 || !s.endsWith('\n\n')) problems.push(`${f}: the note in front is not as expected`); b = Buffer.from(s.slice(end, -1), 'utf8'); }
    if (!b.equals(read(FROM[f]))) problems.push(`${f} is not ${FROM[f]} of ${pkg}@${version(pkg)}`); else n++;
    if (!rec || rec.version !== version(pkg)) problems.push(`${f}: tools/vendor.json says version ${rec && rec.version}, the lock file ${version(pkg)}`);
  }
  for (const f of Object.keys(FROM)) if (!packed.includes(f)) problems.push(`${f} is missing`);
  const js = fs.readFileSync(path.join(ROOT, FONT), 'utf8');
  for (const f of FONTS) if (!js.includes(read('@fontsource/noto-serif-bengali/files/' + f).toString('base64'))) problems.push(`${FONT} does not hold ${f} of @fontsource/noto-serif-bengali@${version('@fontsource/noto-serif-bengali')}`); else n++;
  if (!problems.length) console.log(`Embedded libraries: ${n} files are the ones published on npm, byte for byte.`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
