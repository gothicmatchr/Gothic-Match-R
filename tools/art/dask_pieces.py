"""Dask's piece shapes (img/bodies/Dask.png: the slingshot's hit shapes). GPT's mail repeats its pattern between replies, so
import_whole's diff took in the shamshir, the hauberk under the cape and specks. Here: 0 mail cape = what changes at the
shoulders (rows 50-96), 1 coif = its largest part, 2 mail skirt = the waist band (belt down), 3 hauberk = the diff minus the
blade side. Run after import_whole.py ramps.json Dask --ps. python3 tools/art/dask_pieces.py [--check out.png]"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
W, H = 180, 159
F = np.asarray(Image.open('img/bodies/Dask_frames.png').convert('RGBA'))
S = [F[6:H, i * W:(i + 1) * W] for i in range(5)]
P = np.asarray(Image.open('img/bodies/Dask.png').convert('RGBA')).copy()
old = [P[:, i * W:(i + 1) * W][..., 3] > 0 for i in range(4)]
rows, cols = np.arange(H - 6)[:, None], np.arange(W)[None, :]
def biggest(m):
  lb, n = ndimage.label(m)
  return lb == (np.bincount(lb.ravel())[1:].argmax() + 1) if n else m
def solid(m, a): return ndimage.binary_fill_holes(ndimage.binary_closing(m, np.ones((5, 5)), border_value=0)) & (a[..., 3] > 0)
dif = lambda a, b: (a[..., 3] > 0) & ((b[..., 3] == 0) | (np.abs(a[..., :3].astype(int) - b[..., :3].astype(int)).sum(-1) > 90))
m0 = biggest(solid(dif(S[0], S[1]) & (rows >= 50) & (rows <= 96) & (cols >= 38), S[0]))
c0 = S[0][..., :3].astype(int); gold = (S[0][..., 3] > 0) & (c0[..., 0] > 190) & (c0[..., 2] < 100) & (rows >= 50) & (rows <= 100)
low = np.where(gold.any(0), (H - 7) - np.argmax(gold[::-1], 0), -1)  # the cape's scalloped gold edge, per column
m0 = biggest(m0 & (rows <= low[None, :]) & (cols >= 46))
m1 = biggest(old[1])
m2 = (S[2][..., 3] > 0) & (rows >= 138) & (cols >= 46) & (cols <= 140)
m3 = biggest(old[3] & (cols >= 46))
for i, (m, a) in enumerate([(m0, S[0]), (m1, S[1]), (m2, S[2]), (m3, S[3])]):
  c = P[:, i * W:(i + 1) * W]; c[:] = 0; c[m] = a[m]; print('piece', i, m.sum())
Image.fromarray(P, 'RGBA').save(sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else 'img/bodies/Dask.png', optimize=True)
