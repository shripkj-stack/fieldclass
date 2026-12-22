// v1.67: simulation studies. Fixed cases show agreement with R on examples; simulations show how a method behaves over
// many datasets drawn from a known truth. Each scenario simulates data with a seeded generator, runs the method through
// fcRun (the path users run), and reports Type I error, power, bias, 95% CI coverage and convergence, with a pass band
// for each rate that has one. Bands come from theory or from the literature cited in validation/simulations.json; a band
// can say that a method is known to fall short (DerSimonian–Laird with few studies), so the table shows it honestly.
//   node simulations.mjs          run, check every band, and check the results match validation/simulations.json
//   node simulations.mjs --write  run and write validation/simulations.json
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'validation/simulations.json');
const engines = fs.readFileSync(path.join(ROOT, 'tools/manifest.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => /\/engine\/[^/]+\.js$/.test(s));
const ctx = vm.createContext({}); for (const f of engines) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const { fcRun, xaModel, gammaQ } = ctx;
// ---- seeded random numbers (mulberry32; normal by Box–Muller; gamma by Marsaglia–Tsang; Poisson by inversion)
function rng(seed) { let a = seed >>> 0; const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 };
  let spare = null; const norm = (m = 0, s = 1) => { if (spare !== null) { const z = spare; spare = null; return m + s * z } let x, y, r; do { x = 2 * u() - 1; y = 2 * u() - 1; r = x * x + y * y } while (!r || r >= 1); const f = Math.sqrt(-2 * Math.log(r) / r); spare = y * f; return m + s * x * f };
  const gamma = k => { if (k < 1) return gamma(k + 1) * Math.pow(u(), 1 / k); const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { x = norm(); v = 1 + c * x } while (v <= 0); v = v * v * v; const w = u(); if (w < 1 - 0.0331 * x ** 4 || Math.log(w) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v } };
  const pois = mu => { if (mu > 30) return Math.max(0, Math.round(norm(mu, Math.sqrt(mu)))); let k = 0, p = Math.exp(-mu), F = p; const w = u(); while (w > F) { k++; p *= mu / k; F += p } return k };
  return { u, norm, gamma, pois, nb: (mu, th) => pois(mu * gamma(th) / th) } }
const tally = () => ({ n: 0, rej: 0, cov: 0, conv: 0, sum: 0 });
const pct = (k, n) => n ? k / n : NaN;
// ---- the scenarios
const S = [];
const add = s => S.push(s);
const tScen = (id, variant, label, n1, n2, s1, s2, delta, reps, bands, note) => add({ id, method: 't-test-two-sample', label, reps, bands, note, run(R) {
  const T = tally(); for (let i = 0; i < reps; i++) { const a = Array.from({ length: n1 }, () => R.norm(delta, s1)), b = Array.from({ length: n2 }, () => R.norm(0, s2));
    const r = fcRun('t-test-two-sample', { a, b }, { method: variant }).raw; if (!Number.isFinite(r.p)) continue; T.n++; T.conv++;
    if (r.p < 0.05) T.rej++; if (r.lo <= delta && delta <= r.hi) T.cov++; T.sum += r.diff - delta } return T } });
tScen('t-student-null', 'student', 'Student t, equal variances, n = 15 + 15, no difference', 15, 15, 1, 1, 0, 4000, { typeI: [0.040, 0.060], coverage: [0.940, 0.960], bias: [-0.03, 0.03] }, 'Assumptions hold: exact by theory.');
tScen('t-student-hetero', 'student', 'Student t, SD 3 in the smaller group (n = 10) and 1 in the larger (n = 30), no difference', 10, 30, 3, 1, 0, 4000, { typeI: [0.10, 0.30] }, 'Known failure: with the larger variance in the smaller group, Student t rejects far too often (Welch 1947; Ruxton 2006). The band is where it is expected to fall, not a pass.');
tScen('t-welch-hetero', 'welch', 'Welch t, the same unequal SDs and sizes, no difference', 10, 30, 3, 1, 0, 4000, { typeI: [0.040, 0.060], coverage: [0.940, 0.960], bias: [-0.06, 0.06] }, 'Welch’s correction keeps the error rate near 5% (Ruxton 2006).');
tScen('t-welch-power', 'welch', 'Welch t, n = 15 + 15, true difference 1 SD', 15, 15, 1, 1, 1, 4000, { power: [0.72, 0.78], coverage: [0.940, 0.960] }, 'Power by theory (R power.t.test(n = 15, delta = 1) = 0.753).');
const groups = (R, ns, sds, means) => ns.map((n, j) => Array.from({ length: n }, () => R.norm(means[j], sds[j])));
add({ id: 'anova-null', method: 'anova-one-way', label: 'One-way ANOVA, 3 groups of 10, equal variances, no difference', reps: 3000, bands: { typeI: [0.040, 0.060] }, note: 'Assumptions hold: exact by theory.', run(R) {
  const T = tally(); for (let i = 0; i < this.reps; i++) { const r = fcRun('anova-one-way', { groups: groups(R, [10, 10, 10], [1, 1, 1], [0, 0, 0]) }).raw; if (!Number.isFinite(r.p)) continue; T.n++; T.conv++; if (r.p < 0.05) T.rej++ } return T } });
add({ id: 'anova-hetero', method: 'anova-one-way', label: 'One-way ANOVA, groups of 6, 12, 24 with SD 3, 1.5, 1, no difference', reps: 3000, bands: { typeI: [0.10, 0.30] }, note: 'Known failure of the classical F test when the smallest group has the largest variance; use Welch’s ANOVA (Welch 1951).', run(R) {
  const T = tally(); for (let i = 0; i < this.reps; i++) { const r = fcRun('anova-one-way', { groups: groups(R, [6, 12, 24], [3, 1.5, 1], [0, 0, 0]) }).raw; if (!Number.isFinite(r.p)) continue; T.n++; T.conv++; if (r.p < 0.05) T.rej++ } return T } });
add({ id: 'welch-anova-hetero', method: 'welch-anova-posthoc', label: 'Welch ANOVA, groups of 6, 12, 24 with SD 3, 1.5, 1, no difference', reps: 3000, bands: { typeI: [0.035, 0.070] }, note: 'Welch’s F keeps close to 5%, slightly liberal with groups as small as 6 (Welch 1951; Delacre et al. 2019).', run(R) {
  const T = tally(); for (let i = 0; i < this.reps; i++) { const r = fcRun('welch-anova-posthoc', { op: 'gcWelch', groups: groups(R, [6, 12, 24], [3, 1.5, 1], [0, 0, 0]) }).raw; if (!Number.isFinite(r.p)) continue; T.n++; T.conv++; if (r.p < 0.05) T.rej++ } return T } });
add({ id: 'mw-null', method: 'mann-whitney', label: 'Mann–Whitney (exact), 12 + 12 from one normal distribution', reps: 3000, bands: { typeI: [0.030, 0.055] }, note: 'The exact test cannot exceed 5% beyond Monte Carlo error; it is slightly conservative because the statistic is discrete.', run(R) {
  const T = tally(); for (let i = 0; i < this.reps; i++) { const x = Array.from({ length: 12 }, () => R.norm()), y = Array.from({ length: 12 }, () => R.norm()); const r = fcRun('mann-whitney', { x, y }).raw; if (!Number.isFinite(r.p)) continue; T.n++; T.conv++; if (r.p < 0.05) T.rej++ } return T } });
const glmRun = (y, A, fam) => { const M1 = xaModel({ y, factors: { A }, nums: {}, terms: [['A']], fam, link: 'log' }), M0 = xaModel({ y, factors: {}, nums: {}, terms: [], fam, link: 'log' });
  const f1 = fcRun('glm', { op: 'xaFitModel', M: M1 }).raw, f0 = fcRun('glm', { op: 'xaFitModel', M: M0 }).raw; if (f1.error || f0.error || !f1.conv) return null; const LR = Math.max(0, 2 * (f1.ll - f0.ll)); return { b: f1.beta[1], se: f1.se[1], p: gammaQ(0.5, LR / 2) } };
const glmScen = (id, fam, label, mu, n, th, reps, bands, note) => add({ id, method: 'glm', label, reps, bands, note, run(R) {
  const T = tally(); const A = Array.from({ length: 2 * n }, (_, i) => i < n ? 'a' : 'b'); for (let i = 0; i < reps; i++) { const y = A.map(() => fam === 'poisson' ? R.pois(mu) : R.nb(mu, th)); T.n++;
    const r = glmRun(y, A, fam); if (!r) continue; T.conv++; if (r.p < 0.05) T.rej++; if (Math.abs(r.b) <= 1.959964 * r.se) T.cov++; T.sum += r.b } return T } });
glmScen('glm-poisson-null', 'poisson', 'Poisson GLM, 2 groups of 20, mean 3, no difference (likelihood-ratio test)', 3, 20, 0, 1500, { typeI: [0.035, 0.065], coverage: [0.935, 0.965], convergence: [0.999, 1] }, 'Large-sample theory; close to nominal at this size (McCullagh & Nelder 1989).');
glmScen('glm-nb-null', 'nbinom', 'Negative binomial GLM, 2 groups of 25, mean 5, θ = 2, no difference', 5, 25, 2, 500, { typeI: [0.025, 0.085], coverage: [0.915, 0.975], convergence: [0.98, 1] }, 'Likelihood-ratio tests with θ estimated are slightly liberal in small samples (Lloyd-Smith 2007); the band allows for that.');
const metaData = (R, k, tau2, mu) => Array.from({ length: k }, () => { const vi = 0.02 + 0.18 * R.u(); return { yi: R.norm(mu, Math.sqrt(tau2 + vi)), vi } });
const metaScen = (id, label, model, kh, k, tau2, reps, bands, note) => add({ id, method: 'meta-random-effects', label, reps, bands, note, run(R) {
  const T = tally(); for (let i = 0; i < reps; i++) { const arr = metaData(R, k, tau2, 0.3); const f = fcRun('meta-random-effects', { op: 'metaFit', arr, model, kh, z: 1.959964 }).raw; if (!f || !Number.isFinite(f.lo)) continue; T.n++; T.conv++;
    if (f.lo <= 0.3 && 0.3 <= f.hi) T.cov++; T.sum += f.mu - 0.3 } return T } });
metaScen('meta-dl-k5', 'Random effects, DerSimonian–Laird, 5 studies, τ² = 0.1', 'random', false, 5, 0.1, 2000, { coverage: [0.84, 0.94], bias: [-0.03, 0.03] }, 'Known shortfall: the DL interval is too narrow with few studies (IntHout et al. 2014); its coverage is expected below 95%.');
metaScen('meta-reml-k5', 'Random effects, REML, 5 studies, τ² = 0.1', 'reml', false, 5, 0.1, 2000, { coverage: [0.84, 0.95], bias: [-0.03, 0.03] }, 'Like DL, REML with a z interval undercovers with few studies (IntHout et al. 2014).');
metaScen('meta-reml-kh-k5', 'Random effects, REML with Knapp–Hartung, 5 studies, τ² = 0.1', 'reml', true, 5, 0.1, 2000, { coverage: [0.935, 0.985], bias: [-0.03, 0.03] }, 'The Knapp–Hartung t interval restores coverage to about 95%, and is often slightly conservative with few studies (IntHout et al. 2014; Röver et al. 2015).');
add({ id: 'ml-few-clusters', method: 'meta-multilevel', label: 'Three-level meta-analysis, 5 clusters of 3 effects, t test with k − p df', reps: 400, bands: { coverage: [0.90, 0.985], bias: [-0.05, 0.05], convergence: [0.99, 1] }, note: 'With few clusters a t-based interval is close to nominal (Van den Noortgate et al. 2013); the band is wide because of Monte Carlo error at 400 runs.', run(R) {
  const T = tally(); for (let i = 0; i < this.reps; i++) { const y = [], v = [], cl = []; for (let c = 0; c < 5; c++) { const u = R.norm(0, Math.sqrt(0.05)); for (let e = 0; e < 3; e++) { const vi = 0.02 + 0.1 * R.u(); y.push(R.norm(0.3 + u, Math.sqrt(0.03 + vi))); v.push(vi); cl.push('c' + c) } }
    T.n++; const f = fcRun('meta-multilevel', { op: 'mlFit', y, v, X: y.map(() => [1]), cl, opt: { test: 't' } }).raw; if (!f || f.error || !Number.isFinite(f.lo[0])) continue; T.conv++; if (f.lo[0] <= 0.3 && 0.3 <= f.hi[0]) T.cov++; T.sum += f.b[0] - 0.3 } return T } });
add({ id: 'kw-null', method: 'kruskal-wallis', label: 'Kruskal–Wallis, 3 groups of 8 from one skewed (exponential) distribution', reps: 3000, bands: { typeI: [0.035, 0.060] }, note: 'The chi-square approximation is close to 5%, slightly conservative with small groups (Kruskal & Wallis 1952).', run(R) {
  const T = tally(); for (let i = 0; i < this.reps; i++) { const g = [0, 1, 2].map(() => Array.from({ length: 8 }, () => -Math.log(1 - R.u()))); const r = fcRun('kruskal-wallis', { groups: g }).raw; if (!Number.isFinite(r.p)) continue; T.n++; T.conv++; if (r.p < 0.05) T.rej++ } return T } });
add({ id: 'pearson-ci', method: 'correlation-pearson', label: 'Pearson correlation, n = 20 bivariate normal with ρ = 0.5: Fisher-z 95% interval', reps: 3000, bands: { coverage: [0.935, 0.965], bias: [-0.04, 0.01] }, note: 'The Fisher-z interval is close to nominal for bivariate normal data; r is slightly biased towards 0 (Fisher 1921; bias about −ρ(1−ρ²)/2n = −0.009).', run(R) {
  const T = tally(), rho = 0.5; for (let i = 0; i < this.reps; i++) { const x = [], y = []; for (let j = 0; j < 20; j++) { const a = R.norm(), b = R.norm(); x.push(a); y.push(rho * a + Math.sqrt(1 - rho * rho) * b) }
    const r = fcRun('correlation-pearson', { x, y }).raw; if (!Number.isFinite(r.lo)) continue; T.n++; T.conv++; if (r.lo <= rho && rho <= r.hi) T.cov++; T.sum += r.r - rho } return T } });
add({ id: 'chisq-null', method: 'chi-square-independence', label: 'Chi-square test of independence, 2 × 3 table, n = 120, independent margins', reps: 3000, bands: { typeI: [0.040, 0.060] }, note: 'With every expected count above 5 the chi-square approximation is close to 5% (Cochran 1954).', run(R) {
  const T = tally(), pr = [0.4, 0.6], pc = [0.2, 0.3, 0.5]; for (let i = 0; i < this.reps; i++) { const t = [[0, 0, 0], [0, 0, 0]]; for (let j = 0; j < 120; j++) { const a = R.u() < pr[0] ? 0 : 1, u = R.u(), b = u < pc[0] ? 0 : u < pc[0] + pc[1] ? 1 : 2; t[a][b]++ }
    const r = fcRun('chi-square-independence', { table: t }).raw; if (!Number.isFinite(r.p)) continue; T.n++; T.conv++; if (r.p < 0.05) T.rej++ } return T } });
add({ id: 'chapman-n400', method: 'mark-recapture-closed', label: 'Lincoln–Petersen (Chapman), N = 400, 80 marked, 80 caught: relative bias and Poisson-interval coverage', reps: 3000, bands: { relBias: [-0.03, 0.03], coverage: [0.95, 1], coverageNormal: [0.92, 0.97] }, note: 'Chapman’s estimator is nearly unbiased when M·C exceeds 4N (Robson & Regier 1964). The interval from Poisson limits on recaptures ignores that a fifth of the population was caught, so it is conservative here (Seber 1982 advises it only when fewer than a tenth of the catch are recaptures); the normal-approximation interval is a little too narrow (about 92%). Neither is ideal at this design.', run(R) {
  const T = tally(), N = 400, Mk = 80, C = 80; for (let i = 0; i < this.reps; i++) { let marked = Mk, left = N, Rr = 0; for (let j = 0; j < C; j++) { if (R.u() < marked / left) { Rr++; marked-- } left-- }
    const r = fcRun('mark-recapture-closed', { op: 'bioChapman', args: [Mk, C, Rr] }).raw; if (!Number.isFinite(r.ch)) continue; T.n++; T.conv++; if (r.pLo <= N && N <= r.pHi) T.cov++; if (r.nLo <= N && N <= r.nHi) T.cov2 = (T.cov2 || 0) + 1; T.sum += (r.ch - N) / N } return T } });
// exact coverage of the proportion intervals over a grid of true p (no simulation needed)
const exactCov = (n, method) => { const ps = Array.from({ length: 99 }, (_, i) => (i + 1) / 100), cover = p => { let c = 0; for (let x = 0; x <= n; x++) { const I = fcRun('goodness-of-fit', { op: 'fcPropCI', x, n, method, conf: 0.95 }).raw;
  if (I.lo <= p && p <= I.hi) c += Math.exp(ctx.lnChoose(n, x) + x * Math.log(p) + (n - x) * Math.log1p(-p)) } return c }; const cs = ps.map(cover); return { mean: cs.reduce((a, b) => a + b, 0) / cs.length, min: Math.min(...cs) } };
for (const [method, n, bands, note] of [['wilson', 10, { meanCoverage: [0.935, 0.965] }, 'Wilson’s mean coverage over p is close to 95% (Newcombe 1998; Brown, Cai & DasGupta 2001); its minimum can dip, near p = 0 or 1.'], ['wilson', 30, { meanCoverage: [0.940, 0.960] }, 'As above.'], ['cp', 10, { minCoverage: [0.95, 1] }, 'Clopper–Pearson never covers less than 95% (by construction), so it is wider (Newcombe 1998).'], ['cp', 30, { minCoverage: [0.95, 1] }, 'As above.']])
  add({ id: `propci-${method}-n${n}`, method: 'goodness-of-fit', label: `${method === 'cp' ? 'Clopper–Pearson' : 'Wilson score'} 95% interval for a proportion, n = ${n}: exact coverage over p = 0.01 … 0.99`, reps: 0, exact: true, bands, note, run() { return exactCov(n, method) } });
// ---- run
const t0 = Date.now(), results = [];
for (const [i, s] of S.entries()) { const t = Date.now(), T = s.run(rng(20261221 + 7919 * i)); let m;
  if (s.exact) m = { meanCoverage: T.mean, minCoverage: T.min };
  else m = { runs: T.n, convergence: pct(T.conv, T.n), ...(s.bands.typeI ? { typeI: pct(T.rej, T.conv) } : {}), ...(s.bands.power ? { power: pct(T.rej, T.conv) } : {}), ...(s.bands.coverage ? { coverage: pct(T.cov, T.conv) } : {}), ...(s.bands.bias ? { bias: T.sum / T.conv } : {}), ...(s.bands.relBias ? { relBias: T.sum / T.conv } : {}), ...(s.bands.coverageNormal ? { coverageNormal: pct(T.cov2 || 0, T.conv) } : {}) };
  const checks = Object.entries(s.bands).map(([k, [lo, hi]]) => ({ rate: k, value: m[k], band: [lo, hi], pass: m[k] >= lo && m[k] <= hi }));
  results.push({ id: s.id, method: s.method, label: s.label, runs: s.exact ? 'exact' : T.n, seed: 20261221 + 7919 * i, results: m, checks, pass: checks.every(c => c.pass), note: s.note, seconds: +((Date.now() - t) / 1000).toFixed(1) }) }
const fails = results.filter(r => !r.pass);
const doc = { generated_by: 'tests/simulations.mjs', description: 'Simulation studies of FieldClass methods, run through fcRun with fixed seeds. Each rate is checked against its band (validation/README.md, section 6b).', scenarios: results };
if (process.argv.includes('--write')) fs.writeFileSync(OUT, JSON.stringify(doc, null, 1) + '\n');
else { const old = JSON.parse(fs.readFileSync(OUT, 'utf8')).scenarios, drift = [];
  for (const r of results) { const o = old.find(x => x.id === r.id); if (!o) { drift.push(`${r.id}: not in simulations.json (run with --write)`); continue }
    for (const [k, v] of Object.entries(r.results)) if (typeof v === 'number' && Math.abs(v - o.results[k]) > 0.005 * Math.max(1, Math.abs(o.results[k]))) drift.push(`${r.id} ${k}: ${v} now, ${o.results[k]} committed`) }
  if (old.length !== results.length) drift.push(`${old.length} scenarios committed, ${results.length} run`);
  if (drift.length) { console.log('The simulation results differ from validation/simulations.json:\n' + drift.join('\n')); process.exit(1) } }
for (const r of results) console.log(`${r.pass ? '✓' : '✗'} ${r.id.padEnd(22)} ${r.checks.map(c => `${c.rate} ${c.value.toFixed(3)} [${c.band.join('–')}]`).join('  ')}  (${r.seconds} s)`);
if (fails.length) { console.log(`${fails.length} scenario(s) outside their bands: ${fails.map(f => f.id).join(', ')}`); process.exit(1) }
console.log(`Simulations: ${results.length} scenarios for ${new Set(results.map(r => r.method)).size} methods, all within their bands (${((Date.now() - t0) / 1000).toFixed(0)} s).`);
