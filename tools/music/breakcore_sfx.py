"""Remix sound set (Options > Sounds), Jamil Dec 2026: the old foley and GPT sets were too plinky. Everything is built from
the music's own breakcore kit (soft kick, brushy snare, toms, crash), low and dry, with a little vinyl crackle on each; the
big moments get a low church bell in D and a synthesised choir "ah" (formant filtered). No high glassy tones.
Writes audio/sfx_gpt/*.ogg (the Remix folder audio.js loads). Usage: python3 tools/music/breakcore_sfx.py
"""
import os, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
rng = np.random.default_rng(7)
OUT = 'audio/sfx_gpt'
D2 = 73.42  # the game's key is D

def T(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def drive(x, k): return np.tanh(x * k) / np.tanh(k)
def pad(x, d): return np.pad(x, (0, max(0, int(d * SR) - len(x))))[:int(d * SR)] if d else x
def mix(*parts):
    n = max(int(at * SR) + len(p) for at, p in parts); out = np.zeros(n)
    for at, p in parts: i = int(at * SR); out[i:i + len(p)] += p
    return out
def room(x, d=.35, wet=.3):
    ir = filt(noise(d), 'lowpass', 3500) * np.exp(-T(d) * 12); ir /= np.sqrt(np.sum(ir ** 2))
    x = np.pad(x, (0, len(ir))); return x + np.convolve(x, ir)[:len(x)] * wet
def crackle(n, amt=.04):
    c = np.zeros(n); idx = rng.integers(0, n, max(1, n // 900)); c[idx] = rng.uniform(-1, 1, len(idx)) * rng.uniform(.2, 1, len(idx)) ** 3
    return filt(c, 'highpass', 1200) * amt * 6
def fadeout(x, ms=15): k = min(len(x), int(SR * ms / 1000)); x = x.copy(); x[-k:] *= np.linspace(1, 0, k); return x

# ---------- the kit ----------
def kick(f0=D2 * .75, punch=80, dec=10, d=.35, v=1):
    t = T(d); f = f0 + punch * np.exp(-t * 30); return drive(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * dec) * 1.2, 1.6) * v
def snare(d=.3, v=1, tone=180, bright=5000):
    t = T(d); tn = np.sin(2 * np.pi * tone * t) * np.exp(-t * 26)
    nz = filt(filt(noise(d), 'highpass', 700), 'lowpass', bright) * np.exp(-t * 12); return (tn * .5 + nz) * v
def rim(v=1):  # a dry, woody rim click (low, not a glassy tick)
    t = T(.07); return (np.sin(2 * np.pi * 420 * t) * .7 + filt(noise(.07), 'bandpass', [900, 2200]) * .6) * np.exp(-t * 70) * v
def tom(f=D2 * 1.5, d=.4, v=1):
    t = T(d); ff = f * (1 + .5 * np.exp(-t * 18)); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 9) * v + filt(noise(d), 'lowpass', 1200) * np.exp(-t * 40) * .2 * v
def brush(d=.25, v=1): return filt(filt(noise(d), 'highpass', 1200), 'lowpass', 4500) * np.exp(-T(d) * 14) * v
def crash(d=1.4, v=1): return filt(filt(noise(d), 'highpass', 1800), 'lowpass', 7000) * np.exp(-T(d) * 2.6) * v
def swell(d=.5, v=1):  # reversed cymbal into the hit
    return (filt(noise(d), 'highpass', 1500) * np.exp(-T(d) * 4))[::-1] * np.linspace(0, 1, int(d * SR)) ** 2 * v
def gabber(v=1):
    t = T(.45); f = 48 + 170 * np.exp(-t * 26); return filt(drive(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) * 5, 6), 'lowpass', 3500) * .8 * v
def sub(f=D2 * .5, d=.6, v=1): t = T(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 5) * v
def sweep(d, f0, f1, v=1, q=.3):  # filtered noise rising/falling (wind, risers)
    n = int(d * SR); x = noise(d); out = np.zeros(n); seg = 512
    for i in range(0, n, seg):
        f = f0 * (f1 / f0) ** (i / n); out[i:i + seg] = filt(x[max(0, i - 2048):i + seg], 'bandpass', [f * (1 - q), f * (1 + q)])[-len(out[i:i + seg]):]
    return out * v
