// v1.85: the way from the search files to the manuscript, and several reviews.
import { test, expect } from './_app.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const FX = path.join(path.dirname(fileURLToPath(import.meta.url)), '../fixtures/references');
const f = n => path.join(FX, n);
const IMP = 'input[data-onchange="importReferences(event)"]';
const n = page => page.evaluate(() => state.literature.length);

test('files of every kind are shown before they are imported, with their duplicates', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('research'); fsShow('refs'); });
  await page.setInputFiles(IMP, ['scopus.csv', 'pubmed.nbib', 'wos.ciw', 'scholar.enw', 'zotero.ris'].map(f));
  await expect(page.locator('#riBox')).toContainText('Web of Science'); expect(await n(page)).toBe(0);
  await expect(page.locator('.ridup')).toHaveCount(1);
  await page.fill('#riSrc', 'My database'); await page.locator('.tmodal [data-ok]').click(); await expect.poll(() => n(page)).toBe(10);
  const s = await page.evaluate(() => ({ l: state.literature.map(r => [r.title, r.volume, r.pages, r.source, !!r.prov]), b: state.importBatches.map(b => [b.n, b.added, b.dup]), p: prismaCounts().n }));
  expect(s.l.every(r => r[0] && r[3] && r[4])).toBe(true); expect(s.l.filter(r => r[1]).length).toBeGreaterThan(5);
  expect(s.b.reduce((a, b) => a + b[0], 0)).toBe(11); expect(s.p.duplicates).toBe(1);
  // the same files again: nothing to add
  await page.setInputFiles(IMP, f('scopus.csv')); await expect(page.locator('#riBox')).toContainText('Every reference is already in this review'); await expect(page.locator('.tmodal [data-ok]')).toHaveCount(0);
  await page.keyboard.press('Escape');
  // filters and DOI links
  await page.evaluate(() => { state.screening.push({ id: 1, litId: state.literature[0].id, stage: 'Title/Abstract', decision: 'Exclude', reason: 'x' }); save(); research(); fsShow('refs'); });
  await page.selectOption('#lit_status', 'exTA'); await expect(page.locator('#litTable tbody tr')).toHaveCount(1); await expect(page.locator('#litTable a').first()).toHaveAttribute('href', /^https:\/\/doi\.org\/10\./);
  // the exports carry the new details
  const [d] = await Promise.all([page.waitForEvent('download'), page.selectOption('#rhExport', 'ris')]); const t = fs.readFileSync(await d.path(), 'utf8'); expect(t).toMatch(/VL {2}- /); expect(t).toMatch(/SP {2}- /);
});

test('each review has its own references; the open one, delete and restore, moving, backup merge', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { state.literature.push({ id: 11, title: 'Alpha', author: 'A, B', year: '2020', source: 'S' }, { id: 12, title: 'Beta', author: 'C, D', year: '2021', source: 'T' }); state.screening.push({ id: 21, litId: 12, stage: 'Title/Abstract', decision: 'Include' }); state.metaStudies.push({ id: 31, study: 'Mine', yi: .2, vi: .1 }); save(); go('research'); fsShow('refs'); });
  await page.selectOption('#lit_source', 'T'); await page.locator('[data-fcx=rvwMove]').click(); await page.fill('#tf_title', 'Second'); await page.locator('.tmodal button[type=submit]').click();
  await expect.poll(() => page.evaluate(() => [state.literature.length, state.screening.length].join())).toBe('1,0');
  await page.selectOption('#rvwSel', { label: 'Second' }); expect(await page.evaluate(() => [state.literature[0].title, state.screening.length, state.metaStudies.length])).toEqual(['Beta', 1, 0]);
  await page.evaluate(() => go('prisma')); await expect(page.locator('#rvwSel')).toBeVisible(); await page.evaluate(() => go('home')); await expect(page.locator('.rvwbar')).toHaveCount(0);
  // it stays after a reload
  await page.reload(); await page.waitForFunction(() => storageReady === true); expect(await page.evaluate(() => [rvwTitle(), state.literature[0].title])).toEqual(['Second', 'Beta']);
  // a reference deleted here comes back here, also when another review is open
  await page.evaluate(() => { const t = trashPut('Reference', 'Beta', trashTake('literature', r => r.id === 12), 'research'); save(); rvwSwitch('main', undefined, true); trashRestore(t.id); });
  expect(await page.evaluate(() => [rvwTitle(), state.literature.map(l => l.title).join(), rvwOf(state, state.reviews.find(r => r.title === 'Second').id).literature[0].title])).toEqual(['My review', 'Alpha', 'Beta']);
  // deleting a review removes only that review; it can be restored
  await page.evaluate(() => { go('research'); rvwSwitch(state.reviews.find(r => r.title === 'Second').id); }); await page.locator('[data-fcx=rvwDelete]').click(); await page.locator('.tmodal button', { hasText: 'Delete' }).click();
  await expect.poll(() => page.evaluate(() => [rvwList(state).length, state.literature[0].title].join())).toBe('1,Alpha');
  await page.evaluate(() => trashRestore(state.trash[0].id)); expect(await page.evaluate(() => rvwList(state).map(r => r.title).sort().join())).toBe('My review,Second');
});

