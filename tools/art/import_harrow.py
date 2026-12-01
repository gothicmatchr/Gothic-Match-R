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
# his upper-arm art had a studded leather cap over the sleeve (old armour): repaint it as the shirt sleeve, by brightness
ar = np.array(Image.open('img/bodies/Harrow_arms.png').convert('RGBA')); PW = ar.shape[1] // 4
BONE = [np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)]) for c in ramps['bone']]
for q in (0, 2):
    pn = ar[:, q * PW:(q + 1) * PW]; L = lum(pn); r, g, b = (pn[..., i].astype(int) for i in range(3))
    sel = (pn[..., 3] > 0) & (L >= 22) & (L < 110) & (r >= g) & (g >= b - 4)
    for y, x in zip(*np.where(sel)): pn[y, x, :3] = BONE[1 + min(2, int((L[y, x] - 22) / 30))]
Image.fromarray(ar).save('img/bodies/Harrow_arms.png', optimize=True)
print('pauldrons', int(pd.sum()), 'cap', int(cap.sum()), 'strap', int(st.sum()))
