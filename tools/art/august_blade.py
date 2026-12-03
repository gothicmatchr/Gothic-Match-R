"""August: GPT's pauldrons-off reply (w1) painted the idle (frame 0) and hurt (frame 3) blades one pixel fatter than reply 1
(Jamil 3 Dec). Row by row, where the blade is 3-4 px between its dark outlines (reply 1: 2 px), the outlines step in (3 px: the left one; 4 px: both)
and each old outline pixel takes the colour beside it. States 1-4 only. Run after import_whole.py August --ps.
python3 tools/art/august_blade.py [--check out.png]"""
import sys, numpy as np
from PIL import Image
P = 'img/bodies/August_frames.png'; W, H = 180, 159
im = np.asarray(Image.open(P).convert('RGBA')).copy(); n = 0
for f in (0, 3):
  for s in range(1, 5):
    c = im[f * H:(f + 1) * H, s * W:(s + 1) * W]
    ci = c[..., :3].astype(int); bl = ci.max(-1) - ci.min(-1) < 125  # steel/cream, not the orange skin
    lum = ci @ [.3, .59, .11]; dk = (c[..., 3] > 0) & (lum < 50)
    for y in range(68, 128):
      for x in range(54, 68):
        for w in (4, 3):  # dark | w light blade px | dark -> 2 px, the left outline steps in
          if dk[y, x] and dk[y, x + w + 1] and not dk[y, x + 1:x + w + 1].any() and (lum[y, x + 1:x + w + 1] > 90).all() and bl[y, x + 1:x + w + 1].all():
            o = c[y, x].copy()
            if w == 3: c[y, x] = c[y, x - 1]; c[y, x + 1] = o
            else: c[y, x] = c[y, x - 1]; c[y, x + 5] = c[y, x + 6]; c[y, x + 1] = o; c[y, x + 4] = o  # 4: both outlines step in
            n += 1; break
        else: continue
        break
print('rows narrowed', n)
out = Image.fromarray(im)
if '--check' in sys.argv: out.save(sys.argv[sys.argv.index('--check') + 1])
else: out.save(P)
