"""Import generated arm pieces (repainted from <key>_arms_ref.png: lU, lF, rU, rF cropped at 8x, offsets in the .json) into
img/bodies/<key>_arms.png: four rig canvases side by side (each its original size). Each generated piece is imported at
1:1 art scale (source / scale) so larger proportions are preserved instead of squashing into the old code-drawn outline,
normalised so left/right pairs match the larger piece's height, anchored to the shoulder/elbow pivots, and given a clean
1px #0a080c outline with no red/oxblood edge fringe.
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
pal_entries = [(k, c) for k in FAM for c in ramps[k]]
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for _, c in pal_entries], float)
IS_OXBLOOD = np.array([k == 'oxblood' for k, _ in pal_entries], bool)
NO_OX_IDX = np.where(~IS_OXBLOOD)[0]
P_NO_OX = P[NO_OX_IDX]
OUTLINE_RGB = np.array([10, 8, 12], dtype=np.uint8)  # RAMPS['obsidian'][0] (#0a080c)

mag = lambda a: (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 120)

ref = np.asarray(Image.open(f'art/raw/{low}_arms_ref.png').convert('RGB'), float)
im = np.asarray(Image.open(src).convert('RGB'), float)
lab, n = ndimage.label(~mag(im))
blobs = sorted([(s, (lab[s] > 0).sum()) for s in ndimage.find_objects(lab)], key=lambda t: -t[1])[:4]
blobs = sorted([s for s, _ in blobs], key=lambda s: s[1].start)  # left to right: lU, lF, rU, rF

names = ['lU', 'lF', 'rU', 'rF']
cw, ch = info['parts']['lU']['cw'], info['parts']['lU']['ch']
out = np.zeros((ch, cw * 4, 4), np.uint8)

ref_geom = {}
for k in names:
    I = info['parts'][k]
    sub = ref[I['sy'] * S:(I['sy'] + I['h']) * S, I['sx'] * S:(I['sx'] + I['w']) * S][S // 2::S, S // 2::S]
    ys, xs = np.where(~mag(sub))
    rx0, rx1, ry0, ry1 = I['x'] + xs.min(), I['x'] + xs.max() + 1, I['y'] + ys.min(), I['y'] + ys.max() + 1
    ref_geom[k] = (rx0, ry0, rx1 - rx0, ry1 - ry0, (rx0 + rx1) / 2.0)

raw_sizes = {k: ((b[1].stop - b[1].start) / S, (b[0].stop - b[0].start) / S) for k, b in zip(names, blobs)}
max_u_h = max(raw_sizes['lU'][1], raw_sizes['rU'][1])
target_sizes = {}
for k in names:
    gw, gh = raw_sizes[k]
    if k in ('lU', 'rU') and gh < max_u_h * 0.85:
        sc = max_u_h / gh
        gw, gh = gw * sc, gh * sc
    target_sizes[k] = (max(1, int(round(gw))), max(1, int(round(gh))))

for i, k in enumerate(names):
    rx0, ry0, rw, rh, rcx = ref_geom[k]
    tw, th = target_sizes[k]
    ty0 = max(0, min(ch - th, int(round(ry0 - (th - rh) * 0.12))))
    tx0 = max(0, min(cw - tw, int(round(rcx - tw / 2.0))))
    b = blobs[i]
    gy0, gy1, gx0, gx1 = b[0].start, b[0].stop, b[1].start, b[1].stop
    piece = np.zeros((ch, cw, 4), np.uint8)
    piece_idx = np.full((ch, cw), -1, dtype=int)
    for dy in range(th):
        for dx in range(tw):
            fy, fx = (dy + 0.5) / th, (dx + 0.5) / tw
            cy, cx = gy0 + fy * (gy1 - gy0), gx0 + fx * (gx1 - gx0)
            h = max(1.0, (gy1 - gy0) / th * 0.35)
            blk = im[max(0, int(cy - h)):int(cy + h) + 1, max(0, int(cx - h)):int(cx + h) + 1].reshape(-1, 3)
            blk = blk[~mag(blk[None])[0]] if len(blk) else blk
            if not len(blk) or len(blk) < 0.35 * ((2 * int(h) + 1) ** 2):
                continue
            col = np.median(blk, 0)
            idx = int(((P - col) ** 2).sum(1).argmin())
            piece[ty0 + dy, tx0 + dx] = [*P[idx].astype(int), 255]
            piece_idx[ty0 + dy, tx0 + dx] = idx

    # Strip red/oxblood fringe on the outer 2px rim and enforce a clean #0a080c 1px outline
    alpha = piece[..., 3] > 0
    eroded1 = ndimage.binary_erosion(alpha, iterations=1)
    eroded2 = ndimage.binary_erosion(alpha, iterations=2)
    rim1 = alpha & ~eroded1
    rim2 = alpha & ~eroded2
    for y, x in zip(*np.where(rim2)):
        idx = piece_idx[y, x]
        if idx >= 0 and IS_OXBLOOD[idx]:
            alt = NO_OX_IDX[((P_NO_OX - P[idx]) ** 2).sum(1).argmin()]
            piece[y, x, :3] = P[alt].astype(np.uint8)
    piece[rim1, :3] = OUTLINE_RGB
    out[:, i * cw:(i + 1) * cw] = piece

os.makedirs('img/bodies', exist_ok=True)
Image.fromarray(out, 'RGBA').save(f'img/bodies/{key}_arms.png', optimize=True)
print(f'img/bodies/{key}_arms.png', out.shape, target_sizes)
