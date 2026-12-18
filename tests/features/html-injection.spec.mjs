// Text from backups, imports and student quiz codes is always shown as text: a workspace whose every
// field holds HTML with event handlers must not run any of it on any page or tab.
import { test, expect, PAGES } from './_app.mjs';

const P = k => `<img src=x onerror=(window.__X=window.__X||[]).push("${k}")><svg onload=(window.__X=window.__X||[]).push("${k}s")>`;
const KEYS = 'title name author authors journal abstract keywords tags notes note description status priority stage decision reason reviewer question topic subject type answer course unit content institution code level semester text label study source outcome comparison population intervention design effect group species site observer manuscriptTitle section body category reference citation url link owner assignee project'.split(' ');
function rec(prefix, i) {
  const r = { id: 1000 + i };
  for (const k of KEYS) r[k] = P(`${prefix}.${k}`);
  Object.assign(r, { options: [0, 1, 2, 3].map(j => P(`${prefix}.opt${j}`)), correct: 'A', marks: 1, year: P(prefix + '.year'), yi: 0.5, vi: 0.1, due: '2026-12-20', deadline: '2026-12-20', created: '2026-12-01T00:00:00Z' });
  return r;
}
function evilState() {
  const st = {};
  for (const k of ['projects', 'questions', 'courses', 'courseTopics', 'teachingMaterials', 'teachingSchedule', 'assignments', 'paperDrafts', 'tasks', 'literature', 'screening', 'extractions', 'manuscripts', 'metaStudies', 'metaHistory', 'dataQualityLogs', 'dataValidationRules', 'auditLog'])
    st[k] = [rec(k, 0), rec(k, 1)];
  for (const r of [...st.screening, ...st.extractions]) { r.refId = 1000; r.literatureId = 1000; }
  st.datasets = [{ id: 5000, name: P('ds.name'), description: P('ds.desc'), columns: [P('ds.col'), 'Value'], rows: [[P('ds.cell'), '1'], [P('ds.cell2'), '2']], schema: {} }];
  st.quizzes = [{ id: 'qz1', title: P('quiz.title'), subject: P('quiz.subj'), institution: P('quiz.inst'), timeLimit: 10, passPct: 40, neg: 0, shuffleQ: true, shuffleO: true, created: '2026-12-01T00:00:00Z',
    questions: [{ qid: 'q1', text: P('quiz.q'), options: [P('quiz.o1'), 'b', 'c', 'd'], correct: 0, marks: 1, topic: P('quiz.topic'), difficulty: 'Easy' }] }];
  st.quizResults = [];
  st.screenHL = { inc: P('hl.inc') + ', damsel', exc: P('hl.exc') };
  st.screenDual = { on: true, a: P('dual.a'), b: P('dual.b'), me: 'a' };
  st.screening.push({ id: 3001, litId: 1000, stage: 'Title/Abstract', decision: 'Include', reason: P('dual.ra'), reviewer: 'a' }, { id: 3002, litId: 1000, stage: 'Title/Abstract', decision: P('dual.dec'), reason: P('dual.rb'), reviewer: 'b' });
  st.metaStudies = [...st.metaStudies, ...st.metaStudies, ...st.metaStudies].map((r, i) => ({ ...r, id: 2000 + i, yi: 0.1 * i, measure: 'SMD', study: P('ml.study'), mods: { [P('ml.mod')]: P('ml.lv' + (i % 2)) } }));
  st.profile = { name: P('profile.name'), designation: P('profile.des'), institution: P('profile.inst') };
  st.appVersion = '1.46';
  return st;
}
const quizCode = o => 'BRTDQ1:' + Buffer.from(JSON.stringify(o)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

test('HTML in every field of a workspace never runs', async ({ app }) => {
  const { page } = app;
  await page.evaluate(st => { state = st; normalizeState(false); save(); go('home'); }, evilState());
  const hits = {};
  const visit = async where => { for (const h of await page.evaluate(() => { const x = window.__X || []; window.__X = []; return x; })) hits[h] ??= where; };
  for (const p of PAGES) {
    await page.evaluate(p => go(p), p); await page.waitForTimeout(250); await visit(p);
    const n = await page.locator('#content .ttab').count();
    for (let i = 0; i < n; i++) { await page.locator('#content .ttab').nth(i).click(); await page.waitForTimeout(200); await visit(`${p} > tab ${i}`); }
  }
  await page.evaluate(() => { go('meta'); mlRun(); }); await page.waitForTimeout(400); await visit('multilevel model');
  await page.evaluate(() => { go('research'); fsStart('Title/Abstract', 'all'); }); await page.waitForTimeout(300); await visit('fast screening');
  await page.keyboard.press('Escape');
  await page.evaluate(() => { go('data'); openDataset(5000); }); await page.waitForTimeout(300); await visit('dataset');
  const code = quizCode({ format: 'brtd-quiz-result', version: 1, quizId: 'qz1', quizTitle: P('code.qt'), student: { name: P('code.name'), roll: P('code.roll') }, attempt: 1,
    started: '2026-12-12T10:00:00.000Z', submitted: '2026-12-12T10:05:00.000Z', timeTakenSec: 300, timeUp: false, answers: [['q1', 0]], selfScore: 1, selfMax: 1 });
  await page.evaluate(c => { go('teaching'); quizIngest('qz1', [{ name: 'paste', t: c }]); }, code); await page.waitForTimeout(400); await visit('student quiz code');
  await page.evaluate(() => teachQuizDetail('qz1')); await page.waitForTimeout(300); await visit('quiz results');
  expect(hits).toEqual({});
});
