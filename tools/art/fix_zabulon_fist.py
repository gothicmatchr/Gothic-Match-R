"""Zabulon's sickle hand (GPT painted the fist mirrored, thumb on the wrong side): mirror the fist rows of the rF piece in
img/bodies/Zabulon_arms.png about the sickle's handle, leaving the bracer and blade as painted. Run after import_all.py.
Usage: python3 tools/art/fix_zabulon_fist.py
"""
from PIL import Image
p = 'img/bodies/Zabulon_arms.png'
im = Image.open(p).convert('RGBA'); a = im.load(); src = im.copy().load()
Y0, Y1, X0, X1, CX = 217, 237, 795, 823, 809  # fist rows, columns and the handle's centre column (rF piece)
for y in range(Y0, Y1 + 1):
    for x in range(X0, X1 + 1): a[x, y] = (0, 0, 0, 0)
    for x in range(X0, X1 + 1):
        m = 2 * CX - x
        if X0 - 4 <= m <= X1 + 4 and src[m, y][3]: a[x, y] = src[m, y]
im.save(p); print('fist mirrored')
