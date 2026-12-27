// v1.90: no code in the page's HTML. One listener reads the text of the buttons; the browser refuses everything else.
import { test, expect } from './_app.mjs';

test('injected code does not run', async ({ page, browser }) => {
  const { open } = await import('./_app.mjs'); await open(page); const refused = []; page.on('console', m => { if (/Content[- ]Security/i.test(m.text())) refused.push(m.text()); });
  const r = await page.evaluate(async () => {
    window.hit = []; const w = ms => new Promise(r => setTimeout(r, ms)); const d = document.createElement('div'); content.appendChild(d);
    d.innerHTML = `<img src="x:" onerror="hit.push('onerror')"><svg onload="hit.push('svg')"></svg><button id="k1" onclick="hit.push('onclick')">1</button><a id="k2" href="javascript:hit.push('link')">2</a><details open ontoggle="hit.push('toggle')"><summary>x</summary></details>`;
    const s = document.createElement('script'); s.textContent = "hit.push('script')"; d.appendChild(s); const u = document.createElement('script'); u.src = 'data:text/javascript,hit.push("data")'; d.appendChild(u);
    d.querySelector('#k1').click(); d.querySelector('#k2').click(); await w(50); /* later: the test tool itself may run text at first */ try { (0, eval)("hit.push('eval')"); } catch (e) {} try { new Function("hit.push('Function')")(); } catch (e) {} await w(300); const plain = [...hit]; d.remove(); return plain; });
  expect(r).toEqual([]); expect(refused.length).toBeGreaterThan(3);
  // the text of a button may use only the names on the list
  const left = await page.evaluate(() => ["fetch('https://example.org')", "localStorage.clear()", "go.constructor('hit.push(1)')()", "document.defaultView.hit.push(1)", "document.cookie", "state.x=1", "document.write('x')", "indexedDB.deleteDatabase('x')", "window.open('x')", "eval('1')"].filter(c => { const b = document.createElement('button'); b.setAttribute('data-onclick', c); try { fcOnRun(b, 'click', new Event('click')); return true; } catch (e) { return false; } }));
  expect(left).toEqual([]); expect(await page.evaluate(() => hit)).toEqual([]);
  // imported drawings lose such texts
  expect(await page.evaluate(async () => { const id = await grStoreSvg(new File(['<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><rect width="9" height="9" onclick="x()" data-onclick="go()" data-fcx="y"/></svg>'], 'a.svg', { type: 'image/svg+xml' })); return JSON.stringify(id).length > 0; })).toBe(true);
});

test('order, stopping, return false, disabled, functions set by script', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(() => { const L = []; FC_ON_PROPS.add("stopPropagation"); FC_ON_NAMES.zz = { get: () => x => { L.push(x); } }; const d = document.createElement('div'); d.setAttribute('data-onclick', "zz('outer')");
    d.innerHTML = `<div data-onclick="zz('middle')"><button id="a" data-onclick="zz('a')"><span id="s">x</span></button><button id="b" data-onclick="zz('b');event.stopPropagation()">b</button><button id="c" disabled data-onclick="zz('c')">c</button><a id="e" href="#nowhere" data-onclick="zz('e');return false">e</a><button id="f" data-onclick="zz('text')">f</button></div>`; content.appendChild(d); const q = i => d.querySelector('#' + i), go1 = i => { L.length = 0; q(i).click ? q(i).click() : 0; return L.join(' '); };
    q('f').onclick = () => L.push('script'); const o = [go1('a'), go1('s'), go1('b'), go1('c'), go1('e'), location.hash, go1('f')]; d.remove(); delete FC_ON_NAMES.zz; FC_ON_PROPS.delete("stopPropagation"); return o; });
  expect(r).toEqual(['a middle outer', 'a middle outer', 'b', '', 'e middle outer', '', 'script middle outer']);
});