test('a backup made with another review open is merged review by review', async ({ app }) => {
  const { page } = app;
  const json = await page.evaluate(() => { state.literature.push({ id: 1, title: 'In main', source: 'x' }); rvwOpen(state, 'r2', 'Two'); state.literature.push({ id: 2, title: 'In two', source: 'x' }); const j = JSON.stringify(state); state.literature = []; rvwOpen(state, 'main'); state.literature = [{ id: 3, title: 'Later', source: 'x' }]; save(); return j; });
  await page.evaluate(j => { window.__r = fcRestoreFile(new File([j], 'b.json')); return null; }, json);
  await page.getByRole('button', { name: 'Merge…' }).click(); await page.getByRole('button', { name: 'Merge', exact: true }).click();
  await expect.poll(() => page.evaluate(() => [state.literature.map(l => l.title).sort().join('+'), rvwOf(state, 'r2').literature.map(l => l.title).join()].join('|'))).toBe('In main+Later|In two');
});

test('the example review: evidence with fields of your own, numbers to the meta-analysis, citations and Word', async ({ app }) => {
  const { page } = app; await page.evaluate(() => { go('research'); fsShow('refs'); }); await page.locator('[data-fcx=rvwExample]').click();
  expect(await page.evaluate(() => { const p = prismaCounts().n; return [p.databases, p.duplicates, p.included]; })).toEqual([23, 2, 6]);
  await page.getByRole('tab', { name: /^Evidence/ }).click(); await expect(page.locator('.rhprog')).toContainText('5 of 6');
  await page.locator('[data-fcx=exFields]').click(); await page.locator('#exAdd').click(); await page.locator('.exrow input[data-k=label]').last().fill('Light sensor'); await page.locator('.tmodal [data-ok]').click();
  await page.locator('.rhtodo button').click(); await page.fill('#tf_light_sensor', 'PAR meter'); await page.locator('.tmodal button[type=submit]').click(); await expect(page.locator('.rhprog')).toContainText('6 of 6'); await expect(page.locator('.rhev')).toContainText('PAR meter');
  await page.locator('.rhev button', { hasText: 'Meta-analysis' }).first().click(); expect(await page.inputValue('#m_mean1')).toBe('41.2'); expect(await page.inputValue('#m_sd0')).toBe('9');
  await page.evaluate(() => { state.manuscripts.push({ id: 77, title: 'M <b>', status: 'Drafting', blocks: [{ id: 'a', type: 'text', heading: 'Introduction', text: 'Shade matters.' }] }); save(); pwOpenMs(77); });
  await page.locator('[data-fcx=msCite]').click(); await page.locator('.mclist input').first().check(); await page.locator('.tmodal [data-ok]').click();
  await expect(page.locator('textarea')).toHaveValue('Shade matters [@das2019].'); await expect(page.locator('#msRefs li')).toHaveCount(1);
  await page.locator('[data-fcx=msReview]').click(); await page.locator('.tmodal button[type=submit]').click(); await expect(page.locator('#msRefs li')).toHaveCount(6);
  await page.locator('[data-fcx=msStyle]').selectOption('vancouver'); await page.locator('[data-fcx=msPrev]').click(); await expect(page.locator('.msprev')).toContainText('Shade matters [1].'); await expect(page.locator('.msprev figure img')).toBeVisible(); expect(await page.locator('.msprev h1 b').count()).toBe(0);
  const [d] = await Promise.all([page.waitForEvent('download'), page.locator('[data-fcx=msDocx]').click()]); const z = fs.readFileSync(await d.path()).toString('latin1');
  expect(z).toContain('word/media/figure-1.png'); expect(z).toContain('w:hanging="425"'); expect(z).not.toContain('[@das2019]');
  // a citation that is not in the library is reported
  await page.evaluate(() => { state.manuscripts[0].blocks[0].text += ' More [@nobody1999].'; MSV.prev = false; save(); projectPage(); }); await expect(page.locator('#msRefs')).toContainText('nobody1999');
});
