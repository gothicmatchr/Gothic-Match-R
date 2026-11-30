#!/usr/bin/env python3
"""Aisling (Jamil: "issues with her arms"): her torn silk sleeves ended in bare skin patches that read as round flesh blobs
at the elbows, and her bare forearms were a flat skin block poking out at the stage bottom. The silk now runs the whole
arm: every skin pixel on the upper arms, and on the forearms above the hand (row < 213), moves two steps up the silver
ramp (her silk), so the shading stays; only the hands stay bare. Run after regrip.py on the original sheet: git show e73234b~1:img/bodies/Aisling_arms.png > img/bodies/Aisling_arms.png; python3 tools/art/regrip.py Aisling. Usage: python3 tools/art/aisling_silk.py"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
import numpy as np
from PIL import Image
from grip import RAMPS, hx
P = 'img/bodies/Aisling_arms.png'
a = np.array(Image.open(P).convert('RGBA'))
SK = {hx(c)[:3]: i for i, c in enumerate(RAMPS['skin'])}
SV = [hx(c)[:3] for c in RAMPS['silver']]
for x0, ymax in ((0, 297), (216, 213), (432, 297), (648, 213)):   # lU, lF, rU, rF
    p = a[:ymax, x0:x0 + 216]
    for y, x in zip(*np.where(p[..., 3] > 0)):
        i = SK.get(tuple(p[y, x, :3]))
        if i is not None and i >= 2:                                   # skin0-1 paint her leather bracer: kept
            k = min(6, i + 2)
            if x0 in (216, 648):                                        # forearm: pleated folds, a ragged hem above the bracer
                ph = (x + (y // 7)) % 5
                k = max(2, min(6, k + (-2 if ph == 0 else -1 if ph == 4 else 1 if ph == 2 else 0)))
                if ymax - y <= 2 + (x * 7 + 3) % 4 and (x * 7 + 3) % 4 > 1: k = 2
            p[y, x, :3] = SV[k]
for x0 in (216, 648):                                                # forearm tops: no hard ink cap (it read as a box below
    p = a[:, x0:x0 + 216]                                            # the sleeve hem); a soft ragged silk edge instead
    for x in np.where(p[..., 3].any(0))[0]:
        ys = np.where(p[:, x, 3] > 0)[0]; t = ys.min()
        for y in range(t, t + 3):
            if int(p[y, x, :3].astype(int).sum()) < 120: p[y, x, :3] = SV[5 if y > t else 4]   # ink and dark rim -> silk
        cut = (x * 5 + 1) % 3                                         # ragged: drop 0-2 px off the top
        p[t:t + cut, x] = 0
Image.fromarray(a).save(P)
print('silk sleeves to the wrist in', P)
