"""Make a foe's arm cloth match the body (Jamil, 1 Dec 2026: Harrow's sleeves "look a different colour and stuck on").
GPT/Gemini arm sheets often come back flatter and lighter than the body: a sleeve painted in the two lightest tones of the
shirt's ramp, no folds. This re-shades the chosen cells of img/bodies/<Key>_arms.png:
  1. a rounded-limb light model per row (bright toward the lit side, darker at both edges) plus faint diagonal creases,
     blended with the original tone so the painted detail survives;
  2. quantile-matched to the body's own tones for the same materials (rows below the neck of <Key>_base.png),
     so the sleeve uses the same palette steps in the same proportions as the shirt it joins.
Palette-only: every output pixel is a colour from the target list. Only pixels in the chosen ramps change.
Run: python3 tools/art/harmonize_arms.py Harrow --cells 0,2 --ramps skin,bone [--neck 75] [--light -0.35] [--mix .45]
(cells: 216 px wide columns of the arms sheet; 0,2 = the upper arms, 1,3 = the forearms)"""
import argparse, json, os, subprocess, math
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))

def ramps():
    js = "const vm=require('vm'),fs=require('fs');const c={};vm.createContext(c);vm.runInContext(fs.readFileSync('js/palette.js','utf8').replace(/^let ART2[\\s\\S]*?if\\(ART2\\)[^\\n]*\\n/m,'')+';this.R=RAMPS',c);process.stdout.write(JSON.stringify(c.R))"
    return json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)

def hexrgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def lum(c): return .299 * c[0] + .587 * c[1] + .114 * c[2]

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('key'); ap.add_argument('--cells', default='0,2'); ap.add_argument('--ramps', default='skin,bone')
    ap.add_argument('--neck', type=int, default=75); ap.add_argument('--light', type=float, default=-.35)
    ap.add_argument('--mix', type=float, default=.45); ap.add_argument('--crease', type=float, default=.12)
    ap.add_argument('--shift', action='store_true', help='gentle mode: move each pixel along its own ramp by the mean gap to the body (keeps the painted detail)')
    a = ap.parse_args()
    R = ramps(); use = a.ramps.split(',')
    cols = {hexrgb(h) for k in use for h in R[k]}
    base = Image.open(f'{ROOT}/img/bodies/{a.key}_base.png').convert('RGBA'); bp = base.load()
    target = sorted((bp[x, y][:3] for y in range(a.neck, base.height) for x in range(base.width)
                     if bp[x, y][3] > 200 and bp[x, y][:3] in cols), key=lum)
    if len(target) < 200: raise SystemExit('too few body pixels in those ramps below the neck')
    p = f'{ROOT}/img/bodies/{a.key}_arms.png'; im = Image.open(p).convert('RGBA'); px = im.load(); W = 216
    if a.shift:
        idx = {hexrgb(h): (k, i) for k in use for i, h in enumerate(R[k])}
        bodyI = {}
        for y in range(a.neck, base.height):
            for x in range(base.width):
                c = bp[x, y]
                if c[3] > 200 and c[:3] in idx: k, i = idx[c[:3]]; bodyI.setdefault(k, []).append(i)
        for cell in map(int, a.cells.split(',')):
            x0 = cell * W; armI = {}
            for y in range(im.height):
                for x in range(x0, x0 + W):
                    c = px[x, y]
                    if c[3] > 200 and c[:3] in idx: k, i = idx[c[:3]]; armI.setdefault(k, []).append(i)
            for k, L in armI.items():
                if k not in bodyI or len(bodyI[k]) < 150: continue
                d = round(sum(bodyI[k]) / len(bodyI[k]) - sum(L) / len(L))
                if not d: continue
                n = 0
                for y in range(im.height):
                    for x in range(x0, x0 + W):
                        c = px[x, y]
                        if c[3] > 200 and c[:3] in idx and idx[c[:3]][0] == k:
                            j = max(0, min(len(R[k]) - 1, idx[c[:3]][1] + d)); px[x, y] = hexrgb(R[k][j]) + (c[3],); n += 1
                print(f'cell {cell} {k}: {d:+d} steps on {n} px')
        im.save(p); return
    for cell in map(int, a.cells.split(',')):
        x0 = cell * W; pts = []
        for y in range(im.height):
            row = [x for x in range(x0, x0 + W) if px[x, y][3] > 200]
            if not row: continue
            l, r = row[0], row[-1]; w = max(1, r - l)
            for x in row:
                c = px[x, y]
                if c[:3] not in cols: continue
                u = (x - l) / w * 2 - 1                                   # -1 .. 1 across the limb
                shape = math.cos(max(-1.0, min(1.0, u - a.light)) * math.pi / 2) ** .8
                crease = a.crease * math.sin((x - x0) * .55 + y * .9) * math.sin(y * .23 + cell)
                own = lum(c[:3]) / 255
                pts.append((a.mix * own + (1 - a.mix) * shape + crease, x, y))
        pts.sort()
        n = len(pts)
        for i, (_, x, y) in enumerate(pts):                               # quantile match onto the body's tones
            q = target[min(len(target) - 1, int(i / max(1, n - 1) * (len(target) - 1)))]
            px[x, y] = q + (px[x, y][3],)
        print(f'cell {cell}: {n} px re-shaded')
    im.save(p)

if __name__ == '__main__': main()
