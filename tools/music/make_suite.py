"""Eight more tracks for Gothic Match R: I Remember Your Name, composed and rendered in one go (python3 make_suite.py [key ...]).

Each track is written as MIDI (composer below: chord progression, sections with an energy level, pad / bass /
arpeggio / lead / counter-line / bell parts, melodies built from 2-bar motifs on D harmonic minor bent to each chord),
rendered with fluidsynth (GM soundfont, as the other themes), and mixed with a synthesised drum stem (no samples):
Think- and Amen-style breaks cut and edited per style (soft lofi, military rudiments, jungle, hard breakcore with
gabber, boom-bap, a half-speed heartbeat). Battle tracks also get a rage version (harder drums, a distorted lead and
brass stabs on top), the same length so the game can crossfade bar for bar. Every track loops seamlessly.

  oren     Garrison Bell      Captain Oren: resolute march, 150 BPM, brass, low strings, snare rudiments.
  dask     The Counting House Warlord Dask (remade 4 Dec): suave noir kingpin, 170 BPM, muted trumpet, harpsichord, cello.
  zabulon  Sunday Mass        Zabulon (remade 4 Dec): cold disdain, 172 BPM, organ lead, harp, choir, tolling bell.
  kell     Rust and Rope      Keller (4 Dec): the captive clerk, 156 BPM, clarinet, bassoon, pizzicato, soft jungle.
  vesper   Vesper's Prowl     the familiar: sly, stalking jungle, 165 BPM, pizzicato, celesta, clarinet.
  andressa Andressa's Quarrel the archer: quick and nimble, 172 BPM, harpsichord, flute, nylon guitar, two-step breaks.
  vigil    Vigil              prelude dialogue: still and tense, 84 BPM, music box, choir, cello, soft half-time break.
  pedlar   The Pedlar's Lantern  merchant: warm, a little mischievous, 108 BPM swung boom-bap, harpsichord, accordion.
  victory  Candles Gutter     victory: triumphant but gothic, 128 BPM, church organ, choir, bells, D major at the close.
  defeat   Ashen Requiem      defeat: mournful, 66 BPM, cello, piano, strings, a slow heartbeat.
  lorcan   Two Faces          Jack Lorcan: sly alley shuffle turning regretful, 160 BPM, accordion, nylon guitar, English horn, viola.
  aisling  Vigil (Aisling remix) Aisling: the prelude theme doubled to 168 BPM, music box, choir, sultry cello, flute, jungle breaks.
  ruck     Last Orders        Smilin' Harrow: a rowdy, drunken pub stomp, 158 BPM, fiddle, accordion, honky-tonk piano, tuba.
  isolde   Steel and Shadow   Isolde: cold, driving, devoted, 176 BPM, synth bass, harp, sweep pad, violin, trombone, hard breaks.
  august   The General's Oath August: stately, tragic, martial, 164 BPM, French horn, strings, harp, cello, snare rudiments.
  august3  Oath Unbroken      August risen (finale): the same oath, holy and apocalyptic, 176 BPM, choir, organ, trumpet, bells.
"""
import os, sys, wave, subprocess
import numpy as np
from scipy.signal import butter, sosfilt
from mutil import Song, n as nn, PPQ

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
BUILD = os.path.join(HERE, 'build'); os.makedirs(BUILD, exist_ok=True)
SF2 = next(p for p in ('/usr/share/sounds/sf2/FluidR3_GM.sf2', '/usr/share/sounds/sf2/default-GM.sf2') if os.path.exists(p))
SR = 44100
PC = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
QUAL = {'m': [0, 3, 7], 'M': [0, 4, 7], '7': [0, 4, 7, 10], '7b9': [0, 4, 7, 10, 13], 'dim7': [0, 3, 6, 9], 'm6': [0, 3, 7, 9],
        'sus4': [0, 5, 7], 'maj7': [0, 4, 7, 11], 'm7b5': [0, 3, 6, 10], 'm7': [0, 3, 7, 10], 'madd9': [0, 3, 7, 14], '5': [0, 7, 12]}
HMIN = [2, 4, 5, 7, 9, 10, 1]  # D harmonic minor pitch classes

# ---------------------------------------------------------------- composer
RHY = {  # 1-bar rhythms: (16th step, length in 16ths)
    'march': [[(0, 4), (4, 2), (6, 2), (8, 4), (12, 4)], [(0, 3), (3, 1), (4, 4), (8, 8)]],
    'lyric': [[(0, 6), (6, 2), (8, 8)], [(0, 4), (4, 4), (8, 4), (12, 4)], [(0, 12), (12, 4)]],
    'sly': [[(0, 2), (3, 1), (4, 2), (8, 2), (10, 1), (11, 3)], [(0, 1), (2, 2), (6, 2), (8, 6)], [(1, 2), (4, 1), (6, 2), (10, 2), (12, 4)]],
    'drive': [[(0, 2), (2, 2), (4, 2), (6, 2), (8, 2), (10, 2), (12, 4)], [(0, 3), (3, 3), (6, 2), (8, 3), (11, 3), (14, 2)]],
    'brute': [[(0, 3), (3, 3), (6, 2), (8, 8)], [(0, 2), (2, 2), (4, 4), (8, 2), (10, 2), (12, 4)]],
    'nimble': [[(0, 1), (1, 1), (2, 2), (4, 1), (5, 1), (6, 2), (8, 2), (10, 2), (12, 2), (14, 2)], [(0, 2), (2, 1), (3, 1), (4, 4), (8, 1), (9, 1), (10, 2), (12, 4)]],
    'slow': [[(0, 8), (8, 8)], [(0, 12), (12, 4)], [(0, 16)]],
}


def chord_pcs(ch):
    root, q = ch; r = PC[root]; return [(r + i) % 12 for i in QUAL[q]]


