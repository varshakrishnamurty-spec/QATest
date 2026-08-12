# QATest — Salesforce Lightning exploration & scenario mapping

A **reusable skill + Playwright harness** for exploring a Salesforce Lightning
app or object and producing a repeatable map of **positive and negative** QA test
scenarios. Point it at any app/object via config and get a comparable scenario
matrix every time.

## Layout

```
.claude/skills/salesforce-lightning-explorer/
  SKILL.md                     # the exploration playbook (invoke as a skill)
  references/
    scenario-patterns.md       # catalog: each SF feature → its positive + negative cases
    selectors.md               # role-based locators for Lightning's dynamic/shadow DOM

harness/                       # config-driven Playwright automation
  config/target.example.json   # copy to target.json, fill in your app/object
  lib/{login,explore,run}.js   # login + breadth crawl → docs/<app>-crawl.json
  tests/login.spec.js          # login scenarios as executable tests (the pattern to copy)
  .env.example                 # SF_USERNAME / SF_PASSWORD live here (git-ignored)

docs/
  site-map-template.md         # fill one per app
  example-account-scenarios.md # a fully worked scenario matrix (the deliverable shape)
```

## How to use it

### 1. As a skill (manual or agent-driven exploration)
Invoke `salesforce-lightning-explorer`. It walks you through: configure target →
map the login surface → breadth-crawl navigation → depth-probe each object against
the pattern catalog → emit a **site map** + **scenario matrix** into `docs/`.
The method works even with no automation — the harness just accelerates it.

### 2. With the harness (automated crawl)
```bash
cd harness
npm install
cp .env.example .env                     # add SF_USERNAME / SF_PASSWORD
cp config/target.example.json config/target.json   # edit for your app/object
npm run explore                          # → docs/<app>-crawl.json
npm test                                 # runs the scenario specs (login example)
```

## Scope note for *this* sandbox

This skill was built to target a **specific custom app/object** in
`samsara--int.sandbox.lightning.force.com`. That app/object wasn't named yet, so
the harness ships **config-driven** with a runnable **Account** example. To point
it at the real target, edit `harness/config/target.json`:
- `app.launcherLabel` — the App Launcher name of your custom app
- `objects[]` — each custom object, its tab, list views, required fields, and
  (most important for negatives) its **validation rules** and **duplicate rules**

> ⚠️ **Live-access caveat:** the Salesforce sandbox host is blocked by the
> managed environment's egress policy and is behind SSO/login, so the crawl
> cannot run from a Claude Code web session. Run the harness from an environment
> that can reach the org (e.g. locally with your login), or drive the skill
> manually. The map, catalog, and specs are all authored to run there.

## Security

- Credentials live only in `harness/.env` (git-ignored). Never commit them.
- `harness/config/target.json` is git-ignored (may contain internal URLs); the
  example is committed. Un-ignore it in `.gitignore` if you want to version it.
- Test data this harness creates is prefixed `QA-EXPLORE-` so it's identifiable
  and safe to clean up.
