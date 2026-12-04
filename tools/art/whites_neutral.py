"""Whites back to white (Jamil 3 Dec: "a lot of white has become yellow"; not the HD-2D light, which barely changes them):
GPT paints its whites cream and the import's own palette keeps them. Every light, low-saturation colour (luminance > LMIN,
red minus blue < RB) of a whole-frame foe is set to a neutral, faintly cool grey of the same luminance; skin highlights and gilt
(more saturated) stay. Rose-tinted steel (blue about equal to green, red above both) goes grey too. Run last after an import (after clean_strays). Usage: python3 tools/art/whites_neutral.py Dask [...]"""
import sys, numpy as np
from PIL import Image
LMIN, RB = 185, 72
for key in sys.argv[1:]:
  n = 0
  for fn in ('img/bodies/%s_frames.png', 'img/bodies/%s_base.png', 'img/bodies/%s.png'):
    p = fn % key; a = np.array(Image.open(p).convert('RGBA')); c = a[..., :3].astype(float)
    L = c @ [.3, .59, .11]; m = (a[..., 3] > 0) & ((L > LMIN) & (c[..., 0] - c[..., 2] < RB) | (L > 95) & (c[..., 2] >= c[..., 1] - 12) & (c[..., 0] - c[..., 1] > 20))  # cream whites, and rose steel/mail (skin is orange: blue well below green)
    a[m, :3] = np.clip(np.stack([L[m] - 3, L[m], L[m] + 6], -1), 0, 255).astype(np.uint8); n += int(m.sum())
    Image.fromarray(a).save(p, optimize=True)
  print(key, n, 'px')
