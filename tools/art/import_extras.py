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
# Andressa: three bow frames (art/raw/andressa_frames.*: ready, full draw, loosed) if Gemini has painted them, else the one bust
fr = next((p for p in ('art/raw/andressa_frames.png', 'art/raw/andressa_frames.jpg') if os.path.exists(p)), None)
if fr:
    a, m = load(fr); colhas = m.any(0); runs, x = [], 0
    while x < len(colhas):  # the three panels: column runs of content split by empty gaps
        if colhas[x]:
            x0 = x
            while x < len(colhas) and colhas[x]: x += 1
            runs.append([x0, x])
        x += 1
    while len(runs) > 3:  # merge across thin gaps (bowstring breaks) until three panels remain
        g = [runs[i + 1][0] - runs[i][1] for i in range(len(runs) - 1)]; i = g.index(min(g)); runs[i:i + 2] = [[runs[i][0], runs[i + 1][1]]]
    boxes = [bbox(m[:, x0:x1]) for x0, x1 in runs]
    # anchor each frame on its body: left edge (quiver/elbow) and the top of the hood (topmost pixel in the left 55%)
    anc = [(x0 + b[0], np.where(m[:, x0 + b[0]:x0 + b[0] + int((b[2] - b[0]) * .55)].any(1))[0].min()) for (x0, x1), b in zip(runs, boxes)]
    rel = [(x0 + b[0] - ax, b[1] - ay, x0 + b[2] - ax, b[3] - ay) for (x0, x1), b, (ax, ay) in zip(runs, boxes, anc)]
    U = (min(r[0] for r in rel), min(r[1] for r in rel), max(r[2] for r in rel), max(r[3] for r in rel))
    TH = 128; s = TH / (U[3] - U[1]); TW = round((U[2] - U[0]) * s)  # one scale for all frames; 128 px tall with the bow
    out = []
    for (ax, ay) in anc:
        X0, Y0 = ax + U[0], ay + U[1]; X1, Y1 = X0 + round(TW / s), Y0 + round(TH / s)
        pa = np.zeros((Y1 - Y0, X1 - X0, 3)); pm = np.zeros((Y1 - Y0, X1 - X0), bool)
        sy0, sx0 = max(0, Y0), max(0, X0); sy1, sx1 = min(a.shape[0], Y1), min(a.shape[1], X1)
        pa[sy0 - Y0:sy1 - Y0, sx0 - X0:sx1 - X0] = a[sy0:sy1, sx0:sx1]; pm[sy0 - Y0:sy1 - Y0, sx0 - X0:sx1 - X0] = m[sy0:sy1, sx0:sx1]
        o = down(pa, pm, TW, TH); op = o[..., 3] > 0; nb = sum(np.roll(np.roll(op, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) - op
        o[op & (nb < 1)] = 0
        # redraw the thin parts as clean 1 px lines (they break up when scaled down): the string, from Gemini's own string pixels
        sm = pm & (pa[..., 0] > 190) & (pa[..., 1] > 175) & (pa[..., 2] > 130)
        ys, xs = np.where(sm); right = int(TW * .6)
        rt = np.where(o[:, right:, 3].any(1))[0]; top = (right + int(np.where(o[rt.min(), right:, 3])[0].mean()), int(rt.min())); bot = (right + int(np.where(o[rt.max(), right:, 3])[0].mean()), int(rt.max()))
        BONE = np.array([*P[((P - [232, 220, 192]) ** 2).sum(1).argmin()].astype(int), 255], np.uint8); WOOD = np.array([*P[((P - [74, 52, 34]) ** 2).sum(1).argmin()].astype(int), 255], np.uint8)
        def line(p0, p1, col):
            n = max(abs(p1[0] - p0[0]), abs(p1[1] - p0[1]), 1)
            for i in range(n + 1): o[round(p0[1] + (p1[1] - p0[1]) * i / n), round(p0[0] + (p1[0] - p0[0]) * i / n)] = col
        k = len(out)
        if k < 2 and len(xs):  # drawn: the nock is the string's leftmost point; the shaft runs from it to the arrowhead
            j = xs.argmin(); nock = (int(xs[j] * s), int(ys[j] * s))
            row = o[nock[1] - 2:nock[1] + 3, :, 3].any(0); head = int(np.where(row)[0].max())
            line(nock, (head - 3, nock[1]), WOOD); line(top, nock, BONE); line(nock, bot, BONE)
        else:  # loosed: the string snaps straight between the tips
            line(top, bot, BONE)
            rose = [np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)]) for c in ramps.get('rose', [])]
            for c in rose: o[(o[..., :3] == c).all(-1) & (o[..., 3] > 0)] = BONE  # the snap lines: bone, never pink
            band = o[:, top[0] - 2:top[0] + 8]; rgb = band[..., :3].astype(int)
            band[(band[..., 3] > 0) & (rgb[..., 0] > 140) & (rgb[..., 0] > rgb[..., 1] + 25)] = BONE  # pinkish snap lines beside the string
        out.append(o)
    Image.fromarray(np.concatenate(out, 1), 'RGBA').save('img/andressa.png', optimize=True); print('img/andressa.png 3 frames', (TW, TH)); sys.exit()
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
