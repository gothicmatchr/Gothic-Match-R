"""Varro clean-up, run after import_body.py (GAPS=1) for Varro (Jamil, Dec 2026):
1. the hat piece (panel 1 of img/bodies/Varro.png) keeps GPT's own eyes under the brim, a second pair over the base face's:
   clear everything below the brim and above the bandana, so the real face shows through.
2. his left sleeve (panel 0 of img/bodies/Varro_arms.png) still had a mail patch with straps (shoulder armour he no longer
   wears): repaint it in the coat's wool by brightness."""
from PIL import Image
import numpy as np
h = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)])
WOOL = [h(c) for c in ['#0a080c', '#141018', '#1f1a24', '#2c2533', '#3d3445', '#544a5c']]
OBS = {tuple(c) for c in WOOL[:3]}
MID = [h(c) for c in ['#0e1424', '#1a2540', '#2c3d63', '#4a6290', '#6f86ab']]

b = np.array(Image.open('img/bodies/Varro.png').convert('RGBA')); GW = 180
hp = b[:, GW:2 * GW]
band = [y for y in range(hp.shape[0]) if any((hp[y, x, 3] and min(np.abs(hp[y, x, :3].astype(int) - m).sum() for m in MID) == 0) for x in range(GW))]
top = band[0]  # first bandana row
brim = max(y for y in range(top) if sum(1 for x in range(GW) if hp[y, x, 3] and tuple(hp[y, x, :3]) in OBS) > 20)  # last wide row of the brim
hp[brim + 1:top, :, 3] = 0
b[:, GW:2 * GW] = hp
Image.fromarray(b).save('img/bodies/Varro.png', optimize=True)
print('hat piece: cleared rows', brim + 1, 'to', top - 1)

a = np.array(Image.open('img/bodies/Varro_arms.png').convert('RGBA')); PW = a.shape[1] // 4
p = a[:, :PW]; op = p[..., 3] > 0
lum = p[..., :3].astype(float) @ [.3, .59, .11]
odd = op & ~np.array([[tuple(p[y, x, :3]) in {tuple(c) for c in WOOL} for x in range(PW)] for y in range(p.shape[0])])
# only the sleeve: skip skin (warm, bright) pixels
SKIN = {tuple(h(c)) for c in ['#2a1418', '#4a2828', '#7a4a3c', '#a8735a', '#cf9e80', '#ecc8aa', '#fbe6d2']}
skin = np.array([[tuple(p[y, x, :3]) in SKIN for x in range(PW)] for y in range(p.shape[0])])
ys = np.where(odd.any(1))[0]; y1 = ys.max() if len(ys) else 0
sel = op  # panel 0 is the left upper arm: all sleeve, no hand
if sel.any():
    from scipy.ndimage import uniform_filter
    L = uniform_filter(np.where(sel, lum, 0), 7) / np.maximum(uniform_filter(sel.astype(float), 7), 1e-6)  # smoothed: no ring texture left
    lo, hi = np.percentile(L[sel], 5), np.percentile(L[sel], 95)
    k = np.clip(((L - lo) / max(1, hi - lo) * 3).round().astype(int) + 2, 1, 5)
    edge = sel & ~(np.roll(sel, 1, 0) & np.roll(sel, -1, 0) & np.roll(sel, 1, 1) & np.roll(sel, -1, 1))
    for y, x in zip(*np.where(sel)): p[y, x, :3] = WOOL[0] if edge[y, x] else WOOL[k[y, x]]
a[:, :PW] = p
Image.fromarray(a).save('img/bodies/Varro_arms.png', optimize=True)
print('left sleeve: repainted', int(sel.sum()), 'px')
