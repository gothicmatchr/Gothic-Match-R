"""Morwen's idle (frame 0): GPT left her image-left eye without a pupil (Jamil 3 Dec). Hand-placed iris + pupil per armour state,
in that cell's own colours, matching her other eye. Run after import_whole.py Morwen --ps (which floors the frames) and morwen_nohorns.py; coordinates are post-floor.
python3 tools/art/morwen_pupil.py"""
from PIL import Image
P = 'img/bodies/Morwen_frames.png'; W = 180
FIX = {0: {(84, 48): '342027', (85, 48): 'd38039'},   # state: {(x, y) in the cell: colour}  (3 Dec: after SIZE 1.05)
       1: {(83, 51): '342027'},
       4: {(82, 49): '3d1b2d', (92, 49): 'e89a46', (93, 49): '3d1b2d'}}
im = Image.open(P).convert('RGBA'); px = im.load()
for s, d in FIX.items():
  for (x, y), h in d.items(): px[s * W + x, y] = tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
im.save(P)
