# SANBS Ride — Slide 14 · Acceptance Review
**Branch:** `arena/60a22d33-sanbsride` · **Date:** 2026-11-30 · **Status:** S14 built & audited, awaiting approval · build gate holds at slide 14
**Evidence:** `node slides/render-audit.cjs` → `/tmp/audit-014.png`; `node slides/export-keynote.cjs` → 14 × 3072×1728 PNG; `python3 slides/build-keynote-pptx.py` → `slides/exports/SANBS-Ride-Case-Study.pptx` (14 slides)
**New generated asset:** `a10-in-car-thandi.jpg` — in-car lifestyle photo, vertical 3:4, phone screen on with abstract dark road view only (zero baked-in text) — matches brief §C A10.

## Legend
✅ done & verified · ⚠️ done with flag · ❌ not done

## H. Slide 14 — DONORPASS SCREEN / ACTIVE RIDE (2026-11-30)
| # | Ask | Verdict | Evidence |
|---|-----|---------|----------|
| H1 | Two tall rounded portrait panels on #0F0F0F page; Dribbble chrome top-left of left panel | ✅ | Stage 938 × 740 · left panel #16161A (radius 22) · chrome `More Like This` / `Save` / `Permalink`, dark platform styling |
| H2 | Left panel — pill + iPhone: black hero half | ✅ | Pill `DONORPASS SCREEN` · white circular back button · crimson pill `DONORPASS Member` (black crown glyph) · white display type **Donor Pass** · gray line `No cost. No barriers.` |
| H3 | White drawer — `Choose your tier.` + 3 rows all "Free" | ✅ | Bronze `1–4 donations · Standard perks` · **Silver (active, black row, "Free" crimson)** `5–11 donations · Priority booking · All vehicles` · Gold `12+ donations · Executive rides · Family pickups` · CTA crimson `Join DONORPASS` (white text) |
| H4 | Micro-caps 3-line caption bottom-left (verbatim) | ✅ | `DARK HERO SETS THE TONE; WHITE DRAWER BELOW` / `KEEPS DECISION CLEAN AND SCANNABLE. ONE` / `ACTIVE TIER, ONE CRIMSON BUTTON. NO TRICKS.` |
| H5 | Right panel — full-bleed A10 photo | ✅ | `assets/a10-in-car-thandi.jpg`, `object-fit: cover`, radius-22 panel overflow hidden · pill `ACTIVE RIDE` (glass) top-left |
| H6 | In-photo phone screen: dark road view + white back button + ETA + route + stats | ✅ | **Code-built overlay composited on the screen quad** (measured in px, `rotate(-0.5deg)`): back circle · `ARRIVING IN` · **4 min** · `Home → Sandton` · `98% · 52 km/h · 4.2 km` — brief-consistent with S15's `98% Charge · 52 km/h · 4.2 km` |
| H7 | Black floating pill bottom-left on photo | ✅ | `Heading to Sandton` + **72%** + crimson progress bar (track #2C2C2C, fill crimson, radius 999) |
| H8 | Element-count parity vs brief | ✅ | Left: 1 pill · 1 phone (2 zones) · 3 rows · 1 CTA · 1 caption · 3 chrome buttons · Right: 1 pill · 1 photo · 1 floating pill — zero invented elements |
| H9 | Flat elsewhere; crimson as accent only | ✅ | Crimson: DONORPASS pill · active tier's Free label · CTA · progress bar · droplet-free. No shadows on flat surfaces |

## Flags
1. **Overlay plane** — the code-built UI sits on a measured screen quad (rotate −0.5°); verified pixel-locked via zoomed crops (`/tmp/s14-overlay3.png`). If the photo is ever regenerated with a different phone angle, the overlay coordinates must be re-measured.
2. **Stats string** — brief writes stats as `98 / 52 / 4.2`; rendered as `98% · 52 km/h · 4.2 km` to match the S15 canonical meaning (charge % / speed / distance). Say the word if you want the bare `98 / 52 / 4.2` instead.
