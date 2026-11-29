"""Import Gemini's side-character sheets: Mutt (art/raw/mutt_sheet.*, 5 poses in the layout of mutt_sheet_ref.json) into
img/mutt.png (5 frames of 51x36 side by side: stand, run1, run2, leap, bite), each pose's outline fitted onto the game's own
pose box; and Andressa (art/raw/andressa_sheet.*, one bust, any aspect) into img/andressa.png, 115 px tall (the enemy's
pixel size on the stage), width from her aspect. Area-averaged down, snapped to the palette, magenta cut out.
Usage: python3 tools/art/import_extras.py ramps.json
"""
import sys, json, os
import numpy as np
from PIL import Image
ramps = json.load(open(sys.argv[1]))
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ramps for c in ramps[k]], float)
src = lambda k: next(p for p in (f'art/raw/{k}_sheet.png', f'art/raw/{k}_sheet.jpg') if os.path.exists(p))
def load(p):
    a = np.asarray(Image.open(p).convert('RGB'), float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return a, ~((((r + b) / 2 - g > 55) & (r > 110) & (b > 90)) | ((b > g + 25) & (r > g + 25)))  # magenta, its pink fringe, and dark magenta smears
def bbox(m):
    ys, xs = np.where(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def down(a, m, tw, th, cover=.5):  # area-average the opaque pixels of a (h,w) region into tw x th, snapped to the palette
    h, w = m.shape; out = np.zeros((th, tw, 4), np.uint8)
    for ty in range(th):
        for tx in range(tw):
            y0, y1 = int(ty * h / th), max(int(ty * h / th) + 1, int((ty + 1) * h / th)); x0, x1 = int(tx * w / tw), max(int(tx * w / tw) + 1, int((tx + 1) * w / tw))
            mm = m[y0:y1, x0:x1].astype(float)
            if mm.mean() < cover: continue
            col = (a[y0:y1, x0:x1] * mm[..., None]).sum((0, 1)) / mm.sum()
            out[ty, tx] = [*P[((P - col) ** 2).sum(1).argmin()].astype(int), 255]
    return out
# Mutt
lay = json.load(open('art/raw/mutt_sheet_ref.json')); S = lay['scale']
a, m = load(src('mutt')); sx, sy = a.shape[1] / (lay['size'][0] * S), a.shape[0] / (lay['size'][1] * S)
ra, rm = load('art/raw/mutt_sheet_ref.png')
frames = []
MIRROR = 1  # Gemini drew him facing right; the game's frames face left
for k in ('stand', 'run1', 'run2', 'leap', 'bite'):
    X, Y, W, H = lay['parts'][k]; G = 6  # each pose's box, padded halfway into the gaps (Gemini drifts)
    gx0, gy0, gx1, gy1 = [round(v) for v in ((X - G / 2) * S * sx, (Y - G / 2) * S * sy, (X + W + G / 2) * S * sx, (Y + H + G / 2) * S * sy)]
    gm = m[gy0:gy1, gx0:gx1]; bx0, by0, bx1, by1 = bbox(gm)
    rx0, ry0, rx1, ry1 = bbox(rm[Y * S:(Y + H) * S, X * S:(X + W) * S]); rx0, ry0, rx1, ry1 = rx0 // S, ry0 // S, -(-rx1 // S), -(-ry1 // S)
    f = np.zeros((H, W, 4), np.uint8)
    f[ry0:ry1, rx0:rx1] = down(a[gy0:gy1, gx0:gx1][by0:by1, bx0:bx1], gm[by0:by1, bx0:bx1], rx1 - rx0, ry1 - ry0)
    frames.append(f[:, ::-1] if MIRROR else f)
Image.fromarray(np.concatenate(frames, 1), 'RGBA').save('img/mutt.png', optimize=True); print('img/mutt.png', (51 * 5, 36))
# Andressa
a, m = load(src('andressa')); x0, y0, x1, y1 = bbox(m); TH = 115; TW = round(TH * (x1 - x0) / (y1 - y0))
o = down(a[y0:y1, x0:x1], m[y0:y1, x0:x1], TW, TH)
op = o[..., 3] > 0; nb = sum(np.roll(np.roll(op, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) - op
o[op & (nb < 2)] = 0  # stray specks (the thin string broke up against the magenta)
cols = np.where(o[..., 3].any(0))[0]; bx = [x for x in cols if x > TW * .7]  # the bow: its two tips are the top and bottom of the right part
tip = lambda f: (lambda ys: (int(np.where(o[ys, int(TW * .7):, 3] > 0)[0][0] + TW * .7), ys))(f(np.where(o[:, int(TW * .7):, 3].any(1))[0]))
top, bot, nock = tip(min), tip(max), (round(TW * .42), round(TH * .49))  # the nock sits at her drawing hand
S = np.array([*P[((P - [232, 220, 192]) ** 2).sum(1).argmin()].astype(int), 255], np.uint8)
for (ax, ay), (bx_, by) in ((top, nock), (nock, bot)):  # a clean, taut string, 1 px
    n = max(abs(bx_ - ax), abs(by - ay))
    for i in range(n + 1): o[round(ay + (by - ay) * i / n), round(ax + (bx_ - ax) * i / n)] = S
Image.fromarray(o, 'RGBA').save('img/andressa.png', optimize=True); print('img/andressa.png', (TW, TH))
