"""Composite the code-built 'Where to?' screen into the S03 gogo photo's glass.

Photo: slides/assets/a03-gogo-ride.jpg (APPROVED A2 asset — no global regrade;
        only the screen plane is painted, then the occluding fingers are
        re-pasted from the pristine photo).
Art:   /tmp/s03-whereto@4x.png — code-built screen per brief (Where to? /
       Current location / Where are you going? / Recent places: Work Home
       Centre / crimson Continue), browser-rendered 4x. Not D06 (D06 is the
       booking-funnel screen mapped to later slides by brief E2).
Geometry (measured on the 896x1200 photo, near-frontal, rectangle):
  glass quad 1x: TL(447,650) TR(514,650) BR(514,800) BL(447,800), corner r ~7
  bottom edge sits under the occluding fingers — the hand mask re-pastes the
  original photo there, so exactness is not critical (art never survives there).
Hand mask (re-paste original art-free pixels):
  A thumb diagonal : y > 0.30*x + 614      (passes (446,748),(470,755),(513,768))
  B vertical index : x > 499 and y > 726   (fingertip crosses the glass's right half)
"""
import sys
import cv2
import numpy as np
from PIL import Image

PHOTO = 'slides/assets/a03-gogo-ride.jpg'
OUT = sys.argv[1] if len(sys.argv) > 1 else 'slides/assets/s03-a03-whereto.png'
SCREEN = '/tmp/s03-whereto@4x.png'
UP = 2          # work at 2x for mask quality; output downscaled to 1x at the end
S = 4           # mask supersample

img = Image.open(PHOTO).convert('RGB')
img0 = img.resize((img.width * UP, img.height * UP), Image.LANCZOS)
imga = np.asarray(img0, dtype=np.float32) / 255.0
H, W = imga.shape[:2]

scr = np.asarray(Image.open(SCREEN).convert('RGB'), dtype=np.float32) / 255.0

QUAD = np.float32([[447, 650], [514, 650], [514, 800], [447, 800]]) * UP
CORNER_R = 7.0

def expand_quad(q, d):
    c = q.mean(axis=0)
    edges = [(q[0], q[1]), (q[1], q[2]), (q[2], q[3]), (q[3], q[0])]
    lines = []
    for a, b in edges:
        v = b - a
        n = np.array([v[1], -v[0]]); n /= np.linalg.norm(n)
        mid = (a + b) / 2
        if np.dot(n, mid - c) < 0: n = -n
        lines.append((a + n * d, b + n * d))
    def isect(p1, p2, p3, p4):
        x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
        den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
        px = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / den
        py = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / den
        return np.array([px, py])
    L = lines
    return np.float32([isect(L[3][0], L[3][1], L[0][0], L[0][1]),
                       isect(L[0][0], L[0][1], L[1][0], L[1][1]),
                       isect(L[1][0], L[1][1], L[2][0], L[2][1]),
                       isect(L[2][0], L[2][1], L[3][0], L[3][1])])

ART_QUAD = expand_quad(QUAD, 1.5 * UP)
print('ART_QUAD:', ART_QUAD.tolist())

def rounded_quad(pts, r, scale=1.0):
    pts = pts * scale; r = r * scale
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
mask = cv2.GaussianBlur(mask, (0, 0), 1.3)

# ---- hand mask (2x coords): re-paste pristine photo where skin crosses the glass
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
x1 = xx / UP; y1 = yy / UP   # back to 1x photo px
# thumb top edge (measured): flat y~747 x452-472, curving down-right to (514,772)
THUMB = [(446,752),(452,750),(456,747),(468,747),(472,748),(476,751),(480,755),(484,757),(488,760),(492,761),(496,763),(500,766),(505,769),(514,772),(530,775),(530,900),(430,900)]
mh = np.zeros((H, W), dtype=np.uint8)
cv2.fillPoly(mh, [np.float32([[x * UP, y * UP] for x, y in THUMB]).astype(np.int32)], 255)
hand = (mh.astype(np.float32) / 255.0) * mask
hand = cv2.GaussianBlur(hand, (0, 0), 1.6)
print('hand coverage inside mask: %.2f' % (hand.sum() / max(mask.sum(), 1e-6)))

# ---- art prefilter for minification: area-average in LINEAR light to 2x dest footprint
qw = np.linalg.norm(QUAD[1] - QUAD[0]); qh = np.linalg.norm(QUAD[3] - QUAD[0])
SS = 2
fw, fh = max(2, int(round(qw * SS))), max(2, int(round(qh * SS)))
art_lin = np.power(scr, 2.2)
art_small = cv2.resize(art_lin, (fw, fh), interpolation=cv2.INTER_AREA)
scr_p = np.power(art_small, 1 / 2.2).astype(np.float32)
sw, sh = fw, fh
M = cv2.getPerspectiveTransform(np.float32([[0, 0], [sw, 0], [sw, sh], [0, sh]]), ART_QUAD)
warped = cv2.warpPerspective(scr_p, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_CONSTANT)

# ---- lighting: seat the white art into the scene's shading (mild)
gray = cv2.cvtColor((imga * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
glare = cv2.GaussianBlur(gray, (0, 0), 28)
msel = mask > 0.35
lo, hi = np.percentile(glare[msel], [15, 85])
L = np.clip((glare - lo) / max(hi - lo, 1e-6), 0, 1)
art = warped * (0.85 + 0.27 * L[..., None])
art = np.clip((art - 0.5) * 1.05 + 0.515, 0, 1)
art = np.clip(art, 0, 1)

eff_alpha = mask * (1 - hand)
out = imga * (1 - eff_alpha[..., None]) + art * eff_alpha[..., None]

out_img = Image.fromarray((out * 255).round().astype(np.uint8)).resize((PHOTO and Image.open(PHOTO).size), Image.LANCZOS)
out_img.save(OUT)
print('wrote', OUT)
