"""Match-3 style gem sound effects, synthesised. Solid and earthy rather than plinky (Jamil): the gem set is physical
impacts, not pitched bells: struck stone (modal resonances), dull coin chinks, wood, grit and gravel, low thuds and
rumble, a dark hall reverb and a gentle treble roll-off (`air`). The enemy blows, crush, anvil, clunk, snap, hiss and drain
keep their own recipes. Keep each sound's main energy above ~400 Hz so phone speakers still carry it."""
import numpy as np, wave, subprocess, os, sys

SR = 48000
rng = np.random.default_rng(5)
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = os.path.join(ROOT, 'tools', 'music', 'sfx_wav')  # intermediate wavs (not committed)
ONLY = set(sys.argv[1:])  # optional: names to write, e.g. `python3 synth_sfx.py clunk snap spill`
os.makedirs(OUT, exist_ok=True)

def hz(name):
    names = {'C': 0, 'C#': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
    p, o = name[:-1], int(name[-1])
    return 440 * 2 ** ((12 * (o + 1) + names[p] - 69) / 12)

def T(d): return np.arange(int(d * SR)) / SR

def env(t, a, d):  # attack then exponential decay (d = time to -60 dB)
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-6.9 * np.maximum(0, t - a) / d)
    return e

def bell(f, d=.6, idx=2.2, ratio=3.5, a=.002):
    t = T(d)
    m = idx * np.exp(-t * 9) * np.sin(2 * np.pi * f * ratio * t)
    return np.sin(2 * np.pi * f * t + m) * env(t, a, d)

def marimba(f, d=.35):
    t = T(d)
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * env(t, .002, d)

def sweep(f0, f1, d, shape='exp'):
    t = T(d)
    f = f0 * (f1 / f0) ** (t / d) if shape == 'exp' else f0 + (f1 - f0) * t / d
    return np.sin(2 * np.pi * np.cumsum(f) / SR)

def noise(d): return rng.uniform(-1, 1, int(d * SR))

def lp(x, fc):  # one-pole low-pass, run twice
    a = np.exp(-2 * np.pi * fc / SR)
    for _ in range(2):
        y = np.zeros_like(x); acc = 0.0
        for i in range(len(x)):
            acc = (1 - a) * x[i] + a * acc; y[i] = acc
        x = y
    return x

def hp(x, fc): return x - lp(x, fc)

def bp_sweep(x, f0, f1):  # crude moving band-pass: chunked lp/hp
    out = np.zeros_like(x); n = len(x); CH = 512
    for s in range(0, n, CH):
        k = s / n; fc = f0 * (f1 / f0) ** k
        seg = x[max(0, s - 2048):s + CH]
        y = hp(lp(seg, fc * 1.4), fc * .7)
        out[s:s + CH] = y[-len(out[s:s + CH]):]
    return out

def sparkle(d=.4, n=7, lo='D7', hi='D8'):
    out = np.zeros(int(d * SR) + SR // 2)
    notes = [hz(x) for x in ['D5', 'F5', 'A5', 'C#6', 'D6', 'A5', 'F5']]
    for i in range(n):
        st = int(rng.uniform(0, d) * SR); s = bell(notes[i % len(notes)], .35, .9, 2.0) * rng.uniform(.25, .5)
        out[st:st + len(s)] += s
    return out[:int(d * SR) + int(.25 * SR)]

def mix(*parts, length=None):
    L = length or max(int(at * SR) + len(p) for p, at, _ in parts)  # room for parts that start late
    out = np.zeros(L)
    for p, at, g in parts:
        s = int(at * SR); e = min(L, s + len(p)); out[s:e] += p[:e - s] * g
    return out

def reverb(x, d=.9, wet=.24, dark=2000):
    ir_t = T(d); ir = noise(d) * np.exp(-6.9 * ir_t / d); ir = lp(ir, dark); ir /= np.sqrt(np.sum(ir ** 2))
    y = np.convolve(x, ir)[:len(x) + int(d * SR)]
    out = np.zeros(len(y)); out[:len(x)] += x
    return out * (1 - wet) + y * wet * .5

def finish(name, x, peak=.89, tail=.7, air=None):
    if ONLY and name not in ONLY: return
    if air: x = lp(x, air)  # roll off the treble
    x = reverb(x, tail)
    nz = np.nonzero(np.abs(x) > 1e-4)[0]; x = x[:nz[-1] + 1] if len(nz) else x
    f = int(.01 * SR); x[-f:] *= np.linspace(1, 0, f)
    x = x / np.max(np.abs(x)) * peak
    wav = f'{OUT}/{name}.wav'
    with wave.open(wav, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libopus', '-b:a', '64k',
                    os.path.join(ROOT, 'audio', 'sfx', f'{name}.ogg')], check=True)
    print(name, round(len(x) / SR, 2), 's')


