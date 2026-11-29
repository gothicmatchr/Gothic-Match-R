"""Strip hood/helm leftovers from an imported face (img/faces/<Key>.png, 3 panels) so it sits seamlessly on the bare head
of img/bodies/<Key>_base.png once the helm breaks: drops pixels outside the head, grey/blue cloth (skin is always red > blue),
and peels the dark rim (hood shadow, the old helm outline) wherever it is darker than the head underneath.
Usage: python3 tools/art/clean_face.py Jack [peel=2]
Applied to every imported face except Gang (his hood shadow across the eyes was lifted separately: pixels much darker than the bare head, above the mouth) and Morwen (pale bluish skin trips the cloth test)."""
import sys, re, json, numpy as np
from PIL import Image
key = sys.argv[1]; peel = int(sys.argv[2]) if len(sys.argv) > 2 else 2
man = json.loads(re.search(r'ART_IMPORTED=(\{.*?\});', open('js/art_manifest.js').read()).group(1))
X, Y, W, H = man[key]['face']
f = np.array(Image.open(f'img/faces/{key}.png').convert('RGBA')); base = np.array(Image.open(f'img/bodies/{key}_base.png').convert('RGBA'))
bm = base[Y:Y + H, X:X + W, 3] > 0
lum = lambda p: .3 * p[..., 0] + .59 * p[..., 1] + .11 * p[..., 2]
bl = lum(base[Y:Y + H, X:X + W].astype(float))
for i in range(3):
    p = f[:, i * W:(i + 1) * W]; p[~bm] = 0
    r, g, b = [p[..., k].astype(int) for k in range(3)]
    p[((abs(r - g) < 22) & (abs(g - b) < 22)) | (b > r)] = 0
    for _ in range(peel):
        op = p[..., 3] > 0; edge = op & ~(np.roll(op, 1, 0) & np.roll(op, -1, 0) & np.roll(op, 1, 1) & np.roll(op, -1, 1))
        p[edge & ((lum(p) < 70) | (lum(p) < bl - 25))] = 0
    op = p[..., 3] > 0; nb = sum(np.roll(np.roll(op, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) - op; p[op & (nb < 3)] = 0
Image.fromarray(f).save(f'img/faces/{key}.png', optimize=True); print(f'img/faces/{key}.png cleaned')
