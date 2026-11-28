"""Paints the title screen key art offline (python3 tools/art/title_art.py ENVOY.png RAMPS.json) -> img/title.png.
A night scene in the game's palette only: violet cloud banks under a full moon, a vast cathedral-castle on a crag across
the bay (towers, spires, dozens of lit windows, a glowing rose window, two waterfalls), mist on the water, a stone
balustrade in the foreground and the Envoy from behind looking out (the game's own Envoy sprite). Painted on a 360x640
art-pixel grid and saved at that size; js/title.js draws it at a whole-number scale so every art pixel stays crisp."""
import sys, json, math, random
import numpy as np
from PIL import Image

W, H, SCALE = 360, 640, 3
envoy_png, ramps_json = sys.argv[1], sys.argv[2]
R = json.load(open(ramps_json))
hexrgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
PAL = [hexrgb(c) for k in ('obsidian', 'midnight', 'moon', 'violet', 'gold', 'oxblood', 'silver', 'bone', 'rose', 'leather') for c in R[k]]
C = {k: [hexrgb(c) for c in v] for k, v in R.items()}
img = np.zeros((H, W, 3), float)
rnd = random.Random(12)
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16

def lerp(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))
def put(x, y, c):
    if 0 <= x < W and 0 <= y < H: img[y, x] = c
def rect(x0, y0, w, h, c):
    for y in range(max(0, y0), min(H, y0 + h)):
        for x in range(max(0, x0), min(W, x0 + w)): img[y, x] = c

# value noise for clouds and mist
def noise(seed, sx, sy):
    rr = random.Random(seed); g = {}
    def v(ix, iy):
        if (ix, iy) not in g: g[(ix, iy)] = rr.random()
        return g[(ix, iy)]
    def f(x, y):
        x, y = x / sx, y / sy; ix, iy = int(math.floor(x)), int(math.floor(y)); fx, fy = x - ix, y - iy
        fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
        a = v(ix, iy) + (v(ix + 1, iy) - v(ix, iy)) * fx; b = v(ix, iy + 1) + (v(ix + 1, iy + 1) - v(ix, iy + 1)) * fx
        return a + (b - a) * fy
    return f
n1, n2, n3 = noise(1, 60, 18), noise(2, 25, 9), noise(3, 10, 5)
fbm = lambda x, y: n1(x, y) * .55 + n2(x, y) * .3 + n3(x, y) * .15

HZ = 420                     # the waterline
MX, MY, MR = 262, 120, 46    # the moon
# sky: deep obsidian at the top, violet towards the horizon; cloud banks lit from the moon
sky = [C['obsidian'][0], C['violet'][0], C['violet'][1], C['midnight'][1], C['violet'][2]]
for y in range(HZ):
    for x in range(W):
        t = y / HZ; edges = (.18, .45, .75); base = 0 if t < .18 else 1 if t < .45 else 2 if t < .75 else 3
        for i, e in enumerate(edges):                                               # dither across each colour step
            if abs(t - e) < .06 and BAYER[y % 4, x % 4] < .5 + (t - e) / .12: base = i
        c = sky[base]
        cl = fbm(x + y * .4, y)
        band = math.exp(-((y - 260) / 90) ** 2) + .6 * math.exp(-((y - 150) / 60) ** 2)
        d = math.hypot(x - MX, (y - MY) * 1.2)
        glow = max(0, 1 - d / 150)
        v = cl * band * 1.4 + glow * .5
        if v > .75: c = C['violet'][3] if glow > .35 else C['violet'][2]
        elif v > .58: c = C['violet'][2] if BAYER[y % 4, x % 4] < (v - .58) * 6 else sky[base]
        if v > .9 and glow > .3: c = C['moon'][0]
        img[y, x] = c
for _ in range(220):  # stars in the clear sky
    x, y = rnd.randrange(W), rnd.randrange(int(HZ * .6))
    if fbm(x + y * .4, y) * (math.exp(-((y - 260) / 90) ** 2) + .6 * math.exp(-((y - 150) / 60) ** 2)) < .3: put(x, y, C['moon'][rnd.choice([0, 0, 1, 3])])
