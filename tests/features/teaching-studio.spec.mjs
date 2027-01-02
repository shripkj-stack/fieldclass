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

test('questions come from Excel and CSV, and the correct answer is found', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(async () => {
    go('teaching'); teachSetTab('questions'); await ensureXLSX();
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Notes'], ['not the questions']]), 'Read me');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([Q_XLSX_HEAD, ...Q_XLSX_ROWS, ['Which organ makes bile?', 'Physiology', 'Digestion', 'mcq', 1, 'easy', '', 'Gall bladder', 'Liver', 'Pancreas', '', 'liver', '']]), 'Questions');
    const ev = f => ({ target: { files: [f], value: 'x' } });
    await teachImportQuestionsCSV(ev(new File([XLSX.write(wb, { type: 'array', bookType: 'xlsx' })], 'q.xlsx')));
    await teachImportQuestionsCSV(ev(new File(['Question,Type,Marks,Options,Correct\nOld file,MCQ,2,x | y | z,c\nNo key,MCQ,1,x | y,w\n'], 'q.csv')));
    return { q: state.questions.map(q => [q.question, q.type, q.marks, q.options.length, q.correct]), text: document.body.innerText };
  });
  expect(r.q.length).toBe(7);
  expect(r.q[0].slice(1)).toEqual(['MCQ', 1, 4, 'D']);
  expect(r.q[4].slice(1)).toEqual(['MCQ', 1, 3, 'B']);
  expect(r.q[5].slice(1)).toEqual(['MCQ', 2, 3, 'C']);
  expect(r.q[6][4], 'an unclear answer stays empty').toBe('');
  expect(r.text).toContain('without a clear correct answer');
});

test('"answer any" counts in the marks, the instruction and the printed paper', async ({ app }) => {
  const { page } = app;
  const r = await page.evaluate(() => {
    state.questions = Array.from({ length: 9 }, (_, i) => ({ id: i + 1, question: 'Question ' + i, subject: 'Zoology', topic: 'T', type: 'Short answer', marks: 4, difficulty: 'Easy', options: [], correct: '', answer: '' }));
    const w = tExamState(); w.draft = tNewDraft(); w.blueprint = [{ name: 'Section A', type: 'Short answer', count: 8, any: '5', marks: 4, difficulty: '', topic: '', instructions: 'Answer all questions.' }];
    go('teaching'); teachSetTab('exam'); teachGenerateFromBlueprint();
    const d = tExamState().draft, s = d.sections[0], out = { total: tDraftTotal(d), ins: s.instructions, general: d.instructions, print: tPaperHTML(d, 'paper') };
    const y = () => Math.round(document.querySelector('#content input[value="Section A"]:last-of-type').getBoundingClientRect().top + document.documentElement.scrollHeight), y0 = y(); teachSwapQ(0, 0); out.moved = y() - y0;
    teachSetAny(0, ''); out.all = [tDraftTotal(tExamState().draft), tExamState().draft.sections[0].instructions];
    tExamState().draft.sections[0].instructions = 'My own words'; teachSetAny(0, '3'); out.own = [tDraftTotal(tExamState().draft), tExamState().draft.sections[0].instructions];
    out.old = tDraftTotal({ sections: [{ questions: [{ marks: 2 }, { marks: 3 }] }] });
    out.mixed = tSecMarks({ any: 1, questions: [{ marks: 2 }, { marks: 10 }] });
    out.bn = tAnyText(5, 'bn'); return out;
  });
  expect(r.total).toBe(20);
  expect(r.moved, 'nothing moves after a swap').toBe(0);
  expect(r.ins).toBe('Answer any five questions.');
  expect(r.general).not.toContain('Answer all');
  expect(r.print).toContain('Answer any five questions.');
  expect(r.print).toContain('20 marks');
  expect(r.all).toEqual([32, 'Answer all questions.']);
  expect(r.own).toEqual([12, 'My own words']);
  expect(r.old, 'a paper of an earlier version').toBe(5);
  expect(r.mixed).toBe(10);
  expect(r.bn).toContain('৫টি');
});

test('a CSV file of questions: the correct answer may be a letter or the text of the option', async ({ app }) => {
  const { page } = app;
  await page.evaluate(() => { state.questions = []; go('teaching'); teachImportQuestionsCSV({ target: { files: [new File(['Question,Type,Options,Correct\nQ1,MCQ,Atrium | Left ventricle | Aorta,Left ventricle\nQ2,MCQ,x | y | z,c\nQ3,MCQ,x | y,w\nQ4,True/False,,F\nQ5,MCQ,a | b | c,(b)\n'], 'q.csv')], value: '' } }); });
  await page.waitForFunction(() => state.questions.length === 5);
  expect(await page.evaluate(() => state.questions.map(q => q.correct).join('|'))).toBe('B|C||B|B');
  await expect(page.getByText('1 question without a clear correct answer').first()).toBeVisible();
});
