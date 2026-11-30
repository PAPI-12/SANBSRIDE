# SANBS Ride — Slides 01–05 · Acceptance Review
**Branch:** `arena/60a22d33-sanbsride` · **Date:** 2026-11-30 · **Status:** S01 ✓ AWE · S02 ✓ AWE (locked) · S03 ✓ AWE (locked 2026-11-30 11:21) · S04–S05 pending
**Evidence:** `node slides/render-audit.cjs` → `/tmp/audit-01…05.png`; keynote exports → `slides/exports/`

## Legend
✅ done & verified · ⚠️ done with flag · ❌ not done

## A. Round-2 corrections (2026-11-30, backlog items)
| # | Ask | Verdict | Evidence |
|---|-----|---------|----------|
| A1 | S02 must show the SANBS Ride **home screen** (not just “Good morning”) | ✅ | Status bar 9:41 + Dynamic Island · “Good morning, Thandi” + crimson TM avatar · `Today's suggestion` + **Sandton Donor Centre · 4.2 km** (added this round) · dark map card, crimson route, crimson droplet marker, `Confirm` pill · crimson `Book a ride` / `Nearest ride 2 min away` card · `12 Donations` + black `320 pts Donor Points` pill · 4-icon tab bar, home crimson |
| A2 | S03 photo → **elderly lady in Soweto requesting a ride** | ✅ | `assets/a03-gogo-ride.jpg` — gogo in Orlando West, Soweto; pill `LOCATION SELECT SCREEN` |
| A3 | 3D “listening” object rejected (orb) — flat code-built visual only | ✅ | Orb deleted; see B4 for the final Listening treatment (blood-drop) |
| A4 | S04 must use the **SANBS Ride logo**, not a bare app icon | ✅ | Logo lockup top-center (solid blood-drop + lowercase Manjari Bold `sanbs ride`) |
| A5 | **S04 split in two** — S04 process-only, new research slide | ✅ | S04 = process; new S05 = `USER RESEARCH` / `KEY INSIGHTS` |

## B. Round-3 corrections (2026-11-30, this round)
| # | Ask | Verdict | Evidence |
|---|-----|---------|----------|
| B1 | Slide 04 had too much negative space — fill it properly | ✅ | Frame kept (938×800); logo lowered, headline 36 px, pill repositioned, 5 cards re-staggered edge-to-edge (per your answer "keep frame, spread content") |
| B2 | S04 “location icon” in the middle → replaced by **SANBS Ride logo**, same position | ✅ | Pin-look mark (droplet with pin hole) replaced by solid flat blood-drop + wordmark; position unchanged (top-center) |
| B3 | “Content on slide is missing” — S05 must show the research content **exactly as it was on Slide 04** | ✅ | S05 carries the identical inventory, order and copy: `USER RESEARCH` pill · headline · sub-line · 68%/54%/3 of 5 · `METHODS USED` row · `KEY INSIGHTS` pill · 3 quote cards (Pain Point / Behavioral Insight / UX Finding) · full-width crimson bar |
| B4 | **No negative space on slide 05 — fill it** | ✅ (revised) | You then flagged slide 05 differed from the ref and the previous 04 slide. Resolution: restored the pre-split type scale exactly (headline 42 px, stats 31 px, quotes 11 px, cards 172 px @ 96/282/468) **and** cropped the canvas to the content (800 → 726 px), so the frame ends just below the crimson bar — no dead space, same proportions as the ref |
| B5 | Slide 03 — **blood-drop as the Listening icon** | ✅ | Waveform removed; single solid crimson droplet above `Listening...` with subtle scale pulse (no glow, no 3D object) |
| B8 | Slide 03 — **in-photo Where to? screen** (brief §B) | ✅ | Code-built screen art (`s03-whereto-screen.html` → `rasterize-s03-whereto.cjs` → `composite-a03-whereto.py`) composited onto the photo glass plane (measured quad TL(447,650) TR(514,650) BR(514,800) BL(447,800)); thumb re-pasted over the art so the finger occludes the screen; approved A03 photo otherwise untouched; `Where to?` reads at 100%, Continue half-hidden by the thumb (realistic). Art = brief's listed elements only — `Where to?` · `Current location` · `Where are you going?` · Recent places `Work`/`Home`/`Centre` · crimson `Continue`. NOT the D06 SVG — brief E2 maps D06 to the booking-funnel slides (12/13/15). **Verdict AWE 2026-11-30; Drive `1RfCApLf1FxLQZnek2xGb7u_SF2LgNW2W`. Known trade-off accepted:** screen is ~67×150px in the approved photo — structure reads, fine print does not; legible at S02 grade would require reframing/regenerating the photo. |
| B6 | Slide 02 — use the **Home booking screen**, mocked up perfectly and clean; copy too small; mockup looked poor | ✅ (revised) | Two-layer screen (near-black mask frame + off-white UI, radius-matched to glass) projectively mapped with measured `matrix3d()`; all four corners pixel-verified; map redrawn cleaner; `Sandton Donor Centre · 4.2 km` chip added; marker can never clip; bezel border reads as a real iPhone. Second pass: see B7 |

