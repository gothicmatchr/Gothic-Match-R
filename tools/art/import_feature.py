"""Import GPT's Play Store feature graphic (art/raw/feature_gpt.png) into store/feature_graphic.png: 1024x500.
Cropped evenly to 256:125 (never stretched), box-averaged to 256x125 art pixels, snapped to the palette, then each
art pixel drawn as a clean 4x4 block. Usage: python3 tools/art/import_feature.py ramps.json
"""
import sys, json
import numpy as np
from PIL import Image
ramps = json.load(open(sys.argv[1]))
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ramps for c in ramps[k]], float)
im = Image.open('art/raw/feature_gpt.png').convert('RGB'); w, h = im.size; t = 256 / 125
if w / h > t: nw = round(h * t); im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
else: nh = round(w / t); im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
a = np.asarray(im.resize((256, 125), Image.BOX), float)
out = P[((a[:, :, None] - P[None, None]) ** 2).sum(-1).argmin(-1)].astype(np.uint8)
Image.fromarray(out).resize((1024, 500), Image.NEAREST).save('store/feature_graphic.png'); print('feature 1024 500')
