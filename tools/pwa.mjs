// The folder for a web address, from which FieldClass can be installed as an app (v1.99).
// Use: node tools/pwa.mjs FOLDER      The folder must be new or empty.
// index.html is fieldclass.html, byte for byte. The manifest and sw.js come from src/js/platform/engine/1219-web-app.js, the pictures from web/.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), rd = f => fs.readFileSync(path.join(ROOT, f));
const size = f => { const b = rd(f); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`; };
export function make(out, html = rd('fieldclass.html')) {
  const C = vm.createContext({}); vm.runInContext(rd('src/js/platform/engine/1219-web-app.js') + ';globalThis.W={fcwaManifest,fcwaWorker,FCWA_ICONS}', C);
  const { fcwaManifest, fcwaWorker, FCWA_ICONS } = C.W, version = /const APP_VERSION='([\d.]+)'/.exec(html.toString('utf8'))[1];
  fs.mkdirSync(out, { recursive: true }); if (fs.readdirSync(out).length) throw new Error(`${out} is not empty`);
  const put = (n, d) => fs.writeFileSync(path.join(out, n), d);
  for (const [n, px] of FCWA_ICONS) { if (size('web/' + n) !== `${px}x${px}`) throw new Error(`web/${n} must be ${px} pixels`); put(n, rd('web/' + n)); }
  const shots = JSON.parse(rd('web/screenshots.json')).map(s => { put(s.file, rd('web/' + s.file)); return { src: s.file, sizes: size('web/' + s.file), type: 'image/png', form_factor: s.wide ? 'wide' : 'narrow', label: s.label }; });
  put('index.html', html); put('manifest.webmanifest', fcwaManifest(shots)); put('sw.js', fcwaWorker(version, crypto.createHash('sha256').update(html).digest('hex')));
  return version; }
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!process.argv[2]) { console.error('Use: node tools/pwa.mjs FOLDER'); process.exit(1); }
  console.log(`FieldClass ${make(path.resolve(process.argv[2]))} for a web address: ${process.argv[2]}`); }
