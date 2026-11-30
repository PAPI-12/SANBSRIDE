# SANBS Ride — Creative Brief (Pilo → SANBS Ride Translation)

**Project:** SANBS Ride — a free, on-demand donor ride-hailing service by the **South African National Blood Service (SANBS)**. Registered blood donors book a ride to and from their nearest SANBS donor centre at zero cost.
**Reference:** `design-spec.md` (Pilo case study, 20 slides) — structure, element counts, typography, surface ladder, exclusion list all carry over unchanged unless explicitly noted below.
**Branch:** `arena/60a22d33-sanbsride`
**Date:** 2026-11-30
**Status:** DRAFT — awaiting approval. **No slides (01–04 or any other) may be generated or coded until approval.**
**Note:** Design exercise for demonstration. SANBS name/marks used to illustrate the concept; any public use would require SANBS sign-off.

---

## SECTION A — Global Translation Rules (locked)

### A1. Color & Typography (unchanged from Pilo, one substitution)
- Fonts: **Manjari** (display/wordmark) + **Inter** (UI/body) — untouched.
- Surface ladder: `#0F0F0F` page → `#1E1E1E` cards → ≈`#262626` chips · light pages `#FFFFFF` → ≈`#F2F2F2` cards — untouched.
- **Accent substitution:** Electric Green `#C9FF2E` → **SANBS Crimson `#D91E36`**. Sole accent. ≤10–15% of any frame (except full-crimson Slide 07 and full-crimson panels).
- **Highlight-slab device:** Pilo used black type on green slab → SANBS Ride uses **white type on crimson slab** (AA contrast: #D91E36 vs white ≈ 5.0:1; black on crimson ≈ 4.2:1 fails AA for normal text). All highlight slabs, active-tier prices, CTAs-on-crimson use white text.
- **Crimson panels with type on them** (Slides 04 green cards, 05 panel, 07 wordmark slide, 12 panel): use **white type** on crimson (per AA), not black. All other rules (flat fill, no gradient, no glow) unchanged.
- Green→crimson in maps: route polyline, markers (blood-droplet teardrop), live dots, progress bars, checks — all crimson.
- Red "Log out" text on Slide 12 remains the only red other than crimson; keep it the same hue as crimson to avoid a second accent? **Decision: keep `Log out` in crimson `#D91E36`** (replaces Pilo's lone red) so the deck has exactly one warm hue.
- `#9D9D90` mid-gray (partly illegible in source) is **normalized to `#9C9C92`** everywhere.
- Cool caption grays (≈#6E6E6E on black / ≈#8C8C8C) unchanged.

### A2. Wordmark & Iconography
- Wordmark: **`sanbs ride`** (lowercase, Manjari Bold). Running prose: "SANBS Ride". Never all-caps wordmark, never "SANBS RIDE" as a logo.
- App-icon glyph: lowercase **`s`** forming a location pin/droplet hybrid, black on crimson rounded square (Pilo used black `p` on green — exact parity).
- Logo lockup (brand moments, e.g. Slide 04): droplet-pin mark (crimson) + Manjari Bold lowercase **`sanbs ride`** wordmark, side by side, white on black — the brand signature used where Pilo used its bare app icon.
- Marker/pin glyph everywhere = blood-droplet teardrop, crimson.
- Campaign strapline: **"Give blood. Save lives."** (appears on merch/print only, Slides 20; not used as a UI label).
- Icon set unchanged: vehicle/car, home, clock, gear, back arrow, share, check, quote, heart, paper-plane, crown, star.

### A3. Programme, Currency & Market Normalization (Appendix A resolutions)
- `AutoPass` → **DONORPASS**. Membership is **free**. Tiers by lifetime donations: **Bronze (1–4), Silver (5–11), Gold (12+)**. Active badge = "DONORPASS" pill; sub-tier shown as crimson "Gold"/"Silver" tag.
- Pricing eliminated. All fares display **R0.00**. No subscriptions, no paid tiers, no pricing inconsistency — this resolves Appendix A items 1, 2, 6 (pricing/typos) by design.
- Currency format: `R0.00` (decimals for zero), whole rand with space separator for amounts (`R1 140`). Times 24h (`09:14`). Dates short (`Fri · 09:14`). Distance lowercase km.
- Phone: `+27 82 555 0147` (fictional 555 range). Donor number: `5 026 113`.
- `PILO.VIP` → **`SANBS.ORG.ZA`**. Story handle **`Pilotaxi`** → **`sanbsride ✓ 2h`**.
- Slide 01 handle resolved; Slide 17 kicker resolved ("SANBS RIDE — GAUTENG"); Slide 12 `AUTOPASS WALET` [illegible] → **"DONORPASS WALLET"**; Slide 04 quote-card micro-copies written out (Section 04); Slide 16 flanking captions written out (Section 16); Slide 17 micro-captions written out; Slide 20 tote pill = **"TOTE BAG DESIGN"** (source "TOTE AND DESIGN" [sic] resolved).
- Slide 11 CTA typo "Stadart" resolved → "Book Standard — R0.00". Slide 13/20 price mismatch eliminated (no prices).
- "My design conclusion" [first-person singular] → **"Our design conclusion"** (SANBS is an institution, not a solo designer).
- Slide 12 `Upgrade` (paid upgrade) → **"View tiers"** (free programme).
- Payment method rows/cards → **Donor Card** (`5 026 113`, "Member since 2023", crimson "Active" tag). No card numbers, no expiry implying payment — resolved by removing payment semantics entirely.
- Stats re-based to donor reality: **12 donations · 640 km traveled · R1 140 saved** (≈12 × R95 average ride) — used identically on Slides 10, 12, 15, 16, 20.
- Avatars: circular UI avatars; persona is **Thandi Mokoena** (DONORPASS Gold, 12 donations) everywhere "Alex" appears. Short form on Watch faces: **"Thandi M."**.
- Averages: "Donor Points" replace "pts" ambiguously; balance always **320 pts**; tag → "Perk unlock →"; progress line → **"180 pts to R100 grocery voucher"**.

### A4. Persona & Locations (canon — use verbatim)
| Item | Value |
|---|---|
| Persona | Thandi Mokoena, 29, marketing manager, Johannesburg; DONORPASS Gold · 12 lifetime donations |
| Phone | +27 82 555 0147 |
| Donor no. | 5 026 113 |
| Home | 44 Bombay Road, Johannesburg |
| Centres | SANBS Sandton Donor Centre (Rivonia Rd 112, Sandton) · SANBS Rosebank Donor Centre (Corlett Dr 44, Rosebank) · SANBS Soweto Donor Centre (Vilakazi St 88, Orlando West) |
| Signature trip | Home → Sandton Donor Centre · 4.2 km · 14 min · R0.00 |
| Secondary trip | Home → Rosebank Donor Centre · 8.3 km · 18 min · R0.00 |
| Ride codename in UI | "SANBS Ride Standard" (4 seats) / "SANBS Ride Comfort" (6 seats) / "SANBS Ride Executive" (8 seats) |

### A5. Parity ledger (word counts: Pilo → SANBS Ride, ±2 tolerance)
| # | Pilo copy (words) | SANBS Ride copy (words) | Δ |
|---|---|---|---|
| 01 headline | 41 | 42 | +1 |
| 01 photo micro-block | 17 | 17 | 0 |
| 02 headline | 14 | 13 | −1 |
| 03 caption L | 18 | 16 | −2 |
| 03 voice sub-line | 7 | 7 | 0 |
| 04 headline | 30 | 30 | 0 |
| 04 research Q | 5 | 5 | 0 |
| 04 green bar | 17 | 16 | −1 |
| 05 green-panel statement | 10 | 10 | 0 |
| 05 question | 14 | 14 | 0 |
| 05 green button | 6 | 7 | +1 |
| 06 gap headline | 17 | 15 | −2 |
| 06 audit sub-line | 12 | 12 | 0 |
| 10 caption | 31 | 32 | +1 |
| 11 caption | 25 | 24 | −1 |
| 12 panels | "The future of urban mobility — available in one tap." (8) → "Free donor rides — available in one tap." (7) | −1 |
| 13 rows | priced plans → free tiers (count preserved) | — |
| 15 headline | 8 | 7 | −1 |
| 17 mock#1 headline | "Ai drives. You relax." (4) → "You give. We drive." (4) | 0 |
| 17 black-panel headline | 17 | 17 | 0 |
| 18 testimonial | ≈47 | ≈46 | −1 |
| 18 Panel C headline | 6 | 7 | +1 |
| 18 Panel D headline | 5 | 6 | +1 |
| 19 story 2 sub-line | 8 | 9 | +1 |
| 20 strapline | "Your ride, on autopilot." (5) → "Your ride, on us." (4) | −1 |

All other copy is micro-label grade (1–4 words) and held to visual parity rather than word parity.

### A6. Element-count parity rule
Every slide keeps Pilo's exact element inventory, order and count (see per-slide "Elements:" lines). Copy is re-written; structure is not. Anything added/removed vs the Pilo slide is a **spec violation** and must be flagged in review.

---

## SECTION B — Slides 01–20 (copy, micro-labels, element counts)

### Slide 01 — ABOUT PROJECT
- **Background:** split. Left ~55% #0F0F0F; right ~45% full-height photograph (see A01) in rounded panel.
- **Elements (count parity ✓ — 1 headline, 1 photo panel, 1 wordmark, 1 micro block, 1 micro label, 1 pill button, 1 notification card):**
  - Pill: `ABOUT PROJECT`
  - Headline (Manjari Bold, ~10 lines, runs: white / crimson / mid-gray), verbatim SANBS copy:
    > **Sanbs ride is a free donor service that removes the friction of giving blood — and puts you in full control. We designed every screen, every interaction, every second of the experience to feel inevitable. Not like transport. Like the obvious next step.**
    - Color runs: "a free donor service" **crimson**; "the friction of" and "Not like" **mid-gray**; remainder white; "Like the obvious next step." **crimson**.
    - Inline badge (crimson slab, white droplet glyph + caps text): **R0 RIDE DESIGN**
  - Wordmark top-left in photo: **sanbs ride** (white)
  - Micro-caps white 3-line top-right: `A SERVICE THAT BRINGS DONORS` / `TO GIVE. FREE RIDES, ALL THE WAY` / `THERE AND BACK AGAIN.`
  - Pill button bottom-left: `SANBS.ORG.ZA`
  - Notification card (dark translucent, bottom of photo): icon (crimson rounded square, black `s` droplet) · **Your SANBS Ride is 2 min away** · sub `SANBS Ride Comfort · WHT 482 GP · Stand by the entrance` · `now`
- **Negative space:** medium. Asset: A01. Code: layout, badge, card.

### Slide 02 — SANBS RIDE APP IN REAL LIFE
- **Background:** full-bleed moody photo (A02), rounded outer frame.
- **Elements (count parity ✓ — 1 wordmark, 1 headline, 2 dark pill-cards, 1 micro block, 2 outlined pills):**
  - Pills: `SANBS RIDE APP IN REAL LIFE` (top-left) · `2026` (top-right)
  - Wordmark centered: **sanbs ride**
  - Phone screen: **fully code-built SANBS Ride home screen** composited onto the photo's screen plane via CSS matrix3d projective transform (screen answers “Good morning, Thandi”): status bar 9:41 · greeting + crimson TM avatar · `Today's suggestion` · dark map card (abstract grid, crimson route, crimson droplet marker, `Confirm` pill) · crimson `Book a ride` / `Nearest ride 2 min away` card · stats row (`12 Donations` gray card + black `320 pts / Donor Points` pill) · 4-icon tab bar (home crimson).
  - Headline (Manjari, 3 lines, centered): **We created an app that reflects the safety and quality of giving itself.** — "reflects the safety and quality" in **crimson**.
  - Rewards pill-card (upper-right): `YOUR DONOR POINTS` / **320 pts** (crimson) + tag `Perk unlock →` / progress bar / `180 pts to R100 voucher`
  - Safety pill-card (mid-left): `RIDE STATUS` / **All systems OK** / `Active` + crimson dot
  - Micro-caps white 3-line mid-right: `EVERY PIXEL EARNED ITS PLACE.` / `NO DECORATION. NO NOISE.` / `JUST THE RIDE.`
  - On-screen (code-built UI in the photo's device, A02): greeting **Good morning, Thandi** · suggestion map card → `Today's suggestion` — "Sandton Donor Centre · 4.2 km" · CTA card **Book a ride** (crimson) — `Nearest ride 2 min away` · gray card `12 Donations` · black pill `320 pts Donor Points` · 4-icon tab bar (home crimson).

### Slide 03 — LOCATION SELECT SCREEN / AI VOICE BOOKING
- **Background:** white page, thin dark frame, two rounded panels.
- **Left panel (photo, A03):** pill `LOCATION SELECT SCREEN`; micro-caps white 3-line bottom-left: `DESIGNED FOR THE DONOR WHO` / `JUST WANTS TO GIVE — ON TIME,` / `IN SILENCE, WITHOUT SURPRISES.`
- **Right panel (white):** pill top-center `AI VOICE BOOKING`; **code-built animated voice waveform** — seven flat crimson rounded bars (staggered heights) where the orb render was — **no 3D object**; headline **Listening...**; gray sub-line **Tell me where you want to donate**; one empty light-gray rounded input bar.
- **In-photo screen (code-built in A03 composite):** `Where to?` · `Current location` · `Where are you going?` · Recent places: `Work` `Home` `Centre` · crimson Continue button.
- **Elements (count parity ✓ — 2 panels, 1 orb, 2 pills, 2 headline-level texts, 1 input bar).**

### Slide 04 — DESIGN PROCESS (top half only; split approved 2026-11-30)
- **Background:** #0F0F0F.
- **Elements (count parity ✓ vs the process half of Pilo Slide 04 — 1 logo lockup, 1 headline, 5 timeline cards, 1 outlined pill):**
  - **Logo lockup** top-center (replaces the bare app icon per approval 2026-11-30): crimson droplet-pin mark + Manjari Bold lowercase `sanbs ride` wordmark, white on black, side by side.
  - Headline (centered, 5 lines, white/crimson/gray): **From the first sketch to the final pixel — how we structured four phases of thinking, testing, and building to create an experience that feels effortless to give.** ("how we structured four phases of thinking," crimson; "to give." crimson; "effortless" stays white; gray on final line's "effortless" as in source cadence) — runs follow Pilo's rhythm: lines 1 white, line 2 crimson, line 3 white/gray, line 4 gray.
  - Pill: `DESIGN PROCESS`
  - Timeline cards (alternating dark #1E1E1E / **crimson**, staggered):
    - Discovery · 6 days — dark — tags: `Donor Research` `Problem Definition` `Competitive Analysis`
    - Branding · 8 days — **crimson** (white type) — tags: `Logo Design` `Identity` `Brand in Context`
    - UX Design · 15 days — dark — tags: `User Flows` `Wireframes` `Information Architecture`
    - UI Design · 40 days — **crimson** (white type) — tags: `Moodboard` `Color & Typography` `High-Fidelity Screens` `Component Library`
    - Voice & Watch · 15 days — dark — tags: `Voice Flow Design` `Apple Watch Screens` `Prototype & Test`
  - ~~Lower-left research block~~ **MOVED → Slide 05 (see below).**
    - **68%** / `say transport stops them donating`
    - **54%** / `would donate more with free rides`
    - **3 of 5** / `skipped a donation because of transport`
  - ~~Right insights block~~ **MOVED → Slide 05 (see below).**
    1. tag `Pain point` — **People don't hate donating. They hate the friction.** — `Fare uncertainty, distance to the centre, no lift home — all unpredictable. Donors need the ride sorted before they roll up a sleeve.`
    2. tag `Behavioral insight` — **Getting home after donating is a real barrier.** — `Many donors lose a whole workday to transport and queues. A free ride removes the time-tax of giving.`
    3. tag `UX finding` — **Knowing it's free upfront builds trust faster than anything.** — `Donors who see R0.00 before booking are significantly more likely to complete a donation appointment.`
  - ~~Methods row~~ **MOVED → Slide 05.**
  - ~~Bottom crimson bar~~ **MOVED → Slide 05.**

### Slide 05 — USER RESEARCH & KEY INSIGHTS (split from Pilo Slide 04, approved 2026-11-30)
- **Background:** #0F0F0F.
- **Elements (element inventory of the research half of Pilo Slide 04, re-laid vertically — 2 outlined pills, 1 headline, 1 sub-line, 3 stat numerals, 3 quote cards, 1 methods row, 1 crimson bar; zero new elements):**
  - Left column — pill `USER RESEARCH`; headline (2 lines): **What do donors actually want?**; sub-line `We researched real donor behaviour to understand what makes or breaks the experience.`; 3 stat rows (crimson numerals):
    - **68%** / `say transport stops them donating`
    - **54%** / `would donate more with free rides`
    - **3 of 5** / `skipped a donation because of transport`
  - Left column bottom — pill `METHODS USED` + `Donor Interviews · Centre Visits · Surveys · Empathy Mapping`
  - Right column — pill `KEY INSIGHTS`; 3 dark quote cards (crimson quote mark + tag pill):
    1. tag `Pain Point` — **People don't hate donating. They hate the friction.** — `Fare uncertainty, distance to the centre and no lift home — all unpredictable. Donors need the ride sorted before they roll up a sleeve.`
    2. tag `Behavioral Insight` — **Getting home after donating is a real barrier.** — `Many donors lose a whole workday to transport and queues. A free ride removes the time-tax of giving.`
    3. tag `UX Finding` — **Knowing it's free upfront builds trust faster than anything.** — `Donors who see R0.00 before booking are significantly more likely to complete a donation appointment.`
  - Bottom full-width crimson pill bar, white text: **The insight that drove everything: people don't want slogans. They want a free ride to give.**
- **Build note:** Pilo Slides 05–20 shift one position in the build order (Pilo 05 = build 06 … Pilo 20 = build 21). Only the built batch 01–05 exists today; everything else unchanged.

### Slide 06 — PROBLEM DEFINITION (was Pilo Slide 05)
- **Background:** #FFFFFF, thin dark inset frame.
- **Elements (count parity ✓ — 1 headline + 1 question, 2 stats, 1 crimson panel w/ 3 rows, 2 pills, 1 crimson button):**
  - Pill `PROBLEM DEFINITION`
  - Headline: **One insight drove everything.**
  - Stat row: **2.3x** / `more likely to donate again / after a smooth trip` · **41%** / `of missed donations blamed / on transport`
  - Crimson rounded rectangle, two cells:
    - Left: `PROBLEM STATEMENT` + **People want to donate — nobody made the ride effortless yet.** (white type)
    - Right (3 white pill rows):
      - `01` **Hidden transport cost = no-shows. Donors won't book without knowing it's free.**
      - `02` **Clunky booking kills momentum. Donors shouldn't fight an app to give.**
      - `03` **No free donor ride option exists in any mainstream app.**
  - Pill `HOW MIGHT WE`
  - Display headline (3 lines): **How might we design a donor ride that feels effortless, free and fully transparent?**
  - Crimson pill button (white text): **We designed SANBS Ride as the answer.**

### Slide 07 — COMPETITIVE ANALYSIS (was Pilo Slide 06)
- **Background:** #0F0F0F; one thin crimson hairline rule along the very bottom edge.
- **Elements (count parity ✓ — 2 headlines, 1 table, 3 cards, 4 pills; checks only in table):**
  - Pill `COMPETITIVE ANALYSIS`
  - Headline (2 lines): **What exists. What was missing.**
  - Sub-line: `We audited transport options to find the donor gap nobody had filled.`
  - Pill `OUR DESIGN CONCLUSION`
  - Headline (3 lines): **The gap we found: a service that feels as calm and effortless as giving itself.**
  - Pill `MARKET COMPARISON`
  - Dark table card — header: `Company · Free ride · Upfront price · Voice booking · Watch app · Donor rewards`
    - Uber — ✓ Upfront price; dots elsewhere
    - Bolt — dots in all five columns
    - Waymo — ✓ Upfront price · ✓ Voice booking; dots elsewhere
    - **sanbs ride** — full crimson row, white text, white ✓ in all five columns
  - Pill `WHAT WE BUILT DIFFERENTLY`
  - 3 dark cards (crimson dot bullet + bold title + 2-line gray body):
    - **Donor-first UX** — `First app designed around the full donor journey — door to centre and back — from the ground up.`
    - **Voice-first booking** — `Say where you're giving, it handles the route. No forms, no typing.`
    - **Wrist-native design** — `Apple Watch built from scratch — not a port.`

### Slide 08 — DESIGN PROCESS (wordmark blowout, was Pilo Slide 07)
- **Background:** full-bleed SANBS Crimson `#D91E36` with faint darker-crimson hairline grid (verticals at thirds + doubled center axis; two horizontal rules; two hatched diagonal-stripe strips, left-of-center & right-of-center, slightly darker crimson).
- **Elements (count parity ✓ — 1 pill, 1 wordmark):** pill `DESIGN PROCESS` (black outline, black text); one giant hollow (stroke-only) wordmark **`sanbs ride`** centered. Nothing else. Extreme negative space preserved.

### Slide 09 — Brand system / App icon / Color (was Pilo Slide 08)
- **Background:** #0F0F0F; rounded-panel collage grid.
- **Elements (count parity ✓ — 3 panels + 1 phone render + 5 swatches):**
  - White panel — pill `APP ICON` — crimson rounded-square icon, black `s` droplet — black circular badge `1`.
  - Light-gray panel — pill `APP STORE CARD` — white App Store card: crimson `s` icon · **sanbs ride** · `Free Donor Rides for Blood Donors` · black `GET` pill · share glyph.
  - Right column on black — pill `DYNAMIC ISLAND INTEGRATION` — iPhone render (A05): gold/titanium frame, amber-orange gradient wallpaper, Live Activity island `Home → Sandton · 4.2 km` + `3 min` + `live` dot; app grid incl. crimson **sanbs** icon.
  - Swatches (label top-left, hex bottom-left):
    - `SANBS BLACK` — #0F0F0F
    - `SANBS CRIMSON` — #D91E36
    - `PURE WHITE` — #FFFFFF
    - `CHARCOAL` — #1E1E1E (tucked under white card, intentional overlap preserved)
    - `MID GRAY` — #9C9C92

### Slide 10 — FONTS & COLORS (was Pilo Slide 09)
- **Background:** #0F0F0F.
- **Elements (count parity ✓ — 1 pill, 2 specimen words, 2 alphabet blocks):** pill `FONTS & COLORS`; giant white **Manjari** + 3-line gray alphabet block; giant white **Inter** + 3-line gray alphabet block. Unchanged from Pilo.

### Slide 11 — APP PRESENTATION (was Pilo Slide 10)
- **Background:** #0F0F0F.
- **Elements (count parity ✓ — 1 pill, 1 wordmark, 1 phone, 1 caption):**
  - Pill `APP PRESENTATION` · wordmark top-right `sanbs ride`
  - One iPhone render (code-built screen; optional photo plate A10), home screen: greeting **Good morning, Thandi** + circular avatar; `Today's suggestion` → dark map card, route to **Sandton Donor Centre**, crimson droplet marker, white `Confirm` pill; crimson card **Book a ride** / `Nearest ride 2 min away` + black arrow button; gray card `12 Donations`; black pill `320 pts Donor Points`; 4-icon tab bar (home crimson).
  - Micro-caps white 5-line caption bottom-center: `WE BUILT AN EXPERIENCE AROUND THAT REALITY` / `EVERY SCREEN, EVERY INTERACTION, EVERY` / `SECOND OF THE FLOW WAS DESIGNED TO FEEL` / `EFFORTLESS — BECAUSE WHEN THE RIDE IS FREE,` / `THE APP SHOULD BE, TOO.`

### Slide 12 — VEHICLE SELECTION SCREEN (was Pilo Slide 11)
- **Background:** #FFFFFF; thin crimson hairline rule at very bottom; Dribbble chrome top-left (`More Like This` `Save` `Permalink`) — platform UI, unchanged.
- **Elements (count parity ✓ — 1 pill, 1 caption, 1 phone, 2 black pills, 1 detached tab bar, 3 chrome buttons; CTA typo fixed):**
  - Pill `VEHICLE SELECTION SCREEN`
  - Micro-caps gray 4-line caption top-right: `THREE RIDES. ONE SCREEN. THE DONOR SEES` / `EXACTLY WHAT THEY'RE GETTING — VEHICLE TYPE,` / `CAPACITY, AND COST. EVERY RIDE IS R0.00.` / `NO FARES. NO SURPRISES.`
  - iPhone render — `Choose your ride` — back arrow · sub `Home → Sandton · 4.2 km` · 3 option cards:
    - **Standard** — `SANBS Ride Std · 4 seats` · **R0.00** — selected, near-black card, vehicle render (A06)
    - **Comfort** — `SANBS Ride Comfort · 6 seats · Silver+` · **R0.00** — light card (A07)
    - **Executive** — `SANBS Ride Executive · 8 seats · Gold` · **R0.00** — light card (A08)
    - CTA (crimson slab, white text): **Book Standard — R0.00**
    - 4-icon tab bar (gear crimson)
  - Black pill left: `YOUR PICKUP POINT` / **44 Bombay Rd** / `Stand near SANBS marker` + crimson droplet dot
  - Black pill right: **4** min / `now` tag / `Home → Sandton` / `4.2 km` + crimson live dot
  - Detached tab-bar mock bottom-center (gear crimson)
- Vehicle eligibility copy resolves the "paid tiers" semantics without prices.

### Slide 13 — ROUTE SELECTION SCREEN / CAR ARRIVING SCREEN (collage, was Pilo Slide 12)
- **Background:** #FFFFFF; floating collage, one wide soft black shadow per item.
- **Elements (count parity ✓ — 2 panels, 3 iPhone renders, 4 black pills, 1 map snippet, 1 van render, 6 gray rows, 1 crimson text button, 4 filter circles, 2 outlined pills):**
  - Panel A (crimson, white type): pill `ROUTE SELECTION SCREEN`; headline **Free donor rides — available in one tap.**; iPhone render overlapping panel edge — `Where to?` screen (`Current location` / `Where are you going?` / recents `Work` `Home` `Centre` / crimson `Continue`).
  - Panel B (near-black): pill `CAR ARRIVING SCREEN`; iPhone render — **Your Comfort ride is arriving.** · ETA `4 min` · vehicle render (A09) · chip `SANBS Ride Comfort · WHT 482 GP` · buttons `Cancel ride` · `Share ETA ↗`.
  - Dynamic Island pill overlapping panel B top-right (the single seam-crossing, preserved): `now · 2:47`.
  - Under panel B: small van render (A09) + micro-caps caption: `WE DESIGNED FULL TRANSPARENCY INTO EVERY STAGE OF THE RIDE — FROM THE MOMENT YOU BOOK TO THE MOMENT YOU SIT DOWN. YOU ALWAYS KNOW WHERE YOUR RIDE IS. NO UNCERTAINTY, EVER.`
  - Center: dark rounded-square map snippet, crimson route polyline + droplet marker.
  - Lower-left: micro-caps label `DONORPASS WALLET` above black pill: `DONORPASS` / **12** / `∞ rides` + crimson tag `Always free`
  - Bottom-center iPhone render — profile screen: avatar (A28) · **Thandi Mokoena** · `+27 82 555 0147` · crimson pill `DONORPASS Member` + black pill `View tiers` · black stats card **12 Donations / 640 km Traveled / R1 140 Saved** · bar `Gold progress · 72%` (crimson) · `Settings` rows: `Donor Card — 5 026 113` · `Safety Settings` · 4-icon tab bar (gear crimson).
  - Right of phone: pill `USER PROFILE CARD` + black pill: `Thandi Mokoena` / `DONORPASS Gold · 12 donations` + crimson tag `Gold`
  - Below phone, 6 light-gray settings pill rows: `Donor Card` `Safety Settings` `Notifications` `Language » English` `Dark Mode` `Help & Support` — underneath: crimson-text **Log out** (sole warm-red use, unified to crimson)
  - Bottom-left 4 circular filter pills: **All** (black) · `This month` · `Donated` · `Cancelled`
  - Bottom-right white pill: `Donor Card` / `5 026 113` / `Member since 2023` + crimson tag `Active`

### Slide 14 — DONORPASS SCREEN / ACTIVE RIDE (split, was Pilo Slide 13)
- **Background:** #0F0F0F page; two tall rounded portrait panels; Dribbble chrome top-left of left panel (unchanged).
- **Left panel (near-black):**
  - Pill `DONORPASS SCREEN` (replaces SUBSCRIPTION SCREEN — no subscription exists)
  - iPhone render — black hero half: white circular back button · crimson pill `DONORPASS Member` (crown glyph, black glyph) · white display type **Donor Pass** · gray line `No cost. No barriers.` · white drawer half: **Choose your tier.** · 3 rows (all "Free"):
    - `Bronze` — `Free` — `1–4 donations · Standard perks`
    - `Silver` — `Free` — `5–11 donations · Priority booking · All vehicles` — **active**: black row, "Free" in **crimson**
    - `Gold` — `Free` — `12+ donations · Executive rides · Family pickups`
    - CTA crimson (white text): **Join DONORPASS**
  - Micro-caps 3-line caption bottom-left: `DARK HERO SETS THE TONE; WHITE DRAWER BELOW` / `KEEPS DECISION CLEAN AND SCANNABLE. ONE` / `ACTIVE TIER, ONE CRIMSON BUTTON. NO TRICKS.`
- **Right panel (full-bleed photo, A10):** pill `ACTIVE RIDE`; in-car photo of Thandi; screen: **Heading to Sandton** (dark road view, white back button, `Arriving in / 4 min`, route `Home → Sandton`, stats `98 / 52 / 4.2`); black floating pill bottom-left: `Heading to Sandton` + **72%** + crimson progress bar.

### Slide 15 — VEHICLE SELECTION (white page, was Pilo Slide 14)
- **Background:** #FFFFFF.
- **Elements (count parity ✓ — 2 iPhone renders, 4 black pills, 3 outlined pills, 2 captions):**
  - Pill `VEHICLE SELECTION` · caption top-right (normalized): `FULL-SCREEN ROAD VIEW AS THE HERO. TWO DATA` / `LAYERS BELOW — SOFT INFO CARD.` / `NUMBERS ON A DARK PILL, CONTRAST BY INTENT.`
  - Top-left black pill: `Ride comfort` / **Smooth** + 5-segment crimson level bar
  - iPhone render #1 — **Heading to Sandton** — full-bleed dark road hero (A11); white back button; white sheet: `Arriving in / **4 min**` + route `Home → Sandton`; black stats pill: **98% Charge · 52 km/h · 4.2 km** (values crimson)
  - Black pill right of phone #1: `Friday · 09:14` + crimson tag `Standard` / `Home → Sandton` / `4.2 km · 14 min · R0.00`
  - iPhone render #2 — **You arrived!** — white sheet; black stat card: **4.2 km Distance | R0.00 Total**; route timeline: `Home → 44 Bombay Rd` / `Sandton Donor Centre · Rivonia Rd 112`; **Support SANBS** chip row: `R20` / `R50` (active, black chip, crimson text) / `R100`; crimson full-width button (white text): **Done**
  - Pill `DYNAMIC ISLAND · COMPLETED` + black pill: `You arrived!` ✓ (crimson check circle)
  - Pill `DONATION WIDGET` + black pill: **Support SANBS** / `Help fund free donor transport` / `R10 R20 R50 R100` (R50 active crimson)
  - Bottom-center micro-caps caption: `TRIP SUMMARY IN TWO NUMBERS: DISTANCE AND COST.` / `NO DRIVER RATING — INSTEAD A SMALL, OPTIONAL` / `DONATION TO SANBS, BECAUSE BLOOD CAN'T WAIT.` / `ONE CRIMSON BUTTON: DONE.`

### Slide 16 — Watch hero (photo-led, was Pilo Slide 15)
- **Background:** full-bleed photograph (A12): Apple Watch face-up on slatted wooden garden table at an outdoor donor-drive, lush foliage bokeh, warm sunlight.
- **Elements (count parity ✓ — 1 wordmark, 1 headline, 1 caption, 1 watch photo):**
  - Wordmark top-center `sanbs ride` · headline (2 lines): **Your donor trip, always one glance away.** · micro-caps 3-line caption: `STRIPPED TO THE ESSENTIALS — ETA, ROUTE,` / `DONOR STATS. DESIGNED FOR A 3-SECOND GLANCE, NOT` / `A 30-SECOND INTERACTION.`
  - Watch screen: avatar (A28) · **Thandi M.** · `+27 82 555 0147` · black card **12 Donations · 640 km Traveled · R1 140 Saved** · bar `Gold progress · 72%` (crimson) · `Manage on iPhone`

### Slide 17 — APPLE WATCH APP (was Pilo Slide 16)
- **Background:** #FFFFFF; faint oversized gray `2:47` behind content.
- **Elements (count parity ✓ — 7 watches, 1 pill, 2 captions, 1 faint numeral):** pill `APPLE WATCH APP`. Watches (faces code-built; optional A13):
  1. White — `Listening...` + crimson/black orb + `Speak now`
  2. Black — `Ride in progress` / `Ride #214` / `Sandton` / `arriving in 14 min` / `4.2 km · 15%` / `Manage on iPhone`
  3. White — profile: avatar · **Thandi M.** · `+27 82 555 0147` · `12 · 640 km · R1 140`
  4. Black — **Hey, Thandi.** / `Nearest ride` / `2 min away` / crimson button **Book a ride** / `220 pts · DONORPASS`
  5. Center large white — `Arriving now` / `in **2:47** min` / black pill `SANBS Ride Comfort` / `230 m away` / `Max wait: 5 min`
  6. White — route confirm: `Home → Sandton` / `4.2 km · R0.00` / crimson `Confirm` / chips `Standard · Comfort`
  7. Black — **You arrived!** / `Standard · 4.2 km · 14 min` / `4.2 km Distance | R0.00 Total` / `Manage on iPhone`
  - Left caption: `EACH SCREEN CARRIES ONLY WHAT THE MOMENT` / `NEEDS. HOME SHOWS THE NEAREST RIDE AND` / `THE BUTTON. ACTIVE TRIP LEADS WITH ETA.` / `NUMBERS DOMINATE THE SCREEN.`
  - Right caption: `COMPLETED FLASHES THE TOTAL; VOICE INPUT` / `STARTS WHITE AND MINIMAL. AROUND THE` / `PICKUP, YOU'LL GLANCE — JUST THE RIGHT DATA` / `AT THE RIGHT SECOND.`

### Slide 18 — WEBSITE (was Pilo Slide 17)
- **Background:** #0F0F0F; two stacked white-rounded website mockups + van render at bottom.
- **Elements (count parity ✓ — 2 mockups (3 stat cards), 1 van render, 1 pill, 1 caption; kicker/captions resolved):**
  - Pill `WEBSITE`
  - Caption top-right: `THE SANBS RIDE WEBSITE SHOWS THE WHOLE` / `SERVICE. HIGH-CONTRAST. EVERY BENEFIT AT A GLANCE.`
  - Mockup #1 (hero, white panel): kicker `SANBS RIDE — GAUTENG` · headline **You give. We drive.** · two cut-out donor photos flanking (A15, A16) · crimson slab (white text) **R0.00** + oversized gray **/ every ride** · two caps caption columns — left: `No fares. No fuss.` / `Just free rides,` / `for donors.` · right: `R0.00 always.` / `No surge. No fees. Ever.`
  - Mockup #2 (white frame, two panels):
    - Black panel: `sanbs ride` logo · headline **The first free donor ride project with guaranteed safety, comfort, and dignity for every South African donor.** ("guaranteed safety," **crimson**) · 3 stat cards:
      - crimson card (white type): **More than 120 vehicles across Gauteng** + black pill `See all →`
      - white card: **Operating since 2025** / `The first SANBS-backed donor-ride pilot, designed donor-first.`
      - near-black card: **0 missed donations due to transport** / `Booked, ridden, donated.`
    - White panel: `sanbs ride` logo · headline **Free. Effortless.** ("Effortless." on crimson slab, white text) · gray sub-line `We offer three ride types for donors. Each is designed for different donation days, needs, and comfort levels.` · carousel: white pod car sharp (A14), side cars faded/cropped · 2 dots (black / gray)
  - Bottom: white SANBS van render (A09), partially cropped at frame edge

### Slide 19 — WEBSITE SECTIONS (was Pilo Slide 18)
- **Background:** #FFFFFF; centered vertical stack of 4 rounded panels.
- **Elements (count parity ✓ — 4 panels, 1 pill, 4 numbered cards, 5 avatar bubbles, 2 crimson buttons, 1 caption):**
  - Pill `WEBSITE SECTIONS`
  - Panel A (white): oversized testimonial (mixed gray/black): **Hello! Using your donor service gives me a strong sense of safety, smooth driving, and modern comfort from the very first minutes. Every detail — from booking to the centre pickup — makes me want to come back again. Using SANBS Ride feels like stepping into the future of donating.** · avatar (A29) + `Naledi Maseko` / `Donor since 2024` · 2 chevron/dot controls
  - Panel B (near-black): micro-caps `THE FULL EXPERIENCE` · headline **The full donor experience.** ("donor experience." crimson) · 4 stair-step cards:
    - crimson `01 INSTANT BOOKING` — `Booked in seconds`
    - charcoal `02 VOICE BOOKING` — `Speak your destination`
    - white `03 ZERO FARE` — `Every ride R0.00`
    - crimson `04 APPLE WATCH` — `ETA at a glance`
  - Panel C (near-black): logo top-center · small black pill top-right `8K Happy donors` · display headline **No fare. No wait. Just give.** ("Just give." on crimson slab, white text) · 5 floating circular avatars (A29–A33) + one `8K Rides` pill bubble · gray line: `With SANBS Ride, the ride works for you. Only you. Always free. Always on time.` · crimson pill button (white text) **Download app now**
  - Panel D (full-bleed photo A18): headline (white) **Your first donor ride — free.** · bottom bar: tiny white caption `Book your first ride free and donate with zero transport stress.` + crimson pill button **Download app now**
  - Bottom-center micro-caps caption: `THE WEBSITE PRESENTS EVERY BENEFIT LAYER BY LAYER,` / `ENDING AT THE DOWNLOAD. THE GOAL WAS TO KEEP IT` / `SHORT, CLEAR, AND DRIVE PEOPLE STRAIGHT TO THE APP.`

### Slide 20 — STORIES EXAMPLE (was Pilo Slide 19)
- **Background:** #0F0F0F.
- **Elements (count parity ✓ — 3 story frames, 1 pill):** pill `STORIES EXAMPLE`. Frames: handle `sanbsride ✓ 2h`, segmented progress bar, `×`, full-bleed photo (A19 / A20 / A21), bottom `Send a message` + heart + paper-plane.
  - Story 1 — man with phone showing crimson SANBS screen; van pulling up behind (A19)
  - Story 2 — front-view van centered; overlaid white type **You give. We drive.** + gray sub `No fare needed. Just book, sit back, and arrive.` (A20)
  - Story 3 — two parked vans, empty avenue, no overlaid type (A21)

### Slide 21 — Widget collage / Merch / Brand (was Pilo Slide 20)
- **Background:** #0F0F0F; 5-cell collage montage.
- **Elements (count parity ✓ — 5 cells; ≈18 widget pills top; 4 outlined pills bottom):**
  - **Top cell:** crimson-tinted photo montage (A22 optional; or pure crimson CSS blur) of floating black widget pills. Legible chips (all SANBS-normalized, ≈18):
    `Heading to Sandton · 72%` · `You arrived!` · `Thandi Mokoena / DONORPASS Gold · 12 donations` · `Your Donor Points 320 pts` · `Weekend bonus · 20% extra points · Sat–Sun · Code GIVE20 · Claim →` · `Home → Sandton / Standard / 4.2 km · 14 min · R0.00` · `Friday · 09:14 / Home → Sandton … R0.00` · `This month · 12 / ∞ rides · Always free` · `Your pickup point / 44 Bombay Rd / Stand near SANBS marker` · `Home → 44 Bombay Rd / Sandton · Rivonia Rd 112` · `Home → Corlett Dr 44 / Rosebank Donor Centre` · `Home → Vilakazi St 88 / Soweto Donor Centre` · `High demand area / Book your ride early` · `Support SANBS / R10 R20 R50 R100` · `Donor Card / 5 026 113 / Member since 2023` · `Your ride is verified / All checks passed · Donor first` · `Ride arrives in 2:47 / SANBS Ride Comfort` · `Car arriving in 2 min · ETA 2:47` · `Bronze / Silver / Gold`
  - **Bottom-left cell:** pill `TOTE BAG DESIGN`; tote photo (A23) — black tote, white `sanbs`, single crimson arc, caption `Your ride, on us.` + `Give blood. Save lives.`
  - **Bottom-right cell:** white background; pill `STICKERS DESIGN`; 3 die-cut stickers (A26): crimson circle with black `sanbs` · white circle `Your ride, on us.` / `Give blood. Save lives.` · black blob sticker — crimson arc + white dot
  - **Bottom row-left cell:** pill `BRAND COLLATERAL`; flat-lay photo (A24): charcoal notebook with white droplet roundel, white letterhead, black+white business cards, matte black pen, key lanyard with crimson droplet badge
  - **Bottom row-right cell:** pill `WELCOME KIT`; open black box photo (A25): tumbler (white `sanbs`), notebook (crimson arc), two cards, interior print `sanbs ride / Your ride, on us. / Give blood. Save lives.`

---

## SECTION C — Bespoke Visual Asset Prompts

**Execution model (applies to all):** Device frames, all screens, maps, tab bars, tables, watch faces, and flat graphics are **built in HTML/CSS/SVG** (crisp text, exact copy). Image generation is used for **photography, lifestyle scenes, vehicles (no lettering), and merch still-lifes only** — where generation shines. Photo grade: desaturated, cool-neutral, high-contrast; warm frames only A12. Vehicles carry the **crimson arc + black droplet roundel, NO lettering** (wordmarks garble). Generated screens (A02, A05, A10) show only short, oversized text (≥28 px equivalent); dense UI is code-composited on top in build.

**Ratio/framing per asset matches its source slide** (Pilo camera angle, light, framing preserved).

### A01 — Slide 01 · lifestyle hero (right photo panel)
> Editorial photograph, vertical 4:5. A Black South African man in his early 30s, short hair, black-framed glasses, light-grey Oxford shirt over white tee, leaning relaxed against a concrete pillar outside a modern Sandton glass-and-steel office park mid-morning. He holds a phone at chest level, smiling off-camera to the left. Cool overcast daylight, soft shadows, desaturated cool grade, shallow depth of field (f/2.8), shot on 85mm medium-format. Occupies full height of a rounded panel; window/steel reflections behind. No text, no logos, no other people.

### A02 — Slide 02 · hand-holding-phone hero
> Cinematic close-up photograph, portrait 3:4. Extreme close-up of a Black South African woman's hand (natural nails) holding a dark titanium iPhone at a slight three-quarter angle. Phone screen is on, softly glowing with an abstract app home screen: large greeting text "Good morning" and soft map card shapes, deliberately minimal and slightly out of focus — dense UI will be code-composited above it in build. Deep-charcoal denim background, low-key moody lighting, single soft key from the left, matte highlights, high contrast, cool grade, 50mm lens, f/2.2. No readable small text.

### A03 — Slide 03 (left) · arm-extended location photo
> Photograph, vertical 3:4, bright midday. Low-angle POV as a Black South African businessman in a navy jacket extends a phone toward the camera with his right arm. Phone screen shows a dark map with a single white bottom sheet (large minimal UI, text abstracted). Shot from chest height looking up, slight wide-angle (28mm), harsh SA sun softened by thin cloud, polished glass towers behind, lens flare acceptable if subtle, cool neutral grade, shallow focus on the phone with face softly blurred behind. No legible text on screen.

### A04 — REMOVED (Slide 03 voice screen is code-built, no 3D object)
> The Pilo/SANBS "Listening..." screen renders a flat, code-built animated voice waveform (seven crimson rounded bars of varying heights) on white — no generated orb or 3D object. Approved direction 2026-11-30.

### A05 — Slide 08 · iPhone Dynamic Island home screen
> Product photograph on pure black background, vertical 3:4. A gold-titanium iPhone standing upright, angled 10° toward camera. Screen shows a warm amber–orange gradient dusk wallpaper; Dynamic Island expanded as a Live Activity pill reading, in large clean type, "Home → Sandton" with "3 min · 4.2 km" beneath (short text only). Below: one row of generic glossy app icons (clock, maps, weather, generic camera) and a second row of generic icons — all colorful rounded squares with abstract glyphs and intentionally illegible labels, except one crimson rounded-square icon with a bold black droplet glyph. Soft studio rim light on the titanium frame, gentle reflection beneath, no other devices.

### A06 — Slide 11 · Standard vehicle render
> Studio render, 3/4 front view, on seamless near-black background. A compact white electric hatchback, smooth flush surfaces, black panoramic glass, black aero wheels. Livery: one single flowing crimson arc sweeping from front fender into the flank, and a small black droplet roundel centered on the front door. Matte-white clearcoat, single large softbox key + cool fill, subtle floor reflection, no other graphics, **no lettering**, no badges beyond roundel.

### A07 — Slide 11 · Comfort vehicle render
> Same studio setup and grade as A06. Vehicle: white electric people-mover / minivan silhouette (Staria-class), same crimson arc livery and black droplet roundel. 3/4 front view, identical lighting, **no lettering**.

### A08 — Slide 11 · Executive vehicle render
> Same studio setup and grade as A06. Vehicle: long-wheelbase white electric executive MPV/limousine silhouette, limousine-tinted black glass band, same crimson arc + black droplet roundel, lower stance. 3/4 front view, **no lettering**.

### A09 — Slide 12 · white donor van (isolated)
> Studio render, side 3/4 profile, seamless white background, soft contact shadow. White electric donor van (compact people-mover), black glass band, single crimson arc along the flank + black droplet roundel on sliding door, **no lettering**. Soft even lighting, gentle reflection, isolated subject for collage use. (Reused cropped on Slide 17 and Slide 18 as the pedestrian-free van.)

### A10 — Slide 13 (right) · in-car lifestyle photograph
> Photograph, vertical 3:4. Interior of a modern EV, daytime. A Black South African woman in her late twenties, natural hair wrapped low, sand-beige knit, seated in the front passenger seat, holding an iPhone at chest height with her right hand. Screen (minimal, oversized text): dark road view with "4 min" in large type and a small route line Home → Sandton. Warm window light from the left, cool-neutral interior materials (graphite + cream), shallow DOF, 35mm, authentic travel snapshot feel — slightly imperfect framing, not a staged studio shot. No small legible text.

### A11 — Slide 14 · stylized road hero (used inside both phones)
> Stylized 3D render, vertical 9:19.5 crop. Night city: a wide matte-black asphalt road receding to a vanishing point, faint cool-white lane markings, dark building silhouettes flanking both sides with sparse lit windows. Centered ahead: the rear three-quarter view of a white SANBS electric van, crimson tail arc subtly glowing (the only warm element). Volumetric haze, cinematic contrast, minimal geometry — graphic, not photoreal. No text, no signage, no license plates.

### A12 — Slide 15 · Apple Watch on garden table
> Photoreal photograph, landscape 16:10. An Apple Watch (titanium case, black sport band) lying face-up on a sunlit slatted wooden picnic table in a park. Background: out-of-focus lush green foliage and dappled light (donor-drive tent suggested far-left, out of focus). Golden late-morning sunlight, long soft shadows. Watch screen on, showing only: a huge white "12" with a tiny crimson progress arc and one word "DONATIONS" beneath — no other text. Macro-capable sharpness on the case, creamy bokeh, warm-but-graded-cool skin of the scene.

### A13 — Slide 16 · watch product shot (OPTIONAL — code-first recommended)
> If code-built faces fail: product photograph on seamless white, straight-on Apple Watch (space-black case, black band), screen showing only oversized 2–3 element content per face (list: "Listening…"; "arriving in 14 min / 4.2 km"; "Thandi M. / 12 · 640 km"; "Hey, Thandi. / 2 min"; "Arrives in 2:47 / Comfort"; "Confirm / 4.2 km"; "You arrived! / R0.00"). Generate one image per face; keep text huge and sparse. Grade: high-key white studio, soft shadow beneath.

### A14 — Slide 17 · carousel pod car (hero)
> Studio render, front 3/4, seamless white background. White spherical city-pod vehicle (rounded, cute-future, ~2 seats), full-width black glass band, tiny crimson arc low on the flanks + small black droplet roundel centred below the glass. Soft even lighting, gentle contact shadow, product-hero cleanliness. (Side "faded" cars = same render at 15% opacity, cropped, in build.) **No lettering.**

### A15 — Slide 17 · businessman cut-out (mockup #1 left)
> Editorial photograph, isolated on near-white seamless: a Black South African man in a navy suit and tie walking briskly with a slim laptop bag, shot from knee-up, body angled forward, blurred glass-tower background fully separable (shoot on white). Soft morning light, cool grade, natural skin tones. No text.

### A16 — Slide 17 · businesswoman cut-out (mockup #1 right)
> Same setup/series: a South African woman in a cream blazer and dark trousers walking toward camera holding a tote and a folded newspaper, knee-up, on white seamless, soft morning light, cool grade. No text.

### A17 — Slide 17 (bottom) · van at frame edge
> Reuse A09, cropped at torso height, placed bleeding off the bottom edge of the black page. No new generation.

### A18 — Slide 18 · Panel D curbside photograph
> Photograph, wide 16:10. A white SANBS donor van (A09 geometry) parked curbside on a Johannesburg street lined with glass office towers and plane trees, soft overcast light. A man in smart-casual (grey jacket, no tie) walks across the foreground toward the van carrying a small tote. Desaturated cool grade, cinematic contrast, slight film grain, no text, no license-plate characters legible.

### A19 — Slide 19 · story 1 (man with phone)
> Instagram-story photograph, vertical 9:16. Over-the-shoulder behind a Black South African man standing on a Sandton sidewalk; he holds a phone showing a crimson donor-ride screen (oversized "2 min" and a single crimson button — text large only). A white SANBS van (A09) pulls up at the curb ahead of him between glass towers. Cool grade, hard daylight, documentary feel, no other legible text.

### A20 — Slide 19 · story 2 (front view van)
> Instagram-story photograph, vertical 9:16. Head-on shot of a white SANBS donor van driving toward camera down a wide, tree-lined Johannesburg avenue; symmetry; tall towers converge behind it; motion held frozen (1/1000s), cool desaturated grade, no signage, no legible text anywhere.

### A21 — Slide 19 · story 3 (two parked vans)
> Instagram-story photograph, vertical 9:16. Two white SANBS donor vans parked nose-to-tail on an empty plaza outside a modern SANBS donor centre (generic glass façade, no signage text), late-afternoon light, long shadows, no people, cool grade, no lettering.

### A22 — Slide 20 · montage backdrop (OPTIONAL — CSS preferred)
> Abstract macro photograph: out-of-focus field of floating glossy black rounded-rectangle chips drifting over a deep crimson haze, extreme shallow DOF, specular streaks, no legible shapes/text. Used only as the blurred base of the widget collage; all widgets themselves are code-built and composited above it.

### A23 — Slide 20 · tote bag photo
> Editorial still life, square 1:1. Black canvas tote bag printed with a bold white lowercase "sanbs" and a single crimson arc sweeping below it (one-word print only), clipped to a chair back on a sunlit Johannesburg café patio; glass towers bokeh behind. Hard morning sun, deep shadows, cool grade, editorial texture.

### A24 — Slide 20 · collateral flat-lay
> Top-down flat-lay on charcoal linen, square 1:1. Items arranged on a strict diagonal grid: matte-black notebook with white droplet roundel embossed on cover; white letterhead printed with lowercase "sanbs ride" and small droplet; one black business card (white wordmark) and one white card (black wordmark + crimson arc); matte-black pen; key lanyard, black, with crimson droplet-shaped badge. Soft directional light, crisp shadows, premium print-finish, no other text.

### A25 — Slide 20 · welcome kit box
> Product photograph on near-black background, square 1:1. Open black rigid magnetic-closure box, lid leaned behind it printed inside with "sanbs ride" (lowercase white) and the line "Your ride, on us. Give blood. Save lives." (small, one line each). Inside, nestled in black silk: matte-black insulated tumbler with white "sanbs"; notebook with crimson arc; two cards (black/white). Single soft key from top-left, deep shadows, no other props.

### A26 — Slide 20 · stickers render
> Top-down studio photograph on white paper, 4:5. Three die-cut stickers arranged in a loose triangle: (1) large crimson circle sticker, black lowercase "sanbs" (one word only); (2) white circle sticker, black text "Your ride, on us." over "Give blood. Save lives." (two short lines); (3) black organic-blob sticker, thick crimson arc + one white dot. Slight paper texture, soft shadows, flat even light.

### A27 — Slides 01/02/03 · avatar (Thandi Mokoena — master avatar, reuse everywhere)
> Portrait headshot, circular-crop friendly, square 1:1. Black South African woman, late twenties, natural coiled hair in low puff, warm confident half-smile, neutral heather-grey tee, seamless mid-grey studio backdrop, soft key from 45° left, natural skin texture, no retouching artifacts. Consistent with every avatar reuse (Slides 02, 10, 12, 15, 16, 18 Panel C bubble, 20 chip).

### A28 — Slide 01 · (covered by A01) — no asset
### A29 — Slide 18 Panel A · testimonial avatar — Naledi Maseko
> Same portrait setup as A27: South African woman, mid-30s, short natural hair, denim shirt, green? no — soft terracotta top, warm smile, mid-grey seamless backdrop, identical lighting/grade for cast consistency.

### A30 / A31 / A32 / A33 — Slide 18 Panel C · five-avatar bubble set (plus A29)
> Same portrait setup/grade. A30: Black SA man, 20s, short fade, hoodie. A31: Indian SA woman, 40s, bob cut, blazer. A32: Coloured SA man, 50s, grey temples, knitwear. A33: Black SA woman, 30s, headwrap, earrings. Five bubbles total on Panel C = A29 + A30 + A31 + A32 + A33.

### A34 — Slide 12 · map snippet (SVG, not generated)
> Dark charcoal rounded-square, abstract street grid (no labels, no real street geometry), one crimson route polyline with slight corner rounding, crimson droplet start marker and white dot end marker. Drawn in SVG in build — do not generate.

**Asset count:** 30 generated/3D assets (A01–A07, A09–A16, A18–A26, A27, A29–A33 ≈ 28–31 images) + code-built UI (devices, maps, charts, tables, watch faces, flat graphics) + 1 SVG.

---

## SECTION D — Build & QA Notes (for post-approval)

- **Build order:** S01 → S04 screens first (approval gate), then 05–20 sequentially; asset generation batches by slide.
- **Fonts:** Manjari + Inter via Google Fonts (Manjari is on Google Fonts; Inter variable). Self-host or CDN in final build.
- **Crimson AA guardrails:** white type on crimson slabs/cards; black only on white/#9C9C92/#F2F2F2; crimson never on #0F0F0F for body copy (decorative/headline only).
- **Exclusion list (from design-spec.md Part 4) carries over unchanged**, with "Electric Green" read as "SANBS Crimson", plus: no pricing/tier semantics anywhere; no payment rails; no real third-party logos; no autonomous-vehicle claims in copy (SANBS Ride is driven by people — never claim driverless tech; renders may be futuristic in styling but copy stays driver-honest: "nearest ride", "your comfort ride is arriving").
- **Copy QA:** every headline re-checked against Section A5 parity ledger before build; every illegible-source string replaced per A3.
- **Legal line** (small print, Slide 20 or colophon only): `SANBS Ride — a concept for free donor transport.` — optional, only if desired.

**Approval gate:** do not generate or code Slides 01–04 until this brief is approved.

— End of brief.

---

## SECTION E — REAL ASSET INVENTORY & SLIDE MAPPING (added 2026-11-30, hard rollback)

**Context:** A full rollback was executed 2026-11-30 (pre-rollback tag: `pre-rollback-backup`). All drifted build code and every AI-generated asset for Slides 06–21 were deleted from disk (`slides/index.html`, `slides/deck.css`, `slides/assets/a04…a29`, `slides/exports/keynote-06…21.png`, `SANBS-Ride-Case-Study.pptx`). The deck now holds exactly five sections — Slide 01, Slide 02, Slide 03, Slide 04 (04A, DESIGN PROCESS four phases) and Slide 05 (04B, USER RESEARCH & KEY INSIGHTS, split from Pilo Slide 04) — with the 04A/04B split and all Slides 05–20 numbering unchanged.

**Standing rule (user, 2026-11-30):** real assets only. Do **not** generate app UI screens or logos. Embed the user's original SVGs via `<img>` / inline `<svg>` with `object-fit: contain`. Do **not** alter, redraw, recolor, crop or place badges/shadows/overlays on the original SVGs. The Pilo screenshots are layout reference only; SANBS crimson `#D91E36` remains the deck accent. Note: the original brand kit uses `#D42127` inside `06-icon-tile.svg` / `07-icon-micro.svg` / `11-palette.svg` / `12-sea-waves.svg` — embedded unaltered, never recolored to match the deck accent.

### E1. Inventory — every SVG on disk (12 in `figma/svg/`, the user's uploaded brand kit — canonical)

| File | viewBox | What it is | Background fit |
|---|---|---|---|
| `figma/svg/01-logo-lockup.svg` | 280×180 | Full lockup — black `ride` wordmark, crimson blood-drop tittle, red `SANBS` subline | light only |
| `figma/svg/02-logo-mark.svg` | 280×180 | Mark only — black `ride` + crimson drop tittle (no `SANBS` subline) | light only |
| `figma/svg/03-blood-drop.svg` | 70−1 33×43 | Standalone crimson blood-drop glyph (heart in bowl) | any |
| `figma/svg/04-submark.svg` | 121 138 154×38 | Red `SANBS` submark wordmark only | light only |
| `figma/svg/05-the-bowl.svg` | 3 135 99×45 | Crimson arc "bowl" (lockup component) | any |
| `figma/svg/06-icon-tile.svg` | 48×48 | **App icon tile** — crimson `#D42127` squircle (rx 11.3), white lockup | any (the app icon) |
| `figma/svg/07-icon-micro.svg` | 48×48 | Micro icon — crimson rounded square, white drop glyph | any |
| `figma/svg/08-icon-maskable.svg` | 48×48 | Maskable icon variant | any |
| `figma/svg/09-variants.svg` | 900×300 | Sheet: ink-on-light · white-on-black · white-on-crimson lockups side by side | "logo on all surfaces" slots (embed whole sheet — never crop panels) |
| `figma/svg/10-construction.svg` | 280×180 | Lockup on construction grid | construction/geometry slots |
| `figma/svg/11-palette.svg` | 760×120 | 9-swatch brand palette strip | FONTS & COLORS slides (embed whole strip) |
| `figma/svg/12-sea-waves.svg` | 2880×320 | Full-width red wave banner | merch/print/divider slots |

### E1b. Inventory — alternates in `SANBS•RIDES/public/brand/` (app-code assets; do not prefer over `figma/svg/`)

`sanbs-ride-icon.svg`, `sanbs-ride-icon-drop.svg`, `sanbs-ride-icon-maskable.svg`, `sanbs-ride-mark.svg`, `sanbs-ride-mark-ink.svg`, `sanbs-ride-mark-red.svg`, `sanbs-ride-mark-white.svg` (all-white mark — invisible on light backgrounds), plus `SANBS•RIDES/index.html` favicon references. Use only if the figma kit cannot express a slot.

### E2. App-screen SVGs — LOCATED on Google Drive (2026-11-30)

Folder `SANBS•RIDES/figma/donor-svg` export, Drive folder id `1QqvWq_smjj8BaIIpqHe0EL1EZICDAe0E`. These are the user's real app screens — generated 1:1 from the shipped Donor app source (`npm run build:figma:donor` from `SANBS•RIDES/`, layers match `AuthFlow.jsx` / `DonorApp.jsx` verbatim), **not** invented/AI renders. Canonical set = files dated 2026-11-29 07:47 / 08:42 (older 06:08 exports are superseded). Full index: `DONOR-SCREENS.md` (same folder; mirrored at `figma/DONOR-SCREENS.md`). Screen canvas is 390px wide (tall screens up to 390×1516).

| ID | Screen (flow section) | SVG file | Dimensions |
|---|---|---|---|
| D00 | All-screens overview sheet | `00-all-donor-screens.svg` | overview sheet |
| D01 | Splash (Auth) | `D01-splash.svg` | 390×844 |
| D02 | Sign In (Auth) | `D02-sign-in.svg` | 390×844 |
| D03 | Sign Up (Auth) | `D03-sign-up.svg` | 390×844 |
| D04 | Home · Ready to Book (cool facts & checklist) | `D04-home-welcome.svg` | 390×1516 |
| D05 | Home · Live Ride Telemetry | `D05-home-live-ride.svg` | 390×1114 |
| D06 | Book · Step 1 Where to? | `D06-book-where-to.svg` | 390×896 |
| D07 | Book · Step 1 Centre Picker open | `D07-book-centre-picker.svg` | 390×844 |
| D08 | Book · Step 2 Confirm Ride | `D08-book-confirm.svg` | 390×844 |
| D09 | Confirmation · Request Sent | `D09-confirmation.svg` | 390×844 |
| D10 | My Journey · Empty State | `D10-journey-empty.svg` | 390×844 |
| D11 | My Journey · Live Map | `D11-journey-live-map.svg` | 390×844 |
| D12 | My Journey · Expanded Trip Sheet | `D12-journey-expanded.svg` | 390×1210 |
| D13 | My Journey · Trip Complete | `D13-journey-completed.svg` | 390×844 |
| D14 | My Trips (receipts & filters) | `D14-trips.svg` | 390×844 |
| D15 | Profile & Settings | `D15-profile.svg` | 390×920 |
| D16 | Help & Transport Support | `D16-help-support.svg` | 390×844 |
| D17 | Modal · Edit Contact Details | `D17-modal-edit-profile.svg` | 390×844 |
| D18 | Modal · Change Pickup Location | `D18-modal-change-pickup.svg` | 390×844 |
| D19 | Modal · Report a Journey Issue | `D19-modal-report-issue.svg` | 390×844 |

Download per slide as its turn comes (they are ~3–21 KB each); embed **unaltered** (no overlays, badges, crops) via `<img>` with `object-fit: contain` inside code-built iPhone/watch frames. Note: donor app has **no vehicle-selection screen** — §B Slide 12's "VEHICLE SELECTION SCREEN" must be re-scoped to a real D-series screen (D06/D07 booking flow) or the brief copy re-pointed; confirm at that slide's turn.

### E3. Mapping — real SVGs into Slides 05–20 (04A/04B split kept; brief numbering unchanged; user directive 2026-11-30: rebuild S05–S08 first, then stop for mapping re-approval before S09)

Legend: ✅ mappable now · 🅱️ brand slot (06-icon-tile / variants / palette) · 📱 phone slot (D-series, pull on demand)

| Slide | Title (brief §B) | Mapping |
|---|---|---|
| 05 (04B) | USER RESEARCH & KEY INSIGHTS | ✅ rebuilt from scratch per §B (code-built; 68/54/3-of-5 stats, 3 quote cards, crimson bar) — no asset slots |
| 06 | PROBLEM DEFINITION | ✅ code-built only: pill, headline, 2.3x / 41% stats, crimson 2-cell panel, HOW MIGHT WE pill, crimson button. No image assets (exact element parity with Pilo 05) |
| 07 | COMPETITIVE ANALYSIS | ✅ code-built: pills, Uber/Bolt/Waymo/sanbs ride table, 3 dark cards. `03-blood-drop.svg` as the sanbs ride row glyph allowed (unaltered) |
| 08 | DESIGN PROCESS (wordmark blowout) | 🅱️ full-bleed crimson #D91E36 exception; pill + giant hollow `sanbs ride` (code-built type). `06-icon-tile.svg` NOT used (would break element parity) unless user explicitly wants it on this slide — user labelled the crimson blowout "Slide 07"; flagged for user confirmation at its turn |
| 09 | BRAND SYSTEM / APP ICON / COLOR | 🅱️ `06-icon-tile.svg` in APP ICON panel (unaltered) · APP STORE CARD panel · 🅱️ `09-variants.svg` whole sheet as "on black / on crimson" strip · 🅱️ `11-palette.svg` strip · DYNAMIC ISLAND phone — user's device render, else code-built bezel with `06-icon-tile.svg` on screen · **the black "1" badge is NOT placed on the tile** (2026-11-30 directive): badge = separate code-built panel element next to the icon |
| 10 | FONTS & COLORS | 🅱️ `11-palette.svg` strip + Manjari/Inter specimens (code-built type) |
| 11 | APP PRESENTATION | 📱 `D04-home-welcome.svg` (390×1516, tall) in code-built iPhone frame; ⛔ confirm vs `D05-home-live-ride.svg` at build turn — §B copy implies the booking "welcome/home" screen |
| 12 | VEHICLE SELECTION SCREEN | 📱 re-scope: no vehicle-selection screen exists in D-series — use `D06-book-where-to.svg` or `D07-book-centre-picker.svg` (booking funnel) and re-point §B S12 copy to the booking step; user to confirm at its turn |
| 13 | ROUTE SELECTION / CAR ARRIVING collage | 📱 `D06-book-where-to.svg` + `D11-journey-live-map.svg` (or `D12-journey-expanded.svg`) in two frames; map panel code-built (crimson polyline) |
| 14 | DONORPASS / ACTIVE RIDE split | 📱 `D05-home-live-ride.svg` (live telemetry) + `D13-journey-completed.svg`; DONORPASS pill is UI chrome (code-built) |
| 15 | VEHICLE SELECTION (white) | 📱 re-scope with S12 → `D08-book-confirm.svg` (confirm ride, R0.00) white-page variant |
| 16 | Watch hero (photo-led) | ⛔ no photo asset anymore (AI generation banned) — user to supply a photo or approve a type/icon-led layout; watch frame code-built with `07-icon-micro.svg` |
| 17 | APPLE WATCH APP | 📱 D-series has no watch screens — watch UI stays code-built (banned to fake-generate); `07-icon-micro.svg` on watch face |
| 18 | WEBSITE | 📱 no web screenshots in D-series — `01-logo-lockup.svg` (ink) / white-on-crimson panel from `09-variants.svg` inside code-built browser frame; site UI copy code-built per §B |
| 19 | WEBSITE SECTIONS | 🟰 same approach as S18; `12-sea-waves.svg` as section divider allowed (unaltered) |
| 20 | STORIES EXAMPLE | 📱 no story screenshots — story frame code-built; `sanbsride ✓` handle; merch/print slot may embed `12-sea-waves.svg` + `03-blood-drop.svg` |

### E4. Locked export spec (user, 2026-11-30) — supersedes the old fixed-938 stages

- **All slides fill the horizontal frame edge to edge** (no black side gutters, no letterboxing); viewer scales `.stage` to `100vw` with variable height.
- **PNG exports: one locked width — `1600 px`** (`slides/render-slides.cjs`, `LOCKED_WIDTH = 1600`); **height varies per reference ratio** (S01 1600×1185 ← 932×690 ref, etc.). PNGs land in Drive `CASE STUDY WIP 2/SLIDES/` as `slide-NN.png` (approved only).
- Previews for approval are JPGs shared in chat (`--jpg`), never uploaded pre-approval.
- Workflow (user, verbatim intent): start again from Slide 01; one slide at a time; show the preview; user approves ("AWE"); on approval, upload that slide's PNG to `CASE STUDY WIP 2/SLIDES/` **while starting the next slide**; only after **all** slides approved create the editable Keynote and PDF (Keynote = editable file in `CASE STUDY WIP 2/Keynote/`; PDF = vector export in `CASE STUDY WIP 2/PDF/`) — never editable-by-raster.
- Drive: `CASE STUDY WIP 2` (folder id `1NGDnkv-X35AZOkCWbx8rGS5sVxSo078E`) with `Keynote` (`1iJK57UTm7O-XJEIFfXaQp4fisDvAgfM3`), `PDF` (`1h98ejhzhXRLToHKVUX3OSSdbRCZsIywg`), `SLIDES` (`1DtLu4mn6Jiy0J2l2ORyUgojfHJF5lGzP`). 2026-11-30 sync: old `SANBS Ride — Case Study (Slides 01–21)` folder — `index.html (live deck)` + `keynote-06…21.png` trashed (recoverable); `keynote-01…05.png`, all five `.pptx` keys, Acceptance Reviews, Creative Brief (locked), Pilo Reference Audit kept as history.

**Kept slides' logo updates (Step 1, done 2026-11-30):** 01 (notification app icon → `06-icon-tile.svg`), 03 (voice panel mark → `06-icon-tile.svg`), 04/04A (brand moment → `06-icon-tile.svg`, was drawn drop+wordmark), 02 unchanged besides rollback (code-built home screen locked; its `sanbs ride` text wordmarks are Manjari type, not placeholder art), 05/04B has no logo slot.

**Order of work after inventory approval:** rebuild S06 → S07 → S08 one slide at a time (approval = "AWE" per slide; on "AWE", sync that slide's JPG/exports to Google Drive while starting the next), then present §E mapping for the S09+ batch. Slide 09 is off-limits until the mapping + S05–08 are approved.
