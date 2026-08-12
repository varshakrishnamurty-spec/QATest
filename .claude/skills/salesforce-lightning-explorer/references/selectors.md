# Selector reference for Salesforce Lightning

Lightning Experience renders Aura + LWC components with heavy, dynamic DOM and
shadow roots. CSS/XPath selectors tied to generated class names or IDs break
between releases. **Prefer role/name/text locators; treat CSS as a last resort.**

Playwright pierces open shadow DOM automatically for `getByRole` / `getByText`,
which is why role-based locators are the reliable default here.

## Login page (classic, non-shadow)

The login form is a plain HTML page — stable IDs are safe here:

| Element | Selector |
|---------|----------|
| Username | `#username` |
| Password | `#password` |
| Log In button | `#Login` |
| Error box | `#error` |
| "Forgot Your Password?" | `text=Forgot Your Password?` |

Sandbox note: username must carry the sandbox suffix (e.g. `user@company.com.int`)
and the login host is `https://<domain>.sandbox.my.salesforce.com` or the
`--<sandbox>.sandbox.lightning.force.com` frontdoor.

## Inside Lightning Experience — prefer these

| Target | Recommended locator |
|--------|--------------------|
| App Launcher | `getByRole('button', { name: 'App Launcher' })` |
| App Launcher search | `getByRole('combobox', { name: /Search apps/ })` |
| App / item in launcher | `getByRole('link', { name: '<App Name>' })` |
| Nav tab | `getByRole('link', { name: '<Tab>' }).first()` |
| Global search | `getByRole('combobox', { name: /Search/ })` |
| "New" button | `getByRole('button', { name: 'New' })` |
| "Edit" button | `getByRole('button', { name: 'Edit' })` |
| Save (modal footer) | `getByRole('button', { name: 'Save' })` |
| Cancel | `getByRole('button', { name: 'Cancel' })` |
| A form field by label | `getByRole('textbox', { name: '<Field Label>' })` |
| A combobox/picklist | `getByRole('combobox', { name: '<Field Label>' })` |
| Toast (success) | `getByText(/was created|was saved/i)` |
| Inline required error | `getByText('Complete this field.')` |
| Page-level error | `getByText(/We hit a snag|Review the following errors/i)` |
| List view picker | `getByRole('button', { name: /Select a List View/ })` |
| Row action menu | `getByRole('button', { name: 'Show more actions' })` |

## Waiting

- Do **not** wait on `networkidle` — Lightning polls continuously and rarely goes
  idle. Wait on the element/text you expect instead.
- After Save, assert on the success toast **and** the destination (record
  highlights panel) — the toast can auto-dismiss faster than an assertion runs.
- Modals animate; `getByRole('dialog')` scopes clicks to the open modal and
  avoids matching the background page.

## When you must reach into a specific component

Scope to the region first, then locate by role/text within it:

```js
const modal = page.getByRole('dialog');
await modal.getByRole('textbox', { name: 'Account Name' }).fill('QA-EXPLORE-1');
await modal.getByRole('button', { name: 'Save' }).click();
```

## Iframes (Visualforce / some embedded pages)

Legacy VF pages render in an iframe. Use a frame locator:

```js
const frame = page.frameLocator('iframe[title*="content"]');
await frame.getByRole('button', { name: 'Submit' }).click();
```

## Stable test-data convention

Prefix all records this exploration creates with `QA-EXPLORE-` so cleanup and
"is this mine to delete?" checks are trivial:

```js
const NAME = `QA-EXPLORE-${runId}`; // runId passed in from the harness, not Date.now() in workflows
```