def scale_for(ch):  # D harmonic minor, bent so it never clashes with the chord (Neapolitan Eb, Picardy F#, C natural...)
    cp = chord_pcs(ch); out = []
    for s in HMIN:
        alt = [c for c in cp if (c - s) % 12 in (1, 11)]
        out.append(alt[0] if alt and s not in cp else s)
    return sorted(set(out))


def notes_in(pcs, lo, hi): return [m for m in range(lo, hi + 1) if m % 12 in pcs]


def compose(sp, rage=False):
    rng = np.random.default_rng(sp['seed'] + (0 if not rage else 0))  # same melody in both versions
    import random; random.seed(sp['seed'])
    s = Song(sp['bpm'], sp['title'], seed=sp['seed'])
    I = sp['inst']; ch = 0
    for role, prog in I.items():
        s.track(role, ch, prog, reverb=sp.get('rv', 80)); ch += 1
        if ch == 9: ch = 10
    if rage:
        s.track('r_lead', 11, 30, reverb=40); s.track('r_brass', 12, 61, reverb=50); s.track('r_timp', 13, 47, reverb=60)
    B = 16 * PPQ // 4; S = PPQ // 4  # ticks per bar, per 16th
    chords = []  # chord for every bar
    for (c, q, nb) in sp['prog']: chords += [(c, q)] * nb
    # long themes (Dec 2026, Jamil: loop fatigue): bars 0..63 are the original tune; then a development section with its
    # own motifs over the progression started from its middle (or sp['prog2']), then the tune returns for the last 16 bars
    dev0 = sp.get('ext'); dev1 = sp['bars'] - 16
    chords2 = []
    for (c, q, nb) in sp.get('prog2', []): chords2 += [(c, q)] * nb
    if not chords2: h = len(chords) // 2; chords2 = chords[h:] + chords[:h]
    def dev(bar): return dev0 is not None and dev0 <= bar < dev1
    def CH(bar): return chords2[(bar - dev0) % len(chords2)] if dev(bar) else chords[bar % len(chords)]
    secs = []
    for (nb, e) in sp['sections']: secs += [e] * nb
    total = len(secs); assert total == sp['bars'], (sp['key'], total)
    # one 2-bar motif per section type, reused so the tune is memorable
    motifs = {}
    def motif(e, sec_i, bar=0):
        key = (sec_i % 2 + (2 if dev(bar) else 0), e >= 3)  # new motifs in the development (drawn lazily: the first 64 bars stay as they were)
        if key not in motifs:
            r = RHY[sp['rhy']]; a = r[rng.integers(len(r))]; b = r[rng.integers(len(r))]
            moves = [int(x) for x in rng.choice([-2, -1, -1, 1, 1, 2, 0, 3, -3], 24)]
            motifs[key] = (a, b, moves)
        return motifs[key]
    lead_lo, lead_hi = sp.get('lead_range', (nn('D4'), nn('D6')))
    prev = nn(sp.get('lead_start', 'A4')); sec_i = -1
    for bar in range(total):
        e = secs[bar]; t0 = bar * B; c = CH(bar); cp = chord_pcs(c); sc = scale_for(c)
        if bar == 0 or secs[bar - 1] != e: sec_i += 1
        first_of_chord = bar == 0 or CH(bar - 1) != c
        vel = lambda base: int(base + 7 * e)
        # pad: the chord, voiced close around D4
        if 'pad' in I and e >= sp.get('pad_from', 0) and first_of_chord:
            nbars = 1
            while bar + nbars < total and CH(bar + nbars) == c: nbars += 1
            voic = sorted(notes_in(cp, nn('A3'), nn('A4')))[:4]
            for m in voic: s.add('pad', t0, m, vel(50), nbars * B - 20)
        # bass
        if 'bass' in I and e >= sp.get('bass_from', 1):
            root = notes_in([cp[0]], nn('D2'), nn('C#3'))[0]; pat = sp.get('bass', 'pulse')
            if pat == 'pulse': hits = [(i, 2) for i in range(0, 16, 2)]
            elif pat == 'long': hits = [(0, 16)]
            elif pat == 'march': hits = [(0, 3), (4, 3), (8, 3), (12, 2), (14, 2)]
            elif pat == 'sync': hits = [(0, 3), (3, 3), (6, 2), (10, 3), (13, 3)]
            elif pat == 'walk': hits = [(0, 4), (4, 4), (8, 4), (12, 4)]
            else: hits = [(0, 6), (6, 2), (8, 6), (14, 2)]
            for k, (st, ln) in enumerate(hits):
                m = root
                if pat == 'walk': m = root + [0, 7, 12, 7][k] if k < 4 else root
                elif pat in ('sync', 'march') and k == len(hits) - 1: m = root + 7
                s.add('bass', t0 + st * S, m, vel(70), ln * S - 15)
        # arpeggio
        if 'arp' in I and e >= sp.get('arp_from', 0):
            tones = sorted(notes_in(cp, nn(sp.get('arp_lo', 'D4')), nn(sp.get('arp_hi', 'D6'))))
            step = sp.get('arp_step', 2); shape = sp.get('arp_shape', 'updown')
            seq = tones + tones[-2:0:-1] if shape == 'updown' else tones
            for k, st in enumerate(range(0, 16, step)):
                if sp.get('arp_sparse') and e < 2 and k % 2: continue
                s.add('arp', t0 + st * S, seq[k % len(seq)], vel(42) - (0 if st % 4 == 0 else 8), step * S)
        # lead melody (2-bar motifs, walking the bent scale, landing on chord tones on the strong beats)
        if 'lead' in I and e >= sp.get('lead_from', 2):
            a, b, moves = motif(e, sec_i, bar); rhythm = a if bar % 2 == 0 else b
            pool = notes_in(sc, lead_lo, lead_hi); ctp = notes_in(cp, lead_lo, lead_hi)
            for k, (st, ln) in enumerate(rhythm):
                if st in (0, 8):  # strong beat: nearest chord tone
                    m = min(ctp, key=lambda x: abs(x - prev - moves[k % len(moves)]))
                else:
                    i = min(range(len(pool)), key=lambda j: abs(pool[j] - prev)); i = max(0, min(len(pool) - 1, i + moves[(k + bar) % len(moves)]))
                    m = pool[i]
                prev = m; s.add('lead', t0 + st * S, m, vel(64) + (8 if st == 0 else 0), ln * S - 10)
                if rage and e >= 2: s.add('r_lead', t0 + st * S, m - 12, 92, ln * S - 10)
        # counter-line: long notes a third/sixth under the lead (third chord tone, low)
        if 'counter' in I and e >= sp.get('counter_from', 3):
            for st in (0, 8):
                m = notes_in([cp[min(1, len(cp) - 1)], cp[-1]], nn('F3'), nn('D5'))[int(rng.integers(2))]
                s.add('counter', t0 + st * S, m, vel(52), 8 * S - 20)
        # bells / hits on phrase starts
        if 'bell' in I and first_of_chord and e >= sp.get('bell_from', 1) and bar % sp.get('bell_every', 4) == 0:
            for m in notes_in([cp[0]], nn('D4'), nn('D5'))[:1] + notes_in([cp[-1] if len(cp) < 4 else cp[2]], nn('D5'), nn('C#6'))[:1]:
                s.add('bell', t0, m, vel(55), 16 * S)
        if rage and first_of_chord and e >= 2:
            root = notes_in([cp[0]], nn('D3'), nn('C#4'))[0]
            for st in sp.get('stabs', (0, 6, 12)): s.add('r_brass', t0 + st * S, root, 100, 2 * S); s.add('r_brass', t0 + st * S, root + 7, 96, 2 * S)
            s.add('r_timp', t0, root - 12, 110, 4 * S)
    path = os.path.join(BUILD, f"suite_{sp['key']}{'_rage' if rage else ''}.mid"); s.save(path); return path


