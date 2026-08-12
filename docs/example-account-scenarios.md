# Scenario matrix — Account (worked example)

A concrete, instantiated example of the deliverable, built from the pattern
catalog (`.claude/skills/salesforce-lightning-explorer/references/scenario-patterns.md`)
against the standard **Account** object. Use it as the template for your custom
app/object: replace fields, validation rules, and expected messages with the real
ones you find during exploration.

Columns: `id | type | area | precondition | steps | expected | automatable`

| id | type | area | precondition | steps | expected | automatable |
|----|------|------|--------------|-------|----------|-------------|
| ACC-A1 | positive | Login | Valid sandbox user | Enter username+password, Log In | Lands on app home, App Launcher visible | yes |
| ACC-A2 | negative | Login | — | Enter valid username, wrong password | Generic "check your username and password" error, no session | yes |
| ACC-A3 | negative | Login | — | Enter unknown username + any password | Same generic error (no user enumeration) | yes |
| ACC-N1 | positive | Navigation | Logged in | App Launcher → open "Sales" | Sales app opens on default tab | yes |
| ACC-N2 | positive | Navigation | Sales app open | Click "Accounts" tab | Accounts list view loads | yes |
| ACC-L1 | positive | List view | Accounts tab open | Default list view loads | Rows + expected columns render | yes |
| ACC-L4 | negative | List view | Accounts tab open | Apply a filter matching nothing | Empty-state message, no error | partial |
| ACC-C1 | positive | Create | Create permission | New → set Account Name = "QA-EXPLORE Acct" → Save | Record created; success toast; record page | yes |
| ACC-C2 | negative | Create | Create permission | New → leave Account Name blank → Save | "Complete this field." on Account Name; no record | yes |
| ACC-C3 | negative | Create | Validation rule on Annual Revenue > 0 | New → Account Name set, Annual Revenue = -5 → Save | Validation error "…must be positive"; no record | yes |
| ACC-C4 | negative | Create | — | New → Annual Revenue = "abc" | Inline number-format error | yes |
| ACC-C6 | negative | Create | Duplicate rule active on Name | Create a second Account with an existing name | Duplicate warning / block | partial |
| ACC-C7 | negative | Create | Dependent picklist (Type→Sub-Type) | Open child picklist before setting parent | Child disabled/empty until parent chosen | partial |
| ACC-R1 | positive | Read | An Account exists | Open the record | Highlights + Details render with correct values | yes |
| ACC-R2 | positive | Read | Account has related Contacts | Open record → Related tab | Contacts related list shows children | yes |
| ACC-R4 | negative | Read | A record ID outside sharing | Navigate directly to that record URL | "Insufficient privileges" / not available | partial |
| ACC-U1 | positive | Update | Editable Account | Edit → change Phone → Save | New value persists; Last Modified updated | yes |
| ACC-U2 | negative | Update | Formula/read-only field present | Edit → attempt to change read-only field | Field not editable | yes |
| ACC-U3 | negative | Update | Validation rule active | Edit → set a value that violates the rule → Save | Error shown, no save | yes |
| ACC-D1 | positive | Delete | Owned test Account (QA-EXPLORE-) | Row action → Delete → confirm | Removed; present in Recycle Bin | yes |
| ACC-D2 | negative | Delete | Read-only profile | Open record | Delete action hidden / access denied | yes |
| ACC-D3 | negative | Delete | Account with restrict-delete children | Delete parent | Blocked with dependency message | partial |
| ACC-P2 | negative | Permissions | Read-only profile | Open Accounts | New/Edit/Delete hidden | yes |
| ACC-P4 | negative | Permissions | FLS hides a field for the profile | Open create/detail | Field absent | partial |

## Notes on this example

- **Automatable = yes** rows map directly to Playwright specs (see
  `harness/tests/login.spec.js` for the login rows already implemented).
- **partial** rows usually need org setup (a second profile, a duplicate rule, a
  restrict relationship) before they can be automated — call those out to the
  admin who owns the sandbox.
- Every `negative` row exists because a specific Salesforce feature (validation
  rule, FLS, sharing, duplicate rule, dependent picklist) implies it. When you
  swap in your custom object, re-walk the catalog so you don't miss the negatives
  its features imply.
