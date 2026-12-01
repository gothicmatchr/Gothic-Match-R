"""Varro (Jamil, Dec 2026): his green tunic sleeves become the dark wool of his plain coat, and the gold trim on sleeves
and bracers becomes plain leather (no adornments). Palette swap only on img/bodies/Varro_arms.png, so the re-gripped
fists and the dagger (its brass guard sits below y 165) stay as they are. Run once; re-running is harmless."""
from PIL import Image
import numpy as np
P = 'img/bodies/Varro_arms.png'
h = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
GREEN = ['#12241f', '#1e3a36', '#2f5e55', '#4f8a7a', '#8cc0aa']
WOOL = ['#141018', '#1f1a24', '#2c2533', '#3d3445', '#544a5c']
GOLD = ['#2a1c0a', '#3a2a10', '#6b4e1e', '#a07a32', '#c9a24a', '#e8d08a', '#fff2c4']
LEATHER = ['#1a100c', '#2a1a12', '#4a3020', '#6e4a30', '#9a6a44', '#c4945e', '#c4945e']
a = np.array(Image.open(P).convert('RGBA'))
for src, dst, ymax in ((GREEN, WOOL, a.shape[0]), (GOLD, LEATHER, 165)):
    for s, d in zip(src, dst):
        m = (a[:ymax, :, :3] == h(s)).all(-1) & (a[:ymax, :, 3] > 0)
        a[:ymax][m, :3] = h(d)
Image.fromarray(a).save(P)
