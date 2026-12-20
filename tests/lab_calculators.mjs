// v1.66: laboratory calculators — hand-calculated cases, extreme values, unit conversions and dimensional checks that
// refuse impossible inputs. Expected values are worked out by hand in the comments (or come from a published table).
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ctx = vm.createContext({});
const engines = fs.readFileSync(path.join(ROOT, 'tools/manifest.txt'), 'utf8').split('\n').map(s => s.trim()).filter(s => /\/engine\/[^/]+\.js$/.test(s));
for (const f of engines) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const run = (op, input) => vm.runInContext(`fcRun('lab-calculators',${JSON.stringify({ op, ...input })}).raw`, ctx);
const fail = []; let n = 0;
const eq = (label, got, want, tol = 1e-9) => { n++; const ok = Number.isFinite(got) && Math.abs(got - want) <= tol * Math.max(1, Math.abs(want)); if (!ok) fail.push(`${label}: ${got}, expected ${want}`) };
const refused = (label, r) => { n++; if (!(r && r.error)) fail.push(`${label}: not refused (${JSON.stringify(r)})`) };
// ---- molarity: mass = M × V × MW. 0.1 M NaCl, 250 mL, 58.44 g/mol: 0.1 × 0.25 × 58.44 = 1.461 g
eq('molar mass to weigh', run('solveMolar', { o: { M: 0.1, V: 0.25, MW: 58.44 } }).value, 1.461);
eq('molar molarity', run('solveMolar', { o: { mass: 1.461, V: 0.25, MW: 58.44 } }).value, 0.1);   // 1.461 / (0.25 × 58.44)
eq('molar volume', run('solveMolar', { o: { mass: 5.844, M: 0.2, MW: 58.44 } }).value, 0.5);      // 5.844 / (0.2 × 58.44)
eq('molar extreme (1 nM, 1 µL)', run('solveMolar', { o: { M: 1e-9, V: 1e-6, MW: 150000 } }).value, 1.5e-10);
refused('molarity with a negative volume', run('solveMolar', { o: { M: 0.1, V: -0.25, MW: 58.44 } }));
refused('molarity with a zero molar mass', run('solveMolar', { o: { M: 0.1, V: 0.25, MW: 0 } }));
refused('molarity with two blanks', run('solveMolar', { o: { M: 0.1 } }));
// ---- dilution C1V1 = C2V2: 10 × V1 = 0.5 × 100 → V1 = 5
eq('C1V1 stock volume', run('solveC1V1', { o: { C1: 10, C2: 0.5, V2: 100 } }).value, 5);
eq('C1V1 final concentration', run('solveC1V1', { o: { C1: 10, V1: 5, V2: 100 } }).value, 0.5);
eq('C1V1 equal concentrations (no dilution)', run('solveC1V1', { o: { C1: 2, C2: 2, V2: 50 } }).value, 50);
refused('a final concentration above the stock', run('solveC1V1', { o: { C1: 0.5, C2: 10, V2: 100 } }));
refused('a stock volume above the final volume', run('solveC1V1', { o: { C1: 10, V1: 200, V2: 100 } }));
refused('a zero stock concentration', run('solveC1V1', { o: { C1: 0, C2: 0.5, V2: 100 } }));
// ---- serial dilution: 1e8 cells/mL, 10-fold, 100 µL transfers → 1e7, 1e6, 1e5; diluent 900 µL
const sd = run('serialDilution', { args: [1e8, 10, 3, 100] });
eq('serial tube 3', sd[2].conc, 1e5); eq('serial diluent', sd[0].diluent, 900);
// ---- centrifuge: RCF = 1.118e-5 × 8.5 × 12000² = 13 684.32; and back
eq('RCF', run('rcfFromRpm', { rpm: 12000, rcm: 8.5 }), 13684.32, 1e-12); eq('RPM from RCF', run('rpmFromRcf', { args: [13684.32, 8.5] }), 12000, 1e-12);
// ---- percentage solutions: 0.9% w/v saline in 500 mL = 4.5 g; 70% v/v ethanol, 200 mL = 140 mL; 5 g in 250 g = 2% w/w
eq('% w/v solute', run('solvePercent', { o: { type: 'wv', pct: 0.9, total: 500 } }).value, 4.5);
eq('% v/v solute', run('solvePercent', { o: { type: 'vv', pct: 70, total: 200 } }).value, 140);
eq('% w/w percentage', run('solvePercent', { o: { type: 'ww', solute: 5, total: 250 } }).value, 2);
eq('% w/v total', run('solvePercent', { o: { type: 'wv', pct: 2, solute: 3 } }).value, 150);
eq('0.9% w/v NaCl in molar', run('pctWvToMolar', { args: [0.9, 58.44] }), 9 / 58.44);           // 9 g/L ÷ 58.44
eq('molar back to % w/v', run('molarToPctWv', { args: [9 / 58.44, 58.44] }), 0.9);
refused('a v/v solution above 100%', run('solvePercent', { o: { type: 'vv', solute: 150, total: 100 } }));
refused('a w/w solution above 100%', run('solvePercent', { o: { type: 'ww', pct: 120, total: 10 } }));
refused('a negative percentage', run('solvePercent', { o: { type: 'wv', pct: -1, total: 100 } }));
// ---- pH: -log10(1e-7) = 7; 0.01 M HCl → pH 2.000; 1e-8 M HCl → 6.978 (water's ions dominate; not 8)
eq('pH from [H+]', run('phFromH', { args: [1e-7] }), 7); eq('[H+] from pH', run('hFromPh', { args: [4] }), 1e-4);
eq('0.01 M HCl', run('phStrong', { args: [0.01, 'acid'] }).pH, 2, 1e-9);
eq('1e-8 M HCl (textbook 6.98)', run('phStrong', { args: [1e-8, 'acid'] }).pH, -Math.log10((1e-8 + Math.sqrt(1e-16 + 4e-14)) / 2));
n++; if (Math.abs(run('phStrong', { args: [1e-8, 'acid'] }).pH - 6.978) > 0.001) fail.push('1e-8 M HCl is not pH 6.978');
eq('0.01 M NaOH', run('phStrong', { args: [0.01, 'base'] }).pH, 12, 1e-9);
refused('a zero acid concentration', run('phStrong', { args: [0, 'acid'] }));
// Henderson–Hasselbalch: pH = pKa → ratio 1, 100 mM × 500 mL = 50 mmol → 25 mmol each form
const hb = run('hhBuffer', { o: { pKa: 7.21, pH: 7.21, C: 0.1, V: 0.5 } });
eq('buffer ratio at pH = pKa', hb.ratio, 1); eq('buffer acid form', hb.acid, 0.025); eq('buffer base form', hb.base, 0.025);
eq('buffer capacity at pH = pKa (2.303 C / 4)', hb.capacity, 2.303 * 0.1 / 4);
const hb2 = run('hhBuffer', { o: { pKa: 4.76, pH: 5.76, C: 0.1, V: 1 } });                    // ratio 10: 1/11 acid
eq('acetate pH 5.76 ratio', hb2.ratio, 10); eq('acetate acid form', hb2.acid, 0.1 / 11);
n++; if (!run('hhBuffer', { o: { pKa: 7.21, pH: 8.5, C: 0.1, V: 1 } }).capacityWarn) fail.push('no warning 1.3 pH units from the pKa');
eq('pH from a recipe', run('hhPh', { args: [4.76, 0.1, 0.1] }), 4.76);
refused('a buffer pH of 15', run('hhBuffer', { o: { pKa: 7.21, pH: 15, C: 0.1, V: 1 } }));
refused('a buffer of zero concentration', run('hhBuffer', { o: { pKa: 7.21, pH: 7, C: 0, V: 1 } }));
// ---- dissolved oxygen at saturation, fresh water, 1 atm: APHA Standard Methods Table 4500-O:I (mg/L)
for (const [t, v] of [[0, 14.621], [10, 11.288], [20, 9.092], [25, 8.263], [30, 7.559], [40, 6.412]]) eq(`DO saturation ${t} °C`, run('doSaturation', { args: [t, 0, 1] }).sat, v, 0.002 / v);
eq('DO % saturation (half of 9.092)', run('doPercent', { args: [4.546, 20, 0, 1] }).pct, 50, 1e-3);
n++; { const a = run('doSaturation', { args: [20, 0, 1] }).sat, b = run('doSaturation', { args: [20, 35, 1] }).sat, c = run('doSaturation', { args: [20, 0, run('patmFromAltitude', { args: [1500] })] }).sat;
  if (!(b < a && c < a && Math.abs(c / a - run('patmFromAltitude', { args: [1500] })) < 0.01)) fail.push('salinity and altitude do not lower saturation as expected') }
