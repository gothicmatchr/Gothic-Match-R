"""Morwen without the hood's horns (Jamil 3 Dec). Run after import_whole.py Morwen: in the hooded states (0, 1) of every frame,
horn pixels (gold/tan or grey-brown, not the magenta hood) in a band at the top of the figure that reach the open air are grown
2 px through anything not magenta (their outline), removed, then specks and 1-2 px stubs left on the hood's edge go and the hood's
edge where a horn sat gets the dark outline back. python3 tools/art/morwen_nohorns.py [--check out.png]"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
K3 = np.ones((3, 3))
def clean(c, o, whole=True):
    """c: int RGBA cell (read), o: uint8 view (written). whole=False for a piece cell (fragments, no speck pass)."""
    r, g, b = c[..., 0], c[..., 1], c[..., 2]; lum = c[..., :3] @ [.3, .59, .11]
    op = c[..., 3] > 0; top = np.nonzero(op.any(1))[0][0]; band = np.zeros_like(op); band[top:top + 18] = True
    mag = op & (r > g + 40) & (b > g + 20)
    dark = op & (lum < 40)
    gold = op & (r > g) & (g - b > 30) & (r > 110)
    grey = op & (r > b) & (np.abs(r - b) < 40) & (lum > 50) & (lum < 110) & (r - g < 45)
    near_air = ndimage.binary_dilation(~op, K3)
    seed = band & (gold | grey); lb, n = ndimage.label(seed, K3); horn = np.zeros_like(op)
    for i in range(1, n + 1):
      m = lb == i
      if (m & near_air).any() and m.sum() < 80: horn |= m
    gone = horn.copy()
    for _ in range(2): gone |= ndimage.binary_dilation(gone, K3) & band & op & ~mag
    keep = op & ~gone
    # specks cut off from the figure, and stubs on the edge (<= 2 neighbours), near where a horn was
    hz = ndimage.binary_dilation(gone, K3, iterations=3)
    if whole:
      lb, n = ndimage.label(keep, K3); big = np.argmax(np.bincount(lb.ravel())[1:]) + 1
      sp = keep & (lb != big) & band; gone |= sp; keep &= ~sp
    for _ in range(3):
      nb = ndimage.convolve(keep.astype(int), K3, mode='constant') - keep
      stray = keep & hz & band & (nb <= 2); gone |= stray; keep &= ~stray
    o[gone] = 0
    edge = keep & ~dark & ndimage.binary_dilation(gone, K3) & ndimage.binary_dilation(~keep, K3)
    o[edge] = [20, 17, 20, 255]
# whole frames: hooded states 0, 1 of every frame; piece sheet Morwen.png (hit shapes, rim): pieces 0 (hood) and 1
for P, W, H, cells, whole in (('img/bodies/Morwen_frames.png', 180, 159, [(f, s) for f in range(6) for s in (0, 1)], True),
                              ('img/bodies/Morwen.png', 180, 153, [(0, 0), (0, 1)], False)):
  im = np.asarray(Image.open(P).convert('RGBA')).copy(); a = im.astype(int)
  for f, s in cells: clean(a[f * H:(f + 1) * H, s * W:(s + 1) * W], im[f * H:(f + 1) * H, s * W:(s + 1) * W], whole)
  out = Image.fromarray(im)
  if '--check' in sys.argv: out.save(sys.argv[sys.argv.index('--check') + 1].replace('.png', '_' + P.split('/')[-1]))
  else: out.save(P)
