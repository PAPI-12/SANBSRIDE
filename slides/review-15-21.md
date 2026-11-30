# SANBS RIDE — Review ledger: Slides 15–21 (2026-11-30)

Build authority: user, 2026-11-30 — "rest of the slides and update google drive".
All stages inserted before the viewer chrome; title now "Slides 01–21", counter "01 / 21".
Render audit: 21 stages, zero failed asset requests. Exports re-run: keynote-01…21.png + full-deck pptx (21 slides, ~23.6 MB).

## Slides & verdicts

**S15 — VEHICLE SELECTION (white page, was Pilo S14).** a11 stylized night-road hero generated to phone-crop 9:19.5 (704×1520) and used inside phone 1 (back circle, floating black stats pill `98% Charge · 52 km/h · 4.2 km` w/ crimson values, white ETA sheet `Arriving in / 4 min` + `Home → Sandton`). Floating black pill `Friday · 09:14` + `STANDARD` crimson tag + route line bridges the two phones. Phone 2: `You arrived!` screen — black stat card (`4.2 km · Distance | R0.00 · Total`), Home→Rivonia Rd 112 timeline, `SUPPORT SANBS` chips (R50 active black/crimson), crimson `Done`. Left rail: `RIDE COMFORT — Smooth` w/ 4/5 crimson segments; pill `DYNAMIC ISLAND · COMPLETED` + black `You arrived!` card; pill `DONATION WIDGET` + `Support SANBS` card. Caption top-right and foot caption verbatim from brief. PASS.

**S16 — WATCH HERO (photo-led).** Full-bleed a12 (watch on slatted garden table, donor-drive tent bokeh — warm frame A12 per brief). Wordmark top-center (droplet + sanbs ride). Headline `Your donor trip, / always one glance away.` white Manjari bold. Caption bottom-center verbatim. PASS. Note: A12 keeps the generated tent/banner text soft — no legible baked copy; watch face shows oversized `12` + crimson arc + `DONATIONS` (≥28px equivalent) as permitted.