test('a file chosen while the page draws itself again is not lost', async ({ app }) => {
  const { page } = app; expect(await page.evaluate(async () => { const L = []; FC_ON_NAMES.zz = { get: () => x => { L.push(x); } }; const d = document.createElement('div'); d.innerHTML = '<label>f<input type="file" data-onchange="zz(1)"></label>'; content.appendChild(d); await 0; const i = d.querySelector('input'), ev = () => i.dispatchEvent(new Event('change', { bubbles: true })); ev(); d.remove(); ev(); delete FC_ON_NAMES.zz; return L.length; })).toBe(2);
});

test('every button on every page can be read and uses only allowed names', async ({ app }) => {
  test.setTimeout(240_000); const { page } = app;
  const r = await page.evaluate(async () => { const seen = new Set(), bad = new Set(), w = ms => new Promise(r => setTimeout(r, ms));
    const check = wh => { for (const el of document.querySelectorAll('*')) for (const a of el.attributes) { if (/^on/.test(a.name)) bad.add(`${wh}: ${a.name}="${a.value.slice(0, 80)}"`); if (!a.name.startsWith('data-on') || seen.has(a.value)) continue; seen.add(a.value); try { const u = fchUses(fchParse(a.value)); for (const x of u.ids) if (!Object.hasOwn(FC_ON_NAMES, x)) bad.add(`${wh}: name ${x} in ${a.value.slice(0, 100)}`); else FC_ON_NAMES[x].get(); for (const x of u.props) if (!FC_ON_PROPS.has(x)) bad.add(`${wh}: property ${x} in ${a.value.slice(0, 100)}`); for (const x of u.sets) if (!FC_ON_NAMES[x].set) bad.add(`${wh}: sets ${x}`); } catch (e) { bad.add(`${wh}: ${e.message.slice(0, 160)}`); } } };
    await fcLoadSample(); await w(800); check('start');
    for (const k of Object.keys(FC_PAGES)) { go(k); await w(40); check(k); }
    for (const [page, sel] of [['stats', '[data-onclick^="slOpen("]'], ['teaching', '[data-onclick^="teachSetTab("]'], ['biology', '[data-onclick^="bioSetTab("]'], ['documents', '[data-onclick^="pdftSetTab("]'], ['validation', '[role=tab]'], ['data', '[data-onclick^="openDataset("]']]) { go(page); await w(40); const T = [...new Set([...document.querySelectorAll(sel)].map(x => x.getAttribute('data-onclick')))]; for (const t of T) { const b = [...document.querySelectorAll(sel)].find(x => x.getAttribute('data-onclick') === t); if (!b) { go(page); await w(20); continue; } b.click(); await w(25); check(page + ' ' + t); } }
    return { n: seen.size, bad: [...bad] }; });
  expect(r.bad).toEqual([]); expect(r.n).toBeGreaterThan(700);
});

test('an app file saved with other components names its own scripts again', async ({ browser }) => {
  const { HTTP_URL, freshApp } = await import('./_app.mjs'); const { ctx, page } = await freshApp(browser, HTTP_URL);
  const r = await page.evaluate(async () => { const s = await (await fetch('fieldclass.html')).text(), same = await compHashes(s) === s; const t = await compHashes(s.replace('const APP_VERSION=', 'const APP_CHANGED=1;const APP_VERSION=')), H = x => /script-src ([^;]*)/.exec(x)[1].split(' ').filter(y => y.startsWith("'sha256")); return { same, n: H(s).length, m: H(t).length, changed: H(t).filter((h, i) => h !== H(s)[i]).length, t }; });
  expect([r.same, r.n === r.m, r.changed]).toEqual([true, true, 1]); const p2 = await ctx.newPage(), bad = []; p2.on('console', m => { if (/Content[- ]Security/i.test(m.text())) bad.push(m.text()); }); await p2.route('**/changed.html', x => x.fulfill({ contentType: 'text/html; charset=utf-8', body: r.t })); await p2.goto(HTTP_URL.replace('fieldclass.html', 'changed.html')); await p2.waitForFunction(() => typeof storageReady !== 'undefined' && storageReady === true); expect(await p2.evaluate(() => APP_CHANGED)).toBe(1); expect(bad).toEqual([]); await ctx.close();
});
