'use strict';

/**
 * Breadth-first navigation crawl (Phases 2–3 of the skill, read-only).
 * Never mutates data unless config.explore.createTestData is true — and even
 * then only records prefixed with the configured testDataPrefix.
 *
 * Emits a structured crawl result the caller folds into the human artifacts.
 */

/**
 * @param {import('playwright').Page} page
 * @param {object} config  parsed target.json
 * @returns {Promise<object>} crawl result
 */
async function explore(page, config) {
  const result = {
    app: config.app.name,
    startedFrom: page.url(),
    appLauncher: { opened: false, appFound: false },
    tabs: [],
    objects: [],
    notes: [],
  };

  // --- App Launcher: confirm the target app is present and openable ---
  try {
    await page.getByRole('button', { name: 'App Launcher' }).click();
    result.appLauncher.opened = true;

    const search = page.getByRole('combobox', { name: /Search apps/i });
    await search.fill(config.app.launcherLabel);
    const appLink = page.getByRole('option', { name: config.app.launcherLabel }).first();
    if (await appLink.isVisible().catch(() => false)) {
      result.appLauncher.appFound = true;
      await appLink.click();
      await page.waitForLoadState('domcontentloaded');
    } else {
      result.notes.push(`App "${config.app.launcherLabel}" not found in launcher.`);
      await page.keyboard.press('Escape');
    }
  } catch (e) {
    result.notes.push(`App Launcher step failed: ${e.message}`);
  }

  // --- Nav tabs: confirm each expected tab is reachable ---
  for (const tabName of config.navigation?.expectedTabs || []) {
    const tab = page.getByRole('link', { name: tabName, exact: true }).first();
    const present = await tab.isVisible().catch(() => false);
    result.tabs.push({ name: tabName, present });
  }

  // --- Per-object: open the tab, enumerate list views, read the New form ---
  for (const obj of config.objects || []) {
    const objResult = { apiName: obj.apiName, label: obj.label, tabOpened: false, listViews: [], newForm: null, notes: [] };

    try {
      const tab = page.getByRole('link', { name: obj.tab, exact: true }).first();
      await tab.click();
      await page.waitForLoadState('domcontentloaded');
      objResult.tabOpened = true;

      // List views present?
      for (const lv of obj.listViews || []) {
        // Open the list-view picker and look for the named view.
        const picker = page.getByRole('button', { name: /Select a List View/i });
        if (await picker.isVisible().catch(() => false)) {
          await picker.click();
          const option = page.getByRole('option', { name: lv }).first();
          const found = await option.isVisible().catch(() => false);
          objResult.listViews.push({ name: lv, found });
          await page.keyboard.press('Escape');
        } else {
          objResult.listViews.push({ name: lv, found: false, note: 'picker not visible' });
        }
      }

      // Read the New form (do NOT save unless createTestData) to map required fields.
      const newBtn = page.getByRole('button', { name: 'New', exact: true }).first();
      if (await newBtn.isVisible().catch(() => false)) {
        await newBtn.click();
        const modal = page.getByRole('dialog');
        const fields = [];
        for (const f of obj.create?.requiredFields || []) {
          const field = modal.getByRole('textbox', { name: f.label }).first();
          fields.push({ label: f.label, present: await field.isVisible().catch(() => false) });
        }
        objResult.newForm = { fieldsProbed: fields };
        // Close without saving.
        await modal.getByRole('button', { name: 'Cancel' }).click().catch(() => {});
      } else {
        objResult.notes.push('No "New" button visible (permission or layout).');
      }
    } catch (e) {
      objResult.notes.push(`Object crawl failed: ${e.message}`);
    }

    result.objects.push(objResult);
  }

  return result;
}

module.exports = { explore };
