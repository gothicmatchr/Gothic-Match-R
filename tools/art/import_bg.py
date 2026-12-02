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
out = P[idx].astype(np.uint8)
# The moon waxes along the journey (Jamil 1 Dec): thin crescent on 1 August, full on the 12th, lit on the RIGHT (waxing).
# name: (cx, cy, r, lit fraction, redraw). The dark side takes the sky colour around the moon on its row. redraw=1: the
# painted moon (a crescent lit on the wrong side) is cleared and redrawn from the moon ramp; 0: GPT's painted disc keeps
# its texture on the lit side.
MOONS = {'jack_alley_simple': (141, 11, 6, .17, 1), 'varro_road': (44, 21.5, 7, .25, 1),   # 1st, 4th
         'august_cliff': (223.5, 64.5, 11.5, .3, 0),                                     # 5th
         'morwen_chapel': (234, 101, 7, .4, 0), 'oren_cove': (74.5, 13, 9, .4, 0),        # 6th
         'august2_bay': (60.5, 15, 11, .6, 0),                                           # 8th
         'lorcan_town': (217, 22.5, 10.5, .8, 0),                                        # 10th
         'gang_fog': (215, 12, 17, .8, 0)}                                               # 10th
if name in MOONS and '--nomoon' not in sys.argv:
    from collections import Counter as _C
    cx, cy, r, f, redraw = MOONS[name]
    pad = 3 if redraw else 0
    x0, x1, y0, y1 = max(0, int(cx - r - 3 - pad)), min(256, int(cx + r + 2 + pad)), max(0, int(cy - r - 3 - pad)), int(cy + r + 3 + pad)
    def sky_at(y):  # most common colour on this row in a ring just outside the moon (both sides)
        row = [tuple(out[yy, x]) for yy in range(max(0, y - 3), min(out.shape[0], y + 4)) for x in list(range(max(0, x0 - 6), x0)) + list(range(x1, min(256, x1 + 6)))]  # 7 rows: a star or dither speck can't win
        return np.array(_C(row).most_common(1)[0][0])
    M = [np.array([int(c[j:j + 2], 16) for j in (1, 3, 5)]) for c in ramps['moon']]
    for y in range(y0, y1):
        sk = sky_at(y)
        for x in range(x0, x1):
            dx, dy = x + .5 - cx, y + .5 - cy; d2 = dx * dx + dy * dy
            if redraw and d2 > r * r: out[y, x] = sk; continue
            if d2 > r * r:
                if dx < 0 and d2 <= (r + 2) ** 2: out[y, x] = sk  # GPT's rim/halo on the dark side goes too
                continue
            w = (r * r - dy * dy) ** .5; t = w * (1 - 2 * f)
            if dx <= t: out[y, x] = sk; continue
            if redraw:  # rim brightest, terminator dimmer
                out[y, x] = M[3] if d2 > (r - 1.2) ** 2 else (M[1] if dx - t < 1.2 else M[2])
Image.fromarray(out).save(f'img/bg/{name}.png' if name != 'jack_alley_simple' else 'img/bg/jack_alley.png')  # Jamil chose the simple repaint for Jack; print(name, '256 300')
