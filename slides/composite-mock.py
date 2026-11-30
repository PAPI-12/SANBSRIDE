"""Composite D04 viewport into the a02 glass — v3, measured trapezoid.

Measured from pixel data (straight sections only):
  TOP edge:    y = 0.0465*x + 198.3   (2.66 deg down-right slope, res 1.4px)
  BOTTOM edge: y = -0.0237*x + 928.4  (res 0.27px, x 345..420)
  LEFT edge:   x = 291.5  (vertical, verified y 300..850)
  RIGHT edge:  x = 601.0  (vertical, verified via rows)
Corner radius ~40. Island: rotated 2.66 deg (same in-plane tilt).
"""
import cv2
import numpy as np
from PIL import Image

PHOTO = 'slides/assets/a02-hand-phone-v2.jpg'
SCREEN = '/tmp/d04-viewport@4x.png'
OUT = 'slides/assets/s02-a02-d04.png'
W, H = 896, 1200

TL = np.array([291.5, 211.9]); TR = np.array([601.0, 226.2])
BR = np.array([601.0, 914.2]); BL = np.array([291.5, 921.5])
RADIUS = 40.0
EDGE_ANGLE = 0.0465  # rad, in-plane tilt of the phone (top edge slope)

photo = np.asarray(Image.open(PHOTO).convert('RGB'), dtype=np.float32) / 255.0
screen = np.asarray(Image.open(SCREEN).convert('RGB'), dtype=np.float32) / 255.0
sh, sw = screen.shape[:2]

def edge_normal_out(p_from, p_to, centroid):
    d = p_to - p_from
    n = np.array([-d[1], d[0]])
    n /= np.linalg.norm(n)
    mid = (p_from + p_to) / 2
    if np.dot(n, mid - centroid) < 0:
        n = -n
    return n

def dilate_quad(pts, d, centroid):
    """Offset each edge line outward by d, re-intersect."""
    lines = []
    for i in range(4):
        a, b = pts[i], pts[(i + 1) % 4]
        n = edge_normal_out(a, b, centroid)
        # line: n . x = n . a + d
        lines.append((n, np.dot(n, a) + d))
    out = []
    for i in range(4):
        n1, r1 = lines[i - 1]
        n2, r2 = lines[i]
        M = np.column_stack([n1, n2])
        t = np.linalg.solve(M.T, np.array([r1, r2]))
        out.append(t)
    return np.array(out)

centroid = np.mean([TL, TR, BR, BL], axis=0)
quad = np.array([TL, TR, BR, BL])
quad_outer = dilate_quad(quad, 5.0, centroid)   # content slightly under the rim lip

# --- rounded-trapezoid mask via arc-sampled polygon (supersampled) ---
S = 4
def rounded_quad_points(pts, r, centroid):
    n = len(pts)
    poly = []
    for i in range(n):
        B = pts[i]
        A, C = pts[i - 1], pts[(i + 1) % n]
        u = A - B; u /= np.linalg.norm(u)
        v = C - B; v /= np.linalg.norm(v)
        cosang = np.clip(np.dot(u, v), -1, 1)
        ang = np.arccos(cosang)
        t = r / np.tan(ang / 2)
        p1 = B + u * t
        p2 = B + v * t
        center = B + (u + v) / np.linalg.norm(u + v) * (r / np.sin(ang / 2))
        a1 = np.arctan2(p1[1] - center[1], p1[0] - center[0])
        a2 = np.arctan2(p2[1] - center[1], p2[0] - center[0])
        # choose the shorter sweep
        da = (a2 - a1 + np.pi) % (2 * np.pi) - np.pi
        steps = max(8, int(abs(da) / (2 * np.pi) * 48))
        for k in range(steps + 1):
            a = a1 + da * k / steps
            poly.append(center + r * np.array([np.cos(a), np.sin(a)]))
    return np.array(poly, dtype=np.int32)

poly = rounded_quad_points(quad * S, RADIUS * S, centroid * S)
mask = np.zeros((H * S, W * S), dtype=np.uint8)
cv2.fillPoly(mask, [poly], 255)
mask = cv2.resize(mask, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
mask = cv2.GaussianBlur(mask, (0, 0), sigmaX=0.8)

# --- homography: full viewport -> dilated quad ---
src = np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]])
dst = np.float32(quad_outer) * 1.0
M = cv2.getPerspectiveTransform(src, dst)
warped = cv2.warpPerspective(screen, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT101)

