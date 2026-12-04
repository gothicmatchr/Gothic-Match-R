#!/usr/bin/env python3
"""GPT's Final blow sheet (art/raw/final_blow.png, 1254x1254) -> img/final_blow.png (Jamil 4 Dec).
GPT drew 4 x 3 cells of ~308 x 412 px (grid lines found by colour) at ~4 screen px per art px, not the asked 80 px squares.
Each cell -> 77 x 103 art px (4x4 blocks: magenta keyed by majority, colour = block median snapped to the palette).
Frames 2-3 (smear, impact) are lifted SHIFT px so their impact meets the ring frames'. Anchor (impact) = art px (38,76)."""
import re, numpy as np
from PIL import Image
K, CW, CH, SHIFT = 4, 77, 103, {2: 32, 3: 32}
src = open('js/palette.js').read()
USE = 'obsidian midnight moon gold silver bone'.split()  # no reds: GPT's magenta fringe snapped to oxblood
PAL = np.array([[int(h[i:i+2], 16) for i in (0, 2, 4)] for k in USE
                for h in re.findall(r'#([0-9a-f]{6})', re.search(k + r':\[([^\]]*)\]', src).group(1))], float)
im = np.array(Image.open('art/raw/final_blow.png').convert('RGB')).astype(float)
line = (im.sum(2) < 380) & (im[..., 0] > 60) & (im[..., 2] > 60) & (im[..., 1] < 60)
def spans(v):
    idx = np.where(v > .5)[0]; cuts = [i for i in range(1, len(idx)) if idx[i] - idx[i-1] > 1]
    groups = np.split(idx, cuts); return [(groups[i][-1] + 1, groups[i+1][0]) for i in range(len(groups) - 1)]
XS, YS = spans(line.mean(0)), spans(line.mean(1))
assert len(XS) == 4 and len(YS) == 3, (XS, YS)
out = np.zeros((CH * 3, CW * 4, 4), np.uint8)
for r, (y0, y1) in enumerate(YS):
    for c, (x0, x1) in enumerate(XS):
        f = r * 4 + c; cell = np.full((CH * K, CW * K, 3), [255, 0, 255], float)
        a = im[y0:y1, x0:x1]; sh = SHIFT.get(f, 0); a = a[sh:]
        h, w = min(a.shape[0], CH * K), min(a.shape[1], CW * K); cell[:h, :w] = a[:h, :w]
        cell[:3] = cell[-3:] = [255, 0, 255]; cell[:, :3] = cell[:, -3:] = [255, 0, 255]  # grid-line bleed
        b = cell.reshape(CH, K, CW, K, 3).transpose(0, 2, 1, 3, 4).reshape(CH, CW, K * K, 3)
        pink = (b[..., 2] - b[..., 1] > 50) & (b[..., 0] - b[..., 1] > 50)  # magenta and its blended fringe
        key = pink.mean(2); b = np.where(pink[..., None], np.nan, b)
        med = np.nan_to_num(np.nanmedian(b, axis=2)); idx = ((med[:, :, None] - PAL[None, None]) ** 2).sum(3).argmin(2)
        o = out[r*CH:(r+1)*CH, c*CW:(c+1)*CW]; o[..., :3] = PAL[idx]; o[..., 3] = np.where(key < .5, 255, 0)
Image.fromarray(out).save('img/final_blow.png'); print('img/final_blow.png', out.shape[1], 'x', out.shape[0])
