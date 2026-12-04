"""Lorcan (Jamil 4 Dec): face + strap fixes after import_whole.py + clean_strays.py.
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
# straps (Jamil 4 Dec): GPT painted the leather strap over each pauldron's top a muddy red and the import snapped it to
# the crimson scales. BANDS = (frame, seed x,y, box x0,y0,x1,y1) in frame-cell coords, pauldrons-on state (col 0) only;
# idle, wind-up and hurt (strike/thrust/defeated hide it). The red band is flood-filled from the seed inside its box (the dark
# seam stops it) and each pixel takes the strap's own leather colour at the same brightness rank.
BANDS = [(0, (55, 66), (44, 62, 60, 72)), (0, (111, 68), (106, 63, 116, 72)), (1, (62, 67), (52, 63, 70, 72)),
         (1, (118, 69), (110, 63, 122, 74)), (3, (63, 63), (54, 59, 70, 68)), (3, (119, 64), (112, 59, 126, 68))]
def lum(p): return .3 * int(p[0]) + .59 * int(p[1]) + .11 * int(p[2])
def leather(p): r, g, b = (int(v) for v in p[:3]); return p[3] and r > g > b and .55 < g / max(r, 1) < .8 and 50 < r < 170
m = 0
for f, (sx, sy), (x0, y0, x1, y1) in BANDS:
  c = a[f * H:(f + 1) * H, 0:W]; st = [(sy, sx)]; seen = set()
  while st:
    y, x = st.pop()
    if (y, x) in seen or not (x0 <= x <= x1 and y0 <= y <= y1) or not red(c[y, x]): continue
    seen.add((y, x)); st += [(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)]
  lea = sorted({tuple(c[y, x]) for y in range(y0 - 3, y1 + 4) for x in range(x0 - 3, x1 + 4) if leather(c[y, x])}, key=lum)
  rl = sorted({lum(c[y, x]) for y, x in seen})
  for y, x in seen: k = rl.index(lum(c[y, x])) / max(1, len(rl) - 1); c[y, x] = lea[round(k * (len(lea) - 1))]; m += 1
# hurt frame 3, helm on (states 0, 1): teeth at row 48, x 88-93 with a dark gap at 90-91
for s in (0, 1):
  c = a[3 * H:4 * H, s * W:(s + 1) * W]
  if c[48, 88, :3].sum() > c[48, 90, :3].sum() + 150: c[48, 90:92] = c[48, 88]
Image.fromarray(a).save(P, optimize=True); print('Lorcan face: red specks', n, 'strap px', m)
