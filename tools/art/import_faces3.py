#!/usr/bin/env python3
"""August3's expressions (GPT, Jamil 2 Dec 2026): art/raw/august3_faces_gpt.png = three heads (calm, hurt, angry) laid out like
art/raw/august3_faces_ref.png, each cut from base-canvas rect (50,30,80,66). Each GPT head is found by its bounding box and
mapped onto the reference head's box. Calm = his sprite as it is; hurt/angry = his sprite plus only the pixels GPT changed
against its own calm head, inside the face (eyes, brows, mouth), so hair and outline never shift. -> img/faces/August3.png
Usage: python3 tools/art/import_faces3.py [Key]   (August3 default; Dask 2 Dec: rect 50,7,80,72, see FIG)"""
import json, subprocess, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
KEY = sys.argv[1] if len(sys.argv) > 1 else 'August3'
# base-canvas rect of the face layer, and the face mask (rows, cols inside it): eyes, brows, cheeks, mouth; not the hair
FIG = {'August3': ((50, 30, 80, 66), (22, 60, 22, 58)), 'Dask': ((50, 7, 80, 72), (34, 68, 22, 58)), 'Morwen': ((50, 12, 80, 72), (26, 64, 16, 64)), 'Varro': ((50, 7, 80, 72), (22, 62, 18, 62)), 'Jack': ((50, 7, 80, 72), (22, 64, 18, 62)), 'Lorcan': ((50, 7, 80, 72), (22, 64, 18, 62)), 'Oren': ((50, 7, 80, 72), (20, 70, 16, 64)), 'Isolde': ((50, 12, 80, 72), (42, 71, 26, 58))}
TINT = {'Lorcan', 'Oren', 'Isolde'}
QMATCH = {'Isolde'}
HEADBOX = {}  # fraction of the panel's height that is head (above the shoulders)
LANDMARK = {'Oren': (8.6, 10, -43), 'Isolde': (8.55, -6, -20)}  # GPT px per art px, GPT x/y of the face rect's (0,0) in panel 1 (panels = width/3 apart)
FULL = {'Dask', 'Morwen', 'Varro', 'Jack', 'Lorcan', 'Oren'}  # the head is GPT's own painting: take the whole face area of each expression, not just the changed pixels
INNER = {'Isolde': (40, 55, 12, 13, 66)}  # cx, cy, rx, ry, last row of an oval over brows, eyes, mouth (Jamil 2 Dec: her jaw deformed, hair edge cut)
(X, Y, W, H), FM = FIG[KEY]; low = KEY.lower()
RAMPS = json.loads(subprocess.check_output(['node', '-e', "const vm=require('vm'),fs=require('fs');const c={};vm.createContext(c);"
  "vm.runInContext(fs.readFileSync('js/palette.js','utf8').replace(/\\bconst RAMPS\\b/,'RAMPS'),c);console.log(JSON.stringify(c.RAMPS))"], cwd=ROOT))
use = ['obsidian', 'midnight', 'moon', 'oxblood', 'silver', 'skin', 'bone', 'leather', 'verdigris', 'gold']
pal = np.array([[int(h[i:i+2], 16) for i in (1, 3, 5)] for k in use for h in RAMPS[k]], float)
def heads(path, n=3):
  a = np.asarray(Image.open(os.path.join(ROOT, path)).convert('RGB'), float)
  bg = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 120)
  cols = np.nonzero((~bg).sum(0) > 3)[0]; runs = np.split(cols, np.nonzero(np.diff(cols) > 20)[0] + 1)
  out = []
  for r in runs[:n]:
    sub = ~bg[:, r[0]:r[-1] + 1]; rows = np.nonzero(sub.sum(1) > 2)[0]
    if KEY in HEADBOX:  # box = the head alone (top to chin, ear to ear): GPT framed the shoulders differently (Oren)
      y0 = rows[0]; y1 = y0 + int((rows[-1] - y0) * HEADBOX[KEY]); cs = np.nonzero(sub[y0:y1].sum(0) > 2)[0]
      out.append((a, (r[0] + cs[0], y0, r[0] + cs[-1] + 1, y1))); continue
    out.append((a, (r[0], rows[0], r[-1] + 1, rows[-1] + 1)))
  return out
ref = heads(f'art/raw/{low}_faces_ref.png')
_, (rx0, ry0, rx1, ry1) = ref[0]; S = 8; px0 = rx0 % (W * S + 40)   # ref head box inside its own 640x528 panel
def grid(a, box):
  """sample a GPT head onto the 80x66 grid by matching its box to the ref head's box"""
  gx0, gy0, gx1, gy1 = box; kx = (gx1 - gx0) / (rx1 - rx0); ky = (gy1 - gy0) / (ry1 - ry0)
  o = np.zeros((H, W, 3)); m = np.zeros((H, W), bool)
  for y in range(H):
    for x in range(W):
      cx = gx0 + ((x + .5) * S - px0) * kx; cy = gy0 + ((y + .5) * S - ry0) * ky
      xs, ys = int(cx - S * kx * .25), int(cy - S * ky * .25)
      blk = a[max(0, ys):max(1, int(cy + S * ky * .25)), max(0, xs):max(1, int(cx + S * kx * .25))].reshape(-1, 3)
      if not len(blk): continue
      c = np.median(blk, 0)
      if c[0] > 170 and c[2] > 170 and c[1] < 120: continue
      o[y, x] = pal[np.argmin(((pal - c) ** 2).sum(1))]; m[y, x] = True
  return o, m
