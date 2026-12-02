"""Import a generated armoured body (repainted from <key>_body_armoured_ref.png, 180x153 art px at 6x) into the four armour
pieces as img/bodies/<key>.png (4 panels of 180x153 side by side: pauldrons, helm, faulds, cuirass). Each piece keeps the
game's own shape (the alpha of <key>_pieces_ref.png), so pieces still break off one by one; only the colours are new.
The generated image is mapped onto the reference by its size (Gemini returns it slightly scaled, same framing).

Usage: python3 tools/art/import_body.py art/raw/oren_body_armoured.jpg ramps.json Oren [art/raw/oren_body_bare.jpg]
  With the bare body too, img/bodies/<key>_base.png repaints the body under the armour (the base canvas's own shape,
  art/raw/<key>_base_ref.png).
"""
import sys, json, os
import numpy as np
from PIL import Image

src, ramps, key = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
low = key.lower()
GAPS = os.environ.get('GAPS') == '1'
GW, GH, REF_S = 180, 153, 6
FAM = ['obsidian', 'midnight', 'moon', 'oxblood', 'gold', 'verdigris', 'skin', 'leather', 'bone', 'silver']
if os.environ.get('FAM'): FAM += os.environ['FAM'].split(',')  # FAM=violet,vsteel: extra ramps for a figure whose colours live there (Morwen)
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
        if GAPS and col[0] > 180 and col[2] > 180 and col[1] < 110: continue  # GAPS=1: leave a hole where the new art paints nothing (Varro's loose mail is narrower than the plate shapes)
        out[ay, p * GW + ax] = [*P[((P - col) ** 2).sum(1).argmin()].astype(int), 255]
OX = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in ramps['oxblood']])
def defringe(o):  # magenta bleed snaps to oxblood/salmon on the silhouette's edge (dotted red rim in game): make it the dark outline
    op = o[..., 3] > 0; edge = op & ~(np.roll(op, 1, 0) & np.roll(op, -1, 0) & np.roll(op, 1, 1) & np.roll(op, -1, 1))
    red = (o[..., None, :3].astype(int) == OX[None, None]).all(-1).any(-1); o[edge & red, :3] = [int(ramps['obsidian'][0][i:i + 2], 16) for i in (1, 3, 5)]
    return o
out = defringe(out)
os.makedirs('img/bodies', exist_ok=True)
Image.fromarray(out, 'RGBA').save(f'img/bodies/{key}.png', optimize=True)
print(f'img/bodies/{key}.png', out.shape)

if len(sys.argv) > 4:  # the body under the armour
    base = np.asarray(Image.open(f'art/raw/{low}_base_ref.png').convert('RGBA'))[..., 3] > 0
    im = np.asarray(Image.open(sys.argv[4]).convert('RGB'), float)
    s = im.shape[1] / (GW * REF_S)
    ob = np.zeros((GH, GW, 4), np.uint8)
    for ay, ax in zip(*np.where(base)):
        cx, cy = (ax + .5) * REF_S * s, (ay + .5) * REF_S * s
        h = REF_S * s * .35
        blk = im[max(0, int(cy - h)):int(cy + h) + 1, max(0, int(cx - h)):int(cx + h) + 1].reshape(-1, 3)
        if not len(blk): continue
        col = np.median(blk, 0)
        if col[0] > 180 and col[2] > 180 and col[1] < 110: continue  # magenta where the new art leaves a gap
        ob[ay, ax] = [*P[((P - col) ** 2).sum(1).argmin()].astype(int), 255]
    ob = defringe(ob)
    Image.fromarray(ob, 'RGBA').save(f'img/bodies/{key}_base.png', optimize=True)
    print(f'img/bodies/{key}_base.png')
