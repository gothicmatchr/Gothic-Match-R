"""Import GPT's Factor Hollis Vane bust (art/raw/vane_gpt.png: the bust on magenta in the left panel) into img/bodies/Vane_scene.png,
a canvas the size of the compositor's (RIGW x RIGH = 216 x 297) that the opening scene shows in place of the code-drawn Vane.
5 source px per art px, area-averaged, snapped to the palette, magenta cut out; head centred over the figure, top at base y 2.
Usage: python3 tools/art/import_vane.py ramps.json [bust.png]   (a bust file given: bust only, the room is left as it is;
  the old-man redraw of 2 Dec arrives as art/raw/vane_old_gpt.png, the bust alone on magenta)
"""
import sys, json
import numpy as np
from PIL import Image
ramps = json.load(open(sys.argv[1]))
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ramps for c in ramps[k]], float)
src = sys.argv[2] if len(sys.argv) > 2 else 'art/raw/vane_gpt.png'
a = np.asarray(Image.open(src).convert('RGB'), float)
if len(sys.argv) < 3: a = a[:, :495]  # the first sheet held the bust in its left panel
elif a.shape[1] != 495: a = np.asarray(Image.open(src).convert('RGB').resize((495, round(a.shape[0] * 495 / a.shape[1])), Image.LANCZOS), float)  # same scale as the first bust
import os
K = float(os.environ.get('VANE_K', '1'))  # Jamil 4 Dec: VANE_K=.75, Vane smaller beside Raphon (same pixel size, fewer pixels)
if K != 1: a = np.asarray(Image.fromarray(a.astype(np.uint8)).resize((round(a.shape[1] * K), round(a.shape[0] * K)), Image.LANCZOS), float)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
m = ~((((r + b) / 2 - g > 55) & (r > 110) & (b > 90)) | ((b > g + 25) & (r > g + 25)))
ys, xs = np.where(m); y0 = ys.min(); a, m = a[y0:], m[y0:]
Q = 5; th, tw = m.shape[0] // Q, m.shape[1] // Q
out = np.zeros((297, 216, 4), np.uint8); ox, oy = 108 + (22 if K != 1 else 0) - tw // 2, 36 + 2 + round(th / K * (1 - K) * .55)  # smaller: he sits further down, as if further back
for ty in range(th):
    for tx in range(tw):
        mm = m[ty * Q:(ty + 1) * Q, tx * Q:(tx + 1) * Q].astype(float)
        if mm.mean() < .5 or not (0 <= oy + ty < 297 and 0 <= ox + tx < 216): continue
        col = (a[ty * Q:(ty + 1) * Q, tx * Q:(tx + 1) * Q] * mm[..., None]).sum((0, 1)) / mm.sum()
        out[oy + ty, ox + tx] = [*P[((P - col) ** 2).sum(1).argmin()].astype(int), 255]
Image.fromarray(out).save('img/bodies/Vane_scene.png'); print('Vane', tw, th, 'at', ox, oy)
if len(sys.argv) > 2: sys.exit()
# the counting room (art/raw/vane_gpt_room.png, empty) -> img/bg/vane.png, 256 x 300 (BGW x the tallest backdrop), box-averaged, palette-snapped
rm = np.asarray(Image.open('art/raw/vane_gpt_room.png').convert('RGB').resize((256, 300), Image.BOX), float)
idx = ((rm[:, :, None, :] - P[None, None]) ** 2).sum(-1).argmin(-1)
Image.fromarray(P[idx].astype(np.uint8)).save('img/bg/vane.png'); print('room 256 300')
