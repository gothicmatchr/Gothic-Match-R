"""August3's eyes opened (Jamil 5 Dec: his eyes read closed). GPT repainted only the eyes on close-ups of his six heads
(art/raw/august3_heads_ref.png, crops of his own w0 sheet; reply art/raw/august3_heads_gpt.png). Each old close-up is matched to its
game frame (scale + offset, template match on the face); the reply is shrunk the same way and only an oval round each eye is taken,
snapped to his own colours plus neutral whites. Each armour state is matched on its own (GPT painted each state's face separately).
Run after import_whole.py August3 --ps, clean_strays.py, august3_halo.py, august3_eyes.py; then eye_whites.py is not needed for him.
Usage: python3 tools/art/august3_open_eyes.py [--preview out.png]"""
import sys, json, numpy as np, cv2
from PIL import Image
P = 'img/bodies/August3_frames.png'; CW, CH = 180, 159
R = json.load(open('art/raw/august3_heads_ref.json')); CWR, CHR = R['cell']
ref = np.array(Image.open('art/raw/august3_heads_ref.png').convert('RGB'))
rep = np.array(Image.open('art/raw/august3_heads_gpt.png').convert('RGB').resize((ref.shape[1], ref.shape[0]), Image.LANCZOS))
a = np.array(Image.open(P).convert('RGBA'))
WHITES = np.array([[236, 238, 242], [212, 214, 220], [184, 186, 194]])
def lum(x): return x[..., :3].astype(np.float32) @ np.float32([.3, .59, .11])
def mag(x): x = x.astype(int); return (x[..., 0] > 180) & (x[..., 2] > 180) & (x[..., 1] < 90)
def match(rc, gc):
  """best (scale, x, y): the hi-res close-up rc shrunk by scale lands at (x, y) in the game cell gc"""
  g = lum(gc); go = gc[..., 3] > 0; best = (-2, 0, 0, 0)
  for s in np.arange(.26, .36, .002):
    w, h = int(rc.shape[1] * s), int(rc.shape[0] * s)
    t = cv2.resize(rc, (w, h), interpolation=cv2.INTER_AREA); tm = (~mag(t)).astype(np.uint8)
    if h >= g.shape[0] or w >= g.shape[1]: continue
    r = cv2.matchTemplate(np.where(go, g, 0).astype(np.float32), lum(t).astype(np.float32), cv2.TM_CCORR_NORMED, mask=tm.astype(np.float32))
    r = np.nan_to_num(r, nan=-1, posinf=-1); _, v, _, (x, y) = cv2.minMaxLoc(r)
    if v > best[0]: best = (v, s, x, y)
  return best
# each eye's centre in the reply, scaled to the 720 x 440 close-up sheet (read off GPT's reply by eye; cell order = frames 0-5)
EYES = [((114, 76), (152, 76)), ((396, 77), (428, 81)), ((637, 111), (673, 111)), ((129, 269), (162, 268)), ((397, 310), (433, 310)), ((588, 316), (624, 316))]
ERX, ERY = 13, 8
WF, DF, IF = .22, .4, .3  # footprint shares that make a white / a dark / an iris pixel  # half-size of the oval round each eye in the close-up (eye + lids)
def eyes_oval(f, s, x, y, shape, cx0, cy0):
  m = np.zeros(shape, bool); Y, X = np.mgrid[0:shape[0], 0:shape[1]]
  for ex, ey in EYES[f]:
    gx, gy = x + (ex - cx0) * s, y + (ey - cy0) * s
    m |= ((X - gx) / (ERX * s)) ** 2 + ((Y - gy) / (ERY * s)) ** 2 <= 1
  return m
pal = np.unique(a[a[..., 3] > 0][:, :3], axis=0)
pal = np.concatenate([pal, WHITES])
def snap(px):
  d = ((px[:, None, :].astype(int) - pal[None].astype(int)) ** 2 * [3, 4, 2]).sum(-1); return pal[d.argmin(1)]
