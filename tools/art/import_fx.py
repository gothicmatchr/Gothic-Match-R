#!/usr/bin/env python3
"""GPT's effects sheet (art/raw/fx_sheet.webp) -> img/fx.png.
The sheet has drawn grid lines, non-square cells and ~3 screen px per art pixel. Each cell's inside is cut out,
magenta keyed, box-sampled back to 1 art pixel (best phase per cell), snapped to the FX ramps, and packed into a
uniform atlas: 11 rows (one effect each, frames left to right), CW x CH art px per cell, same offset as the source."""
import sys, numpy as np
from PIL import Image
SRC = sys.argv[1] if len(sys.argv) > 1 else 'art/raw/fx_sheet.webp'
F = 3                      # source px per art pixel
CW, CH = 54, 39            # atlas cell (art px)
FRAMES = [6, 6, 5, 6, 6, 5, 6, 6, 6, 5, 4]
RAMPS = {  # js/palette.js: silver, gold, leather, bone, osteel, verdigris, obsidian (+ emerald for heal)
 'silver': '1c1e26 2e3240 4a505e 6e7684 9aa2ae c4cad2 eceef2', 'gold': '2a1c0a 3a2a10 6b4e1e a07a32 c9a24a e8d08a fff2c4',
 'leather': '1a100c 2a1a12 4a3020 6e4a30 9a6a44 c4945e', 'bone': '6a5e4e a89880 d8ccb4 f4ecdc',
 'osteel': '14170f 232a1c 36402c 4c5840 66725a 8a9478 bcc2ac', 'verd': '12241f 1e3a36 2f5e55 4f8a7a 8cc0aa',
 'obs': '0a080c 141018 1f1a24 2c2533', 'emerald': '124a2c 1e7442 34a05a 6cc884', 'white': 'ffffff'}
PAL = np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for r in RAMPS.values() for h in r.split()], float)
im = np.array(Image.open(SRC).convert('RGB')).astype(int)
H, W = im.shape[:2]
mag = (im[:, :, 0] > 150) & (im[:, :, 1] < 110) & (im[:, :, 2] > 150) & (np.abs(im[:, :, 0] - im[:, :, 2]) < 70)
def lines(frac):  # grid lines: runs of mostly non-magenta rows/cols
    idx = [i for i, v in enumerate(frac) if v > .5]; out = []
    for i in idx:
        if out and i - out[-1][1] <= 1: out[-1][1] = i
        else: out.append([i, i])
    return out
gl = (im[:, :, 1] < 30) & (im[:, :, 0] > 100) & (im[:, :, 2] > 100) & (np.abs(im[:, :, 0] - im[:, :, 2]) < 25) & (im[:, :, 0] < 215)
cols = lines(gl[:, :W * 3 // 4].mean(0) * 1.6); rows = lines(gl[:, :W * 3 // 4].mean(1) * 1.6)
if rows[0][0] > 20: rows.insert(0, [-2, -2])  # the top border is cut off
if cols[0][0] > 20: cols.insert(0, [-2, -2])
print('grid', len(cols), 'x', len(rows))
assert len(rows) >= 12 and len(cols) >= 7, 'grid not found'
atlas = np.zeros((CH * 11, CW * 6, 4), np.uint8)
for ri, n in enumerate(FRAMES):
    y0, y1 = rows[ri][1] + 2, rows[ri + 1][0] - 1
    for ci in range(n):
        x0, x1 = cols[ci][1] + 2, cols[ci + 1][0] - 1
        best = None
        for ox in range(F):
            for oy in range(F):
                c = im[y0 + oy:y1, x0 + ox:x1]; m = mag[y0 + oy:y1, x0 + ox:x1]
                h, w = (c.shape[0] // F) * F, (c.shape[1] // F) * F
                b = c[:h, :w].reshape(h // F, F, w // F, F, 3); bm = m[:h, :w].reshape(h // F, F, w // F, F)
                var = (b.var(axis=(1, 3)).sum(-1) * (~bm).all(axis=(1, 3))).sum()
                if best is None or var < best[0]: best = (var, b, bm)
        _, b, bm = best
        op = (~bm).mean(axis=(1, 3)) > .5
        rgb = np.where((~bm)[..., None], b, 0).sum(axis=(1, 3)) / np.maximum(1, (~bm).sum(axis=(1, 3)))[..., None]
        d = ((rgb[:, :, None, :] - PAL[None, None]) ** 2).sum(-1); snap = PAL[d.argmin(-1)]
        out = np.zeros((CH, CW, 4), np.uint8); hh, ww = min(CH, op.shape[0]), min(CW, op.shape[1])
        out[:hh, :ww, :3] = snap[:hh, :ww]; out[:hh, :ww, 3] = op[:hh, :ww] * 255
        atlas[ri * CH:(ri + 1) * CH, ci * CW:(ci + 1) * CW] = out
Image.fromarray(atlas).save('img/fx.png')
print('img/fx.png', atlas.shape[1], 'x', atlas.shape[0])
