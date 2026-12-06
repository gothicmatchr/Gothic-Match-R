# App icons from the game's own pixel art (6 Dec 2026): the cleave gem (sword in a gold medallion, img/gems.png cell 6) scaled in
# whole pixels (nearest) on the game's dark ground #0a080c. Writes the Android launcher icons (adaptive + legacy) and the 512 px
# Play Store icon (store/icon_512.png). Run from the repo root: python3 tools/release/icons.py
from PIL import Image, ImageDraw
import os
BG = (10, 8, 12, 255)
RES = 'app/android/app/src/main/res'
gem = Image.open('img/gems.png').convert('RGBA').crop((6 * 28, 0, 7 * 28, 28))
def place(size, scale, bg=None, round_=False):
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0) if bg is None else bg)
    if round_:
        im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); m = Image.new('L', (size, size), 0)
        ImageDraw.Draw(m).ellipse((0, 0, size - 1, size - 1), fill=255); im.paste(Image.new('RGBA', (size, size), BG), (0, 0), m)
    g = gem.resize((28 * scale, 28 * scale), Image.NEAREST); o = (size - 28 * scale) // 2
    im.alpha_composite(g, (o, o)); return im
# adaptive foreground: 108 dp canvas, the gem inside the 66 dp safe circle; legacy: 48 dp, square ground (round: a disc)
for d, fg, fs, lg, ls in [('mdpi', 108, 2, 48, 1), ('hdpi', 162, 3, 72, 2), ('xhdpi', 216, 4, 96, 3), ('xxhdpi', 324, 7, 144, 4), ('xxxhdpi', 432, 9, 192, 6)]:
    p = os.path.join(RES, 'mipmap-' + d)
    place(fg, fs).save(os.path.join(p, 'ic_launcher_foreground.png'))
    place(lg, ls, BG).save(os.path.join(p, 'ic_launcher.png'))
    place(lg, ls, round_=True).save(os.path.join(p, 'ic_launcher_round.png'))
with open(os.path.join(RES, 'values', 'ic_launcher_background.xml'), 'w') as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0A080C</color>\n</resources>\n')
os.makedirs('store', exist_ok=True)
place(512, 14, BG).convert('RGB').save('store/icon_512.png')
print('icons written')
