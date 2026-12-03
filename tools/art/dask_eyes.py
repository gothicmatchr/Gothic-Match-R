"""Dask's hurt frame (frame 3): GPT's wide eyes came out bright orange (the palette had no cream there). In an eye box per state
(panel px y0,y1,x0,x1) the bright orange/cream pixels (luminance > 140) become eye whites. Run after the whites tools.
Usage: python3 tools/art/dask_eyes.py"""
import numpy as np
from PIL import Image
W, H, F = 180, 159, 3
BOX = {0: (28, 37, 76, 101), 1: (28, 37, 76, 101), 2: (27, 37, 76, 101), 3: (27, 37, 76, 101), 4: (21, 34, 80, 105)}
p = 'img/bodies/Dask_frames.png'; a = np.array(Image.open(p).convert('RGBA')); n = 0
for s, (y0, y1, x0, x1) in BOX.items():
  c = a[F * H + y0:F * H + y1, s * W + x0:s * W + x1]; v = c[..., :3].astype(int); L = v @ [.3, .59, .11]
  m = (c[..., 3] > 0) & (L > 140) & (v[..., 0] > v[..., 2] + 60)
  c[m & (L > 175), :3] = (236, 236, 240); c[m & (L <= 175), :3] = (200, 202, 208); n += int(m.sum())
Image.fromarray(a).save(p, optimize=True); print(n, 'px')
