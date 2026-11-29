"""Import generated arm pieces (repainted from <key>_arms_ref.png: lU, lF, rU, rF cropped at 8x, offsets in the .json) into
img/bodies/<key>_arms.png: four rig canvases side by side (each its original size), every piece filling exactly the game's
own outline. Each generated piece is found as a blob and stretched onto its reference outline's bounding box (Gemini
tends to change proportions), then sampled inside the outline and snapped to the palette.
Usage: python3 tools/art/import_arms.py art/raw/oren_arms.jpg ramps.json Oren [keepblade]
  keepblade: Gemini's sword points the wrong way: take only its forearm and hand for rF, keep the game's own blade below the guard.
"""
import sys, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
src, ramps, key = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
KEEP = 'keepblade' in sys.argv[4:]
low = key.lower()
info = json.load(open(f'art/raw/{low}_arms_ref.json'))
S = info['scale']
FAM = ['obsidian', 'midnight', 'moon', 'oxblood', 'gold', 'verdigris', 'skin', 'leather', 'bone', 'silver']
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in FAM for c in ramps[k]], float)
mag = lambda a: (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 120)
ref = np.asarray(Image.open(f'art/raw/{low}_arms_ref.png').convert('RGB'), float)
im = np.asarray(Image.open(src).convert('RGB'), float)
lab, n = ndimage.label(~mag(im))
blobs = sorted([(s, (lab[s] > 0).sum()) for s in ndimage.find_objects(lab)], key=lambda t: -t[1])[:4]
blobs = sorted([s for s, _ in blobs], key=lambda s: s[1].start)  # left to right: lU, lF, rU, rF
names = ['lU', 'lF', 'rU', 'rF']
cw, ch = info['parts']['lU']['cw'], info['parts']['lU']['ch']
out = np.zeros((ch, cw * 4, 4), np.uint8)
for i, k in enumerate(names):
    I = info['parts'][k]
    # the reference piece's outline, in art pixels within its crop
    sub = ref[I['sy'] * S:(I['sy'] + I['h']) * S, I['sx'] * S:(I['sx'] + I['w']) * S][S // 2::S, S // 2::S]
    m = ~mag(sub)
    ys, xs = np.where(m)
    ry0, ry1, rx0, rx1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    b = blobs[i]
    gy0, gy1, gx0, gx1 = b[0].start, b[0].stop, b[1].start, b[1].stop
    blade = np.zeros_like(m)
    if KEEP and k == 'rF':  # the game's guard row: where the outline first grows well past the forearm's width
        wd = m.sum(1); fw = np.median(wd[ry0:ry0 + (ry1 - ry0) // 3]); gr = next(y for y in range(ry0, ry1) if wd[y] > fw * 1.3)
        blade[gr:] = m[gr:]; ry1 = gr
        L = lab[b]; gm = L == np.bincount(L[L > 0]).argmax(); top = np.where(gm[:(gy1 - gy0) // 4].any(0))[0]; gx0 = gx0 + max(0, top.min() - 4)  # Gemini's forearm column only
        gy1 = gy0 + int(np.where(gm[:, top.min():].any(1))[0].max()) + 1
        FM = gm[:gy1 - gy0, top.min():]  # only this blob's pixels
        for y, x in zip(*np.where(blade)):
            out[I['y'] + y, i * cw + I['x'] + x] = [*P[((P - sub[y, x]) ** 2).sum(1).argmin()].astype(int), 255]
    for y, x in zip(ys, xs):
        if blade[y, x]: continue
        fy, fx = (y + .5 - ry0) / (ry1 - ry0), (x + .5 - rx0) / (rx1 - rx0)
        cy, cx = gy0 + fy * (gy1 - gy0), gx0 + fx * (gx1 - gx0)
        h = max(1, (gy1 - gy0) / (ry1 - ry0) * .35)
        blk = im[int(cy - h):int(cy + h) + 1, int(cx - h):int(cx + h) + 1].reshape(-1, 3)
        if KEEP and k == 'rF': blk = blk[(lab[int(cy - h):int(cy + h) + 1, int(cx - h):int(cx + h) + 1] == lab[b][FM.shape[0]//2, top.min() + FM.shape[1]//2] ).reshape(-1)] if (lab[b][FM.shape[0]//2, top.min() + FM.shape[1]//2]) else blk
        blk = blk[~mag(blk[None])[0]] if len(blk) else blk
        if not len(blk): continue
        col = np.median(blk, 0)
        out[I['y'] + y, i * cw + I['x'] + x] = [*P[((P - col) ** 2).sum(1).argmin()].astype(int), 255]
OX = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in ramps['oxblood']])  # magenta bleed snaps to oxblood on the outline: make it the dark outline
op = out[..., 3] > 0; edge = op & ~(np.roll(op, 1, 0) & np.roll(op, -1, 0) & np.roll(op, 1, 1) & np.roll(op, -1, 1))
red = (out[..., None, :3].astype(int) == OX[None, None]).all(-1).any(-1)
out[edge & red, :3] = [int(ramps['obsidian'][0][i:i + 2], 16) for i in (1, 3, 5)]
os.makedirs('img/bodies', exist_ok=True)
Image.fromarray(out, 'RGBA').save(f'img/bodies/{key}_arms.png', optimize=True)
print(f'img/bodies/{key}_arms.png', out.shape)
