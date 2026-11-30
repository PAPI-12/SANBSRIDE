"""Composite the real D12 'My journey — live gauge + journey stops' screen into the
generated M1 over-the-shoulder shot.

Photo: slides/exports/ots-cand/ots-5.jpg (AI-generated, user-picked candidate #5).
Art:   /tmp/d11-viewport@4x.png — screenshot of the user's real
       figma/screens/D11-journey-live-map.svg (unaltered, browser-rendered 4x).

Phone in the photo: portrait, yawed around its vertical axis, right side up.
Measured at 3x upscale then converted to file px (1376x768) via edge-line fits
(rounded-corner arcs separate glass from rim):
  glass quad TL (929.2,253.6)  TR (1012.7,261.5)  BR (980.2,445.0)  BL (891.1,436.2)
Thumb (in front of the glass): occludes via photo-derived warm-dominance mask
(blurred, i.e. soft thumb edge) UNION nothing else — the mask re-stamps the
photo's thumb pixels over the art. The black camera slot is re-drawn over the
art so it occludes it like the real hardware.
Art minification: INTER_AREA pre-shrink in linear light to ~3x footprint, then
one LANCZOS4 warp (see slides/SKILL-crisp-screen-artwork.md — mipmap theory).
"""
import sys
import cv2
import numpy as np
from PIL import Image

PHOTO = 'slides/exports/ots-cand/ots-5.jpg'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'slides/assets/s02-ots5-d11.png'
SCREEN = '/tmp/d11-viewport@4x.png'
S = 4  # supersample for the rounded-quad mask

img0 = Image.open(PHOTO).convert('RGB')
UP = 2
img0 = img0.resize((img0.width * UP, img0.height * UP), Image.LANCZOS)
_ = cv2.fastNlMeansDenoisingColored(np.asarray(img0), None, 2.2, 2.2, 7, 21)  # gentle sensor-noise cleanup
pblur = cv2.GaussianBlur(_.astype(np.float32), (0, 0), 1.7)
_ = np.clip(_.astype(np.float32) * 1.14 - pblur * 0.14, 0, 255)               # photo-level unsharp (2x scale)
img = _ / 255.0
H, W = img.shape[:2]
scr = np.asarray(Image.open(SCREEN).convert('RGB'), dtype=np.float32) / 255.0
QUAD = np.float32([[929.2, 253.6], [1012.7, 261.5], [980.2, 445.0], [891.1, 436.2]]) * UP

# rounded-quad mask in file space (supersampled); corner radius ~12.5 px
def rounded_quad(pts, r, scale=1.0):
    pts = pts * scale
    r = r * scale
    c = pts.mean(axis=0)
    poly = []
    n = len(pts)
    for i in range(n):
        B = pts[i]; A, C = pts[i - 1], pts[(i + 1) % n]
        u = A - B; u /= np.linalg.norm(u)
        v = C - B; v /= np.linalg.norm(v)
        ang = np.arccos(np.clip(np.dot(u, v), -1, 1))
        t = r / np.tan(ang / 2)
        p1, p2 = B + u * t, B + v * t
        ctr = B + (u + v) / np.linalg.norm(u + v) * (r / np.sin(ang / 2))
        a1 = np.arctan2(p1[1] - ctr[1], p1[0] - ctr[0])
        a2 = np.arctan2(p2[1] - ctr[1], p2[0] - ctr[0])
        da = (a2 - a1 + np.pi) % (2 * np.pi) - np.pi
        steps = max(10, int(abs(da) / (2 * np.pi) * 64))
        for k in range(steps + 1):
            a = a1 + da * k / steps
            poly.append(ctr + r * np.array([np.cos(a), np.sin(a)]))
    return np.array(poly, dtype=np.int32)

m = np.zeros((H * S, W * S), dtype=np.uint8)
cv2.fillPoly(m, [rounded_quad(QUAD / UP, 12.5, S * UP)], 255)
mask = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
mask = cv2.GaussianBlur(mask, (0, 0), 1.4)
alpha = mask[..., None]

# Aspect-locked pinch-zoom (user directive 2026-11-30): a 2D zoom of the CAMERA
# onto the canvas — crop aspect ALWAYS equals the full canvas aspect (390:844),
# so scale is IDENTICAL in x and y (<=0.6% residual from the measured quad).
# Z = zoom factor (1 = full canvas). The window is bottom-anchored (Live pill +
# Trip details tab always fully kept) and horizontally centred on CX CSS px.
import os
Z = float(os.environ.get('ZOOM', '1.0'))
CX = float(os.environ.get('ZOOM_CX', '195'))
CW, CH = 390.0 / Z, 844.0 / Z
X0 = min(max(CX - CW / 2.0, 0.0), 390.0 - CW)
Y0 = 844.0 - CH
cx0, cy0 = int(round(X0 / 390 * scr.shape[1])), int(round(Y0 / 844 * scr.shape[0]))
cx1, cy1 = int(round((X0 + CW) / 390 * scr.shape[1])), int(round((Y0 + CH) / 844 * scr.shape[0]))
scr = scr[cy0:cy1, cx0:cx1, :]
print(f'pinch zoom Z={Z} CX={CX}: crop CSS ({X0:.0f},{Y0:.0f},{CW:.0f},{CH:.0f}) -> {scr.shape[1]}x{scr.shape[0]}px')

