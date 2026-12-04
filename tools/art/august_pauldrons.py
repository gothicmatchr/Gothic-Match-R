"""August's pauldron piece shape (img/bodies/August.png piece 0: hit shape, gold "current piece" rim). GPT's reply 2 moved his
whole figure a little, so import_whole's diff took in hair, cuirass and sword (Jamil 3 Dec: a yellow outline round him). Here:
piece 0 = the steel (or its outline) of idle with armour (frame 0, state 0) where the pauldrons-off idle (state 4) is bare skin or air, above the belt.
Run after import_whole.py August --ps (and floor). python3 tools/art/august_pauldrons.py [--check out.png]"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
W, H = 180, 159
F = np.asarray(Image.open('img/bodies/August_frames.png').convert('RGBA'))
on, off = F[6:H, :W], F[6:H, 4 * W:5 * W]
o = off[..., :3].astype(int); skin = (o[..., 0] > o[..., 1]) & (o[..., 1] > o[..., 2]) & (o[..., 0] - o[..., 2] > 90)
c = on[..., :3].astype(int); plate = ((c.max(-1) - c.min(-1)) < 80) | (c @ [.3, .59, .11] < 40)  # grey-violet steel or its outline
m = (on[..., 3] > 0) & plate & ((off[..., 3] == 0) | skin); m[100:] = False  # pauldrons sit on the shoulders, well above the belt (90 before SIZE 1.35, 4 Dec)
m = ndimage.binary_opening(m, np.ones((2, 2)))
m = ndimage.binary_fill_holes(ndimage.binary_closing(m, np.ones((5, 5)), border_value=0)) & (on[..., 3] > 0)  # solid plates
lb, n = ndimage.label(m); sz = ndimage.sum(m, lb, range(1, n + 1)); cm = ndimage.center_of_mass(m, lb, range(1, n + 1)); cx = (np.nonzero(on[..., 3].any(0))[0][[0, -1]].mean())
m = np.isin(lb, [i + 1 for i in range(n) if sz[i] >= 40 and abs(cm[i][1] - cx) > 20])  # the two plates, out at the shoulders (not the beard/gorget)
P = np.asarray(Image.open('img/bodies/August.png').convert('RGBA')).copy(); p0 = P[:, :W]; p0[:] = 0; p0[m] = on[m]
print('pauldron px', m.sum(), 'parts', (sz >= 40).sum())
out = Image.fromarray(P, 'RGBA')
out.save(sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else 'img/bodies/August.png', optimize=True)
