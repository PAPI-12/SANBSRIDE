"""Composite the real D05 live-ride screen into the generated M1 over-the-shoulder shot.

Photo: slides/exports/ots-cand/ots-5.jpg (AI-generated, user-picked candidate #5).
Art:   /tmp/d05-viewport@4x.png — screenshot of the user's real
       figma/screens/D05-home-live-ride.svg (unaltered, browser-rendered 4x).

Phone in the photo: portrait, screen nearly facing the camera with slight yaw,
right side up. Measured (file px, 1376x768):
  glass quad TL (919,255)  TR (1002,252.5)  BR (998,436.5)  BL (904,433)
Thumb (in front of the glass, lower-right): left boundary ~linear
  x = 985 - 0.90*(y - 322), re-stamps the photo over the art.
The camera slot (island) stays as the photo's black slot — it correctly occludes
whatever art sits at the top of the screen.
"""
import sys
import cv2
import numpy as np
from PIL import Image

PHOTO = 'slides/exports/ots-cand/ots-5.jpg'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'slides/assets/s02-ots5-d05.png'
SCREEN = '/tmp/d05-viewport@4x.png'
S = 4  # supersample for the rounded-quad mask

img = np.asarray(Image.open(PHOTO).convert('RGB'), dtype=np.float32) / 255.0
H, W = img.shape[:2]
scr = np.asarray(Image.open(SCREEN).convert('RGB'), dtype=np.float32) / 255.0
sh, sw = scr.shape[:2]

QUAD = np.float32([[919.0, 255.0], [1002.0, 252.5], [998.0, 436.5], [904.0, 433.0]])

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
cv2.fillPoly(m, [rounded_quad(QUAD, 12.5, S)], 255)
mask = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
mask = cv2.GaussianBlur(mask, (0, 0), 0.7)
alpha = mask[..., None]

M = cv2.getPerspectiveTransform(np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]), QUAD)
warped = cv2.warpPerspective(scr, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT)

# lighting: modulate art by the photo's glass luminance so it sits in the scene,
# then a touch of unsharp to keep small type legible at this size.
gray = cv2.cvtColor((img * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
glare = cv2.GaussianBlur(gray, (0, 0), 16)
msel = mask > 0.35
lo, hi = np.percentile(glare[msel], [15, 85])
L = np.clip((glare - lo) / max(hi - lo, 1e-6), 0, 1)
art = warped * (0.78 + 0.38 * L[..., None])
art = art * np.array([1.02, 0.99, 0.945], dtype=np.float32)  # subtle warm seat in a golden scene
blur = cv2.GaussianBlur(art, (0, 0), 1.4)
art = np.clip(art * 1.18 - blur * 0.18, 0, 1)
art = np.clip(art, 0, 1)

out = img * (1 - alpha) + art * alpha

# camera slot (island): the photo has a black slot at the top of the glass;
# it occludes the app content beneath it, like a real phone. Re-draw it.
Sa = 4
atap = np.zeros((H * Sa, W * Sa), dtype=np.uint8)
icx, icy, iw, ih = 930.0, 255.6, 35.5, 9.6   # file px, from measured photo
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
cv2.circle(lens, (int(958), int(260)), 2, 0.5, -1)
lens = cv2.GaussianBlur(lens, (0, 0), 0.7)
out += lens[..., None] * np.array([0.05, 0.09, 0.12], dtype=np.float32)

# occluder: the thumb is IN FRONT of the glass — re-stamp the photo there
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
x_bound = 985.0 - 0.90 * (yy - 322.0)
occ = ((xx > x_bound) & (yy > 318.0) & (yy < 449.0) & (xx < 1035.0)).astype(np.float32)
occ = cv2.GaussianBlur(occ, (0, 0), 1.3)
# keep the island slot (and the frame above the thumb line) free of the occluder
out = out * (1 - occ[..., None]) + img * occ[..., None]

Image.fromarray((out * 255).round().astype(np.uint8)).save(OUT)
print('wrote', OUT)
