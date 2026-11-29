# SANBS RIDE · Donor App Prototype Flows & Screen Links (D01–D19)

This companion guide documents every wired interactive flow across all **19 Donor screens** (`D01`–`D19`).

## How to Run the Linked Prototype in Figma

1. **Fastest (Figma Desktop — fully wired clickable prototype):**
   - Import `figma/donor-plugin/manifest.json` via **Plugins → Development → Import plugin from manifest…** and run it.
   - It opens directly onto page **`01 · Prototype Flows (Linked)`** with **85 wired prototype interactions** and **4 Flow Starting Points**.
   - Click **Present (▶)** in the top-right corner of Figma to click through the full Donor journey immediately.
2. **Figma Web / Drag-and-Drop SVGs:**
   - Drag `figma/donor-svg/00-prototype-flows.svg` onto your Figma canvas.
   - All 19 screens are pre-arranged across 5 horizontal user-journey lanes with color-coded connection arrows (`Prototype Connections` layer group) showing the exact trigger hotspot and destination screen.

---

## Flow Starting Points (4)

| Flow Name | Starts On |
| --- | --- |
| **1 · Full Donor E2E Journey** | `D01` · Splash (Animated Opening) |
| **2 · Booking Funnel** | `D04` · Home · Ready to Book (Cool Facts & Checklist) |
| **3 · Live Ride & Tracking** | `D05` · Home · Live Ride Telemetry & Cool Facts |
| **4 · Trips, Profile & Support** | `D14` · My Trips (Receipts & 4 Filters) |

## 5 Swimlane Architecture

- **Flow 1 · Onboarding & Auth:** `D01` (Splash (Animated Opening)) → `D02` (Sign In (Donor role)) → `D03` (Sign Up (Create Account))
- **Flow 2 · Home & Booking Funnel:** `D04` (Home · Ready to Book (Cool Facts & Checklist)) → `D06` (Book · Step 1: Where to?) → `D07` (Book · Step 1: Centre Picker Open (28 Locations)) → `D08` (Book · Step 2: Confirm Ride) → `D09` (Confirmation · Request Sent) → `D05` (Home · Live Ride Telemetry & Cool Facts)
- **Flow 3 · Live Journey & Arrival:** `D11` (My Journey · Live Map (Collapsed Drawer)) → `D12` (My Journey · Expanded Trip Sheet) → `D13` (My Journey · Trip Complete ("You arrived!")) → `D10` (My Journey · Empty State)
- **Flow 4 · Trips, Profile & Support:** `D14` (My Trips (Receipts & 4 Filters)) → `D15` (Profile & Settings) → `D16` (Help & Transport Support)
- **Flow 5 · Modals & Quick Edits:** `D17` (Modal · Edit Contact Details) → `D18` (Modal · Change Pickup Location) → `D19` (Modal · Report a Journey Issue)

---

## Complete Screen-to-Screen Wiring Matrix (85 Links)