# ---------- earthy building blocks (Jamil: "less plinky, more solid and earthy") ----------
# modal(): a struck object as a few inharmonic, quickly damped resonances (stone, metal, wood), excited by a click.
STONE = ([1, 1.58, 2.31, 3.12, 4.07], [.09, .06, .045, .03, .02], [1, .6, .45, .3, .2])
COIN = ([1, 2.76, 5.4], [.09, .05, .025], [1, .5, .25])
WOOD = ([1, 2.57, 4.3], [.07, .04, .02], [1, .45, .2])
def modal(f0, kind, d=.4, damp=1.0):
    t = T(d); ratios, decays, amps = kind
    return sum(a * np.sin(2 * np.pi * f0 * r * t + rng.uniform(0, 6)) * np.exp(-t / (dc * damp)) for r, dc, a in zip(ratios, decays, amps)) * np.minimum(1, t / .0008)
def band(x, lo, hi): return hp(lp(x, hi), lo)
def burst(d, lo, hi): return band(noise(d), lo, hi) * env(T(d), .0005, d)  # a short filtered noise burst
def grit(d, n, lo=700, hi=2200, fade=True):  # sparse little ticks: crumbling stone, gravel
    out = np.zeros(int(d * SR) + 400)
    for i in range(n):
        st = int(rng.uniform(0, d) * SR); tick = burst(.006, lo, hi) * rng.uniform(.3, 1) * ((1 - st / len(out)) if fade else 1)
        out[st:st + len(tick)] += tick
    return out
def thump(f0, f1, d): return sweep(f0, f1, d) * env(T(d), .002, d)


# FIZZLE: overshot hold. Soft descending "wah" with a dull plop.
wah = sweep(700, 180, .45) * env(T(.45), .01, .45)
finish('fizzle', mix((lp(wah, 1500), 0, .9), (sweep(220, 90, .12) * env(T(.12), .002, .12), .3, .5)), tail=.5)

def pluck(f, d):  # Karplus-Strong
    n = int(SR / f); buf = rng.uniform(-1, 1, n); out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = .5 * (buf[i % n] + buf[(i + 1) % n]) * .996
    return out

# CLUNK: "not yet" (bucket not full, special gem can't be picked, board locked at a lower pitch).
# A dull, muffled wooden knock on D3 with a short low thud. No reverb sparkle: it should feel inert.
knock = lp(marimba(hz('D3'), .18), 900)
thud = sweep(110, 60, .1) * env(T(.1), .001, .1)
finish('clunk', mix((knock, 0, .9), (thud, 0, .7), (lp(noise(.02), 1200) * env(T(.02), .0005, .02), 0, .25)), tail=.25)

# SNAP: a weak slingshot pull. The band slackens: a short low pluck that bends down, no whoosh.
sn = pluck(hz('A2'), .22) * env(T(.22), .001, .22)
finish('snap', mix((lp(sn, 1800), 0, .9), (sweep(260, 120, .08) * env(T(.08), .002, .08), 0, .35)), tail=.3)

# HIT: an enemy blow lands. Heavy low thump, a dull crunch and a dark ring on D (A2/D3), short room tail.
boom = sweep(140, 38, .32) * env(T(.32), .002, .32)
crunch = lp(noise(.09), 2600) * env(T(.09), .0008, .09)
ring = mix((bell(hz('D3'), .45, 1.4, 1.41), 0, .6), (bell(hz('A2'), .4, 1.2, 1.41), 0, .4))
finish('hit', mix((boom, 0, 1), (crunch, 0, .6), (lp(ring, 1600), .005, .35)), tail=.45)

# CRUSH: the warhammer lands on armour. Deep boom, a crunch of bending metal, an inharmonic iron clang on D.
iron = mix(*[(bell(hz(nm), .9, 2.6, r), 0, g) for nm, r, g in (('D2', 2.76, .7), ('A2', 3.1, .45), ('D3', 2.4, .3))])
boom = sweep(120, 32, .5) * env(T(.5), .002, .5)
bend = lp(noise(.18), 3000) * env(T(.18), .001, .18)
finish('crush', mix((boom, 0, 1), (bend, 0, .7), (lp(iron, 2600), .004, .55), (bend, .05, .3)), tail=.8)

# ANVIL: the Crush gem lands on the board. A heavy dull thunk with a short ringing clank.
thunk = sweep(90, 40, .22) * env(T(.22), .002, .22)
clank = mix((bell(hz('A3'), .4, 2.2, 2.76), 0, .6), (bell(hz('D4'), .3, 1.8, 2.76), .01, .35))
finish('anvil', mix((thunk, 0, 1), (lp(clank, 3000), 0, .5), (lp(noise(.03), 2000) * env(T(.03), .0005, .03), 0, .4)), tail=.5)

