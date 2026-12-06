"""Title key art v2 (Jamil 6 Dec: the full title, "I Remember Your Name"): art/raw/title2_gpt.png is 3:4 (GPT couldn't extend it),
so it is snapped to 360x480 art pixels and extended to the title's 360x640 in code:
- TOP rows of night sky (the art's own darkest sky tone, a few single-pixel stars)
- below, the art's bottom grass/rock/path band repeated mirror-wise (seams always meet), each copy a ramp step darker:
  the moor runs on toward the viewer and sinks into the dark the menu buttons sit on
- the crescent is mirrored to wax (lit on the RIGHT, as the journal's moon) and moved right, clear of tall phones' side crop
Usage: python3 tools/art/import_title2.py ramps.json   (ramps.json: RAMPS from js/palette.js)
"""
import sys, json
import numpy as np
from PIL import Image
TOP, BAND = 16, 40  # sky rows added above; the art's bottom band (grass, rocks, path only) used for the moor below
ramps = json.load(open(sys.argv[1]))
cols = [(k, i, c) for k in ramps for i, c in enumerate(ramps[k])]
P = np.array([[int(c[j:j + 2], 16) for j in (1, 3, 5)] for _, _, c in cols], float)
a = np.asarray(Image.open('art/raw/title2_gpt.png').convert('RGB').resize((360, 480), Image.BOX), float)
idx = ((a[:, :, None] - P[None, None]) ** 2).sum(-1).argmin(-1)  # palette index per art pixel
# darker copies: the colour scaled down, snapped back only to colours the art already uses (no foreign hues)
used = np.unique(idx)
def darker(f):
    q = P[used] * f
    return {u: used[((P[used] - q[j]) ** 2).sum(-1).argmin()] for j, u in enumerate(used)}
# the moon: the big pale blob in the upper-left sky; mirror it to wax, then move it right
C = P[idx]; L = C.sum(-1); pale = (C.min(-1) > 150) & (C.max(-1) - C.min(-1) < 70)
from scipy import ndimage
lab, n = ndimage.label(pale[30:110, :70]); big = np.argmax(ndimage.sum(pale[30:110, :70], lab, range(1, n + 1))) + 1
ys, xs = np.where(lab == big); ys = ys + 30
y0, y1, x0, x1 = ys.min() - 3, ys.max() + 4, xs.min() - 3, xs.max() + 4  # the crescent and its dark rim
print('moon box', x0, x1, y0, y1)
sky = np.bincount(idx[:4].ravel()).argmax()
moon = idx[y0:y1, x0:x1][:, ::-1].copy()  # mirrored: lit on the RIGHT (waxing, as the journal's moon)
idx[y0:y1, x0:x1] = sky  # the old spot: plain sky
NX = int(sys.argv[2]) if len(sys.argv) > 2 else 46  # new left edge: clear of the ~36 px tall phones crop off each side
idx[y0:y1, NX:NX + (x1 - x0)] = moon
# extend
out = np.full((640, 360), sky)
rng = np.random.default_rng(6)
for _ in range(9):  # sparse stars in the new sky
    out[rng.integers(1, TOP - 1), rng.integers(4, 356)] = np.argmax(P.sum(-1))
out[TOP:TOP + 480] = idx
band = idx[480 - BAND:]
y, k, d = TOP + 480, 0, band
while y < 640:
    k += 1
    d = d[::-1]  # mirror: every seam meets itself
    blk = d.copy()
    m = darker((.82, .66, .52)[min(k, 3) - 1]); blk = np.vectorize(m.get)(blk)  # each copy darker
    n = min(BAND, 640 - y)
    out[y:y + n] = blk[:n]
    y += n
Image.fromarray(P[out].astype(np.uint8)).save('img/title.png')
print('img/title.png 360x640 written')