prev = []
for f, K in [(f, K) for f in range(6) for K in range(5)]:  # every frame x every armour state: each state has its own GPT face
  x0, y0, x1, y1 = R['cells'][f]; cx0, cy0 = (f % 3) * CWR, (f // 3) * CHR
  rc = ref[cy0:cy0 + CHR, cx0:cx0 + CWR]; rep_c = rep[cy0:cy0 + CHR, cx0:cx0 + CWR]
  g0 = a[f * CH:(f + 1) * CH, K * CW:(K + 1) * CW]; old = g0.copy()
  (ax, ay), (bx, by) = EYES[f]; mx, my = (ax + bx) // 2 - cx0, (ay + by) // 2 - cy0  # match on the face round the eyes only
  fx0, fy0 = max(0, mx - 60), max(0, my - 40); rcf = rc[fy0:my + 50, fx0:mx + 60]
  v, s, x, y = match(rcf, g0); x -= fx0 * s; y -= fy0 * s
  m = eyes_oval(f, s, x, y, g0.shape[:2], cx0, cy0) & (g0[..., 3] > 0)
  small = cv2.resize(rep_c, (int(rc.shape[1] * s), int(rc.shape[0] * s)), interpolation=cv2.INTER_AREA)
  new = g0.copy(); ys, xs = np.where(m)
  sy, sx = np.clip(np.round(ys - y).astype(int), 0, small.shape[0] - 1), np.clip(np.round(xs - x).astype(int), 0, small.shape[1] - 1)
  # each game pixel reads its footprint in the reply: enough white = white, enough dark = lash/pupil, enough iris = iris, else unchanged
  rl = lum(rep_c); rt = rep_c.astype(int); rs = rt.max(-1) - rt.min(-1)
  W_ = (rl > 170) & (rs < 70); D_ = rl < 62; I_ = (rl >= 62) & (rl < 140) & (rs > 50) & (rt[..., 0] > rt[..., 2] + 30)
  darkest = pal[lum(pal[None])[0].argmin()]
  for gy, gx in zip(ys, xs):
    fx0, fx1 = int((gx - x) / s), int((gx + 1 - x) / s); fy0, fy1 = int((gy - y) / s), int((gy + 1 - y) / s)  # in the cell's own coords
    fx0, fy0 = max(fx0, 0), max(fy0, 0); fx1, fy1 = min(fx1, CWR), min(fy1, CHR)
    if fx1 <= fx0 or fy1 <= fy0: continue
    w = W_[fy0:fy1, fx0:fx1].mean(); d = D_[fy0:fy1, fx0:fx1].mean(); ir = I_[fy0:fy1, fx0:fx1].mean()
    if w >= WF: new[gy, gx, :3] = WHITES[0] if w > .55 else WHITES[1]
    elif d >= DF: new[gy, gx, :3] = darkest
    elif ir >= IF: new[gy, gx, :3] = snap(rep_c[fy0:fy1, fx0:fx1][I_[fy0:fy1, fx0:fx1]].mean(0, keepdims=True).astype(int))[0]
  print('frame', f, 'state', K, 'match %.3f scale %.3f at (%d,%d)' % (v, s, x, y), int(m.sum()), 'px')
  g0[m] = new[m]
  if K == 0: prev.append((old, g0.copy(), m))
if len(sys.argv) > 2 and sys.argv[1] == '--preview':
  S = Image.new('RGB', (6 * 160, 2 * 120), (20, 20, 24))
  for i, (old, nw, m) in enumerate(prev):
    ys, xs = np.where(nw[..., 3] > 0); top = ys.min()
    ey = np.where(m)[0]; cy = int(ey.mean()) if len(ey) else top + 30; cx = int(np.where(m)[1].mean()) if len(ey) else 90
    for j, im in enumerate((old, nw)):
      t = Image.fromarray(im).crop((cx - 20, cy - 15, cx + 20, cy + 15)).resize((160, 120), Image.NEAREST)
      bg = Image.new('RGBA', t.size, (40, 40, 48, 255)); bg.alpha_composite(t); S.paste(bg, (i * 160, j * 120))
  S.save(sys.argv[2])
else:
  Image.fromarray(a).save(P, optimize=True)
