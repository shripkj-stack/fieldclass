// The JSON Schema of a FieldClass backup, from the workspace description in the source (v1.68).
//   node tools/schema.mjs          write docs/schema/fieldclass-workspace.schema.json
//   node tools/schema.mjs --check  exit code 1 if the file is not up to date (run by `npm run checks`)
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ctx = vm.createContext({}), read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
for (const f of ['000a-workspace-schema.js', '1130-interoperability.js']) vm.runInContext(read('src/js/platform/engine/' + f), ctx);
const version = /APP_VERSION\s*=\s*'([\d.]+)'/.exec(read('src/js/platform/engine/000-start.js'))[1], out = path.join(ROOT, 'docs/schema/fieldclass-workspace.schema.json');
const text = JSON.stringify(vm.runInContext(`ioWorkspaceSchema('${version}')`, ctx), null, 2) + '\n';
if (process.argv.includes('--check')) { if (!fs.existsSync(out) || fs.readFileSync(out, 'utf8') !== text) { console.error('docs/schema/fieldclass-workspace.schema.json is out of date: run `node tools/schema.mjs`'); process.exit(1) } console.log('The JSON Schema of the workspace is up to date.'); }
else { fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, text); console.log('Wrote ' + path.relative(ROOT, out)); }
