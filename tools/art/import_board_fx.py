#!/usr/bin/env python3
"""GPT's board effects sheet (art/raw/board_fx.png, tools/art/board_fx_gpt_prompt.txt) -> img/board_fx.png.
6 x 6 cells with drawn grid lines (found by their dark purple), ~4.2 screen px per art px. Each cell's inside is cut
EDGE TO EDGE (the cut and gust rows tile, so nothing is re-centred or cropped), split into 48 x 48 blocks, magenta keyed,
median colour snapped to the palette. Rows: 0 sword cut tile (bottom-left to top-right), 1 cut tip, 2 cut scar,
3 sea gust tile (left to right, loops), 4 spray burst, 5 chain lash. numpy + PIL only."""
import re, numpy as np
from PIL import Image
T = 48
src = open('js/palette.js').read()
USE = 'obsidian midnight moon silver sapphire bone'.split()  # no violets: they only caught the magenta fringe
PAL = np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for k in USE
                for h in re.findall(r'#([0-9a-f]{6})', re.search(k + r':\[([^\]]*)\]', src).group(1))], float)
a = np.asarray(Image.open('art/raw/board_fx.png').convert('RGB')).astype(float)
line = (np.abs(a - [128, 0, 128]).sum(2) < 120) | ((a[..., 0] < 150) & (a[..., 1] < 40) & (a[..., 2] < 150) & (a[..., 0] > 60))
def bands(f):
    idx = np.where(f > .6)[0]; out = []; s = p = idx[0]
    for i in idx[1:]:
        if i != p + 1: out.append((s, p)); s = i
        p = i
    return out + [(s, p)]
cols, rows = bands(line.mean(0)), bands(line.mean(1))
key = (np.abs(a - [255, 0, 255]).sum(2) < 200) | line | ((a[..., 0] - a[..., 1] > 70) & (a[..., 2] - a[..., 1] > 70) & (a[..., 0] > 140))  # magenta and its pink fringe
out = np.zeros((T * 6, T * 6, 4), np.uint8)
for ri in range(6):
    y0, y1 = rows[ri][1] + 1, rows[ri + 1][0]
    ys = np.linspace(y0, y1, T + 1).round().astype(int)
    for ci in range(6):
        x0, x1 = cols[ci][1] + 1, cols[ci + 1][0]
        xs = np.linspace(x0, x1, T + 1).round().astype(int)
        for j in range(T):
            for i in range(T):
                blk, k = a[ys[j]:ys[j+1], xs[i]:xs[i+1]].reshape(-1, 3), key[ys[j]:ys[j+1], xs[i]:xs[i+1]].ravel()
                if k.mean() >= .5: continue
                col = np.median(blk[~k], 0)
                out[ri*T+j, ci*T+i] = [*PAL[((PAL - col) ** 2).sum(1).argmin()].astype(int), 255]
Image.fromarray(out).save('img/board_fx.png'); print('img/board_fx.png', out.shape[1], 'x', out.shape[0])