# ---------------------------------------------------------------- drums (synthesised, no samples)
rng = np.random.default_rng(7)
def T(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)
def noise(d): return rng.uniform(-1, 1, int(d * SR))
def drive(x, k): return np.tanh(x * k) / np.tanh(k)
def room(x, d=.3, wet=.3):
    ir = filt(noise(d), 'lowpass', 4000) * np.exp(-T(d) * 14); ir /= np.sqrt(np.sum(ir ** 2))
    return x + np.convolve(x, ir)[:len(x)] * wet
def kick(v=1, hard=False):
    t = T(.3); f = 46 + (110 if hard else 80) * np.exp(-t * 30); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (8 if hard else 10))
    return room(drive(x * (1.6 if hard else 1.2), 2.2 if hard else 1.6), .25, .2) * v
def snare(v=1, bright=1.0):
    t = T(.3); tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 26)
    nz = filt(filt(noise(.3), 'highpass', 900), 'lowpass', 5000 + 3000 * bright) * np.exp(-t * 11)
    return room(tone * .5 + nz, .35, .4) * v
def rim(v=1): t = T(.06); return filt(np.sin(2 * np.pi * 820 * t) * np.exp(-t * 90) + noise(.06) * np.exp(-t * 120) * .5, 'highpass', 500) * v * .7
def ride(v=1, bell=False):
    t = T(.8); fs = (531, 802, 1187, 1622) if not bell else (1093, 1640, 2460)
    return filt(sum(np.sign(np.sin(2 * np.pi * f * t)) for f in fs), 'highpass', 3200) * np.exp(-t * 5) * .07 * v
def hat(v=1, open_=False):
    d = .3 if open_ else .05; return filt(noise(d), 'highpass', 6500) * np.exp(-T(d) * (9 if open_ else 55)) * v * .8
def crash(v=1): return filt(noise(2.0), 'highpass', 2400) * np.exp(-T(2.0) * 1.8) * .5 * v
def tom(f, v=1): t = T(.5); return room(np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.exp(-t * 20))) / SR) * np.exp(-t * 7), .4, .4) * v
def gabber(v=1):
    t = T(.4); f = 48 + 170 * np.exp(-t * 26); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6)
    return filt(drive(x * 5, 6), 'lowpass', 4500) * .8 * v
def place(buf, s, at):
    i = int(round(at * SR))
    if 0 <= i < len(buf): e = min(len(buf), i + len(s)); buf[i:e] += s[:e - i]
