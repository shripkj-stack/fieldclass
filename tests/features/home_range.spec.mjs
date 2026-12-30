// v1.93: home range in the Biology Toolkit.
import { test, expect, AXE_PATH } from './_app.mjs';
import fs from 'node:fs';
const start = async (page, text, set = {}) => { await page.evaluate(({ text, set }) => { HM_KEYS.forEach(k => delete bioInputs[k]); HM.res = null; go('biology'); Object.assign(bioInputs, { hmText: text, hmH: '', hmUnit: 'ha', ...set }); bioSetTab('home'); }, { text, set }); };
const run = async page => { await page.locator('[data-onclick="hmRun()"]').click(); await page.waitForFunction(() => !FC_BUSY_ON.size && (HM.res || document.querySelector('#hmOut .notice')), null, { timeout: 30000 }); };
const areas = page => page.evaluate(() => HM.res.A.map(a => [a.id, a.n, +(hmPct(a.ud, 95).area / 1e4).toFixed(1), +(hmPct(a.mcp, 100).area / 1e4).toFixed(1)]));
// invented positions round one or two places, in metres
const pos = (n, f = i => [0, 0]) => Array.from({ length: n }, (_, i) => { const a = i * 2.399963, r = 200 * Math.sqrt((i * 0.618) % 1), c = f(i); return [500000 + c[0] + r * Math.cos(a), 2480000 + c[1] + r * Math.sin(a)].map(v => +v.toFixed(1)); });

test('the example: result in words, areas, map, overlap, methods text, R script, accessible', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.home()); const o = page.locator('#hmOut'); await expect(o.locator('.tlfound')).toContainText('Male 1 used the largest area, 951 ha (95% kernel), 4.8 times that of Female 1 (198 ha)');
  expect(await areas(page)).toEqual([['Female 1', 52, 197.7, 121], ['Female 2', 46, 362.4, 235.5], ['Male 1', 60, 950.7, 516.9]]);
  await expect(o.locator('[data-plaus="hr-still-growing"]')).toContainText('Female 2'); await expect(o.locator('[data-plaus]')).toHaveCount(1); await expect(o).toContainText('UTM zone 45N');
  const all = await o.locator('#hmMap path').count(); await o.locator('#hmPick').selectOption({ label: 'Female 1' }); expect(await o.locator('#hmMap path').count()).toBeLessThan(all); await expect(o.locator('#hmMap')).not.toContainText('Male 1');
  const r = await page.evaluate(() => ({ m: RXM.home().t, s: rxScript(RX_LAST.home), a: state.analyses.at(-1).methods, c: bioLast.home.rows.length })); expect(r.m).toContain('46–60 positions for each animal'); expect(r.s).toContain('kernelUD('); expect(r.a).toContain('home-range'); expect(r.c).toBeGreaterThan(10);
  await page.evaluate(fs.readFileSync(AXE_PATH, 'utf8') + ';0');
  for (const theme of ['light', 'dark']) { await page.evaluate(t => document.documentElement.setAttribute('data-theme', t), theme); expect(await page.evaluate(async () => (await axe.run('#bioBody', { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(v => v.id + ': ' + v.nodes[0].html.slice(0, 160))), theme).toEqual([]); }
});

test('files for GIS and Google Earth: closed rings in degrees, names are only text', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.home()); await page.waitForFunction(() => HM.res); await page.evaluate(() => { HM.res.A[0].id = 'A & <b>"1"'; });
  const get = async name => { const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name }).click()]); return fs.readFileSync(await d.path(), 'utf8'); };
  const g = JSON.parse(await get(/GeoJSON/)); expect(g.features.length).toBe(9); expect(g.features[0].properties).toMatchObject({ animal: 'A & <b>"1"', method: 'kernel', percent: 95 });
  for (const f of g.features) for (const P of f.geometry.coordinates) for (const r of P) { expect(r[0]).toEqual(r[r.length - 1]); expect(r.every(p => p[0] > 87 && p[0] < 87.3 && p[1] > 22.3 && p[1] < 22.6)).toBe(true); }
  const k = await get(/KML/); const x = await page.evaluate(k => { const d = new DOMParser().parseFromString(k, 'text/xml'); return [d.querySelectorAll('parsererror').length, d.querySelectorAll('Placemark').length, d.querySelector('Placemark name').textContent]; }, k); expect(x).toEqual([0, 9, 'A & <b>"1": kernel 95%']);
});

