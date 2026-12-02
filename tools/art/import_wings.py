#!/usr/bin/env python3
"""August3's wings + halo (GPT, Jamil 2 Dec 2026): art/raw/august3_wings_gpt.png (framing = art/raw/august3_wings_ref.png,
216x189 art px at any scale) -> img/bodies/August3_wings.png, drawn behind him in comp space (Comp.draw, pixel.js).
Magenta and the grey stand-in silhouette go transparent; where the silhouette's sword arm cut through the right wing, the
hole is filled from the mirrored left wing (the arm moves, so the hole would show). Colours snap to the palette ramps.
Usage: python3 tools/art/import_wings.py"""
import json, subprocess, os
import numpy as np
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
W, H = 216, 189
RAMPS = json.loads(subprocess.check_output(['node', '-e', "const vm=require('vm'),fs=require('fs');const c={};vm.createContext(c);"
  "vm.runInContext(fs.readFileSync('js/palette.js','utf8').replace(/\\bconst RAMPS\\b/,'RAMPS'),c);console.log(JSON.stringify(c.RAMPS))"], cwd=ROOT))
pal = np.array([[int(h[i:i+2], 16) for i in (1, 3, 5)] for k in ('bone', 'moon', 'silver', 'gold', 'obsidian') for h in RAMPS[k]], float)
src = Image.open(os.path.join(ROOT, 'art/raw/august3_wings_gpt.png')).convert('RGB')
# each art pixel = the median of its block (GPT's blocks are ~6 px and slightly off-grid)
a = np.asarray(src, float); sy, sx = a.shape[0] / H, a.shape[1] / W
out = np.zeros((H, W, 4), np.uint8)
for y in range(H):
  for x in range(W):
    blk = a[int(y*sy+sy*.25):max(int(y*sy+sy*.75), int(y*sy+sy*.25)+1), int(x*sx+sx*.25):max(int(x*sx+sx*.75), int(x*sx+sx*.25)+1)].reshape(-1, 3)
    c = np.median(blk, 0); r, g, b = c
    if r > 180 and b > 180 and g < 110: continue                       # magenta
    if abs(r-128) < 14 and abs(g-128) < 14 and abs(b-128) < 14: continue   # the grey stand-in
    out[y, x, :3] = pal[np.argmin(((pal - c) ** 2).sum(1))]; out[y, x, 3] = 255
# the silhouette's sword arm cut the right wing: fill it from the mirrored left wing (only where the ref is the sword, not the body)
ref = np.asarray(Image.open(os.path.join(ROOT, 'art/raw/august3_wings_ref.png')).convert('RGB').resize((W, H), Image.NEAREST))
grey = (abs(ref[..., 0].astype(int) - 128) < 10) & (ref[..., 1] < 140)
n = 0
for y in range(H):
  for x in range(W // 2 + 30, W):
    if grey[y, x] and out[y, x, 3] == 0 and out[y, W - 1 - x, 3]:
      # only the arm: a grey run that has wing pixels below it in the same column
      if out[min(H - 1, y + 1):, x, 3].any() and not grey[y, W - 1 - x]:
        out[y, x] = out[y, W - 1 - x]; n += 1
# the halo (gold pixels mid-canvas) sits lower than GPT put it, just over his head: higher, it hid under the stage HUD text
HALO_DY = 7
gold = np.array([[int(h[i:i+2], 16) for i in (1, 3, 5)] for h in RAMPS['gold']])
isg = np.zeros((H, W), bool)
for c in gold: isg |= (out[..., :3] == c).all(-1) & (out[..., 3] > 0)
box = np.zeros((H, W), bool); box[40:72, W // 2 - 28:W // 2 + 28] = True; isg &= box  # the ring only, not gold-tinted feathers
hal = out.copy(); out[isg] = 0
ys, xs = np.nonzero(isg)
for y, x in zip(ys, xs):
  if y + HALO_DY < H: out[y + HALO_DY, x] = hal[y, x]
from scipy import ndimage   # tiny islands (specks round the halo, Jamil 2 Dec) go
lab, nl = ndimage.label(out[..., 3] > 0, structure=np.ones((3, 3))); sz = ndimage.sum(np.ones_like(lab), lab, range(1, nl + 1))
for i, z in enumerate(sz):
  if z < 25: out[lab == i + 1] = 0
Image.fromarray(out, 'RGBA').save(os.path.join(ROOT, 'img/bodies/August3_wings.png'))
print('wings saved,', int((out[..., 3] > 0).sum()), 'px; sword gap filled', n)
