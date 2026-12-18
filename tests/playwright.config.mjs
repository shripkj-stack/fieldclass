// Browser tests of FieldClass features (tests/features/*.spec.mjs).
// Run: cd tests && npm install && npx playwright install chromium && npm run features
// Most tests open fieldclass.html as a file (as users do); tests that need a web address
// (folder backups use the Origin Private File System, which file:// does not allow)
// use the small local server started below.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './features',
  timeout: 180_000,
  expect: { timeout: 15_000 },
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    viewport: { width: 1440, height: 900 },
    acceptDownloads: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  webServer: {
    command: 'python3 -m http.server 8771 --bind 127.0.0.1',
    cwd: '..',
    url: 'http://127.0.0.1:8771/fieldclass.html',
    reuseExistingServer: !process.env.CI,
    stdout: 'ignore',
    stderr: 'ignore',
  },
  // Chromium runs every test. With FC_BROWSERS=all, Firefox and WebKit (Safari's engine) also run the tests that do not
  // need Chromium-only features (folder access, the CPU slow-down, host mapping); GitHub Actions does this in its own job.
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } },
    ...(process.env.FC_BROWSERS === 'all' ? ['firefox', 'webkit'].map(b => ({ name: b, use: { browserName: b, launchOptions: {} },
      testMatch: /(workspace|workspace-schema|backup-protection|messages|data-visualisation|teaching-studio|html-injection|profile|safeguards|extension-steps)\.spec\.mjs$/ })) : [])],
});
