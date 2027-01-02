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

test('a CSV file of questions: the correct answer may be a letter or the text of the option', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { state.questions = []; go('teaching'); teachImportQuestionsCSV({ target: { files: [new File(['Question,Type,Options,Correct\nQ1,MCQ,Atrium | Left ventricle | Aorta,Left ventricle\nQ2,MCQ,x | y | z,c\nQ3,MCQ,x | y,w\nQ4,True/False,,F\nQ5,MCQ,a | b | c,(b)\n'], 'q.csv')], value: '' } }); });
  await page.waitForFunction(() => state.questions.length === 5);
  expect(await page.evaluate(() => state.questions.map(q => q.correct).join('|'))).toBe('B|C||B|B');
  await expect(page.getByText('1 question without a clear correct answer').first()).toBeVisible();
});

test('the questions of a draft stay in place after a swap', async ({ app }) => {
  const { page } = app;
  expect(await page.evaluate(() => {
    state.questions = Array.from({ length: 9 }, (_, i) => ({ id: i + 1, question: 'Question ' + i, subject: 'Zoology', topic: 'T', type: 'Short answer', marks: 4, difficulty: 'Easy', options: [], correct: '', answer: '' }));
    const w = tExamState(); w.draft = tNewDraft(); w.blueprint = [{ name: 'Section A', type: 'Short answer', count: 5, marks: 4, difficulty: '', topic: '', instructions: 'Answer all questions.' }];
    go('teaching'); teachSetTab('exam'); teachGenerateFromBlueprint(); const h = () => document.documentElement.scrollHeight, a = h(); teachSwapQ(0, 0); return [h() - a, document.getElementById('tGenReport').textContent.includes('Paper generated')];
  })).toEqual([0, true]);
});
