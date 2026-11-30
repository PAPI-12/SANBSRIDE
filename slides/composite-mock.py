"""Composite D04 viewport into the a02 glass — v6, unified outer silhouette.

Artwork fills the ENTIRE phone silhouette (edge-to-edge borderless display),
the phone's lip/chamfer is restored from the photo on ALL sides and corners
(the 'top-left corner' treatment, applied uniformly), and the fingers/thumb
are re-stamped in front of the artwork.

Measured silhouette (outer chamfer boundary):
  TOP:    y = 0.053x + 189.5   LEFT: x = 276.75
  BOTTOM: y = 926.44           RIGHT: x = 617.57   (outer radius ~44)
"""
import cv2
import numpy as np
from PIL import Image
import sys

PHOTO = sys.argv[1] if len(sys.argv) > 1 else 'slides/assets/a02-hand-phone-v2.jpg'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'slides/assets/s02-a02-d04.png'
SCALE = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
SCREEN = '/tmp/d04-viewport@4x.png'
_pw, _ph = Image.open(PHOTO).size
W, H = int(_pw * SCALE), int(_ph * SCALE)
S = 4

TL = np.array([276.75, 204.2]) * SCALE
TR = np.array([617.57, 222.2]) * SCALE
BR = np.array([617.57, 926.44]) * SCALE
BL = np.array([276.75, 926.44]) * SCALE
QUAD = np.array([TL, TR, BR, BL])
RADIUS = 44.0 * SCALE
EDGE_ANGLE = 0.053

photo = np.asarray(Image.open(PHOTO).convert('RGB').resize((W, H), Image.LANCZOS), dtype=np.float32) / 255.0
screen = np.asarray(Image.open(SCREEN).convert('RGB'), dtype=np.float32) / 255.0
sh, sw = screen.shape[:2]
centroid = np.mean(QUAD, axis=0)

def rounded_quad_points(pts, r, cen, return_centers=False):
    n = len(pts); poly = []; centers = []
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
        steps = max(8, int(abs(da) / (2 * np.pi) * 56))
        for k in range(steps + 1):
            a = a1 + da * k / steps
            poly.append(ctr + r * np.array([np.cos(a), np.sin(a)]))
        centers.append(ctr)
    if return_centers:
        return np.array(poly, dtype=np.int32), np.array(centers)
    return np.array(poly, dtype=np.int32)

def quad_mask(pts, radius, inset_d=0.0):
    """Mask of rounded trapezoid, optionally edge-inset by d px."""
    if inset_d != 0.0:
        cen = np.mean(pts, axis=0)
        lines = []
        n = len(pts)
        for i in range(n):
            a, b = pts[i], pts[(i + 1) % n]
            d = b - a
            nv = np.array([-d[1], d[0]]); nv /= np.linalg.norm(nv)
            mid = (a + b) / 2
            if np.dot(nv, mid - cen) < 0: nv = -nv
            lines.append((nv, np.dot(nv, a) - inset_d))   # negative d = inset
        out = []
        for i in range(n):
            n1, r1 = lines[i - 1]; n2, r2 = lines[i]
            M = np.column_stack([n1, n2])
            out.append(np.linalg.solve(M.T, np.array([r1, r2])))
        pts = np.array(out)
    poly = rounded_quad_points(pts * S, (RADIUS + (0 if inset_d == 0 else -6.0)) * S / S * S / S + (44.0 * SCALE if inset_d == 0 else (44.0 - 0) * SCALE), centroid * S)
    m = np.zeros((int(round(pts[:, 1].max())) + 1, int(round(pts[:, 0].max())) + 1), dtype=np.uint8)
    return poly

# --- build masks directly (avoid over-abstracting) ---
def build_mask(pts, radius, size=True, return_centers=False):
    m = np.zeros((H * S, W * S), dtype=np.uint8)
    poly, centers = rounded_quad_points(pts * S, radius * S, centroid * S, return_centers=True)
    cv2.fillPoly(m, [poly], 255)
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
    return (m, centers / S) if return_centers else m

def inset_quad(pts, d):
    cen = np.mean(pts, axis=0)
    lines = []
    n = len(pts)
    for i in range(n):
        a, b = pts[i], pts[(i + 1) % n]
        dv = b - a
        nv = np.array([-dv[1], dv[0]]); nv /= np.linalg.norm(nv)
        mid = (a + b) / 2
        if np.dot(nv, mid - cen) < 0: nv = -nv
        lines.append((nv, np.dot(nv, a) - d))
    out = []
    for i in range(n):
        n1, r1 = lines[i - 1]; n2, r2 = lines[i]
        M = np.column_stack([n1, n2])
        out.append(np.linalg.solve(M.T, np.array([r1, r2])))
    return np.array(out)

mask, arc_centers = build_mask(QUAD, 44.0 * SCALE, True, return_centers=True)
mask = cv2.GaussianBlur(mask, (0, 0), sigmaX=0.8)
inner = inset_quad(QUAD, 8.5 * SCALE)
rim_keep = np.clip(build_mask(QUAD, 44.0 * SCALE) - build_mask(inner, 37.5 * SCALE), 0, 1)

