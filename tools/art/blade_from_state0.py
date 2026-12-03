"""Copy each frame's steel blade from the armoured state (column 0, grey after whites_neutral.py) onto the other states, where
GPT's later replies kept a cream blade that shares its tones with skin highlights. The blade = the grey component of state 0
with 10+ pixels in a box per frame (BOX, panel px y0,y1,x0,x1), closed so the cream specks inside go grey too; the blade does not move between replies.
Run after whites_neutral.py. Usage: python3 tools/art/blade_from_state0.py Dask"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
W, H = 180, 159
BOX = {'Dask': {0: (68, 156, 32, 47), 1: (10, 92, 94, 135), 2: (156, 159, 84, 90), 3: (51, 135, 25, 47), 4: (60, 151, 22, 41), 5: (143, 159, 70, 84)}}
for key in sys.argv[1:]:
  p = 'img/bodies/%s_frames.png' % key; a = np.array(Image.open(p).convert('RGBA')); n = 0
  for f, (y0, y1, x0, x1) in BOX[key].items():
    s0 = a[f * H:(f + 1) * H, :W]; c = s0[..., :3].astype(int); L = c @ [.3, .59, .11]
    lb, _ = ndimage.label((s0[..., 3] > 0) & (L > 95) & (np.abs(c[..., 0] - c[..., 2]) < 20))
    cnt = np.bincount(lb[y0:y1, x0:x1].ravel(), minlength=lb.max() + 1); cnt[0] = 0
    m = ndimage.binary_closing(np.isin(lb, np.nonzero(cnt >= 10)[0]), np.ones((3, 3))) & (s0[..., 3] > 0)
    w = m & (L > 80) & (np.abs(c[..., 0] - c[..., 2]) >= 20); s0[w, :3] = np.stack([L[w] - 3, L[w], L[w] + 6], -1).clip(0, 255)
    for s in range(1, a.shape[1] // W): a[f * H:(f + 1) * H, s * W:(s + 1) * W][m] = s0[m]; n += int(m.sum())
  Image.fromarray(a).save(p, optimize=True); print(key, n, 'px')
