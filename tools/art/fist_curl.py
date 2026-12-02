#!/usr/bin/env python3
"""Fists that read as fists (Jamil 2 Dec: the GPT fist read as a raised, waving open hand: fingers straight up, no curl,
no thumb). Repaints the INSIDE of every fist regrip.py pasted (same silhouette and ink outline, so weapons and arms stay
aligned): four short curled finger blocks with knuckle light and a dark crease where the tips tuck in, a thumb wrapped
across under them with its tip and nail toward the blade, and the back of the hand below. Colours come from the fist's
own pixels (so harmonize_arms.py shifts are kept), sorted dark to light.
Run after regrip.py / harmonize_arms.py. Usage: python3 tools/art/fist_curl.py [Key ...]   (no keys = all in regrip FIG)"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from PIL import Image
import importlib.util
spec = importlib.util.spec_from_file_location('rg', os.path.join(os.path.dirname(__file__), 'regrip.py'))
src = open(spec.origin).read().split('\nfor key in')[0]          # FIG and helpers only, not the redraw loop
rg = {'__file__': spec.origin}; exec(compile(src, 'regrip.py', 'exec'), rg)
FIG, fist, RAMPS = rg['FIG'], rg['fist'], rg['RAMPS']
lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]
# the fist as seen in the game (knuckles up, thumb tip toward the blade on the right), 0 shadow .. 4 highlight,
# hand-placed (Jamil 2 Dec: craft over generator output). Sampled onto each fist's own silhouette.
TPL = ["03430034300343003430",
       "24430244302443024430",
       "24330243302433024330",
       "23320233202332023320",
       "23320233202332023320",
       "12220122201222012220",
       "01110011100111001110",
       "11222333333334444430",
       "12233333333333444440",
       "11222222222223333420",
       "00111111111111111100",
       "12233333333333332221",
       "12333333333333333321",
       "12333333333333333321",
       "12233333333333333221",
       "11223333333333332211",
       "11222222222222222211",
       "11222222222222222211",
       "11222222222222222211",
       "11222222222222222211"]

def repaint(panel, f, y0, cx, thumb_right):
    """f: the fist array exactly as pasted at (y0, cx). Rewrites its inner pixels in panel."""
    h, w = f.shape[:2]; x0 = int(round(cx - w / 2)); on = f[..., 3] > 0
    ink = (f[..., :3].sum(-1) < 60) & on
    pad = np.pad(on, 1)                                          # the silhouette's own outline stays; GPT's inner ink lines go
    edge = ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    inner = on & ~(ink & edge)
    ys, xs = np.where(inner)
    if not len(ys): return 0
    cur = panel[y0 + ys, x0 + xs, :3]
    cur = cur[cur.sum(-1) >= 60] if (cur.sum(-1) >= 60).sum() > 10 else cur   # pick colours from skin, not old lines
    srt = cur[np.argsort([lum(c) for c in cur])]                 # every fist pixel, dark to light
    if len(srt) < 10: return 0
    # a 5-step ramp from the fist's own pixels by share (not by distinct colour): shadow, dark, mid, light, highlight
    pick = lambda q: srt[min(len(srt) - 1, int(q * (len(srt) - 1)))]
    D, d, M, L, Hh = pick(.03), pick(.2), pick(.5), pick(.8), pick(.98)
    top, bot = ys.min(), ys.max(); hh = bot - top + 1
    SH = [D, d, M, L, Hh]
    n = 0
    for y, x in zip(ys, xs):
        row = xs[ys == y]; l, r = row.min(), row.max()
        # the sheet hangs the hand upside down (the rig turns it 180 degrees when raised): flip both ways into game view
        t = 1 - (y - top + .5) / hh
        s = 1 - (x - l + .5) / (r - l + 1)
        if not thumb_right: s = 1 - s
        k = int(TPL[min(19, int(t * 20))][min(19, int(s * 20))])
        panel[y0 + y, x0 + x, :3] = SH[k]; n += 1
    return n

for key in (sys.argv[1:] or FIG):
    yR, cxR, wd, (row, srcr, dst), d, wargs, yL, cxL = FIG[key]
    P = f'img/bodies/{key}_arms.png'
    a = np.array(Image.open(P).convert('RGBA'))
    mk = lambda: fist(wd, RAMPS['skin'], r=row, src_ramps=srcr, dst=dst)
    fR = mk()[:, ::-1]
    blade_right = d[0] > 0                                  # in the game, the blade leaves the raised fist on this side
    nR = repaint(a[:, 648:864], fR, yR - 1, cxR, thumb_right=blade_right)
    nL = repaint(a[:, 216:432], mk(), yL - 1, cxL, thumb_right=True)
    Image.fromarray(a).save(P)
    print(key, 'fists repainted', nR, nL)
