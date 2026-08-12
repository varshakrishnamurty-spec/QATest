'use strict';

const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config();

/**
 * Config for the spec-based negative/positive scenario tests in tests/.
 * `npm run explore` (lib/run.js) does not use this; `npm test` does.
 */
module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.SF_LOGIN_URL,
    headless: process.env.HEADED !== '1',
    viewport: { width: 1440, height: 900 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    // Lightning never reaches networkidle; assert on elements instead.
    navigationTimeout: 45_000,
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
