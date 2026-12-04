"""Miguel's piece shapes (img/bodies/Miguel.png: the slingshot's hit shapes). Scaled up from the head top (SIZE 1.3), his
cuera's skirt mostly falls below the stage, and GPT redrew the doublet between replies, so import_whole's diff took the whole chest
into piece 2 and the cloak/sleeves into piece 3. Here: 2 cuera skirt = the waist band from the belt down (rows >= BELT, torso cols),
3 cuera chest = the brown leather of state 3 between the shoulders (row 64) and the belt (no cream shirt, no red cloak), its largest part, closed.
Run after import_whole.py ramps.json Miguel --ps and clean_strays.py. python3 tools/art/miguel_pieces.py [--check out.png]"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
W, H, BELT = 180, 159, 136
F = np.asarray(Image.open('img/bodies/Miguel_frames.png').convert('RGBA'))
S = [F[6:H, i * W:(i + 1) * W] for i in range(5)]
P = np.asarray(Image.open('img/bodies/Miguel.png').convert('RGBA')).copy()
rows, cols = np.arange(H - 6)[:, None], np.arange(W)[None, :]
c3 = S[3][..., :3].astype(int); L3 = c3 @ [.3, .59, .11]
leather = (S[3][..., 3] > 0) & (c3[..., 0] >= c3[..., 1]) & (c3[..., 1] >= c3[..., 2]) & (L3 < 150) & (c3[..., 0] - c3[..., 1] < 80)
m = ndimage.binary_closing(leather & (rows >= 64) & (rows < BELT) & (cols >= 50) & (cols <= 135), np.ones((4, 4)))
lb, n = ndimage.label(m); m3 = ndimage.binary_fill_holes(lb == np.bincount(lb.ravel())[1:].argmax() + 1) & (S[3][..., 3] > 0)
m2 = (S[2][..., 3] > 0) & (rows >= BELT) & (cols >= 55) & (cols <= 130)
for i, (mk, a) in ((2, (m2, S[2])), (3, (m3, S[3]))):
  c = P[:, i * W:(i + 1) * W]; c[:] = 0; c[mk] = a[mk]; print('piece', i, mk.sum())
Image.fromarray(P, 'RGBA').save(sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else 'img/bodies/Miguel.png', optimize=True)
