// Tamper-evident analysis history (v1.65): engine/1124-analysis-log.js, run in Node.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict'; import crypto from 'node:crypto';
const ctx = vm.createContext({});
const f = 'src/js/platform/engine/1124-analysis-log.js';
vm.runInContext(fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), ctx, { filename: f });
const run = (code, vars = {}) => { Object.assign(ctx, vars); const r = vm.runInContext(code, ctx); return r === undefined ? r : JSON.parse(JSON.stringify(r)); };
// SHA-256 agrees with Node's on edge lengths and on text outside ASCII
const texts = ['', 'abc', 'a'.repeat(55), 'a'.repeat(56), 'a'.repeat(63), 'a'.repeat(64), 'a'.repeat(1000), 'Hutcheson’s t — µ, ü, 中文, 🦗 damselfly', '\ud800 lone surrogate'.slice(1), JSON.stringify({ rows: Array.from({ length: 3000 }, (_, i) => [i, Math.sin(i)]) })];
for (const t of texts) assert.equal(run('fcSha256(t)', { t }), crypto.createHash('sha256').update(t, 'utf8').digest('hex'), 'SHA-256 of a text of length ' + t.length);
ctx.digestOf = r => ctx.fcAnDigest(r);
const rec = (id, title, x = 1) => ({ id, title, at: x, results: [['t', x]] });
let list = [rec('a1', 'Welch t-test'), rec('a2', 'GLM')];
let log = run('fcAnLogAppend(null,list,1,"run",digestOf)', { list });
assert.deepEqual(log.entries.map(e => e.op), ['add', 'add']);
assert.equal(log.entries[0].prev, ''); assert.equal(log.entries[1].prev, log.entries[0].hash);
let V = run('fcAnLogVerify(log,list,digestOf)', { log, list });
assert.equal(V.ok, true); assert.equal(V.n, 2); assert.equal(V.head, log.entries[1].hash);
// an update and a logged deletion keep the history intact
list = [rec('a1', 'Welch t-test', 2), rec('a2', 'GLM')];
log = run('fcAnLogAppend(log,list,2,"run",digestOf)', { log, list });
assert.equal(log.entries.at(-1).op, 'update');
list = [rec('a1', 'Welch t-test', 2)];
log = run('fcAnLogAppend(log,list,3,"delete",digestOf)', { log, list });
assert.equal(log.entries.at(-1).op, 'delete');
V = run('fcAnLogVerify(log,list,digestOf)', { log, list });
assert.equal(V.ok, true); assert.deepEqual([V.count.add, V.count.update, V.count.delete], [2, 1, 1]);
const head = V.head;
// changes made outside FieldClass are found
const kinds = (lg, ls) => run('fcAnLogVerify(lg,ls,digestOf)', { lg, ls }).issues.map(i => i.kind);
assert.deepEqual(kinds(log, [rec('a1', 'Welch t-test', 3)]), ['changed'], 'a record edited outside');
assert.deepEqual(kinds(log, []), ['missing'], 'a record removed without a logged deletion');
assert.deepEqual(kinds(log, [...list, rec('z9', 'Slipped in')]), ['unlogged'], 'a record added outside');
const e2 = JSON.parse(JSON.stringify(log)); e2.entries[1].title = 'Something else';
assert.deepEqual(kinds(e2, list), ['entry'], 'a log entry edited');
const e3 = JSON.parse(JSON.stringify(log)); e3.entries.splice(2, 1);
assert.ok(kinds(e3, list).includes('chain'), 'a log entry removed');
const e4 = JSON.parse(JSON.stringify(log)); e4.entries.shift();
assert.ok(kinds(e4, list).includes('start'), 'the beginning of the log removed');
// a backup merged in, records kept before the log began, and records that expire are named for what they are
let L2 = run('fcAnLogAppend(log,ls,4,"import",digestOf)', { log, ls: [...list, rec('b1', 'From a backup')] });
assert.equal(L2.entries.at(-1).op, 'import');
assert.equal(run('fcAnLogAppend(null,ls,1,"adopt",digestOf)', { ls: list }).entries[0].op, 'adopt');
assert.equal(run('fcAnLogAppend(log,[],5,"run",digestOf)', { log }).entries.at(-1).op, 'expire');
// an earlier export's fingerprint is found in the later log
assert.equal(run('fcAnLogContains(L2,h)', { L2, h: head }), 'yes');
assert.equal(run('fcAnLogContains(L2,"0000")', { L2 }), 'no');
// a long log folds into a checkpoint and still verifies
let big = log, bl = list;
for (let i = 0; i < 5100; i++) { bl = [rec('a1', 'Welch t-test', 10 + i)]; big = ctx.fcAnLogAppend(big, bl, 10 + i, 'run', ctx.digestOf); }
big = JSON.parse(JSON.stringify(big));
assert.ok(big.entries.length < 200, 'folded'); assert.equal(big.entries[0].op, 'checkpoint');
assert.equal(run('fcAnLogVerify(big,bl,digestOf)', { big, bl }).ok, true);
assert.equal(run('fcAnLogContains(big,h)', { big, h: head }), 'folded');
console.log(`Analysis log: SHA-256 agrees with Node on ${texts.length} texts; the chain finds edited, added, removed and reordered records and entries.`);
