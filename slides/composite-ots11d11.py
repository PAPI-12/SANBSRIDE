"""Composite the real D11 'My Journey — live map' screen into the regenerated
big-phone M1 over-the-shoulder shot (ots-11.jpg — M1 North / Sandton / Pretoria gantry).

Photo: slides/exports/ots-cand/ots-11.jpg (AI-generated, user pick 2026-11-30 second-last candidate).
Art:   /tmp/d11-viewport@4x.png — screenshot of the user's real
       figma/screens/D11-journey-live-map.svg (unaltered, browser-rendered 4x;
       Chrome synthesizes Inter ExtraBold — resvg renders NO text, see SKILL doc).

Measured (1x file px):
  outer body lines: top y=295.5-0.0733x · left x=0.12y+366 · right x=0.166y+568.2 · bottom y≈708.5
  glass quad (9.5px bezel inset): TL(409,275) TR(602,261) BR(675,699) BL(459,699)
  no fingers cross the glass · no visible camera island -> full canvas shown, no slot redraw
Zoom: ZOOM env (pinch-zoom, aspect-locked — the crop aspect ALWAYS equals the
390:844 canvas, so scale is identical on both axes; no stretch, art unaltered).
"""
import sys
import cv2
import numpy as np
from PIL import Image

PHOTO = 'slides/assets/a04-ots11-base.jpg'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'slides/assets/s02-ots11-d11.png'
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
# QUAD: prefer the algorithmically measured glass (slides/measure-glass.py ->
# slides/assets/a04-ots11-glass.json, committed). Fallback: last hand measure.
import json, os
if os.path.exists('slides/assets/a04-ots11-glass.json'):
    QUAD = np.float32(json.load(open('slides/assets/a04-ots11-glass.json'))['quad']) * UP
    print('QUAD from measured glass json:', QUAD.tolist())
else:
    QUAD = np.float32([[408.0, 272.0], [617.0, 257.0], [696.0, 683.0], [450.0, 722.0]]) * UP
CORNER_R = 17.0
# ART QUAD: identical geometry, expanded ~1.6px outward so the art always
# underlaps the true glass boundary (kills arc-edge glare slivers; mask keeps QUAD).
def expand_quad(q, d):
    # edges as lines: p0->p1 with outward normal (away from centroid)
    c = q.mean(axis=0)
    edges = [(q[0], q[1]), (q[1], q[2]), (q[2], q[3]), (q[3], q[0])]
    lines = []
    for a, b in edges:
        v = b - a
        n = np.array([v[1], -v[0]])
        n /= np.linalg.norm(n)
        mid = (a + b) / 2
        if np.dot(n, mid - c) < 0:
            n = -n
        a2, b2 = a + n * d, b + n * d
        lines.append((a2, b2))
    # intersect consecutive expanded lines
    def line_isect(p1, p2, p3, p4):
        x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
        den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
        px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / den
        py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / den
        return np.array([px, py])
    L = lines
    out = [line_isect(L[3][0], L[3][1], L[0][0], L[0][1]),
           line_isect(L[0][0], L[0][1], L[1][0], L[1][1]),
           line_isect(L[1][0], L[1][1], L[2][0], L[2][1]),
           line_isect(L[2][0], L[2][1], L[3][0], L[3][1])]
    return np.float32(out)
ART_QUAD = expand_quad(QUAD, 1.6 * UP)
print('ART_QUAD expanded:', ART_QUAD.tolist())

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
cv2.fillPoly(m, [rounded_quad(QUAD / UP, CORNER_R, S * UP)], 255)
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
M = cv2.getPerspectiveTransform(np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]), ART_QUAD)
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

# camera island: NOT visible in ots-11 (uniform near-black glass top) -> not redrawn.

Image.fromarray((out * 255).round().astype(np.uint8)).save(OUT)
print('wrote', OUT)
