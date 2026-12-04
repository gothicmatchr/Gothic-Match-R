"""Zabulon's wings (Jamil 4 Dec: "errant pixels in all frames"): small transparent holes inside the wings let the cathedral
show through as specks. Fill holes (enclosed, or closed by a small closing) with the commonest wing colour around each.
Run after zabulon_wings.py."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from collections import Counter
P = 'img/bodies/Zabulon_wings.png'
a = np.asarray(Image.open(P).convert('RGBA')).copy()
m = a[..., 3] > 0
full = nd.binary_fill_holes(nd.binary_closing(m, np.ones((3, 3)), iterations=2) | m)
hole = full & ~m
lab, n = nd.label(hole)
sizes = nd.sum(hole, lab, range(1, n + 1))
hole = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s <= 30])  # only small holes, never the gap between the wings
todo = set(zip(*np.where(hole))); filled = 0
while todo:
    done = []
    for y, x in todo:
        nb = [tuple(a[yy, xx, :3]) for yy in range(y - 1, y + 2) for xx in range(x - 1, x + 2)
              if 0 <= yy < a.shape[0] and 0 <= xx < a.shape[1] and a[yy, xx, 3] > 0]
        if nb: done.append(((y, x), Counter(nb).most_common(1)[0][0]))
    if not done: break
    for (y, x), c in done: a[y, x, :3] = c; a[y, x, 3] = 255; todo.discard((y, x)); filled += 1
Image.fromarray(a).save(P, optimize=True); print('filled', filled)
