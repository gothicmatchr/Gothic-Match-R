"""Eye whites back to white (Jamil 5 Dec: "a lot of whites got made cream or orange"). GPT paints eye whites in skin-ish creams;
the import's own palette keeps them. In every frame cell of a whole-frame foe, within the face band (EYE rows below the head top),
an eye white = a light pixel (brighter than the face's skin) sitting beside the eye's dark (pupil, lid line) on the same row,
with dark above or below it (the lid). Each is set to a neutral, faintly cool white-grey (its luminance kept, lifted a little).
Usage: python3 tools/art/eye_whites.py [--preview out.png] Key [Key...]   (run last after an import; re-runnable)"""
import sys, numpy as np
from PIL import Image
CW, CH = 180, 159
# rows of the eye band, measured from the head's top row in each cell (hats/hoods/halos push the head top up)
EYE = {'Jack': (18, 34), 'Harrow': (16, 34), 'Kell': (18, 36), 'Varro': (20, 38), 'Morwen': (20, 36), 'August': (14, 32),
       'Oren': (21, 31), 'Dask': (23, 31), 'Miguel': (14, 32), 'Gang': (22, 40), 'Lorcan': (24, 33), 'Isolde': (24, 44),
       'Aisling': (16, 34), 'August3': (14, 32), 'Zabulon': (16, 34)}
XW = {'Oren': 15, 'Dask': 13, 'Lorcan': 13}  # half-width of the eye search for faces framed by helmets/brims (default 24)
LIFT = 14  # whites a little brighter than GPT's cream
def L(c): return c[..., :3].astype(float) @ [.3, .59, .11]
def cell_mask(c):
  op = c[..., 3] > 0; Lc = L(c); m = np.zeros(op.shape, bool)
  ys = np.where(op.any(1))[0]
  if not len(ys): return m, None
  return m, ys[0]
def eye_mask(c, key):
  op = c[..., 3] > 0; Lc = L(c); m = np.zeros(op.shape, bool)
  ys = np.where(op.any(1))[0]
  if not len(ys): return m
  top = ys[0]; xs = np.where(op[top:top + 30].any(0))[0]; cx = int((xs[0] + xs[-1]) / 2)
  y0, y1 = top + EYE[key][0], top + EYE[key][1]; w = XW.get(key, 24); x0, x1 = max(0, cx - w), min(c.shape[1], cx + w)
  band = c[y0:y1, x0:x1]; bL = Lc[y0:y1, x0:x1]; bo = op[y0:y1, x0:x1]
  if not bo.any(): return m
  skin = np.median(bL[bo]); sat = band[..., :3].max(-1).astype(float) - band[..., :3].min(-1)
  dark = (bL < skin * .55) & bo
  light = bo & (bL > skin + 18) & (sat < 120)
  H, W = bL.shape
  for y in range(H):
    for x in range(W):
      if not light[y, x]: continue
      side = dark[y, max(0, x - 3):x].any() or dark[y, x + 1:x + 4].any()  # pupil or lid corner on the same row
      lid = dark[max(0, y - 2):y, max(0, x - 1):x + 2].any() or dark[y + 1:y + 3, max(0, x - 1):x + 2].any()
      if side and lid: m[y0 + y, x0 + x] = True
  return m
def run(key, preview=None):
  p = 'img/bodies/%s_frames.png' % key; a = np.array(Image.open(p).convert('RGBA')); n = 0; prev = a.copy()
  for r in range(a.shape[0] // CH):
    for k in range(a.shape[1] // CW):
      c = a[r * CH:(r + 1) * CH, k * CW:(k + 1) * CW]; m = eye_mask(c, key)
      if not m.any(): continue
      v = np.clip(L(c[m]) + LIFT, 0, 250); c[m, :3] = np.stack([v - 2, v, v + 4], -1).astype(np.uint8); n += int(m.sum())
      pv = prev[r * CH:(r + 1) * CH, k * CW:(k + 1) * CW]; pv[m] = (255, 0, 255, 255)
  if preview is not None: preview.append((key, prev, a))
  else: Image.fromarray(a).save(p, optimize=True)
  return n
if __name__ == '__main__':
  args = sys.argv[1:]; out = None
  if args and args[0] == '--preview': out = args[1]; args = args[2:]
  pv = [] if out else None
  for key in args: print(key, run(key, pv), 'px')
  if out:  # idle face before (magenta = whitened) / after, every foe in a row
    tiles = []
    for key, prev, a in pv:
      for img in (prev, a):
        c = img[0:CH, 0:CW]; op = c[..., 3] > 0; top = np.where(op.any(1))[0][0]; xs = np.where(op[top:top + 30].any(0))[0]; cx = int((xs[0] + xs[-1]) / 2)
        t = Image.fromarray(c).crop((cx - 26, top + 6, cx + 26, top + 46)).resize((208, 160), Image.NEAREST)
        bg = Image.new('RGBA', t.size, (40, 40, 48, 255)); bg.alpha_composite(t); tiles.append(bg)
    W = 6; S = Image.new('RGB', (208 * W, 160 * ((len(tiles) + W - 1) // W)), (20, 20, 24))
    for i, t in enumerate(tiles): S.paste(t, ((i % W) * 208, (i // W) * 160))
    S.save(out)