# Minification fix (researched): area-average the art down to ~2x the destination
# footprint BEFORE the warp, in LINEAR light (sRGB^2.2) so thin bright strokes survive.
# With an aspect-locked crop this shrink is (near-)UNIFORM — no anamorphic resampling.
qw = max(np.linalg.norm(QUAD[1] - QUAD[0]), np.linalg.norm(QUAD[2] - QUAD[3]))
qh = max(np.linalg.norm(QUAD[3] - QUAD[0]), np.linalg.norm(QUAD[2] - QUAD[1]))
SS = 2
fw, fh = max(2, int(round(qw * SS))), max(2, int(round(qh * SS)))
art_lin = np.power(scr, 2.2)
art_small = cv2.resize(art_lin, (fw, fh), interpolation=cv2.INTER_AREA)
scr_p = np.power(art_small, 1 / 2.2).astype(np.float32)
sw, sh = fw, fh
M = cv2.getPerspectiveTransform(np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]), QUAD)
warped = cv2.warpPerspective(scr_p, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT)

# lighting: modulate art by the photo's glass luminance so it sits in the scene,
# then a touch of unsharp to keep small type legible at this size.
gray = cv2.cvtColor((img * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
glare = cv2.GaussianBlur(gray, (0, 0), 32)
msel = mask > 0.35
lo, hi = np.percentile(glare[msel], [15, 85])
L = np.clip((glare - lo) / max(hi - lo, 1e-6), 0, 1)
art = warped * (0.97 + 0.22 * L[..., None])
art = np.clip((art - 0.5) * 1.09 + 0.515, 0, 1)             # gentle contrast, tiny lift
art = np.power(art, 0.97)                                  # gamma — lifts the dark map tones
art = art * np.array([1.03, 0.99, 0.94], dtype=np.float32)  # subtle warm seat in a golden scene
blur = cv2.GaussianBlur(art, (0, 0), 1.6)
art = np.clip(art * 1.34 - blur * 0.34, 0, 1)
art = np.clip(art, 0, 1)

out = img * (1 - alpha) + art * alpha

# camera slot (island): the photo has a black slot at the top of the glass;
# it occludes the app content beneath it, like a real phone. Re-draw it.
Sa = 4
atap = np.zeros((H * Sa, W * Sa), dtype=np.uint8)
icx, icy, iw, ih = 930.0, 255.6, 35.5, 9.6  # 1x file px; scaled by UP below   # file px, from measured photo
icx, icy, iw, ih = icx * UP, icy * UP, iw * UP, ih * UP
cx0, cy0 = int(icx * Sa), int(icy * Sa)
cx1, cy1 = int((icx + iw) * Sa), int((icy + ih) * Sa)
ri = (cy1 - cy0) // 2
cv2.rectangle(atap, (cx0 + ri, cy0), (cx1 - ri, cy1), 255, -1)
cv2.circle(atap, (cx0 + ri, cy0 + ri), ri, 255, -1)
cv2.circle(atap, (cx1 - ri, cy0 + ri), ri, 255, -1)
slot = cv2.resize(atap.astype(np.float32) / 255.0, (W, H), interpolation=cv2.INTER_AREA)
slot = cv2.GaussianBlur(slot, (0, 0), 0.6)
slot_body = np.zeros((H, W, 3), dtype=np.float32)
slot_body[..., 0] = 0.012
slot_body[..., 1] = 0.014
slot_body[..., 2] = 0.018
out = out * (1 - slot[..., None]) + slot_body * slot[..., None]
# tiny lens glint inside the slot
lens = np.zeros((H, W), dtype=np.float32)
cv2.circle(lens, (int(958 * UP), int(260 * UP)), 4, 0.5, -1)
lens = cv2.GaussianBlur(lens, (0, 0), 1.4)
out += lens[..., None] * np.array([0.05, 0.09, 0.12], dtype=np.float32)

# occluder: the thumb is IN FRONT of the glass — re-stamp the photo there.
# (a) warm-dominance mask catches flesh anywhere (incl. left finger tips);
# (b) geometric ramp to the LEFT of the measured flesh boundary re-stamps the
#     thumb's dark shadow crescent on the glass (art is dark map there anyway);
# blurred for a soft thumb edge — no hard diagonal.
Rgb = img * 255.0
R, G, B = Rgb[:, :, 0], Rgb[:, :, 1], Rgb[:, :, 2]
warm = np.clip((R - B + 10.0) / 26.0, 0.0, 1.0)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
ys = np.array([315, 322, 325, 330, 340, 350, 360, 370, 380, 390, 400, 410, 420, 430, 445, 455], dtype=np.float32) * UP
xs = np.array([1012, 1010, 990, 985, 977, 974, 973, 974, 976, 980, 972, 969, 967, 965, 960, 958], dtype=np.float32) * UP
L = np.interp(yy, ys, xs)                              # flesh left boundary per row
geom = np.clip((xx - (L - 24.0)) / 24.0, 0.0, 1.0)     # 0→1 across 24px (2x scale) up to the edge
geom = geom * ((yy >= 315 * UP) & (yy <= 455 * UP))
occ = np.clip(warm + geom * 0.92, 0.0, 1.0)
occ = occ * (mask > 0.30)                      # only inside the glass area
occ = cv2.GaussianBlur(occ, (0, 0), 2.8)       # soft thumb edge
out = out * (1 - occ[..., None]) + img * occ[..., None]

Image.fromarray((out * 255).round().astype(np.uint8)).save(OUT)
print('wrote', OUT)
