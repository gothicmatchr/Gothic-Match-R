"""Lorcan (Jamil 4 Dec): face fixes after import_whole.py + clean_strays.py.
- red specks on his skin (GPT's helm-off/defeated sheets put crimson dots on the face: reads as blood) -> the commonest skin
  colour around them; only red pixels mostly surrounded by skin, so the crimson scales stay;
- the hurt frame's gap tooth (helm states): the upper teeth run as one even row."""
import numpy as np
from PIL import Image
W, H = 180, 159; P = 'img/bodies/Lorcan_frames.png'
a = np.asarray(Image.open(P).convert('RGBA')).copy()
def skin(c): r, g, b = (int(v) for v in c[:3]); return c[3] and r > g > b and .48 < g / max(r, 1) < .85 and r > 70
def red(c): r, g, b = (int(v) for v in c[:3]); return c[3] and r > 80 and g < .45 * r and b < .5 * r
n = 0
for f in range(6):
  for s in range(5):
    c = a[f * H:(f + 1) * H, s * W:(s + 1) * W]
    for _ in range(2):
      for y in range(1, 100):  # head rows (the strike leans the head down to ~row 85)
        for x in range(1, W - 1):
          if not red(c[y, x]): continue
          nb = [tuple(c[y + j, x + i]) for j in (-1, 0, 1) for i in (-1, 0, 1) if (i or j) and skin(c[y + j, x + i])]
          rn = sum(red(c[y + j, x + i]) for j in (-1, 0, 1) for i in (-1, 0, 1) if i or j)
          if len(nb) >= 4 or (len(nb) >= 2 and rn <= 1): c[y, x] = max(set(nb), key=nb.count); n += 1  # a lone red dot by the nasal too
# hurt frame 3, helm on (states 0, 1): teeth at row 48, x 88-93 with a dark gap at 90-91
for s in (0, 1):
  c = a[3 * H:4 * H, s * W:(s + 1) * W]
  if c[48, 88, :3].sum() > c[48, 90, :3].sum() + 150: c[48, 90:92] = c[48, 88]
Image.fromarray(a).save(P, optimize=True); print('Lorcan face: red specks', n)
