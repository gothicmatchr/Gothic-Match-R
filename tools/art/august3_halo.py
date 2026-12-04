"""August3 (Jamil 4 Dec): the halo follows his head. Cuts the gold halo out of img/bodies/August3_wings.png into
img/bodies/August3_halo.png (once: skipped if the halo file exists) and prints, per whole frame, where its centre goes
(comp px: frames sit at 18,30; centre = middle of his hair top, -HALO_UP px below it) for the manifest.
Run after import_whole.py August3."""
import os, json, numpy as np
from PIL import Image
from scipy import ndimage
WP, HP, FP = 'img/bodies/August3_wings.png', 'img/bodies/August3_halo.png', 'img/bodies/August3_frames.png'
HALO_UP = 5  # centre above the hair top: the ring floats over his head (Jamil 4 Dec: -7 read as a crown)
if not os.path.exists(HP):
  w = np.asarray(Image.open(WP).convert('RGBA')).copy(); lab, n = ndimage.label(w[..., 3] > 0, np.ones((3, 3)))
  keep = np.zeros(w.shape[:2], bool)
  for i, sl in enumerate(ndimage.find_objects(lab), 1):
    if sl[1].start >= 80 and sl[1].stop <= 140 and sl[0].start >= 50 and sl[0].stop <= 82: keep |= lab == i  # the ring, between the wings
  ys, xs = np.nonzero(keep); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
  h = np.zeros_like(w); h[keep] = w[keep]; Image.fromarray(h[y0:y1, x0:x1]).save(HP, optimize=True)
  w[keep] = 0; Image.fromarray(w).save(WP, optimize=True); print('halo', x1 - x0, 'x', y1 - y0)
f = np.asarray(Image.open(FP).convert('RGBA')).astype(int); out = []
for k in range(f.shape[0] // 159):
  c = f[k * 159:(k + 1) * 159, 0:180]; r, g, b, a = (c[..., i] for i in range(4))
  hair = (a > 0) & (r > 110) & (r > g + 25) & (g > b + 15) & (b < 110)  # warm brown-gold hair, not the pale bone sword
  hair = ndimage.binary_opening(hair, np.ones((2, 2)))
  ys, xs = np.nonzero(hair); top = ys.min(); band = xs[ys < top + 6]
  out.append([int(round(band.mean())) + 18, int(top) - HALO_UP + 30])
print(json.dumps(out))
print(json.dumps([[o[0] - out[0][0], o[1] - out[0][1]] for o in out]))  # wings: each frame's head shift from idle (manifest wings)
