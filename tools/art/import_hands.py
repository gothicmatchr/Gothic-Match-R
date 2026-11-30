#!/usr/bin/env python3
"""Cut GPT's empty-hands sheet (art/raw/hands.png, prompt tools/art/hands_gpt_prompt.txt) into img/hands.png: a 6x6 atlas of
48x48 art-pixel cells (rows: skin, leather glove, wraps, gauntlet, skin 3/4, gauntlet 3/4; columns: grip narrow/medium/wide,
closed fist, relaxed, open). GPT's sheet came back 1254 px with ~194.6 px cells (4.05 px per art px): each art pixel is the
median of its block's inner pixels, snapped to the palette; magenta and grid lines dropped, stray bits off the hand removed.
Usage: python3 tools/art/import_hands.py ramps.json"""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
R = json.load(open(sys.argv[1]))
ROWFAM = [['skin'], ['leather', 'bone'], ['skin', 'bone'], ['silver', 'gold'], ['skin'], ['silver', 'gold']]  # per row:
# each material snaps to its own ramps only (bare skin highlights were landing on gold)
pal = lambda fams: np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ['obsidian'] + fams for c in R[k]], float)
a = np.asarray(Image.open('art/raw/hands.png').convert('RGB')).astype(float)
CELL = 194.6; Q = CELL / 48; O = 1.2                    # O: phase of the art-pixel grid (least in-block variance)
out = np.zeros((288, 288, 4), np.uint8)
for r in range(6):
    P = pal(ROWFAM[r])
    for c in range(6):
        y0, x0 = 2 + r * CELL + O, 2 + c * CELL + O
        cell = np.zeros((48, 48, 4), np.uint8)
        for i in range(48):
            for j in range(48):
                b = a[int(y0 + i * Q) + 1:int(y0 + (i + 1) * Q) - 1, int(x0 + j * Q) + 1:int(x0 + (j + 1) * Q) - 1].reshape(-1, 3)
                m = np.median(b, 0)
                if (m[0] > 170 and m[2] > 170 and m[1] < 120) or (90 < m[0] < 150 and m[2] < 150 and m[1] < 40): continue
                cell[i, j] = list(P[((P - m) ** 2).sum(1).argmin()].astype(int)) + [255]
        lab, n = ndimage.label(cell[..., 3] > 0)        # keep the hand (largest blob) only
        if n:
            big = 1 + np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)))
            cell[lab != big] = 0
        out[r * 48:(r + 1) * 48, c * 48:(c + 1) * 48] = cell
Image.fromarray(out).save('img/hands.png')
print('img/hands.png written')
