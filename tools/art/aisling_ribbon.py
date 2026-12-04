"""Aisling (Jamil 4 Dec: "red hair"): GPT painted red ribbons in her hair; recolour those four reds to her hair's gold ramp,
step for step, in every frame. Run after any Aisling re-import (after aisling_blade.py)."""
import numpy as np
from PIL import Image
MAP = {(87, 18, 19): (74, 35, 16), (129, 19, 23): (115, 56, 20), (173, 31, 25): (160, 73, 21), (218, 60, 28): (193, 101, 28)}
for f in ['img/bodies/Aisling_frames.png', 'img/bodies/Aisling_base.png', 'img/bodies/Aisling.png']:
    a = np.asarray(Image.open(f).convert('RGBA')).copy(); n = 0
    for s, d in MAP.items():
        m = (a[..., :3] == s).all(-1) & (a[..., 3] > 0); a[m, :3] = d; n += m.sum()
    Image.fromarray(a).save(f, optimize=True); print(f, n)
