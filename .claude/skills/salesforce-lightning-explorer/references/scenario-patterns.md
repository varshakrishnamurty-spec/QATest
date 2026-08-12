# Scenario pattern catalog

Walk this catalog against the target app/object. For each Salesforce feature that
is present, the **positive** case is the intended behavior; the **negative** cases
are the edges/errors that same feature implies. Using this catalog (instead of
inventing cases) is what makes two exploration runs comparable.

Legend: 🟢 positive · 🔴 negative

---

## 1. Authentication & session

| # | Type | Scenario | Expected |
|---|------|----------|----------|
| A1 | 🟢 | Valid username + password | Lands on app home |
| A2 | 🔴 | Wrong password | "Please check your username and password" error, no session |
| A3 | 🔴 | Unknown username | Same generic error (no user enumeration) |
| A4 | 🔴 | Locked-out user (too many attempts) | Lockout message; login blocked |
| A5 | 🔴 | Expired password | Forced password-change screen |
| A6 | 🔴 | SSO-only user via local login form | Redirected to IdP / local login refused |
| A7 | 🔴 | MFA challenge | Prompted for second factor; wrong code rejected |
| A8 | 🔴 | Session timeout / idle | Re-auth required; deep link resumes after login |
| A9 | 🔴 | Login to wrong sandbox suffix | Auth fails (username must carry sandbox suffix) |

## 2. App & navigation

| # | Type | Scenario | Expected |
|---|------|----------|----------|
| N1 | 🟢 | Open target app from App Launcher | App opens, default tab selected |
| N2 | 🔴 | App Launcher for a user without app access | App not listed / access denied |
| N3 | 🟢 | Switch between nav tabs | Correct list view / home loads |
| N4 | 🔴 | Direct URL to a tab the profile can't see | "Insufficient privileges" |
| N5 | 🟢 | Global search finds an object record | Record appears in results |

## 3. List views

| # | Type | Scenario | Expected |
|---|------|----------|----------|
| L1 | 🟢 | Default list view loads with expected columns | Rows + columns render |
| L2 | 🟢 | Switch list view / apply filter | Rows update to match filter |
| L3 | 🟢 | Sort by a column | Order changes accordingly |
| L4 | 🔴 | Filter yields zero rows | Empty-state message, no error |
| L5 | 🔴 | List view scoped to another user's records | Only permitted rows shown |
| L6 | 🟢 | Inline edit from list (if enabled) | Save persists; page-level save banner |

## 4. Record create (New)

| # | Type | Scenario | Expected |
|---|------|----------|----------|
| C1 | 🟢 | Create with all required fields valid | Record saved; toast + record page |
| C2 | 🔴 | Submit with a required field blank | Field-level "Complete this field" error, no save |
| C3 | 🔴 | Violate a validation rule | Rule's error message shown, no save |
| C4 | 🔴 | Wrong data type (text in number/date) | Inline format error |
| C5 | 🔴 | Value exceeds field length | Truncation blocked / error |
| C6 | 🔴 | Duplicate matches a duplicate rule | Duplicate warning or block |
| C7 | 🔴 | Dependent picklist: child without parent value | Child disabled/empty until parent set |
| C8 | 🟢 | Picklist dependency satisfied | Child options filter to parent |
| C9 | 🔴 | Required-on-layout vs required-on-field mismatch | Enforced per stricter of the two |
| C10 | 🔴 | Cancel mid-create | No record persisted |

## 5. Record read (detail page)

| # | Type | Scenario | Expected |
|---|------|----------|----------|
| R1 | 🟢 | Open record; highlights panel + fields render | Correct values |
| R2 | 🟢 | Related lists load | Child records shown, counts correct |
| R3 | 🔴 | Field hidden by field-level security | Field absent for restricted profile |
| R4 | 🔴 | Open a record ID the user can't access | "Insufficient privileges" / not found |
| R5 | 🔴 | Open a deleted record's URL | Record-not-available message |

## 6. Record update (Edit / inline)

| # | Type | Scenario | Expected |
|---|------|----------|----------|
| U1 | 🟢 | Edit an editable field and save | New value persists; audit updated |
| U2 | 🔴 | Edit a read-only / formula field | Field not editable |
| U3 | 🔴 | Edit violates a validation rule | Error, no save |
| U4 | 🔴 | Concurrent edit (record changed since load) | Conflict / refresh prompt |
| U5 | 🟢 | Inline edit multiple fields, save once | All persist atomically |
| U6 | 🔴 | Edit field blocked by field-level security | Field read-only or hidden |

## 7. Record delete

| # | Type | Scenario | Expected |
|---|------|----------|----------|
| D1 | 🟢 | Delete a record the user owns | Removed; recycle bin holds it |
| D2 | 🔴 | Delete without delete permission | Action hidden / access denied |
| D3 | 🔴 | Delete a parent with restrict child relationship | Blocked with dependency message |
| D4 | 🟢 | Undelete from recycle bin | Record restored with children |
| D5 | 🔴 | Cascade delete of children (master-detail) | Children removed with parent |

## 8. Quick actions, buttons & Screen Flows

| # | Type | Scenario | Expected |
|---|------|----------|----------|
| F1 | 🟢 | Launch a Screen Flow from the record | First screen renders |
| F2 | 🟢 | Complete the flow happy path | Finish screen / record updated |
| F3 | 🔴 | Skip a required flow input | Validation blocks Next |
| F4 | 🔴 | Back-navigate mid-flow | State preserved or safely reset |
| F5 | 🔴 | Flow fault path (callout/DML fails) | Fault screen / graceful error, no partial commit |
| F6 | 🔴 | Quick action for profile lacking the action | Action not visible |

## 9. Permissions & sharing (cross-cutting)

| # | Type | Scenario | Expected |
|---|------|----------|----------|
| P1 | 🟢 | Full-access profile sees all CRUD | All actions available |
| P2 | 🔴 | Read-only profile | Edit/Delete/New hidden |
| P3 | 🔴 | Record outside sharing scope | Not visible in lists or by URL |
| P4 | 🔴 | Field-level security removes a field | Absent in create/edit/detail |

---

## How to instantiate a row

Copy a catalog row into the scenario matrix and make it concrete for the target:

```
| SCN-042 | negative | Account create | A Business Account record type; "Annual Revenue" has a validation rule > 0 | Open New Account, set Annual Revenue = -5, Save | Validation error "Annual Revenue must be positive"; no record created | yes |
```

Fields: `id | type | area | precondition | steps | expected | automatable`.
Keep `id` stable across runs so the matrix diffs cleanly.
