"""Import GPT's title key art (art/raw/title_gpt.png, 9:16, title lettering painted in) into img/title.png:
360x640 art pixels (js/title.js draws it at a whole-number scale), box-averaged and snapped to the palette.
Usage: python3 tools/art/import_title.py ramps.json
"""
import sys, json
import numpy as np
from PIL import Image
ramps = json.load(open(sys.argv[1]))
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ramps for c in ramps[k]], float)
a = np.asarray(Image.open('art/raw/title_gpt.png').convert('RGB').resize((360, 640), Image.BOX), float)
out = P[((a[:, :, None] - P[None, None]) ** 2).sum(-1).argmin(-1)].astype(np.uint8)
# GPT painted the crescent lit on the LEFT (waning); the journey starts on a waxing moon lit on the RIGHT: mirror its box.
x0, x1, y0, y1 = 25, 51, 159, 188
m, k = out[y0:y1, x0:x1][:, ::-1].copy(), 24  # ...and moved k px right: tall phones crop ~32 px off each side
out[y0:y1, x0:x0 + k] = out[y0:y1, x0 - k:x0]  # the spot it leaves takes the sky just left of it
out[y0:y1, x0 + k:x1 + k] = m
Image.fromarray(out).save('img/title.png'); print('title 360 640')