# --- lighting field from the photo's own glass luminance ---
gray = cv2.cvtColor((photo * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
glass = np.where(mask > 0.02, gray, 0)
light = cv2.GaussianBlur(glass, (0, 0), sigmaX=26)
vals = light[mask > 0.5]
lo, hi = np.percentile(vals, [10, 90])
L = np.clip((light - lo) / max(hi - lo, 1e-6), 0, 1)

mult = np.clip(0.78 + 0.38 * L, 0.62, 1.06)
yy = np.arange(H, dtype=np.float32)[:, None]
xx = np.arange(W, dtype=np.float32)[None, :]
# diagonal band axis perpendicular to slope (screen rotated by EDGE_ANGLE)
band_axis = xx * np.cos(EDGE_ANGLE) - yy * np.sin(EDGE_ANGLE)
band_c = np.percentile(band_axis[mask > 0.5], 30)
band = np.exp(-((band_axis - band_c) ** 2) / (2 * 62.0 ** 2))
band *= np.clip((0.80 - yy / H) * 1.55, 0, 1)
toppool = np.exp(-(((xx - 388) / 235.0) ** 2 + ((yy - 240) / 100.0) ** 2))
spec = np.clip(band * 0.27 + toppool * 0.12, 0, 0.36)

shaded = warped * mult[..., None]
shaded = 1.0 - (1.0 - shaded) * (1.0 - spec[..., None])
shaded = np.clip(shaded, 0, 1)
smooth = shaded * shaded * (3 - 2 * shaded)
shaded = shaded * 0.72 + smooth * 0.28
grayish = shaded.mean(axis=2, keepdims=True)
shaded = shaded * np.array([0.94, 1.00, 1.10], dtype=np.float32)
shaded = shaded * 0.90 + grayish * 0.10
shaded = np.clip(np.power(shaded, 1.14) * 0.97, 0, 1)

# inner edge occlusion (eroded mask difference)
eroded = cv2.erode(mask, np.ones((13, 13), np.uint8))
ring = np.clip(mask - eroded, 0, 1)
ring = cv2.GaussianBlur(ring, (0, 0), sigmaX=4.0) * 0.62
shaded = shaded * (1.0 - ring[..., None])

out = photo * (1 - mask[..., None]) + shaded * mask[..., None]

# --- Dynamic Island: capsule rotated by the phone's in-plane tilt ---
Sa = 3
cap = np.zeros((H * Sa, W * Sa), dtype=np.float32)
cx0, cy0, cx1, cy1 = 405 * Sa, 239 * Sa, 494 * Sa, 261 * Sa
ri = 11 * Sa
atap = np.zeros((H * Sa, W * Sa), dtype=np.uint8)
cv2.rectangle(atap, (cx0 + ri, cy0), (cx1 - ri, cy1), 255, -1)
cv2.rectangle(atap, (cx0, cy0 + ri), (cx1, cy1 - ri), 255, -1)
for cx, cy in [(cx0 + ri, cy0 + ri), (cx1 - ri, cy0 + ri), (cx0 + ri, cy1 - ri), (cx1 - ri, cy1 - ri)]:
    cv2.circle(atap, (cx, cy), ri, 255, -1)
# rotate about capsule centre by EDGE_ANGLE to follow the phone
rot = cv2.getRotationMatrix2D(((cx0 + cx1) / 2, (cy0 + cy1) / 2), -np.degrees(EDGE_ANGLE), 1.0)
atap = cv2.warpAffine(atap, rot, (W * Sa, H * Sa), flags=cv2.INTER_LINEAR, borderValue=0)
capsule = cv2.resize(atap.astype(np.float32) / 255.0, (W, H), interpolation=cv2.INTER_AREA)
capsule = cv2.GaussianBlur(capsule, (0, 0), sigmaX=0.8) * 0.85
grad = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
body = np.zeros((H, W, 3), dtype=np.float32)
body[..., 0] = 0.010 + 0.020 * grad
body[..., 1] = 0.010 + 0.021 * grad
body[..., 2] = 0.012 + 0.026 * grad
out = out * (1 - capsule[..., None]) + body * capsule[..., None]
# lens glint, rotated with the phone
lens = np.zeros((H, W), dtype=np.float32)
lens_c = np.array([469.0, 249.0])
# rotate the glint anchor with the same tilt about island centre
ic = np.array([449.0, 249.0])
t = lens_c - ic
Ra = np.array([[np.cos(EDGE_ANGLE), -np.sin(EDGE_ANGLE)], [np.sin(EDGE_ANGLE), np.cos(EDGE_ANGLE)]])
lens_c = ic + Ra @ t
cv2.circle(lens, (int(round(lens_c[0])), int(round(lens_c[1]))), 4, 0.55, -1)
lens = cv2.GaussianBlur(lens, (0, 0), 1.1)
out[..., 0] += lens * 0.05; out[..., 1] += lens * 0.08; out[..., 2] += lens * 0.09
gl = np.zeros((H, W), dtype=np.float32)
cv2.circle(gl, (int(round(lens_c[0]) - 2), int(round(lens_c[1]) - 2)), 1, 0.5, -1)
gl = cv2.GaussianBlur(gl, (0, 0), 0.6)
out += gl[..., None] * 0.5

Image.fromarray((np.clip(out, 0, 1) * 255).round().astype(np.uint8)).save(OUT)
print('wrote', OUT)
