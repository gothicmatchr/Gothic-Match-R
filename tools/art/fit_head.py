"""Rebuild img/faces/<Key>.png by fitting each of Gemini's three face panels (art/raw/<key>_face.png, split by split_sheet.py)
whole onto the head of the imported body (img/bodies/<Key>_base.png), matching head bounding boxes. For a face panel
painted without the helm (Harrow), where import_face.py's landmarks mis-scale it.
Usage: python3 tools/art/fit_head.py Harrow ramps.json [chinY]
"""
import sys, json
import numpy as np
from PIL import Image
key, ramps = sys.argv[1], json.load(open(sys.argv[2])); low = key.lower(); CH = int(sys.argv[3]) if len(sys.argv) > 3 else 62
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ramps for c in ramps[k]], float)
meta = json.load(open(f'art/raw/{low}_face_ref.json')); X0, Y0, W, H = meta['crop']; S, G = meta['scale'], meta['gap']
base = np.asarray(Image.open(f'img/bodies/{key}_base.png').convert('RGBA'))
ba = base[:CH, :, 3] > 0; ys, xs = np.where(ba); hx0, hy0, hx1, hy1 = xs.min(), ys.min(), xs.max() + 1, CH  # head box on the body
Y0 = int(hy0) - 4  # the face window starts just above the head (recorded in js/art_manifest.js)
fp = np.asarray(Image.open(f'art/raw/{low}_face.png').convert('RGB'), float)
out = np.zeros((H, W * 3, 4), np.uint8)
for p in range(3):
    pan = fp[:, p * (W * S + G):p * (W * S + G) + W * S]; r, g, b = pan[..., 0], pan[..., 1], pan[..., 2]
    m = ~((r > 150) & (b > 150) & (g < 120)); yy, xx = np.where(m); fx0, fy0, fx1, fy1 = xx.min(), yy.min(), xx.max() + 1, yy.max() + 1
    for ty in range(hy0, hy1):
        for tx in range(hx0, hx1):
            if not base[ty, tx, 3]: continue
            a0 = fy0 + (ty - hy0) * (fy1 - fy0) / (hy1 - hy0); a1 = fy0 + (ty + 1 - hy0) * (fy1 - fy0) / (hy1 - hy0)
            b0 = fx0 + (tx - hx0) * (fx1 - fx0) / (hx1 - hx0); b1 = fx0 + (tx + 1 - hx0) * (fx1 - fx0) / (hx1 - hx0)
            mm = m[int(a0):max(int(a0) + 1, int(a1)), int(b0):max(int(b0) + 1, int(b1))].astype(float)
            if mm.mean() < .5: continue
            col = (pan[int(a0):max(int(a0) + 1, int(a1)), int(b0):max(int(b0) + 1, int(b1))] * mm[..., None]).sum((0, 1)) / mm.sum()
            oy, ox = ty - Y0, tx - X0
            if 0 <= oy < H and 0 <= ox < W: out[oy, p * W + ox] = [*P[((P - col) ** 2).sum(1).argmin()].astype(int), 255]
Image.fromarray(out, 'RGBA').save(f'img/faces/{key}.png', optimize=True)
import re
mf = open('js/art_manifest.js').read(); cur = json.loads(re.search(r'const ART_IMPORTED=(\{.*\});', mf).group(1)); cur[key]['face'] = [int(X0), Y0, int(W), int(H)]
open('js/art_manifest.js', 'w').write(re.sub(r'const ART_IMPORTED=\{.*\};', 'const ART_IMPORTED=' + json.dumps(cur, separators=(',', ':')) + ';', mf)); print(f'img/faces/{key}.png', 'head box', (hx0, hy0, hx1, hy1))
