# SANBS RIDE · Figma kit

Everything here is generated from `SANBS•RIDES/src/design-system/tokens.js`
(`npm run build:figma`) — the same source the app, the PWA icons and the CI
sheet use. Figma's `.fig` format is proprietary, so this kit gives you the two
supported ways of turning the identity into an editable Figma document.

## Route A — the builder plugin (recommended)

It creates real Figma nodes: pages, frames, even-odd vectors from the logo
paths, paint styles (`SANBS/*`), colour variables (collection “SANBS RIDE”)
and text styles (`SANBS/--fs-*`).

1. Open the **Figma desktop app** (plugins need desktop).
2. Menu → **Plugins → Development → New plugin… → Import plugin from manifest…**
   and pick `figma/plugin/manifest.json`.
3. Create a **new design file**, then **Plugins → Development →
   SANBS RIDE Identity Builder → Run**.
4. It builds five pages: *00 Read me · 01 Logo · 02 Icon · 03 Colour ·
   04 Type · 05 Sea & motion*. Manrope / Inter / JetBrains Mono load from
   Figma's font catalogue, so stay online for the type pages.
5. **File → Save as…** into your team draft — that saved file is your `.fig`;
   fix and edit from there. Re-running the plugin in a fresh file regenerates
   the kit after any token change.

## Route B — drag-in SVG kit

Drag any file from `figma/svg/` into a Figma canvas (or File → Place image →
choose the .svg). Each imports as a frame whose layers keep their names
(`lockup`, `mark`, `blood-drop`, `submark-sanbs`, `bowl`, `icon-tile`,
`icon-micro`, `icon-maskable`, `on-paper/on-carbon/on-red`, `guides`,
`palette`, `sea`) and stays fully editable vector — counters included,
because `fill-rule="evenodd"` survives the import. Route B gives geometry
only: create the paint/text styles yourself, or run Route A once for them.

## Donor App Screens & Linked Prototype Flows (`D01–D19`)

All **19 shipped Donor app screens** (Splash, Sign in, Sign up, Home welcome & live ride, Step 1/2 booking, dropdown search, confirmation, Journey tracker & live map, History & trip detail, Profile, and Modals) are wired end-to-end across **5 journey lanes (85 interactive links, 4 Flow Starting Points)**:

- **Linked flow board SVG**: `figma/donor-svg/00-prototype-flows.svg` — all 19 screens arranged across 5 swimlanes with color-coded connection arrows & starting-flow badges
- **Open drag-and-drop SVGs**: `figma/donor-svg/00-all-donor-screens.svg` (all 19 on one artboard) + individual files `D01-splash.svg` … `D19-modal-report-issue.svg`
- **Editable Figma Desktop Prototype Plugin**: `figma/donor-plugin/manifest.json` (`npm run build:figma:donor`) — creates page `01 · Prototype Flows (Linked)` with every button/card wired via `setReactionsAsync` + `flowStartingPoints`, ready to click **▶ Present** immediately
- **Complete inventory & wiring guide**: [`figma/DONOR-SCREENS.md`](./DONOR-SCREENS.md) · [`figma/DONOR-PROTOTYPE-FLOWS.md`](./DONOR-PROTOTYPE-FLOWS.md)

## Keeping it honest

- The drop stays on the i; the bowl under r+i stays (cradle + smile + base).
- Tile = solid `#D42127`, never a gradient; below 48 px use the drop micro.
- Clear space = one i-stem (28 units ≈ 10% of lockup width).
- After token changes: `npm run build:figma`, then re-run the plugin in a new
  file and diff against your working `.fig`.
