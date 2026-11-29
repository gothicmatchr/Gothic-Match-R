"""Import generated arm pieces (repainted from <key>_arms_ref.png: lU, lF, rU, rF cropped at 8x, offsets in the .json) into
img/bodies/<key>_arms.png: four rig canvases side by side (each its original size), every piece filling exactly the game's
own outline. Each generated piece is found as a blob and stretched onto its reference outline's bounding box (Gemini
tends to change proportions), then sampled inside the outline and snapped to the palette.
Usage: python3 tools/art/import_arms.py art/raw/oren_arms.jpg ramps.json Oren
"""
import sys, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
src, ramps, key = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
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
    for y, x in zip(ys, xs):
        fy, fx = (y + .5 - ry0) / (ry1 - ry0), (x + .5 - rx0) / (rx1 - rx0)
        cy, cx = gy0 + fy * (gy1 - gy0), gx0 + fx * (gx1 - gx0)
        h = max(1, (gy1 - gy0) / (ry1 - ry0) * .35)
        blk = im[int(cy - h):int(cy + h) + 1, int(cx - h):int(cx + h) + 1].reshape(-1, 3)
        blk = blk[~mag(blk[None])[0]] if len(blk) else blk
        if not len(blk): continue
        col = np.median(blk, 0)
        out[I['y'] + y, i * cw + I['x'] + x] = [*P[((P - col) ** 2).sum(1).argmin()].astype(int), 255]
os.makedirs('img/bodies', exist_ok=True)
Image.fromarray(out, 'RGBA').save(f'img/bodies/{key}_arms.png', optimize=True)
print(f'img/bodies/{key}_arms.png', out.shape)