def tapestop(x, d=.4):  # vinyl brake: pitch slides down to nothing
    n = int(d * SR); r = np.linspace(1, .05, n); pos = np.cumsum(r); pos = pos[pos < len(x) - 1]
    return np.interp(pos, np.arange(len(x)), x) * np.linspace(1, 0, len(pos))

# ---------- bell and choir ----------
def bell(f0=D2, d=4.0, v=1):
    t = T(d); x = sum(a * np.sin(2 * np.pi * f0 * r * t) * np.exp(-t * 6 / dd) for r, a, dd in
                      [(.5, .5, 7), (1, .9, 5.5), (1.19, .35, 4), (1.5, .3, 3.5), (2, .45, 3), (2.74, .15, 2), (3, .12, 1.8)])
    return filt(x, 'lowpass', 2500) * v
def choir(notes, d=1.5, att=.35, rel=.5, v=1, vowel='a'):
    t = T(d); x = np.zeros(len(t))
    for nf in notes:
        for k in range(4):  # a few voices per note, detuned, with slow vibrato
            f = nf * (1 + rng.uniform(-.006, .006)) * (1 + .004 * np.sin(2 * np.pi * (5 + rng.uniform(-.4, .4)) * t + rng.uniform(0, 6)))
            ph = np.cumsum(f) / SR; x += 2 * (ph % 1) - 1
    F = {'a': [(800, 1), (1150, .6), (2900, .2)], 'o': [(450, 1), (800, .5), (2830, .1)]}[vowel]
    y = sum(g * filt(x, 'bandpass', [f * .88, f * 1.12]) for f, g in F) + filt(noise(d), 'bandpass', [600, 1400]) * .4  # breath
    env = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (d - t) / rel)); return y * env / (len(notes) * 4) * v
def hz(semi, base=D2 * 2): return base * 2 ** (semi / 12)  # semitones from D3

def stereo_safe(x, peak):
    x = x / (np.max(np.abs(x)) + 1e-9) * peak; return x
def save(name, x, peak=.89, crack=.03, tail=.04):
    x = np.asarray(x, float); x = filt(filt(x, 'highpass', 30), 'lowpass', 7000)  # nothing shrill
    x = x + crackle(len(x), crack) * np.max(np.abs(x))
    x = fadeout(np.concatenate([x, np.zeros(int(tail * SR))]), 20); x = stereo_safe(x, peak)
    wav = f'/tmp/_sfx_{name}.wav'
    with wave.open(wav, 'w') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libvorbis', '-q:a', '4', f'{OUT}/{name}.ogg'], check=True); os.remove(wav)

