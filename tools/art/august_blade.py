"""August: GPT's pauldrons-off reply (w1) painted the idle (frame 0) and hurt (frame 3) blades fatter than reply 1 (Jamil 3 Dec).
The idle blade's usual width between its dark outlines (frame 0, state 0) is the target; in states 1-4, a row where it is wider has
its outlines stepped in (left first) and each old outline pixel takes the colour beside it. Run after import_whole.py August --ps.
python3 tools/art/august_blade.py [--check out.png]"""
import sys, numpy as np
from PIL import Image
P = 'img/bodies/August_frames.png'; W, H = 180, 159
im = np.asarray(Image.open(P).convert('RGBA')).copy(); n = 0
def runs(c):  # (y, x of left outline, interior width) of the blade in each row
  ci = c[..., :3].astype(int); bl = ci.max(-1) - ci.min(-1) < 125; lum = ci @ [.3, .59, .11]; op = c[..., 3] > 0
  dk = op & (lum < 50); pale = (lum > 150) & bl & op
  bx = int(pale[:, 20:110].sum(0).argmax()) + 20; ys = np.nonzero(pale[:, bx - 2:bx + 3].any(1))[0]; out = []
  for y in range(ys.min(), ys.max() + 1):
    for x in range(bx - 7, bx + 1):
      if not dk[y, x]: continue
      w = next((w for w in range(1, 8) if dk[y, x + w + 1] and not dk[y, x + 1:x + w + 1].any() and (lum[y, x + 1:x + w + 1] > 90).all() and bl[y, x + 1:x + w + 1].all()), 0)
      if w: out.append((y, x, w)); break
  return out
r0 = runs(im[:H, :W]); t = int(np.median([w for _, _, w in r0])) if r0 else 2  # the idle blade's width (the hurt one is too broken up to read)
for f in (0, 3):
  for s in range(1, 5):
    c = im[f * H:(f + 1) * H, s * W:(s + 1) * W]
    for y, x, w in runs(c):
      if w <= t: continue
      d = w - t; l, r = (d + 1) // 2, d // 2; o = c[y, x].copy(); R = x + w + 1
      c[y, x:x + l] = c[y, x - 1]; c[y, x + l] = o
      if r: c[y, R - r + 1:R + 1] = c[y, R + 1]; c[y, R - r] = o
      n += 1
  print('frame', f, 'target width', t)
print('rows narrowed', n)
out = Image.fromarray(im)
if '--check' in sys.argv: out.save(sys.argv[sys.argv.index('--check') + 1])
else: out.save(P)
