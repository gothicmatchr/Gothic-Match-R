"""Import GPT's power icons (art/raw/power_icons_gpt.png: 4 x 2 grid on magenta; top row empty, bottom row charged;
columns Ward, Gold, Grow, Shatter) into img/ui/power_icons.png: 4 x 2 cells of 18 x 18 art px (chestArt draws them at 2 css px).
One scale for all icons (the widest icon fills 18 px), both rows of a column share one origin so the fill lines up,
area-averaged under the mask, palette-snapped.  Usage: python3 tools/art/import_power_icons.py ramps.json
"""
import sys, json
import numpy as np
from PIL import Image
ramps = json.load(open(sys.argv[1]))
pal = lambda ks: np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ks for c in ramps[k]], float)
# each icon only snaps to its own materials (the full palette let grey steel fall onto violets)
BASE = [['obsidian', 'silver'], ['obsidian', 'silver', 'leather', 'gold'], ['obsidian', 'silver'], ['obsidian', 'silver']]
GEM = ['sapphire', 'gold', 'amethyst', 'garnet']
a = np.asarray(Image.open('art/raw/power_icons_gpt.png').convert('RGB'), float)
H, W = a.shape[:2]; cw, ch = W / 4, H / 2; T = 18
r, g, b = a[..., 0], a[..., 1], a[..., 2]
mask = ~((r > 150) & (b > 150) & (g < 110) & (np.minimum(r, b) - g > 70))
box = []
for c in range(4):
    bb = []
    for row in range(2):
        y0, y1, x0, x1 = int(row * ch), int((row + 1) * ch), int(c * cw), int((c + 1) * cw)
        ys, xs = np.where(mask[y0:y1, x0:x1]); bb.append((y0 + ys.min(), y0 + ys.max(), x0 + xs.min(), x0 + xs.max()))
    box.append(bb)
Q = max(max(b1 - b0 + 1, x1 - x0 + 1) for bb in box for (b0, b1, x0, x1) in bb) / T
out = np.zeros((T * 2, T * 4, 4), np.uint8)
for c in range(4):
    for row in range(2):
        b0, b1, x0, x1 = box[c][row]
        cy, cx = (b0 + b1) / 2, (x0 + x1) / 2
        P = pal(BASE[c] + ([GEM[c]] if row else []))
        oy, ox = cy - T * Q / 2, cx - T * Q / 2
        for ty in range(T):
            for tx in range(T):
                ya, yb, xa, xb = int(oy + ty * Q), int(oy + (ty + 1) * Q), int(ox + tx * Q), int(ox + (tx + 1) * Q)
                ya, xa = max(ya, 0), max(xa, 0)
                mm = mask[ya:yb, xa:xb].astype(float)
                if mm.size == 0 or mm.mean() < .5: continue
                px = a[ya:yb, xa:xb][mm > 0]; k = ((px[:, None] - P[None]) ** 2).sum(-1).argmin(-1)
                out[row * T + ty, c * T + tx] = [*P[np.bincount(k).argmax()].astype(int), 255]  # the commonest snapped colour
# Grow's 3 x 3 tiles: at 18 px the dark gaps between tiles fall between art pixels; put them back where GPT drew them
dark = ramps['obsidian'][0]; dk = [int(dark[i:i + 2], 16) for i in (1, 3, 5)] + [255]
for row in range(2):
    b0, b1, x0, x1 = box[2][row]; cy, cx = (b0 + b1) / 2, (x0 + x1) / 2; oy, ox = cy - T * Q / 2, cx - T * Q / 2
    blk = a[b0:b1 + 1, x0:x1 + 1].sum(-1) < 150
    for axis, o, n in ((0, ox, x1 - x0 + 1), (1, oy, b1 - b0 + 1)):
        prof = blk.mean(axis)
        for f in (1 / 3, 2 / 3):
            lo, hi = int(n * (f - .1)), int(n * (f + .1)); pk = lo + int(prof[lo:hi].argmax())
            t = int(((x0 if axis == 0 else b0) + pk - o) // Q)
            for u in range(T):
                y, x = (u, t) if axis == 0 else (t, u)
                if out[row * T + y, 2 * T + x, 3]: out[row * T + y, 2 * T + x] = dk
# the empty purse (Jamil 4 Dec: it looked full from the start): GPT painted it brown like the charged one; grey it like the
# other empty icons, each colour onto the silver ramp by brightness rank, the outline (obsidian) kept
sil = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in ramps['silver']]
ob = {tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) for c in ramps['obsidian']}
cell = out[0:T, T:2 * T]; cols = sorted({tuple(v[:3]) for v in cell.reshape(-1, 4) if v[3] and tuple(v[:3]) not in ob}, key=lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2])
lum = lambda c: .3 * c[0] + .59 * c[1] + .11 * c[2]; lo, hi = lum(cols[0]), lum(cols[-1])
m = {c: sil[1 + round((lum(c) - lo) / max(1, hi - lo) * (len(sil) - 3))] for c in cols}
for y in range(T):
    for x in range(T):
        v = cell[y, x]
        if v[3] and tuple(v[:3]) in m: cell[y, x, :3] = m[tuple(v[:3])]
Image.fromarray(out).save('img/ui/power_icons.png'); print('scale', round(Q, 1), 'px per art px')
