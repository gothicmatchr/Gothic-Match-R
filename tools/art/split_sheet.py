"""Split a generated all-in-one sheet (repainted from <key>_sheet_ref.png) back into the three parts the importers read:
art/raw/<key>_face.png, <key>_body_armoured.png, <key>_body_bare.png, each resized to its reference size. The sheet's layout
is in <key>_sheet_ref.json; a generated sheet of a different size is scaled proportionally.
Usage: python3 tools/art/split_sheet.py art/raw/oren_sheet.png oren
"""
import sys, json
from PIL import Image
src, low = sys.argv[1], sys.argv[2]
lay = json.load(open(f'art/raw/{low}_sheet_ref.json'))
im = Image.open(src).convert('RGB')
sx, sy = im.width / lay['size'][0], im.height / lay['size'][1]
for k, name in (('face', 'face'), ('armoured', 'body_armoured'), ('bare', 'body_bare')):
    x, y, w, h = lay[k]
    part = im.crop((round(x * sx), round(y * sy), round((x + w) * sx), round((y + h) * sy))).resize((w, h), Image.NEAREST)
    part.save(f'art/raw/{low}_{name}.png')
    print(f'art/raw/{low}_{name}.png', (w, h))
