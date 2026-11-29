"""Build the all-in-one Gemini reference sheet for a character from its exported refs (tools/art/export_refs.js):
faces on top, armoured and bare bodies below, arm pieces at the bottom. Writes art/raw/<key>_sheet_ref.png + .json.
Usage: python3 tools/art/make_sheet.py oren [dask ...]
"""
import sys, json
from PIL import Image
for low in sys.argv[1:]:
    f, a, b, r = (Image.open(f'art/raw/{low}_{n}.png') for n in ('face_ref', 'body_armoured_ref', 'body_bare_ref', 'arms_ref'))
    G = 40
    W = max(f.width, a.width + G + b.width, r.width)
    H = f.height + G + max(a.height, b.height) + G + r.height
    s = Image.new('RGB', (W, H), (255, 0, 255))
    y2 = f.height + G + max(a.height, b.height) + G
    lay = {'face': [0, 0, f.width, f.height], 'armoured': [0, f.height + G, a.width, a.height],
           'bare': [a.width + G, f.height + G, b.width, b.height], 'arms': [0, y2, r.width, r.height], 'size': [W, H]}
    for k, im in (('face', f), ('armoured', a), ('bare', b), ('arms', r)):
        s.paste(im.convert('RGB'), tuple(lay[k][:2]))
    s.save(f'art/raw/{low}_sheet_ref.png'); json.dump(lay, open(f'art/raw/{low}_sheet_ref.json', 'w'))
    print(low, (W, H))
