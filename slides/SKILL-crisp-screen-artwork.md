# Skill — Crisp screen artwork inside photo composites

Use when embedding a real UI/screen SVG (or raster) into a photographed device
(over-the-shoulder phone shots, laptop desks, watch scenes) such that the screen
stays **tack-sharp at deck/print distance with zero pixelation**. Companion to
the S02 pipeline (`slides/composite-ots5d11.py`); reusable for any photo x art job.

## The one rule (researched 2026-11-30)

**Artwork on a screen is MINIFIED, not magnified.** Shrinking a 1560×3376
screenshot onto a ~110×190px quad is a 14:1 downsample. OpenCV's
`warpPerspective` does **not** area-average — sampling the full-res source at
minified footprints turns body text into aliasing noise. Fix: **area-average the
art down to ~3× the destination footprint in linear light BEFORE the warp**,
then warp once with LANCZOS4. This is mipmap theory (Akenine-Möller silmap paper,
GameDev text-minification notes, Photoshop "Bicubic Smoother" for downscales).

SR/AI upscalers are for the opposite problem (enlarging). Do **not** run them on
minified UI art — they hallucinate glyphs (Real-ESRGAN "might distort the text",
SUPIR "generates wrong characters"; 4x-UltraSharp is only for *enlarging* small
flat UI/logos). ML SR for the photographic base is also a net negative on an
AI-generated photo: invents texture we didn't approve. Deterministic resampling
wins for pitch-critical real assets. ("Real assets only / SVGs unaltered" stands.)

## Pipeline (this repo, proven on S02 / D11 Live Map)

1. **Rasterize the SVG once, huge.** Browser + `file://` temp html (never
   `page.setContent` — `file://` font URLs get blocked), deviceScaleFactor 4–6,
   deck's self-hosted fonts via @font-face. See `slides/rasterize-d11.cjs`.
   Keep EVERYTHING from that render — no re-typesetting, no cropping.
2. **Measure the glass, don't eyeball it.** Upscale the photo 3×, dense red grid
   crops with axis labels, edge-line fits (glass side edges converge slightly —
   it's perspective, not rotation). Output = 4 corner points TL/TR/BR/BL +
   rounded-quad radius + camera-slot rect + thumb boundary polyline. (S02:
   TL 929.2,253.6 · TR 1012.7,261.5 · BR 980.2,445.0 · BL 891.1,436.2, r≈12.5.)
3. **Work at 2× the photo** (`UP=2`, LANCZOS upscale, denoise h≈2.2, photo-level
   unsharp sigma≈1.7 / −0.14). All quad/mask/slot/occluder coordinates ×2.
4. **Minify the art in linear light:** footprint = quad edge lengths ×3
   (SS=3) → `cv2.resize(art**2.2, (fw,fh), INTER_AREA)**(1/2.2)` → single
   `warpPerspective(INTER_LANCZOS4)`. Never warp the raw 4× raster straight onto
   the quad. (This was the whole pixelation fix — everything else was already in
   place.)
5. **Rounded-quad mask** via corner arcs, supersample 4× (8× effective at 2×),
   INTER_AREA down + 1.4px gaussian.
6. **Seat the art in the scene's light:** modulate by the photo's glass luminance
   (low = dark upper glass, high = bright reflection): art ×(0.94 + 0.24·L);
   gentle S-curve `np.clip((art-.5)*1.09 + .515, 0, 1)` + gamma 0.97 to lift dark
   UI; warm tint [1.03, .99, .94] for golden-hour interiors; unsharp
   `art*1.26 − blur(art,1.8)*0.26`.
7. **Re-draw occluding hardware over the art:** camera slot (black pill) + lens
   glint — the art must live *under* the notch like a real screen.
8. **Soft occluder for in-front fingers/thumb:** photo-derived warm-dominance
   mask (`clip((R−B+10)/26)` on 0–255 values) + geometric ramp to the LEFT of the
   measured flesh boundary (~12–24px falloff, covers the thumb's dark shadow
   crescent) → gaussian 1.4–2.8px → re-stamp the photo over the art. **No hard
   diagonal masks** — that was rejected once already.
9. **Export losslessly down one step:** compose at 2×, then render the deck at
   `deviceScaleFactor: 2` (`node render-slides.cjs --ss N`) and downscale with
   PIL LANCZOS to LOCKED_WIDTH (1600). Never ship the raw 2× (bloat) and never
   DSF-1-upscale (soft edges).
10. **Absolute rule:** the art SVG/PNG itself is never edited, and locked
    placements (quad, zoom, content positions) don't move in quality passes.

## Tools checked 2026-11-30 (allowed hosts only: github.com, codeload.github.com,
api.github.com, registry.npmjs.org, pypi.org, files.pythonhosted.org)

