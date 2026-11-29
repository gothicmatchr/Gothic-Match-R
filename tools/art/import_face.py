"""Import a generated face sheet (3 panels: calm, hurt, threatening) onto an enemy's 48x56 head grid as img/faces/<key>.png
(3 panels side by side, transparent outside the face). Only the face is taken (skin, eyes, teeth, brows, beard, mouth);
the game's own hair, helm and collar stay. Panels are registered on two landmarks shared with the reference export
(<key>_face_ref.png + .json): the top of the head and the centre and width of the hat/hair band.

Usage: python3 tools/art/import_face.py art/raw/oren_face.jpg ramps.json Oren ref.png
  ref.png: the reference export (3 panels of 48x56 at 10x, 20 px apart); its skin and beard pixels define the face mask.
"""
import sys, json, os
import numpy as np
from PIL import Image

src, ramps, key, refp = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4]
meta = json.load(open(refp.replace('.png', '.json')))  # {crop:[x0,y0,w,h] in base-canvas px, scale, gap}
GW, GH = meta['crop'][2], meta['crop'][3]
RS, RG = meta['scale'], meta['gap']
def landmarks(img, x0, x1):  # top of the head (hat), centre x and width of the head's widest part, in source pixels
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    mg = (r > 180) & (b > 180) & (g < 110)
    m = ~mg[:, x0:x1]
    ys, xs = np.where(m)
    top = ys.min()
    band = m[top:top + int((ys.max() - top) * .6)]  # the hat/hair band (the collar below can be wider)
    bx = np.where(band.any(0))[0]
    return top, (bx.min() + bx.max() + 1) / 2, bx.max() + 1 - bx.min()
_ri = np.asarray(Image.open(refp).convert('RGB'), float)
_t, _gx, _gw = landmarks(_ri, 0, GW * RS)
REF_TOP, REF_GX, REF_GW = _t / RS, _gx / RS, _gw / RS  # reference landmarks in art pixels
FAM = ['skin', 'bone', 'obsidian', 'midnight', 'moon', 'oxblood', 'leather', 'gold', 'silver']
pal = [(k, c) for k in FAM for c in ramps[k]]
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for _, c in pal], float)

# the face mask, from the game's own head: skin (and teeth/eye whites) anywhere below the cap, the beard's darks below
ref = _ri[RS // 2::RS, RS // 2:GW * RS:RS][:GH, :GW]
SK = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in ramps['skin'][3:] + ramps['bone'][2:]], float)  # light tones only (dark skin tones look like hair)
dsk = np.sqrt(((ref[..., None, :] - SK[None, None]) ** 2).sum(-1)).min(-1)
dark = ref.max(-1) < 70
red = (ref[..., 0] > ref[..., 2] + 40) & (ref[..., 0] > 80) & (ref[..., 1] < 70)  # the collar (skin is warm too, but bright)
MASK = np.zeros((GH, GW), bool)
FT = int(np.where(((dsk < 30).sum(1)) >= 6)[0].min())  # the face's top row (first row with real skin)
BT = FT + int((GH - FT) * .45)  # where the beard may start
MASK[FT:, :] |= (dsk < 30)[FT:, :]
MASK[BT:, :] |= (dark & ~red)[BT:, :]
from scipy import ndimage
MASK = ndimage.binary_fill_holes(ndimage.binary_closing(MASK, iterations=2)) & ~red  # eyes and mouth are holes in the skin
MASK[:FT] = False
cols = np.where(MASK[FT:BT].any(0))[0]  # the upper face: no wider than its skin
if len(cols): MASK[:BT, :cols.min()] = False; MASK[:BT, cols.max() + 1:] = False
im = np.asarray(Image.open(src).convert('RGB'), float)
H, W, _ = im.shape
r, g, b = im[..., 0], im[..., 1], im[..., 2]
mag = (r > 180) & (b > 180) & (g < 110)
steel = (b > r + 15) & (b > g + 5) & (r > 60) & (r < 170) & (b < 210)
out = np.zeros((GH, GW * 3, 4), np.uint8)
for p in range(3):
    x0, x1 = p * W // 3, (p + 1) * W // 3
    m = ~mag[:, x0:x1]
    top, gx, gw = landmarks(im, x0, x1)
    s = gw / REF_GW  # source pixels per art pixel
    for ay in range(GH):
        for ax in range(GW):
            cx, cy = x0 + gx + (ax + .5 - REF_GX) * s, top + (ay + .5 - REF_TOP) * s
            xa, xb, ya, yb = int(cx - s * .35), int(cx + s * .35), int(cy - s * .35), int(cy + s * .35)
            if xa < x0 or xb >= x1 or ya < 0 or yb >= H:
                continue
            blk = im[ya:yb, xa:xb].reshape(-1, 3)
            mk = ~mag[ya:yb, xa:xb].reshape(-1)
            if mk.mean() < .5:
                continue
            col = np.median(blk[mk], 0)
            k = ((P - col) ** 2).sum(1).argmin()
            fam = pal[k][0]
            if not MASK[ay, ax]: continue  # the face only (the game keeps its hair, helm and collar)
            if fam in ('leather', 'gold') and dsk[ay, ax] >= 30: continue  # hair strands where the game's head has no skin
            out[ay, p * GW + ax] = [*P[k].astype(int), 255]
os.makedirs('img/faces', exist_ok=True)
Image.fromarray(out, 'RGBA').save(f'img/faces/{key}.png', optimize=True)
print(f'img/faces/{key}.png', out.shape)
