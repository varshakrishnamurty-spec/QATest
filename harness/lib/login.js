'use strict';

/**
 * Authenticate to Salesforce. The login page is classic HTML (stable IDs),
 * so we use them directly here; everything after login uses role-based locators.
 *
 * @param {import('playwright').Page} page
 * @param {object} opts
 * @param {string} opts.loginUrl
 * @param {string} opts.username
 * @param {string} opts.password
 * @returns {Promise<{ok: boolean, reason?: string}>}
 */
async function login(page, { loginUrl, username, password }) {
  if (!username || !password) {
    return { ok: false, reason: 'Missing SF_USERNAME / SF_PASSWORD' };
  }

  await page.goto(loginUrl, { waitUntil: 'domcontentloaded' });

  // Classic login form.
  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.click('#Login');

  // Success = we leave the login host and Lightning shell paints.
  // Failure = the #error box appears on the login page.
  const errorBox = page.locator('#error');
  const appShell = page.getByRole('button', { name: 'App Launcher' });

  const outcome = await Promise.race([
    appShell
      .waitFor({ state: 'visible', timeout: 45000 })
      .then(() => 'ok')
      .catch(() => null),
    errorBox
      .waitFor({ state: 'visible', timeout: 45000 })
      .then(() => 'error')
      .catch(() => null),
  ]);

  if (outcome === 'ok') return { ok: true };

  if (outcome === 'error') {
    const msg = (await errorBox.textContent().catch(() => '')) || 'Login error';
    return { ok: false, reason: msg.trim() };
  }

  // Neither appeared: could be MFA, password-change, or SSO redirect.
  return {
    ok: false,
    reason:
      'Neither app shell nor error appeared within timeout — likely MFA, ' +
      'forced password change, or SSO redirect. Handle interactively.',
  };
}

module.exports = { login };
