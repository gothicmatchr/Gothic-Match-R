"""Import Harrow from GPT's two paintings (Jamil, Dec 2026: his armour is a flat cap, leather shoulder guards and the leather
strap across his chest; no leather under the shirt). GPT put the strap on the bare body, so it is lifted off that image as
its own piece and the shirt under it is filled from the armoured image (which has no strap).
  art/raw/harrow_body_armoured_gpt.webp, art/raw/harrow_body_bare_gpt.webp (same framing, any size, 180x153 art px)
Writes img/bodies/Harrow.png (panels: 0 pauldrons, 1 cap, 2 empty, 3 strap) and img/bodies/Harrow_base.png.
Then: python3 tools/art/fit_head.py Harrow ramps.json   (refits his three expressions onto the new head)
Usage: python3 tools/art/import_harrow.py ramps.json"""
import sys, json
import numpy as np
from PIL import Image, ImageDraw
ramps = json.load(open(sys.argv[1])); GW, GH = 180, 153
FAM = ['obsidian', 'midnight', 'moon', 'oxblood', 'gold', 'skin', 'leather', 'bone', 'silver']  # no verdigris: browns snapped green
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in FAM for c in ramps[k]], float)
def down(f):  # median of each art pixel's block, snapped to the palette; magenta -> transparent
    im = np.asarray(Image.open(f).convert('RGB'), float); s = im.shape[1] / GW; o = np.zeros((GH, GW, 4), np.uint8)
    for y in range(GH):
        for x in range(GW):
            cx, cy, h = (x + .5) * s, (y + .5) * s, s * .35
            c = np.median(im[int(cy - h):int(cy + h) + 1, int(cx - h):int(cx + h) + 1].reshape(-1, 3), 0)
            if c[0] > 180 and c[2] > 180 and c[1] < 110: continue
            o[y, x] = [*P[((P - c) ** 2).sum(1).argmin()].astype(int), 255]
    return o
B = down('art/raw/harrow_body_bare_gpt.webp')
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ['obsidian', 'leather', 'skin', 'bone', 'silver'] for c in ramps[k]], float)
A = down('art/raw/harrow_body_armoured_gpt.webp')  # the armour in leather and dark tones only (the gold ramp tinted the guards)
lum = lambda o: o[..., :3].astype(float) @ [.3, .59, .11]
yy, xx = np.mgrid[:GH, :GW]
out = np.zeros((GH, GW * 4, 4), np.uint8)
# 0: shoulder guards: the dark leather on each shoulder of the armoured image
pd = (A[..., 3] > 0) & (lum(A) < 125) & (yy >= 85) & (yy <= 110) & ((xx <= 62) | (xx >= 118))
from scipy.ndimage import label, binary_closing
lb, n = label(binary_closing(pd, iterations=1)); keep = np.zeros_like(pd)
for side in ((xx <= 62), (xx >= 118)):  # the biggest blob on each side: no stray shirt folds
    ids, cnt = np.unique(lb[side & (lb > 0)], return_counts=True)
    if len(ids): keep |= lb == ids[cnt.argmax()]
