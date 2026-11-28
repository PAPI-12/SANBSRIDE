# SANBS RIDE

Free, coordinated donor transport for SANBS donation centres across Gauteng —
the animated brand splash, donor booking, driver trips, centre-staff arrivals and
transport-operations dispatch in one product.

## Repository layout

| Path | What it is |
| --- | --- |
| `SANBS•RIDES/` | The product: Vite + React prototype, design tokens, brand artwork, tests, SSR and team checks |
| `SANBS•RIDES/team/` | Generated, never committed — the four local team folders written by `npm run dev` |
| `deploy/` | Local team runner, per-role deployment guide, shared sync relay, four-repository publisher |
| `.github/workflows/ci.yml` | Brand verification, tests, build, SSR check, and packaging of all four roles |
| `.github/workflows/deploy-*.yml` | One independent deploy workflow per role (donor, driver, staff, ops) |
| `team-apps/` | Generated, never committed — run `npm run deploy:all` to recreate the four deploy packages |
| `brand-ci/` | The corporate-identity sheet — regenerate with `npm run build:ci`, view on `:5190` |

## Run it locally

Two commands from the **repository root** — the install also pulls the app's
dependencies, and `dev` starts everything at once:

```bash
npm install
npm run dev
```

```
────────────────────────────────────────────────────────────────────────
  SANBS RIDE · running locally — open each team in its own window
────────────────────────────────────────────────────────────────────────
  Prototype         http://localhost:5173/
  Team launcher     http://localhost:5173/team/
    Donor           http://localhost:5173/team/donor/   (pinned: donor)
    Driver          http://localhost:5173/team/driver/   (pinned: driver)
    Centre staff    http://localhost:5173/team/staff/   (pinned: staff)
    Transport ops   http://localhost:5173/team/ops/   (pinned: operations)
  Sync relay        http://localhost:8787/state
────────────────────────────────────────────────────────────────────────
```

Each team is a real folder with its own `app-config.js` pin, served from the
live source with hot reload. All four windows share one origin, so bookings,
drivers, notifications and accounts mirror between them as you work — and the
relay on `:8787` is running too, so you can test cross-origin sync with
`?sync=http://localhost:8787`.

| Command | What it runs |
| --- | --- |
| `npm run dev` | Prototype + all four team folders + sync relay |
| `npm run dev:donor` · `dev:driver` · `dev:staff` · `dev:ops` | One team only |
| `npm run dev:packages` | Production rehearsal: builds, packages and serves the four **deploy** folders on `:5181`–`:5184` |
| `npm run relay` | Just the sync relay on `:8787` |
| `npm run verify` | Brand verification, 31 tests, and the SSR/team check |
| `npm run build:ci` | Regenerate the corporate-identity sheet from tokens & artwork, then `:5190` |
| `cd SANBS•RIDES && npm run dev` | The prototype on its own |

The generated team folders live in `SANBS•RIDES/team/`: git-ignored, rebuilt on
every `npm run dev`, and never part of a production build. `npm run check:ssr`
(inside `SANBS•RIDES`) regenerates them in CI and renders each role's workspace
server-side to prove every folder pins the right team and nothing else.

## Deploy the four role apps separately

One build produces four standalone, role-pinned apps — donor, driver, centre
staff and transport ops — each with its own workflow, artifact, zip and
repository path. There is no team switcher inside them; every team is its own
deployment, opened in its own window.

```bash
npm run deploy:donor   # → team-apps/donor  (+ sanbs-ride-donor-app.zip)
npm run deploy:driver  # → team-apps/driver
npm run deploy:staff   # → team-apps/staff
npm run deploy:ops     # → team-apps/ops
npm run deploy:all     # all four, each verified
```

Hosting routes (four projects on one repository, GitHub Actions per role, or four
dedicated repositories) and the sync relay that keeps every deployment in step
are documented in **[deploy/DEPLOY_ROLES.md](deploy/DEPLOY_ROLES.md)**.
