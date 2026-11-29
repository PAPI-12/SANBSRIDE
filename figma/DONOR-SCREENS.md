# SANBS RIDE · Donor App Figma Open Files (D01–D19)

Generated directly from `SANBS•RIDES` source files (`tokens.js`, `AuthFlow.jsx`, `DonorApp.jsx`, `WorkflowModals.jsx`, `mobile.css`, `design.css`, and `lucide-react`) via `npm run build:figma:donor`.

**Zero invented screens or designs** — every screen, card, badge, map, cool fact, checklist row, dropdown state, and modal matches the shipped Donor app 1:1.

---

## Option A · Open Directly in Figma Web / Desktop (Drag-and-Drop SVGs)

Open `figma/donor-svg/`:
- **Linked prototype flow map**: drag `figma/donor-svg/00-prototype-flows.svg` into Figma to see all 19 screens arranged into 5 user-journey swimlanes with color-coded flow wires, trigger anchors, and 4 flow starting-point badges.
- **All screens on one artboard**: drag `figma/donor-svg/00-all-donor-screens.svg` into any Figma canvas.
- **Individual screens**: drag any `figma/donor-svg/D01-splash.svg` … `D19-*.svg` file directly into Figma. All layers, groups, Lucide icons, stealth maps, and `fill-rule="evenodd"` brand marks remain organized in named groups.

## Option B · One-Click Linked Interactive Figma Prototype (Figma Desktop Plugin)

1. Open Figma Desktop → **Plugins → Development → Import plugin from manifest…**
2. Select `figma/donor-plugin/manifest.json`.
3. Run **SANBS RIDE · Donor App Screens**.
4. Generates:
   - `01 · Prototype Flows (Linked)` — **all 19 screens arranged in 5 swimlanes with 85 wired interactive noodles and 4 Flow Starting Points ready for ▶ Present**
   - `00 · All Donor Screens (Overview)` — 4-column overview page (also wired)
   - Individual device-framed pages `D01` through `D19`
   - Local paint styles under `SANBS RIDE / ...`

See [`figma/DONOR-PROTOTYPE-FLOWS.md`](./DONOR-PROTOTYPE-FLOWS.md) for the complete screen-to-screen wiring table.

---

## Complete Screen Inventory (19 Screens)

| ID | Flow Section | Screen | Open SVG File | Dimensions |
| --- | --- | --- | --- | --- |
| **D01** | Auth & Onboarding | Splash (Animated Opening) | `figma/donor-svg/D01-splash.svg` | 390×844 |
| **D02** | Auth & Onboarding | Sign In (Donor role) | `figma/donor-svg/D02-sign-in.svg` | 390×844 |
| **D03** | Auth & Onboarding | Sign Up (Create Account) | `figma/donor-svg/D03-sign-up.svg` | 390×844 |
| **D04** | Donor Home | Home · Ready to Book (Cool Facts & Checklist) | `figma/donor-svg/D04-home-welcome.svg` | 390×1516 |
| **D05** | Donor Home | Home · Live Ride Telemetry & Cool Facts | `figma/donor-svg/D05-home-live-ride.svg` | 390×1114 |
| **D06** | Booking & Confirmation | Book · Step 1: Where to? | `figma/donor-svg/D06-book-where-to.svg` | 390×896 |
| **D07** | Booking & Confirmation | Book · Step 1: Centre Picker Open (28 Locations) | `figma/donor-svg/D07-book-centre-picker.svg` | 390×844 |
| **D08** | Booking & Confirmation | Book · Step 2: Confirm Ride | `figma/donor-svg/D08-book-confirm.svg` | 390×844 |
| **D09** | Booking & Confirmation | Confirmation · Request Sent | `figma/donor-svg/D09-confirmation.svg` | 390×844 |
| **D10** | My Journey | My Journey · Empty State | `figma/donor-svg/D10-journey-empty.svg` | 390×844 |
| **D11** | My Journey | My Journey · Live Map (Collapsed Drawer) | `figma/donor-svg/D11-journey-live-map.svg` | 390×844 |
| **D12** | My Journey | My Journey · Expanded Trip Sheet | `figma/donor-svg/D12-journey-expanded.svg` | 390×1210 |
| **D13** | My Journey | My Journey · Trip Complete ("You arrived!") | `figma/donor-svg/D13-journey-completed.svg` | 390×844 |
| **D14** | Trips & Profile | My Trips (Receipts & 4 Filters) | `figma/donor-svg/D14-trips.svg` | 390×844 |
| **D15** | Trips & Profile | Profile & Settings | `figma/donor-svg/D15-profile.svg` | 390×920 |
| **D16** | Support & Modals | Help & Transport Support | `figma/donor-svg/D16-help-support.svg` | 390×844 |
| **D17** | Support & Modals | Modal · Edit Contact Details | `figma/donor-svg/D17-modal-edit-profile.svg` | 390×844 |
| **D18** | Support & Modals | Modal · Change Pickup Location | `figma/donor-svg/D18-modal-change-pickup.svg` | 390×844 |
| **D19** | Support & Modals | Modal · Report a Journey Issue | `figma/donor-svg/D19-modal-report-issue.svg` | 390×844 |

Regenerate everything at any time from `SANBS•RIDES/`:
```bash
npm run build:figma:donor
```