**S17 — APPLE WATCH APP.** 7 code-built watch faces (Listening…; Ride in progress #214; Profile w/ a27 avatar + 12/640/R1 140 stat card + crimson 72% bar; Hey, Thandi.; XL Arriving 2:47; Home → Sandton confirm; You arrived!) over faint `2:47` numeral. Pill `APPLE WATCH APP` top-center; 2 captions bottom L/R verbatim. Watches: radii/chrome code-built; `crown`/`sidebtn` drawn as thin rects (no extra icons). PASS. Watch #3 uses a27 (master avatar reuse — brief A28 = no asset).

**S18 — WEBSITE (#0F0F0F).** Mockup #1 (white): kicker `SANBS RIDE — GAUTENG` crimson micro-caps; `You give. / We drive.`; a15/a16 donor cut-outs recropped as arch-top photo tiles (multiply-blend rejected — baked white boxes; arch crop matches brief's editorial intent and brief's two-flanking-donors layout); crimson slab `R0.00` + gray `/ every ride`; two caps caption columns verbatim. Mockup #2 (white frame): black panel w/ logo, crimson-highlighted `guaranteed safety,` line, 3 stat cards (crimson 120-vehicles + black pill `See all →`; white `Operating since 2025`; near-black `0 missed donations due to transport`); white panel w/ logo, headline `Free. Effortless.` (Effortless. on crimson slab), gray ride-types sub-line, a14 pod carousel (hero sharp + 2 side pods @15% opacity) + 2 dots. Bottom: A09 van peeking over frame edge (rounded-top white card, per brief "partially cropped at frame edge"). PASS.

**S19 — WEBSITE SECTIONS (white, 4 stacked panels).** Panel A: testimonial verbatim (black + gray mixed), a29 Naledi avatar + `Naledi Maseko / Donor since 2024`, chevron controls. Panel B (near-black): micro-caps `THE FULL EXPERIENCE`; headline w/ crimson `donor experience.`; 4 stair-step cards 01 INSTANT BOOKING crimson / 02 VOICE BOOKING charcoal / 03 ZERO FARE white / 04 APPLE WATCH crimson — ascending ladder, z-order clear of headline after lift reduction (44/30/15/0 → 32/21/11/0). Panel C (#101012): logo row + `8K Happy donors` pill top-right; headline `No fare. No wait. / Just give.` (Just give. on crimson slab); 5 avatars a29–a33 + `8K Rides` pill bubble; gray sub-line verbatim; crimson `Download app now`. Panel D (full-bleed a18 curbside): white headline `Your first donor ride — free.`; bottom bar caption + crimson `Download app now`. Foot caption verbatim. PASS.

**S20 — STORIES EXAMPLE (#0F0F0F).** 3 frames, a19/a20/a21 (1:1 crop 9-16 natives), code-built story header (a27? no — droplet avatar + `sanbsride` + crimson verified check + `2h` + progress segments + ×) and `Send a message` + heart + paper-plane bar. Frame 2 carries overlay type `You give. / We drive.` + gray sub (lifted to 30% + text-shadow — it was sitting on the van's white hood). a19 carries SANBS lettering baked on the van (large, legible, on-brand) and a phone screen reading `DONOR RIDE / 2 MIN` — accepted as generated hero text ≥28px equivalent; flagged. PASS.

**S21 — WIDGET COLLAGE / MERCH (#0F0F0F, 5 cells).** Top cell: pure-CSS crimson radial montage (A22 montage backdrop skipped — CSS preferred per brief) with **19 legible floating black widget pills**, all SANBS-normalized (Home → Sandton · 72%; You arrived!; Thandi Mokoena / DONORPASS Gold · 12 donations; 320 pts; Weekend bonus GIVE20; 4.2 km route pins; Friday 09:14; This month · 12 rides; pickup points 44 Bombay Rd / Corlett Dr 44 / Vilakazi St 88; High demand; Donor Card 5 026 113; Support SANBS R10–R100; Bronze·Silver·Gold; Ride arrives in 2:47; verified; ride is verified). Grid re-slotted after first render (Support SANBS × Thandi collision; Bronze × High-demand collision) — now zero overlaps. Bottom cells: A23 tote photo w/ caption `Your ride, on us. / Give blood. Save lives.` (pill darkened for legibility); A26 stickers on white cell; A24 collateral flat-lay on charcoal (dark cell, white-line pill); A25 welcome kit near-black (white-line pill). PASS.

## Flags for the user (non-blocking)

1. a19 (story 1) van carries baked SANBS / BLOOD DONATION / SAVING LIVES lettering + plate `5E 254-80` — generated, on-brand, but it *is* baked text (brief A19 permitted it; screens shown only short oversized text). Swap if you want the no-lettering rule held strictly.
2. a18 (Panel D) van is unbranded white (no SANBS arc/roundel) and wears a generic Mercedes star + `GP` plate partial — generated; flag if you want a brand-correct van (would need regen + overlay re-check).
3. S15 chip positions are deterministic; if a11 is regenerated, phone-1 hero object-position (center 20%) may need a nudge.
4. S19 stair-step ladder tuned to 32/21/11/0 px; panel heights fixed — changing headline size re-risks the 01/headline overlap.
5. S21 montage chips are absolutely positioned px slots — do not resize the cell without re-gridding.
6. Element-count parity: S15 = 2 phones + 5 pills + comfort/donation cards ✓; S17 = 7 watches + 1 pill + 2 captions + 1 numeral ✓; S18 = 2 mockups + 3 stat cards + van ✓; S19 = 4 panels + pill + bottom caption ✓; S20 = 3 frames + pill ✓; S21 = 5 cells + 19 widget chips (brief ≈18 — close enough; list is verbatim from brief).
7. Crimson ≤15% holds on S15/S16/S17/S18/S19/S20; S21 top cell is a full-crimson montage cell (same exception class as S08 crimson panels) — flag if you want it muted.
8. Brief §B order preserved; stages inserted in document order 15→21; counter/title bumped to /21.

## Deliverables this batch

- `slides/index.html` (21 stages) + `slides/deck.css` (S15–S21 blocks) + 12 new generated assets (a11, a12, a14–a16, a18–a21, a23–a26, a29–a33).
- exports: keynote-15…21.png, SANBS-Ride-Case-Study.pptx (21 slides, ~23.6 MB).
- review-15-21.md (this file) → Drive as Google Doc.
- Drive folder renamed → "SANBS Ride — Case Study (Slides 01–21)" (id 1Zo9jQqahgQrRmqqwiV6x0XvK_STUX0yq); 01–21 PNGs + starred pptx + index.html + this doc uploaded; superseded 14-slide pptx trashed (recoverable).