# arc centres in fullres px: [TL, TR, BR, BL]
yyc = np.arange(H, dtype=np.float32)[:, None]
xxc = np.arange(W, dtype=np.float32)[None, :]

def sector_mask(center, r_in, r_out, a0, a1):
    dx = xxc - center[0]; dy = yyc - center[1]
    d = np.sqrt(dx * dx + dy * dy)
    ang = np.arctan2(dy, dx)
    ring = (d >= r_in) & (d <= r_out)
    if a0 <= a1:
        sec = (ang >= a0) & (ang <= a1)
    else:
        sec = (ang >= a0) | (ang <= a1)
    return (ring & sec).astype(np.float32)

TWO_PI = 2 * np.pi
# TR corner arc: between the top edge (coming from left) and right edge (going down)
tr_c = arc_centers[1]
tr_sector = sector_mask(tr_c, 30 * SCALE, 70 * SCALE, np.pi, TWO_PI)   # upper-right quadrant relative to arc centre
# BL corner arc: lower-left quadrant
bl_c = arc_centers[3]
bl_sector = sector_mask(bl_c, 30 * SCALE, 85 * SCALE, np.pi / 2, np.pi)  # lower-left quadrant
tr_sector = cv2.GaussianBlur(tr_sector, (0, 0), sigmaX=1.5)
bl_sector = cv2.GaussianBlur(bl_sector, (0, 0), sigmaX=1.5)
pad = 10 * SCALE
tr_sector = sector_mask(tr_c, 30 * SCALE, 70 * SCALE + pad, np.pi - 0.15, TWO_PI + 0.0)
bl_sector = sector_mask(bl_c, 30 * SCALE, 85 * SCALE + pad, np.pi / 2 - 0.15, np.pi + 0.1)
tr_sector = cv2.GaussianBlur(tr_sector, (0, 0), sigmaX=1.5)
bl_sector = cv2.GaussianBlur(bl_sector, (0, 0), sigmaX=1.5)

# photo restore everywhere EXCEPT the two problem corner sectors
rim_photo = rim_keep * (1 - np.clip(tr_sector + bl_sector, 0, 1))
# synthetic titanium lip: brightness from dot(normal, light from top-left)
lip = np.zeros((H, W), dtype=np.float32)
x0s, y0s = TL; x1s, y1s = BR
nx = (xxc - centroid[0]) / W
ny = (yyc - centroid[1]) / H
light = np.clip(0.62 - 0.38 * ny - 0.30 * nx, 0.28, 1.0)   # top-left lit, bottom-right falling off
lip[:] = 0.16 + 0.30 * light
# a hairline specular line just inside the lip on the lit side
spec_line = np.exp(-((np.sqrt((xxc - tr_c[0]) ** 2 + (yyc - tr_c[1]) ** 2) - 40.5 * SCALE) ** 2) / (2 * 1.1 ** 2)) * 0.0  # placeholder, arcs handled by rim band shape
lip_col = np.stack([lip * 0.92, lip * 0.96, lip * 1.02], axis=-1)   # cool titanium
lip_col = np.clip(lip_col, 0, 1)

# --- homography: viewport -> outer silhouette ---
# v8: crop the D04 capture's top white margin so the artwork fills the top of
# the screen (greeting nearly flush with the inner screen edge). Only pure
# white headroom above the greeting is removed — no D04 content is cut; the
# ~1.3% vertical rescale is imperceptible.
TOP_CROP = 46
src = np.float32([[0, TOP_CROP], [sw, TOP_CROP], [sw, sh], [0, sh]])
M = cv2.getPerspectiveTransform(src, np.float32(QUAD))
warped = cv2.warpPerspective(screen, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT101)
blur = cv2.GaussianBlur(warped, (0, 0), 1.1)
warped = np.clip(warped * 1.35 - blur * 0.35, 0, 1)