pd = keep & (A[..., 3] > 0)
out[:, :GW][pd] = A[pd]
# 1: the cap: everything above the brow on the armoured image, raised 4 rows so it covers the bare head's dome
UP = 4; cap = (A[..., 3] > 0) & (yy <= 51)
c1 = np.zeros((GH, GW, 4), np.uint8); c1[:GH - UP][cap[UP:]] = A[UP:][cap[UP:]]; out[:, GW:2 * GW] = c1
# 3: the strap: dark leather along the band from the right shoulder down to the belt, lifted off the bare image
band = Image.new('L', (GW, GH)); ImageDraw.Draw(band).polygon([(111, 84), (127, 86), (104, 146), (90, 146)], fill=1)
band = np.asarray(band) > 0
st = band & (B[..., 3] > 0) & (lum(B) < 120)
out[:, 3 * GW:][st] = B[st]
# base: the bare body, the shirt under the strap taken from the armoured image
base = B.copy(); base[st] = A[st]
Image.fromarray(out, 'RGBA').save('img/bodies/Harrow.png', optimize=True)
Image.fromarray(base, 'RGBA').save('img/bodies/Harrow_base.png', optimize=True)
# his upper arms: clean shirt sleeves painted from each upper arm's outline (the old art had studded leather caps over the
# sleeve, the old armour), lit from the upper left like the body: outline, highlight edge, shadow side, two folds, a rolled cuff
ar = np.array(Image.open('img/bodies/Harrow_arms.png').convert('RGBA')); PW = ar.shape[1] // 4
from collections import Counter  # the shirt's own four commonest light tones on the new body, dark to light
sh = Counter(tuple(c) for c in base[(base[..., 3] > 0) & (lum(base) > 110) & (yy > 90)][:, :3].tolist()).most_common(6)
BONE = sorted([np.array(c) for c, _ in sh[:4]], key=lambda c: c @ [.3, .59, .11]); INK = np.array([int(ramps['obsidian'][0][i:i + 2], 16) for i in (1, 3, 5)])
from scipy.ndimage import distance_transform_edt
for q in (0, 2):
    pn = ar[:, q * PW:(q + 1) * PW]; m = pn[..., 3] > 0
    if not m.any(): continue
    ys, xs = np.where(m); y0, y1 = ys.min(), ys.max(); cx = xs.mean()
    d = distance_transform_edt(m); col = np.zeros(m.shape, int) + 2
    for y in range(y0, y1 + 1):
        row = np.where(m[y])[0]
        if not len(row): continue
        a, b = row.min(), row.max(); w = max(1, b - a)
        for x in row:
            t = (x - a) / w
            col[y, x] = 3 if t < .2 else 1 if t > .72 else 2
    k = y1 - y0
    for fy, fx in ((.35, .45), (.6, .55)):  # folds: short diagonal creases
        for n in range(max(2, k // 8)):
            y = int(y0 + fy * k) + n; x = int(cx + (fx - .5) * 8) + n // 2
            if 0 <= y < m.shape[0] and 0 <= x < m.shape[1] and m[y, x]: col[y, x] = 1
    cuff = (np.arange(m.shape[0])[:, None] >= y1 - max(3, k // 7)) & m
    col[cuff] = np.where(col[cuff] == 3, 2, 1)
    cuffline = (np.arange(m.shape[0])[:, None] == y1 - max(3, k // 7)) & m; col[cuffline] = 0
    pn[m, :3] = np.array(BONE)[col[m]]; pn[m & (d <= 1), :3] = INK
Image.fromarray(ar).save('img/bodies/Harrow_arms.png', optimize=True)
# shoulder guards that ride on the upper arms (img/bodies/Harrow_pads.png, same layout as the arms sheet; pixel.js draws them
# rotated with each upper arm while piece 0 stands): GPT's own guard pixels, unscaled, capping the top of each upper arm
pads = np.zeros_like(ar)
for q, side in ((0, xx <= 62), (2, xx >= 118)):
    g = pd & side
    if not g.any(): continue
    gy, gx = np.where(g); gy0, gy1, gx0, gx1 = gy.min(), gy.max(), gx.min(), gx.max()
    m = ar[:, q * PW:(q + 1) * PW, 3] > 0; ys, xs = np.where(m); top = ys.min()
    cx = int(round(xs[ys < top + 8].mean()))
    oy, ox = top - 3, cx - (gx1 - gx0 + 1) // 2
    # a second lame under the guard (Jamil: a tad bigger): the guard's lower band, 4 px lower and 1 px wider each side,
    # drawn first so the guard overlaps it; same pixels, never scaled
    lo = g & (yy >= gy1 - 6)
    for dx in (-1, 0, 1):
        for y, x in zip(*np.where(lo)): pads[oy + y - gy0 + 4, q * PW + ox + x - gx0 + dx] = A[y, x]
    for y, x in zip(gy, gx): pads[oy + y - gy0, q * PW + ox + x - gx0] = A[y, x]
Image.fromarray(pads).save('img/bodies/Harrow_pads.png', optimize=True)
print('pauldrons', int(pd.sum()), 'cap', int(cap.sum()), 'strap', int(st.sum()))
