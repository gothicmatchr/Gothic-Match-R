"""Import a generated gem sheet (3x3 grid on flat magenta) into img/gems.png: 9 gems of 28x28 art pixels in a row,
in game order (Diamond, Shield, Plus, Coin, Square, Goblet, Cleave, Slingshot, Crush), snapped to the master palette.

Usage: python3 tools/art/import_gems.py art/raw/gems.jpg ramps.json [out.png]
  out.png other than img/gems.png = a gem skin (e.g. img/gems_reliquary.png): every gem but the Diamond may also use gold, silver, bone (mounts).
  ramps.json: RAMPS from js/palette.js (export it with node; see the session notes).
Steps per cell: magenta -> transparent (with JPEG tolerance), crop to the gem, area-average down to fit 26x26 (one pixel
margin), coverage >= 50% stays opaque, every colour snapped to the nearest palette colour (enemy-only ramps excluded).
"""
import sys, json
import numpy as np
from PIL import Image

G, FIT = 28, 26
src, ramps = sys.argv[1], json.load(open(sys.argv[2]))
# each gem snaps only to its own colour families (keeps the coin gold, the goblet garnet, ...)
FAM = [['obsidian', 'oxblood'], ['sapphire', 'obsidian', 'moon'], ['emerald', 'obsidian'], ['gold', 'obsidian'],
       ['amethyst', 'obsidian'], ['garnet', 'gold', 'obsidian', 'bone'], ['silver', 'obsidian', 'gold', 'garnet', 'leather'],
       ['verdigris', 'moon', 'obsidian'], ['obsidian', 'silver', 'oxblood', 'leather']]
OUT = sys.argv[3] if len(sys.argv) > 3 else 'img/gems.png'
if OUT != 'img/gems.png': FAM = [f if i == 0 else f + [k for k in ('gold', 'silver', 'bone') if k not in f] for i, f in enumerate(FAM)]
hexes = lambda ks: np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ks for c in ramps[k]], float)

im = np.asarray(Image.open(src).convert('RGB'), float)
H, W, _ = im.shape
# background: close to magenta (pure #FF00FF, but JPEG smears it)
d = np.sqrt(((im - [255, 0, 255]) ** 2).sum(-1))
fg = (d > 130) & ~((im[..., 0] > 170) & (im[..., 2] > 170) & (im[..., 1] < 120))
out = Image.new('RGBA', (G * 9, G), (0, 0, 0, 0))
for i in range(9):
    r, c = divmod(i, 3)
    y0, y1, x0, x1 = r * H // 3, (r + 1) * H // 3, c * W // 3, (c + 1) * W // 3
    m = fg[y0:y1, x0:x1]
    P = hexes(FAM[i])
    ys, xs = np.where(m)
    if not len(ys):
        continue
    cy0, cy1, cx0, cx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    cm, cc = m[cy0:cy1, cx0:cx1].astype(float), im[y0:y1, x0:x1][cy0:cy1, cx0:cx1]
    h, w = cm.shape
    s = FIT / max(h, w)
    tw, th = max(1, round(w * s)), max(1, round(h * s))
    cell = np.zeros((G, G, 4), np.uint8)
    ox, oy = (G - tw) // 2, (G - th) // 2
    for ty in range(th):
        for tx in range(tw):
            a0, a1 = int(ty * h / th), max(int(ty * h / th) + 1, int((ty + 1) * h / th))
            b0, b1 = int(tx * w / tw), max(int(tx * w / tw) + 1, int((tx + 1) * w / tw))
            mm, cc2 = cm[a0:a1, b0:b1], cc[a0:a1, b0:b1]
            if mm.mean() < .5:
                continue
            col = (cc2 * mm[..., None]).sum((0, 1)) / mm.sum()
            # the block's darkest quarter keeps outlines crisp: pull towards it a little where the block is mixed
            k = ((P - col) ** 2).sum(1).argmin()
            cell[oy + ty, ox + tx] = [*P[k].astype(int), 255]
    # fill holes: transparent pixels the outside can't reach (light facets keyed out with the magenta; Jamil 4 Dec: the
    # Square gem's 'black dots' were the board showing through 24 of them) take their commonest opaque neighbour
    from scipy import ndimage
    holes = (cell[..., 3] == 0) & ndimage.binary_fill_holes(cell[..., 3] > 0)
    for _ in range(4):
        for y, x in zip(*np.nonzero(holes & (cell[..., 3] == 0))):
            n = [tuple(cell[b, a]) for a, b in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)) if 0 <= a < G and 0 <= b < G and cell[b, a, 3]]
            if n:
                cell[y, x] = max(set(n), key=n.count)
    out.paste(Image.fromarray(cell, 'RGBA'), (i * G, 0))
out.save(OUT, optimize=True)
print(OUT, out.size)