# --- lighting field (v4 tuning: pop, no dim) ---
gray = cv2.cvtColor((photo * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
glass = np.where(mask > 0.02, gray, 0)
light = cv2.GaussianBlur(glass, (0, 0), sigmaX=26)
vals = light[mask > 0.5]
lo, hi = np.percentile(vals, [10, 90])
L = np.clip((light - lo) / max(hi - lo, 1e-6), 0, 1)
mult = np.clip(0.96 + 0.10 * L, 0.90, 1.06)
yy = np.arange(H, dtype=np.float32)[:, None]
xx = np.arange(W, dtype=np.float32)[None, :]
band_axis = xx * np.cos(EDGE_ANGLE) - yy * np.sin(EDGE_ANGLE)
band_c = np.percentile(band_axis[mask > 0.5], 30)
band = np.exp(-((band_axis - band_c) ** 2) / (2 * 62.0 ** 2))
band *= np.clip((0.80 - yy / H) * 1.55, 0, 1)
toppool = np.exp(-(((xx - 388 * SCALE / 2) / (235.0 * SCALE / 2)) ** 2 + ((yy - 240 * SCALE / 2) / (100.0 * SCALE / 2)) ** 2))
spec = np.clip(band * 0.27 + toppool * 0.12, 0, 0.36)
shaded = warped * mult[..., None]
shaded = 1.0 - (1.0 - shaded) * (1.0 - spec[..., None])
shaded = np.clip(shaded, 0, 1)
smooth = shaded * shaded * (3 - 2 * shaded)
shaded = shaded * 0.85 + smooth * 0.15
grayish = shaded.mean(axis=2, keepdims=True)
shaded = shaded * np.array([0.97, 1.00, 1.06], dtype=np.float32)
shaded = shaded * 0.96 + grayish * 0.04
shaded = np.clip(shaded * 1.02, 0, 1)

out = photo * (1 - mask[..., None]) + shaded * mask[..., None]
# lip: photo restore everywhere (TL + BR locked); TR + BL get an additive lit chamfer over it
out = out * (1 - rim_keep[..., None]) + photo * rim_keep[..., None]
edge_src = np.zeros((H * S, W * S), dtype=np.uint8)
poly_lip = rounded_quad_points(QUAD * S, 44.0 * SCALE * S, centroid * S)
cv2.polylines(edge_src, [poly_lip], True, 255, int(2.1 * SCALE * S / S * 2), cv2.LINE_AA)
edge = cv2.resize(edge_src, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
edge = cv2.GaussianBlur(edge, (0, 0), sigmaX=0.9)
glow = cv2.GaussianBlur(edge, (0, 0), sigmaX=3.2)
for sec in (tr_sector, bl_sector):
    add = sec * edge * 0.52 + sec * glow * 0.16
    out = 1.0 - (1.0 - out) * (1.0 - add[..., None] * np.array([0.82, 0.86, 0.88], dtype=np.float32))
# occluders: fingers curling onto the left rim, thumb on the right — in front of artwork
yyf = np.arange(H, dtype=np.float32)[:, None]
xxf = np.arange(W, dtype=np.float32)[None, :]
# fingers only occupy y ~ 600..760 fully; below that they lift off the glass,
# so the occluder fades out over y 760..840 (artwork eases back in).
finger_v = np.clip((int(840 * SCALE) - yyf) / (int(80 * SCALE)), 0, 1)
finger_v *= np.clip((yyf - int(590 * SCALE)) / (int(12 * SCALE)), 0, 1)
occl = finger_v * (xxf < int(292 * SCALE)).astype(np.float32)
occl = np.maximum(occl, (xxf >= int(609.5 * SCALE)).astype(np.float32))
occl = cv2.GaussianBlur(occl, (0, 0), sigmaX=1.6)
occl = np.clip(occl, 0, 1)[..., None]
out = out * (1 - occl) + photo * occl

# --- Dynamic Island (rotated with the phone) ---
Sa = 3
atap = np.zeros((H * Sa, W * Sa), dtype=np.uint8)
cx0, cy0, cx1, cy1 = (int(v) for v in (405 * Sa * SCALE, 239 * Sa * SCALE, 494 * Sa * SCALE, 261 * Sa * SCALE))
ri = int(11 * Sa * SCALE)
cv2.rectangle(atap, (cx0 + ri, cy0), (cx1 - ri, cy1), 255, -1)
cv2.rectangle(atap, (cx0, cy0 + ri), (cx1, cy1 - ri), 255, -1)
for cx, cy in [(cx0 + ri, cy0 + ri), (cx1 - ri, cy0 + ri), (cx0 + ri, cy1 - ri), (cx1 - ri, cy1 - ri)]:
    cv2.circle(atap, (cx, cy), ri, 255, -1)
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
lens = np.zeros((H, W), dtype=np.float32)
EDGE = EDGE_ANGLE
ic = np.array([449.0, 249.0]) * SCALE
lens_c = np.array([469.0, 249.0]) * SCALE
t = lens_c - ic
Ra = np.array([[np.cos(EDGE), -np.sin(EDGE)], [np.sin(EDGE), np.cos(EDGE)]])
lens_c = ic + Ra @ t
cv2.circle(lens, (int(round(lens_c[0])), int(round(lens_c[1]))), max(2, int(round(4 * SCALE))), 0.55, -1)
lens = cv2.GaussianBlur(lens, (0, 0), 1.1)
out[..., 0] += lens * 0.05; out[..., 1] += lens * 0.08; out[..., 2] += lens * 0.09
gl = np.zeros((H, W), dtype=np.float32)
cv2.circle(gl, (int(round(lens_c[0]) - 2), int(round(lens_c[1]) - 2)), 1, 0.5, -1)
gl = cv2.GaussianBlur(gl, (0, 0), 0.6)
out += gl[..., None] * 0.5
out = np.clip(out, 0, 1)
Image.fromarray((out * 255).round().astype(np.uint8)).save(OUT)
print('wrote', OUT)
