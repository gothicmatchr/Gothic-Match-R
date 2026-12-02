#!/usr/bin/env python3
"""Swap a repainted head into a body sprite (August3, Jamil 2 Dec 2026: the grafted head split his face in two).
art/raw/<key>_head_gpt.png has the framing of art/raw/<key>_head_ref.png (180x153 art px at any scale). Rows above the
cut (the top of the gorget) are taken from it whole, head, hair and background; rows below keep the old body. Colours snap
to the foe's ramps. The expression panels (img/faces/<Key>.png) are refilled from the new face so they match.
Usage: python3 tools/art/import_head.py August3 [cut_row]"""
import sys, json, subprocess, os
import numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
key = sys.argv[1]; low = key.lower(); CUT = int(sys.argv[2]) if len(sys.argv) > 2 else 92
W, H = 180, 153
RAMPS = json.loads(subprocess.check_output(['node', '-e', "const vm=require('vm'),fs=require('fs');const c={};vm.createContext(c);"
  "vm.runInContext(fs.readFileSync('js/palette.js','utf8').replace(/\\bconst RAMPS\\b/,'RAMPS'),c);console.log(JSON.stringify(c.RAMPS))"], cwd=ROOT))
use = ['obsidian', 'midnight', 'moon', 'oxblood', 'silver', 'skin', 'leather']  # no gold/bone: skin snapped yellow
pal = np.array([[int(h[i:i+2], 16) for i in (1, 3, 5)] for k in use for h in RAMPS[k]], float)
a = np.asarray(Image.open(os.path.join(ROOT, f'art/raw/{low}_head_gpt.png')).convert('RGB'), float)
sy, sx = a.shape[0] / H, a.shape[1] / W
base = np.array(Image.open(os.path.join(ROOT, f'img/bodies/{key}_base.png')).convert('RGBA'))
for y in range(CUT):
  for x in range(W):
    blk = a[int(y*sy+sy*.3):int(y*sy+sy*.7)+1, int(x*sx+sx*.3):int(x*sx+sx*.7)+1].reshape(-1, 3)
    c = np.median(blk, 0); r, g, b = c
    if r > 170 and b > 170 and g < 120: base[y, x] = 0; continue
    base[y, x, :3] = pal[np.argmin(((pal - c) ** 2).sum(1))]; base[y, x, 3] = 255
Image.fromarray(base).save(os.path.join(ROOT, f'img/bodies/{key}_base.png'))
fp = os.path.join(ROOT, f'img/faces/{key}.png')
if os.path.exists(fp):
  man = json.loads(open(os.path.join(ROOT, 'js/art_manifest.js')).read().split('=', 1)[1].strip().rstrip(';'))
  X, Y, FW, FH = man[key]['face']; f = np.array(Image.open(fp).convert('RGBA')); crop = base[Y:Y+FH, X:X+FW]
  for i in range(f.shape[1] // FW):
    p = f[:, i*FW:(i+1)*FW]; m = p[..., 3] > 0; p[m] = crop[m]; p[m & (crop[..., 3] == 0)] = 0
  Image.fromarray(f).save(fp)
print(key, 'head swapped above row', CUT)
