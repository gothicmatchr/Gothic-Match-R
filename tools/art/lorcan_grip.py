#!/usr/bin/env python3
"""Lorcan's right fist and war pick, held the way a hand can hold it (Jamil: no weapon along the forearm "through the
fingers"). The haft lies across the palm, behind the curled fingers, at about 63 degrees to the forearm (a 2:1 pixel
line, wrist cocked): the butt pokes out past the little finger with a gold cap, the head sits out past the thumb side,
a hammer face on top and a claw spike curving back toward the hand. The fist is GPT's empty closed fist (img/hands.png,
skin row, column 4), drawn over the haft. Everything is rasterised in the haft's own frame (u along it, v across), so the
edges are clean 2:1 steps; palette colours only; ink outline round the weapon. Rewrites the rF panel (x 648..863) from
row 213 down, so it can be re-run. Usage: python3 tools/art/lorcan_grip.py"""
import numpy as np
from PIL import Image
P = 'img/bodies/Lorcan_arms.png'
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
INK = h('#0a080c')
WOOD = [h(c) for c in ('#2a1a12', '#4a3020', '#6e4a30', '#9a6a44', '#c4945e')]
STEEL = [h(c) for c in ('#1c1e26', '#2e3240', '#4a505e', '#6e7684', '#9aa2ae', '#c4cad2', '#eceef2')]
GOLD = [h(c) for c in ('#3a2a10', '#6b4e1e', '#a07a32', '#c9a24a', '#e8d08a')]
a = np.array(Image.open(P).convert('RGBA'))
fist = np.asarray(Image.open('img/hands.png').convert('RGBA'))[0:48, 144:192][:, ::-1]   # mirrored: raised, the thumb shows outside
X0, Y0 = 648, 213
p = a[:, X0:X0 + 216]; H = p.shape[0]
p[Y0:] = 0
SY, DX = 16, 137                       # fist source row at the bracer's edge; x shift centres it under the forearm
CX, CY = DX + 23.5, Y0 + (30 - SY)     # grip centre: the middle of the curled-finger row
d = np.array([-2, 1]) / 5 ** .5        # mirrored (the rig keeps raised forearms unmirrored)         # along the haft, toward the head (down and out)
n = np.array([-1, -2]) / 5 ** .5        # across it, toward the lit top side
w = np.zeros((H, 216, 4), np.uint8)
def shade(ramp, t):                    # t 0 (dark) .. 1 (lit), stepped
    return ramp[min(len(ramp) - 1, max(0, int(t * len(ramp))))]
for y in range(Y0 - 10, H):
    for x in range(216):
        u, v = (x + .5 - CX) * d[0] + (y + .5 - CY) * d[1], (x + .5 - CX) * n[0] + (y + .5 - CY) * n[1]
        c = None
        if -15 <= u <= 40 and abs(v) <= 2.6:                     # haft
            c = shade(WOOD, .2 + (v + 2.6) / 6.5)
            if -1 < v < .2 and int(u) % 6 == 0: c = WOOD[2]      # grain
        if 32 <= u <= 35.5 and abs(v) <= 3.2: c = shade(GOLD, .25 + (v + 3.2) / 8)    # collar under the head
        if -18.5 <= u < -15 and abs(v) <= 3.4: c = shade(GOLD, .2 + (v + 3.4) / 8)    # butt cap
        if 36 <= u <= 45 and -8 <= v <= 7: c = shade(STEEL, .25 + (45 - u) / 14 + (v + 8) / 60)   # head bar
        if 33 <= u <= 48 and 7 < v <= 15:                          # square hammer face (lit side), a dark seam at its neck
            c = STEEL[1] if v < 8.6 else STEEL[6] if v > 14 or u < 34.2 else STEEL[2] if u > 46.8 else STEEL[5] if (int(v) + int(u)) % 4 == 0 else STEEL[4]
        if -27 <= v < -8:                                          # claw spike, tapering, curving back toward the hand
            k = (-8 - v) / 19
            mid = 40.5 - 10 * k * k; half = 4 * (1 - k) + .5
            if abs(u - mid) <= half: c = STEEL[5] if u - mid < -half + 1.2 else STEEL[1] if u - mid > half - 1.2 else STEEL[3]
        if c: w[y, x] = c
on = w[..., 3] > 0                      # ink outline round the weapon
out = w.copy()
for y, x in zip(*np.where(~on)):
    if any(0 <= y + dy < H and 0 <= x + dx < 216 and on[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
        out[y, x] = INK
m = (out[..., 3] > 0) & (np.arange(H)[:, None] >= Y0)
p[m] = out[m]
for sy in range(SY, 48):                # the fist over the haft
    y = Y0 + sy - SY
    on = fist[sy, :, 3] > 0
    p[y, DX:DX + 48][on] = fist[sy][on]
a[:, X0:X0 + 216] = p
Image.fromarray(a).save(P)
print('fist and war pick redrawn in', P)
