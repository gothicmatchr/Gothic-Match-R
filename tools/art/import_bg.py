"""Import a GPT backdrop (art/raw/<name>_gpt.png) into img/bg/<name>.png: 256 x 300, box-averaged, palette-snapped.
Usage: python3 tools/art/import_bg.py <name> ramps.json
"""
import sys, json
import numpy as np
from PIL import Image
name, ramps = sys.argv[1], json.load(open(sys.argv[2]))
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ramps for c in ramps[k]], float)
rm = np.asarray(Image.open(f'art/raw/{name}_gpt.png').convert('RGB').resize((256, 300), Image.BOX), float)
idx = ((rm[:, :, None, :] - P[None, None]) ** 2).sum(-1).argmin(-1)
Image.fromarray(P[idx].astype(np.uint8)).save(f'img/bg/{name}.png'); print(name, '256 300')