test('metres or degrees give the same areas; own bandwidth; no animal column; square kilometres', async ({ app }) => {
  const { page } = app, P = pos(60); await start(page, 'x,y\n' + P.map(p => p.join()).join('\n')); await expect(page.locator('#hmKind')).toHaveValue('m'); await run(page); const m = await areas(page); expect(m[0].slice(0, 2)).toEqual(['All positions', 60]); await expect(page.locator('#hmOut .tlfound')).toContainText('The home range is'); await expect(page.locator('#hmOut')).not.toContainText('How much is shared?'); await expect(page.getByRole('button', { name: /GeoJSON/ })).toHaveCount(0);
  const ll = await page.evaluate(P => P.map(p => hrUtmBack(p[0], p[1], 45, false)), P); await start(page, 'Latitude,Longitude\n' + ll.map(p => p.join()).join('\n')); await expect(page.locator('#hmKind')).toHaveValue('ll'); await run(page); expect(await areas(page)).toEqual(m);
  await page.locator('[data-bio="hmH"]').fill('30'); await page.locator('[data-bio="hmUnit"]').selectOption('km2'); await run(page); expect((await areas(page))[0][2]).toBeLessThan(m[0][2]); await expect(page.locator('#hmOut')).toContainText('Areas (km²)'); await expect(page.locator('#hmOut')).toContainText('your own bandwidth');
  await page.locator('[data-bio="hmH"]').fill('-5'); await run(page); await expect(page.locator('#hmOut')).toContainText('must be above 0');
});

test('the columns are recognised by what they hold, whatever their headings are', async ({ app }) => {
  const { page } = app, sel = () => page.evaluate(() => ['hmId', 'hmKind', 'hmX', 'hmY', 'hmT'].map(k => document.getElementById(k).selectedOptions[0].text)), L = pos(24).map((p, i) => [i % 2 ? 'Shelly' : 'Rocky', `2025-07-${String(i + 1).padStart(2, '0')}`, ...p]);
  await start(page, 'Tortoise,Seen on,Easting,Northing\n' + L.map(r => r.join()).join('\n')); expect(await sel()).toEqual(['Tortoise', 'metres (UTM or a local grid)', 'Easting', 'Northing', 'Seen on']); await run(page); expect((await areas(page)).map(a => a[1])).toEqual([12, 12]);
  await start(page, 'Fix,location-long,location-lat,tag-id,timestamp\n' + L.map((r, i) => [i + 1, 87.1 + i / 1e4, 22.4 + (i % 5) / 1e4, 7001 + i % 2, r[1] + ' 06:00:00'].join()).join('\n')); expect(await sel()).toEqual(['tag-id', 'latitude and longitude (degrees)', 'location-long', 'location-lat', 'timestamp']);
  await start(page, 'x,y\n' + L.map(r => r.slice(2).join()).join('\n')); expect(await sel()).toEqual(['All rows are one animal', 'metres (UTM or a local grid)', 'x', 'y', 'Not given']);
});

