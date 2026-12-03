"""Whole frames stand on the stage floor (Jamil 3 Dec: the new foes floated a pixel or two). Each 180x159 cell of
img/bodies/<Key>_frames.png is moved down until its lowest wide row (>= 20 px) is the cell's last row (comp y 188, the stage's
bottom edge); <Key>_base.png (= frame 0, last state, rows 6..) and the piece sheet <Key>.png move with frame 0's cells.
Hurt (3) and defeated (4) rows also move down so the head never rises above idle's. import_whole.py runs it; run it by hand after import_frames.py. python3 tools/art/floor_whole.py <Key> [<Key> ...]"""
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
  # hurt (3) and defeated (4) never rise above idle (Jamil 3 Dec: August's flinch popped him up): the whole row moves down
  # until the head top, measured in a band round idle's head (not a raised arm or blade), is no higher than idle's
  def head(c, cx): b = c[:, max(cx - 15, 0):cx + 15, 3] > 0; ys = np.nonzero(b.any(1))[0]; return ys[0] if len(ys) else H
  c0 = a[:H, :W]; ys = np.nonzero((c0[..., 3] > 0).any(1))[0]; xs = np.nonzero(c0[ys[0]:ys[0] + 8, :, 3].any(0))[0]; cx = int(xs.mean())
  for f in (3, 4):
    if f >= a.shape[0] // H: continue
    e = head(a[:H, :W], cx) - head(a[f * H:(f + 1) * H, :W], cx)
    if e > 0:
      for s in range(a.shape[1] // W):
        c = a[f * H:(f + 1) * H, s * W:(s + 1) * W]; c[:] = down(c.copy(), e)
      print(KEY, 'frame', f, 'lowered', e)
  Image.fromarray(a, 'RGBA').save(P, optimize=True)
  ns = a.shape[1] // W
  Image.fromarray(np.ascontiguousarray(a[6:H, (ns - 1) * W:ns * W]), 'RGBA').save(f'img/bodies/{KEY}_base.png', optimize=True)
  Q = f'img/bodies/{KEY}.png'; p = np.asarray(Image.open(Q).convert('RGBA')).copy()
  for i in range(p.shape[1] // W):
    c = p[:, i * W:(i + 1) * W]; c[:] = down(c.copy(), G.get((0, i), 0))
  Image.fromarray(p, 'RGBA').save(Q, optimize=True)
  print(KEY, 'moved down', sorted(set(G.values())))
