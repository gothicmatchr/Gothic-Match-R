#!/usr/bin/env python3
"""Usage: python3 tools/art/import_board_fx.py [board_fx|board_fx2|board_fx3|board_fx4]   (default board_fx)
GPT's board effects sheet (art/raw/board_fx.png, tools/art/board_fx_gpt_prompt.txt) -> img/board_fx.png.
6 x 6 cells with drawn grid lines (found by their dark purple), ~4.2 screen px per art px. Each cell's inside is cut
EDGE TO EDGE (the cut and gust rows tile, so nothing is re-centred or cropped), split into 48 x 48 blocks, magenta keyed,
median colour snapped to the palette. Rows: 0 sword cut tile (bottom-left to top-right), 1 cut tip, 2 cut scar,
3 sea gust tile (left to right, loops), 4 spray burst, 5 chain lash. numpy + PIL only."""
import re, numpy as np
from PIL import Image
T = 48
src = open('js/palette.js').read()
import sys
NAME = sys.argv[1] if len(sys.argv) > 1 else 'board_fx'
# no violets: they only caught the magenta fringe
USE = {'board_fx': 'obsidian midnight moon silver sapphire bone',
       'board_fx2': 'obsidian midnight moon silver bone leather gold oxblood emerald verdigris',
       'board_fx3': 'obsidian midnight moon silver bone leather gold oxblood sapphire verdigris',
       'board_fx4': 'obsidian midnight moon silver bone gold verdigris'}[NAME].split()
PAL = np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for k in USE
                for h in re.findall(r'#([0-9a-f]{6})', re.search(k + r':\[([^\]]*)\]', src).group(1))], float)
a = np.asarray(Image.open(f'art/raw/{NAME}.png').convert('RGB')).astype(float)
line = (np.abs(a - [128, 0, 128]).sum(2) < 120) | ((a[..., 0] < 150) & (a[..., 1] < 40) & (a[..., 2] < 150) & (a[..., 0] > 60))
def bands(f):
    idx = np.where(f > .6)[0]; out = []; s = p = idx[0]
    for i in idx[1:]:
        if i > p + 3: out.append((s, p)); s = i  # gaps of a pixel or two are still one line
        p = i
    return [b for b in out + [(s, p)] if b[1] > b[0]]  # 1 px lines are art (board_fx4's mirror frame), grid lines are thicker
cols, rows = bands(line.mean(0)), bands(line.mean(1)); R = len(rows) - 1
key = (np.abs(a - [255, 0, 255]).sum(2) < 200) | line | ((a[..., 0] - a[..., 1] > 70) & (a[..., 2] - a[..., 1] > 70) & (a[..., 0] > 140))  # magenta and its pink fringe
out = np.zeros((T * R, T * 6, 4), np.uint8)
for ri in range(R):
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
if NAME == 'board_fx2':  # Jamil: the stone the crow carries off wears the player's HP green (verdigris ramp)
    V = np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for h in re.findall(r'#([0-9a-f]{6})', re.search(r'verdigris:\[([^\]]*)\]', src).group(1))])
    for f, y0 in ((3, .55), (4, .42)):  # the stone hangs lower in the grab frame than in the flight
        c = out[T:2 * T, f * T:(f + 1) * T]; rgb = c[..., :3].astype(int); lum = rgb.mean(2); hue = rgb.max(2) - rgb.min(2)
        yy = np.arange(T)[:, None].repeat(T, 1)
        m = (c[..., 3] > 0) & (lum > 120) & (hue < 60) & (yy > T * y0)  # pale stone and its glint, below the bird
        c[m, :3] = V[np.clip(((lum[m] - 120) / 135 * 4).astype(int) + 1, 1, 4)]
Image.fromarray(out).save(f'img/{NAME}.png'); print(f'img/{NAME}.png', out.shape[1], 'x', out.shape[0])
