"""Algorithmic glass-quad measurement for the S02 phone composite (v2).

The art must sit on the TRUE screen plane, not a hand-estimated one. Final,
deliberately simple design (the AI phone's keystoned edges defeat generic
detectors — every sample window is chosen where the geometry is clean):

  OUTER edges (max-gradient jumps + RANSAC-ish rejection):
    left   : rows 292..372  (corner arc excluded, thumb excluded)
    right  : rows 285..410  (wiper excluded; fingertips start ~430, ring ~505)
    top    : cols 480..608  (right of the gantry beam; sky -> body)
  GLASS bottom edge (direct): rows 685..740, walk UP from bezel/dark into the
    bright glass (>=25 lum, sustained), fit line over cols 455..628 (left of the
    corner arc).
  Bezel offset D: measured directly on the left AND right edges where the glass
    is brightest (y>560), averaged — a real phone has an even ring.
  GLASS = outer edges offset inward by perpendicular D; GLASS BOTTOM = directly
    measured line (no offset needed). Corners = line intersections.

Output: slides/assets/a04-ots11-glass.json + /tmp/glass-audit.png (overlay).
"""
import json
import sys
import numpy as np
from PIL import Image, ImageDraw

SRC = sys.argv[1] if len(sys.argv) > 1 else 'slides/assets/a04-ots11-base.jpg'
img = np.asarray(Image.open(SRC).convert('RGB'), dtype=np.float32)
gray = img.mean(axis=2)
H, W = gray.shape
print('image', W, 'x', H)

def robust_fit(xs, ys, rounds=4, thresh=2.0, min_keep=8):
    xs = np.asarray(xs, float); ys = np.asarray(ys, float)
    keep = np.ones(len(xs), bool)
    p = None
    for _ in range(rounds):
        p = np.polyfit(xs[keep], ys[keep], 1)
        r = np.abs(np.polyval(p, xs) - ys)
        keep = r < thresh
        if keep.sum() < min_keep:
            keep = r < thresh * 2
    return p, int(keep.sum())

def outer_left():
    xs, ys = [], []
    for y in range(292, 372, 2):
        j = np.diff(gray[y, 340:500])
        x = int(np.argmin(j)) + 340
        if j.min() < -40:
            xs.append(x + 1.0); ys.append(float(y))
    return robust_fit(ys, xs)

def outer_right():
    xs, ys = [], []
    for y in range(285, 410, 2):
        j = np.diff(gray[y, 560:700])
        x = int(np.argmax(j)) + 560
        if j.max() > 40:
            xs.append(x + 1.0); ys.append(float(y))
    return robust_fit(ys, xs)

def outer_top():
    xs, ys = [], []
    for x in range(480, 608, 2):
        j = np.diff(gray[:262, x])
        y = int(np.argmin(j))
        if j.min() < -40:
            ys.append(float(y + 1)); xs.append(float(x))
    return robust_fit(xs, ys)

def glass_bottom():
    # clean window: right of the left corner arc (x>=505), left of the chrome
    # ring reflection (x<=615); walk up from the bezel into the bright glass.
    xs, ys = [], []
    for x in range(505, 616, 2):
        run = 0
        y_in = None
        for y in range(739, 650, -1):
            if gray[y, x] >= 25:
                run += 1
                if run >= 5:
                    y_in = y + 4
                    break
            else:
                run = 0
        if y_in is not None and y_in < 725:   # reject chrome-reflection false bodies
            ys.append(float(y_in)); xs.append(float(x))
    return robust_fit(xs, ys, thresh=2.0)

pl, nl = outer_left();  print('outer left   x = %.4f*y + %.2f  (n=%d)' % (pl[0], pl[1], nl))
pr, nr = outer_right(); print('outer right  x = %.4f*y + %.2f  (n=%d)' % (pr[0], pr[1], nr))
pt, nt = outer_top();   print('outer top    y = %.4f*x + %.2f  (n=%d)' % (pt[0], pt[1], nt))
pg, ng = glass_bottom();print('glass bottom y = %.4f*x + %.2f  (n=%d)' % (pg[0], pg[1], ng))

def direct_offset_left():
    ds = []
    for y in range(560, 705, 4):
        x_out = np.polyval(pl, y)
        run = 0
        for x in range(int(x_out) + 2, int(x_out) + 40):
            if gray[y, x] >= 22:
                run += 1
                if run >= 4:
                    ds.append(x - 3 - x_out)
                    break
            else:
                run = 0
    return (float(np.mean(ds)), len(ds)) if ds else (None, 0)

