"""Summon portraits (GPT, tools/art/summons_gpt_prompt.txt): art/raw/summons_a.png + summons_b.png -> img/summons.png.
Finds each sheet's purple grid, trims every cell to the Cameo window's 86:67 shape (centred), reduces it to 86 x 67 art px
(box filter) and snaps every pixel to the palette (RAMPS). Output: one row per summon, 5 frames (idle, breath, wind-up,
strike, follow-through) of 86 x 67, rows in ROWS order. Usage: python3 tools/art/import_summons.py ramps.json"""
import sys, json
import numpy as np
from PIL import Image
W, H, F = 86, 67, 5
# take 2 (Jamil 4 Dec): summons2_a = Mutt, Jack, Andressa, Harrow's thrown stool, Dask's vial; summons2_b = portal, hounds, soldiers, hell
ROWS = [('2_a', 0, 'mutt'), ('2_a', 1, 'jack'), ('2_a', 2, 'archer'), ('2_a', 4, 'vial'),
        ('2_b', 0, 'portal'), ('2_b', 1, 'hounds'), ('2_b', 2, 'soldiers'), ('2_b', 3, 'hell'), ('2_a', 3, 'stool')]
BIAS = {'mutt': 1}  # where the 86:67 window sits in GPT's wider cell (0 left, .5 centred, 1 right); Mutt's snout left the frame (Jamil 5 Dec)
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
    line = (r > 90) & (b > 90) & (g < 60) & (abs(r - b) < 50)  # take 1 purple #800080, take 2 bright magenta
    xs = runs(np.where(line.mean(0) > .5)[0]); ys = runs(np.where(line.mean(1) > .5)[0])
    I = 3  # inset: GPT's grid lines bleed a pixel or two into the cells
    return a, [(xs[i][1] + 1 + I, xs[i + 1][0] - I) for i in range(len(xs) - 1)], [(ys[i][1] + 1 + I, ys[i + 1][0] - I) for i in range(len(ys) - 1)]
sheets = {k: cells(f'art/raw/summons{k}.png') for k in {r[0] for r in ROWS}}
out = np.zeros((H * len(ROWS), W * F, 4), np.uint8)
for ri, (k, row, name) in enumerate(ROWS):
    a, cx, cy = sheets[k]; y0, y1 = cy[row]
    for f in range(F):
        x0, x1 = cx[f]; cw, ch = x1 - x0, y1 - y0
        tw = min(cw, round(ch * W / H)); th = min(ch, round(tw * H / W))  # trim to 86:67, centred
        X0, Y0 = x0 + round((cw - tw) * BIAS.get(name, .5)), y0 + (ch - th) // 2
        cell = Image.fromarray(a[Y0:Y0 + th, X0:X0 + tw].astype(np.uint8)).resize((W, H), Image.BOX)
        c = np.asarray(cell).astype(float)
        q = P[((c[..., None, :] - P[None, None]) ** 2).sum(-1).argmin(-1)]
        out[ri * H:(ri + 1) * H, f * W:(f + 1) * W, :3] = q; out[ri * H:(ri + 1) * H, f * W:(f + 1) * W, 3] = 255
Image.fromarray(out, 'RGBA').save('img/summons.png', optimize=True)
print('img/summons.png', out.shape, [r[2] for r in ROWS])
