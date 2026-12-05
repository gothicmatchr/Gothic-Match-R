"""Import GPT's route map (art/raw/route_map_gpt.png) into img/ui/route_map.png: 192 x 132 art px, box-averaged and snapped to
the backdrop palette (as import_bg.py). --night puts every colour one step darker except gold (lit windows stay lit) and
cleans lone specks. Usage: python3 tools/art/import_map.py [--night]
"""
import sys, re
import numpy as np
from collections import Counter
from PIL import Image
src = open('js/palette.js').read()
def block(tag): return {k: re.findall(r"'(#[0-9a-f]{6})'", v) for k, v in re.findall(r"(\w+):\[([^\]]*)\]", src.split(tag, 1)[1].split('};', 1)[0])}
ramps = {k: v for k, v in block('const RAMPS={').items() if k not in ('sapphire', 'emerald', 'amethyst', 'garnet', 'pale', 'vsteel', 'osteel', 'flush')}
ramps.update(block('const SCENE_RAMPS={'))
cols = [(k, i, c) for k in ramps for i, c in enumerate(ramps[k])]
P = np.array([[int(c[j:j + 2], 16) for j in (1, 3, 5)] for _, _, c in cols], float)
W, H = 192, 132
im = Image.open('art/raw/route_map_gpt.png').convert('RGB')
w, h = im.size; t = W / H
if abs(w / h - t) > .005:  # crop evenly to the map's shape, never stretch
    if w / h > t: nw = round(h * t); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = round(w / t); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
rm = np.asarray(im.resize((W, H), Image.BOX), float)
idx = ((rm[:, :, None, :] - P[None, None]) ** 2).sum(-1).argmin(-1)
if '--night' in sys.argv:
    for _ in range(1):
        a = idx.copy()
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                n = [a[y - 1, x], a[y + 1, x], a[y, x - 1], a[y, x + 1]]
                if a[y, x] not in n and cols[a[y, x]][0] != 'gold': idx[y, x] = Counter(n).most_common(1)[0][0]
    pos = {(k, i): n for n, (k, i, _) in enumerate(cols)}
    down = np.array([n if k == 'gold' else pos[(k, max(0, i - 1))] for n, (k, i, _) in enumerate(cols)])
    idx = down[idx]
Image.fromarray(P[idx].astype(np.uint8)).save('img/ui/route_map.png')
print('img/ui/route_map.png', W, H)
