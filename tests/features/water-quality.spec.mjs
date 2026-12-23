// v1.75: water quality from invertebrates.
import { test, expect } from './_app.mjs';
const run = (page, o) => page.evaluate(o => { go('biology'); bioSetTab('waterquality'); Object.assign(bioInputs, { bwOwn: '', bwSys: 'cpcb', ...o }); BW.res = null; bioWaterPage(); bwGo(); }, o);

test('water quality: example with the three lists of scores', async ({ app }) => {
  const { page } = app; await page.evaluate(() => UG_TRY.waterquality()); const o = page.locator('#bwOut');
  await expect(o.locator('.slmain')).toHaveText('The water is cleanest at Hill stream (class II: light pollution) and most polluted at Below the town drain (class IV: heavy pollution).'); await expect(o.locator('.slmore').first()).toContainText('is uncertain');
  for (const n of ['Add to manuscript', 'Methods text', 'R script']) await expect(o.getByRole('button', { name: n })).toHaveCount(1);
  await page.selectOption('[data-bio=bwSys]', 'bmwp'); await page.getByRole('button', { name: 'Assess the water' }).click(); await expect(o.locator('.slmore').first()).toContainText('ASPT: Hill stream 6.90'); await expect(o).toContainText('No score in this list for Psephenidae, Palaemonidae');
  await page.selectOption('[data-bio=bwSys]', 'fbi'); await page.getByRole('button', { name: 'Assess the water' }).click(); await expect(o.locator('.slmain')).toContainText('“excellent”');
});

test('water quality: names, own scores, warnings and refusals', async ({ app }) => {
  const { page } = app; const o = page.locator('#bwOut');
  await run(page, { bwText: 'Family, A\nhelodidae, 3\nElmidae (larvae), 4\nElmidae, 2\nPilidae, 1' }); await expect(o).toContainText('Elmidae was given in more than one row'); await expect(o).toContainText('Pilidae (Ampullariidae)'); await expect(o).toContainText('Fewer than 5 families');
  await run(page, { bwText: 'Family, A\nThiaridae, 3\nBaetidae, 4', bwOwn: 'Thiaridae, 2' }); await expect(o.locator('.slmore').first()).toContainText('A 3.');
  await run(page, { bwText: 'Family, A\nBaetidae, 4', bwOwn: 'Thiaridae, 20' }); await expect(o).toContainText('score from 0 to 10');
  await run(page, { bwText: 'Family, A\nBaetidae, 1\nPerlidae, 1', bwSys: 'fbi' }); await expect(o).toContainText('needs the number of animals'); await run(page, { bwText: 'Family, A\nBaetidae, -1' }); await expect(o).toContainText('0 or more'); await run(page, { bwText: 'Family, A\nSnail, 3' }); await expect(o).toContainText('None of the names');
  await run(page, { bwText: 'Family, <img src=x>, B\nBaetidae, 1, 0\nPerlidae, 3, 0\n<b>Q</b>, 1, 2' }); await expect(o.locator('.slmain')).toContainText('<img src=x>'); await expect(o).toContainText('1 site had no family with a score'); await expect(o).toContainText('for <b>Q</b>'); await expect(o.locator('img')).toHaveCount(0);
});
