"""Grey Men (Jamil 4 Dec): GPT cut the man in the back at the panel's left edge (a straight vertical line down his cloak).
Grow his cloak out past the cut: a shoulder that slopes out from where the cut starts, filled with his own cloak strip slid out past the cut, dark outline on the new edge. Runs on every cell of img/bodies/Gang_frames.png and on Gang_base.png.
Run after import_whole.py ramps.json Gang --ps and clean_strays.py Gang."""
import numpy as np
from PIL import Image
W, H, E, R = 180, 159, 13, 22  # how far the cloak grows out, over how many rows the shoulder slopes
def slits(c):  # 1-2 px see-through slits inside the figure (frame 4's crouched man): closed from the left
  c = c.copy(); al = c[..., 3] > 0
  for y in range(c.shape[0]):
    for x in range(1, W - 2):
      if not al[y, x] and al[y, x - 1] and (al[y, x + 1] or al[y, x + 2]): c[y, x] = c[y, x - 1]; al[y, x] = True
  return c
def fill(c):
  c = slits(c); al = c[..., 3] > 0; h = c.shape[0]
  lx = np.array([np.argmax(al[y]) if al[y].any() else -1 for y in range(h)])
  low = lx[h // 2:]; low = low[low >= 0]
  if not len(low): return c
  xc = int(np.bincount(low).argmax())
  if (np.abs(lx[h // 2:] - xc) <= 1).mean() < .6: return c  # no straight cut in this cell
  ys = h - 1
  while ys > 0 and abs(lx[ys - 1] - xc) <= 1: ys -= 1
  edge = c[ys:, xc + 2, :3].astype(int).sum(1); lim = np.percentile(edge, 90) + 20  # the cloak's brightest tone
  o = c.copy(); dark = c[al][np.argmin(c[al][:, :3].astype(int).sum(1))]
  for y in range(ys, h):
    t = min(1, (y - ys) / R); xo = max(0, xc - round(E * (1 - (1 - t) ** 2)))
    for x in range(xo, xc):  # the cloak strip just inside the cut, slid out (not mirrored: mirrored folds read as chevrons);
      sx = min(x + (xc - xo) + 2, W - 1); sy = min(h - 1, y + (xc - x) // 2)  # down a little, so the folds' slant carries on
      px = c[sy, sx]
      if not px[3] or int(px[:3].astype(int).sum()) > lim or int(px[0]) - int(px[2]) > 40: px = c[y, xc + 2]  # mace/hand pixels: cloak instead
      o[y, x] = px
    if xo < xc and xo > 0: o[y, xo] = dark
  # outline over the new shoulder's top: the first new pixel in each column
  for x in range(max(0, xc - E), xc):
    col = np.nonzero(o[:, x, 3])[0]
    if len(col) and not al[col[0], x]: o[col[0], x] = dark
  return slits(o)
a = np.asarray(Image.open('img/bodies/Gang_frames.png').convert('RGBA')).copy()
for f in range(a.shape[0] // H):
  for s in range(a.shape[1] // W): a[f * H:(f + 1) * H, s * W:(s + 1) * W] = fill(a[f * H:(f + 1) * H, s * W:(s + 1) * W])
Image.fromarray(a).save('img/bodies/Gang_frames.png', optimize=True)
b = np.asarray(Image.open('img/bodies/Gang_base.png').convert('RGBA')).copy()
Image.fromarray(fill(b)).save('img/bodies/Gang_base.png', optimize=True)
print('Gang back man filled')
