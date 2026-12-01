"""Import a GPT backdrop (art/raw/<name>_gpt.png) into img/bg/<name>.png: 256 x 300, box-averaged, palette-snapped,
as painted. Jamil 1 Dec: ask GPT for SIMPLE shapes matched to the foe (tools/art/jack_alley_simple_gpt_prompt.txt) and import
it raw. --calm cleans lone specks twice and puts every colour one step darker except gold (a fallback for busy paintings).
Palette: read straight from js/palette.js: the world ramps (no gem jewels, no enemy-only ramps) plus SCENE_RAMPS.
Usage: python3 tools/art/import_bg.py <name> [ramps.json, ignored] [--calm]
"""
import sys, json
import numpy as np
from collections import Counter
from PIL import Image
import re
name = sys.argv[1]
src = open('js/palette.js').read()
def block(tag): return {k: re.findall(r"'(#[0-9a-f]{6})'", v) for k, v in re.findall(r"(\w+):\[([^\]]*)\]", src.split(tag, 1)[1].split('};', 1)[0])}
ramps = {k: v for k, v in block('const RAMPS={').items() if k not in ('sapphire', 'emerald', 'amethyst', 'garnet', 'pale', 'vsteel', 'osteel', 'flush')}
ramps.update(block('const SCENE_RAMPS={'))
cols = [(k, i, c) for k in ramps for i, c in enumerate(ramps[k])]
P = np.array([[int(c[j:j + 2], 16) for j in (1, 3, 5)] for _, _, c in cols], float)
im = Image.open(f'art/raw/{name}_gpt.png').convert('RGB')
w, h = im.size; t = 256 / 300  # GPT may return another shape: crop evenly to 256:300 first, never stretch
if abs(w / h - t) > .01:
    if w / h > t: nw = round(h * t); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else: nh = round(w / t); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
rm = np.asarray(im.resize((256, 300), Image.BOX), float)
idx = ((rm[:, :, None, :] - P[None, None]) ** 2).sum(-1).argmin(-1)
if '--calm' in sys.argv:
    H, W = idx.shape
    for _ in range(2):  # a pixel unlike all four neighbours takes their most common colour
        a = idx.copy()
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                n = [a[y - 1, x], a[y + 1, x], a[y, x - 1], a[y, x + 1]]
                if a[y, x] not in n: idx[y, x] = Counter(n).most_common(1)[0][0]
    pos = {(k, i): n for n, (k, i, _) in enumerate(cols)}
    down = np.array([n if k == 'gold' else pos[(k, max(0, i - 1))] for n, (k, i, _) in enumerate(cols)])
    idx = down[idx]
Image.fromarray(P[idx].astype(np.uint8)).save(f'img/bg/{name}.png'); print(name, '256 300')
