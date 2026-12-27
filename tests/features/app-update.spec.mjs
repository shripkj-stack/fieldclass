// v1.82: System → Update & install, with a stand-in for GitHub.
import { test, expect, axe, refusedOnPurpose } from './_app.mjs';
import { createHash } from 'node:crypto';
const NEW = "<!DOCTYPE html><script>const APP_VERSION='99.1';</script>" + 'x'.repeat(200000);
const rel = (over = {}, body = NEW) => ({ tag_name: 'v99.1', name: 'v99.1', published_at: '2027-01-05T00:00:00Z', body: '## For users\n- **New** `thing` <img src=x onerror="window.HIT=1">\n[bad](javascript:alert(1)) [good](https://example.org/a"onmouseover="x)', assets: [{ name: 'fieldclass.html', size: body.length, digest: 'sha256:' + createHash('sha256').update(body).digest('hex') }], ...over });
// the general guard forbids every request; here exactly these two addresses are expected
const OURS = /^network request: https:\/\/(api\.github\.com\/repos\/shripkj-stack\/fieldclass\/releases\/latest|raw\.githubusercontent\.com\/shripkj-stack\/fieldclass\/v99\.1\/fieldclass\.html)$/;
const only = errors => { for (let i = errors.length; i--;) if (OURS.test(errors[i])) errors.splice(i, 1); };
const cors = { 'access-control-allow-origin': '*' };
const hub = async (page, r = rel(), file = NEW, log = []) => { await page.route('https://api.github.com/**', x => { log.push(x.request().url()); return typeof r === 'number' ? x.fulfill({ status: r, headers: cors, body: '{}' }) : x.fulfill({ status: 200, headers: cors, json: r }); }); await page.route('https://raw.githubusercontent.com/**', x => { log.push(x.request().url()); return x.fulfill({ status: 200, headers: cors, body: file, contentType: 'text/plain' }); }); return log; };
const check = async p => { await p.evaluate(() => go('update')); await p.getByRole('button', { name: 'Check for a new version' }).click(); };

test('nothing is asked before a click; new version: notes, download, check, save over the file, load', async ({ app }) => {
  const { page, errors } = app, log = await hub(page); await page.evaluate(() => go('update')); await page.waitForTimeout(3500); expect(log).toEqual([]); await expect(page.locator('#installCard')).toHaveCount(1);
  await page.evaluate(() => { window.W = []; window.showSaveFilePicker = async o => { window.O = o; return { name: window.NM || 'other.html', createWritable: async () => ({ write: async d => { W.push(d.length); }, close: async () => {} }) }; }; });
  await check(page); const C = page.locator('#upCard'); await expect(C).toContainText('Version 99.1 is available'); expect(log).toEqual(['https://api.github.com/repos/shripkj-stack/fieldclass/releases/latest']); await expect(page.locator('[data-page=update]')).toHaveClass(/upnew/);
  expect(await page.evaluate(() => [window.HIT, document.querySelectorAll('.upnotes img').length, [...document.querySelectorAll('.upnotes a')].map(a => a.protocol + a.hasAttribute('onmouseover'))])).toEqual([undefined, 0, ['https:false']]); expect(await axe(page, '#upCard')).toEqual([]);
  await C.getByRole('button', { name: 'Download', exact: true }).click(); await expect(C).toContainText('Downloaded and checked'); expect(log[1]).toBe('https://raw.githubusercontent.com/shripkj-stack/fieldclass/v99.1/fieldclass.html');
  await C.getByRole('button', { name: 'Save over my file…' }).click(); await expect(C).toContainText('You saved it as other.html'); expect(await page.evaluate(() => [O.suggestedName, W[0]])).toEqual(['fieldclass.html', NEW.length]); await expect(C.getByRole('button', { name: /Load version/ })).toHaveCount(0);
  await page.evaluate(() => { window.NM = 'fieldclass.html'; }); await C.getByRole('button', { name: 'Save again…' }).click(); await C.getByRole('button', { name: 'Load version 99.1' }).click(); await page.waitForEvent('load'); await page.waitForFunction(() => storageReady === true);
  await page.evaluate(() => go('update')); await expect(C).toContainText('the file that is open now is still'); await expect(page.locator('[data-page=update]')).toHaveClass(/upnew/, { timeout: 6000 });
  only(errors);
});

