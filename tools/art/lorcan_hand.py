#!/usr/bin/env python3
"""Lorcan's right fist: GPT's empty closed fist (img/hands.png, bare skin, column 4) in place of the old painted fist in
img/bodies/Lorcan_arms.png (rF panel, x 648..863), the war pick's haft running behind it and out below the little finger.
Lorcan already uses the skin ramp, so no recolour. Run after lorcan_warpick.py; rewrites rows 213..240
only, so it can be re-run. Usage: python3 tools/art/lorcan_hand.py"""
import numpy as np
from PIL import Image
P = 'img/bodies/Lorcan_arms.png'
a = np.array(Image.open(P).convert('RGBA'))
h = np.asarray(Image.open('img/hands.png').convert('RGBA'))[0:48, 144:192]   # row 1 (skin), column 4 (closed fist)
X0 = 648; p = a[:, X0:X0 + 216]
Y0, Y1 = 213, 241                                   # old fist + old guard rows
haft = p[241].copy()                                # the war pick's haft row
p[Y0:Y1] = 0
for y in range(Y0, Y1): p[y][haft[..., 3] > 0] = haft[haft[..., 3] > 0]   # haft behind the fist, up to the bracer
SY, DX = 16, 137                                    # fist source row at the bracer's edge; x shift centres it on the haft
for sy in range(SY, 48):
    y = Y0 + sy - SY
    if y >= Y1: break
    on = h[sy, :, 3] > 0
    p[y, DX:DX + 48][on] = h[sy][on]
bot = max(y for y in range(Y0, Y1) if p[y, DX + 23, 3] and tuple(p[y, DX + 23, :3]) != tuple(haft[DX + 23, :3]))
for x in np.where(haft[..., 3] > 0)[0]:              # contact shadow: the haft's first row under the fist one step darker
    if tuple(p[bot + 1, x, :3]) != (10, 8, 12): p[bot + 1, x, :3] = (42, 26, 18)
a[:, X0:X0 + 216] = p
Image.fromarray(a).save(P)
print('fist placed in', P)
