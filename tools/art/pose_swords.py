#!/usr/bin/env python3
"""Swords drawn into the pose frames (Jamil 2 Dec 2026: GPT paints empty fists; the blade is placed by hand per frame, never
rotated at runtime). Run after import_poses.py. Per frame: where the blade leaves the fist, its direction (deg, 0 = right,
-90 = up), length, half-width, and the guard. A blade pointing at the viewer (the stab) is drawn foreshortened: wide and
short, the guard across the fist in front of it.
Usage: python3 tools/art/pose_swords.py ramps.json Isolde"""
import json, sys, math
import numpy as np
from PIL import Image
R = json.load(open(sys.argv[1])); KEY = sys.argv[2]; W, H = 180, 159
rgb = lambda h: [int(h[i:i+2], 16) for i in (1, 3, 5)] + [255]
# (x, y) where the blade leaves the fist, angle, length, half-width at the base, guard half-length, pommel (x, y) or None
SW = {'Isolde': {'ramp': 'violet', 'guard': 'gold', 'frames': [
  ((80, 139), -100, 38, 2.4, 5, (84, 152)),   # rest: fist across the lower chest, blade up toward the far shoulder
  ((129, 86), -86, 40, 2.4, 5, None),         # guard: blade upright from the fist by her shoulder
  ((113, 70), 100, 9, 3, 5, None),          # pulled back: point aimed at the viewer, foreshortened (down-left pointed at her face)
  ((99, 135), 96, 13, 4.5, 8, None),       # stab: at the viewer, short and wide, the guard across the knuckles
  ((84, 105), -130, 26, 2.4, 5, None),      # cross load: fist at the far shoulder, blade back past it
  ((160, 150), -8, 24, 2.4, 5, None),       # cross cut: the blade out to the side, the cut passed
  ((121, 139), -95, 9, 3, 5, None),         # low coil: point toward the viewer, foreshortened
  ((98, 110), -90, 11, 4, 7, None)          # rising thrust: at the viewer from the thumb side
  ],'bare': {2: (118, 86), 3: (98, 134), 4: (78, 109), 5: (145, 149), 6: (109, 139), 7: (87, 115)}}}  # GPT drew the pulled-back fist lower in the sheet without pauldrons; stab fists lifted by import_poses LIFT
S = SW[KEY]; BL = [rgb(h) for h in R[S['ramp']]]; GD = [rgb(h) for h in R[S['guard']]]; OUT = rgb(R['obsidian'][0])
im = np.array(Image.open(f'img/bodies/{KEY}_poses.png').convert('RGBA'))
def put(f, x, y, c):
  x, y = int(round(x)), int(round(y))
  if 0 <= x < W and 0 <= y < H: f[y, x] = c
def sword(f, x0, y0, ang, L, hw, gl, pom):
  a = math.radians(ang); dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx
  # outline first (a pixel wider all round), then the blade: light edge toward the upper left, dark edge away, fuller down the middle
  for pas in (0, 1):
    for t in np.arange(0, L + 1, .5):
      w = hw * (1 - max(0, t - L * .7) / (L * .3 + 1e-6))  # tapers over the last 30% to the point
      for s in np.arange(-w - (1 if pas == 0 else 0), w + (1 if pas == 0 else 0) + .01, .5):
        px, py = x0 + dx * t + nx * s, y0 + dy * t + ny * s
        if pas == 0: put(f, px, py, OUT); continue
        lit = (nx * s * -1 + ny * s * -1) > 0  # the side facing the upper-left light
        c = BL[5] if lit and abs(s) > w * .4 else BL[2] if abs(s) > w * .4 else BL[4] if abs(s) < .5 and t < L * .8 else BL[3]
        put(f, px, py, c)
  # the guard: a bar across the blade's root
  for pas in (0, 1):
    for s in np.arange(-gl - (1 if pas == 0 else 0), gl + (1 if pas == 0 else 0) + .01, .5):
      for u in ((-1.5, -.5, .5) if pas == 0 else (-.5, 0)):
        put(f, x0 + nx * s - dx * (1.5 + u), y0 + ny * s - dy * (1.5 + u), OUT if pas == 0 else (GD[4] if s < 0 else GD[3]))
  if pom:
    for ox, oy, c in ((0, 0, GD[3]), (1, 0, GD[2]), (0, 1, GD[2]), (1, 1, GD[1])): put(f, pom[0] + ox, pom[1] + oy, c)
for r in (0, 1):
  for i, spec in enumerate(S['frames']):
    f = im[r * H:(r + 1) * H, i * W:(i + 1) * W]; at = S.get('bare', {}).get(i, spec[0]) if r else spec[0]; sword(f, *at, *spec[1:])
Image.fromarray(im, 'RGBA').save(f'img/bodies/{KEY}_poses.png', optimize=True); print('swords drawn into img/bodies/%s_poses.png' % KEY)
