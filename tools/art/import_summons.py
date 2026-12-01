"""Summon portraits (GPT, tools/art/summons_gpt_prompt.txt): art/raw/summons_a.png + summons_b.png -> img/summons.png.
Finds each sheet's purple grid, trims every cell to the Cameo window's 86:67 shape (centred), reduces it to 86 x 67 art px
(box filter) and snaps every pixel to the palette (RAMPS). Output: one row per summon, 5 frames (idle, breath, wind-up,
strike, follow-through) of 86 x 67, rows in ROWS order. Usage: python3 tools/art/import_summons.py ramps.json"""
import sys, json
import numpy as np
from PIL import Image
W, H, F = 86, 67, 5
ROWS = [('a', 0, 'mutt'), ('a', 1, 'jack'), ('a', 2, 'archer'), ('a', 4, 'archers'),  # a row 3 (wrist knife) dropped: hands
        ('b', 0, 'portal'), ('b', 1, 'hounds'), ('b', 2, 'soldiers'), ('b', 3, 'hell')]
ramps = json.load(open(sys.argv[1]))
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ramps for c in ramps[k]], float)
def runs(v):
    out, s, p = [], v[0], v[0]
    for x in v[1:]:
        if x != p + 1: out.append((s, p)); s = x
        p = x
    return out + [(s, p)]
def cells(path):
    a = np.asarray(Image.open(path).convert('RGB')).astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    line = (r > 90) & (r < 200) & (b > 90) & (b < 200) & (g < 60)
    xs = runs(np.where(line.mean(0) > .5)[0]); ys = runs(np.where(line.mean(1) > .5)[0])
    I = 3  # inset: GPT's grid lines bleed a pixel or two into the cells
    return a, [(xs[i][1] + 1 + I, xs[i + 1][0] - I) for i in range(len(xs) - 1)], [(ys[i][1] + 1 + I, ys[i + 1][0] - I) for i in range(len(ys) - 1)]
sheets = {k: cells(f'art/raw/summons_{k}.png') for k in 'ab'}
out = np.zeros((H * len(ROWS), W * F, 4), np.uint8)
for ri, (k, row, name) in enumerate(ROWS):
    a, cx, cy = sheets[k]; y0, y1 = cy[row]
    for f in range(F):
        x0, x1 = cx[f]; cw, ch = x1 - x0, y1 - y0
        tw = min(cw, round(ch * W / H)); th = min(ch, round(tw * H / W))  # trim to 86:67, centred
        X0, Y0 = x0 + (cw - tw) // 2, y0 + (ch - th) // 2
        cell = Image.fromarray(a[Y0:Y0 + th, X0:X0 + tw].astype(np.uint8)).resize((W, H), Image.BOX)
        c = np.asarray(cell).astype(float)
        q = P[((c[..., None, :] - P[None, None]) ** 2).sum(-1).argmin(-1)]
        out[ri * H:(ri + 1) * H, f * W:(f + 1) * W, :3] = q; out[ri * H:(ri + 1) * H, f * W:(f + 1) * W, 3] = 255
Image.fromarray(out, 'RGBA').save('img/summons.png', optimize=True)
print('img/summons.png', out.shape, [r[2] for r in ROWS])
