"""Match-3 style gem sound effects, synthesised. Satisfying, rounded sounds kept dark and deep
to match the gothic game: D harmonic minor notes pitched low (gem bells around D4-D5 rather than D6-D8),
soft bell timbres, a gentle treble roll-off (`air`) and a dark stone-hall reverb,
organ/choir colour on the bigger effects."""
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
    L = length or max(len(p) for p, _, _ in parts)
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

# MATCH: a soft, dark bell on D5 (an octave below the old D6 ping, its bright partials rolled off) over a warm
# marimba body on D4. Kept above ~400 Hz so phone speakers still play it. The game steps it up the
# D harmonic minor scale per gem, at most one octave, so long chains never turn shrill.
f = hz('D5')
finish('match', mix((bell(f, .8, 1.1, 2.0), 0, .75), (marimba(f / 2, .45), 0, .55), (bell(f * 2, .25, .4, 3.0), 0, .05)), tail=.7, air=2600)

# POP: glassy bubble pop, a quick rising blip with a tiny click and a bright tick.
blip = sweep(340, 860, .08) * env(T(.08), .001, .08)
click = lp(noise(.014), 1400) * env(T(.014), .0005, .014)
tick = bell(hz('D5'), .16, .9, 2.0)
finish('pop', mix((blip, 0, .9), (click, 0, .4), (tick, .01, .3)), tail=.4, air=3000)

# FORGE: special gem created. Quick sparkling arpeggio up D harmonic minor, a soft whoosh and shimmer.
arp = mix(*[(bell(hz(nm), .55, 1.1, 2.0), i * .055, .7) for i, nm in enumerate(['D4', 'F4', 'A4', 'C#5', 'D5', 'F5'])])
whoosh = bp_sweep(noise(.4), 300, 1800) * env(T(.4), .25, .4)
choir = sum(np.sin(2 * np.pi * hz(nm) * (1 + dt) * T(.6)) for nm in ['D3', 'A3', 'D4'] for dt in (-.003, .003)) * env(T(.6), .12, .6)
finish('forge', mix((arp, 0, 1), (lp(whoosh, 4000), 0, .15), (sparkle(.35), .3, .5), (lp(choir, 1500), .05, .18)), tail=1.0, air=3000)

# GOLD: gold gem burst. Soft thump, coin-like double chime, sparkle.
thump = sweep(130, 40, .2) * env(T(.2), .002, .2)
coin1 = mix((bell(hz('A4'), .45, 1.6, 2.76), 0, 1), (bell(hz('D5'), .4, 1.3, 2.76), 0, .6))
finish('gold', mix((thump, 0, .9), (coin1, 0, .55), (coin1, .07, .45), (sparkle(.3), .08, .4)), tail=.9, air=2800)

# GOLD PERFECT: bigger thump, D minor bell chord, rising glissando sparkle.
chord = mix(*[(bell(hz(nm), 1.2, 1.5, 2.0), 0, .5) for nm in ['D4', 'F4', 'A4', 'D5']])
gl = mix(*[(bell(hz(nm), .35, .8, 2.0), i * .035, .45) for i, nm in enumerate(['D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C#5', 'D5'])])
finish('gold_perfect', mix((sweep(150, 35, .35) * env(T(.35), .002, .35), 0, 1), (chord, 0, .7), (gl, .05, .6), (sparkle(.5, 10), .25, .45),
                          (bell(hz('D5'), .7, 1.6, 2.76), 0, .3)), tail=1.2, air=3000)

# FIZZLE: overshot hold. Soft descending "wah" with a dull plop.
wah = sweep(700, 180, .45) * env(T(.45), .01, .45)
finish('fizzle', mix((lp(wah, 1500), 0, .9), (sweep(220, 90, .12) * env(T(.12), .002, .12), .3, .5)), tail=.5)

# SLING: rubber-band twang into a whoosh.
def pluck(f, d):  # Karplus-Strong
    n = int(SR / f); buf = rng.uniform(-1, 1, n); out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = .5 * (buf[i % n] + buf[(i + 1) % n]) * .996
    return out
tw = pluck(hz('D3'), .35) * sweep(1, 1, .35) ** 0  # plain pluck
wh = bp_sweep(noise(.45), 500, 1800) * np.sin(np.pi * T(.45) / .45)
finish('sling', mix((tw, 0, .8), (sweep(150, 450, .12) * env(T(.12), .003, .12), 0, .3), (lp(wh, 1800), .03, .4), (bell(hz('A4'), .25, .8, 2), .02, .25)), tail=.5, air=2600)

# BUCKET: power attack. Impact, swelling D minor organ-choir chord, sparkle burst.
imp = mix((lp(noise(.12), 2500) * env(T(.12), .001, .12), 0, 1), (sweep(130, 40, .25) * env(T(.25), .002, .25), 0, 1))
d = .9; tt = T(d)
pad = sum((np.sign(np.sin(2 * np.pi * hz(nm) * (1 + dt) * tt)) * .3 + np.sin(2 * np.pi * hz(nm) * (1 + dt) * tt))
          for nm in ['D4', 'F4', 'A4', 'D5'] for dt in (-.004, 0, .004))
pad = lp(pad, 1800) * env(tt, .04, d)
finish('bucket', mix((imp, 0, 1), (pad, 0, .26), (bell(hz('D5'), .8, 1.2, 2), 0, .4), (bell(hz('A5'), .7, 1.2, 2), .04, .3), (sparkle(.4, 9), .1, .4)), tail=1.1, air=2800)

# CLUNK: "not yet" (bucket not full, special gem can't be picked, board locked at a lower pitch).
# A dull, muffled wooden knock on D3 with a short low thud. No reverb sparkle: it should feel inert.
knock = lp(marimba(hz('D3'), .18), 900)
thud = sweep(110, 60, .1) * env(T(.1), .001, .1)
finish('clunk', mix((knock, 0, .9), (thud, 0, .7), (lp(noise(.02), 1200) * env(T(.02), .0005, .02), 0, .25)), tail=.25)

# SNAP: a weak slingshot pull. The band slackens: a short low pluck that bends down, no whoosh.
sn = pluck(hz('A2'), .22) * env(T(.22), .001, .22)
finish('snap', mix((lp(sn, 1800), 0, .9), (sweep(260, 120, .08) * env(T(.08), .002, .08), 0, .35)), tail=.3)

# SPILL: dust landing in a full bucket sparks over the rim. Tiny, high, quick: two bell ticks and a fizz.
fz = lp(hp(noise(.08), 900), 2200) * env(T(.08), .001, .08)
finish('spill', mix((bell(hz('C#5'), .18, .7, 2.0), 0, .5), (bell(hz('D5'), .18, .7, 2.0), .03, .4), (fz, 0, .15)), tail=.35, air=2600)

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

# BOOM: big matches and cascades. A deep sub thump with a bright D-minor shimmer on top, for bombast.
sub = sweep(90, 38, .45) * env(T(.45), .002, .45)
shim = mix(*[(bell(hz(nm), .6, 1.0, 2.0), 0, g) for nm, g in (('D4', .4), ('A4', .3), ('F4', .25))])
finish('boom', mix((sub, 0, 1), (lp(noise(.05), 3000) * env(T(.05), .0005, .05), 0, .4), (shim, .01, .5), (sparkle(.3, 6), .03, .3)), tail=.8, air=2600)
