#!/usr/bin/env python3
"""SANBS Ride — pack slides/exports/keynote-*.png into a 16:9 .pptx that
Keynote (and PowerPoint) open natively. One full-bleed image per slide,
black canvas, no margins. Run after: node slides/export-keynote.cjs
"""
import glob
import os
import struct
import sys

from pptx import Presentation
from pptx.util import Emu

ROOT = os.path.dirname(os.path.abspath(__file__))
EXPORT_DIR = os.path.join(ROOT, 'exports')
OUT = os.path.join(EXPORT_DIR, 'SANBS-Ride-Case-Study.pptx')


def png_size(path):
    with open(path, 'rb') as fh:
        head = fh.read(33)
    assert head[:8] == b'\x89PNG\r\n\x1a\n', 'not a PNG: %s' % path
    w, h = struct.unpack('>II', head[16:24])
    return w, h


def main():
    images = sorted(glob.glob(os.path.join(EXPORT_DIR, 'keynote-*.png')))
    if not images:
        sys.exit('no keynote-*.png in %s — run node slides/export-keynote.cjs first' % EXPORT_DIR)

    prs = Presentation()
    prs.slide_width = Emu(12192000)   # 13.333 in — 16:9
    prs.slide_height = Emu(6858000)   # 7.5 in
    blank = prs.slide_layouts[6]

    for img in images:
        w, h = png_size(img)
        assert abs(w / h - 16 / 9) < 0.01, '%s is not 16:9 (%dx%d)' % (img, w, h)
        slide = prs.slides.add_slide(blank)
        slide.shapes.add_picture(img, 0, 0, width=prs.slide_width, height=prs.slide_height)
        print('slide %d ← %s (%dx%d)' % (len(prs.slides._sldIdLst), os.path.basename(img), w, h))

    prs.save(OUT)
    size_kb = os.path.getsize(OUT) // 1024
    print('saved %s (%d slides, %d KB)' % (OUT, len(images), size_kb))


if __name__ == '__main__':
    main()