| Tool | Verdict |
|---|---|
| OpenCV INTER_AREA + LANCZOS warp | ✅ the actual fix (deterministic, unaltered art) |
| PIL LANCZOS + DSF2 render | ✅ final resample chain |
| opencv-contrib dnn_superres | ❌ not in headless build; model zoo tarball too big; not needed (art is minified) |
| realesrgan / basicsr (pip, 3 MB) | ❌ weights download from github releases (blocked/404); hallucinates text |
| waifu2x (pip, 105 MB) | ❌ `chainer` fails to build on py3.11 |
| super-resolution (pip) | ❌ requires tensorflow(-cpu); SR-for-minification misuse anyway |
| 4x-UltraSharp / x4plus | ❌ magnification models; hallucinate glyphs; weights unreachable |

If a future slide needs ENLARGEMENT of a small UI element, test 4x-UltraSharp-class
weights when network allows, on a copy only, and eyeball glyph integrity at 100% —
never for minified screen art.

## Readability at minification (when "small but legible" is required)

Area-averaging makes minified UI *clean*, not *readable* — ~7px Inter glyphs never
read at deck distance. Levers, in order of legitimacy (all keep art unaltered):

1. **Crop-zoom the art's viewport (pinch-zoom semantics).** A map screen shown
   zoomed-in is a real usage state. Cut the art to the essential region (S02:
   y 330→844 of 844 — keeps car puck, route, origin dot, Live pill, Trip details
   sheet; drops top chrome/compass/zoom capsule that would never read anyway).
   Magnification = 844/514 ≈ 1.64×; no imagined pixels, no redrawn glyphs.
2. **Keep critical elements out from under the camera slot.** The island occludes
   glass-top art by design — never let the key element (puck) sit at glass
   fraction <15%. Pick the crop window so the hero element clears the slot.
3. **Raise photo zoom (Z) with an anchored origin.** At Z=1.65 the window keeps
   tower + gantry + phone + road (check: window must contain tower AND phone).
   Re-place any contents the bigger phone collides with (S02: DONOR POINTS card
   moved to mid-left over the dark interior when the phone grew).
4. **Boost tiny-stroke contrast** in the art seat (S-curve + gamma 0.97, unsharp
   1.34/−0.34 at 2×) — helps 9px glyphs, zero hallucination.
5. **Verify at 100% of the final locked-width PNG**, not at zoom — if a word
   needs squinting, the slide fails. Target ≥9–10px cap-height for key labels.

ML super-resolution is NOT one of the levers for this job (hallucinates glyphs;
see tool audit above).

## Failure modes seen & fixed

- Hard diagonal thumb edge → photo-derived soft warm-dominance mask + blur.
- Art washed out → raise seat floor (0.82→0.94), add S-curve/gamma, unsharp.
- Art turned to noise on shrink → **linear-light INTER_AREA prefilter (the fix)**.
- Slot buried under art → re-draw slot + glint AFTER the art paste.
- setContent file:// font `[reqfail]` → write tmp html + `page.goto('file://…')`.
- Frame-order z-fight → occluder re-stamp strictly after art, inside glass mask.

## Checklist for the next screen composite

