---
name: salesforce-lightning-explorer
description: >-
  Explore a Salesforce Lightning app or object and produce a repeatable map of
  positive and negative QA test scenarios. Use when asked to explore, map, or
  build test coverage for a Salesforce Lightning org, custom app, custom object,
  or Screen Flow — including generating a site map, enumerating happy-path and
  edge/negative cases, or driving the exploration with Playwright. Triggers on:
  "explore this Salesforce app", "map the sandbox", "positive and negative
  scenarios", "test scenarios for <object>", "Lightning app exploration".
---

# Salesforce Lightning Explorer

A repeatable method for exploring a Salesforce Lightning app/object and turning
what you find into a structured set of **positive** (happy-path) and **negative**
(edge / error / permission) test scenarios.

The target app/object is **not hardcoded** — it is supplied through
`harness/config/target.json` (see `harness/config/target.example.json`). Fill that
in once per app you want to explore, then the same method and the same harness
produce a comparable scenario map every time.

## When to use

- "Explore <this Salesforce app / sandbox> and map it out."
- "Give me positive and negative test scenarios for the `<Object>` flow."
- "Build reusable QA coverage for our custom Lightning app."
- Any request to produce a **site map** + **scenario matrix** for a Salesforce
  Lightning surface.

## What you produce

Every run yields two artifacts, written to `docs/`:

1. **Site map** (`docs/<app>-map.md`) — the navigable surface: app → tabs →
   objects → list views → record pages → actions/flows, with the concrete
   selectors/URLs found.
2. **Scenario matrix** (`docs/<app>-scenarios.md`) — a table of test scenarios,
   each tagged `positive` or `negative`, with preconditions, steps, and expected
   result. This is the reusable deliverable.

## The method (run these phases in order)

### Phase 0 — Configure the target

Read `harness/config/target.json`. It declares: the login domain, the App
Launcher name of the target app, the tabs/objects to cover, and — per object —
the required fields, validation rules, and record actions to probe. If it's still
the example, ask the user for: **app name**, **primary object(s)**, and **one or
two known validation rules** (these seed the strongest negative cases).

### Phase 1 — Authenticate (map the login surface first)

The login page is the one surface reachable without credentials, and it's a rich
source of negative cases on its own. Map it before going in:

- **Positive:** valid username + password → lands on the app home.
- **Negative:** wrong password; locked-out user; expired password; SSO-only user
  using local password; MFA challenge; session timeout / re-auth.

Credentials come from environment variables (`SF_USERNAME`, `SF_PASSWORD`),
**never** from the repo. See `harness/.env.example`.

### Phase 2 — Map navigation (breadth first)

From the app home, enumerate the navigable surface without mutating data:

- App Launcher → confirm the target app is present and openable.
- Nav bar tabs; for each object tab: its **list views**, default columns, and
  row-level actions.
- Global search reachability of the object.

Record each node with a stable locator (role/name preferred over CSS — Lightning
DOM is dynamic and shadow-rooted). See `references/selectors.md`.

### Phase 3 — Probe each object (depth, read-only then write)

For each object in the config, walk the record lifecycle and derive scenarios:

- **Create** (New): required-field enforcement, field types, picklist
  dependencies, validation rules, duplicate rules.
- **Read** (record page): field visibility, related lists, highlights panel.
- **Update** (Edit / inline edit): field-level security, recalculation.
- **Delete**: permission, cascade / restrict, recycle bin.
- **Actions & Flows**: quick actions, buttons, Screen Flows launched from the
  record.

`references/scenario-patterns.md` is the catalog: for each Salesforce feature it
lists the positive case and the negative cases it implies. **Walk that catalog
against the target** rather than inventing cases ad hoc — that's what makes two
runs comparable.

### Phase 4 — Emit the artifacts

Write the site map and the scenario matrix to `docs/`. Every scenario row must
carry: `id`, `type` (positive|negative), `area`, `precondition`, `steps`,
`expected`, and `automatable` (yes/no/partial). Keep IDs stable across runs so
the matrix diffs cleanly when the app changes.

## Driving it with the harness

The Playwright harness in `harness/` automates Phases 1–2 (login + navigation
crawl) and stubs Phase 3 per object. It is config-driven and emits a machine
JSON (`docs/<app>-crawl.json`) you fold into the human artifacts.

```bash
cd harness
npm install
cp .env.example .env        # fill SF_USERNAME / SF_PASSWORD (never commit .env)
# edit config/target.json for your app/object
npm run explore             # crawls + writes docs/<app>-crawl.json
```

If the network can't reach the org (egress policy) or you have no credentials,
the method still runs **manually** — the harness is an accelerator, not a
prerequisite. Do Phases 0–4 by hand and fill the same artifacts.

## Guardrails

- **Read before you write.** Do the full breadth crawl before creating/editing
  any record. Never run destructive steps against a shared sandbox without
  confirming the record was created by this run (tag test data, e.g. name prefix
  `QA-EXPLORE-`).
- **Never commit credentials or session cookies.** `.env` and Playwright
  `storageState` are git-ignored.
- **Selectors: prefer role/name/text over CSS/XPath.** Lightning re-renders and
  uses shadow DOM; brittle CSS breaks between releases. See `references/selectors.md`.
- **Comparability over cleverness.** The value is that every app gets mapped the
  same way. Use the pattern catalog; don't freelance the taxonomy.
