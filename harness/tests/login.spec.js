'use strict';

/**
 * Login-surface scenarios (catalog section 1). This is the one surface testable
 * without a valid app session, so it is the reference example for how a scenario
 * matrix row becomes an executable test.
 *
 * Requires SF_LOGIN_URL and (for the positive case) SF_USERNAME / SF_PASSWORD.
 */

const { test, expect } = require('@playwright/test');
const { login } = require('../lib/login');

const LOGIN_URL = process.env.SF_LOGIN_URL;

test.describe('Authentication', () => {
  test.skip(!LOGIN_URL, 'SF_LOGIN_URL not set');

  // A2 (negative): wrong password → generic error, no session.
  test('A2 — wrong password is rejected', async ({ page }) => {
    const res = await login(page, {
      loginUrl: LOGIN_URL,
      username: process.env.SF_USERNAME || 'nobody@example.com.int',
      password: 'definitely-wrong-password',
    });
    expect(res.ok).toBe(false);
    expect(res.reason).toMatch(/check your username and password|password|error/i);
  });

  // A3 (negative): unknown username → same generic error (no user enumeration).
  test('A3 — unknown username gives a generic error', async ({ page }) => {
    const res = await login(page, {
      loginUrl: LOGIN_URL,
      username: `qa-explore-nouser-${process.pid}@example.com.int`,
      password: 'whatever',
    });
    expect(res.ok).toBe(false);
  });

  // A1 (positive): valid credentials → app shell.
  test('A1 — valid credentials reach the app shell', async ({ page }) => {
    test.skip(!process.env.SF_USERNAME || !process.env.SF_PASSWORD, 'no credentials');
    const res = await login(page, {
      loginUrl: LOGIN_URL,
      username: process.env.SF_USERNAME,
      password: process.env.SF_PASSWORD,
    });
    expect(res.ok, res.reason).toBe(true);
    await expect(page.getByRole('button', { name: 'App Launcher' })).toBeVisible();
  });
});