test('a changed file is refused; no check sum; errors are explained; latest and newer versions', async ({ app }) => {
  const { page, errors } = app; await hub(page, rel(), NEW + 'evil'); await check(page); const C = page.locator('#upCard'); await C.getByRole('button', { name: 'Download', exact: true }).click(); await expect(C).toContainText('not the same as the released file'); expect(await page.evaluate(() => UP_FILE)).toBe(null); await expect(C.getByRole('button', { name: /Save/ })).toHaveCount(0);
  const again = async (r, text) => { await page.unrouteAll(); await hub(page, r); await page.evaluate(() => { UP_REL = null; }); await C.getByRole('button', { name: 'Check for a new version' }).click(); await expect(C).toContainText(text); };
  await again(rel({ assets: [{ name: 'fieldclass.html', size: 200100 }] }), '99.1 is available'); await C.getByRole('button', { name: 'Download', exact: true }).click(); await expect(C).toContainText('no check sum');
  await again(403, 'Try again in an hour'); await again(500, 'error 500'); await again({ tag_name: '<b>x' }, 'could not be read'); const v = await page.evaluate(() => APP_VERSION); await again(rel({ tag_name: 'v' + v }), 'You have the latest version'); await again(rel({ tag_name: 'v0.9' }), 'newer than the latest release');
  await page.unrouteAll(); await page.route('https://api.github.com/**', x => x.abort()); await C.getByRole('button', { name: 'Check for a new version' }).click(); await expect(C).toContainText('could not be reached');
  expect(await page.evaluate(() => [upCmp('1.10', '1.9') > 0, upCmp('v2.0', '1.99') > 0, upCmp('1.82', '1.82.1') < 0, upCmp('x', '1') === 0, upRelease(null), upRelease({ tag_name: 'v1.90', prerelease: true })])).toEqual([true, true, true, true, null, null]);
  only(errors);
});

test('the page may contact only the FieldClass repository on GitHub', async ({ app }) => {
  const { page, errors } = app; const seen = []; await page.route(/github/, x => { seen.push(x.request().url()); return x.fulfill({ status: 200, headers: cors, body: '{}' }); });
  const r = await page.evaluate(async () => { const t = async u => { try { await fetch(u); return 'open'; } catch (e) { return 'shut'; } }; return [await t('https://api.github.com/user'), await t('https://api.github.com/repos/other/repo/releases/latest'), await t('https://raw.githubusercontent.com/other/repo/x'), await t('https://api.github.com/repos/shripkj-stack/fieldclass/releases/latest')]; });
  expect(r).toEqual(['shut', 'shut', 'shut', 'open']); expect(seen.length).toBe(1);
  refusedOnPurpose(errors); only(errors);
});

test('without the file picker: an ordinary download; weekly look; phone and dark mode', async ({ app }) => {
  const { page, errors } = app; const log = await hub(page); await page.evaluate(() => { window.showSaveFilePicker = undefined; }); await page.setViewportSize({ width: 390, height: 844 }); await check(page); const C = page.locator('#upCard'); await C.getByRole('button', { name: 'Download', exact: true }).click();
  const [d] = await Promise.all([page.waitForEvent('download'), C.getByRole('button', { name: 'Save the file' }).click()]); expect(d.suggestedFilename()).toBe('fieldclass.html'); await expect(C).toContainText('Downloads'); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; }); expect(await axe(page, '#content')).toEqual([]); const n = log.length; await page.evaluate(() => { UP.week = true; UP.at = 1; upKeep(); }); await page.reload(); await expect.poll(() => log.length, { timeout: 9000 }).toBe(n + 1); await page.reload(); await page.waitForTimeout(4000); expect(log.length).toBe(n + 1);
  only(errors);
});
