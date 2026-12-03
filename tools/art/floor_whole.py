"""Whole frames stand on the stage floor (Jamil 3 Dec: the new foes floated a pixel or two). Each 180x159 cell of
img/bodies/<Key>_frames.png is moved down until its lowest wide row (>= 20 px) is the cell's last row (comp y 188, the stage's
bottom edge); <Key>_base.png (= frame 0, last state, rows 6..) and the piece sheet <Key>.png move with frame 0's cells.
import_whole.py runs it; run it by hand after import_frames.py. python3 tools/art/floor_whole.py <Key> [<Key> ...]"""
import sys, numpy as np
from PIL import Image
W, H = 180, 159
def gap(c):
  ys = np.nonzero((c[..., 3] > 0).sum(1) >= 20)[0]; return H - 1 - ys[-1] if len(ys) else 0
def down(c, d):
  if d <= 0: return c
  o = np.zeros_like(c); o[d:] = c[:-d]; return o
for KEY in sys.argv[1:]:
  P = f'img/bodies/{KEY}_frames.png'; a = np.asarray(Image.open(P).convert('RGBA')).copy(); G = {}
  for f in range(a.shape[0] // H):
    for s in range(a.shape[1] // W):
      c = a[f * H:(f + 1) * H, s * W:(s + 1) * W]; G[f, s] = d = gap(c); c[:] = down(c.copy(), d)
  Image.fromarray(a, 'RGBA').save(P, optimize=True)
  ns = a.shape[1] // W
  Image.fromarray(np.ascontiguousarray(a[6:H, (ns - 1) * W:ns * W]), 'RGBA').save(f'img/bodies/{KEY}_base.png', optimize=True)
  Q = f'img/bodies/{KEY}.png'; p = np.asarray(Image.open(Q).convert('RGBA')).copy()
  for i in range(p.shape[1] // W):
    c = p[:, i * W:(i + 1) * W]; c[:] = down(c.copy(), G.get((0, i), 0))
  Image.fromarray(p, 'RGBA').save(Q, optimize=True)
  print(KEY, 'moved down', sorted(set(G.values())))