test('warnings: few positions, a position far away, positions that follow each other closely; rows and animals left out', async ({ app }) => {
  const { page } = app, o = page.locator('#hmOut'), d = i => `${String(1 + i % 28).padStart(2, '0')}/${String(1 + Math.floor(i / 28)).padStart(2, '0')}/2025 06:30`;
  const A = pos(12).map((p, i) => ['Deer 1', ...p, d(i)]), B = pos(40).map((p, i) => ['Deer 2', ...(i === 20 ? [p[0] + 90000, p[1]] : p), d(i)]), C = Array.from({ length: 40 }, (_, i) => ['Deer 3', 500000 + 30 * i, 2480000 + 200 * Math.sin(i / 8), d(i)]), D = pos(3).map((p, i) => ['Deer 4', ...p, d(i)]);
  await start(page, 'Name,Easting,Northing,Time\n' + [...A, ...B, ...C, ...D, ['Deer 1', '', 2480000, d(1)]].map(r => r.join()).join('\n')); await run(page);
  await expect(o.locator('[data-plaus="hr-few-positions"]')).toContainText('Deer 1 (12)'); await expect(o.locator('[data-plaus="hr-far-position"]')).toContainText('Deer 2, row 33'); await expect(o.locator('[data-plaus="hr-not-independent"]')).toContainText('Deer 3'); await expect(o).toContainText('1 row without a usable position was left out (row 96)'); await expect(o).toContainText('Deer 4: fewer than 5 positions'); await expect(o).toContainText('1 day');
  expect(await page.evaluate(() => [hrTimes(['03/11/2025', '13/11/2025']), hrTimes(['11/03/2025', '11/13/2025'])].map(v => v[1] - v[0]))).toEqual([10, 10]);
});

test('refusals in plain words; changing the kind of coordinates; names from the data are only text', async ({ app }) => {
  const { page } = app, o = page.locator('#hmOut'), P = pos(20), T = P.map(p => p.join()).join('\n');
  await start(page, 'x,y\n' + Array(8).fill('100,200').join('\n')); await run(page); await expect(o).toContainText('All positions are at the same place');
  await start(page, 'Latitude,Longitude\n' + P.map((_, i) => `${100 + i / 100},${22 + i / 50}`).join('\n'), { hmKind: 'll', hmY: '0', hmX: '1' }); await run(page); await expect(o).toContainText('exchanged');
  await start(page, 'lat,lon\n1.5,10\n2,11\n2.5,40\n3,41\n3.5,70\n2,71'); await run(page); await expect(o).toContainText('too far apart for one map projection');
  await start(page, 'lat,lon\n22.41,87.12\n22.42,87.13\n22.43,87.11\n22.41,87.14\n22.44,87.12'); await page.locator('#hmKind').selectOption('m'); await run(page); await expect(o).toContainText('look like latitudes and longitudes');
  const x = '<img src=x onerror=alert(1)>'; await start(page, `Animal ${x},x,y\n` + [...P, ...P.map(p => [p[0] + 900, p[1]])].map((p, i) => `${i < 20 ? x : 'b'},${p.join()}`).join('\n')); await run(page); await expect(o.locator('.tlfound')).toContainText('used'); expect(await page.locator('#bioBody img').count()).toBe(0);
  await page.locator('.fcreset').first().click(); await expect(page.locator('#bta_hmText')).toHaveValue(''); await expect(o).toHaveText(''); expect(T.length).toBeGreaterThan(0);
});

