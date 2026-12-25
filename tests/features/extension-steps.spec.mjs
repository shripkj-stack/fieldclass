// v1.59 folded every layered function into one definition that lists its steps. This test checks that each step
// still does its part (the other tests cover the pages around them).
import { test, expect } from './_app.mjs';

test('every step of the folded functions still runs', async ({ app }) => {
  const { page } = app;
  await page.evaluate(async () => { await fcLoadSample(); state.profile = { name: 'Test Person', title: 'Dr.', institution: 'Example College', onDocs: true }; state.projects.push({ id: 1, title: 'Mine', type: 'Study', status: 'Planning' }); save(); });

  // settings(): sample card, profile card, Erase everything, Backup protection
  await page.evaluate(() => go('settings'));
  await expect(page.locator('.fcsamplecard')).toHaveCount(1);
  await expect(page.locator('.pfcard')).toHaveCount(1);
  await expect(page.locator('#feBtn')).toHaveCount(1);
  await expect(page.locator('#fcProtCard')).toHaveCount(1);
  await expect(page.locator('.upset')).toHaveCount(2); await page.evaluate(() => go('update'));
  await expect(page.locator('#compPanel')).toHaveCount(1);
  await expect(page.locator('#installCard')).toHaveCount(1);
  // pages that earlier releases extended by reassignment (folded in v1.60)
  await page.evaluate(() => { go('biology'); bioSetTab('markrecap'); });
  for (const t of ['Several samples (Schnabel)', 'Survival (CJS)', 'Size and arrivals (POPAN)']) await expect(page.locator('#bioBody')).toContainText(t);
  await page.evaluate(() => { go('biology'); bioSetTab('ivi'); });
  await expect(page.locator('#bioBody')).toContainText('Points (PCQ)');
  await page.evaluate(() => go('meta'));
  await expect(page.locator('#content')).toContainText('Data Laboratory integration');
  await page.evaluate(() => go('settings'));
  // home(): sample notice, greeting, (recovery card only when empty)
  await page.evaluate(() => go('home'));
  await expect(page.locator('.notice.fcsample')).toHaveCount(1);
  await expect(page.locator('.welcome h2')).toContainText('Dr. Person');
  // go(): avatar and backup indicator
  await expect(page.locator('.topright .avatar')).toHaveAttribute('aria-label', /Person/);
  await expect(page.locator('#fcBkStat')).toHaveCount(1);

  // fcLoadSample(): every Teaching Studio part was added
  const parts = await page.evaluate(() => ({ prog: state.programmes.some(p => p.id === 'smp-prog'), lectures: state.lectures.filter(l => l.sample).length,
    study: state.studyMaterials.some(m => m.id === 'smp-sm'), deck: state.decks.some(d => d.id === 'smp-deck'), graphics: state.graphics.filter(g => g.sample).length, quiz: state.quizzes.some(q => q.sample) }));
  expect(parts).toEqual({ prog: true, lectures: 8, study: true, deck: true, graphics: 3, quiz: true });

  // Resource library: rows and buttons from study materials, slides and diagrams; topic links
  const lib = await page.evaluate(() => { const all = t152ResAll(); return { kinds: [...new Set(all.map(r => r._auto).filter(Boolean))].sort(),
    rows: all.map(t152ResRow).join(''), forTopic: t152ResFor('smp-t0').length, units: t152UnitsPanel(t152Course('smp-c')) }; });
  expect(lib.kinds).toEqual(expect.arrayContaining(['deck', 'gr', 'sm']));
  for (const s of ['t153Export(', 't154Present(', 't155Png(']) expect(lib.rows).toContain(s);
  for (const s of ['📝 Notes', '🖥 Slides', '🖼 Diagram']) expect(lib.units).toContain(s);
  expect(lib.forTopic).toBeGreaterThanOrEqual(3);

  // Schedule entries that are lectures go to the lecture planner
  await page.evaluate(() => teachToggleClassDone('lec:smp-l7', true));
  expect(await page.evaluate(() => state.lectures.find(l => l.id === 'smp-l7').status)).toBe('Taught');
  await page.evaluate(() => teachEditSchedule('lec:smp-l7'));
  await expect(page.locator('#tModal')).toBeVisible();
  await page.evaluate(() => tCloseModal());

  // Profile in outputs: title slide, exam draft, new quiz
  expect(await page.evaluate(() => t154TitleSlide(t152Course('smp-c'), 'T').text)).toContain('Example College');
  expect(await page.evaluate(() => tNewDraft().institution)).toContain('Example College');
  await page.evaluate(() => { go('teaching'); teachSetTab('questions'); quizNew(); });
  await expect(page.locator('#tf_institution')).toHaveValue(/Example College/);
  await page.evaluate(() => tCloseModal());

  // Data: the 📈 Chart button; validation of chart cases goes to data visualisation
  await page.evaluate(() => { go('data'); currentDataset = state.datasets[0].id; datasetEditor(); });
  await expect(page.locator('[data-dvopen]')).toHaveCount(1);
  expect(await page.evaluate(async () => { await valReady(); const c = BRTD_REFERENCE.cases.find(c => String(c.id).startsWith('dv_')); return !!valCompute(c); })).toBe(true);

  // Storage information lists attached files
  await page.evaluate(async () => { const fid = tUid(); await t152FilePut(fid, new File(['%PDF'], 'a.pdf', { type: 'application/pdf' })); state.teachingMaterials.push({ id: 'r1', title: 'A', fileId: fid, topicIds: [] }); save(); go('settings'); });
  await expect(page.locator('#storageInfo')).toContainText('Files attached in the resource library');

  // fcRemoveSample(): the Teaching Studio parts go too
  await page.evaluate(() => setTimeout(fcRemoveSample, 0));
  await page.locator('#appMsg button', { hasText: 'Remove sample data' }).click();
  await page.waitForFunction(() => !fcSampleLoaded());
  expect(await page.evaluate(() => [state.programmes.length, state.lectures.length, state.studyMaterials.length, state.decks.length, state.graphics.length, state.quizzes.length]))
    .toEqual([0, 0, 0, 0, 0, 0]);

  // Empty question bank and no courses: the Teaching Studio notes
  await page.evaluate(() => { go('teaching'); teachSetTab('exam'); });
  await expect(page.locator('.t1541empty')).toHaveCount(1);
  await page.evaluate(() => teachSetTab('coverage'));
  await expect(page.locator('#content')).toContainText('Go to Syllabus');
});
