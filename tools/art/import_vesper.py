"""Silent (Morwen's crow, was Vesper): GPT's 8-frame sheet -> img/silent.png (8 frames of 36x30 art px in a row).
python3 tools/art/import_vesper.py ramps.json   (art/raw/vesper_gpt.png; order perch, blink, look, caw, flap1, flap2, fly1, fly2)
Birds are found as blobs on magenta (GPT's panels aren't exact); one scale for all (perch height -> PERCH_H art px);
frames 1-6 stand on FEET, the fliers sit centred. Colours snap to world ramps (Lab), per art px the commonest snapped colour,
thin dark outline pixels kept (DK)."""
import sys, json, numpy as np
from PIL import Image
from scipy import ndimage
R = json.load(open(sys.argv[1])); W, H, FEET, PERCH_H, DK = 40, 34, (20, 32), 27, .3
PAL = R['obsidian'] + R['midnight'] + R['violet'][2:5] + R['vsteel'][2:4] + R['silver'][1:5] + R['pale'][2:4]
EYEC = [int(R['violet'][5][i:i + 2], 16) for i in (1, 3, 5)]
PAL = np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] for h in PAL])
def lab(c):
  c = np.asarray(c, float) / 255; c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
  xyz = c @ np.array([[.4124, .2126, .0193], [.3576, .7152, .1192], [.1805, .0722, .9505]]) / np.array([.9505, 1, 1.089])
  f = np.where(xyz > .008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
  return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
PL = lab(PAL); DARK = PL[:, 0] < 12
# one step lighter inside each ramp (Jamil's stage is dark: the bird vanished on the chapel); the outline stays
RAMPS_USED = [R['obsidian'], R['midnight'], R['violet'][2:5], R['vsteel'][2:4], R['silver'][1:5], R['pale'][2:4]]
UP = {}
for rp in RAMPS_USED:
  for j in range(1, len(rp) - 1): UP[rp[j]] = rp[j + 1]
HEX = ['#%02x%02x%02x' % tuple(c) for c in PAL]
LIFT = np.array([[int(UP.get(h, h)[i:i + 2], 16) for i in (1, 3, 5)] for h in HEX])
a = np.asarray(Image.open('art/raw/vesper_gpt.png').convert('RGB')).astype(int)
bg = (a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 120)
bg = ndimage.binary_dilation(bg, iterations=1)  # the magenta-blended edge goes with the background
lb, n = ndimage.label(~bg); sz = ndimage.sum(~bg, lb, range(1, n + 1)); big = [i + 1 for i in np.argsort(-sz)[:8]]
sl = ndimage.find_objects(lb); boxes = sorted([(sl[i - 1], i) for i in big], key=lambda b: (b[0][0].start > a.shape[0] / 2, b[0][1].start))
k = (boxes[0][0][0].stop - boxes[0][0][0].start) / PERCH_H
lab_all = ((lab(a)[..., None, :] - PL) ** 2).sum(-1).argmin(-1)
out = Image.new('RGBA', (W * 8, H)); r = k * .45
for f, (s, i) in enumerate(boxes):
  m = lb == i; y0, y1, x0, x1 = s[0].start, s[0].stop, s[1].start, s[1].stop
  bw, bh = (x1 - x0) / k, (y1 - y0) / k
  if f < 6:  # stands on FEET: bottom on FEET y, feet centre (bottom 6% of rows) on FEET x
    rows = m[y1 - max(2, int((y1 - y0) * .06)):y1]; fx = np.nonzero(rows.any(0))[0].mean()
    ox, oy = fx - FEET[0] * k, y1 - (FEET[1] + 1) * k
  else: ox, oy = (x0 + x1) / 2 - W / 2 * k, (y0 + y1) / 2 - H / 2 * k
  o = np.zeros((H, W, 4), np.uint8)
  for Y in range(H):
    for X in range(W):
      cy, cx = oy + (Y + .5) * k, ox + (X + .5) * k
      ya, yb, xa, xb = int(max(0, cy - r)), int(cy + r) + 1, int(max(0, cx - r)), int(cx + r) + 1
      if yb <= 0 or xb <= 0 or ya >= a.shape[0] or xa >= a.shape[1]: continue
      mm = m[ya:yb, xa:xb]
      if mm.mean() < .5: continue
      bc = np.bincount(lab_all[ya:yb, xa:xb][mm], minlength=len(PAL)); v = bc.argmax()
      if not DARK[v] and (bc * DARK).sum() >= DK * mm.sum(): v = (bc * DARK).argmax()
      o[Y, X] = [*LIFT[v], 255]
      blk = a[ya:yb, xa:xb][mm]; eye = (blk[:, 0] > 150) & (blk[:, 2] > 170) & (blk[:, 1] < 170) & (blk[:, 0] < blk[:, 2])
      if eye.sum() >= 4: o[Y, X] = [*EYEC, 255]  # the violet eye, even when only a few GPT px wide
  out.paste(Image.fromarray(o), (f * W, 0))
  print(f, 'box %.1fx%.1f art px' % (bw, bh))
out.save('img/silent.png'); print('k %.2f -> img/silent.png' % k)
