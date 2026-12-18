// Teaching Studio (v1.52–v1.54.1): every tab with the sample course; diagrams export; phone width.
import { test, expect, BAD_TEXT } from './_app.mjs';

for (const [label, vp] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  test(`every Teaching Studio tab shows the sample course (${label})`, async ({ app }) => {
    const { page } = app;
    await page.setViewportSize(vp);
    await page.evaluate(() => { fcLoadSample(); go('teaching'); });
    const tabs = await page.evaluate(() => TEACH_TABS.map(t => t[0] || t.id || t));
    expect(tabs.length).toBeGreaterThan(8);
    for (const t of tabs) {
      await page.evaluate(t => teachSetTab(t), t);
      await page.waitForTimeout(200);
      const text = await page.evaluate(() => document.getElementById('content').innerText);
      expect(text.match(BAD_TEXT)?.[0] ?? null, `${t}: no missing values shown`).toBeNull();
      if (label === 'phone') expect(await page.evaluate(() => document.documentElement.scrollWidth), `${t}: fits the phone`).toBeLessThanOrEqual(vp.width);
    }
  });
}

test('diagrams open and export as SVG and PNG', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(async () => {
    await fcLoadSample(); go('teaching'); teachSetTab('graphics');
    const out = { found: ['smp-gr1', 'smp-gr2', 'smp-gr3'].filter(id => t155G(id)).length };
    for (const id of ['smp-gr1', 'smp-gr2', 'smp-gr3']) { t155Open(id); await new Promise(r => setTimeout(r, 200)); }
    out.els = document.querySelectorAll('#t155svg [data-id]').length;
    let blob = null; const _d = window.download; window.download = b => { blob = b; };
    await t155Svg('smp-gr2'); out.svg = blob && (blob.size || blob.length);
    const pb = await grPngBlob(t155G('smp-gr1'), 1); out.png = pb && pb.size;
    window.download = _d; return out;
  });
  expect(r.found, 'the sample has three diagrams').toBe(3);
  expect(r.els).toBeGreaterThan(5);
  expect(r.svg).toBeGreaterThan(1000);
  expect(r.png).toBeGreaterThan(10000);
});
