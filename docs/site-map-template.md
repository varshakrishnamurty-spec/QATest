# Site map — <APP NAME>

> Fill one of these per app you explore. Author it from `docs/<app>-crawl.json`
> (produced by the harness) plus manual exploration. Keep node IDs stable.

- **Org / instance:** `https://<domain>.sandbox.lightning.force.com`
- **Login host:** `https://<domain>.sandbox.my.salesforce.com`
- **Explored by / date:**
- **Profile / permission set used:**

## App

```
<App Name> (App Launcher label: "<label>")
├── Home
├── <Tab / Object A>
│   ├── List views: All, My <objects>, Recently Viewed
│   ├── Row actions: Edit · Delete · Change Owner
│   └── Record page
│       ├── Highlights panel: <key fields>
│       ├── Details tab: <field groups>
│       ├── Related lists: <children>
│       └── Actions / Flows: <quick actions, buttons, screen flows>
├── <Tab / Object B>
│   └── ...
└── Global search → reaches <objects>
```

## Nodes & locators

| Node | Reach | Locator (role/name preferred) | Notes |
|------|-------|-------------------------------|-------|
| App Launcher → <App> | `getByRole('button',{name:'App Launcher'})` → search "<label>" | | |
| <Object A> tab | nav bar | `getByRole('link',{name:'<Tab>'})` | |
| <Object A> New | list view header | `getByRole('button',{name:'New'})` | |
| <Object A> record | list row link | `getByRole('link',{name:/<record>/})` | |

## Coverage checklist

- [ ] App opens from App Launcher
- [ ] All expected tabs reachable
- [ ] Each object: list views enumerated
- [ ] Each object: New form required fields mapped
- [ ] Each object: record page related lists mapped
- [ ] Actions / Screen Flows inventoried
- [ ] Permission variants noted (which profile sees what)
