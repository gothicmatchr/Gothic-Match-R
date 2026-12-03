"""Whole-figure painted frames (Jamil 3 Dec 2026: arm layers and the still bust rejected). GPT paints the WHOLE foe in four
frames (0 idle, 1 wind-up, 2 strike, 3 hurt), armoured and bare, on a 2x2 magenta grid (tools/art/<key>_frames_gpt_prompt.txt).
Each panel is resampled onto the 180x159 frame grid (comp x 18, y 30) in the foe's own ramps.
  img/bodies/<Key>_frames.png: 4 rows (frames) x 5 columns: bare, then armour pieces 0-3 (armoured minus bare, split by SPLIT)
Usage: python3 tools/art/import_frames.py ramps.json Isolde"""
import sys, json, re, numpy as np
from PIL import Image
from scipy import ndimage
R = json.load(open(sys.argv[1])); KEY = sys.argv[2]; low = KEY.lower(); W, H = 180, 159
src = open('js/enemies.js').read(); m = re.search(r"key:'%s'[^\n]*?ramps:\[([^\]]*)\]" % KEY, src)
fams = [f.strip(" '") for f in m.group(1).split(',')] if m else list(R)
fams = [f for f in fams if f in R]  # her own --own ramp is rebuilt each run
P = np.array([[int(h[i:i+2], 16) for i in (1, 3, 5)] for f in fams if f in R for h in R[f]], float)
SET = sys.argv[3] if len(sys.argv) > 3 else 'frames'  # 'frames2' = GPT painted the dagger in the hand itself (3 Dec): no code knife
key = lambda c: (c[..., 0] > 170) & (c[..., 2] > 170) & (c[..., 1] < 120)
def panels(path):
  a = np.asarray(Image.open(path).convert('RGB'), float); h, w = a.shape[:2]
  bg = key(a); cols, rows = bg.all(0), bg.all(1)
  def cut(v, n):
    c = np.nonzero(v[int(n * .4):int(n * .6)])[0]; return int(n * .4) + (c[len(c) // 2] if len(c) else int(n * .1))
  cx, cy = cut(cols, w), cut(rows, h)
  return [a[y0:y1, x0:x1] for (y0, y1) in ((0, cy), (cy, h)) for (x0, x1) in ((0, cx), (cx, w))], (cx, cy)
SC = {'Isolde': .93}  # figure size: 1 = GPT's panel fills the frame (Isolde .885 -> .93, Jamil 3 Dec: one distance and eye line (~row 47) for the roster)
def snap(p, k, ox, oy):
  o = np.zeros((H, W, 4), np.uint8)
  for y in range(H):
    for x in range(W):
      cx, cy = ox + (x + .5) * k, oy + (y + .5) * k
      if cx < 0 or cy < 0 or cx >= p.shape[1] or cy >= p.shape[0]: continue
      blk = p[max(0, int(cy - k * .3)):int(cy + k * .3) + 1, max(0, int(cx - k * .3)):int(cx + k * .3) + 1].reshape(-1, 3)
      c = np.median(blk, 0)
      if key(c[None])[0]: continue
      o[y, x] = [*P[((P - c) ** 2).sum(1).argmin()].astype(int), 255]  # nearest RGB (Lab tried 3 Dec: skin went salmon; GPT's hat is red-brown itself)
  lab, n = ndimage.label(o[..., 3] > 0, np.ones((3, 3))); sz = ndimage.sum(o[..., 3] > 0, lab, range(1, n + 1))
  for i in range(n):
    if sz[i] < 12: o[lab == i + 1] = 0
  return o
# armour regions per frame (art px, frame grid): each piece swaps from GPT's armoured painting to the bare one when it breaks
# ('e' ellipse cx cy rx ry, 'r' box x0 y0 x1 y1); the cuirass (piece 3) is everything else, so the last break shows her all bare
REG = {'Isolde': [
  {0: [('e', 55, 95, 18, 18), ('e', 130, 92, 12, 14)], 1: [('e', 96, 18, 36, 14), ('r', 110, 4, 136, 22)], 2: [('r', 70, 134, 126, 152)]},
  {0: [('e', 54, 90, 20, 17), ('e', 132, 95, 16, 16)], 1: [('e', 85, 20, 36, 14), ('r', 96, 4, 120, 22)], 2: [('r', 70, 128, 126, 146)]},
  {0: [('e', 61, 77, 23, 16), ('e', 127, 72, 14, 14)], 1: [('e', 88, 20, 31, 15), ('r', 98, 2, 120, 22)], 2: [('r', 95, 130, 132, 159)]},
  {0: [('e', 58, 77, 21, 17), ('e', 133, 72, 18, 16)], 1: [('e', 90, 12, 31, 13), ('r', 103, 0, 124, 16)], 2: [('r', 68, 116, 128, 130)]}]}
# the knife (GPT paints empty fists): where the blade leaves the fist, angle (0 = right, -90 = up), length, half-width, guard;
# fist = circle whose skin pixels are put back over the hilt so the fingers close round it
REG2 = {'Isolde': [  # frames2 (GPT's own dagger): regions in the final frame grid (no SC mapping)
  {0: [('e', 60, 95, 16, 15), ('e', 128, 90, 12, 10)], 1: [('r', 42, 10, 126, 44)], 2: [('r', 68, 138, 122, 152)]},
  {0: [('e', 62, 105, 15, 13), ('e', 125, 105, 12, 10)], 1: [('r', 48, 18, 126, 50)], 2: [('r', 68, 143, 122, 157)]},
  {0: [('e', 63, 82, 17, 13), ('e', 118, 85, 12, 10)], 1: [('r', 46, 16, 123, 52)], 2: [('r', 68, 128, 116, 145)]},
  {0: [('e', 62, 90, 16, 13), ('e', 125, 90, 12, 10)], 1: [('r', 50, 18, 124, 52)], 2: [('r', 68, 126, 126, 140)]}]}
UNCHEM = {('Isolde', 'frames3'): {0: [(84, 90, 108, 100)], 1: [(82, 94, 102, 104)], 2: [(91, 87, 112, 98)], 3: [(89, 90, 112, 101)]}}
NECK = {'Isolde': 80}  # piece 3 (cuirass) shape starts below the neck in frame 0
REG3 = {'Isolde': [  # frames3 (GPT redo, squarer face): final grid coords
  {0: [('e', 63, 97, 14, 16), ('e', 121, 97, 14, 16)], 1: [('r', 48, 14, 120, 46)], 2: [('r', 68, 139, 122, 151)]},
  {0: [('e', 63, 96, 13, 15), ('e', 117, 94, 13, 15)], 1: [('r', 50, 20, 122, 47)], 2: [('r', 66, 139, 120, 153)]},
  {0: [('e', 65, 94, 16, 17), ('e', 112, 92, 14, 15)], 1: [('r', 50, 16, 122, 49)], 2: [('r', 68, 131, 126, 147)]},
  {0: [('e', 68, 95, 15, 18), ('e', 120, 94, 13, 17)], 1: [('r', 50, 18, 122, 49)], 2: [('r', 68, 135, 126, 151)]},
  {0: [('e', 62, 100, 14, 14), ('e', 120, 100, 14, 14)], 1: [('r', 46, 22, 122, 52)], 2: [('r', 66, 134, 126, 149)]}]}  # 4 defeated
KN = {'Isolde': {'ramp': 'violet', 'guard': 'gold', 'frames': [
  None,                                         # idle: the fist is below the stage, so no knife (it floated)
  ((117, 58), -70, 26, 2, 4, (117, 65, 9)),     # wind-up: fist by the shoulder, point up and back
  ((160, 104), 15, 24, 2, 4, (153, 104, 8)),    # strike: fist thrust out, point on through
  ((146, 148), 70, 16, 2, 3, (146, 146, 8))]}}  # hurt: fist low, point down
yy, xx = np.mgrid[0:H, 0:W]
sc = SC.get(KEY, 1); MX = lambda x: W / 2 + (x - W / 2) * sc; MY = lambda y: H - (H - y) * sc  # REG/KN are drawn on the SC 1 grid
def region(f):
  r = np.full((H, W), 3)
  for p, shapes in REG[KEY][f].items():
    for sh in shapes:
      m = (((xx - MX(sh[1])) / (sh[3] * sc)) ** 2 + ((yy - MY(sh[2])) / (sh[4] * sc)) ** 2 <= 1) if sh[0] == 'e' else ((xx >= MX(sh[1])) & (xx < MX(sh[3])) & (yy >= MY(sh[2])) & (yy < MY(sh[4])))
      r[m & (r == 3)] = p
  return r
FAMS = {}
for fm in fams:
  for h in R[fm]: FAMS.setdefault(tuple(int(h[i:i+2], 16) for i in (1, 3, 5)), fm)
OBS = [int(R['obsidian'][0][i:i+2], 16) for i in (1, 3, 5)]
def clean(o):  # magenta fringe: violet pixels on the outline turn to the outline colour
  op = o[..., 3] > 0; edge = op & ~ndimage.binary_erosion(op)
  vi = np.array([[FAMS.get(tuple(p[:3])) in ('violet', 'flush') for p in row] for row in o]); o[edge & vi, :3] = OBS; return o
rgb = lambda h: [int(h[i:i+2], 16) for i in (1, 3, 5)] + [255]
def put(f, x, y, c):
  x, y = int(round(x)), int(round(y))
  if 0 <= x < W and 0 <= y < H: f[y, x] = c
def knife(f, x0, y0, ang, L, hw, gl, fist):
  K = KN[KEY]; BL = [rgb(h) for h in R[K['ramp']]]; GD = [rgb(h) for h in R[K['guard']]]; OUT = rgb(R['obsidian'][0]); keep = f.copy()
  a = np.radians(ang); dx, dy = np.cos(a), np.sin(a); nx, ny = -dy, dx
  for pas in (0, 1):
    for t in np.arange(0, L + 1, .5):
      w = hw * (1 - max(0, t - L * .7) / (L * .3 + 1e-6))
      for s_ in np.arange(-w - (1 - pas), w + (1 - pas) + .01, .5):
        px, py = x0 + dx * t + nx * s_, y0 + dy * t + ny * s_
        if pas == 0: put(f, px, py, OUT); continue
        lit = (nx * s_ * -1 + ny * s_ * -1) > 0
        put(f, px, py, BL[5] if lit and abs(s_) > w * .4 else BL[2] if abs(s_) > w * .4 else BL[4] if abs(s_) < .5 and t < L * .8 else BL[3])
  for pas in (0, 1):
    for s_ in np.arange(-gl - (1 - pas), gl + (1 - pas) + .01, .5):
      for u in ((-1.5, -.5, .5) if pas == 0 else (-.5, 0)):
        put(f, x0 + nx * s_ - dx * (1.5 + u), y0 + ny * s_ - dy * (1.5 + u), OUT if pas == 0 else (GD[4] if s_ < 0 else GD[3]))
  for t in np.arange(1.5, 7, .5):  # the grip runs back through the fist, a pommel beyond it
    for s_ in (-1, -.5, 0, .5, 1):
      put(f, x0 - dx * (1.5 + t) + nx * s_, y0 - dy * (1.5 + t) + ny * s_, OUT if abs(s_) > .6 else rgb(R['leather'][2]))
  cx, cy, r = fist; m = ((xx - cx) ** 2 + (yy - cy) ** 2 <= r * r) & np.array([[FAMS.get(tuple(p[:3])) in ('skin', 'flush') and p[3] > 0 for p in row] for row in keep])
  f[m] = keep[m]  # the fingers close over the grip
UNBRUISE = {('Isolde', 'frames2'): {3: [(99, 56, 108, 64)]}}
A, _ = panels(f'art/raw/{low}_{SET}_gpt.png'); B, _ = panels(f'art/raw/{low}_{SET}_bare_gpt.png')
import os  # optional 3rd sheet: armoured minus the shoulder plates (Jamil 3 Dec: the bare tunic showed through the cape)
NP = f'art/raw/{low}_{SET}_noplates_gpt.png'; C = panels(NP)[0] if os.path.exists(NP) else None
# optional frame 4 = defeated (Jamil 3 Dec): one panel per sheet, art/raw/<key>_defeat(_noplates,_bare)_gpt.png
one = lambda q: np.asarray(Image.open(q).convert('RGB'), float)
if os.path.exists(f'art/raw/{low}_defeat_gpt.png'):
  A.append(one(f'art/raw/{low}_defeat_gpt.png')); B.append(one(f'art/raw/{low}_defeat_bare_gpt.png'))
  if C: C.append(one(f'art/raw/{low}_defeat_noplates_gpt.png'))
FSC = {'Isolde': {4: 1.2}}  # per-frame size fix (GPT framed the defeat panel ~0.83x smaller: head matched to idle)
FDY = {'Isolde': {4: 33}}  # ...and moved down (art px) so the bowed head sits a little below the idle head
OWN = '--own' in sys.argv  # 3 Dec: her own palette from GPT's colours + a majority vote per art pixel (no median = no in-between specks)
def tolab(c):
  c = np.asarray(c, float) / 255; c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
  xyz = c @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.9505, 1, 1.089])
  f = np.where(xyz > .008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
  return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
if OWN:
  from scipy.cluster.vq import kmeans2
  NQ = int(next((v[5:] for v in sys.argv if v.startswith('--nq=')), 32))
  smp = []
  for pn in A + B + (C or []):  # figure pixels clear of the magenta fringe
    fg = ~ndimage.binary_dilation(key(pn), iterations=3); smp.append(pn[fg][::7])
  smp = np.concatenate(smp); np.random.seed(1); L = tolab(smp)
  cen, lb = kmeans2(L, NQ, minit='++', iter=30, seed=1)
  Q = np.array([np.median(smp[lb == i], 0) for i in range(NQ) if (lb == i).any()]).round().astype(int)
  Q = Q[np.argsort(tolab(Q)[:, 0])]; QL = tolab(Q)
  hexes = ['#%02x%02x%02x' % tuple(q) for q in Q]
  ps = open('js/palette.js').read(); fam = low + 'Own'
  line = f"  {fam}:[{','.join(repr(h) for h in hexes)}],  // {KEY}'s whole frames: GPT's own colours (import_frames.py --own)\n"
  ps = re.sub(r"  %s:\[[^\n]*\n" % fam, '', ps)
  ps = ps.replace('  tan:[', line + '  tan:[', 1).replace('const ENEMY_ONLY={', 'const ENEMY_ONLY={%s:1,' % fam if fam + ':1' not in ps else 'const ENEMY_ONLY={', 1)
  open('js/palette.js', 'w').write(ps)
  es = open('js/enemies.js').read(); i = es.index("key:'%s'" % KEY); j = es.index(']', es.index('ramps:[', i))
  if fam not in es[i:j]: es = es[:j] + ",'%s'" % fam + es[j:]; open('js/enemies.js', 'w').write(es)
  FAMS.update({tuple(q): fam for q in Q})
  def snap(p, k, ox, oy):  # label every source pixel, then each art pixel takes the commonest label in its block (background counts)
    bg = key(p); lab = ((tolab(p)[..., None, :] - QL) ** 2).sum(-1).argmin(-1); lab[bg] = NQ
    lab[ndimage.binary_dilation(bg, iterations=1) & ~bg] = NQ  # the magenta-blended edge pixel goes with the background
    o = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
      for x in range(W):
        cx, cy = ox + (x + .5) * k, oy + (y + .5) * k
        if cx < 0 or cy < 0 or cx >= p.shape[1] or cy >= p.shape[0]: continue
        blk = lab[max(0, int(cy - k * .45)):int(cy + k * .45) + 1, max(0, int(cx - k * .45)):int(cx + k * .45) + 1].ravel()
        v = np.bincount(blk, minlength=NQ + 1).argmax()
        if v < NQ: o[y, x] = [*Q[v], 255]
    l2, n = ndimage.label(o[..., 3] > 0, np.ones((3, 3))); sz = ndimage.sum(o[..., 3] > 0, l2, range(1, n + 1))
    for i in range(n):
      if sz[i] < 12: o[l2 == i + 1] = 0
    return o
  clean = lambda o: o
if SET != 'frames': REG = REG3 if SET == 'frames3' else REG2; KN[KEY]['frames'] = [None] * 5; MX = MY = lambda v: v; sc = 1
out = np.zeros((len(A) * H, 5 * W, 4), np.uint8)
for f in range(len(A)):
  pa, pb = A[f], B[f]; k = min(pa.shape[1], pb.shape[1]) / W / SC.get(KEY, 1) / FSC.get(KEY, {}).get(f, 1)
  oy = min(pa.shape[0], pb.shape[0]) - H * k - FDY.get(KEY, {}).get(f, 0) * k; ox = (min(pa.shape[1], pb.shape[1]) - W * k) / 2  # bottom-aligned
  a = clean(snap(pa, k, ox, oy)); b = clean(snap(pb, k, ox, oy)); rg = region(f)
  cc = clean(snap(C[f], k, ox, oy)) if C else None
  for x0, y0, x1, y1 in UNCHEM.get((KEY, SET), {}).get(f, ()):  # Jamil 3 Dec: no pale chemise at the neckline, skin instead
    c = a[y0:y1, x0:x1]; r, g, bl = (c[..., i].astype(int) for i in range(3)); m = (c[..., 3] > 0) & (r - g < 70) & (g > 140) & (bl > 100)
    fc = a[45:70, 80:110][a[45:70, 80:110, 3] > 0][:, :3].astype(int); v, n = np.unique(fc, axis=0, return_counts=True)
    sk = v[(n >= 6) & (v[:, 0] - v[:, 1] > 60) & (v[:, 0] > 150)]; lum = lambda q: q @ np.array([3, 6, 1])
    for yy_, xx_ in zip(*np.nonzero(m)): c[yy_, xx_, :3] = sk[np.abs(lum(sk) - lum(c[yy_, xx_, :3].astype(int)) * .9).argmin()]
  for x0, y0, x1, y1 in UNBRUISE.get((KEY, SET), {}).get(f, ()):  # no bruise the idle face lacks (Jamil 3 Dec): flush/red on the cheek -> skin
    for im in (a, b):
      c = im[y0:y1, x0:x1]; lu = c[..., :3].astype(int) @ (3, 6, 1) / 10; sk = np.percentile(lu[c[..., 3] > 0], 75)
      m = (lu < sk - 25) & (lu > 40) & (c[..., 3] > 0);  # mid-dark blotch on the skin (outline and hair stay)
      vals, cnt = np.unique(c[~m & (c[..., 3] > 0)].reshape(-1, 4), axis=0, return_counts=True); c[m] = vals[cnt.argmax()]
  for s in range(5):  # s = pieces broken (they break in order)
    if cc is None: o = np.where((rg < s)[..., None], b, a).astype(np.uint8)
    else: o = (a if s == 0 else b if s == 4 else np.where(((rg < s) & (rg > 0))[..., None], b, cc)).astype(np.uint8)  # plates off = the no-plates painting
    sp = KN[KEY]['frames'][f]
    if sp: knife(o, MX(sp[0][0]), MY(sp[0][1]), sp[1], sp[2] * sc, sp[3], sp[4], (MX(sp[5][0]), MY(sp[5][1]), sp[5][2] * sc))
    out[f * H:(f + 1) * H, s * W:(s + 1) * W] = o
  if f == 0:  # frame 0 also gives the piece shapes the game hit-tests, rims and smashes (base grid = frame y - 6)
    base = np.zeros((153, W, 4), np.uint8); base[:] = b[6:]; pcs = np.zeros((153, 4 * W, 4), np.uint8)
    for p in range(4):
      # only what the armour itself adds (Jamil 3 Dec: the cuirass's shatter blew her face off: region 3 = everything else)
      ref = b if cc is None or p else cc  # the plates' shape = what they add over the no-plates painting
      df = (np.abs(a[..., :3].astype(int) - ref[..., :3]).sum(-1) > 60) | ((a[..., 3] > 0) & (ref[..., 3] == 0))
      df = ndimage.binary_opening(df, np.ones((2, 2))); df[:NECK.get(KEY, 0)] &= (rg != 3)[:NECK.get(KEY, 0)]
      m = (rg == p) & df  # one solid shape per piece (Jamil 3 Dec: the slingshot aim lit scattered pixels)
      m = ndimage.binary_fill_holes(ndimage.binary_closing(m, np.ones((3, 3)), iterations=2)); l2, n2 = ndimage.label(m)
      if n2: sz2 = ndimage.sum(m, l2, range(1, n2 + 1)); m = np.isin(l2, 1 + np.nonzero(sz2 >= max(20, sz2.max() * .15))[0])
      m = (m & (rg == p) & (a[..., 3] > 0))[6:]; pcs[:, p * W:(p + 1) * W][m] = a[6:][m]
    Image.fromarray(base, 'RGBA').save(f'img/bodies/{KEY}_base.png', optimize=True); Image.fromarray(pcs, 'RGBA').save(f'img/bodies/{KEY}.png', optimize=True)
Image.fromarray(out, 'RGBA').save(f'img/bodies/{KEY}_frames.png', optimize=True)
print('saved', f'img/bodies/{KEY}_frames.png (rows = frames, columns = pieces broken), _base.png, .png')
