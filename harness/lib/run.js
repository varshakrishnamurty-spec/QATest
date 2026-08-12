'use strict';

/**
 * Entry point: `npm run explore`.
 * Loads config + env, logs in, crawls, and writes docs/<app>-crawl.json.
 * The human artifacts (site map + scenario matrix) are authored from this JSON
 * plus the scenario-pattern catalog — see the skill's Phase 4.
 */

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
require('dotenv').config();

const { login } = require('./login');
const { explore } = require('./explore');

function loadConfig() {
  const custom = path.join(__dirname, '..', 'config', 'target.json');
  const example = path.join(__dirname, '..', 'config', 'target.example.json');
  const file = fs.existsSync(custom) ? custom : example;
  if (file === example) {
    console.warn('⚠  config/target.json not found — using target.example.json (Account demo).');
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function slug(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function main() {
  const config = loadConfig();
  const loginUrl = process.env.SF_LOGIN_URL || config.app.loginUrl;
  const headed = process.env.HEADED === '1';

  const outDir = path.join(__dirname, '..', '..', 'docs');
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({
    headless: !headed,
    // In the managed remote env, Playwright is pointed at the pre-installed
    // browser via PLAYWRIGHT_BROWSERS_PATH; no executablePath needed there.
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const report = { config: config.app, login: null, crawl: null };

  try {
    console.log(`→ Logging in at ${loginUrl} ...`);
    const auth = await login(page, {
      loginUrl,
      username: process.env.SF_USERNAME,
      password: process.env.SF_PASSWORD,
    });
    report.login = auth;

    if (!auth.ok) {
      console.error(`✗ Login failed: ${auth.reason}`);
    } else {
      console.log('✓ Logged in. Crawling ...');
      report.crawl = await explore(page, config);
      console.log('✓ Crawl complete.');
    }
  } catch (e) {
    report.error = e.message;
    console.error('✗ Run error:', e.message);
  } finally {
    const outFile = path.join(outDir, `${slug(config.app.name)}-crawl.json`);
    fs.writeFileSync(outFile, JSON.stringify(report, null, 2));
    console.log(`→ Wrote ${outFile}`);
    await browser.close();
  }

  if (!report.login || !report.login.ok) process.exitCode = 1;
}

main();