| Source | Trigger Layer | Trigger | Destination | Animation |
| --- | --- | --- | --- | --- |
| `D01` | `@SCREEN` (2.3s auto-fade) | After Delay (2.3s) | `D02` · Sign In (Donor role) | `dissolve` |
| `D01` | `auth-splash-hint` (Tap to continue) | On Click | `D02` · Sign In (Donor role) | `dissolve` |
| `D02` | `switch-signup-hit` (Sign up tab) | On Click | `D03` · Sign Up (Create Account) | `smart` |
| `D02` | `signin-submit-cta` (Sign in) | On Click | `D04` · Home · Ready to Book (Cool Facts & Checklist) | `slide_left` |
| `D02` | `auth-quick-demo` (Quick demo (Live)) | On Click | `D05` · Home · Live Ride Telemetry & Cool Facts | `slide_left` |
| `D03` | `switch-signin-hit` (Sign in tab) | On Click | `D02` · Sign In (Donor role) | `smart` |
| `D03` | `signin-link-footer` (Use Sign in) | On Click | `D02` · Sign In (Donor role) | `smart` |
| `D03` | `signup-submit-cta` (Create account) | On Click | `D04` · Home · Ready to Book (Cool Facts & Checklist) | `slide_left` |
| `D04` | `donor-profile-initials` (Avatar TM) | On Click | `D15` · Profile & Settings | `slide_left` |
| `D04` | `map-route-pill-cta` (Confirm) | On Click | `D06` · Book · Step 1: Where to? | `slide_up` |
| `D04` | `donor-cta-banner` (Book a ride) | On Click | `D06` · Book · Step 1: Where to? | `slide_up` |
| `D04` | `bento-tile-trips` (Donor trips) | On Click | `D14` · My Trips (Receipts & 4 Filters) | `smart` |
| `D04` | `bento-tile-slot` (Next slot) | On Click | `D06` · Book · Step 1: Where to? | `slide_up` |
| `D04` | `shortcut-row-trips` (My Trips) | On Click | `D14` · My Trips (Receipts & 4 Filters) | `smart` |
| `D04` | `shortcut-row-support` (Support) | On Click | `D16` · Help & Transport Support | `slide_left` |
| `D04` | `dock-btn-journey` (Dock: Journey) | On Click | `D10` · My Journey · Empty State | `smart` |
| `D04` | `dock-btn-trips` (Dock: Trips) | On Click | `D14` · My Trips (Receipts & 4 Filters) | `smart` |
| `D04` | `dock-btn-profile` (Dock: Profile) | On Click | `D15` · Profile & Settings | `smart` |
| `D05` | `donor-profile-initials` (Avatar TM) | On Click | `D15` · Profile & Settings | `slide_left` |
| `D05` | `hero-track-cta` (Track live ride) | On Click | `D11` · My Journey · Live Map (Collapsed Drawer) | `slide_left` |
| `D05` | `bento-tile-trips` (Trips tile) | On Click | `D14` · My Trips (Receipts & 4 Filters) | `smart` |
| `D05` | `bento-tile-support` (Support 24/7) | On Click | `D16` · Help & Transport Support | `slide_left` |
| `D05` | `dock-btn-journey` (Dock: Live Map) | On Click | `D11` · My Journey · Live Map (Collapsed Drawer) | `smart` |
| `D05` | `dock-btn-trips` (Dock: Trips) | On Click | `D14` · My Trips (Receipts & 4 Filters) | `smart` |
| `D05` | `dock-btn-profile` (Dock: Profile) | On Click | `D15` · Profile & Settings | `smart` |
| `D06` | `flow-back-btn` (Back) | On Click | `D04` · Home · Ready to Book (Cool Facts & Checklist) | `slide_right` |
| `D06` | `flow-close-btn` (Close) | On Click | `D04` · Home · Ready to Book (Cool Facts & Checklist) | `dissolve` |
| `D06` | `donor-centre-dropdown-trigger` (Open 28 centres) | On Click | `D07` · Book · Step 1: Centre Picker Open (28 Locations) | `smart` |
| `D06` | `pickup-address-field` (Change pickup) | On Click | `D18` · Modal · Change Pickup Location | `dissolve` |
| `D06` | `continue-cta` (Continue) | On Click | `D08` · Book · Step 2: Confirm Ride | `slide_left` |
| `D06` | `help-outline-btn-grp` (Help (?)) | On Click | `D16` · Help & Transport Support | `slide_left` |
| `D07` | `flow-back-btn` (Back) | On Click | `D06` · Book · Step 1: Where to? | `smart` |
| `D07` | `flow-close-btn` (Close) | On Click | `D04` · Home · Ready to Book (Cool Facts & Checklist) | `dissolve` |
| `D07` | `donor-centre-dropdown-trigger` (Collapse list) | On Click | `D06` · Book · Step 1: Where to? | `smart` |
| `D07` | `donor-centre-dropdown-panel` (Select centre) | On Click | `D06` · Book · Step 1: Where to? | `smart` |
| `D07` | `continue-cta` (Continue) | On Click | `D08` · Book · Step 2: Confirm Ride | `slide_left` |
| `D07` | `help-outline-btn-grp` (Help (?)) | On Click | `D16` · Help & Transport Support | `slide_left` |
| `D08` | `flow-back-btn` (Back to Step 1) | On Click | `D06` · Book · Step 1: Where to? | `slide_right` |
| `D08` | `flow-close-btn` (Close) | On Click | `D04` · Home · Ready to Book (Cool Facts & Checklist) | `dissolve` |
| `D08` | `submit-cta` (Request ride) | On Click | `D09` · Confirmation · Request Sent | `smart` |
| `D08` | `help-outline-btn-grp` (Help (?)) | On Click | `D16` · Help & Transport Support | `slide_left` |
| `D09` | `confirmation-close-btn` (Close) | On Click | `D05` · Home · Live Ride Telemetry & Cool Facts | `dissolve` |
| `D09` | `view-journey-cta` (View my journey) | On Click | `D11` · My Journey · Live Map (Collapsed Drawer) | `slide_left` |
| `D09` | `back-home-link` (Back to home) | On Click | `D05` · Home · Live Ride Telemetry & Cool Facts | `slide_right` |
| `D10` | `empty-book-cta` (Book a ride) | On Click | `D06` · Book · Step 1: Where to? | `slide_up` |
| `D10` | `empty-help-link` (Contact support) | On Click | `D16` · Help & Transport Support | `slide_left` |
| `D11` | `journey-back-btn` (Back to home) | On Click | `D05` · Home · Live Ride Telemetry & Cool Facts | `slide_right` |
| `D11` | `route-chip-cta` (Inspect route) | On Click | `D12` · My Journey · Expanded Trip Sheet | `smart` |
| `D11` | `journey-sheet-collapsed` (Trip details ↑) | On Click | `D12` · My Journey · Expanded Trip Sheet | `smart` |
| `D12` | `journey-back-btn` (Back to home) | On Click | `D05` · Home · Live Ride Telemetry & Cool Facts | `slide_right` |
| `D12` | `journey-sheet-expanded-tab` (Hide details ↓) | On Click | `D11` · My Journey · Live Map (Collapsed Drawer) | `smart` |
| `D12` | `journey-stop-6` (Arrive (6/6)) | On Click | `D13` · My Journey · Trip Complete ("You arrived!") | `slide_left` |
| `D12` | `donor-help-row` (Need help?) | On Click | `D16` · Help & Transport Support | `slide_left` |
| `D13` | `arrived-back-btn` (Back to home) | On Click | `D04` · Home · Ready to Book (Cool Facts & Checklist) | `slide_right` |
| `D13` | `arrived-receipt-btn` (View receipt) | On Click | `D14` · My Trips (Receipts & 4 Filters) | `slide_left` |
| `D13` | `arrived-support-btn` (Trip support) | On Click | `D16` · Help & Transport Support | `slide_left` |
| `D13` | `arrived-done-btn` (Done) | On Click | `D04` · Home · Ready to Book (Cool Facts & Checklist) | `dissolve` |
| `D14` | `trip-receipt-1` (Active trip) | On Click | `D12` · My Journey · Expanded Trip Sheet | `slide_left` |
| `D14` | `trip-receipt-2` (Completed trip) | On Click | `D13` · My Journey · Trip Complete ("You arrived!") | `slide_left` |
| `D14` | `dock-btn-home` (Dock: Home) | On Click | `D05` · Home · Live Ride Telemetry & Cool Facts | `smart` |
| `D14` | `dock-btn-journey` (Dock: Journey) | On Click | `D11` · My Journey · Live Map (Collapsed Drawer) | `smart` |
| `D14` | `dock-btn-profile` (Dock: Profile) | On Click | `D15` · Profile & Settings | `smart` |
| `D15` | `profile-edit-btn` (Edit profile) | On Click | `D17` · Modal · Edit Contact Details | `dissolve` |
| `D15` | `profile-book-btn` (Book a ride) | On Click | `D06` · Book · Step 1: Where to? | `slide_up` |
| `D15` | `profile-row-phone` (Edit mobile) | On Click | `D17` · Modal · Edit Contact Details | `dissolve` |
| `D15` | `profile-row-pickup` (Edit pickup) | On Click | `D18` · Modal · Change Pickup Location | `dissolve` |
| `D15` | `profile-row-support` (Transport help) | On Click | `D16` · Help & Transport Support | `slide_left` |
| `D15` | `dock-btn-home` (Dock: Home) | On Click | `D05` · Home · Live Ride Telemetry & Cool Facts | `smart` |
| `D15` | `dock-btn-journey` (Dock: Journey) | On Click | `D11` · My Journey · Live Map (Collapsed Drawer) | `smart` |
| `D15` | `dock-btn-trips` (Dock: Trips) | On Click | `D14` · My Trips (Receipts & 4 Filters) | `smart` |
| `D16` | `screen-back-link` (Back (history)) | On Click | Back (returns to caller, e.g. `D05`) | `slide_right` |
| `D16` | `support-report-btn` (Report issue) | On Click | `D19` · Modal · Report a Journey Issue | `dissolve` |
| `D16` | `help-action-1` (Driver lost) | On Click | `D19` · Modal · Report a Journey Issue | `dissolve` |
| `D16` | `help-action-2` (Change pickup) | On Click | `D18` · Modal · Change Pickup Location | `dissolve` |
| `D16` | `help-action-3` (Missed pickup) | On Click | `D19` · Modal · Report a Journey Issue | `dissolve` |
| `D16` | `help-action-4` (Other issue) | On Click | `D19` · Modal · Report a Journey Issue | `dissolve` |
| `D17` | `modal-close-btn` (Close (Back)) | On Click | Back (returns to caller, e.g. `D15`) | `dissolve` |
| `D17` | `modal-cancel-btn` (Cancel (Back)) | On Click | Back (returns to caller, e.g. `D15`) | `dissolve` |
| `D17` | `modal-primary-btn` (Save details) | On Click | `D15` · Profile & Settings | `dissolve` |
| `D18` | `modal-close-btn` (Close (Back)) | On Click | Back (returns to caller, e.g. `D16`) | `dissolve` |
| `D18` | `modal-cancel-btn` (Cancel (Back)) | On Click | Back (returns to caller, e.g. `D16`) | `dissolve` |
| `D18` | `modal-primary-btn` (Save location) | On Click | Back (returns to caller, e.g. `D16`) | `dissolve` |
| `D19` | `modal-close-btn` (Close (Back)) | On Click | Back (returns to caller, e.g. `D16`) | `dissolve` |
| `D19` | `modal-cancel-btn` (Cancel (Back)) | On Click | Back (returns to caller, e.g. `D16`) | `dissolve` |
| `D19` | `modal-primary-btn` (Send report) | On Click | `D16` · Help & Transport Support | `dissolve` |