# the moon, with a dithered halo and craters
for y in range(MY - MR - 22, MY + MR + 22):
    for x in range(MX - MR - 22, MX + MR + 22):
        d = math.hypot(x - MX, y - MY)
        if d <= MR:
            t = (x - MX + y - MY) / (2 * MR)
            c = C['moon'][3] if t < -.25 else C['moon'][2] if t < .35 or BAYER[y % 4, x % 4] > (t - .35) * 2 else C['moon'][1]
            put(x, y, c)
        elif d < MR + 20 and BAYER[y % 4, x % 4] < (1 - (d - MR) / 20) * .5: put(x, y, C['violet'][3])
for (a, b, r) in [(-14, -10, 9), (12, 14, 6), (18, -18, 5), (-6, 20, 4), (-24, 8, 3)]:
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if x * x + y * y <= r * r: put(MX + a + x, MY + b + y, C['moon'][1] if x + y > 0 else C['moon'][2])
# distant hills on the far shore
for x in range(W):
    top = int(HZ - 18 - 10 * math.sin(x / 40) - 6 * math.sin(x / 13))
    for y in range(top, HZ): img[y, x] = C['obsidian'][1] if (x + y) % 7 else C['midnight'][0]
# the crag the cathedral stands on (right side), with two waterfalls
CR0 = 150
for x in range(CR0, W):
    top = int(330 + 18 * math.sin((x - CR0) / 30) - (x - CR0) * .05)
    for y in range(top, HZ + 20):
        lit = (x - MX) < 0 and y < top + 6
        img[y, x] = C['obsidian'][2] if lit else C['obsidian'][1] if (x * 3 + y) % 11 else C['obsidian'][0]
for wx in (205, 300):
    for y in range(338, HZ + 18):
        for dx in range(-3, 4):
            put(wx + dx + int(2 * math.sin(y / 9)), y, C['moon'][2] if (y + dx * 3) % 5 else C['moon'][3] if abs(dx) < 2 else C['midnight'][3])
