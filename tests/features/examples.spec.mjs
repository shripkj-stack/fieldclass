// Permanent regression collection (v1.61). Every "Use example" button is pressed with its Run button, and the numbers
// in the result areas are compared with the frozen results in tests/golden/examples.json. A change in any number
// fails the test: either a bug, or an intended change, which is then frozen again with FC_UPDATE_GOLDEN=1.
// With FC_RSCRIPTS=<folder>, every R script the app offers after these runs is also written there, for CI to run in R.
import { test, expect, PAGES } from './_app.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const GOLD = new URL('../golden/examples.json', import.meta.url);
const UPDATE = !!process.env.FC_UPDATE_GOLDEN, RDIR = process.env.FC_RSCRIPTS;
const TABBED = ['teaching', 'documents'];
const EX = /Use example|Load example|See an example/;
const sha = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16);
// numbers shown in the result areas; dates and times are left out
const READ = () => {
  const els = [...document.querySelectorAll('#content [id$="Out"], #content [id$="Output"], #content [id$="out"]')].filter(e => !e.parentElement.closest('[id$="Out"],[id$="Output"],[id$="out"]'));
  return els.map(e => { const c = e.cloneNode(true); c.querySelectorAll('textarea,input,select,.tlfound,.rxbar,script,style,svg title').forEach(x => x.remove()); return c.innerText; }).join('\n');
};
const numbers = t => (t.replace(/\b\d{4}-\d{2}-\d{2}\b/g, '').replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, '').replace(/\b\d+(\.\d+)?\s?(ms|s|seconds?)\b/g, '').match(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi) || []);

