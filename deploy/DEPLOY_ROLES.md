# Deploying the four SANBS RIDE role apps separately

One production build produces **four standalone, role-pinned apps**. Each one is
a complete static site that can be built, versioned, released and hosted on its
own — no team-switching nav inside them; every team is opened in its own window
or on its own URL.

| Role | Pin (`window.SANBS_TEAM_APP`) | Package folder | Zip | Workflow | Repository |
| --- | --- | --- | --- | --- | --- |
| Donor | `donor` | `team-apps/donor` | `sanbs-ride-donor-app.zip` | `.github/workflows/deploy-donor.yml` | `sanbs-ride-donor-app` |
| Driver | `driver` | `team-apps/driver` | `sanbs-ride-driver-app.zip` | `.github/workflows/deploy-driver.yml` | `sanbs-ride-driver-app` |
| Centre staff | `staff` | `team-apps/staff` | `sanbs-ride-staff-app.zip` | `.github/workflows/deploy-staff.yml` | `sanbs-ride-staff-app` |
| Transport ops | `operations` | `team-apps/ops` | `sanbs-ride-ops-app.zip` | `.github/workflows/deploy-ops.yml` | `sanbs-ride-ops-app` |

Role metadata lives in one place — the `ROLES` table at the top of
`SANBS•RIDES/scripts/package-team-app.mjs`. `SANBS•RIDES/test/teamApps.test.js`
fails CI if a pin drifts away from `ROLE_ORDER` in `src/App.jsx`, if a role loses
its workflow, or if a package stops being path-relative.

## Run all four locally first

```bash
npm install     # repository root — also installs the app dependencies
npm run dev     # prototype + four role-pinned team folders + sync relay
```

Then open each team in its own window:

| Team | Local URL | Pin |
| --- | --- | --- |
| Donor | `http://localhost:5173/team/donor/` | `donor` |
| Driver | `http://localhost:5173/team/driver/` | `driver` |
| Centre staff | `http://localhost:5173/team/staff/` | `staff` |
| Transport ops | `http://localhost:5173/team/ops/` | `operations` |

`http://localhost:5173/team/` is a launcher page for all four, and
`http://localhost:5173/` stays the full prototype with its workspace switcher.

The team folders are generated from the real `index.html` and the same
`app-config.js` the deployed packages use, so local behaviour matches
production; they are served from source with hot reload, and all four windows
share one origin so they sync live (the relay on `:8787` runs alongside for
cross-origin testing — pass `?sync=http://localhost:8787` to use it explicitly).

Useful variants: `npm run dev:donor` (one team only), `npm run dev:packages`
(builds and serves the actual deploy folders on `:5181`–`:5184` — a rehearsal of
what each host will serve), and `npm run relay` (relay on its own).

`SANBS•RIDES/team/` is generated and git-ignored, never part of a production
build. CI regenerates it and renders every role's workspace server-side
(`npm run check:ssr`), so a folder that pins the wrong team — or a team that
renders another team's workspace — fails the build.

## Build a role package locally

```bash
cd SANBS•RIDES
npm ci && npm run build
npm run package:donor      # or package:driver / package:staff / package:ops
npm run package:all        # all four, each verified
```

Output lands in `../team-apps/<role>/` plus a matching zip. Archives are written
by the packager itself with a fixed timestamp, so the same source tree always
produces byte-identical zips (`--verify` also proves every relative reference
resolves, the role is pinned, and no root-absolute path survived).

## Route A — one repository, four host projects (fastest)

Create one project per role from this repository. The root `package.json` gives
every host a one-line build command per role, and every package is path-relative,
so sub-directory hosting works too.

| Role | Build command (repository root) | Output / publish directory |
| --- | --- | --- |
| Donor | `npm run deploy:donor` | `team-apps/donor` |
| Driver | `npm run deploy:driver` | `team-apps/driver` |
| Centre staff | `npm run deploy:staff` | `team-apps/staff` |
| Transport ops | `npm run deploy:ops` | `team-apps/ops` |

Each `deploy:<role>` script installs and builds the prototype once, then packages
and verifies that single role — nothing else is published.

**Vercel** (one project per role): Settings → General → Root Directory `./`,
Framework Preset `Other`, Build Command from the table above, Output Directory
from the table above. Leave the Install Command empty — `deploy:<role>` runs
`npm ci` inside `SANBS•RIDES` itself.

**Netlify / Cloudflare Pages**: same two fields (build command + publish
directory) in the site's build settings.

> If a Vercel project reports *Deployment has failed* or *Deployment was
> blocked*, its Root Directory is pointing at a folder with no build entry point.
> The app lives in `SANBS•RIDES/`, not at the repository root, so either use the
> root `deploy:<role>` commands above (Root Directory `./`) or set Root Directory
> to `SANBS•RIDES` with Build Command `npm run build` — which deploys the whole
> prototype as one app instead of a single role.

## Route B — GitHub Actions in this repository

Each role has its own workflow, so they can be run independently:

- **Actions tab → `Deploy · Donor app` → Run workflow** packages only that role
  and uploads the `sanbs-ride-donor-app` artifact (deployable folder **and** zip).
- A push to `main` refreshes all four artifacts.
- Publishing a GitHub Release attaches all four zips to it, one per role.
- The `publish_pages` input deploys that single role to this repository's GitHub
  Pages site (Pages serves one site per repository — use Route A or C for four
  permanent URLs at once).

`SANBS RIDE CI` also packages and verifies all four roles on every push and pull
request, and uploads them as the `sanbs-ride-team-apps` artifact.

## Route C — four dedicated repositories

When each role needs its own repository (own issues, own Pages URL, own review
flow), run the publisher **from your own GitHub login** — creating repositories
needs an account with repo-creation rights:

```bash
OWNER=PAPI-12 VISIBILITY=private bash deploy/publish-repos.sh
```

For each role it packages the app, adds a static GitHub Pages workflow, creates
`sanbs-ride-<role>-app`, and pushes `main`. Each repository then deploys to
`https://<owner>.github.io/sanbs-ride-<role>-app/` with no build step, and takes
its own pull requests from then on. Re-run the script after any prototype change
to push an updated build; existing repositories are updated, never recreated.

## Keeping all four deployments in sync

The apps are separate, the data is not. Run **one** shared relay:

```bash
node deploy/sync-server.mjs        # 0.0.0.0:8787, override with PORT
```

Then point each deployed app at it — either open it with
`?sync=https://relay-host`, or set `window.SANBS_SYNC_DEFAULT` in that
role's `app-config.js` before uploading:

```js
window.SANBS_TEAM_APP = 'donor';
window.SANBS_SYNC_DEFAULT = 'https://relay-host';
```

Use the relay's **base URL** in both cases — the app appends `/state` itself.
Clients poll every 1500 ms and push debounced at 450 ms, so bookings, drivers,
notifications and accounts mirror across every window and every deployment
within ~1.5 s. Windows served from the same origin sync without the relay via
shared storage events. The relay validates that any incoming state carries
`bookings` and `drivers` arrays and rejects anything else with HTTP 422.
