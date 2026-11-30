#!/usr/bin/env python3
"""GPT's strikes sheet (art/raw/strikes.png) -> img/strikes.png.
6 x 6 cells of 144 px (146 px pitch, 2 px #800080 lines), 3 screen px per art pixel. Each cell is box-sampled to 48 x 48
art px (best phase), magenta keyed and snapped to the palette. Rows: 0 hammer swing (anchor: bottom centre, x24 y44),
1 crush impact, 2/3 spectral greatsword silver/gold (4 frames), 4/5 cut flash silver/gold (5 frames). numpy + PIL only."""
import re, numpy as np
from PIL import Image
F, C = 3, 48
src = open('js/palette.js').read()
USE = 'obsidian midnight moon oxblood gold silver verdigris violet leather bone sapphire emerald amethyst garnet'.split()
PAL = np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for k in USE
                for h in re.findall(r'#([0-9a-f]{6})', re.search(k + r':\[([^\]]*)\]', src).group(1))], float)
im = np.array(Image.open('art/raw/strikes.png').convert('RGB')).astype(float)
key = np.abs(im - [255, 0, 255]).sum(2) < 120
out = np.zeros((C * 6, C * 6, 4), np.uint8)
for r in range(6):
    for c in range(6):
        y0, x0 = r * 146, c * 146
        best = None
        for o in range(F):
            b = im[y0+o:y0+o+C*F, x0+o:x0+o+C*F]
            if b.shape[:2] != (C*F, C*F): continue
            v = b.reshape(C, F, C, F, 3).var(axis=(1, 3)).sum()
            if best is None or v < best[0]: best = (v, o)
        o = best[1]
        b = im[y0+o:y0+o+C*F, x0+o:x0+o+C*F].reshape(C, F, C, F, 3)
        k = key[y0+o:y0+o+C*F, x0+o:x0+o+C*F].reshape(C, F, C, F).mean(axis=(1, 3))
        med = np.median(b.transpose(0, 2, 1, 3, 4).reshape(C, C, F*F, 3), axis=2)
        idx = ((med[:, :, None] - PAL[None, None]) ** 2).sum(3).argmin(2)
        cell = out[r*C:(r+1)*C, c*C:(c+1)*C]; cell[..., :3] = PAL[idx]; cell[..., 3] = np.where(k < .5, 255, 0)
Image.fromarray(out).save('img/strikes.png'); print('img/strikes.png', out.shape[1], 'x', out.shape[0])
