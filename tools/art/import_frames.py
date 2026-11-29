"""Import Jamil's generated UI frame sheet (pieces on magenta) into img/ui/: the small gold frame as the 18x18 9-slice
(--frame), the crimson bow (--cloth, 36x18), the gold button and its pressed state (48x16, border-image 5).
Pieces are found as connected blobs, area-averaged to size, snapped to gold/obsidian/oxblood.
Usage: python3 tools/art/import_frames.py art/raw/ui_frames.jpg ramps.json
"""
import sys, json, os
import numpy as np
from PIL import Image
from scipy import ndimage
src, ramps = sys.argv[1], json.load(open(sys.argv[2]))
os.makedirs('img/ui', exist_ok=True)
im = np.asarray(Image.open(src).convert('RGB'), float)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
bg = (r > 150) & (b > 150) & (g < 120)
lab, n = ndimage.label(~bg)
objs = [(s, (lab[s] > 0).sum()) for s in ndimage.find_objects(lab)]
objs = sorted([s for s, a in objs if a > 2000], key=lambda s: (s[0].start // 150, s[1].start))
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ('gold', 'obsidian', 'oxblood') for c in ramps[k]], float)
def piece(s, tw, th, name, cover=.5):
    m, cc = ~bg[s], im[s]
    h, w = m.shape
    out = np.zeros((th, tw, 4), np.uint8)
    for ty in range(th):
        for tx in range(tw):
            a0, a1 = int(ty * h / th), max(int(ty * h / th) + 1, int((ty + 1) * h / th))
            b0, b1 = int(tx * w / tw), max(int(tx * w / tw) + 1, int((tx + 1) * w / tw))
            mm = m[a0:a1, b0:b1].astype(float)
            if mm.mean() < cover:
                continue
            col = (cc[a0:a1, b0:b1] * mm[..., None]).sum((0, 1)) / mm.sum()
            out[ty, tx] = [*P[((P - col) ** 2).sum(1).argmin()].astype(int), 255]
    Image.fromarray(out, 'RGBA').save(f'img/ui/{name}.png', optimize=True)
    print(name, (tw, th))
# order: row 1 small frame, grand frame, bar; row 2 button, pressed, plate; row 3 bow (sorted by row band, then x)
by = {}
for s in objs:
    h, w = s[0].stop - s[0].start, s[1].stop - s[1].start
    if abs(h - w) < 30 and w < 320: by['frame'] = s
    elif abs(h - w) < 40: by['grand'] = s
    elif h > 3 * w: by['bar'] = s
    elif w > 2.5 * h and im[s][h // 2, w // 2].mean() < 80: by['plate'] = s
    elif w > 2.5 * h: by.setdefault('buttons', []).append(s)
    else: by['bow'] = s
piece(by['frame'], 18, 18, 'frame')
piece(by['grand'], 36, 36, 'frame_gem')  # quatrefoil gem corners: --frameG, slice 9, on the big panels
piece(by['bow'], 36, 18, 'bow')
bt = sorted(by['buttons'], key=lambda s: s[1].start)
piece(bt[0], 48, 16, 'button')
piece(bt[1], 48, 16, 'button_down')
