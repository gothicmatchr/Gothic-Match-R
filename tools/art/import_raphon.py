"""Import GPT's Raphon sheet (art/raw/raphon_gpt.png: hooded Envoy left, revealed right, on magenta) into img/envoy.png:
two 130x173 frames side by side (Envoy.art(false) | Envoy.art(true)), the game's Envoy size. Both at one scale (1/5),
each centred on its own figure, rows cut from the same source height (the cloak runs off the bottom). Palette-snapped.
Usage: python3 tools/art/import_raphon.py ramps.json
"""
import sys, json
import numpy as np
from PIL import Image
ramps = json.load(open(sys.argv[1]))
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ramps for c in ramps[k]], float)
a = np.asarray(Image.open('art/raw/raphon_gpt.png').convert('RGB'), float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
m = ~((((r + b) / 2 - g > 55) & (r > 110) & (b > 90)) | ((b > g + 25) & (r > g + 25)))
Q, FW, FH = 5, 130, 173; mid = a.shape[1] // 2; top = np.where(m.any(1))[0].min()
out = np.zeros((FH, FW * 2, 4), np.uint8)
for f, (x0, x1) in enumerate(((0, mid), (mid, a.shape[1]))):
    cols = np.where(m[:, x0:x1].any(0))[0]; cx = x0 + (cols.min() + cols.max()) // 2; sx = cx - FW * Q // 2
    for ty in range(FH):
        for tx in range(FW):
            y, x = top + ty * Q, sx + tx * Q
            if x < x0 or x + Q > x1 or y + Q > a.shape[0]: continue
            mm = m[y:y + Q, x:x + Q].astype(float)
            if mm.mean() < .5: continue
            col = (a[y:y + Q, x:x + Q] * mm[..., None]).sum((0, 1)) / mm.sum()
            out[ty, f * FW + tx] = [*P[((P - col) ** 2).sum(1).argmin()].astype(int), 255]
Image.fromarray(out).save('img/envoy.png'); print('envoy', FW * 2, FH)