| B7 | Slide 02 — copy too small to read; mockup looked unprofessional | ✅ | All type scaled up ~15–30% (headline 38 px, rewards 320 pts 34 px, safety card 13.5 px, micro-caps 8.1 px, in-phone UI: hello 32 px / stats 20 px / Book a ride 17.5 px); photo re-graded (brightness/contrast/saturation) to kill the muddy look; soft screen-light glow added behind the phone; float cards widened |

## C. Keynote
| # | Ask | Verdict | Evidence |
|---|-----|---------|----------|
| C1 | “Show this as a keynote” | ✅ | Keynote mode in `slides/index.html`: **Present** button, `P`/`F`/`Esc`, Fullscreen API, all chrome hidden, `←` `→` `Space` `PgUp/PgDn` `Home` `End`, clicker clicks (right = next / left = previous), dissolve-zoom transition, cursor auto-hide, `prefers-reduced-motion` respected |
| C2 | “Add the keynote export step” | ✅ | `node slides/export-keynote.cjs` → 5 × 3072×1728 PNG → `python3 slides/build-keynote-pptx.py` → **`slides/exports/SANBS-Ride-Case-Study.pptx`** (16:9, 5 slides, 7.5 MB). Opens natively in Keynote (File → Open) or PowerPoint. One fix applied during verification: exporter now sets the scale itself (internal fit logic could not be reused); re-verified slide 02 end-to-end |

## D. Standing rules & brief canon
| # | Requirement | Verdict |
|---|-------------|---------|
| D1 | Zero baked-in text in generated assets; all device/UI copy code-built | ✅ map labels/pins are inline SVG + HTML; photos contain no legible text |
| D2 | All type & UI code-built HTML/CSS/SVG; fonts self-hosted (Manjari + Inter) | ✅ |
| D3 | Element-count parity vs Pilo reference (per brief A6) | ✅ S01: pill·headline·photo·wordmark·micro·pill-btn·notif-card · S02: 2 pills·wordmark·headline·2 float cards·micro · S03: 2 panels·2 pills·drop·2 texts·input · S04: lockup·headline·pill·5 cards · S05: 2 pills·headline·sub·3 stats·3 quotes·methods·bar — **zero invented elements** |
| D4 | ≤15% crimson per frame (white-on-crimson slabs excepted) | ✅ S03 photo's cardigan is photographic, not UI accent; S04 crimson cards = slab exception |
| D5 | No drop shadows on flat cards; no decorative blobs | ✅ all surfaces flat, zero shadows |
| D6 | S01 colour runs verbatim per brief (`the friction of` · `Not like` · `transport.` gray; `Like the obvious next step.` crimson; `R0 RIDE DESIGN` caps slab) | ✅ fixed this round |
| D7 | Canon: Thandi Mokoena · DONORPASS · 12 donations · 320 pts · R0.00 · Sandton 4.2 km | ✅ S02 shows 12 Donations · 320 pts · "Sandton Donor Centre · 4.2 km"; R0.00 first appears on the vehicle/payment screens (S11–S13) by design |
| D8 | Build order gated — nothing past Slide 05 | ✅ only S01–S05 exist; slides 06–21 untouched |
| D9 | Brief renumbered to 21 slides after the S04/S05 split | ✅ done in `sanbs-ride-brief.md` |

## E. Flags — your call before I proceed
1. ~~**S03 in-photo screen.**~~ **RESOLVED 2026-11-30 (AWE):** screen built per brief and composited into the approved photo's glass (see B8). Note the brief §B line ~370 still names a seven-bar waveform for the right panel while B5 removed it on your instruction — B5 stands (see B8); flagged, not swapped.
2. **Rewards-line copy.** Slide-02 inventory says `180 pts to R100 voucher`; §A3 canon says `180 pts to R100 grocery voucher`. Kept slide-02 wording. Say which string is canonical.
3. **"effortless" colour run** in S04 headline — brief notes both "stays white" and "gray on final line". Kept the treatment you already approved (final line gray).
4. **S02 screen plane** is a measured approximation (±1–2 px). Verified corner-by-corner; if you ever see a white sliver on your display, it's the matrix — nudgeable.
5. **Letterboxing.** Keynote exports of the portrait S02 and wide S03/04/05 letterbox on the 16:9 canvas — inherent to mixed-aspect stages, not a defect.