os.makedirs(OUT, exist_ok=True)
# board: matches are kick + rim (pitched up the scale by the game), pops are soft brushed ghost notes
save('match_a', mix((0, kick(d=.22, dec=16) * .8), (0, rim(.5))), .8)
save('match_b', mix((0, kick(f0=D2 * .8, d=.22, dec=16) * .8), (0.005, rim(.45)), (0, brush(.1, .3))), .8)
save('pop', mix((0, snare(.09, .5, tone=220, bright=3500)), (0, kick(d=.08, dec=30) * .3)), .55, crack=.02, tail=.01)
save('forge', mix((0, swell(.38, .7)), (.38, kick(d=.3) * .9), (.38, snare(.3, .8)), (.38, crash(.5, .25))), .85)
save('gold_a', mix((0, tom(D2 * 2, .3)), (0, brush(.15, .35))), .75)
save('gold_b', mix((0, tom(D2 * 2.25, .3)), (.0, brush(.15, .3))), .75)
save('gold_perfect', mix((0, tom(D2 * 2, .3, .8)), (.09, tom(D2 * 3, .45)), (.09, crash(.6, .2)), (.09, choir([hz(0), hz(7)], .6, .05, .4, .6))), .85)
save('fizzle', tapestop(mix((0, snare(.3, .8)), (0, kick(d=.3)))), .7)
save('sling', mix((0, sweep(.25, 400, 2500, .6)), (.24, kick(d=.25)), (.24, rim(.6))), .8)
save('bucket', mix((0, tom(D2 * 1.5, .25, .7)), (.07, tom(D2 * 1.33, .25, .8)), (.14, tom(D2, .35))), .8)
save('clunk_a', filt(kick(d=.16, dec=25, punch=30), 'lowpass', 800), .7, crack=.01)
save('clunk_b', filt(kick(f0=D2 * .7, d=.16, dec=25, punch=30), 'lowpass', 700), .7, crack=.01)
save('snap', mix((0, rim(1)), (0, snare(.12, .5, bright=3000))), .75)
save('spill', mix(*[(i * .045, brush(.12, .5 - i * .05)) for i in range(7)]), .6)
save('hit_a', room(mix((0, kick(d=.3)), (0, snare(.3, .9))), .3, .25), .95)
save('hit_b', room(mix((0, kick(f0=D2 * .8, d=.3)), (.01, snare(.3, .85, tone=160))), .3, .25), .95)
save('crush', mix((0, gabber()), (0, crash(1.0, .35)), (0, sub(d=.6, v=.6))), .95)
save('anvil', mix((0, kick(d=.2)), (.11, snare(.15, .8)), (.22, kick(d=.2)), (.29, snare(.12, .5)), (.36, snare(.3, 1)), (.36, crash(.5, .25))), .9)
save('boom', mix((0, kick(f0=D2 * .5, d=.6, dec=6)), (0, sub(d=.6, v=.7)), (0, crash(.6, .2))), .9)
save('vial', mix(*[(i * .08, tom(D2 * (2.5 - i * .3), .18, .8)) for i in range(4)]), .7)
save('drain', mix((0, choir([hz(-12), hz(-9)], 1.4, .3, .6, .8, 'o')), (0, sweep(1.4, 1200, 200, .4))), .7)
save('curse', mix((0, choir([hz(-12), hz(-11), hz(-5)], 1.8, .2, .8, 1, 'o')), (0, sub(D2 * .5, 1.8, .5)), (0, filt(swell(.8, .4), 'lowpass', 2500))), .8)
save('bell', mix((0, bell(D2, 4.0)), (0, choir([hz(-12), hz(-5), hz(0)], 3.0, .5, 2.0, .5, 'a'))), .9, crack=.015)
save('armour_drop', mix((0, crash(.5, .5) * np.exp(-T(.5) * 6)), (0, tom(D2, .5)), (.12, tom(D2 * .9, .4, .6))), .85)
save('blade_draw', mix((0, swell(.4, .8)), (.4, rim(.7))), .7)
save('footstep_a', filt(kick(d=.18, dec=20, punch=20), 'lowpass', 500) * .7 + np.pad(brush(.08, .15), (0, int(.18 * SR) - int(.08 * SR))), .6, crack=.02)
save('footstep_b', filt(kick(f0=D2 * .65, d=.18, dec=20, punch=20), 'lowpass', 450) * .7, .6, crack=.02)
save('ward', choir([hz(0), hz(3), hz(7)], 1.5, .4, .7, 1), .7)
save('ward_block', mix((0, rim(1)), (0, kick(d=.3)), (0, choir([hz(0), hz(7)], .8, .02, .6, .7))), .85)
save('heal', choir([hz(0), hz(5), hz(9)], 1.1, .25, .6, 1), .65)
save('foe_heal', choir([hz(-12), hz(-9), hz(-4)], 1.3, .3, .7, 1, 'o'), .65)
save('eldritch', mix((0, choir([hz(-11), hz(-5), hz(1)], 1.4, .2, .3, 1)[::-1]), (1.3, gabber(.8)), (1.3, crash(.7, .3))), .85)
save('freeze', mix((0, sweep(.8, 3000, 800, .5, .15)), (0, choir([hz(7), hz(10)], .8, .1, .5, .6, 'o'))), .6)
save('power_full', mix((0, sweep(1.0, 200, 2500, .6)), (.95, kick(d=.3)), (.95, crash(.4, .2))), .7)
save('summon', mix((0, swell(1.0, .7)), (1.0, gabber()), (.6, choir([hz(-12), hz(-6)], 1.0, .3, .5, .7, 'o'))), .9)
save('feathers', mix(*[(i * .11 + rng.uniform(0, .04), brush(.14, .5 - i * .03)) for i in range(12)]), .5)
save('star', mix((0, rim(.6)), (0, choir([hz(7), hz(12)], 1.0, .03, .7, .9))), .65)
save('portal', mix((0, swell(1.2, .5)), (0, sweep(2.0, 1500, 120, .5)), (0, sub(D2 * .5, 2.0, .5)), (.4, choir([hz(-12), hz(-11)], 1.6, .4, .6, .6, 'o'))), .8)
save('wind', sweep(1.5, 300, 900, 1, .4) * np.sin(np.pi * T(1.5) / 1.5), .55)
print('wrote', len(os.listdir(OUT)), 'files to', OUT)
