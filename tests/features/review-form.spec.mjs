// The review form for a reviewer: complete before it is saved, kept in the browser, and accepted by tools/methods.py.
import { test, expect } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
test('a review is complete before it is saved, and the saved file is accepted', async ({ page }) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fcform-')); execFileSync('python3', [path.join(ROOT, 'tools/review_form.py'), dir, 't-test-two-sample']);
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(path.join(dir, 'FieldClass review - t-test-two-sample.html')).href);
  expect(await page.locator('input[type=radio]:checked').count()).toBe(0);
  await page.locator('#save').click(); await expect(page.locator('#open')).toContainText('No question is answered yet');
  const keys = await page.locator('.q').evaluateAll(q => q.map(x => x.id.slice(2))); expect(keys.length).toBe(10);
  for (const k of keys) await page.locator(`#q-${k} .opt label`).first().click();
  await page.locator('#q-limitations .opt label').nth(1).click(); await page.locator('.v .opt label').first().click();
  await page.locator('[name=name]').fill('Test Person'); await page.locator('[name=affiliation]').fill('Test University'); await page.locator('[name=date]').fill('2026-12-31');
  await page.locator('[aria-label=Publication] label').first().click();
  await expect(page.locator('#open')).toContainText('does not fit with a question answered no');
  await page.locator('.v .opt label').nth(1).click(); await expect(page.locator('#open')).toContainText('A comment that says what should change');
  await page.locator('[name=comments]').fill('A test comment <b>'); await expect(page.locator('#open')).toContainText('Your review is complete');
  const [d] = await Promise.all([page.waitForEvent('download'), page.locator('#save').click()]); expect(d.suggestedFilename()).toBe('t-test-two-sample_2026-12-31_person.json');
  const out = path.join(dir, 'reviews'); fs.mkdirSync(out); await d.saveAs(path.join(out, d.suggestedFilename()));
  const r = JSON.parse(execFileSync('python3', ['-c', 'import sys,json;sys.path.insert(0,sys.argv[1]);import methods as M;print(json.dumps(M.load_reviews(sys.argv[2])))', path.join(ROOT, 'tools'), out]).toString());
  expect(r[1]).toEqual([]); expect(r[0][0].verdict).toBe('approved with changes'); expect(r[0][0].consent_to_publish).toBe('yes'); expect(r[0][0].comments).toBe('A test comment <b>');
  await page.reload(); await expect(page.locator('[name=name]')).toHaveValue('Test Person'); expect(errors).toEqual([]);
});