eq('pressure at 1500 m (standard atmosphere)', run('patmFromAltitude', { args: [1500] }), Math.pow(1 - 2.25577e-5 * 1500, 5.25588));
refused('DO at 45 °C (outside 0–40)', run('doSaturation', { args: [45, 0, 1] }));
refused('DO at salinity 50', run('doSaturation', { args: [20, 50, 1] }));
refused('a negative measured DO', run('doPercent', { args: [-1, 20, 0, 1] }));
// ---- unit conversions: 25 °C = 298.15 K; 1% w/v = 10 g/L; 1 mM = 1000 µM; every unit there and back
eq('25 °C in K', run('unitConvert', { cat: 'temperature', v: 25, from: 'C', to: 'K' }), 298.15);
eq('98.6 °F in °C', run('unitConvert', { cat: 'temperature', v: 98.6, from: 'F', to: 'C' }), 37);
eq('1% w/v in g/L', run('unitConvert', { cat: 'massconc', v: 1, from: 'pctwv', to: 'gL' }), 10);
eq('1 mM in µM', run('unitConvert', { cat: 'molar', v: 1, from: 'mM', to: 'uM' }), 1000);
n++; if (!run('unitTempCheck', { args: [-300, 'C'] })) fail.push('−300 °C is not refused (below absolute zero)');
n++; if (run('unitTempCheck', { args: [-273.15, 'C'] })) fail.push('absolute zero itself is refused');
n++; if (!Number.isNaN(run('unitConvert', { cat: 'molar', v: 1, from: 'mM', to: 'furlong' }))) fail.push('an unknown unit gives a number');
const cats = vm.runInContext('Object.keys(UNIT_CATS).filter(k=>!UNIT_CATS[k].special).map(k=>[k,UNIT_CATS[k].units.map(u=>u[0])])', ctx);
for (const [cat, us] of cats) for (const a of us) for (const b of us) {
  const x = run('unitConvert', { cat, v: 3.7, from: a, to: b }), back = run('unitConvert', { cat, v: x, from: b, to: a }); n++;
  if (!(Math.abs(back - 3.7) < 1e-12 * 3.7)) fail.push(`${cat}: ${a} → ${b} → ${a} gives ${back}`) }
if (fail.length) { console.log(fail.join('\n')); process.exit(1) }
console.log(`Laboratory calculators: ${n} checks pass (hand-calculated cases, extremes, APHA oxygen table, unit round trips, impossible inputs refused).`);
