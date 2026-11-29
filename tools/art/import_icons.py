"""Import Jamil's generated HUD icon sheet (4x4 grid on magenta, purple grid lines) into img/ui/*.png at the game's icon
sizes, each snapped to its own palette ramps. Skipped: the coin (a 'C' that reads as a copyright mark), the ward (text in
it) and the lantern; the helm cell holds two helms, the right one (closed visor) is used.

Usage: python3 tools/art/import_icons.py art/raw/ui_icons.jpg ramps.json
"""
import sys, json, os
import numpy as np
from PIL import Image

src, ramps = sys.argv[1], json.load(open(sys.argv[2]))
os.makedirs('img/ui', exist_ok=True)
im = np.asarray(Image.open(src).convert('RGB'), float)
H, W, _ = im.shape
r, g, b = im[..., 0], im[..., 1], im[..., 2]
bg = (r > 110) & (b > 110) & (g < 110)  # magenta and the purple grid lines (dark outlines stay)
bg |= (np.abs(r - b) < 45) & (r > 55) & (g < 60)  # the dark purple grid lines

# (row, col, name, w, h, colour families, x-range within the cell as fractions)
SPEC = [(0, 0, 'a0', 13, 11, ['silver', 'gold', 'obsidian'], (0, 1)), (0, 1, 'a1', 13, 11, ['silver', 'gold', 'obsidian'], (.48, 1)),
        (0, 2, 'a2', 13, 11, ['silver', 'leather', 'obsidian'], (0, 1)), (0, 3, 'a3', 13, 11, ['silver', 'gold', 'leather', 'obsidian'], (0, 1)),
        (1, 0, 'item_draught', 20, 20, ['oxblood', 'bone', 'leather', 'moon', 'obsidian'], (0, 1)),
        (1, 1, 'item_glass', 20, 20, ['leather', 'bone', 'gold', 'moon', 'obsidian'], (0, 1)),
        (1, 2, 'item_holy', 20, 20, ['sapphire', 'moon', 'bone', 'leather', 'obsidian'], (0, 1)),
        (1, 3, 'item_hammer', 20, 20, ['silver', 'leather', 'obsidian'], (0, 1)),
        (2, 1, 'pip', 9, 10, ['oxblood', 'obsidian'], (0, 1)), (2, 3, 'pouch', 14, 14, ['leather', 'gold', 'obsidian'], (0, 1)),
        (3, 0, 'chalice', 25, 24, ['gold', 'obsidian'], (0, 1))]
for row, col, name, tw0, th0, fam, xr in SPEC:
    P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in fam for c in ramps[k]], float)
    y0, y1 = row * H // 4 + 16, (row + 1) * H // 4 - 16
    x0, x1 = col * W // 4 + 16, (col + 1) * W // 4 - 16
    x0, x1 = x0 + int((x1 - x0) * xr[0]), x0 + int((x1 - x0) * xr[1])
    m = ~bg[y0:y1, x0:x1]
    ys, xs = np.where(m)
    cy0, cy1, cx0, cx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    cm, cc = m[cy0:cy1, cx0:cx1].astype(float), im[y0:y1, x0:x1][cy0:cy1, cx0:cx1]
    h, w = cm.shape
    s = min(tw0 / w, th0 / h)
    tw, th = max(1, round(w * s)), max(1, round(h * s))
    out = np.zeros((th0, tw0, 4), np.uint8)
    ox, oy = (tw0 - tw) // 2, (th0 - th) // 2
    for ty in range(th):
        for tx in range(tw):
            a0, a1 = int(ty * h / th), max(int(ty * h / th) + 1, int((ty + 1) * h / th))
            b0, b1 = int(tx * w / tw), max(int(tx * w / tw) + 1, int((tx + 1) * w / tw))
            mm = cm[a0:a1, b0:b1]
            if mm.mean() < .45:
                continue
            col_ = (cc[a0:a1, b0:b1] * mm[..., None]).sum((0, 1)) / mm.sum()
            out[oy + ty, ox + tx] = [*P[((P - col_) ** 2).sum(1).argmin()].astype(int), 255]
    Image.fromarray(out, 'RGBA').save(f'img/ui/{name}.png', optimize=True)
    print(name, (tw0, th0))
