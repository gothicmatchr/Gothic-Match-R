#!/usr/bin/env python3
"""Lorcan's war pick (Jamil: "a war pick looks like a claw hammer"): replaces the straight blade below his right fist in
img/bodies/Lorcan_arms.png (rF panel, x 648..863) with a pixel-art war pick: an ash haft with a gold collar, an iron head
across its end, a square hammer face on one side and a curved claw spike on the other. Idempotent (clears below the fist
first). Palette colours only. Usage: python3 tools/art/lorcan_warpick.py"""
import numpy as np
from PIL import Image
P = 'img/bodies/Lorcan_arms.png'
h = lambda s: tuple(int(s[i:i+2], 16) for i in (1, 3, 5)) + (255,)
INK, = [h('#0a080c')]
WOOD = [h(c) for c in ('#2a1a12', '#4a3020', '#6e4a30', '#9a6a44', '#c4945e')]
STEEL = [h(c) for c in ('#1c1e26', '#2e3240', '#4a505e', '#6e7684', '#9aa2ae', '#c4cad2', '#eceef2')]
GOLD = [h(c) for c in ('#3a2a10', '#6b4e1e', '#a07a32', '#c9a24a', '#e8d08a')]
a = np.array(Image.open(P).convert('RGBA'))
X0 = 648; p = a[:, X0:X0 + 216]
p[240:, :] = 0                                   # the old blade and its guard
cx = 160                                          # haft centre, under the fist
def put(x, y, c):
    if 0 <= x < 216 and 0 <= y < p.shape[0]: p[y, x] = c
# haft: 6 px wide, lit on the left, from the fist down to the head
for y in range(240, 282):
    for i, c in enumerate([WOOD[4], WOOD[3], WOOD[3], WOOD[2], WOOD[2], WOOD[1]]): put(cx - 3 + i, y, c)
    if (y // 5) % 2 == 0: put(cx, y, WOOD[2])        # grain
for y in range(250, 254):                           # gold collar band
    for i in range(6): put(cx - 3 + i, y, GOLD[3] if i < 2 else GOLD[2] if i < 5 else GOLD[1])
# head: a steel bar across the haft's end (y 280..289), hammer face to the left, claw spike curving down to the right
for y in range(280, 290):
    for x in range(cx - 14, cx + 9):
        k = 5 if y == 280 else 4 if y < 283 else 3 if y < 287 else 2
        put(x, y, STEEL[k])
for y in range(277, 293):                           # square hammer face (wider than the bar), lit top-left
    for x in range(cx - 22, cx - 13):
        k = 6 if (y == 277 or x == cx - 22) else 2 if (y == 292 or x == cx - 14) else 4
        put(x, y, STEEL[k])
for y in range(278, 292, 3): put(cx - 21, y, STEEL[5])   # face cross-hatch
for y in range(278, 292):                           # gold socket where the haft enters the head
    for i in range(8): put(cx - 4 + i, y if y < 280 else y, GOLD[3] if i < 3 else GOLD[2]) if y < 280 or y > 289 else None
# claw spike: tapering and curving down to a point
spike = [(cx + 9 + i, 281 + (i * i) // 30, max(1, 8 - (i * 7) // 18)) for i in range(18)]
for x, top, th in spike:
    for j in range(th): put(x, top + j, STEEL[5] if j == 0 else STEEL[3] if j < th - 1 else STEEL[1])
# ink outline round everything new
on = p[..., 3] > 0
q = p.copy()
for y in range(238, p.shape[0]):
    for x in range(216):
        if on[y, x]: continue
        if any(0 <= x + dx < 216 and 0 <= y + dy < p.shape[0] and on[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            q[y, x] = INK
a[:, X0:X0 + 216] = q
Image.fromarray(a).save(P)
print('war pick drawn into', P)
