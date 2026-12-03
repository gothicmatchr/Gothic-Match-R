"""Morwen's idle (frame 0): GPT left her image-left eye without a pupil (Jamil 3 Dec). Hand-placed iris + pupil per armour state,
in that cell's own colours, matching her other eye. Run after import_whole.py Morwen --ps (which floors the frames) and morwen_nohorns.py; coordinates are post-floor.
python3 tools/art/morwen_pupil.py"""
from PIL import Image
P = 'img/bodies/Morwen_frames.png'; W = 180
FIX = {0: {(83, 57): '9f5330', (84, 57): '342027'},   # state: {(x, y) in the cell: colour}
       1: {(83, 57): '342027'},
       4: {(84, 53): 'd38039', (85, 53): '342027'}}
im = Image.open(P).convert('RGBA'); px = im.load()
for s, d in FIX.items():
  for (x, y), h in d.items(): px[s * W + x, y] = tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
im.save(P)