def resample(x, rate): return x if rate == 1 else np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def fade(x, ms=3):
    k = min(len(x) // 2, int(ms / 1000 * SR))
    if k > 0: x = x.copy(); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
    return x
def crush(x, bits=7, down=3): q = 2 ** bits; return np.repeat((np.round(x * q) / q)[::down], down)[:len(x)]

AMEN = [dict(k=[0, 2, 10, 11], s=[4, 12], g=[7, 9, 15]), dict(k=[0, 2, 10, 11], s=[4, 12], g=[7, 9, 15]),
        dict(k=[0, 2, 10], s=[4, 14], g=[7, 9]), dict(k=[2, 3, 10], s=[4, 14], g=[1, 7, 9])]
THINK = [dict(k=[0, 7, 10], s=[4, 12], g=[9, 14], o=[6]), dict(k=[0, 3, 7, 10], s=[4, 12], g=[9, 15], o=[6])]
BOOM = [dict(k=[0, 7, 10], s=[4, 12], g=[15]), dict(k=[0, 3, 8, 10], s=[4, 12], g=[])]


class Drums:
    def __init__(self, sp):
        self.sp = sp; self.BAR = 4 * 60 / sp['bpm']; self.S16 = self.BAR / 16; self.NS = int(round(self.S16 * SR))
        hard = sp['drums'] in ('hard', 'jungle')
        self.BRK = {'amen': self.render(AMEN, 'amen', hard), 'think': self.render(THINK, 'think', hard), 'boom': self.render(BOOM, 'boom', False)}
    def render(self, bars, kind, hard):
        S16 = self.S16; sw = self.sp.get('swing', .1)
        b = np.zeros(int(len(bars) * self.BAR * SR) + SR); at = lambda st: st * S16 + (S16 * sw if st % 2 else 0)
        for bi, P in enumerate(bars):
            o = bi * self.BAR
            for st in P['k']: place(b, kick(rng.uniform(.85, 1), hard), o + at(st))
            for st in P['s']: place(b, snare(rng.uniform(.8, .9), 1.3 if hard else .8), o + at(st))
            for st in P['g']: place(b, snare(rng.uniform(.16, .26)), o + at(st))
            if kind == 'amen':
                for st in range(0, 16, 2): place(b, ride(.8 if st % 4 == 0 else .55, bell=st % 8 == 0), o + at(st))
            elif kind == 'boom':
                for st in range(0, 16, 2): place(b, hat(.3 if st % 4 == 0 else .16), o + at(st))
            else:
                for st in range(16):
                    if st not in P.get('o', []): place(b, hat(.26 if st % 2 == 0 else .12), o + at(st))
                for st in P.get('o', []): place(b, hat(.22, True), o + at(st))
        return b[:int(len(bars) * self.BAR * SR)]
    def sl(self, kind, i, k=1): src = self.BRK[kind]; i %= len(src) // self.NS; return src[i * self.NS:i * self.NS + k * self.NS]
    def straight(self, kind, bar): tot = len(self.BRK[kind]) // self.NS // 16; return [(st, self.sl(kind, (bar % tot) * 16 + st)) for st in range(16)]
    def chop(self, kind):
        tot = len(self.BRK[kind]) // self.NS
        return [(st, self.sl(kind, 0 if st == 0 else int(rng.choice([4, 12, 20, 28])) % tot if st in (4, 12) else int(rng.integers(0, tot)))) for st in range(16)]
    def stutter(self, at, src, reps, div, kind): p = fade(self.sl(kind, src)[:int(self.NS / div)]); return [(at + k / div, p) for k in range(reps)]
    def machinegun(self, at, beats, kind='amen', src=4): p = fade(self.sl(kind, src)[:self.NS // 2]); k = int(beats * 8); return [(at + i / 2, p * (.4 + .6 * i / max(1, k - 1))) for i in range(k)]
    def rush(self, at, steps, kind, src=4, top=4):
        ev, pos = [], at
        while pos < at + steps - 1e-6:
            f = (pos - at) / steps; div = 1 if f < .35 else 2 if f < .7 else top; rate = 1 + .4 * f
            ev.append((pos, fade(resample(self.sl(kind, src)[:int(self.NS / div * rate) + 2], rate)) * (.5 + .5 * f))); pos += 1 / div
        return ev
    def halfspeed(self, kind, bar): return [(st * 2, resample(self.sl(kind, bar * 8 + st), .5)) for st in range(8)]
    def doubletime(self, kind, bar): return [(st / 2, resample(self.sl(kind, (bar * 32 + st) % (len(self.BRK[kind]) // self.NS)), 2.0)) for st in range(32)]
    def bar_buf(self, events, g=1.0):
        buf = np.zeros(int(self.BAR * SR) + 2 * SR)
        for st, x in events: place(buf, fade(x) * g, st * self.S16)
        return buf

    def build(self, rage):
        sp = self.sp; style = sp['drums']; L = int(round(sp['bars'] * self.BAR * SR)); out = np.zeros(L + 4 * SR)
        lv = []
        for (nb, e) in sp['sections']: lv += [e] * nb
        kind = {'soft': 'think', 'military': 'think', 'jungle': 'amen', 'hard': 'amen', 'boombap': 'boom', 'heartbeat': 'think', 'organ': 'think'}[style]
        for bar in range(sp['bars']):
            e = lv[bar] + (1 if rage and lv[bar] >= 1 else 0); e = min(e, 5)
            last = bar + 1 < sp['bars'] and lv[bar + 1] != lv[bar]; ev = []; post = None; g = 1.0; gab = False; extra = []
            if style == 'heartbeat':
                if e >= 1:
                    for q in (0, 8): extra += [(q, kick(.9)), (q + 1.6, kick(.55))]
                if e >= 2: extra += [(12, snare(.25, .3))]
                if e >= 3: ev = self.halfspeed('think', bar); post = lambda x: filt(x, 'lowpass', 1800); g = .6
            elif e == 1:
                ev = self.halfspeed(kind, bar) if style in ('soft', 'organ') else self.straight(kind, bar)
                post = lambda x: filt(x, 'lowpass', 1200); g = .6
            elif e == 2:
                ev = self.straight(kind, bar); post = lambda x: filt(x, 'lowpass', 4500 if style in ('soft', 'boombap') else 7000); g = .85
                if last: ev = ev[:12] + self.stutter(12, 4, 4, 1, kind)
            elif e >= 3:
                ev = self.straight(kind, bar)
                if style in ('jungle', 'hard') and bar % 2: ev = self.chop(kind)
                if e >= 4 and style in ('jungle', 'hard', 'military', 'organ') and bar % 4 == 3: ev = ev[:12] + self.machinegun(12, 1, kind)
                if last: ev = ev[:8] + self.rush(8, 8, kind, 4 if kind != 'amen' else 12, 8 if e >= 4 else 4)
                if style == 'boombap': post = lambda x: filt(x, 'lowpass', 5000)
                if e >= 4 and style == 'hard': gab = True
                if e >= 5: post = lambda x: crush(x, 7, 3) * .7 + x * .5
            if style == 'military' and e >= 2:  # snare rudiments over the break: drags and a roll into every 2nd bar
                extra += [(st, snare(.22, .6)) for st in (14, 14.5, 15, 15.5)] if bar % 2 else [(2.5, snare(.18, .6)), (3, snare(.3, .6))]
                if e >= 3: extra += [(0, kick(.9, True)), (8, kick(.8, True))]
            if style == 'jungle' and e >= 2: extra += [(st, rim(.35)) for st in (3, 6, 11)]
            if style == 'hard' and e >= 3 and bar % 2 == 0: extra += [(0, tom(70, .7)), (6, tom(70, .5)), (10, tom(55, .7))]  # war drums
            if not ev and not extra: continue
            x = self.bar_buf(ev, g)
            for st, s_ in extra: place(x, s_, st * self.S16)
            if post is not None: x = post(x)
            if gab:
                for q in range(4): place(x, gabber(.7), q * 4 * self.S16)
            place(out, x, bar * self.BAR)
            if bar > 0 and lv[bar] != lv[bar - 1] and e >= 2: place(out, crash(.7), bar * self.BAR)
        return drive(filt(out, 'lowpass', 9500), 1.3), L


def stem(mid_in, wav_out):
    subprocess.run(['fluidsynth', '-ni', '-g', '0.6', '-R', '1', '-C', '1', '-r', str(SR), '-F', wav_out, SF2, mid_in], check=True, capture_output=True)
    w = wave.open(wav_out); return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, w.getnchannels()).astype(np.float32) / 32768
def fold(a, L):  # wrap the reverb tail past the loop point back onto the start: seamless loop
    a = np.pad(a, ((0, max(0, L + 4 * SR - len(a))), (0, 0)))[:L + 4 * SR]; body = a[:L].copy(); body[:len(a) - L] += a[L:]; return body
def kick_env(d):
    e = np.abs(filt(d, 'lowpass', 120)); e = filt(e, 'lowpass', 12); e /= e.max() + 1e-9; return 1 - .2 * np.clip(e * 1.6, 0, 1)
def texture(L, bars, BAR, rain=.05, crackle=.5):
    n = L; r = filt(filt(rng.uniform(-1, 1, n), 'highpass', 900), 'lowpass', 5000) * rain
    r *= 1 + .3 * np.sin(2 * np.pi * np.arange(n) / SR / 9.0)
    cr = np.zeros(n); idx = rng.integers(0, n, int(bars * BAR * 22)); cr[idx] = rng.uniform(-1, 1, len(idx)) * rng.uniform(.1, 1, len(idx)) ** 3
    return r + filt(cr, 'highpass', 1500) * crackle


def make(sp):
    D = Drums(sp); out = []
    mus = None
    for rage in ((False, True) if sp['rage'] else (False,)):
        d, L = D.build(rage); d = np.pad(d, (0, max(0, L + 4 * SR - len(d))))[:L + 4 * SR]
        body = d[:L].copy(); body[:len(d) - L] += d[L:]; d = body
        if mus is None:
            mus = fold(stem(compose(sp), os.path.join(BUILD, f"suite_{sp['key']}.wav")), L)
            for c in range(2): mus[:, c] = filt(mus[:, c], 'lowpass', sp.get('warm', 8000)) * .85 + mus[:, c] * .15
        m = mus / np.max(np.abs(mus))
        dg = sp.get('drum_gain', .26) * (1.25 if rage else 1)
        mix = m * kick_env(d)[:, None] * .85 + d[:, None] * np.array([[.96, .92]]) * dg / (np.max(np.abs(d)) + 1e-9)
        if sp.get('tex'): mix += texture(L, sp['bars'], D.BAR, *sp['tex'])[:, None] * np.array([[1, .9]]) * .35
        if rage:
            rfx = fold(stem(compose(sp, True), os.path.join(BUILD, f"suite_{sp['key']}_rage.wav")), L)
            rfx = rfx - mus * (np.max(np.abs(rfx)) / (np.max(np.abs(mus)) + 1e-9)) * 0  # the rage render already includes the tune
            for c in range(2): rfx[:, c] = filt(rfx[:, c], 'highpass', 50); rfx[:, c] = crush(rfx[:, c], 9, 2) * .5 + rfx[:, c] * .5
            mix = mix * .55 + rfx / np.max(np.abs(rfx)) * .5
        mix = drive(mix * 1.1, 1.2); mix = mix / np.max(np.abs(mix)) * .95
        name = sp['file'] + ('_rage' if rage else ''); wav = os.path.join(BUILD, name + '.wav')
        with wave.open(wav, 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libopus', '-b:a', sp.get('kbps', '72k'), os.path.join(ROOT, 'audio', name + '.ogg')], check=True)
        print('done', name, round(L / SR, 1), 's')


# ---------------------------------------------------------------- the eight tracks
# sections: (bars, energy 0..4). energy gates the parts (pad 0+, arp 0+, bass 1+, lead 2+, counter 3+) and the drums.
SUITE = [
    dict(key='oren', file='theme_oren', title='Garrison Bell', bpm=150, bars=64, seed=150, rage=True, rhy='march', drums='military', swing=.04,
         prog=[('D', 'm', 2), ('Bb', 'M', 2), ('G', 'm', 2), ('A', '7', 2)],
         sections=[(8, 1), (16, 3), (8, 2), (16, 4), (8, 2), (8, 1)],
         inst=dict(pad=48, bass=43, arp=14, lead=60, counter=57, bell=14), bass='march', arp_step=4, arp_lo='D4', arp_hi='A5',
         lead_range=(nn('A3'), nn('D5')), lead_start='D4', stabs=(0, 4, 8, 12), warm=7000, tex=(.02, .2)),
    # Dask (remade 4 Dec 2026, Jamil: the courtly kingpin of the Channel's smuggling, not a brute): a suave noir crime-lord
    # walk. Muted trumpet lead, harpsichord counting coins, cello answering, celesta glints, a Neapolitan Eb for the menace.
    dict(key='dask', file='theme_dask', title='The Counting House', bpm=170, bars=64, seed=181, rage=True, rhy='sly', drums='jungle', swing=.1,
         prog=[('D', 'm', 1), ('Bb', 'maj7', 1), ('G', 'm7', 1), ('A', '7b9', 1), ('D', 'm', 1), ('Eb', 'M', 1), ('E', 'm7b5', 1), ('A', '7', 1)],
         sections=[(8, 1), (16, 3), (8, 2), (16, 4), (16, 3)],
         inst=dict(pad=48, bass=32, arp=6, lead=59, counter=42, bell=8), bass='walk', arp_step=2, arp_sparse=True, arp_lo='D4', arp_hi='D6',
         lead_range=(nn('A3'), nn('A5')), lead_start='D4', bell_every=4, stabs=(0, 6, 10), warm=8000, drum_gain=.28, tex=(.0, .35)),
    dict(key='vesper', file='theme_vesper', title="Vesper's Prowl", bpm=165, bars=64, seed=165, rage=True, rhy='sly', drums='jungle', swing=.12,
         prog=[('D', 'm6', 2), ('E', '7b9', 2), ('G', 'm6', 2), ('A', '7', 2)],
         sections=[(8, 1), (16, 3), (8, 2), (16, 4), (16, 2)],
         inst=dict(pad=49, bass=33, arp=45, lead=71, counter=8, bell=9), bass='walk', arp_step=4, arp_sparse=True, arp_lo='A3', arp_hi='F5',
         lead_range=(nn('D4'), nn('D6')), lead_start='F4', stabs=(0, 10), warm=7500, tex=(.03, .4)),
    dict(key='andressa', file='theme_andressa', title="Andressa's Quarrel", bpm=172, bars=64, seed=172, rage=True, rhy='nimble', drums='jungle', swing=.06,
         prog=[('D', 'm', 1), ('C', 'M', 1), ('Bb', 'M', 1), ('A', '7', 1), ('G', 'm', 1), ('Bb', 'M', 1), ('E', 'm7b5', 1), ('A', '7', 1)],
         sections=[(8, 2), (16, 3), (8, 1), (16, 4), (16, 3)],
         inst=dict(pad=48, bass=32, arp=6, lead=73, counter=24), bass='pulse', arp_step=2, arp_lo='D4', arp_hi='D6',
         lead_range=(nn('D5'), nn('D6')), lead_start='A5', stabs=(0, 6, 12), warm=9000),
    # Jack Lorcan: the con man unmasked. Starts as a sly back-alley shuffle (nylon guitar, accordion), turns earnest and
    # regretful (English horn lead, viola counter-line over Bbmaj7 and a Gm6 that won't resolve), jungle breaks with a limp
    # in the swing that straightens out at the peak.
    dict(key='lorcan', file='theme_lorcan', title='Two Faces', bpm=160, bars=64, seed=160, rage=True, rhy='sly', drums='jungle', swing=.1,
         prog=[('D', 'm', 2), ('Bb', 'maj7', 2), ('G', 'm6', 2), ('A', '7b9', 2)],
         sections=[(8, 1), (16, 2), (8, 3), (16, 4), (16, 2)],
         inst=dict(pad=21, bass=33, arp=24, lead=69, counter=41, bell=14), bass='walk', arp_step=2, arp_sparse=True, arp_lo='D4', arp_hi='D5',
         lead_range=(nn('A3'), nn('A5')), lead_start='D4', stabs=(0, 6, 10), warm=7500, tex=(.03, .45)),
    # Isolde: the enforcer. Cold and precise (driving synth bass, harp ostinato, a sweeping eldritch pad), with a violin
    # line that is pure devotion to Jack; a Neapolitan Eb for the shadow in her blade; hard breaks.
    dict(key='isolde', file='theme_isolde', title='Steel and Shadow', bpm=176, bars=64, seed=176, rage=True, rhy='drive', drums='hard', swing=.03,
         prog=[('D', 'm', 1), ('F', 'M', 1), ('Bb', 'maj7', 1), ('A', '7', 1), ('G', 'm', 1), ('Eb', 'M', 1), ('E', 'm7b5', 1), ('A', '7b9', 1)],
         sections=[(8, 2), (16, 3), (8, 1), (16, 4), (16, 3)],
         inst=dict(pad=95, bass=38, arp=46, lead=40, counter=57, bell=9), bass='sync', arp_step=2, arp_lo='D4', arp_hi='D6', arp_shape='up',
         lead_range=(nn('D4'), nn('D6')), lead_start='A4', bell_every=4, stabs=(0, 4, 8, 12), warm=8500, drum_gain=.28),
    # Aisling: a remix of Vigil (Jamil). Same progression and melodic seed (84) as the prelude theme, its music box and
    # choir kept, doubled to 168 BPM over sly jungle breaks, a cello lead turned sultry, flute answering; rage hardens it.
    dict(key='aisling', file='theme_aisling', title='Vigil (Aisling remix)', bpm=168, bars=64, seed=84, rage=True, rhy='lyric', drums='jungle', swing=.1,
         prog=[('D', 'm', 2), ('Bb', 'maj7', 2), ('G', 'm', 2), ('A', 'sus4', 1), ('A', '7', 1)],
         sections=[(8, 1), (16, 2), (8, 3), (16, 4), (16, 2)],
         inst=dict(pad=52, bass=33, arp=10, lead=42, counter=73, bell=14), bass='walk', arp_step=2, arp_lo='D5', arp_hi='D6',
         lead_range=(nn('D3'), nn('D5')), lead_start='A3', warm=7000, tex=(.04, .5), stabs=(0, 6, 12)),
    # Smilin' Harrow: a pub brawl. A rowdy, drunken tavern stomp in D minor (fiddle lead, accordion, honky-tonk piano,
    # oom-pah tuba), swung hard, with stomping breaks; the rage version adds the distorted lead and brass.
    dict(key='ruck', file='theme_ruck', title='Last Orders', bpm=158, bars=64, seed=158, rage=True, rhy='brute', drums='hard', swing=.14,
         prog=[('D', 'm', 1), ('A', '7', 1), ('D', 'm', 1), ('G', 'm', 1), ('Bb', 'M', 1), ('A', '7', 1), ('D', 'm', 1), ('A', '7', 1)],
         sections=[(8, 2), (16, 3), (8, 1), (16, 4), (16, 3)],
         inst=dict(pad=21, bass=58, arp=3, lead=110, counter=72), bass='march', arp_step=2, arp_lo='D4', arp_hi='D5',
         lead_range=(nn('D4'), nn('D6')), lead_start='A4', stabs=(0, 4, 8, 12), warm=8000, drum_gain=.3, tex=(.0, .5)),
    # August: the general. A stately, tragic martial theme (French horn lead over strings, harp and cello, snare rudiments),
    # a Neapolitan Eb for the free will he would tear the world open for. Same seed, progression and rhythm as the finale.
    dict(key='august', file='theme_august', title="The General's Oath", bpm=164, bars=64, seed=164, rage=True, rhy='march', drums='military', swing=.04,
         prog=[('D', 'm', 1), ('Bb', 'M', 1), ('G', 'm', 1), ('A', '7', 1), ('D', 'm', 1), ('F', 'M', 1), ('Eb', 'M', 1), ('A', '7b9', 1)],
         sections=[(8, 1), (16, 3), (8, 2), (16, 4), (16, 2)],
         inst=dict(pad=48, bass=43, arp=46, lead=60, counter=42, bell=14), bass='march', arp_step=4, arp_lo='D4', arp_hi='D5',
         lead_range=(nn('A3'), nn('D5')), lead_start='D4', bell_every=4, stabs=(0, 4, 8, 12), warm=7500, drum_gain=.3, tex=(.02, .3)),
    # August, risen (the finale): the same oath made apocalyptic and holy. Choir and church organ, trumpet lead with the
    # horn answering, tubular bells every bar, hard breaks, faster.
    dict(key='august3', file='theme_august3', title='Oath Unbroken', bpm=176, bars=64, seed=164, rage=True, rhy='march', drums='hard', swing=.02,
         prog=[('D', 'm', 1), ('Bb', 'M', 1), ('G', 'm', 1), ('A', '7', 1), ('D', 'm', 1), ('F', 'M', 1), ('Eb', 'M', 1), ('A', '7b9', 1)],
         sections=[(8, 2), (16, 3), (8, 2), (16, 4), (16, 4)],
         inst=dict(pad=52, bass=34, arp=19, lead=56, counter=60, bell=14), bass='sync', arp_step=2, arp_lo='D4', arp_hi='D5',
         lead_range=(nn('D4'), nn('A5')), lead_start='A4', bell_every=1, stabs=(0, 4, 8, 12), warm=9000, drum_gain=.3),
    # Miguel (Dec 2026): the Spaniard's island fort. Andalusian cadence with a Phrygian A7b9, flamenco nylon guitar arpeggios,
    # trumpet lead, cello answering, quick jungle breaks with a swagger in the swing.
    dict(key='miguel', file='theme_miguel', title='The Island Fort', bpm=168, bars=64, seed=168, rage=True, rhy='nimble', drums='jungle', swing=.08,
         prog=[('D', 'm', 1), ('C', 'M', 1), ('Bb', 'M', 1), ('A', '7b9', 1), ('D', 'm', 1), ('G', 'm', 1), ('Bb', 'M', 1), ('A', '7b9', 1)],
         sections=[(8, 2), (16, 3), (8, 1), (16, 4), (16, 3)],
         inst=dict(pad=48, bass=32, arp=24, lead=56, counter=42, bell=None), bass='sync', arp_step=2, arp_lo='D4', arp_hi='D5',
         lead_range=(nn('D4'), nn('D5')), lead_start='A4', stabs=(0, 3, 6, 10, 12), warm=8500, tex=(.0, .3)),
    # Zabulon (remade 4 Dec 2026, Jamil: disgust and disdain, the highest being under God, not fury): a cold, haughty processional.
    # Church organ lead in long lines, harp ostinato, choir answering, a tolling bell every bar; organ-style breaks, no gabber.
    dict(key='zabulon', file='theme_zabulon', title='Sunday Mass', bpm=172, bars=64, seed=667, rage=True, rhy='lyric', drums='organ', swing=.02,
         prog=[('D', 'm', 2), ('Eb', 'maj7', 2), ('C#', 'dim7', 2), ('A', '7b9', 2)],
         sections=[(8, 2), (16, 3), (8, 2), (16, 4), (16, 3)],
         inst=dict(pad=50, bass=34, arp=46, lead=19, counter=52, bell=14), bass='long', arp_step=2, arp_lo='D4', arp_hi='D6', arp_shape='up',
         lead_range=(nn('D4'), nn('D6')), lead_start='A4', bell_every=1, stabs=(0, 8), warm=8500, drum_gain=.3),
    # Keller (4 Dec 2026): Vane's lost clerk, a captive guarding the cult's carts at the ropewalk; frightened, sorry, homesick.
    # Steady driving eighths (the rope being twisted), pizzicato ticking like a ledger, clarinet lead, bassoon answering,
    # an F major that keeps reaching for home; soft jungle breaks, lamp-lit rain.
    dict(key='kell', file='theme_kell', title='Rust and Rope', bpm=156, bars=64, seed=156, rage=True, rhy='drive', drums='jungle', swing=.06,
         prog=[('D', 'm', 1), ('F', 'M', 1), ('G', 'm6', 1), ('A', '7', 1), ('D', 'm', 1), ('Bb', 'maj7', 1), ('E', 'm7b5', 1), ('A', '7b9', 1)],
         sections=[(8, 1), (16, 2), (8, 3), (16, 4), (16, 2)],
         inst=dict(pad=49, bass=32, arp=45, lead=71, counter=70, bell=None), bass='pulse', arp_step=2, arp_lo='D4', arp_hi='A5',
         lead_range=(nn('D4'), nn('D6')), lead_start='F4', stabs=(0, 8), warm=7000, tex=(.04, .3)),
    # The Grey Men (Dec 2026): faceless, mechanical, cold. A plodding march, oboe lead over synth strings and harp, cello counter,
    # a half-diminished E that never warms.
    dict(key='grey', file='theme_grey', title='The Grey Men', bpm=150, bars=64, seed=151, rage=True, rhy='march', drums='military', swing=0,
         prog=[('D', 'm', 2), ('G', 'm6', 2), ('E', 'm7b5', 2), ('A', '7', 2)],
         sections=[(8, 1), (16, 3), (8, 2), (16, 4), (16, 2)],
         inst=dict(pad=50, bass=38, arp=46, lead=68, counter=42, bell=None), bass='march', arp_step=4, arp_lo='D4', arp_hi='A5',
         lead_range=(nn('A3'), nn('D5')), lead_start='D4', stabs=(0, 8), warm=6500, tex=(.03, .2)),
    dict(key='vigil', file='theme_vigil', title='Vigil', bpm=84, bars=32, seed=84, rage=False, rhy='slow', drums='soft', swing=.14,
         prog=[('D', 'm', 2), ('Bb', 'maj7', 2), ('G', 'm', 2), ('A', 'sus4', 1), ('A', '7', 1)],
         sections=[(8, 0), (8, 1), (8, 2), (8, 1)],
         inst=dict(pad=52, bass=42, arp=10, lead=42), bass='long', arp_step=2, arp_lo='D5', arp_hi='D6', lead_range=(nn('D3'), nn('D4')), lead_start='A3',
         lead_from=1, warm=6000, tex=(.06, .6), kbps='64k', drum_gain=.2),
    dict(key='pedlar', file='theme_pedlar', title="The Pedlar's Lantern", bpm=108, bars=32, seed=108, rage=False, rhy='sly', drums='boombap', swing=.2,
         prog=[('F', 'maj7', 1), ('C', 'M', 1), ('D', 'm7', 1), ('A', '7', 1), ('Bb', 'maj7', 1), ('G', 'm7', 1), ('E', 'm7b5', 1), ('A', '7', 1)],
         sections=[(8, 1), (16, 2), (8, 2)],
         inst=dict(pad=21, bass=32, arp=6, lead=22), bass='walk', arp_step=4, arp_lo='F4', arp_hi='F5', lead_range=(nn('C5'), nn('C6')),
         lead_start='A5', lead_from=2, warm=5500, tex=(.0, .7), kbps='64k', drum_gain=.3),
    dict(key='victory', file='theme_victory', title='Candles Gutter', bpm=128, bars=32, seed=128, rage=False, rhy='lyric', drums='organ', swing=.05,
         prog=[('D', 'm', 1), ('Bb', 'M', 1), ('F', 'M', 1), ('C', 'M', 1), ('G', 'm', 1), ('Bb', 'M', 1), ('A', 'sus4', 1), ('D', 'M', 1)],
         sections=[(8, 2), (16, 3), (8, 4)],
         inst=dict(pad=19, bass=43, arp=14, lead=52, counter=61), bass='pulse', arp_step=4, arp_lo='D5', arp_hi='D6', lead_range=(nn('D4'), nn('D5')),
         lead_start='F4', bell=None, warm=8000, kbps='64k'),
    dict(key='defeat', file='theme_defeat', title='Ashen Requiem', bpm=66, bars=24, seed=66, rage=False, rhy='slow', drums='heartbeat', swing=0,
         prog=[('D', 'm', 2), ('G', 'm', 1), ('A', '7', 1), ('Bb', 'M', 1), ('G', 'm6', 1), ('A', 'sus4', 1), ('A', '7', 1)],
         sections=[(8, 1), (8, 2), (8, 1)],
         inst=dict(pad=49, bass=43, arp=0, lead=42), bass='long', arp_step=4, arp_sparse=True, arp_lo='D4', arp_hi='A5', lead_range=(nn('D3'), nn('A4')),
         lead_start='A3', lead_from=1, warm=6000, tex=(.07, .6), kbps='64k', drum_gain=.22),
]
for sp in SUITE: sp['inst'] = {k: v for k, v in sp['inst'].items() if v is not None}
# fight themes loop in battle now (Jamil, Dec 2026), so they run twice as long: a 64-bar development and return after the tune
EXT = [(8, 1), (16, 3), (8, 2), (16, 4), (16, 3)]
for sp in SUITE:
    if sp['rage'] and sp['bars'] == 64 and sp['key'] not in ('vesper', 'andressa'): sp['ext'] = 64; sp['sections'] = sp['sections'] + EXT; sp['bars'] = 128

if __name__ == '__main__':
    want = set(sys.argv[1:])
    for sp in SUITE:
        if not want or sp['key'] in want: make(sp)
