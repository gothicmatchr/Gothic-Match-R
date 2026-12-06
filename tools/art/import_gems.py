"""Import a generated gem sheet (3x3 grid on flat magenta) into img/gems.png: 9 gems of 28x28 art pixels in a row,
in game order (Diamond, Shield, Plus, Coin, Square, Goblet, Cleave, Slingshot, Crush), snapped to the master palette.

Usage: python3 tools/art/import_gems.py art/raw/gems.jpg ramps.json [out.png] [--wide] [--strict]
  5 Dec gothic set (Diamond = GPT's black water drop pasted into cell 0: art/raw/gems_drop_gpt.png -> gems_gothic2/cathedral2_gpt.png):
  import_gems.py art/raw/gems_gothic2_gpt.png ramps.json --wide --strict --lift=4:2 --cold0 --lift=6:1:bone,silver --swap=6:leather>gold
  5 Dec Cathedral skin: import_gems.py art/raw/gems_cathedral2_gpt.png ramps.json img/gems_cathedral.png --strict --cold0 --fam=0:bone --swap=2:silver>emerald --swap=3:silver>gold --swap=4:emerald>amethyst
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
FLAGS = {a for a in sys.argv if a.startswith('--')}; sys.argv = [a for a in sys.argv if not a.startswith('--')]
OUT = sys.argv[3] if len(sys.argv) > 3 else 'img/gems.png'
WIDE = OUT != 'img/gems.png' or '--wide' in FLAGS  # mounts in gold/silver/bone (skins, and the 5 Dec gothic set)
if WIDE: FAM = [f + ['silver'] if i == 0 else f + [k for k in ('gold', 'silver', 'bone') if k not in f] for i, f in enumerate(FAM)]
# --swap=I:src>dst (repeatable): gem I is painted in src (snapped there), then moved to dst by ramp position; keeps every
# kind's colour when GPT repaints a skin in other hues (5 Dec Cathedral set: silver cross, silver coin, green square)
SWAP = [(int(a[7:].split(':')[0]), *a.split(':')[1].split('>')) for a in FLAGS if a.startswith('--swap=')]
for i, a, b in SWAP:
    if a not in FAM[i]: FAM[i] = [a] + FAM[i]
    FAM[i] = [k for k in FAM[i] if not (k == 'bone' and a != 'leather') and not (k == 'gold' and b == 'gold')]  # greys must land on src, not bone; a gold target keeps gold out of the snap
for a in FLAGS:  # --fam=I:ramp adds a colour family to gem I (5 Dec Diamond tests: the thorn knot is brown)
    if a.startswith('--fam='): FAM[int(a[6:].split(':')[0])].append(a.split(':')[1])
hexes = lambda ks: np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ks for c in ramps[k]], float)

im = np.asarray(Image.open(src).convert('RGB'), float)
H, W, _ = im.shape
# background: close to magenta (pure #FF00FF, but JPEG smears it)
d = np.sqrt(((im - [255, 0, 255]) ** 2).sum(-1))
STRICT = '--strict' in FLAGS  # GPT PNG: only near-pure magenta is background (bright violet facets were keyed out)
fg = (d > 130) & ~((im[..., 0] > 170) & (im[..., 2] > 170) & (im[..., 1] < 120)) if not STRICT else (d > 90)
out = Image.new('RGBA', (G * 9, G), (0, 0, 0, 0))
for i in range(9):
    r, c = divmod(i, 3)
    y0, y1, x0, x1 = r * H // 3, (r + 1) * H // 3, c * W // 3, (c + 1) * W // 3
    m = fg[y0:y1, x0:x1]
    if STRICT:  # keep the cell's main gem and what touches its box: spikes of the gem below poking into this cell are dropped
        from scipy import ndimage
        lab, n = ndimage.label(m)
        if n > 1:
            big = np.bincount(lab.ravel())[1:].argmax() + 1; by, bx = np.where(lab == big)
            keep = [big] + [j for j, sl in enumerate(ndimage.find_objects(lab), 1) if j != big and sl[0].start >= by.min() - 6 and sl[0].stop <= by.max() + 6 and sl[1].start >= bx.min() - 6 and sl[1].stop <= bx.max() + 6]
            m = np.isin(lab, keep)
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
    for fl in FLAGS:  # --lift=4:1: gem 4's own first-family tones moved N steps up their ramp (GPT painted the gothic amethyst dark)
        if fl.startswith('--lift='):
            pp = fl[7:].split(':'); gi, n = int(pp[0]), int(pp[1])  # --lift=I:N[:ramp,ramp] (default: the gem's first family)
            for rk in (pp[2].split(',') if len(pp) > 2 else [FAM[i][0]]) if gi == i else []:
                R = [tuple(int(c[j:j + 2], 16) for j in (1, 3, 5)) for c in ramps[rk]]
                for yy in range(G):
                    for xx in range(G):
                        t = tuple(int(v) for v in cell[yy, xx, :3])
                        if cell[yy, xx, 3] and t in R: cell[yy, xx, :3] = R[min(len(R) - 1, R.index(t) + n)]
    for si, a_, b_ in SWAP:
        if si == i:
            A = [tuple(int(c[j:j + 2], 16) for j in (1, 3, 5)) for c in ramps[a_]]; B = [tuple(int(c[j:j + 2], 16) for j in (1, 3, 5)) for c in ramps[b_]]
            for yy in range(G):
                for xx in range(G):
                    t = tuple(int(v) for v in cell[yy, xx, :3])
                    if cell[yy, xx, 3] and t in A: cell[yy, xx, :3] = B[round(A.index(t) * (len(B) - 1) / (len(A) - 1))]
    if i == 0 and '--cold0' in FLAGS:  # Diamond's heart red -> cold pale moon light (Jamil 5 Dec: too close to the Goblet's wine)
        mo = [tuple(int(c[j:j + 2], 16) for j in (1, 3, 5)) for c in ramps['moon']]
        ob = [tuple(int(c[j:j + 2], 16) for j in (1, 3, 5)) for c in ramps['obsidian']]
        for yy in range(G):
            for xx in range(G):
                r, g, b = (int(v) for v in cell[yy, xx, :3])
                if cell[yy, xx, 3] and r > g + 35:
                    L = .3 * r + .59 * g + .11 * b
                    cell[yy, xx, :3] = ob[3] if L < 45 else ob[4] if L < 70 else mo[0] if L < 95 else mo[1] if L < 120 else mo[2] if L < 160 else mo[3]
    out.paste(Image.fromarray(cell, 'RGBA'), (i * G, 0))
out.save(OUT, optimize=True)
print(OUT, out.size)
