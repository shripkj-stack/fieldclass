// v1.68: exports for other tools (engine/1130-interoperability.js), run in Node: Data Package, Darwin Core Archive,
// CSL-JSON, Moodle XML, QTI 2.1, RO-Crate and the JSON Schema of the workspace. With `--write DIR` the example files are
// also written there, for tests/interop_external.py, which checks them with other people's readers and the official schemas.
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ctx = vm.createContext({});
const load = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
load('src/js/platform/engine/000a-workspace-schema.js');
for (const d of ['research/engine/002-', 'research/engine/009-']) { const [t, e, n] = d.split('/'); load(`src/js/${t}/${e}/` + fs.readdirSync(path.join(ROOT, 'src/js', t, e)).find(f => f.startsWith(n))); }
for (const f of ['1192-reference-files.js', '1193-citations.js', '1194-reviews.js']) load('src/js/research/engine/' + f);
load('src/js/platform/engine/1130-interoperability.js');
const run = (code, vars = {}) => { Object.assign(ctx, vars); const r = vm.runInContext(code, ctx); return r === undefined ? r : JSON.parse(JSON.stringify(r)); };
const fail = []; let n = 0; const ok = (c, m) => { n++; if (!c) fail.push(m) }, eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`);
const C = { version: '1.68', at: '2026-12-22T10:00:00.000Z' };
const meta = { creators: 'Pathik K. Jana (0000-0002-8721-3249); Asha Rao', institution: 'A college & museum', contact: 'a@example.org', keywords: 'damselfly; oviposition, pond', licence: 'CC BY 4.0', location: 'Debra, West Bengal', methods: 'Transect counts <5 m from the water' };
const D = { id: 7, name: 'Damselfly records', description: 'Counts at "three" ponds, 2026', _v: 2, _hash: 'abc123', meta,
  columns: ['Record', 'Species', 'Date', 'Lat', 'Long', 'Count', 'Site', 'Sex', 'Perched', 'Length'],
  rows: [['r1', 'Onychargia atrocyana', '2026-07-01', '22.36', '87.55', '3', 'Pond, north', 'male', 'Yes', '31.5'], ['r2', 'Ceriagrion cerinorubellum', '2026-07-02', '22.37', '87.56', '0', 'Pond "B"', 'female', 'No', '33'], ['r3', 'Onychargia atrocyana', '2026-07-05', '22.40', '87.50', '12', 'Line\nbreak', 'male', '', '']],
  schema: { Record: { type: 'text', required: true, unique: true, description: 'Record number' }, Species: { type: 'text' }, Date: { type: 'date' }, Lat: { type: 'number', unit: '°', min: -90, max: 90 }, Long: { type: 'number' }, Count: { type: 'number', integer: true, min: 0, description: 'Individuals' }, Site: { type: 'text' }, Sex: { type: 'categorical', choices: ['male', 'female'] }, Perched: { type: 'boolean' }, Length: { type: 'number', unit: 'mm' } } };

// CSV
eq(run('ioParseCsv(ioCsv(D.columns,D.rows))', { D }), [D.columns, ...D.rows], 'CSV written and read back');
eq(run(`ioParseCsv('a,b\\r\\n"",2\\n,\\n')`), [['a', 'b'], ['', '2'], ['', '']], 'empty cells are kept');
eq(run(`ioParseCsv(ioCsv(['x'],[['=1+1'],[' lead'],['-3']]))`), [['x'], ['=1+1'], [' lead'], ['-3']], 'values are written exactly as recorded');

// Data Package
const files = run('ioDataPackage([D,{...D,id:8}],C)', { D, C }), pkg = JSON.parse(files.find(f => f[0] === 'datapackage.json')[1]), F = Object.fromEntries(pkg.resources[0].schema.fields.map(f => [f.name, f]));
eq(files.map(f => f[0]), ['data/damselfly-records.csv', 'data/damselfly-records-2.csv', 'datapackage.json'], 'one file per dataset, with names that differ');
eq([F.Count.type, F.Length.type, F.Length.unit, F.Date.type, F.Perched.type, F.Sex.constraints.enum], ['integer', 'number', 'mm', 'date', 'boolean', ['male', 'female']], 'types, units and allowed values');
eq(F.Record.constraints, { required: true, unique: true }, 'required and unique'); eq(F.Count.constraints, { minimum: 0 }, 'range');
eq([pkg.fieldclass.version, pkg.fieldclass.exported, pkg.resources[0].fieldclass.version, pkg.licenses[0].name], ['1.68', C.at, 2, 'CC-BY-4.0'], 'provenance and licence');
const bad = run('ioField("N",{type:"number"},[["1"],["n/a"]],0)'); ok(bad.type === 'string' && /1 value does not fit/.test(bad.note), 'a column with a value that is not a number is given as text, and says so');
const back = run('ioReadDataPackage(M)', { M: Object.fromEntries(files) });
eq([back.problems, back.datasets.length, back.datasets[0].rows, back.datasets[0].columns], [[], 2, D.rows, D.columns], 'read back unchanged');
eq([back.datasets[0].schema.Count.integer, back.datasets[0].schema.Sex.type, back.datasets[0].schema.Sex.choices, back.datasets[0].schema.Length.unit, back.datasets[0].schema.Record.unique, back.datasets[0].meta.licence], [true, 'categorical', ['male', 'female'], 'mm', true, 'CC BY 4.0'], 'data dictionary read back');
ok(run('ioReadDataPackage({"a.csv":"x"}).error'), 'a zip without datapackage.json is refused');
ok(run('ioReadDataPackage({"p/datapackage.json":JSON.stringify({resources:[{name:"a",path:"https://x.org/a.csv"},{name:"b",path:"b.csv"}]}),"p/b.csv":"v\\nNA\\n4\\n"})').problems.length === 1, 'data on the internet are not fetched, and this is said');

// Darwin Core
const guess = run('dwcGuess(D.columns)', { D }); eq([guess.occurrenceID, guess.scientificName, guess.eventDate, guess.decimalLatitude, guess.decimalLongitude, guess.individualCount, guess.locality, guess.sex], ['Record', 'Species', 'Date', 'Lat', 'Long', 'Count', 'Site', 'Sex'], 'columns matched to Darwin Core terms');
const fixed = { basisOfRecord: 'HumanObservation', countryCode: 'IN', geodeticDatum: 'WGS84' }, A = run('dwcArchive(D,map,fixed,C)', { D, map: guess, fixed, C });
eq([A.problems, A.warnings, A.n], [[], [], 3], 'a complete dataset has nothing to correct');
const occ = run('ioParseCsv(t)', { t: A.files[0][1] }), ix = t => occ[0].indexOf(t);
eq([occ[0][0], occ.length, occ[2][ix('occurrenceStatus')], occ[1][ix('occurrenceStatus')], occ[1][ix('countryCode')]], ['occurrenceID', 4, 'absent', 'present', 'IN'], 'a count of 0 is an absence');
ok(A.files[1][1].includes(`index="${ix('scientificName')}" term="http://rs.tdwg.org/dwc/terms/scientificName"`), 'meta.xml numbers the columns as in the file');
const P = (map, fixed, rows) => run('dwcTable({...D,rows},map,fixed)', { D, map, fixed, rows: rows || D.rows });
ok(P(guess, {}).problems.some(p => /basisOfRecord is required/.test(p)), 'basisOfRecord is asked for');
const R = (i, v) => D.rows.map((r, k) => k ? r : r.map((x, j) => j === i ? v : x));
for (const [i, v, re] of [[2, '01/07/2026', /eventDate must be/], [3, '122', /decimalLatitude must be/], [4, 'E 87', /decimalLongitude must be/], [1, '', /scientificName is empty in 1 record\./], [0, 'r2', /must be different/], [5, '2.5', /whole number/]]) ok(P(guess, fixed, R(i, v)).problems.some(p => re.test(p)), `${v || 'an empty name'} is reported (${re})`);
const noId = { ...guess }; delete noId.occurrenceID; const G = P(noId, fixed); ok(G.rows[0][0] === 'fieldclass:7:1' && G.warnings.some(w => /row numbers/.test(w)), 'made-up identifiers come with a warning');
ok(run('dwcArchive({...D,meta:{}},map,fixed,C)', { D, map: guess, fixed, C }).warnings.some(w => /GBIF accepts only/.test(w)), 'a missing licence is mentioned');

// CSL-JSON
const L = [{ author: 'Jana, P. K.; Mallick, P. H.; Bhattacharya, T.', year: '2024', title: 'Oviposition host preference', journal: 'Journal of Threatened Taxa', doi: 'https://doi.org/10.11609/jott.1', abstract: 'Text', keywords: 'odonata; host' }, { author: 'Jana, P. K.', year: 2024, title: 'Another', journal: '' }, { author: 'R Core Team', year: '', title: 'R' }];
const J = run('cslFrom(L)', { L });
eq([J[0].id, J[1].id, J[0].author[0], J[0].DOI, J[0].issued, J[1].type], ['jana2024', 'jana2024a', { family: 'Jana', given: 'P. K.' }, '10.11609/jott.1', { 'date-parts': [[2024]] }, 'document'], 'references as CSL-JSON');
{ const ids = run('cslFrom(L).map(r=>r.id)', { L: Array.from({ length: 60 }, () => ({ author: 'Jana, P. K.', year: 2020, title: 'x' })) }); eq([new Set(ids).size, ids[26], ids[27]], [60, 'jana2020z', 'jana2020-27'], 'citation keys never repeat'); }
const JB = run('cslTo(t).recs', { t: JSON.stringify(J) }); eq([JB[0].author, JB[0].year, JB[0].title, JB[0].journal, JB[0].doi, JB[0].keywords], [L[0].author, '2024', L[0].title, L[0].journal, '10.11609/jott.1', L[0].keywords], 'CSL-JSON read back');
const Z = run('cslTo(t).recs[0]', { t: JSON.stringify([{ type: 'book', title: 'The <i>Odonata</i>', author: [{ family: 'Berg', given: 'A.', 'non-dropping-particle': 'van den' }, { literal: 'WHO' }], issued: { raw: 'March 1999' } }]) }); eq([Z.author, Z.year, Z.title], ['van den Berg, A.; WHO', '1999', 'The Odonata'], 'another program\'s CSL-JSON');
ok(run("cslTo('{\"a\":1}').error") && run("cslTo('x').error"), 'other files are refused');

// question bank
const px = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const Q = [{ id: 1, type: 'MCQ', question: 'Is x < y & "z"?\nChoose one.', options: ['Yes', 'No <b>', 'Maybe', 'Never'], correct: 'B', answer: 'Because ]]> of that', subject: 'Zoology', topic: 'Odonata/Anisoptera', marks: 2, difficulty: 'Easy', bloom: 'Recall', image: { src: 'data:image/png;base64,' + px } },
  { id: 2, type: 'True/False', question: 'Damselflies are insects.', options: ['True', 'False'], correct: 'A', marks: 1, subject: 'Zoology', topic: 'Odonata/Anisoptera' }, { id: 3, type: 'Fill in the blank', question: 'Order of dragonflies: ____', answer: 'Odonata', marks: 1, subject: 'Zoology' },
  { id: 4, type: 'Long answer', question: 'Discuss oviposition.', answer: 'Points:\n1. host\n2. guard', marks: 10, subject: 'Zoology' }, { id: 5, type: 'MCQ', question: 'No key', options: ['a', 'b'], marks: 1 }, { id: 6, type: 'Fill in the blank', question: 'Empty', answer: '' }];
eq(run('qxProblems(Q)', { Q }).map(p => p[0]), [4, 5], 'questions without a key are named'); const mx = run('moodleXml(Q,C)', { Q, C }), qt = run('qtiPackage(Q,C)', { Q, C });
eq([...mx.matchAll(/<question type="(\w+)"/g)].map(m => m[1]), ['category', 'multichoice', 'truefalse', 'category', 'shortanswer', 'essay'], 'Moodle question types, in categories');
ok(mx.includes('$course$/top/Zoology/Odonata//Anisoptera') && /fraction="100" format="html"><text><!\[CDATA\[No &lt;b&gt;/.test(mx), 'the right option is marked; categories escaped');
eq([qt.n, qt.files.length, qt.files[0][0]], [4, 6, 'imsmanifest.xml'], 'QTI items, one picture, manifest'); ok(qt.files.find(f => f[0] === 'items/fc-q1.xml')[1].includes('<correctResponse><value>opt2</value>'), 'QTI key');

// RO-Crate and the workspace schema
const crate = run('ioRoCrate(f,o)', { f: [['1_references/a b.csv', 10, 'ff'], ['README.md', 5, '']], o: { name: 'Review', description: 'x', people: [{ name: 'P Jana', orcid: '0000-0002-8721-3249' }, { name: 'A Rao' }], licence: 'CC BY 4.0', version: '1.68', at: C.at, about: { 'README.md': 'Read first' } } });
const g = JSON.parse(crate)['@graph']; eq([g[1].hasPart[0]['@id'], g.filter(e => e['@type'] === 'Person').length], ['1_references/a%20b.csv', 2], 'RO-Crate');
const S = run('ioWorkspaceSchema("1.68")'), W = run('FC_WORKSPACE'); eq(Object.keys(S.properties.state.properties), W.map(w => w[0]), 'every kind of record is in the schema');
ok(Object.keys(run('FC_WS_FIELDS')).every(k => W.some(w => w[0] === k)), 'no fields for an unknown kind');

const w = process.argv.indexOf('--write'); if (w > 0) { const dir = path.resolve(process.argv[w + 1]), put = (f, t) => { f = path.join(dir, f); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, t) };
  files.forEach(f => put('package/' + f[0], f[1])); A.files.forEach(f => put('dwca/' + f[0], f[1])); put('dwc_terms.json', JSON.stringify(run('DWC_TERMS.map(t=>t[0])'))); put('refs.json', JSON.stringify(J)); put('moodle.xml', mx); qt.files.forEach(f => put('qti/' + f[0], f[1].b64 ? Buffer.from(f[1].b64, 'base64') : f[1]));
  put('crate/ro-crate-metadata.json', crate); put('crate/1_references/a b.csv', '0123456789'); put('crate/README.md', '12345'); put('workspace.schema.json', JSON.stringify(S)); }
if (fail.length) { console.error('Interoperability:\n - ' + fail.join('\n - ')); process.exit(1) }
console.log(`Interoperability: ${n} checks of the exports passed (Data Package, Darwin Core, CSL-JSON, Moodle XML, QTI, RO-Crate, JSON Schema).`);
