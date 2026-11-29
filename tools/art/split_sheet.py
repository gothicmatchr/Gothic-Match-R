"""Split a generated all-in-one sheet (repainted from <key>_sheet_ref.png) back into the three parts the importers read:
art/raw/<key>_face.png, <key>_body_armoured.png, <key>_body_bare.png, each resized to its reference size. The sheet's layout
is in <key>_sheet_ref.json; a generated sheet of a different size is scaled proportionally.
Usage: python3 tools/art/split_sheet.py art/raw/oren_sheet.png oren
"""
import sys, json
from PIL import Image
src, low = sys.argv[1], sys.argv[2]
lay = json.load(open(f'art/raw/{low}_sheet_ref.json'))
import numpy as np
im = Image.open(src).convert('RGB')
ref = Image.open(f'art/raw/{low}_sheet_ref.png').convert('RGB')
sx, sy = im.width / lay['size'][0], im.height / lay['size'][1]
def bbox(img):  # the non-magenta bounding box
    a = np.asarray(img, float); m = ~((a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 120))
    ys, xs = np.where(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def fit(x, y, w, h):  # Gemini moves and rescales parts: stretch the generated part's outline onto the reference's
    g = im.crop((round(x * sx), round(y * sy), round((x + w) * sx), round((y + h) * sy)))
    r = ref.crop((x, y, x + w, y + h))
    gx0, gy0, gx1, gy1 = bbox(g); rx0, ry0, rx1, ry1 = bbox(r)
    out = Image.new('RGB', (w, h), (255, 0, 255))
    out.paste(g.crop((gx0, gy0, gx1, gy1)).resize((rx1 - rx0, ry1 - ry0), Image.LANCZOS), (rx0, ry0))
    return out
for k, name in (('face', 'face'), ('armoured', 'body_armoured'), ('bare', 'body_bare'), ('arms', 'arms')):
    if k not in lay: continue
    x, y, w, h = lay[k]
    if k == 'face':  # three panels (from the face reference's json)
        fm = json.load(open(f'art/raw/{low}_face_ref.json')); pw = fm['crop'][2] * fm['scale']; gap = fm['gap']
        part = Image.new('RGB', (w, h), (255, 0, 255))
        for p in range(3): part.paste(fit(x + p * (pw + gap), y, pw, h), (p * (pw + gap), 0))
    else:
        part = fit(x, y, w, h)
    part.save(f'art/raw/{low}_{name}.png')
    print(f'art/raw/{low}_{name}.png', (w, h))
