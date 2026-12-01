#!/usr/bin/env python3
"""Hands and weapons for the rest of the roster (Lorcan and Morwen have their own scripts). Rule (Jamil): a weapon lies
ACROSS the palm at a cocked-wrist angle (2:1 for short blades, 45 degrees for long ones), never along the forearm.
Each fighter: GPT's empty fist (grip.fist, re-cut and moved onto their skin / glove / wrap colours) on both arms, and
their weapon redrawn in code in their own style. Rewrites each rF panel (x 648..863) and lF panel (x 216..431) from the
row the hand starts, so it can be re-run (restore the sheet from git first to redo a figure from its original).
Usage: python3 tools/art/regrip.py [Key ...]   (no keys = all)"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from PIL import Image
from grip import fist, draw, hx, RAMPS

R = lambda k: [hx(c) for c in RAMPS[k]]
def sh(ramp, t):                       # stepped shade, t 0 dark .. 1 lit
    return ramp[min(len(ramp) - 1, max(0, int(t * len(ramp))))]

def weapon(grip_len=11, grip_w=2.2, grip_ramp='leather', pommel='gold', guard='gold', guard_half=7, guard_t=2.5,
           blade=36, blade_w=8, blade_ramp='silver', curve=0, fuller=True, serrate=False, cup=0, bow=False, sickle=None,
           guard_lo=None):
    """shape(u, v) for a hilted weapon: u along it from the grip centre (positive toward the point), v across (positive
    = lit top edge)."""
    G, PO, GU, BL = R(grip_ramp), R(pommel), R(guard), R(blade_ramp)
    g0 = grip_len * .6                 # the guard sits just past the thumb
    b0 = g0 + guard_t
    def f(u, v):
        if sickle:                     # Zabulon: a long haft and a crescent blade hooking back
            hl, rad, th = sickle
            cu, cv = hl - rad * .3, -rad * .2
            he = cu + np.sqrt(rad * rad - cv * cv) - th * .5   # the haft runs on into the blade's back (a big crescent left it floating, Jamil 1 Dec)
            if -grip_len <= u <= he and abs(v) <= grip_w: return sh(G, .25 + (v + grip_w) / (2 * grip_w + 1.5))
            if he - 3 <= u <= he and abs(v) <= grip_w + 1: return sh(GU, .3 + (v + 3) / 8)   # gold collar where haft meets blade
            d1 = np.hypot(u - cu, v - cv); d2 = np.hypot(u - (cu - th * .9), v - (cv - th * .7))
            if d1 <= rad and d2 > rad - th * .2 and u > hl - 1 and v < 2:
                return BL[-1] if d1 > rad - 1.2 else BL[1] if d2 < rad - th * .2 + 1.2 else BL[3]
            return None
        if -grip_len <= u < g0 and abs(v) <= grip_w:
            c = sh(G, .25 + (v + grip_w) / (2 * grip_w + 1.5))
            return G[1] if int(u + 40) % 3 == 0 and v < grip_w - .6 else c       # wrapped grip
        if -grip_len - 3 <= u < -grip_len and abs(v) <= grip_w + 1: return sh(PO, .25 + (v + 3) / 8)
        if bow and -grip_len - 1 <= u <= g0 and -grip_w - 4.5 <= v <= -grip_w - 3: return GU[2]   # knuckle bow (cutlass)
        if cup and np.hypot(u - g0, v) <= cup and u <= b0: return sh(GU, .3 + (v + cup) / (2 * cup + 2))   # rapier cup
        lo = -guard_half if guard_lo is None else -guard_lo
        if g0 <= u <= b0 and lo <= v <= guard_half: return GU[-1] if v > guard_half - 1.3 else GU[1] if v < lo + 1.3 else GU[-2]
        if b0 < u <= b0 + blade:
            k = (u - b0) / blade
            mid = curve * blade * k * k                                      # curved blades sweep toward the lit side
            half = blade_w / 2 * (1 if k < .72 else max(.08, (1 - k) / .28))
            dv = v - mid
            if abs(dv) <= half:
                if serrate and dv > half - 1.6 and int(u) % 3 == 0: return None   # teeth on the back edge
                if dv > half - 1.2: return BL[-1]
                if dv < -half + 1.2: return BL[1]
                if fuller and half > 2.5 and abs(dv) < .7 and k < .7: return BL[2]
                return BL[4] if dv > 0 else BL[3]
        return None
    return f

# key: (rF fist start row, rF centre x, fist width, material, weapon dir, weapon args, lF start row, lF centre x)
# material: (GPT row, src ramps, dst ramps)
SKIN = (0, ('skin',), None); WRAP = (2, ('skin', 'bone'), None)
GLOVE = lambda leather, stitch: (1, ('leather', 'bone'), [RAMPS[leather], RAMPS[stitch]])
FIG = {
    'Jack':   (212, 161, 22, WRAP, (4, 1), dict(grip_len=10, grip_w=2, grip_ramp='leather', pommel='leather', guard='obsidian', guard_half=2.5, guard_t=1.5, blade=20, blade_w=5, fuller=False), 214, 55),
    'Harrow': (210, 161, 22, SKIN, (4, 1), dict(grip_len=10, grip_w=2.2, grip_ramp='leather', pommel='obsidian', guard='obsidian', guard_half=4, guard_t=2, blade=24, blade_w=6, blade_ramp='obsidian', fuller=False, serrate=True), 214, 55),
    'Varro':  (214, 161, 22, SKIN, (4, 1), dict(grip_len=11, grip_w=2.4, guard_half=9, guard_t=3, blade=38, blade_w=9), 214, 55),
    'August': (216, 161, 22, SKIN, (4, 1), dict(grip_len=11, grip_w=2.2, guard_half=9, blade=42, blade_w=8), 216, 55),
    'Oren':   (217, 162, 22, GLOVE('obsidian', 'leather'), (4, 1), dict(grip_len=11, grip_w=2.4, guard_half=6, guard_t=3, blade=34, blade_w=9, curve=.18, bow=True), 228, 56),
    'Dask':   (219, 160, 22, SKIN, (4, 1), dict(grip_len=11, grip_w=2.2, guard_half=8, blade=40, blade_w=9, curve=.2), 223, 55),
    'Isolde': (215, 147, 18, SKIN, (4, 1), dict(grip_len=10, grip_w=2, guard='leather', pommel='violet', guard_half=7, blade=38, blade_w=9, blade_ramp='violet'), 216, 67),
    # Aisling (Jamil): not a trained fighter, an ice-pick grip: the blade out of the little-finger side, lying in front of the
    # forearm, so from her raised fist it points down
    'Aisling':(215, 147, 18, SKIN, (-1, -1), dict(grip_len=8, grip_w=1.8, guard_half=4, blade=26, blade_w=5), 215, 67),
    'August3':(212, 162, 22, GLOVE('bone', 'gold'), (4, 1), dict(grip_len=11, grip_w=2.2, guard='oxblood', pommel='oxblood', guard_half=9, blade=42, blade_w=8), 214, 54),
    'Gang':   (216, 161, 22, WRAP, (4, 1), dict(grip_len=10, grip_w=2.2, grip_ramp='obsidian', pommel='obsidian', guard='obsidian', guard_half=3, guard_t=1.5, blade=24, blade_w=8, fuller=False), 216, 55),
    'Miguel': (213, 162, 22, (0, ('skin',), [RAMPS['leather']]), (4, 1), dict(grip_len=10, grip_w=1.8, guard='silver', pommel='silver', guard_half=7, guard_t=1.5, blade=46, blade_w=3, cup=4.5, fuller=False), 218, 55),
    'Zabulon':(217, 162, 22, (0, ('skin',), [RAMPS['midnight'][1:] + RAMPS['moon']]), (2, 1), dict(grip_len=10, grip_w=2.4, grip_ramp='oxblood', guard='gold', sickle=(42, 34, 11), blade_ramp='obsidian'), 217, 55),
}

def paste(panel, f, y0, cx):
    x0 = int(round(cx - f.shape[1] / 2)); on = f[..., 3] > 0
    for i in range(f.shape[0]):
        if 0 <= y0 + i < panel.shape[0]: panel[y0 + i, x0:x0 + f.shape[1]][on[i]] = f[i][on[i]]
    return x0

for key in (sys.argv[1:] or FIG):
    yR, cxR, wd, (row, src, dst), d, wargs, yL, cxL = FIG[key]
    P = f'img/bodies/{key}_arms.png'
    a = np.array(Image.open(P).convert('RGBA')); H = a.shape[0]
    skin = RAMPS['skin']
    mk = lambda: fist(wd, skin, r=row, src_ramps=src, dst=dst)
    # right (weapon) arm
    p = a[:, 648:864]; p[yR:] = 0
    fR = mk()[:, ::-1]                                # mirrored: raised, it shows the thumb outside as the rig's old mirroring did
    CY = yR - 1 + round(13 * fR.shape[0] / 32)       # grip line: the curled-finger row
    w = draw(H, 216, cxR + .5, CY, (-d[0], d[1]), weapon(**wargs), mirror=True)   # mirrored: the rig keeps raised forearms unmirrored
    m = (w[..., 3] > 0) & (np.arange(H)[:, None] >= (0 if d[1] < 0 else yR - 2))   # a reverse grip lies over the forearm
    p[m] = w[m]
    paste(p, fR, yR - 1, cxR)
    # left (empty) arm
    L = a[:, 216:432]; L[yL:] = 0
    paste(L, mk(), yL - 1, cxL)
    Image.fromarray(a).save(P)
    print(key, 'redrawn')
