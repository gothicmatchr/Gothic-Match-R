#!/usr/bin/env python3
"""Pose frames (Jamil 2 Dec 2026: painted arm key frames replace the rotating rig). GPT paints the arms in four poses over
art/refs/<key>_pose_ref(.png,_bare.png): 2x2 panels, body flat green, background magenta. Each panel is snapped to the
art grid (180x159 = the stage view, comp x 18..198, y 30..189) on the foe's own ramps; green and magenta are cut out.
-> img/bodies/<Key>_poses.png: 4 frames x 2 rows (with pauldrons, without), 720x318. Set "poses":1 in js/art_manifest.js.
Usage: python3 tools/art/import_poses.py ramps.json Isolde [2]   (reads art/raw/<key>_poses(2)_gpt.png, <key>_poses(2)_bare_gpt.png;
2 = the second sheet, frames 4-7)"""
import json, sys, re, os
import numpy as np
from PIL import Image
from scipy import ndimage
R = json.load(open(sys.argv[1])); KEY = sys.argv[2]; low = KEY.lower(); W, H = 180, 159
SET2 = len(sys.argv) > 3 and sys.argv[3] == '2'; NM = 'poses2' if SET2 else 'poses'  # second sheet = frames 4-7, appended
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
green = lambda c: (c[..., 1] > 170) & (c[..., 0] < 110) & (c[..., 2] < 110)
def marks2(g):
  # second sheet (GPT drew its own silhouette, no feather): head top = first row at least 30% of the widest row, shoulders = first
  # row at least 75%; the head middle 40% of the way between them
  w = g.sum(1); mx = w.max(); t = int(np.nonzero(w >= mx * .3)[0][0]); b = int(np.nonzero(w >= mx * .75)[0][0])
  r = int(t + (b - t) * .4); xs = np.nonzero(g[r])[0]; return t, b, (xs[0] + xs[-1] + 1) / 2, r
def marks(g):
  if SET2: return marks2(g)
  # alignment marks on the green silhouette (the head is never covered by an arm): top of the feather, bottom of the body,
  # and the middle of the head 40% of the way down
  ys = np.nonzero(g.any(1))[0]; t, b = ys[0], ys[-1] + 1; r = int(t + (b - t) * .4); xs = np.nonzero(g[r])[0]
  return t, b, (xs[0] + xs[-1] + 1) / 2, r
if SET2:  # the new frames use only colours the first four frames use, so the arms stay the same material
  F0 = np.array(Image.open(f'img/bodies/{KEY}_poses.png').convert('RGBA'))[:, :4 * W].reshape(-1, 4); F0 = F0[F0[:, 3] > 0][:, :3]
  u, n = np.unique(F0, axis=0, return_counts=True); P = u[n >= 4].astype(float)