def direct_offset_right():
    ds = []
    for y in range(575, 640, 4):
        x_out = np.polyval(pr, y)
        run = 0
        for x in range(int(x_out) - 2, int(x_out) - 40, -1):
            if gray[y, x] >= 22:
                run += 1
                if run >= 4:
                    ds.append(x_out - (x + 3))
                    break
            else:
                run = 0
    return (float(np.mean(ds)), len(ds)) if ds else (None, 0)

dl, ndl = direct_offset_left()
dr, ndr = direct_offset_right()
print('direct bezel offset left=%s (n=%d)  right=%s (n=%d)' % (
    ('%.2f' % dl) if dl else 'n/a', ndl, ('%.2f' % dr) if dr else 'n/a', ndr))
D = float(dl) if dl else 7.5
print('even ring -> D taken from LEFT direct measurement')
print('using bezel offset D = %.2f px (x-units)' % D)

def off_xline(p, D):   # x = a*y + b, inward toward phone centre: left +D, right -D
    a, b = p
    return np.array([a, b + D * np.sqrt(1 + a * a) * (1 if p is pl else -1)])

il = np.array([pl[0], pl[1] + D * np.sqrt(1 + pl[0] ** 2)])    # left inward
ir_ = np.array([pr[0], pr[1] - D * np.sqrt(1 + pr[0] ** 2)])   # right inward
gt = np.array([pt[0], pt[1] + D * np.sqrt(1 + pt[0] ** 2)])    # top inward (y = a*x + b)
print('glass left   x = %.4f*y + %.2f' % (il[0], il[1]))
print('glass right  x = %.4f*y + %.2f' % (ir_[0], ir_[1]))
print('glass top    y = %.4f*x + %.2f' % (gt[0], gt[1]))

def meet_xy_to_xy(pline, yline):   # x = a*y + b  with  y = c*x + d
    a, b = pline; c, d = yline
    x = (a * d + b) / (1 - a * c)
    return (x, c * x + d)

TL = meet_xy_to_xy(il, gt)
TR = meet_xy_to_xy(ir_, gt)
BR = meet_xy_to_xy(ir_, pg)
BL = meet_xy_to_xy(il, pg)
quad = [TL, TR, BR, BL]
for name, (x, y) in zip(['TL', 'TR', 'BR', 'BL'], quad):
    print('  %s = (%.1f, %.1f)' % (name, x, y))
qw_t, qw_b = np.hypot(TR[0]-TL[0], TR[1]-TL[1]), np.hypot(BR[0]-BL[0], BR[1]-BL[1])
qh_l, qh_r = np.hypot(BL[0]-TL[0], BL[1]-TL[1]), np.hypot(BR[0]-TR[0], BR[1]-TR[1])
print('glass w top=%.1f bottom=%.1f  h left=%.1f right=%.1f  aspect=%.3f' % (
    qw_t, qw_b, qh_l, qh_r, ((qw_t+qw_b)/2)/((qh_l+qh_r)/2)))

with open('slides/assets/a04-ots11-glass.json', 'w') as f:
    json.dump({'quad': quad, 'bezel_px': D, 'src': SRC,
               'lines': {'outer_left': pl.tolist(), 'outer_right': pr.tolist(),
                         'outer_top': pt.tolist(), 'glass_bottom': pg.tolist(),
                         'glass_left': il.tolist(), 'glass_right': ir_.tolist(),
                         'glass_top': gt.tolist()}}, f, indent=1)
print('wrote slides/assets/a04-ots11-glass.json')

vis = Image.open(SRC).convert('RGB').copy()
d = ImageDraw.Draw(vis)
def draw_xline(p, color):
    a, b = p
    pts = [(a * y + b, y) for y in range(230, 745, 3)]
    d.line(pts, fill=color, width=2)
def draw_yline(p, color):
    a, b = p
    pts = [(x, a * x + b) for x in range(400, 720, 3)]
    d.line(pts, fill=color, width=2)
draw_xline(pl, (255, 90, 90)); draw_xline(pr, (255, 90, 90)); draw_yline(pt, (120, 170, 255))
draw_xline(il, (80, 255, 160)); draw_xline(ir_, (80, 255, 160)); draw_yline(gt, (80, 255, 160)); draw_yline(pg, (80, 255, 160))
d.polygon([tuple(p) for p in quad], outline=(255, 220, 60))
for nm, (x, y) in zip('TLTRBRBL', quad):
    d.ellipse([x-4, y-4, x+4, y+4], fill=(255, 220, 60))
vis.save('/tmp/glass-audit.png')
print('wrote /tmp/glass-audit.png')
