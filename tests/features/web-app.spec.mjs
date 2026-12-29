// v1.99: FieldClass from a web address: installable, offline, checked and updated only when the user agrees.
import { test, expect } from '@playwright/test';
import { axe, watch, FILE_URL, open } from './_app.mjs';
import http from 'node:http'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import crypto from 'node:crypto';
import { make } from '../../tools/pwa.mjs';
const TYPES = { html: 'text/html', js: 'text/javascript', webmanifest: 'application/manifest+json', png: 'image/png' };
const HTML = fs.readFileSync(new URL('../../fieldclass.html', import.meta.url)), VER = /const APP_VERSION='([\d.]+)'/.exec(HTML.toString())[1];
/** The next version: the same app with another number; the security policy must name the changed script. */
const NEXT = (() => { const s = HTML.toString().replace(/const APP_VERSION='[\d.]+'/, "const APP_VERSION='99.1'"), h = [];
  for (const m of s.matchAll(/<script([^>]*)>([\s\S]*?)<\/script\s*>/g)) if (!m[1].trim() || m[1].includes('data-fcmod')) h.push(`'sha256-${crypto.createHash('sha256').update(m[2]).digest('base64')}'`);
  return Buffer.from(s.replace(/script-src [\s\S]*? 'wasm-unsafe-eval'/, () => `script-src ${h.join(' ')} 'wasm-unsafe-eval'`)); })();
