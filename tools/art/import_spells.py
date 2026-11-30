#!/usr/bin/env python3
"""GPT's spell sheets (art/raw/spells_a.webp, spells_b.webp) -> img/spells.png.
Each sheet: 6 x 10 cells with drawn grid lines (uneven, positions measured below), ~3 screen px per art pixel.
Each cell's inside is cut out, magenta keyed, box-sampled to 1 art px (best phase per cell), snapped to the palette
and packed into a uniform atlas: 20 rows (sheet A rows 0-9, sheet B rows 10-19), 6 frames, CW x CH art px per cell.
The cell's offset is kept (not re-centred per frame) so animations stay registered. numpy + PIL only."""
import re, numpy as np
from PIL import Image
F0, CW, CH = 3, 56, 52
FROW = {('b', 7): 4, ('b', 8): 4}  # frost and chains: sampled at 4 px so they fit one 30 px gem
SHEETS = {  # grid line bands (inclusive) measured on the two sheets GPT sent (30 Nov 2026)
 'a': ([(0, 2), (170, 172), (340, 342), (510, 513), (680, 683), (851, 853), (1021, 1023)],
       [(0, 2), (170, 172), (339, 342), (492, 494), (636, 638), (780, 783), (928, 930), (1075, 1077), (1224, 1226), (1371, 1373), (1533, 1535)]),
 'b': ([(5, 7), (174, 175), (342, 344), (510, 512), (679, 681), (848, 850), (1016, 1018)],
       [(4, 7), (172, 174), (340, 341), (507, 508), (663, 665), (812, 814), (941, 943), (1088, 1090), (1236, 1238), (1378, 1380), (1528, 1531)])}
src = open('js/palette.js').read()
USE = 'obsidian midnight moon oxblood gold silver verdigris violet leather bone sapphire emerald amethyst osteel'.split()
PAL = np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for k in USE
                for h in re.findall(r'#([0-9a-f]{6})', re.search(k + r':\[([^\]]*)\]', src).group(1))], float)
atlas = np.zeros((CH * 20, CW * 6, 4), np.uint8)
for si, (s, (cols, rows)) in enumerate(SHEETS.items()):
    im = np.array(Image.open(f'art/raw/spells_{s}.webp').convert('RGB')).astype(float)
    key = (np.abs(im - [255, 0, 255]).sum(2) < 170)  # magenta and its compression fringe
    for ri in range(10):
        y0, y1 = rows[ri][1] + 3, rows[ri + 1][0] - 2
        for ci in range(6):
            x0, x1 = cols[ci][1] + 3, cols[ci + 1][0] - 2
            F = FROW.get((s, ri), F0); best = None
            for ox in range(F):
                for oy in range(F):
                    h, w = (y1 - y0 - oy) // F, (x1 - x0 - ox) // F
                    b = im[y0+oy:y0+oy+h*F, x0+ox:x0+ox+w*F].reshape(h, F, w, F, 3)
                    v = b.var(axis=(1, 3)).sum()
                    if best is None or v < best[0]: best = (v, ox, oy, h, w)
            _, ox, oy, h, w = best
            b = im[y0+oy:y0+oy+h*F, x0+ox:x0+ox+w*F].reshape(h, F, w, F, 3)
            k = key[y0+oy:y0+oy+h*F, x0+ox:x0+ox+w*F].reshape(h, F, w, F).mean(axis=(1, 3))
            med = np.median(b.reshape(h, F, w, F, 3).transpose(0, 2, 1, 3, 4).reshape(h, w, F*F, 3), axis=2)
            idx = ((med[:, :, None, :] - PAL[None, None]) ** 2).sum(3).argmin(2)
            rgba = np.zeros((h, w, 4), np.uint8); rgba[..., :3] = PAL[idx]; rgba[..., 3] = np.where(k < .5, 255, 0)
            h2, w2 = min(h, CH), min(w, CW); dy, dx = (CH - h2) // 2, (CW - w2) // 2
            R, C = si * 10 + ri, ci
            atlas[R*CH+dy:R*CH+dy+h2, C*CW+dx:C*CW+dx+w2] = rgba[(h-h2)//2:(h-h2)//2+h2, (w-w2)//2:(w-w2)//2+w2]
Image.fromarray(atlas).save('img/spells.png')
print('img/spells.png', atlas.shape[1], 'x', atlas.shape[0])
