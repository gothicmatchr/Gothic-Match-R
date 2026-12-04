"""Kostya bare state (col 4): GPT painted the coat/waistcoat tears skin-coloured. Each tear = a small warm cluster that is
new in the bare state (not skin in the hat-off state, col 2): repaint as a dark hole with a frayed lighter thread on its top edge.
Run after any Varro import (after clean_strays.py). Jamil 4 Dec."""
import numpy as np
from PIL import Image
from scipy import ndimage
P = 'img/bodies/Varro_frames.png'; W, H = 180, 159
a = np.array(Image.open(P).convert('RGBA')).astype(int)
def warm(c):
  r, g, b = c[..., 0], c[..., 1], c[..., 2]
  return (c[..., 3] > 0) & (r >= 115) & ((r - b) >= .35 * r)
HOLE, DEEP = (32, 18, 16), (12, 8, 8)
def rim(c):  # a lighter thread of whatever cloth surrounds the tear
  r, g, b = c
  if g > r * .7: return (133, 101, 58)   # olive coat
  if r > g * 1.8: return (153, 60, 66) if False else (115, 37, 45)  # red waistcoat
  return (100, 78, 42)
n = 0
for f in range(6):
  y0 = f * H
  bare = a[y0:y0 + H, 4 * W:5 * W]; hat = a[y0:y0 + H, 2 * W:3 * W]
  t = warm(bare) & ~warm(hat)
  lab, k = ndimage.label(t)
  wb, kb = ndimage.label(warm(bare))
  sizes = ndimage.sum(np.ones_like(wb), wb, range(kb + 1)); sizes[0] = 0
  blobs = ndimage.binary_dilation(np.isin(wb, np.nonzero(sizes > 90)[0]), iterations=1)  # face/hands (+1 px)
  up = [i for i in range(1, kb + 1) if sizes[i] > 90 and ndimage.center_of_mass(wb == i)[0] < 75]
  fy, fx = ndimage.center_of_mass(wb == max(up, key=lambda i: sizes[i])) if up else (0, -99)
  fb = np.nonzero((wb == max(up, key=lambda i: sizes[i])).any(1))[0].max() if up else 0
  for i in range(1, k + 1):
    m = lab == i
    if m.sum() > 60 or (m & blobs).any(): continue
    ys, xs = np.nonzero(m)
    if abs(xs.mean() - fx) < 14 and ys.mean() < fb + 35: continue  # the shirt/neck opening under the face
    for y, x in zip(ys, xs):
      nb = [bare[yy, xx, :3] for yy, xx in ((y-1, x), (y+1, x), (y, x-1), (y, x+1))
            if 0 <= yy < H and 0 <= xx < W and not m[yy, xx] and bare[yy, xx, 3]]
      top = y == 0 or not m[y - 1, x]
      inner = not nb
      col = DEEP if inner else (rim(tuple(nb[0])) if top else HOLE)
      bare[y, x, :3] = col; n += 1
Image.fromarray(a.astype(np.uint8)).save(P)
print('tear px repainted', n)