# the cathedral-castle: towers with conical spires, lit windows, a central great spire and a rose window
def tower(cx, base, w, h, spire):
    rect(cx - w // 2, base - h, w, h, C['obsidian'][1])
    for y in range(base - h, base):                                                 # stone courses, the side facing the moon lighter
        for x in range(cx - w // 2, cx + w // 2):
            side = (x - cx) / max(1, w / 2)
            if side < -.2 and BAYER[y % 4, x % 4] < .45: put(x, y, C['violet'][0])
            if (y - base) % 7 == 0 and x % 2 == 0: put(x, y, C['obsidian'][0])
    rect(cx - w // 2, base - h, 1, h, C['violet'][1])                               # moonlit edge
    for x in range(cx - w // 2, cx + w // 2 + 1, 3): rect(x, base - h - 2, 2, 2, C['obsidian'][1])  # battlements
    for i in range(spire):
        hw = max(0, int((w // 2 + 1) * (1 - i / spire)))
        rect(cx - hw, base - h - i, 2 * hw + 1, 1, C['obsidian'][1])
        if i % 3 == 0 and hw > 0: put(cx - hw, base - h - i, C['violet'][1])
    put(cx, base - h - spire - 1, C['gold'][4])
    for wy in range(base - h + 6, base - 6, 9):
        for wx in range(cx - w // 2 + 2, cx + w // 2 - 1, 4):
            if rnd.random() < .55:
                rect(wx, wy, 1, 3, C['gold'][rnd.choice([3, 4, 5])])
towers = [(170, 345, 14, 70, 26), (192, 340, 18, 105, 34), (215, 338, 16, 85, 30), (238, 335, 22, 140, 50),
          (262, 335, 26, 175, 70), (288, 336, 22, 130, 46), (310, 338, 16, 95, 34), (332, 342, 18, 75, 28), (350, 345, 12, 55, 22),
          (226, 336, 10, 60, 20), (276, 336, 10, 70, 24), (300, 337, 10, 58, 20)]
for t in sorted(towers, key=lambda t: t[3]): tower(*t)
rect(165, 300, 190, 42, C['obsidian'][1])                                           # the long nave between the towers
for wx in range(170, 352, 6):
    if rnd.random() < .7: rect(wx, 312, 2, 5, C['gold'][rnd.choice([3, 4])])
    if rnd.random() < .5: rect(wx, 326, 2, 4, C['gold'][3])
for y in range(-9, 10):                                                             # the rose window on the great tower
    for x in range(-9, 10):
        d = math.hypot(x, y)
        if d <= 9: put(262 + x, 205 + y, C['gold'][5] if d < 2.5 else C['oxblood'][4] if (int(math.degrees(math.atan2(y, x)) // 30) % 2 and d < 7) else C['gold'][3] if d < 8 else C['gold'][2])
# the bay: dark water, the moon's broken path, the castle's lights trembling on it, a band of mist
for y in range(HZ, H):
    for x in range(W):
        t = (y - HZ) / (H - HZ)
        img[y, x] = C['midnight'][0] if BAYER[y % 4, x % 4] > t * .8 else C['obsidian'][0]
for y in range(HZ + 2, 560, 2):
    w = int(6 + (y - HZ) * .35)
    for x in range(MX - w, MX + w):
        if rnd.random() < .22: put(x, y, C['moon'][rnd.choice([0, 1])] if abs(x - MX) < w * .5 else C['midnight'][3])
for y in range(HZ + 2, HZ + 40, 2):
    for x in range(170, 352):
        if rnd.random() < .04: put(x, y, C['gold'][3])
for y in range(HZ - 6, HZ + 22):
    for x in range(W):
        if fbm(x * 2, y * 3) > .62 and BAYER[y % 4, x % 4] < .5: put(x, y, C['violet'][2] if y < HZ + 6 else C['midnight'][2])
# foreground: a stone balustrade across the bottom, with turned balusters, and a dark tree on the far left
BY = 505
rect(0, BY, W, 8, C['obsidian'][3]); rect(0, BY, W, 2, C['obsidian'][4]); rect(0, BY + 8, W, 2, C['obsidian'][1])
for bx in range(4, W, 14):
    for y in range(BY + 10, BY + 52):
        k = (y - BY - 10) / 42; w = 3 + int(2 * math.sin(k * math.pi))
        rect(bx - w, y, 2 * w + 1, 1, C['obsidian'][2]); put(bx - w, y, C['obsidian'][3])
rect(0, BY + 52, W, 10, C['obsidian'][3]); rect(0, BY + 52, W, 2, C['obsidian'][4]); rect(0, BY + 62, W, H - BY - 62, C['obsidian'][1])
for (cx, cy, r) in [(18, 330, 38), (40, 300, 30), (8, 270, 26), (30, 380, 40)]:
    for y in range(cy - r, cy + r):
        for x in range(cx - r, cx + r):
            if math.hypot(x - cx, (y - cy) * 1.2) < r * (.75 + .25 * fbm(x * 3, y * 3)): put(x, y, C['obsidian'][1] if (x + y) % 5 else C['obsidian'][2])
rect(20, 360, 6, BY - 360, C['obsidian'][0])
# the Envoy (the game's sprite), standing at the balustrade, looking out at the cathedral
env = Image.open(envoy_png).convert('RGBA')
ex, ey = 58, BY + 34 - env.height
arr = np.array(env)
for y in range(env.height):
    for x in range(env.width):
        if arr[y, x, 3] > 128: put(ex + x, ey + y, tuple(arr[y, x, :3]))
# snap everything to the palette, then enlarge with nearest-neighbour
P = np.array(PAL, float)
flat = img.reshape(-1, 3)
idx = ((flat[:, None, :] - P[None, :, :]) ** 2 * np.array([2, 4, 3])).sum(-1).argmin(1)
out = P[idx].reshape(H, W, 3).astype(np.uint8)
im = Image.fromarray(out, 'RGB')  # shipped at art resolution; the game draws it at a whole-number scale
im.save('img/title.png', optimize=True)
print('img/title.png', im.size)
