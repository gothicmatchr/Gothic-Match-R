"""Whole-frame import for the roster (3 Dec 2026, after Isolde): GPT's five state sheets from tools/art/make_frames_pack.py,
art/raw/<key>_w0..w4_gpt.png (w0 all armour on, each next one piece off in break order), 3x2 panels:
0 idle, 1 wind-up, 2 strike, 3 hurt, 4 defeated, 5 thrust. No hand-placed regions:
- size: the head top in GPT's idle lands where the game's current figure has it (art/raw/<key>_rest_on.png), bottom-aligned;
- colours: GPT's own, k-means'd into the foe's own ramp (palette.js <key>Own), each art pixel = the commonest colour in its block;
- states: each state keeps the previous state's pixels except where the removed piece changed the picture (the face never shifts);
- piece shapes (img/bodies/<Key>.png, hit tests, slingshot, shatter) = frame 0's change between two states, one solid shape each.
Out: img/bodies/<Key>_frames.png (rows = 6 frames, columns = pieces broken 0-4), <Key>_base.png, <Key>.png.
Usage: python3 tools/art/import_whole.py ramps.json Jack [--nq=48]"""
import sys, json, re, numpy as np
from PIL import Image
from scipy import ndimage
from scipy.cluster.vq import kmeans2
R = json.load(open(sys.argv[1])); KEY = sys.argv[2]; low = KEY.lower(); W, H = 180, 159
NQ = int(next((v[5:] for v in sys.argv if v.startswith('--nq=')), 48))
key = lambda c: (c[..., 0] > 170) & (c[..., 2] > 170) & (c[..., 1] < 120)  # GPT's magenta
def panels(path):  # 3x2: cut at the widest all-magenta column/row bands
  a = np.asarray(Image.open(path).convert('RGB'), float); h, w = a.shape[:2]; bg = key(a)
  def cuts(v, n, k):
    out = []
    for i in range(1, k):
      lo, hi = int(n * (i / k - .12)), int(n * (i / k + .12)); c = np.nonzero(v[lo:hi])[0]
      out.append(lo + (c[len(c) // 2] if len(c) else (hi - lo) // 2))
    return [0] + out + [n]
  xs, ys = cuts(bg.all(0), w, 3), cuts(bg.all(1), h, 2)
  return [a[ys[r]:ys[r + 1], xs[c]:xs[c + 1]] for r in range(2) for c in range(3)]
import os
S = []  # S[state][frame]; a state with no sheet (a piece the foe doesn't wear, e.g. Harrow's faulds) repeats the one before
for s in range(5): S.append(panels(f'art/raw/{low}_w{s}_gpt.png') if os.path.exists(f'art/raw/{low}_w{s}_gpt.png') else S[-1])
# GPT swings with the wrong hand in some frames: mirror them, then put the unmirrored head back (ponytail stays its side)
MIRROR = {}  # Varro's old sheet: ({2, 5}, .30); the 4 Dec sheet keeps the knife in one hand  # frames, head depth as a share of the panel height below the head top
if KEY in MIRROR:
  fr, hd = MIRROR[KEY]
  for st in {id(x): x for x in S}.values():
    for f in fr:
      p = st[f]; m = p[:, ::-1].copy(); fg = ~key(p); t = np.nonzero(fg.sum(1) > 3)[0][0]; b2 = t + int(hd * p.shape[0])
      xs = np.nonzero(fg[t:t + int(.12 * p.shape[0])].any(0))[0]; c0 = (xs[0] + xs[-1]) / 2; hw = int(1.0 * (xs[-1] - xs[0]))
      x0, x1 = max(0, int(c0 - hw)), min(p.shape[1], int(c0 + hw)); d = int(round(p.shape[1] - 1 - 2 * c0))
      ia = p[..., :3].astype(int); warm = fg & (ia[..., 0] - ia[..., 2] > 50)  # hair (and skin) tones
      pt = np.zeros_like(fg); pt[t:b2, :max(0, xs[0] - 2)] = warm[t:b2, :max(0, xs[0] - 2)]  # ponytail: warm, left of the crown
      pt = ndimage.binary_dilation(pt, iterations=6) & fg; pt[:t] = pt[b2:] = False; mp = pt[:, ::-1]
      bgc = p[0, 0].copy()
      for x in np.nonzero(mp.any(0))[0]:  # erase the mirrored ponytail: smear up from the body below, or open air
        for y in np.nonzero(mp[:, x])[0][::-1]:
          yy = y + 1
          while yy < p.shape[0] and mp[yy, x]: yy += 1
          m[y, x] = m[yy, x] if yy < p.shape[0] and yy - y <= 12 and not key(m[yy:yy + 1, x:x + 1])[0, 0] else bgc
      core = fg & ~ndimage.binary_dilation(~fg, iterations=2)
      for y in range(t, b2):
        row = p[y, x0:x1]; ok = core[y, x0:x1]; xx = np.arange(x0, x1) + d; v = (xx >= 0) & (xx < p.shape[1])
        m[y, xx[v & ok]] = row[v & ok]
      st[f] = m
def tolab(c):
  c = np.asarray(c, float) / 255; c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
  xyz = c @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.9505, 1, 1.089])
  f = np.where(xyz > .008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
  return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
smp = np.concatenate([p[~ndimage.binary_dilation(key(p), iterations=3)][::9] for st in S for p in st])
cen, lb = kmeans2(tolab(smp), NQ, minit='++', iter=30, seed=1)
Q = np.array([np.median(smp[lb == i], 0) for i in range(NQ) if (lb == i).any()]).round().astype(int)
Q = Q[np.argsort(tolab(Q)[:, 0])]; QL = tolab(Q); NQ = len(Q)
fam = low + 'Own'; hexes = ['#%02x%02x%02x' % tuple(q) for q in Q]
ps = open('js/palette.js').read(); ps = re.sub(r"  %s:\[[^\n]*\n" % fam, '', ps)
ps = ps.replace('  tan:[', f"  {fam}:[{','.join(repr(h) for h in hexes)}],  // {KEY}'s whole frames: GPT's own colours (import_whole.py)\n  tan:[", 1)
if fam + ':1' not in ps: ps = ps.replace('const ENEMY_ONLY={', 'const ENEMY_ONLY={%s:1,' % fam, 1)
open('js/palette.js', 'w').write(ps)
es = open('js/enemies.js').read(); i = es.index("key:'%s'" % KEY); j = es.index(']', es.index('ramps:[', i))
if fam not in es[i:j]: es = es[:j] + ",'%s'" % fam + es[j:]; open('js/enemies.js', 'w').write(es)
# size: GPT's idle head top -> the game's head top; bottoms aligned (GPT crops the figure at the panel's bottom edge)
rest = np.asarray(Image.open(f'art/raw/{low}_rest_on.png'))[..., 3] > 0; gtop = np.nonzero(rest.any(1))[0][0]
p0 = S[0][0]; ptop = np.nonzero((~key(p0)).sum(1) > 3)[0][0]
k = (p0.shape[0] - ptop) / (H - gtop)
# SIZE (Jamil 3 Dec: GPT drew August down to the thighs, so head-top-to-bottom sizing shrank him): scale up by SIZE with the
# idle head top kept where the game had it; the extra legs fall below the cell
# Jamil 3 Dec, one distance for the roster: eye lines at ~row 47 and faces about one size; 'floor' = scaled from the stage
# floor (the head rises), 'head' = from the head top (the legs fall off). Measured: tools/art/floor_whole.py notes.
SIZE = {'August': (1.35, 'head', 31), 'Oren': (1.2, 'head'), 'Dask': (1.4, 'head', 7), 'Miguel': (1.3, 'head', 14), 'Lorcan': (1.2, 'head', 16), 'Aisling': (1.3, 'head', 20), 'August3': (1.35, 'head', 36), 'Zabulon': (1.2, 'head', 22), 'Harrow': (1.10, 'floor'), 'Varro': (1.04, 'floor'), 'Morwen': (1.05, 'floor'), 'Kell': (1.03, 'floor')}; D = 0
if KEY in SIZE:
  k /= SIZE[KEY][0]
  if len(SIZE[KEY]) > 2: gtop = SIZE[KEY][2]  # head top row in the cell (the old sprite's sat too low: Dask's coif)
  if SIZE[KEY][1] == 'head': D = (p0.shape[0] - H * k) - (ptop - gtop * k)
DK = float(next((v[5:] for v in sys.argv if v.startswith('--dk=')), 0))  # dark-line keep share (0 = off)
DARK = QL[:, 0] < 28
EYE = (QL[:, 0] > 62) & (np.abs(QL[:, 1]) < 12) | (QL[:, 2] < -8)  # eye whites (pale, unsaturated) and blue irises
def snap(p):
  lab = ((tolab(p)[..., None, :] - QL) ** 2).sum(-1).argmin(-1); bg = key(p); lab[bg] = NQ
  lab[ndimage.binary_dilation(bg, iterations=1) & ~bg] = NQ  # the magenta-blended edge goes with the background
  oy = p.shape[0] - H * k - D; ox = (p.shape[1] - W * k) / 2; o = np.zeros((H, W, 4), np.uint8); r = k * .45
  for y in range(H):
    cy = oy + (y + .5) * k
    if cy < 0: continue
    for x in range(W):
      cx = ox + (x + .5) * k
      if cx < 0 or cx >= p.shape[1]: continue
      blk = lab[max(0, int(cy - r)):int(cy + r) + 1, max(0, int(cx - r)):int(cx + r) + 1].ravel()
      bc = np.bincount(blk, minlength=NQ + 1); v = bc.argmax()
      if DK and v < NQ and not DARK[v]:  # thin dark lines (eyes, brows, mouth, nostrils) outvoted by skin: keep them
        dk = bc[:NQ] * DARK
        if dk.sum() >= DK * len(blk) and not (bc[:NQ] * EYE).any(): v = dk.argmax()  # never over an eye's white or iris
      if v < NQ: o[y, x] = [*Q[v], 255]
  l2, n = ndimage.label(o[..., 3] > 0, np.ones((3, 3))); sz = ndimage.sum(o[..., 3] > 0, l2, range(1, n + 1))
  for i in range(n):
    if sz[i] < 12: o[l2 == i + 1] = 0
  return o
# --ps (Jamil 3 Dec): Sprite Fusion's Pixel Snapper finds GPT's own drifting grid instead of our fixed k-blocks (cleaner faces and
# outlines). The panel is pre-shrunk so its cells come out at our pixel size (PS_C = cell size PS settles on for a hint of 4),
# colours locked to this foe's ramp, magenta (+1 px blend) = background. Binary: build github.com/Hugo-Dz/spritefusion-pixel-snapper
# (cargo build --release) and point PS_BIN at it.
PS_BIN = os.environ.get('PS_BIN', 'spritefusion-pixel-snapper'); PS_C = float(os.environ.get('PS_C', 3.65))
def ps_snap(p):
  import subprocess, tempfile
  bg = ndimage.binary_dilation(key(p), iterations=1); q = p[..., :3].copy(); q[bg] = [255, 0, 255]
  f = PS_C / k; im = Image.fromarray(q.astype(np.uint8)).resize((round(p.shape[1] * f), round(p.shape[0] * f)), Image.LANCZOS)
  im = np.asarray(im).copy(); bb = ndimage.binary_dilation(key(im), iterations=1); im[bb] = [255, 0, 255]  # resize blends the edge again
  with tempfile.TemporaryDirectory() as d:
    Image.fromarray(im).save(d + '/i.png')
    pal = ','.join(h[1:] for h in hexes) + ',ff00ff'
    subprocess.run([PS_BIN, d + '/i.png', d + '/o.png', '--palette', pal, '--pixel-size', '4'], check=True, capture_output=True)
    r = np.asarray(Image.open(d + '/o.png').convert('RGB')).astype(int)
  fg = ~((r[..., 0] == 255) & (r[..., 1] == 0) & (r[..., 2] == 255)); ry, rx = np.nonzero(fg)
  ref = snap0(p)[..., 3] > 0; qy, qx = np.nonzero(ref)  # place it where our own sampler puts the figure (bottom row, centre)
  dy = qy.max() - ry.max(); dx = round((qx.min() + qx.max()) / 2 - (rx.min() + rx.max()) / 2)
  if D:  # the figure runs past the cell bottom: the vertical shift with the best overlap instead
    def ov(d):
      y, x = ry + d, rx + dx; v = (y >= 0) & (y < H) & (x >= 0) & (x < W); return ref[y[v], x[v]].sum() - (~ref[y[v], x[v]]).sum()
    dy = max(range(dy - 80, dy + 81), key=ov)
  o = np.zeros((H, W, 4), np.uint8)
  for v, u in zip(ry, rx):
    y, x = v + dy, u + dx
    if 0 <= y < H and 0 <= x < W: o[y, x] = [*r[v, u], 255]
  return o
snap0 = snap
if '--ps' in sys.argv: snap = ps_snap
A = [[snap(p) for p in st] for st in S]
def solid(m, keep=.15):  # one clean shape: close, fill, drop crumbs
  m = ndimage.binary_fill_holes(ndimage.binary_closing(ndimage.binary_opening(m, np.ones((2, 2))), np.ones((3, 3)), iterations=2))
  l2, n = ndimage.label(m)
  if not n: return m
  sz = ndimage.sum(m, l2, range(1, n + 1)); return np.isin(l2, 1 + np.nonzero(sz >= max(20, sz.max() * keep))[0])
# the face: an oval round the bare head (state 4, idle), never part of a piece shape (Isolde: the face shattered with her bodice)
_b = A[4][0]; _t = np.nonzero(_b[..., 3].any(1))[0][0]; _r = np.nonzero(_b[_t + 20, :, 3])[0]; _cx = (_r[0] + _r[-1]) / 2; _hw = (_r[-1] - _r[0]) / 2
_yy, _xx = np.mgrid[0:H, 0:W]; FACE = ((_xx - _cx) / (_hw * .8)) ** 2 + ((_yy - _t - _hw * 1.75) / (_hw * 1.0)) ** 2 <= 1
def changed(a, b, t=60): return (np.abs(a[..., :3].astype(int) - b[..., :3]).sum(-1) > t) | ((a[..., 3] > 0) != (b[..., 3] > 0))
import os  # anchors: each piece shape stays near where the old piece sat (GPT's small repaint drift elsewhere is not armour)
OLD = f'art/raw/{low}_pieces_old.png'  # = git show <rev>:img/bodies/<Key>.png before the first whole import
old = np.asarray(Image.open(OLD).convert('RGBA'))[..., 3] > 0 if os.path.exists(OLD) else None
ANC = [np.pad(ndimage.maximum_filter(old[:, p * W:(p + 1) * W], size=(11, 29)), ((6, 0), (0, 0))) if old is not None else np.ones((H, W), bool) for p in range(4)]
# piece colours: the colours that (mostly) vanish when the piece comes off, counted over all six frames (Harrow: no old
# anchors fit his redesign, and GPT's repaint drift elsewhere keeps its colours)
def cnt(o):
  v, n = np.unique(o[o[..., 3] > 0][:, :3], axis=0, return_counts=True); return {tuple(c): k for c, k in zip(v.tolist(), n)}
PC = []
for s_ in range(1, 5):
  a_, b_ = {}, {}
  for f_ in range(len(S[0])):
    for c, k_ in cnt(A[s_ - 1][f_]).items(): a_[c] = a_.get(c, 0) + k_
    for c, k_ in cnt(A[s_][f_]).items(): b_[c] = b_.get(c, 0) + k_
  PC.append(np.array([c for c, k_ in a_.items() if k_ >= 30 and b_.get(c, 0) < .5 * k_] or [[-1, -1, -1]]))
DE = {}  # per-piece colour-change threshold (piece index: Lab dE), default 22
# SWAP: pieces whose armour and what's under it share tones (Jack's leather cuirass and belt on his brown tunic): the state swap
# uses a lower RGB threshold and the piece shape = that swap area itself (opened, face out) instead of the strong colour change
SWAP = {'Jack': {2: 40, 3: 30}, 'Kell': {3: 60}}
# the face oval stays out of piece shapes, except the head piece where a big bare head puts the oval up into the hat (Keller's cap)
GREY = {('Varro', 3): 40}
FULLSWAP = {'Gang'}
PURGE = {'Lorcan'}
HEADFREE = {'Kell', 'Varro'}  # Varro: the bandana covers the lower face
def strong(nw, old, pc=None, t=22):  # a real removal changes colour a lot over solid areas; GPT's repaint drift is faint or a thin outline shift
  de = np.sqrt(((tolab(nw[..., :3]) - tolab(old[..., :3])) ** 2).sum(-1)); de[(nw[..., 3] > 0) != (old[..., 3] > 0)] = 99
  gone = (old[..., 3] > 0) & (nw[..., 3] == 0)  # where the figure shrank (a cap's crown above the bare head): kept even when thin
  gone[-8:] = False  # the panel's bottom edge: GPT's crop line drifts, not armour
  m = ndimage.binary_opening(((de > t) | ((de > 8) & pc if pc is not None else False)) & (old[..., 3] > 0) & (nw[..., 3] > 0), np.ones((3, 3))) | ndimage.binary_opening(gone, np.ones((2, 2)))
  m[-8:] &= ndimage.binary_opening(m, np.ones((5, 1)))[-8:]  # GPT's crop line at the bottom edge = a thin strip, not armour (Jack)
  return solid(m, .4)
def grown(ch, seed, n=8):  # grow from the piece's own colours through the changed area, a few pixels only (drift touches it)
  m = ndimage.binary_closing(ch, np.ones((3, 3))); g = ndimage.binary_opening(seed & m, np.ones((2, 2))) | (seed & m)
  g = ndimage.binary_dilation(g, iterations=n, mask=m)
  return solid(g, .15)
def inPC(o, i): return (o[..., None, :3].astype(int) == PC[i][None, None]).all(-1).any(-1) & (o[..., 3] > 0)
# selective anti-aliasing (Jamil 3 Dec, Harrow = strong): where a staircase edge meets a very different colour, the corner
# pixel takes the in-between tone from the foe's own ramp; inner edges only (the outer silhouette sits on many backdrops)
AA = {}  # foe: (min Lab contrast, Lab tolerance for "same colour"); mild = (25, 12)
def aa(o, minde, tol):
  o = o.copy(); al = o[..., 3] > 0; L = tolab(o[..., :3]); h, w = al.shape
  near = lambda y, x, l: 0 <= y < h and 0 <= x < w and al[y, x] and ((L[y, x] - l) ** 2).sum() < tol * tol
  src = o.copy()
  for y in range(1, h - 1):
    for x in range(1, w - 1):
      if not al[y, x]: continue
      for dy, dx in ((-1, -1), (-1, 1), (1, -1), (1, 1)):
        if not (al[y + dy, x] and al[y, x + dx] and al[y + dy, x + dx]): continue
        la, lb = L[y, x], L[y + dy, x]
        if not (near(y, x + dx, lb) and near(y + dy, x + dx, lb) and near(y - dy, x, la) and near(y, x - dx, la)): continue
        if ((la - lb) ** 2).sum() < minde * minde: continue
        c = Q[((QL - (la + lb) / 2) ** 2).sum(-1).argmin()]
        if (c == src[y, x, :3]).all() or (c == src[y + dy, x, :3]).all(): continue
        o[y, x, :3] = c; break
  return o
NF = len(S[0]); out = np.zeros((NF * H, 5 * W, 4), np.uint8); pcs = np.zeros((153, 4 * W, 4), np.uint8)
for f in range(NF):
  cur = A[0][f]; out[f * H:(f + 1) * H, :W] = cur
  for s in range(1, 5):
    if S[s] is S[s - 1]: out[f * H:(f + 1) * H, s * W:(s + 1) * W] = cur; continue  # a slot this foe doesn't wear
    sw = SWAP.get(KEY, {}).get(s - 1)
    m = ndimage.binary_dilation(solid(changed(A[s][f], cur, sw or 60)), iterations=1)
    nxt = np.where(m[..., None], A[s][f], cur).astype(np.uint8)
    if KEY in FULLSWAP and s == 4: nxt = A[s][f].copy()
    if KEY in PURGE:  # leftovers of the piece's own colours the diff missed (Lorcan's crimson scales at the panel edge): GPT's next sheet there
      pm_ = inPC(nxt, s - 1) & ~inPC(A[s][f], s - 1); nxt[pm_] = A[s][f][pm_]  # GPT took more off than the diff catches (the Grey Men's leather band): bare = its own sheet
    # piece shape: the change, near the old piece, minus the face (a 5x5 opening to cut drift strips also ate the hood's thin crown)
    if f == 0:
      sh = solid(ndimage.binary_opening(m, np.ones((5, 5))) & ~FACE, .99) if sw else strong(A[s][f], cur, inPC(cur, s - 1), DE.get(KEY, {}).get(s - 1, 22))
      pm = (sh & ANC[s - 1] & (~FACE | (s - 1 == 1 and KEY in HEADFREE)) & (cur[..., 3] > 0))[6:]
      if (KEY, s - 1) in GREY:  # piece = only its low-saturation metal (Varro's mail; the coat front also changes)
        c = cur[6:, :, :3].astype(int); g = (c.max(-1) - c.min(-1)) < GREY[(KEY, s - 1)]
        pm = solid(pm & g, .4)
      pcs[:, (s - 1) * W:s * W][pm] = cur[6:][pm]  # piece s-1 = what it covered
    cur = nxt; out[f * H:(f + 1) * H, s * W:(s + 1) * W] = cur
  if f == 0: Image.fromarray(np.ascontiguousarray(cur[6:]), 'RGBA').save(f'img/bodies/{KEY}_base.png', optimize=True)
if KEY in AA:
  for f in range(NF):
    for c in range(5): out[f * H:(f + 1) * H, c * W:(c + 1) * W] = aa(out[f * H:(f + 1) * H, c * W:(c + 1) * W], *AA[KEY])
  Image.fromarray(np.ascontiguousarray(out[6:H, 4 * W:])).save(f'img/bodies/{KEY}_base.png', optimize=True)
Image.fromarray(pcs, 'RGBA').save(f'img/bodies/{KEY}.png', optimize=True)
Image.fromarray(out, 'RGBA').save(f'img/bodies/{KEY}_frames.png', optimize=True)
import subprocess; subprocess.run([sys.executable, 'tools/art/floor_whole.py', KEY], check=True)  # stand on the stage floor
print('k', round(k, 3), 'colours', NQ, '->', f'img/bodies/{KEY}_frames.png ({NF} frames x 5 states), _base.png, .png')