# HISS: Vesper the familiar arrives. A cat's hiss: band-passed breathy noise with a sharp onset, a low growl under it.
hs = bp_sweep(noise(.5), 4200, 2600) * env(T(.5), .01, .5)
growl = lp(np.sign(np.sin(2 * np.pi * 95 * T(.45))) * (1 + .5 * np.sin(2 * np.pi * 24 * T(.45))), 700) * env(T(.45), .03, .45) * .3
finish('hiss', mix((hs, 0, 1), (growl, .02, .6)), tail=.3)

# DRAIN: your life is carried off to Morwen. An eerie falling glissando of soft bells down D harmonic minor over an airy swell.
gl = mix(*[(bell(hz(nm), .6, .8, 2.0), i * .07, .45) for i, nm in enumerate(['D5', 'C#5', 'Bb4', 'A4', 'G4', 'F4', 'E4', 'D4'])])
air = lp(bp_sweep(noise(.9), 2500, 600), 3000) * np.sin(np.pi * T(.9) / .9) * .25
finish('drain', mix((gl, 0, 1), (air, 0, 1)), tail=.9)


# ---------- the earthy gem set ----------
# MATCH: stone striking stone. A dull clack (struck-stone modes ~520 Hz) on a low thud body, a click of contact and a
# little crumble after. The game raises it only slightly per gem in a chain (heavier, not a musical scale).
finish('match', mix((modal(520, STONE, .3), 0, .8), (thump(150, 70, .09), 0, .9), (burst(.012, 900, 2500), 0, .35),
                    (grit(.12, 5, 700, 1900), .012, .25)), tail=.35, air=3000)

# POP: a gemstone cracking: a short crunch of crackle over a small stone knock and a low knock of weight.
finish('pop', mix((grit(.06, 18, 1100, 2800, fade=True), 0, .7), (modal(880, STONE, .15, .7), 0, .45), (thump(210, 110, .06), 0, .6)),
       tail=.25, air=3200)

# FORGE: a special gem forming: stone grinding into place, then setting with a solid thud.
grind = band(noise(.38), 420, 1300) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 23 * T(.38)))) * np.sin(np.pi * T(.38) / .38)
finish('forge', mix((grind, 0, .7), (grit(.35, 16, 600, 1800, fade=False), 0, .45), (modal(440, STONE, .5), .36, 1), (modal(300, STONE, .4), .36, .5), (thump(120, 50, .22), .36, .55)),
       tail=.6, air=2800)

# GOLD: coins chinking down onto stone and leather: dull, damped metal (no ring), a soft pouch thump.
def coins(n, spread, lo=1050, hi=1450, damp=.8):
    return mix(*[(modal(rng.uniform(lo, hi), COIN, .2, damp), i * spread + rng.uniform(0, .012), rng.uniform(.5, .9)) for i in range(n)])
finish('gold', mix((coins(3, .045), 0, .7), (thump(140, 60, .12), 0, .7), (burst(.03, 300, 900), 0, .3)), tail=.4, air=3200)

# GOLD PERFECT: a heavier spill of coins and a deep thump beneath it.
finish('gold_perfect', mix((coins(7, .035, 950, 1500), 0, .75), (thump(110, 42, .32), 0, 1), (modal(260, STONE, .5), 0, .45),
                           (grit(.3, 10, 500, 1500), .05, .3)), tail=.7, air=3000)

# SLING: a wooden crossbow: a short creak as it draws, a hard wooden thwack and a low whoosh.
creak = band(sweep(170, 240, .12) + .5 * sweep(340, 480, .12), 150, 1400) * env(T(.12), .03, .12)
finish('sling', mix((creak, 0, .3), (modal(420, WOOD, .25), .1, .9), (thump(160, 80, .08), .1, .6), (burst(.28, 400, 1300) * np.sin(np.pi * T(.28) / .28), .12, .35)),
       tail=.4, air=2600)

# BUCKET: the chalice power: a deep, resonant whomp of stone and earth.
rumble = lp(noise(.45), 320) * env(T(.45), .01, .45)
finish('bucket', mix((thump(120, 45, .5), 0, .55), (modal(480, STONE, .6, 1.5), 0, .9), (modal(300, STONE, .7, 1.6), 0, .5), (rumble, 0, .3), (grit(.3, 14, 600, 1700), .02, .6)),
       tail=.8, air=2600)

# SPILL: dust landing in a full bucket: a short trickle of grit and gravel.
finish('spill', mix((grit(.22, 14, 600, 1800), 0, .8), (modal(700, STONE, .1, .5), 0, .25)), tail=.25, air=2800)

# BOOM: big matches and cascades: a low rumble, a deep thud and rock debris falling.
finish('boom', mix((thump(90, 35, .5), 0, .55), (lp(noise(.6), 260) * env(T(.6), .01, .6), 0, .35), (grit(.45, 30, 550, 1700), .03, .9),
                   (modal(420, STONE, .5), 0, .7), (modal(260, STONE, .5), 0, .4)), tail=.8, air=2400)
