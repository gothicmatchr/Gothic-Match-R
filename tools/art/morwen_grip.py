#!/usr/bin/env python3
"""Morwen's right fist and stiletto, held across the palm (rule in grip.py). The fist is GPT's closed fist re-cut 17 px
wide (she is petite) in her moon-pale skin; the stiletto lies at a cocked-wrist angle: a short gold-capped grip end past the
little finger, a small gold crossguard past the thumb, then a long thin blade, lit along its top edge. Her empty left hand becomes the same fist. Rewrites the rF
panel (x 648..863) from row 214 down and the lF panel from row 216, so it can be re-run. Usage: python3 tools/art/morwen_grip.py"""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from PIL import Image
from grip import fist, draw, hx
P = 'img/bodies/Morwen_arms.png'
PALE = ['#2a1826', '#4a2a3e', '#6e4a5e', '#9a7480', '#c8a6aa', '#e8cfcc', '#fbefec']
STEEL = [hx(c) for c in ('#1c1e26', '#2e3240', '#4a505e', '#6e7684', '#9aa2ae', '#c4cad2', '#eceef2')]
GOLD = [hx(c) for c in ('#3a2a10', '#6b4e1e', '#a07a32', '#c9a24a', '#e8d08a')]
GRIP = [hx(c) for c in ('#1a100c', '#2a1a12', '#4a3020')]          # dark leather-bound grip
a = np.array(Image.open(P).convert('RGBA'))
X0, Y0 = 648, 214
p = a[:, X0:X0 + 216]; H = p.shape[0]
p[Y0:] = 0
f = fist(17, PALE)[:, ::-1]                       # mirrored: raised, the thumb shows outside (the rig no longer mirrors)
FX = 148 - f.shape[1] // 2                          # centred under her sleeve (x 137..156)
CX, CY = 148.5, Y0 + round(11 * f.shape[0] / 32)  # grip line: the curled-finger row
def stiletto(u, v):
    if -12 <= u <= 9 and abs(v) <= 1.6: return GRIP[2] if v > .4 else GRIP[1]                   # grip (mostly in the fist)
    if -15 <= u < -12 and abs(v) <= 2.4: return GOLD[3] if v > 0 else GOLD[1]                 # pommel cap
    if 9 < u <= 11.5 and abs(v) <= 4.6: return GOLD[4] if v > 2.5 else GOLD[3] if v > -1 else GOLD[1]   # crossguard
    if 11.5 < u <= 44:                                                                            # blade, tapering to a needle
        half = 1.6 * (1 - (u - 11.5) / 34) + .5
        if abs(v) <= half: return STEEL[6] if v > half - 1 else STEEL[3] if v < -half + 1 else STEEL[4]
    return None
w = draw(H, 216, CX, CY, (-2, 1), stiletto, mirror=True)   # mirrored: the rig keeps raised forearms unmirrored
m = (w[..., 3] > 0) & (np.arange(H)[:, None] >= Y0)
p[m] = w[m]
on = f[..., 3] > 0
for i in range(f.shape[0]):
    y = Y0 + i
    if y < H: p[y, FX:FX + f.shape[1]][on[i]] = f[i][on[i]]
a[:, X0:X0 + 216] = p
# left (off) hand: GPT's closed fist (the relaxed hand turns to mush at 17 px), same scale as the fist, under her left sleeve (lF panel x 216..431, x 58..78)
L = a[:, 216:432]; L[216:] = 0; L[215, 58:79][L[215, 58:79, 3] > 0] = L[214, 58:79][L[215, 58:79, 3] > 0]
r = fist(17, PALE)
LX = 68 - r.shape[1] // 2
on = r[..., 3] > 0
for i in range(r.shape[0]):
    if 215 + i < H: L[215 + i, LX:LX + r.shape[1]][on[i]] = r[i][on[i]]
Image.fromarray(a).save(P)
print('hands and stiletto redrawn in', P)
