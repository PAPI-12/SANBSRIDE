"""Composite D04 viewport into the a02 photo's glass — tuned per research:
measured homography, AA rounded mask, multiply from blurred luminance map,
narrow screen-blend specular recovery (no synthetic streak band),
cool ambient cast, eroded-mask inner shadow, subtle Dynamic Island cutout."""
import cv2
import numpy as np
from PIL import Image

PHOTO = 'slides/assets/a02-hand-phone-v2.jpg'
SCREEN = '/tmp/d04-viewport@4x.png'
OUT = 'slides/assets/s02-a02-d04.png'
W, H = 896, 1200

TL, TR, BR, BL = (290, 216), (604, 216), (604, 913), (290, 913)
RADIUS = 41

photo = np.asarray(Image.open(PHOTO).convert('RGB'), dtype=np.float32) / 255.0
screen = np.asarray(Image.open(SCREEN).convert('RGB'), dtype=np.float32) / 255.0
sh, sw = screen.shape[:2]

src = np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]])
dst = np.float32([TL, TR, BR, BL])
M = cv2.getPerspectiveTransform(src, dst)
warped = cv2.warpPerspective(screen, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT101)

# rounded-rect glass mask, AA via supersampling
S = 4
mask = np.zeros((H * S, W * S), dtype=np.uint8)
x0, y0, x1, y1 = TL[0]*S, TL[1]*S, BR[0]*S, BR[1]*S
r = RADIUS * S
cv2.rectangle(mask, (x0 + r, y0), (x1 - r, y1), 255, -1)
cv2.rectangle(mask, (x0, y0 + r), (x1, y1 - r), 255, -1)
for cx, cy in [(x0 + r, y0 + r), (x1 - r, y0 + r), (x0 + r, y1 - r), (x1 - r, y1 - r)]:
    cv2.circle(mask, (cx, cy), r, 255, -1)
mask = cv2.resize(mask, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
mask = cv2.GaussianBlur(mask, (0, 0), sigmaX=0.85)

# luminance of the original (off) glass, heavy blur -> smooth lighting fields
gray = cv2.cvtColor((photo * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
glass = np.zeros_like(gray)
glass[TL[1]:BR[1], TL[0]:BR[0]] = gray[TL[1]:BR[1], TL[0]:BR[0]]
light = cv2.GaussianBlur(glass, (0, 0), sigmaX=26)
vals = light[TL[1]:BR[1], TL[0]:BR[0]]
lo, hi = np.percentile(vals, [10, 90])
L = np.clip((light - lo) / max(hi - lo, 1e-6), 0, 1)

# gentle multiply: screen is emissive but sits in a dim scene — soft falloff only
mult = np.clip(0.78 + 0.38 * L, 0.62, 1.06)
# focused diagonal specular band (the key light on the glass), fading downward
yy = np.arange(H, dtype=np.float32)[:, None]
xx = np.arange(W, dtype=np.float32)[None, :]
band_axis = xx * 0.52 - yy * 0.86
band = np.exp(-((band_axis - 120.0) ** 2) / (2 * 58.0 ** 2))
band *= np.clip((0.78 - yy / H) * 1.6, 0, 1)
toppool = np.exp(-(((xx - 380) / 260.0) ** 2 + ((yy - 235) / 95.0) ** 2))
spec = np.clip(band * 0.27 + toppool * 0.12, 0, 0.36)

shaded = warped * mult[..., None]
shaded = 1.0 - (1.0 - shaded) * (1.0 - spec[..., None])

# S-curve to restore contrast the glass steals, cool cast, slight desat
shaded = np.clip(shaded, 0, 1)
smooth = shaded * shaded * (3 - 2 * shaded)
shaded = shaded * 0.72 + smooth * 0.28
grayish = shaded.mean(axis=2, keepdims=True)
shaded = shaded * np.array([0.94, 1.00, 1.10], dtype=np.float32)
shaded = shaded * 0.90 + grayish * 0.10
shaded = np.clip(np.power(shaded, 1.14) * 0.97, 0, 1)

# inner edge occlusion via eroded-mask difference (no giant arcs)
eroded = cv2.erode(mask, np.ones((15, 15), np.uint8))
ring = np.clip(mask - eroded, 0, 1)
ring = cv2.GaussianBlur(ring, (0, 0), sigmaX=4.0) * 0.62
shaded = shaded * (1.0 - ring[..., None])

out = photo * (1 - mask[..., None]) + shaded * mask[..., None]

# Dynamic Island: subtle cutout (NOT a black bar) — matches the photo's faint pill
Si = 4
island = np.zeros((H * Si, W * Si), dtype=np.uint8)
ix0, iy0, ix1, iy1 = 405 * Si, 238 * Si, 494 * Si, 262 * Si
ri = 12 * Si
cv2.rectangle(island, (ix0 + ri, iy0), (ix1 - ri, iy1), 215, -1)
cv2.rectangle(island, (ix0, iy0 + ri), (ix1, iy1 - ri), 215, -1)
for cx, cy in [(ix0 + ri, iy0 + ri), (ix1 - ri, iy0 + ri), (ix0 + ri, iy1 - ri), (ix1 - ri, iy1 - ri)]:
    cv2.circle(island, (cx, cy), ri, 215, -1)
island = cv2.resize(island, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255.0
island = cv2.GaussianBlur(island, (0, 0), sigmaX=0.8) * 0.82
grad = np.linspace(0.0, 1.0, H, dtype=np.float32)[:, None]
capsule = np.zeros((H, W, 3), dtype=np.float32)
capsule[..., 0] = 0.010 + 0.020 * grad
capsule[..., 1] = 0.010 + 0.021 * grad
capsule[..., 2] = 0.012 + 0.026 * grad
out = out * (1 - island[..., None]) + capsule * island[..., None]
# faint camera lens: dark disc right-of-centre + two catchlights
lens = np.zeros((H, W), dtype=np.float32)
cv2.circle(lens, (474, 250), 4, 0.6, -1)
lens = cv2.GaussianBlur(lens, (0, 0), 1.1)
out[..., 0] += lens * 0.05; out[..., 1] += lens * 0.08; out[..., 2] += lens * 0.09
gl = np.zeros((H, W), dtype=np.float32)
cv2.circle(gl, (473, 249), 1, 0.55, -1)
gl = cv2.GaussianBlur(gl, (0, 0), 0.6)
out += gl[..., None] * 0.55

Image.fromarray((np.clip(out, 0, 1) * 255).round().astype(np.uint8)).save(OUT)
print('wrote', OUT)