/** A small web host with folders /a/ and /b/. down: the internet is gone. */
async function host() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'fcweb-')), log = [], H = { root, log, down: false, put(dir, html = HTML) { fs.rmSync(path.join(root, dir), { recursive: true, force: true }); make(path.join(root, dir), html); } };
  const srv = http.createServer((q, r) => { if (H.down) return q.socket.destroy(); let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; log.push(p); const f = path.join(root, path.normalize(p));
    if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } const body = fs.readFileSync(f), etag = `"${crypto.createHash('md5').update(body).digest('hex')}"`, same = q.headers['if-none-match'] === etag; // like GitHub Pages: a page that the browser has already is not sent again
    r.writeHead(same ? 304 : 200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain', 'cache-control': 'max-age=600', etag }); r.end(same ? undefined : body); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); H.url = `http://127.0.0.1:${srv.address().port}`; H.close = () => { srv.closeAllConnections(); srv.close(); fs.rmSync(root, { recursive: true, force: true }); }; return H; }
const T = test.extend({ web: async ({}, use) => { const h = await host(); await use(h); h.close(); } });
const errs = p => { const e = []; p.on('pageerror', x => e.push(String(x))); p.on('console', m => { if (/Content[- ]Security/i.test(m.text())) e.push(m.text()); }); return e; };
const ready = p => p.waitForFunction(() => BRTD_PWA.swState === 'active' && !!navigator.serviceWorker.controller);
const visit = async (ctx, url) => { const p = await ctx.newPage(); p.errs = errs(p); await open(p, url); return p; };

T('the browser accepts it for installation; opens offline with the work', async ({ context, web }) => {
  web.put('a'); const p = await visit(context, web.url + '/a/'); await ready(p);
  const cdp = await context.newCDPSession(p), m = await cdp.send('Page.getAppManifest'), M = JSON.parse(m.data);
  expect(m.errors).toEqual([]); expect((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors.filter(e => e.errorId !== 'in-incognito')).toEqual([]);
  const id = (await cdp.send('Page.getAppId')).appId; if (id !== undefined) expect(id).toBe(web.url + '/a/'); /* the small headless browser does not tell it */ expect([M.id, M.start_url]).toEqual([undefined, './']); expect(M.icons.map(i => i.purpose)).toEqual(['any', 'any', 'maskable']); expect(M.screenshots.map(s => s.form_factor)).toEqual(['wide', 'wide', 'narrow']);
  for (const i of [...M.icons, ...M.screenshots]) expect(await p.evaluate(async ({ src, sizes }) => { const b = await createImageBitmap(await (await fetch(src)).blob()); return `${b.width}x${b.height}` === sizes; }, i)).toBe(true);
  expect(web.log.filter(x => x === '/a/index.html').length).toBeLessThanOrEqual(2); // the visit and the copy for offline use
  await p.evaluate(async () => { state.projects.push({ id: 'pw1', title: 'Lichens on the old wall' }); save(); await storageFlush(); });
  await p.close(); web.down = true;
  for (const u of ['/a/', '/a/index.html', '/a/?page=biology']) { const q = await visit(context, web.url + u); expect(await q.evaluate(() => state.projects.some(x => x.title === 'Lichens on the old wall'))).toBe(true); if (u.includes('page')) { await expect.poll(() => q.evaluate(() => current)).toBe('biology'); expect(q.url()).toBe(web.url + '/a/'); } expect(q.errs).toEqual([]); await q.close(); }
  const q = await visit(context, web.url + '/a/?page=settings%22'); expect(await q.evaluate(() => current)).toBe('home');
  await q.evaluate(() => go('update')); await expect(q.locator('#installCard')).toContainText('kept on this device for offline use'); await q.getByRole('button', { name: 'Check for a new version' }).click(); await expect(q.locator('#upCard')).toContainText(/offline|could not be reached/);
  expect(await axe(q, '#content')).toEqual([]); await expect(q.locator('.upgrid')).toContainText('Know who shares this address');
  await q.setViewportSize({ width: 390, height: 800 }); for (const b of await q.locator('#compPanel td button').all()) { const x = await b.boundingBox(); expect(x.height).toBeLessThan(60); expect(x.x + x.width).toBeLessThan(376); } expect(await q.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

T('a new version waits, in every window, until the user agrees; nothing is lost', async ({ context, web }) => {
  web.put('a'); const p = await visit(context, web.url + '/a/'); await ready(p); const o = await visit(context, web.url + '/a/'); await ready(o);
  web.put('a', NEXT); await p.evaluate(() => go('update')); await p.getByRole('button', { name: 'Check for a new version' }).click();
  const C = p.locator('#upCard'); await expect(C).toContainText('Version 99.1 is ready', { timeout: 30000 }); await expect(p.locator('[data-page=update]')).toHaveClass(/upnew/); await expect(o.locator('#appToasts')).toContainText('FieldClass 99.1 is ready');
  expect(await axe(p, '#content')).toEqual([]); await p.waitForTimeout(1500); expect(await o.evaluate(() => APP_VERSION)).toBe(VER);
  await o.reload(); await o.waitForFunction(() => typeof storageReady !== 'undefined' && storageReady); expect(await o.evaluate(() => APP_VERSION)).toBe(VER); // a reload alone does not change it either
  await o.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<div id="tModal"></div>'); });
  await p.evaluate(() => { state.projects.push({ id: 'pw2', title: 'Typed just before' }); save(); });
  await Promise.all([p.waitForEvent('load'), C.getByRole('button', { name: 'Update now' }).click()]); await p.waitForFunction(() => typeof storageReady !== 'undefined' && storageReady);
  expect(await p.evaluate(() => [APP_VERSION, state.projects.some(x => x.title === 'Typed just before')])).toEqual(['99.1', true]);
  await expect(o.locator('#appToasts')).toContainText('updated in another window'); expect(await o.evaluate(() => APP_VERSION)).toBe(VER);
  await o.locator('#appToasts').getByRole('button', { name: 'Load it' }).click(); await o.waitForTimeout(500); expect(await o.evaluate(() => APP_VERSION)).toBe(VER); await expect(o.locator('#appToasts')).toContainText('form that is open');
  await o.evaluate(() => { document.getElementById('tModal').remove(); go('update'); }); await Promise.all([o.waitForEvent('load'), o.getByRole('button', { name: 'Load the new version' }).click()]); expect(await o.evaluate(() => APP_VERSION)).toBe('99.1');
  expect(await p.evaluate(async () => (await caches.keys()).length)).toBe(1); await p.evaluate(() => go('update')); await p.getByRole('button', { name: 'Check for a new version' }).click(); await expect(C).toContainText('You have the newest version'); expect([...p.errs, ...o.errs]).toEqual([]);
});

T('a half-finished upload is refused and repaired later; closing all windows also updates', async ({ context, web }) => {
  web.put('a'); let p = await visit(context, web.url + '/a/'); await ready(p); web.put('a', NEXT); fs.writeFileSync(path.join(web.root, 'a/index.html'), HTML);
  await p.evaluate(() => go('update')); await p.getByRole('button', { name: 'Check for a new version' }).click(); await expect(p.locator('#upCard')).toContainText('not complete yet', { timeout: 30000 }); await p.reload(); await p.waitForFunction(() => typeof storageReady !== 'undefined' && storageReady); expect(await p.evaluate(() => APP_VERSION)).toBe(VER);
  web.put('a', NEXT); await p.evaluate(() => go('update')); await p.getByRole('button', { name: 'Check for a new version' }).click(); await expect(p.locator('#upCard')).toContainText('99.1 is ready', { timeout: 30000 });
  const url = p.url(); await p.close(); await new Promise(r => setTimeout(r, 1500)); p = await visit(context, url); expect(await p.evaluate(() => APP_VERSION)).toBe('99.1');
});

T('a wrong first upload says so; a page alone on a server works without the offline copy', async ({ context, web }) => {
  web.put('a'); fs.appendFileSync(path.join(web.root, 'a/index.html'), ' '); const p = await visit(context, web.url + '/a/'); await p.evaluate(() => go('update')); await expect(p.locator('#installCard')).toContainText('do not belong together');
  fs.mkdirSync(path.join(web.root, 'c')); fs.writeFileSync(path.join(web.root, 'c/fieldclass.html'), HTML); const q = await visit(context, web.url + '/c/fieldclass.html'); await q.evaluate(() => go('update')); await expect(q.locator('#installCard')).toContainText('has only the page'); await expect(q.locator('.pwabox')).toHaveCount(0);
  await expect(q.locator('#upCard')).toContainText('GitHub'); expect(q.errs).toEqual([]);
});

T('two copies at one address do not touch each other; the old kind of offline copy is replaced', async ({ context, web }) => {
  web.put('a'); web.put('b'); const p = await visit(context, web.url + '/a/'); await ready(p); const q = await visit(context, web.url + '/b/'); await ready(q); expect(await q.evaluate(async () => (await caches.keys()).length)).toBe(2);
  await p.evaluate(async u => { for (const [n, d] of [['brtd-1.98-x', '/a/'], ['brtd-1.97-y', '/z/']]) await (await caches.open(n)).put(u + d + 'index.html', new Response('old')); }, web.url);
  web.put('a', NEXT); await p.evaluate(() => go('update')); await p.getByRole('button', { name: 'Check for a new version' }).click(); await Promise.all([p.waitForEvent('load', { timeout: 60000 }), p.getByRole('button', { name: 'Update now' }).click()]);
  await expect.poll(() => q.evaluate(async () => (await caches.keys()).map(k => k.replace(/^fieldclass \S+(\/\w\/) (\S+).*/, '$1$2')).sort())).toEqual(['/a/99.1', '/b/' + VER, 'brtd-1.97-y'].sort()); expect(await q.evaluate(() => APP_VERSION)).toBe(VER);
});

test('opened as a file nothing changes; the web package made in the app is a complete web app', async ({ page }) => {
  const e = watch(page); await open(page); await page.evaluate(() => go('update')); expect(await page.evaluate(() => [document.querySelectorAll('link[rel=manifest]').length, BRTD_PWA.swState, upWebApp()])).toEqual([0, 'none', false]); await expect(page.locator('#upCard')).toContainText('GitHub');
  await page.getByText('Put FieldClass on a web address').click(); const [d] = await Promise.all([page.waitForEvent('download'), page.locator('#installCard input[type=file]').setInputFiles({ name: 'fieldclass.html', mimeType: 'text/html', buffer: HTML })]);
  const zip = fs.readFileSync(await d.path()), sha = crypto.createHash('sha256').update(HTML).digest('hex'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fczip-')); fs.writeFileSync(dir + '/x.zip', zip);
  (await import('node:child_process')).execFileSync('python3', ['-I', '-m', 'zipfile', '-e', dir + '/x.zip', dir + '/out']); expect(fs.readdirSync(dir + '/out').sort()).toEqual(['README.txt', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'index.html', 'manifest.webmanifest', 'sw.js']);
  make(dir + '/tool'); expect(fs.readFileSync(dir + '/out/sw.js', 'utf8')).toBe(fs.readFileSync(dir + '/tool/sw.js', 'utf8')); expect(fs.readFileSync(dir + '/out/sw.js', 'utf8')).toContain(sha); expect(fs.readFileSync(dir + '/out/index.html').equals(HTML)).toBe(true); expect(e).toEqual([]); fs.rmSync(dir, { recursive: true });
});

T('the install button on Android always answers: refused, installed, no icon', async ({ browser, web }) => {
  web.put('a'); const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/156.0.0.0 Mobile Safari/537.36' });
  const p = await visit(ctx, web.url + '/a/'); await ready(p); await p.evaluate(() => go('update')); const C = p.locator('#installCard'), D = p.locator('#appMsg');
  await expect(C).toContainText('Add to Home screen'); await C.getByRole('button', { name: 'More help' }).tap(); await expect(D).toContainText('Home screen shortcuts'); await D.getByRole('button', { name: 'OK' }).tap(); await expect(D).toHaveCount(0);
  const offer = how => p.evaluate(how => { const e = new Event('beforeinstallprompt', { cancelable: true }); e.userChoice = how === 'refuse' ? new Promise(() => {}) : Promise.resolve({ outcome: how }); e.prompt = () => { window.asked = navigator.userActivation.isActive; return how === 'refuse' ? Promise.reject(new DOMException('no', 'NotAllowedError')) : e.userChoice; }; window.dispatchEvent(e); }, how), B = C.getByRole('button', { name: 'Install FieldClass' });
  await offer('refuse'); await B.tap(); await expect(D).toContainText('Open in Chrome'); expect(await p.evaluate(() => window.asked)).toBe(true); expect(await axe(p, '#appMsg')).toEqual([]); await D.getByRole('button', { name: 'OK' }).tap();
  await offer('dismissed'); await B.tap(); await expect(B).toHaveCount(0); await expect(D).toHaveCount(0);
  await p.evaluate(() => { BRTD_PWA.wait = 500; }); await offer('accepted'); await B.tap(); await expect(p.locator('#appToasts')).toContainText('is being installed'); await p.locator('#appToasts').getByRole('button', { name: 'What to do' }).tap(); await expect(D).toContainText('Home screen shortcuts'); await D.getByRole('button', { name: 'OK' }).tap();
  await offer('accepted'); await p.evaluate(() => window.dispatchEvent(new Event('appinstalled'))); await expect(C).toContainText('Installed.'); await p.screenshot({ path: test.info().outputPath('x.png') }); expect(p.errs).toEqual([]); await ctx.close();
});