g = heads(f'art/raw/{low}_faces_gpt.png')
base = np.array(Image.open(os.path.join(ROOT, 'img/bodies/'+KEY+'_base.png')).convert('RGBA'))[Y:Y+H, X:X+W]
if KEY in LANDMARK:  # placed by hand-measured landmarks (eyes, mouth, hair top, ears) instead of boxes (Oren 2 Dec: box fits seamed the beard)
  k, ox, oy = LANDMARK[KEY]; a0 = g[0][0]; pitch = a0.shape[1] / 3; kx = k / S
  g = [(a, (ox + i * pitch + px0 * kx, oy + ry0 * kx, ox + i * pitch + px0 * kx + kx * (rx1 - rx0), oy + ry0 * kx + kx * (ry1 - ry0))) for i, (a, _) in enumerate(g)]
calm, _ = grid(*g[0])
face = np.zeros((H, W), bool); face[FM[0]:FM[1], FM[2]:FM[3]] = True          # eyes, brows, cheeks, mouth; not the hair
panels = [base.copy()]
for i in (1, 2):
  e, m = grid(*g[i]); d = (np.abs(e - calm).sum(-1) > 40) & m & face
  d = ndimage.binary_closing(d, np.ones((2, 2))) & face & m
  if KEY in FULL: d = face & m
  if KEY in INNER:  # an oval over brows, eyes and mouth: GPT's jaw and hair edge never replace the sprite's
    cx, cy, rx, ry, ymax = INNER[KEY]; yy, xx = np.mgrid[:H, :W]
    d = (((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2 <= 1) & (yy <= ymax) & m
  # skin never lighter than the body's own lightest step (Dask 2 Dec: GPT's cheek light snapped to a salmon step he doesn't use)
  SK = np.array([[int(h[i:i+2], 16) for i in (1, 3, 5)] for h in RAMPS['skin']]); bi = [j for j in range(len(SK)) if ((base[..., :3] == SK[j]).all(-1) & (base[..., 3] > 0)).sum() > 20]
  if bi:
    top = max(bi)
    for j in range(top + 1, len(SK)): e[(e == SK[j]).all(-1)] = SK[top]
  if KEY in FULL or KEY in TINT:  # and only colours his own body uses (+ bone for teeth): GPT's lit nose snapped to the cloak's pale red
    fc = base[face & (base[..., 3] > 0)][:, :3]; u, n = np.unique(fc, axis=0, return_counts=True)
    ok = u[n >= 3].astype(float)  # the colours of his own calm face (eyes, brows, beard, skin)
    ok = np.concatenate([ok, [[int(h[i:i+2], 16) for i in (1, 3, 5)] for h in RAMPS['bone']]])
    sh = 0
    if KEY in TINT:  # GPT painted the sheet warmer than the body (Lorcan: foreheads went salmon): undo the mean calm-face gap first
      mm = face & (base[..., 3] > 0) & (calm.sum(-1) > 0); sh = calm[mm].mean(0) - base[mm][:, :3].mean(0)
    if KEY in TINT: ok = ok[(ok[:, 0] - ok[:, 1]) < 90]  # no scar reds for skin (the scar is put back from the calm face below)
    for y, x in zip(*np.nonzero(d)): c = e[y, x] - sh; e[y, x] = ok[np.argmin(((ok - c) ** 2).sum(1))]
    if KEY in TINT: sc = d & (base[..., 0].astype(int) - base[..., 1] >= 90); e[sc] = base[sc][:, :3]
  if KEY in QMATCH:  # rank-match: each changed pixel takes the calm face's colour at the same brightness rank (Isolde: nearest-colour
    # flipped her pink skin to tan leather and gold); teeth (light, grey) stay bone
    L = lambda c: c[..., :3] @ np.array([.299, .587, .114]); src = base[d & (base[..., 3] > 0)][:, :3].astype(float); src = src[src[:, 0] > src[:, 2]]; src = src[np.argsort(L(src))]  # no blue eye-glints as skin specks
    ys, xs = np.nonzero(d); ev = e[ys, xs]; bone = (L(ev) > 170) & (np.abs(ev[:, 0] - ev[:, 2]) < 40) & (ev[:, 0] >= ev[:, 2])
    rk = np.argsort(np.argsort(L(ev))) / max(1, len(ev) - 1); nv = src[(rk * (len(src) - 1)).round().astype(int)]; nv[bone] = ev[bone]; e[ys, xs] = nv
  p = base.copy(); p[d, :3] = e[d]; panels.append(p); print('panel', i, 'changed px', int(d.sum()))
Image.fromarray(np.concatenate(panels, 1).astype(np.uint8)).save(os.path.join(ROOT, f'img/faces/{KEY}.png'))
print(f'saved img/faces/{KEY}.png')
