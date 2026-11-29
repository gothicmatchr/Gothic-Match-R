"""Import a generated armoured body (repainted from <key>_body_armoured_ref.png, 180x153 art px at 6x) into the four armour
pieces as img/bodies/<key>.png (4 panels of 180x153 side by side: pauldrons, helm, faulds, cuirass). Each piece keeps the
game's own shape (the alpha of <key>_pieces_ref.png), so pieces still break off one by one; only the colours are new.
The generated image is mapped onto the reference by its size (Gemini returns it slightly scaled, same framing).

Usage: python3 tools/art/import_body.py art/raw/oren_body_armoured.jpg ramps.json Oren
"""
import sys, json, os
import numpy as np
from PIL import Image

src, ramps, key = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
low = key.lower()
GW, GH, REF_S = 180, 153, 6
FAM = ['obsidian', 'midnight', 'moon', 'oxblood', 'gold', 'verdigris', 'skin', 'leather', 'bone', 'silver']
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in FAM for c in ramps[k]], float)
pieces = np.asarray(Image.open(f'art/raw/{low}_pieces_ref.png').convert('RGBA'))
im = np.asarray(Image.open(src).convert('RGB'), float)
H, W, _ = im.shape
s = W / (GW * REF_S)  # generated px per reference px
out = np.zeros((GH, GW * 4, 4), np.uint8)
for p in range(4):
    a = pieces[:, p * GW:(p + 1) * GW, 3] > 0
    for ay, ax in zip(*np.where(a)):
        cx, cy = (ax + .5) * REF_S * s, (ay + .5) * REF_S * s
        h = REF_S * s * .35
        blk = im[max(0, int(cy - h)):int(cy + h) + 1, max(0, int(cx - h)):int(cx + h) + 1].reshape(-1, 3)
        if not len(blk):
            continue
        col = np.median(blk, 0)
        out[ay, p * GW + ax] = [*P[((P - col) ** 2).sum(1).argmin()].astype(int), 255]
os.makedirs('img/bodies', exist_ok=True)
Image.fromarray(out, 'RGBA').save(f'img/bodies/{key}.png', optimize=True)
print(f'img/bodies/{key}.png', out.shape)