- [ ] Raster 4–6×, whole hires PNG kept
- [ ] Quad measured at 3× with grid; corners + radius recorded in the script header
- [ ] 2× working canvas; all coordinates doubled
- [ ] Art pre-shrunk in linear light to ≥3× footprint; one LANCZOS4 warp
- [ ] Mask supersampled; slot re-drawn over art; soft occluder after that
- [ ] 2× composite → --ss 2 render → PIL LANCZOS to LOCKED_WIDTH
- [ ] 100% crop check of the screen region: strokes smooth, no shimmer
- [ ] Art file byte-identical to source; placement locked unless asked to move
- [ ] Locked-width PNG; Drive upload → old version trashed; S0x "awaiting verdict"

## Addendum 2026-11-30 (S02 v15) — hard limits, the resvg trap & the winning move

### 1. The geometry ceiling (physics, not quality)
1 CSS px of the art maps to `glass_slide_px / 390` final pixels. In a 1600px export:
- ots-5 glass ≈ **98 px** → 0.25 px/CSS px → `Live` (13.5px) = **3.4 px** — unreadable at any quality.
- ots-11 glass ≈ **224 px** → 0.575 px/CSS px → `Live` = **7.8 px** — readable at 100% check.
Rule of thumb: for 13–14px app type to read in a 1600px export the glass must span
**≥ ~215–230 px (canvas × 0.55+)**. If the photo is locked and the glass is smaller,
no prefilter, warp, gamma or unsharp will save the type — the crop then becomes a
pinch-zoom (see §3) and the map story degrades instead.

### 2. The resvg (dedicated SVG engine) trap
`@resvg/resvg-js` rasterizes D11 cleanly … but **draws ZERO text** when the required
weight is missing: the art uses Inter ExtraBold (800), the project only self-hosts
400–700. Chrome silently synthesizes faux-bold (correct pixels); resvg has no
faux-bold and no matching face → empty glyph runs, icons/sheets only. Never swap the
SVG rasterizer without diffing a text crop against the Chrome render. Chrome's 4×
`el.screenshot` of the unaltered SVG is the CORRECT source for this artwork.

### 3. Pinch-zoom MUST be aspect-locked
Crop-zoom "the bottom of the map" = a camera zoom: the crop rectangle's aspect must
keep the full canvas ratio (390:844), centred on the anchor point, bottom-anchored.
A y-only crop is an ANAMORPHIC resample — the art looks stretched (user-flagged as
"you have now stretched the art work which is wrong", S02 v14, 2026-11-30).
Aspect-locked residual (canvas 0.462 vs measured quad 0.47) < 2% — invisible.
Zoom ceiling measured by ladder (Z = full 390:844 window, CX = pill centre):
- Z=1.0 full story (puck, route, origin, Live, Trip details) — needs big glass.
- Z≤1.3 keeps the destination pin; Z≤2.0 keeps the car puck — that is the max.
- Words readable only from Z≈2.3+ → the map story DIES. Not a filter problem.

### 4. The winning move (locked 1600px, locked art, locked slide geometry)
**Regenerate the photo** so the glass is big: blank matte screen (no fake UI),
near-frontal portrait phone filling ≥ ~45% of frame height, hand cups the edges
(d fingers/palm must NOT cross the glass), recognisable local context behind
(S02: M1 gantry "M1 North · Sandton · Pretoria", Sandton skyline, Hillbrow Tower).
Then composite the full canvas at Z=1 — every glyph at native scale:
Live 7.8px, Trip details 7.8px, route chip "22 West Street → Sandton" all legible
at 100% of the locked-width PNG. S02 v15 `s02-ots11-d11.png` is the reference.
Checklist additions:
- [ ] Glass width ≥ ~0.55 × canvas-width in the locked export (measure BEFORE committing)
- [ ] Blank screen in the generated shot; zero text anywhere generated
- [ ] Re-measure quad/corners/radius on the new photo; zero-occlusion audit of glass
- [ ] Island invisible? → do NOT redraw it (drawn pills on clean glass read as defects)
