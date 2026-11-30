"""Shared helpers for hand-and-weapon redraws (see lorcan_grip.py; rule: the weapon lies ACROSS the palm, never along the
forearm). fist(): GPT's empty closed fist re-cut from the full-size sheet (art/raw/hands.png) at any width, snapped to a
foe's own skin ramp, with a fresh 1-px ink outline. draw(): rasterise shapes in a weapon's own frame (u along it, v across)
so angled edges come out as clean pixel steps."""
import json, re, numpy as np
from PIL import Image
RAMPS = {k: re.findall(r"'(#[0-9a-f]{6})'", v) for k, v in re.findall(r"(\w+):\[([^\]]*)\]", open('js/palette.js').read().split('RAMPS', 1)[1].split('};', 1)[0])}
CELL = 194.6; Q = CELL / 48; O = 1.2                 # GPT sheet: cell size, px per art px, grid phase (import_hands.py)
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
SKIN = ['#2a1418', '#4a2828', '#7a4a3c', '#a8735a', '#cf9e80', '#ecc8aa', '#fbe6d2']
INK = hx('#0a080c')

def fist(width, ramp, top=16, r=0, c=3, ink=INK, src_ramps=('skin',), dst=None):
    """GPT cell (r, c) from art row `top` down, re-sampled so the hand is `width` px wide outline included.
    Pixels snap to src_ramps (GPT's own: skin; leather+bone for gloves) and each moves by index onto dst[i]
    (default: the foe's skin ramp `ramp`)."""
    src = np.asarray(Image.open('art/raw/hands.png').convert('RGB')).astype(float)
    y0, x0 = 2 + r * CELL + O, 2 + c * CELL + O
    q = Q * 22 / width                               # GPT's fist is 22 art px wide with its outline
    cx = x0 + 23.5 * Q
    n = int(np.ceil(22 * Q / q)) + 2
    dst = dst or [ramp] + [RAMPS[k] for k in src_ramps[1:]]
    SR = [RAMPS[k] for k in src_ramps]
    S = np.array([hx(s)[:3] for rr in SR for s in rr], float)
    idx = [(i, j) for i, rr in enumerate(SR) for j in range(len(rr))]
    out = np.zeros((int((48 - top) * Q / q), n, 4), np.uint8)
    for i in range(out.shape[0]):
        for j in range(n):
            ys, xs = y0 + top * Q + i * q, cx + (j - n / 2) * q
            b = src[int(ys) + 1:int(ys + q) - 1, int(xs) + 1:int(xs + q) - 1].reshape(-1, 3)
            if not len(b): continue
            m = np.median(b, 0)
            if (m[0] > 170 and m[2] > 170 and m[1] < 120) or (90 < m[0] < 150 and m[2] < 150 and m[1] < 40): continue
            if m.sum() < 120: continue                   # GPT's own outline: redrawn below
            ri, k = idx[((S - m) ** 2).sum(1).argmin()]
            D = dst[ri]; L = len(SR[ri])
            out[i, j] = list(hx(D[min(len(D) - 1, round(k * (len(D) - 1) / (L - 1)))])[:3]) + [255]
    from scipy import ndimage                        # keep the hand only (GPT's grid lines leave specks at the cell edge)
    lab, nb = ndimage.label(out[..., 3] > 0)
    if nb > 1: out[lab != 1 + np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, nb + 1)))] = 0
    on = out[..., 3] > 0
    o = out.copy()
    for y, x in zip(*np.where(~on)):                    # 1-px ink outline (not along the cut top row)
        if y > 0 and any(0 <= y + dy < on.shape[0] and 0 <= x + dx < n and on[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            o[y, x] = ink
    cols = np.where(o[..., 3].any(0))[0]
    return o[:, cols.min():cols.max() + 1]

def draw(H, W, cx, cy, d, shape, ink=INK, mirror=False):
    """Weapon layer H x W: shape(u, v) -> colour or None, u along unit vector d from (cx, cy), v across (d rotated -90).
    mirror: the weapon is drawn mirrored left-right (the rig no longer mirrors raised forearms), lit side kept on top.
    Returns the layer with an ink outline."""
    d = np.array(d, float); d /= np.hypot(*d); n = np.array([-d[1], d[0]]) if mirror else np.array([d[1], -d[0]])
    w = np.zeros((H, W, 4), np.uint8)
    for y in range(H):
        for x in range(W):
            u = (x + .5 - cx) * d[0] + (y + .5 - cy) * d[1]; v = (x + .5 - cx) * n[0] + (y + .5 - cy) * n[1]
            col = shape(u, v)
            if col: w[y, x] = col
    on = w[..., 3] > 0; o = w.copy()
    for y, x in zip(*np.where(~on)):
        if any(0 <= y + dy < H and 0 <= x + dx < W and on[y + dy, x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            o[y, x] = ink
    return o