test('every example gives its frozen result', async ({ app, browserName }) => {
  test.skip(browserName !== 'chromium', 'frozen on Chromium: other engines may differ in the last digit of some functions');
  test.setTimeout(20 * 60 * 1000);
  const { page } = app;
  const got = {}, scripts = new Map();
  let out = [];
  const gold0 = UPDATE ? {} : JSON.parse(fs.readFileSync(GOLD, 'utf8')).examples;
  const keep = recs => { for (const [key, r] of recs) { let k = key, i = 2; while (got[k]) k = `${key} (${i++})`; got[k] = r; } };
  const snap = async key => {
    // wait until the results stop changing (slow fits on a busy computer)
    let txt = await page.evaluate(READ);
    for (let i = 0; i < 20; i++) { await page.waitForTimeout(300); const t2 = await page.evaluate(READ); if (t2 === txt && !/(Running|Fitting|Computing|Calculating|Working)…/.test(t2) && !(await page.evaluate(() => FC_BUSY_ON.size))) break; txt = t2; }
    const nums = numbers(txt);
    if (nums.length) out.push([key, { n: nums.length, sha: sha(nums.join(' ')), first: nums.slice(0, 12).join(' ') }]);
    if (RDIR) for (const s of await page.evaluate(() => Object.values(RX_LAST).map(s => ({ kind: s.kind, slug: s.slug || s.title, script: rxScript(s),
      files: (s.files || []).map(f => ({ name: f.name, content: f.content })), packages: [...new Set([...(s.packages || []), ...(s.optPackages || [])])] }))))
      scripts.set(s.kind + ':' + sha(s.script.replace(/ on \d{4}-\d{2}-\d{2}\./, '')), s);
  };
  // let the app finish starting before the first example (a fresh profile on a slow runner)
  await page.waitForFunction(() => typeof go === 'function' && !!document.getElementById('content')); await page.waitForTimeout(1500);
  // the Statistics Lab (v1.69): one page for each test; its example, then each of its Run buttons
  for (const key of await page.evaluate(() => SL_PAGES.map(x => x[0]))) {
    const one = async slow => {
      out = [];
      await page.evaluate(k => { go('home'); RS_SL = null; go('stats'); slOpen(k); }, key);
      const sec = page.locator(`[data-sl="${key}"]`);
      await sec.getByRole('button', { name: 'Use example data' }).click(); await page.waitForTimeout(200 * slow);
      const runs = sec.locator('button.main, button.secondary:not(.small)', { hasNotText: /Chart with letters/ }), m = await runs.count();
      for (let j = 0; j < m; j++) { const b = runs.nth(j); await b.click({ timeout: 5000 }); await page.waitForTimeout(400 * slow); await snap(`stats > ${key} > ${(await b.innerText()).trim().slice(0, 40)}`); }
      return out;
    };
    let recs = await one(1);
    if (recs.some(([k, r]) => gold0[k] && gold0[k].sha !== r.sha)) recs = await one(4);
    keep(recs);
  }
  // the rank tests again with the exact p-value for tied values (v1.70)
  for (const [key, sel, btn] of [['two', 'mwties', /Mann/], ['paired', 'srties', /Wilcoxon/]]) {
    out = []; await page.evaluate(k => { go('home'); RS_SL = null; go('stats'); slOpen(k); }, key); const sec = page.locator(`[data-sl="${key}"]`);
    await sec.getByRole('button', { name: 'Use example data' }).click(); await page.selectOption('#' + sel, 'exact'); await sec.locator('.slrun button', { hasText: btn }).click(); await page.waitForTimeout(400);
    await snap(`stats > ${key} > exact with ties`); keep(out);
  }
  // Bayesian analyses with other options, and in the Meta-Analysis Studio (v2.1)
  for (const [name, code] of [['t-test, one direction', () => { go('stats'); slOpen('two'); exStats('tt1'); document.getElementById('by_two_side').value = '-1'; runBayesT(); }], ['pairs, one direction, wide prior', () => { go('stats'); slOpen('paired'); exStats('pr1'); document.getElementById('by_paired_side').value = '-1'; document.getElementById('by_paired_r').value = '1'; runBayesPaired(); }],
    ['correlation, one direction', () => { go('stats'); slOpen('corr'); exStats('corrx'); document.getElementById('by_corr_side').value = '1'; document.getElementById('by_corr_r').value = '1'; runBayesCorr(); }], ['a proportion against 50%', () => { go('stats'); slOpen('prop'); exStats('prx1'); for (const k of ['prx2', 'prn2']) document.getElementById(k).value = ''; document.getElementById('prp0').value = '50'; document.getElementById('prPrior').value = 'jeff'; runBayesProp(); }],
    ['meta-analysis', async () => { state.metaStudies = []; go('meta'); await exMetaLoad(); await new Promise(r => setTimeout(r, 200)); fsShow('bayes'); runBayesMeta(); }], ['meta-analysis, half-Cauchy and normal prior', () => { document.getElementById('byMTau').value = 'hc:0.5'; document.getElementById('byMMu').value = 'norm'; runBayesMeta(); }], ['meta-analysis, uniform prior', () => { document.getElementById('byMTau').value = 'uni'; document.getElementById('byMMu').value = 'flat'; runBayesMeta(); }]]) {
    out = []; await page.evaluate(`(${code})()`); await page.waitForTimeout(300); await snap('Bayesian > ' + name); keep(out.slice(0, 1));
  }
  await page.evaluate(() => { state.metaStudies = []; state.metaAnalysis = null; save(); });
  // the Biology Toolkit (v1.70): each tool, each method on its page
  for (const tab of await page.evaluate(() => BIO_TABS.map(x => x[0]))) {
    const units = await page.evaluate(k => { go('biology'); bioSetTab(k); return [...document.querySelectorAll('.tlunit')].map(u => u.dataset.t); }, tab);
    for (let u = 0; u < units.length; u++) {
      const one = async slow => {
        out = [];
        await page.evaluate(() => { let x = 20261218; Math.random = () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); });
        await page.evaluate(([k, i]) => { go('biology'); bioSetTab(k); document.querySelectorAll('.tlunit [id$="Out"]').forEach(o => { o.innerHTML = ''; }); tlShow(i); }, [tab, u]);
        await page.waitForTimeout(120 * slow);
        const unit = page.locator('.tlunit').nth(u), ex = unit.getByRole('button', { name: 'Use example data', exact: true });
        if (!(await ex.count())) return out;
        await ex.first().click({ timeout: 5000 }); await page.waitForTimeout(300 * slow);
        await page.locator('.tlunit').nth(u).locator('button.main').first().click({ timeout: 5000 }); await page.waitForTimeout(500 * slow);
        await snap(`biology > ${tab} > ${units[u]}`); return out;
      };
      let recs = await one(1);
      if (recs.some(([k, r]) => gold0[k] && gold0[k].sha !== r.sha)) recs = await one(4);
      keep(recs);
    }
  }
  for (const P of PAGES.filter(x => x !== 'stats' && x !== 'biology')) {
    await page.evaluate(p => { go(p); RS_SL = null; }, P); await page.waitForTimeout(250);
    const ntabs = TABBED.includes(P) ? await page.locator('#content .ttab').count() : 0;
    for (let ti = 0; ti < Math.max(1, ntabs); ti++) {
      let name = '';
      const open = async () => { await page.evaluate(p => { go(p); RS_SL = null; }, P); if (ntabs) { const tb = page.locator('#content .ttab').nth(ti); name = (await tb.innerText()).trim().replace(/\s+\d+$/, '').slice(0, 30); await tb.click(); await page.waitForTimeout(250); } };
      await open();
      const n = await page.locator('#content button', { hasText: EX }).count();
      const one = async (k, slow) => {
        out = [];
        // the same random numbers on every run (bootstrap and simulation results are then reproducible)
        await page.evaluate(() => { let x = 20261218; Math.random = () => ((x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 4294967296); });
        const bt = page.locator('#content button', { hasText: EX }).nth(k);
        const lab = (await bt.innerText()).trim().slice(0, 40);
        await bt.scrollIntoViewIfNeeded(); await bt.click({ timeout: 5000 }); await page.waitForTimeout(500 * slow);
        // the Run button of the same card (or the page's main one)
        const card = bt.locator('xpath=ancestor::div[contains(concat(" ",normalize-space(@class)," ")," card ")][1]');
        const RUN = /^\W*(Run|Calculate|Compute|Analy[sz]e|Fit|Estimate|Test|Check|Compare|Draw|Plot|Build|Accumulate|Project)\b/;
        let r = (await card.count()) ? card.locator('button', { hasText: RUN }).first() : null;
        if (!r || !(await r.count()) || !(await r.isVisible())) r = page.locator('#content button.primary', { hasText: RUN }).first();
        if (!(await r.count()) || !(await r.isVisible())) r = page.locator('#content button:visible', { hasText: RUN }).first();
        if (await r.count() && await r.isVisible()) { await r.click({ timeout: 5000 }); await page.waitForTimeout(700 * slow); }
        await snap([P, name, lab].filter(Boolean).join(' > '));
        return out;
      };
      for (let k = 0; k < n; k++) {
        if (k) await open();
        let recs = await one(k, 1);
        // a result that differs from the frozen one is taken again, slowly, before it counts (a busy computer can be late)
        const taken = new Set(Object.keys(got));
        const differs = recs.some(([key, r]) => { let kk = key, i = 2; while (taken.has(kk)) kk = `${key} (${i++})`; taken.add(kk); return gold0[kk] && gold0[kk].sha !== r.sha; });
        if (differs) { await open(); recs = await one(k, 4); }
        keep(recs);
      }
    }
  }
  if (RDIR) {
    fs.mkdirSync(RDIR, { recursive: true }); const counts = {}, index = [];
    for (const s of scripts.values()) {
      const base = s.kind + (counts[s.kind] = (counts[s.kind] || 0) + 1), dir = path.join(RDIR, base);
      fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'analysis.R'), s.script);
      for (const f of s.files) fs.writeFileSync(path.join(dir, f.name), f.content);
      index.push({ dir: base, kind: s.kind, title: s.slug, packages: s.packages });
    }
    fs.writeFileSync(path.join(RDIR, 'index.json'), JSON.stringify(index, null, 1));
  }
  // v1.64: every example run is in the Analysis history, with the methods it ran through fcRun
  const H = await page.evaluate(() => (state.analyses || []).map(a => ({ kind: a.kind, methods: a.methods, spec: !!a.spec })));
  if (process.env.FC_HISTORY_REPORT) fs.writeFileSync(process.env.FC_HISTORY_REPORT, JSON.stringify(H, null, 1));
  expect(H.length).toBeGreaterThan(20);
  const noMethods = [...new Set(H.filter(a => !a.methods.length).map(a => a.kind))];
  expect(noMethods, 'records that name no method').toEqual([]);
  const noSpec = H.filter(a => !a.spec).map(a => a.kind);
  expect(noSpec, 'records whose R script cannot be made again').toEqual([]);
  if (UPDATE) { fs.writeFileSync(GOLD, JSON.stringify({ about: 'Frozen results of every example (tests/features/examples.spec.mjs). Refresh with FC_UPDATE_GOLDEN=1 only after checking that a change is intended.', examples: got }, null, 1) + '\n'); return; }
  const gold = gold0, problems = [];
  for (const [k, g] of Object.entries(gold)) {
    const r = got[k];
    if (!r) problems.push(`${k}: no longer gives a result`);
    else if (r.sha !== g.sha) problems.push(`${k}: the numbers changed\n    frozen: ${g.first}${g.n > 12 ? ' …' : ''} (${g.n})\n    now:    ${r.first}${r.n > 12 ? ' …' : ''} (${r.n})`);
  }
  for (const k of Object.keys(got)) if (!gold[k]) problems.push(`${k}: new example, not frozen yet (run with FC_UPDATE_GOLDEN=1)`);
  expect(problems.join('\n')).toBe('');
});
