"""Import GPT's cathedral nave (art/raw/cathedral_gpt.png) into img/bg/cathedral.png: 256 x 300, box-averaged, palette-snapped.
Usage: python3 tools/art/import_cathedral.py ramps.json
"""
import sys, json
import numpy as np
from PIL import Image
ramps = json.load(open(sys.argv[1]))
P = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for k in ramps for c in ramps[k]], float)
rm = np.asarray(Image.open('art/raw/cathedral_gpt.png').convert('RGB').resize((256, 300), Image.BOX), float)
idx = ((rm[:, :, None, :] - P[None, None]) ** 2).sum(-1).argmin(-1)
Image.fromarray(P[idx].astype(np.uint8)).save('img/bg/cathedral.png'); print('cathedral 256 300')
