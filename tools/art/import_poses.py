#!/usr/bin/env python3
"""Pose frames (Jamil 2 Dec 2026: painted arm key frames replace the rotating rig). GPT paints the arms in four poses over
art/refs/<key>_pose_ref(.png,_bare.png): 2x2 panels, body flat green, background magenta. Each panel is snapped to the
art grid (180x159 = the stage view, comp x 18..198, y 30..189) on the foe's own ramps; green and magenta are cut out.
-> img/bodies/<Key>_poses.png: 4 frames x 2 rows (with pauldrons, without), 720x318. Set "poses":1 in js/art_manifest.js.
Usage: python3 tools/art/import_poses.py ramps.json Isolde   (reads art/raw/<key>_poses_gpt.png, <key>_poses_bare_gpt.png)"""
import json, sys, re
import numpy as np
from PIL import Image
from scipy import ndimage
R = json.load(open(sys.argv[1])); KEY = sys.argv[2]; low = KEY.lower(); W, H = 180, 159
src = open('js/enemies.js').read(); m = re.search(r"key:'%s'[^\n]*?ramps:\[([^\]]*)\]" % KEY, src)
fams = [f.strip(" '") for f in m.group(1).split(',')] if m else list(R)
P = np.array([[int(h[i:i+2], 16) for i in (1, 3, 5)] for f in fams for h in R[f]], float)
def key(c): return (c[..., 0] > 170) & (c[..., 2] > 170) & (c[..., 1] < 120) | ((c[..., 1] > 170) & (c[..., 0] < 110) & (c[..., 2] < 110))
def panels(path):
  a = np.asarray(Image.open(path).convert('RGB'), float); h, w = a.shape[:2]
  # the 2x2 grid: split at the magenta gap nearest the middle of each axis
  bg = key(a); cols = bg.all(0); rows = bg.all(1)
  def cut(v, n):
    c = np.nonzero(v[int(n * .4):int(n * .6)])[0]
    return int(n * .4) + (c[len(c) // 2] if len(c) else int(n * .1))
  cx, cy = cut(cols, w), cut(rows, h)
  return [a[y0:y1, x0:x1] for (y0, y1) in ((0, cy), (cy, h)) for (x0, x1) in ((0, cx), (cx, w))]
def snap(p):
  h, w = p.shape[:2]; sx, sy = w / W, h / H; o = np.zeros((H, W, 4), np.uint8)
  for y in range(H):
    for x in range(W):
      blk = p[int((y + .3) * sy):int((y + .7) * sy) + 1, int((x + .3) * sx):int((x + .7) * sx) + 1].reshape(-1, 3)
      c = np.median(blk, 0)
      if key(c[None])[0]: continue
      o[y, x] = [*P[((P - c) ** 2).sum(1).argmin()].astype(int), 255]
  lab, n = ndimage.label(o[..., 3] > 0, np.ones((3, 3))); sz = ndimage.sum(o[..., 3] > 0, lab, range(1, n + 1))
  for i in range(n):
    if sz[i] < 6: o[lab == i + 1] = 0  # keyed-edge crumbs
  return o
out = np.zeros((2 * H, 4 * W, 4), np.uint8)
for r, f in enumerate([f'art/raw/{low}_poses_gpt.png', f'art/raw/{low}_poses_bare_gpt.png']):
  for i, p in enumerate(panels(f)): out[r * H:(r + 1) * H, i * W:(i + 1) * W] = snap(p)
Image.fromarray(out, 'RGBA').save(f'img/bodies/{KEY}_poses.png', optimize=True); print('saved img/bodies/%s_poses.png' % KEY)