REF = np.asarray(Image.open(f'art/refs/{low}_pose{"2" if SET2 else ""}_ref.png').convert('RGB'), float)
RM = []
for i in range(4):
  pn = REF[(i // 2) * (H * 4 + 16):(i // 2) * (H * 4 + 16) + H * 4:4, (i % 2) * (W * 4 + 16):(i % 2) * (W * 4 + 16) + W * 4:4]; RM.append(marks(green(pn)))
# frames whose arm is pulled up toward the shoulder (Jamil 2 Dec: the stab's fist sat below his stage): rows under y0 are
# sampled from GPT's painting stretched by 1/f, so the forearm foreshortens more and the fist rises (clean, no pixel squash)
MIRROR = {}  # frames whose GPT panel is flipped left-right
LIFT = {'Isolde': {(0, 3): (84, .72, 76), (1, 3): (90, .64, 76), (0, 5): (96, .66, 76), (1, 5): (96, .66, 76), (0, 6): (96, .72, 76), (1, 6): (96, .72, 76)}}  # (row, frame): (y0, f, x from which the weapon arm starts)
def snap(p, i, row, A=None):
  rt, rb, rc, rr = RM[i]; lf = LIFT.get(KEY, {}).get((row, i + 4 * SET2)); gt, gb, gc, gr = marks(green(p)); k = (gb - gt) / (rb - rt)  # GPT px per art px
  o = np.zeros((H, W, 4), np.uint8)
  for y in range(H):
    for x in range(W):
      ya = y + .5 if not lf or y < lf[0] or x < lf[2] else lf[0] + (y + .5 - lf[0]) / lf[1]
      cx, cy = gc + (x + .5 - rc) * k, gt + (ya - rt) * k
      if A:
        cx, cy = A[1] + (x + .5) * A[0], A[2] + (ya) * A[0]
        if (i + 4) in MIRROR.get(KEY, ()): cx = 2 * A[3] - cx  # GPT crossed with the wrong arm: the panel turned about the head
      if cx < 0 or cy < 0 or cx >= p.shape[1] or cy >= p.shape[0]: continue  # outside GPT's panel (negative slices wrapped round)
      blk = p[max(0, int(cy - k * .2)):int(cy + k * .2) + 1, max(0, int(cx - k * .2)):int(cx + k * .2) + 1].reshape(-1, 3)
      if not len(blk): continue
      c = np.median(blk, 0)
      if key(c[None])[0]: continue
      o[y, x] = [*P[((P - c) ** 2).sum(1).argmin()].astype(int), 255]
  lab, n = ndimage.label(o[..., 3] > 0, np.ones((3, 3))); sz = ndimage.sum(o[..., 3] > 0, lab, range(1, n + 1))
  for i in range(n):
    if sz[i] < 12: o[lab == i + 1] = 0  # keyed-edge crumbs
  return o
def offarm(m):
  # the off arm (image left, it hangs in every frame): its top row, its leftmost x, its width over the top 15% and overall
  lab, n = ndimage.label(m); sz = ndimage.sum(m, lab, range(1, n + 1)); best = None
  for j in np.argsort(-sz)[:3]:
    ys, xs = np.nonzero(lab == j + 1)
    if best is None or xs.mean() < best[1].mean(): best = (ys, xs)
  ys, xs = best; t = ys.min(); top = xs[ys < t + (ys.max() - t) * .15]
  return t, xs.min(), top.max() - top.min(), top.max() - xs.min()
def anchor(row, ps):
  # second sheet: GPT drew its own body, so the frames are placed by the off arm instead (same arm, same place as in frames 0-3):
  # scale from its width, position from its top-left; the mirrored panel turns about GPT's head middle
  F = np.array(Image.open(f'img/bodies/{KEY}_poses.png').convert('RGBA'))[row * H:(row + 1) * H, :80, 3] > 0
  at, ax, aw, af = offarm(F)
  g = [offarm(~key(ps[i]) & (np.arange(ps[i].shape[1]) < ps[i].shape[1] // 2)[None]) for i in (1, 2, 3)]
  gt, gx, gw, gf = np.median(np.array(g, float), 0); k = (gw / aw + gf / af) / 2
  hc = marks2(green(ps[1]))[2]
  return k, gx - ax * k, gt - at * k, hc
out = np.zeros((2 * H, 4 * W, 4), np.uint8)
# weapon arms moved whole after the snap (row, frame): (dx, dy, x from): the thrust fist sat on her chin; the static shoulder
# piece drawn under the frames covers the shoulder join
SHIFT = {'Isolde': {(0, 7): (0, 12, 76), (1, 7): (0, 12, 76)}}
def post(o, row, fi):
  lab, n = ndimage.label(o[..., 3] > 0, np.ones((3, 3)))
  for j in range(1, n + 1):
    if np.nonzero(lab == j)[0].max() < 46: o[lab == j] = 0  # GPT's own feather crumbs above the head
  sh = SHIFT.get(KEY, {}).get((row, fi))
  if sh:
    dx, dy, x0 = sh; part = o[:, x0:].copy(); o[:, x0:] = 0
    o[max(0, dy):H + min(0, dy), x0 + max(0, dx):W + min(0, dx)] = part[max(0, -dy):H - max(0, dy), max(0, -dx):W - x0 - max(0, dx)]
  return o
for r, f in enumerate([f'art/raw/{low}_{NM}_gpt.png', f'art/raw/{low}_{NM}_bare_gpt.png']):
  ps = panels(f); A = anchor(r, ps) if SET2 else None
  for i, p in enumerate(ps): out[r * H:(r + 1) * H, i * W:(i + 1) * W] = post(snap(p, i, r, A), r, i + 4 * SET2)
if SET2:  # keep frames 0-3 of the sheet, put 4-7 after them (re-run pose_swords.py after either sheet)
  old = np.array(Image.open(f'img/bodies/{KEY}_poses.png').convert('RGBA'))[:, :4 * W]; out = np.concatenate([old, out], 1)
elif os.path.exists(f'img/bodies/{KEY}_poses.png'):
  old = np.array(Image.open(f'img/bodies/{KEY}_poses.png').convert('RGBA'))
  if old.shape[1] > 4 * W: out = np.concatenate([out, old[:, 4 * W:]], 1)
Image.fromarray(out, 'RGBA').save(f'img/bodies/{KEY}_poses.png', optimize=True); print('saved img/bodies/%s_poses.png' % KEY)
