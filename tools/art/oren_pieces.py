"""Oren's piece shapes (img/bodies/Oren.png: hit shapes + gold "current piece" rim). GPT shifts the figure a little between replies,
so import_whole's diff took in coat, collar and sword. Here each piece = what changes from idle state i to state i+1 (frame 0),
in that piece's own material and band, closed, filled, small bits dropped.
Run after import_whole.py ramps.json Oren --ps. python3 tools/art/oren_pieces.py [--check out.png]"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
W, H = 180, 159
F = np.asarray(Image.open('img/bodies/Oren_frames.png').convert('RGBA'))
S = [F[6:H, i * W:(i + 1) * W] for i in range(5)]
def rgb(a): return a[..., :3].astype(int)
def bronze(a): c = rgb(a); return (c[..., 0] > c[..., 1]) & (c[..., 1] >= c[..., 2]) & (c[..., 0] - c[..., 2] > 70) & (c[..., 0] > 110)
def changed(a, b): return (a[..., 3] > 0) & ((b[..., 3] == 0) | (np.abs(rgb(a) - rgb(b)).sum(-1) > 90))
def solid(m, a, k=5, minpx=40, keep=None, op=2):
    m = ndimage.binary_opening(m, np.ones((op, op)))  # op 3 drops the coat's thin gold trim
    m = ndimage.binary_fill_holes(ndimage.binary_closing(m, np.ones((k, k)), border_value=0)) & (a[..., 3] > 0)
    lb, n = ndimage.label(m); sz = ndimage.sum(m, lb, range(1, n + 1)); cm = ndimage.center_of_mass(m, lb, range(1, n + 1))
    ids = [i + 1 for i in range(n) if sz[i] >= minpx and (keep is None or keep(cm[i]))]
    return np.isin(lb, ids)
cx = np.nonzero(S[0][..., 3].any(0))[0][[0, -1]].mean()
rows = np.arange(H - 6)[:, None]
def metal(a): c = rgb(a); return (a[..., 3] > 0) & (c[..., 0] - c[..., 2] > 100) & (c @ [.3, .59, .11] < 175)
def lost(a, b): return metal(a) & ~metal(b)                               # bronze here, something else in the next state
def skin(a): c = rgb(a); return (c[..., 0] > 150) & (c[..., 0] - c[..., 2] > 50) & (c[..., 1] > 90)
def hat(a): c = rgb(a); return (a[..., 3] > 0) & (c @ [.3, .59, .11] < 110) & (c[..., 2] >= c[..., 1] - 6)
def dark(a): c = rgb(a); return (a[..., 3] > 0) & (c @ [.3, .59, .11] < 75)
m0 = solid(lost(S[0], S[1]) & (rows < 95), S[0], keep=lambda c: abs(c[1] - cx) > 25)   # pauldrons, out at the shoulders
m1 = solid(changed(S[1], S[2]) & (rows < 48), S[1], minpx=80) & ~skin(S[1])
sk = skin(S[1]) & (rows < 48); top = np.where(sk.any(0), sk.argmax(0), 999)
m1 &= rows < top[None, :] - 1                                                                                # nothing at or below the face in each column
m1 = solid(m1, S[1], k=3, minpx=80)                                               # hat
cols = np.abs(np.arange(W) - cx)[None, :] < 28                                                               # the torso, clear of the cutlass
m3 = solid(changed(S[3], S[4]) & bronze(S[3]) & cols & (rows > 50), S[3], keep=lambda c: abs(c[1] - cx) < 30)  # breastplate
xs = np.nonzero(m3.any(0))[0]; band = np.zeros_like(m3); band[:, xs[0] - 2:xs[-1] + 3] = True
m2 = solid(lost(S[2], S[3]) & band & (rows > 112), S[2], keep=lambda c: abs(c[1] - cx) < 30)               # waist plates, within the breastplate's width
P = np.zeros((H - 6, 4 * W, 4), np.uint8)
for i, (m, a) in enumerate([(m0, S[0]), (m1, S[1]), (m2, S[2]), (m3, S[3])]):
    P[:, i * W:(i + 1) * W][m] = a[m]; print('piece', i, m.sum())
Image.fromarray(P, 'RGBA').save(sys.argv[sys.argv.index('--check') + 1] if '--check' in sys.argv else 'img/bodies/Oren.png', optimize=True)
