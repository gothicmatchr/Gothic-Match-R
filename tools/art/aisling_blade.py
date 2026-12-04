"""Aisling (Jamil 4 Dec): GPT's dagger blade came out lilac; she is warm everywhere else, so every pixel bluer than green (rose-violet; the ribbon is too red to count)
(the blade only) becomes neutral steel grey of the same lightness. Run after import_whole.py + clean_strays.py."""
import numpy as np
from PIL import Image
n = 0
for P in ('img/bodies/Aisling_frames.png', 'img/bodies/Aisling_base.png', 'img/bodies/Aisling.png'):
  a = np.asarray(Image.open(P).convert('RGBA')).astype(int)
  m = (a[..., 3] > 0) & (a[..., 2] > a[..., 1] + 4) & (a[..., 0] < 1.6 * a[..., 2])
  L = (.3 * a[..., 0] + .59 * a[..., 1] + .11 * a[..., 2])[m]
  a[m, 0] = np.clip(L - 4, 0, 255); a[m, 1] = np.clip(L, 0, 255); a[m, 2] = np.clip(L + 8, 0, 255); n += m.sum()
  Image.fromarray(a.astype(np.uint8)).save(P, optimize=True)
print('Aisling blade px', n)
