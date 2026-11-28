"""Match-3 style gem sound effects, synthesised. The gem set (match, pop, forge, gold, chalice, spill) is a pipe organ in
D harmonic minor (organ(): principal/flute/full/bright registrations, pipe chiff, celeste, a large dark hall); the
sling, boom and enemy sounds are physical impacts (struck stone/wood modes, grit, thuds). The enemy blows, crush, anvil, clunk, snap, hiss and drain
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

def finish(name, x, peak=.89, tail=.7, air=None, wet=.24, low=None):
    if ONLY and name not in ONLY: return
    if low: x = hp(x, low)  # thin out what a phone speaker cannot play anyway
    if air: x = lp(x, air)  # roll off the treble
    x = reverb(x, tail, wet)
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


# ---------- the organ gem set (Jamil: the earthy set still sounded like a string instrument; wanted piano or organ) ----------
# organ(): a synthesised pipe organ note. Ranks are harmonics (8' = 1, 4' = 2, 2 2/3' = 3, 2' = 4, mixture 6 and 8),
# each pipe speaks with a short breathy "chiff" and a slow swell, a quiet celeste rank a few cents sharp makes it beat
# gently, and the note releases into a large, dark stone hall. All notes in D harmonic minor.
PRINCIPAL = {1: .55, 2: .8, 3: .4, 4: .45, 5: .12, 6: .2, 8: .1}  # upper ranks carry the low notes on phone speakers
FLUTE = {1: .6, 2: .65, 3: .25, 4: .15}
FULL = {.5: .2, 1: .55, 2: .8, 3: .45, 4: .5, 5: .15, 6: .25, 8: .18}
BRIGHT = {1: .9, 2: .7, 3: .2, 4: .4, 6: .15}
def organ(f, d, stops=PRINCIPAL, a=.025, r=.1, chiff=.25, celeste=.18):
    t = T(d + r); n = len(t)
    e = np.where(t < a, .5 - .5 * np.cos(np.pi * np.minimum(t, a) / a), 1.0)
    e = e * np.where(t > d, np.exp(-6.9 * (t - d) / r), 1.0)
    x = sum(g * np.sin(2 * np.pi * f * h * t + rng.uniform(0, 6)) / h ** .3 for h, g in stops.items())
    if celeste: x = x + celeste * np.sin(2 * np.pi * f * 1.004 * t) + celeste * .4 * np.sin(2 * np.pi * f * 2.008 * t)
    ch = band(noise(.05), f * 1.5, min(f * 6, 9000)) * env(T(.05), .002, .045)
    x[:len(ch)] += ch * chiff
    return x * e + band(noise(d + r), 600, 3000) * e * .012  # a whisper of wind in the pipes
def chord(notes, d, stops=PRINCIPAL, gap=0, **k):
    return mix(*[(organ(hz(nm), d - i * gap, stops, **k), i * gap, 1 / len(notes) ** .5) for i, nm in enumerate(notes)])

# MATCH: one organ note (D5, principal chorus). The game climbs D harmonic minor with each gem in a chain.
finish('match', organ(hz('D4'), .2, PRINCIPAL, a=.018, r=.12), tail=1.1, air=4200, wet=.4, low=200)

# POP: each gem breaking: a soft, short flute pipe (the game picks chord tones of D minor so a burst of pops agrees).
finish('pop', organ(hz('D4'), .05, FLUTE, a=.01, r=.05, chiff=.35, celeste=0), tail=.6, air=4000, wet=.35, low=200)

# FORGE: a special gem forming: a full-organ D minor chord swelling in from the bottom note up.
finish('forge', chord(['D3', 'A3', 'D4', 'F4', 'A4'], .5, FULL, gap=.05, a=.08, r=.25), tail=1.4, air=4000, wet=.42, low=200)

# GOLD: a quick bright two-pipe figure (A5 to D6), like a flourish on the high stops.
finish('gold', mix((organ(hz('A4'), .07, BRIGHT, a=.008, r=.05), 0, .8), (organ(hz('D5'), .14, BRIGHT, a=.008, r=.1), .07, 1)), tail=.9, air=3800, wet=.38)

# GOLD PERFECT: a rising arpeggio up the D minor chord on the bright stops, over a held D.
arp = mix(*[(organ(hz(nm), .09 if i < 4 else .3, BRIGHT, a=.008, r=.08), i * .065, .8) for i, nm in enumerate(['D4', 'F4', 'A4', 'C#5', 'D5'])])
finish('gold_perfect', mix((arp, 0, 1), (organ(hz('D4'), .55, PRINCIPAL, a=.04, r=.2), 0, .35)), tail=1.3, air=3800, wet=.4)

# SLING: a wooden crossbow: a short creak as it draws, a hard wooden thwack and a low whoosh.
creak = band(sweep(170, 240, .12) + .5 * sweep(340, 480, .12), 150, 1400) * env(T(.12), .03, .12)
finish('sling', mix((creak, 0, .3), (modal(420, WOOD, .25), .1, .9), (thump(160, 80, .08), .1, .6), (burst(.28, 400, 1300) * np.sin(np.pi * T(.28) / .28), .12, .35)),
       tail=.4, air=2600)

# BUCKET: the chalice power: a deep D minor organ chord with a 16' rank under it, struck like a cathedral chord.
finish('bucket', mix((chord(['D3', 'A3', 'D4', 'F4'], .45, FULL, a=.02, r=.3), 0, 1), (thump(110, 60, .2), 0, .35)), tail=1.5, air=3800, wet=.42, low=200)

# SPILL: dust landing in a full chalice: a tiny high flute pipe.
finish('spill', organ(hz('A4'), .04, FLUTE, a=.008, r=.04, chiff=.4, celeste=0), tail=.5, air=4200, wet=.35)

# BOOM: big matches and cascades: a low rumble, a deep thud and rock debris falling.
finish('boom', mix((thump(90, 35, .5), 0, .55), (lp(noise(.6), 260) * env(T(.6), .01, .6), 0, .35), (grit(.45, 30, 550, 1700), .03, .9),
                   (modal(420, STONE, .5), 0, .7), (modal(260, STONE, .5), 0, .4)), tail=.8, air=2400)


# CAW: Vesper the crow. A rough, nasal "kraa": a buzzy sawtooth sliding down, roughened at ~60 Hz, shaped by three
# formant bands, with breath noise; two calls, the second lower and shorter.
def kraa(f0, d):
    t = T(d); f = f0 * (1 - .18 * t / d) * (1 + .03 * np.sin(2 * np.pi * 7 * t))
    ph = np.cumsum(f) / SR; saw = 2 * (ph % 1) - 1
    rough = 1 + .55 * np.sign(np.sin(2 * np.pi * 61 * t))
    src = saw * rough + .35 * noise(d)
    v = band(src, 750, 1050) * 1.0 + band(src, 1400, 1800) * .8 + band(src, 2300, 2900) * .45
    return v * np.minimum(1, t / .012) * np.exp(-2.2 * t / d) * np.minimum(1, (d - t) / .03)
finish('caw', mix((kraa(430, .24), 0, 1), (kraa(390, .18), .3, .8)), tail=.5, air=4200, wet=.25)


# BARK: Mutt, a scrawny stray: a short rough "ruff" (a pitched, growly burst through a mouth formant), twice.
def ruff(f0, d):
    t = T(d); f = f0 * (1.25 - .45 * t / d); ph = np.cumsum(f) / SR; src = 2 * (ph % 1) - 1
    src = src * (1 + .6 * np.sign(np.sin(2 * np.pi * 47 * t))) + .5 * noise(d)
    v = band(src, 500, 900) + band(src, 1100, 1700) * .7 + band(src, 2200, 2800) * .3
    return v * np.minimum(1, t / .006) * np.exp(-5 * t / d)
finish('bark', mix((ruff(330, .13), 0, 1), (ruff(300, .12), .17, .85)), tail=.35, air=4000, wet=.2)

# VIAL: a little glass bottle shattering, then a murky splash.
glass = sum(np.sin(2 * np.pi * f * T(.25)) * np.exp(-T(.25) * rng.uniform(18, 30)) * rng.uniform(.3, .7) for f in (2350, 2980, 3620, 4400))
splash = band(noise(.35), 500, 2200) * env(T(.35), .01, .3)
finish('vial', mix((burst(.02, 1800, 6000), 0, .8), (glass, 0, .5), (grit(.15, 18, 1500, 4500), .005, .5), (splash, .05, .7)), tail=.35, air=6000, wet=.2)

# POISON: the poison biting at the end of your turn: a sick, bubbling gurgle sliding down.
def blip(f, d=.06): t = T(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.5 * t / d)) / SR) * env(t, .004, d)
bub = mix(*[(blip(rng.uniform(300, 700)), i * .045 + rng.uniform(0, .02), rng.uniform(.4, .8)) for i in range(7)])
finish('poison', mix((bub, 0, .9), (band(sweep(520, 260, .4), 300, 1500) * env(T(.4), .03, .4), 0, .45)), tail=.4, air=3000, wet=.25)