// evenly scattered over a circle; pos() above puts its positions along a spiral line
const disc = (n, f = i => [0, 0]) => Array.from({ length: n }, (_, i) => { const a = 2 * Math.PI * ((i * 0.5698402910) % 1), r = 200 * Math.sqrt((i * 0.7548776662) % 1), c = f(i); return [500000 + c[0] + r * Math.cos(a), 2480000 + c[1] + r * Math.sin(a)].map(v => +v.toFixed(1)); });
test('v2.0: several centres are recognised, 60% of the reference bandwidth, and the R script uses the same rule', async ({ app }) => {
  const { page } = app, o = page.locator('#hmOut'), w = o.locator('[data-plaus="hr-wide-kernel"]');
  const two = disc(60, i => i % 2 ? [0, 0] : [1500, 300]), far = disc(60, i => i % 2 ? [3000, 3000] : [9000, 3000]), one = disc(60);
  await start(page, 'Animal,x,y\n' + [['Otter', two], ['Fox', far], ['Hare', one]].flatMap(([n, L]) => L.map(p => [n, ...p].join())).join('\n')); await run(page);
  await expect(w).toContainText('Fox, Otter: the positions seem to lie in several separate places'); await expect(w).not.toContainText('Hare'); await expect(w).toContainText('those of Fox, Otter, even 60% is too much');
  const a = await areas(page), h = await page.evaluate(() => HM.res.A.map(a => a.h)); await o.getByRole('button', { name: 'Calculate with 60% of the reference bandwidth' }).click(); await page.waitForFunction(() => HM.res && HM.res.f === 0.6 && !FC_BUSY_ON.size);
  const b = await areas(page), h2 = await page.evaluate(() => HM.res.A.map(a => a.h / a.href)); expect(h2.map(v => +v.toFixed(9))).toEqual([.6, .6, .6]); expect(b[0][2]).toBeLessThan(.6 * a[0][2]); expect(b.map(x => x[3])).toEqual(a.map(x => x[3])); expect(h.every(v => v > 0)).toBe(true);
  await expect(o.getByRole('button', { name: /Calculate with 60%/ })).toHaveCount(0); await expect(w).toContainText('You use 60% of it.'); await expect(o).toContainText('60% of the reference bandwidth'); await expect(page.locator('[data-bio="hmRule"]')).toHaveValue('0.6');
  const s = await page.evaluate(() => ({ t: RXM.home().t, r: rxScript(RX_LAST.home), f: RX_LAST.home.files.map(f => [f.name, f.content]) })); expect(s.t).toContain('60% of the reference bandwidth'); expect(s.r).toContain('href(P[[i]]) * 0.6'); expect(s.r).toContain('estUDm');
  if (process.env.FC_RHOME) { fs.mkdirSync(process.env.FC_RHOME, { recursive: true }); fs.writeFileSync(process.env.FC_RHOME + '/home.R', s.r); for (const [n, c] of s.f) fs.writeFileSync(process.env.FC_RHOME + '/' + n, c); }
  await page.locator('[data-bio="hmH"]').fill('120'); await run(page); await expect(w).toHaveCount(0); expect(await page.evaluate(() => HM.res.A.map(a => a.h))).toEqual([120, 120, 120]);
  // an oval area with one centre gives no warning, with few or many positions
  for (const n of [30, 200]) { await page.locator('[data-bio="hmH"]').fill(''); await start(page, 'x,y\n' + disc(n).map(p => p.join()).join('\n'), { hmRule: '1' }); await run(page); await expect(w).toHaveCount(0); }
});

test('v2.0: AM and PM, dates with the name of the month, and dates that do not exist', async ({ app }) => {
  const { page } = app, o = page.locator('#hmOut'), P = Array.from({ length: 40 }, (_, i) => [500000 + 40 * i, 2480000 + 300 * Math.sin(i / 6)]), t = i => new Date(Date.UTC(2025, 10, 3, 6) + i * 3 * 36e5);
  const p2 = v => String(v).padStart(2, '0'), day = d => `${p2(d.getUTCDate())}/${p2(d.getUTCMonth() + 1)}/2025`, f24 = d => `${day(d)} ${p2(d.getUTCHours())}:00`, f12 = d => `${day(d)} ${d.getUTCHours() % 12 || 12}:00 ${d.getUTCHours() < 12 ? 'AM' : 'PM'}`, iso = d => d.toISOString().slice(0, 16).replace('T', ' ');
  const V = []; for (const f of [f24, f12, iso]) { await start(page, 'x,y,Time\n' + P.map((p, i) => [...p, f(t(i))].join()).join('\n')); await run(page); V.push(await page.evaluate(() => [HM.res.A[0].V, Math.round(HM.res.A[0].step * 24)])); }
  expect(V[1]).toEqual(V[0]); expect(V[2]).toEqual(V[0]); expect(V[0][1]).toBe(3); expect(V[0][0]).toBeLessThan(.2);
  await start(page, 'x,y,Date\n' + P.map((p, i) => [...p, i === 3 ? '31/02/2025' : `${p2(1 + i % 28)}/03/2025`].join()).join('\n')); await run(page); await expect(o).toContainText('row 4: “31/02/2025”');
  await start(page, 'x,y,Date\n' + P.slice(0, 11).map((p, i) => [...p, `${p2(1 + i)}/03/2025`].join()).join('\n')); await run(page); await expect(o).toContainText('were read as day, month, year');
});
