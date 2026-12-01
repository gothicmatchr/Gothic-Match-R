"""Second battle theme, melody and harmony only (drums are synthesised in make_breakcore2.py).
Gothic atmospheric lofi breakcore, D harmonic minor, 176 BPM. 128 bars = 16 sections of 8 bars (bars 0-47 the original
tune; 48-111 a development on a new hook, motif C; 112-127 the peak and outro return; Dec 2026, loop fatigue),
one chord per bar: Dm | C#dim7 | Dm/F | Gm | Bb | Gm6 | Asus4 | A7, so the loop always turns back into Dm.
Colour: church organ, a fast baroque harpsichord, celesta, a lofi violin lead and a choir."""
import os
from mutil import *

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gothic_requiem_176bpm.mid')
s = Song(176, 'Gothic requiem breakcore 176bpm', seed=27)
BAR, BEAT, S16 = 4 * PPQ, PPQ, PPQ // 4
r = s.rng
s.track('Organ', 0, 19, reverb=95)        # Church Organ
s.track('Harpsichord', 1, 6, reverb=55)
s.track('Celesta', 2, 8, reverb=90)
s.track('Violin', 3, 40, reverb=85)
s.track('Choir', 4, 52, reverb=110)       # Choir Aahs
s.track('Bass', 5, 39, reverb=20)         # Synth Bass 2
s.track('Strings', 6, 49, reverb=100)     # Slow Strings

CH = [  # bass root, organ voicing, arp tones (4)
    ('D2', ['D3', 'F3', 'A3', 'D4'], ['D4', 'F4', 'A4', 'D5']),
    ('C#2', ['C#3', 'E3', 'G3', 'Bb3'], ['C#4', 'E4', 'G4', 'Bb4']),
    ('F1', ['F2', 'A2', 'D3', 'F3'], ['F4', 'A4', 'D5', 'F5']),
    ('G1', ['G2', 'Bb2', 'D3', 'G3'], ['G4', 'Bb4', 'D5', 'G5']),
    ('Bb1', ['Bb2', 'D3', 'F3', 'A3'], ['Bb3', 'D4', 'F4', 'A4']),
    ('G1', ['G2', 'Bb2', 'D3', 'E3'], ['G4', 'Bb4', 'D5', 'E5']),
    ('A1', ['A2', 'D3', 'E3', 'A3'], ['A3', 'D4', 'E4', 'A4']),
    ('A1', ['A2', 'C#3', 'E3', 'G3'], ['A3', 'C#4', 'E4', 'G4']),
]

# Motifs: (note, beats). A = the hook (falling, plaintive), B = the climb (augmented 2nd Bb-C# for the harmonic-minor bite)
A = [('D5', 1.5), ('A4', .5), ('F4', 1), ('E4', 1),   ('C#5', 2), ('Bb4', 1), ('A4', 1),
     ('F4', 1.5), ('G4', .5), ('A4', 2),              ('G4', 1), ('F4', 1), ('E4', 1), ('D4', 1),
     ('F4', 1.5), ('E4', .5), ('D4', 1), ('Bb4', 1),  ('A4', 2), ('G4', 1), ('E4', 1),
     ('E4', 1), ('F4', 1), ('G4', 1), ('A4', 1),      ('C#5', 3), ('E4', 1)]
B = [('A4', .5), ('Bb4', .5), ('C#5', 1), ('D5', 1), ('E5', 1),  ('F5', 2), ('E5', 1), ('Bb4', 1),
     ('A4', 1), ('D5', 1), ('F5', 1), ('A5', 1),                ('G5', 1.5), ('F5', .5), ('E5', 1), ('D5', 1),
     ('D5', 1), ('F5', 1), ('Bb5', 2),                          ('G5', 1), ('E5', 1), ('D5', 1), ('Bb4', 1),
     ('A4', 1), ('D5', 1), ('E5', 2),                           ('C#5', 1), ('E5', 1), ('A5', 2)]

# C = the development hook (Dec 2026): rises where A falls, chord tones on every downbeat
C = [('A4', 1), ('D5', .5), ('E5', .5), ('F5', 2),   ('E5', 1), ('C#5', 1), ('Bb4', 1), ('G4', 1),
     ('A4', 1.5), ('F4', .5), ('A4', 1), ('D5', 1),  ('D5', 1), ('Bb4', 1), ('G4', 2),
     ('F5', 1.5), ('D5', .5), ('Bb4', 1), ('F5', 1), ('E5', 2), ('D5', 1), ('Bb4', 1),
     ('D5', 1), ('E5', 1), ('A4', 2),                ('C#5', 2), ('E5', 1), ('G5', 1)]

def mel(bar0, motif, name, vel, octave=0, sparse=False, legato=.92):
    t = bar0 * BAR
    for i, (nm, b) in enumerate(motif):
        if not (sparse and i % 3 == 2):
            s.add(name, t, n(nm) + 12 * octave, vel, b * BEAT * legato)
        t += b * BEAT

def organ(bar0, bars=8, vel=50):
    for k in range(bars):
        root, voi, _ = CH[k % 8]
        for v in voi: s.add('Organ', (bar0 + k) * BAR, n(v), vel, BAR - 15, jitter=2)

def strings(bar0, bars=8, vel=44):
    for k in range(0, bars, 2):
        _, voi, _ = CH[k % 8]
        for v in voi[1:]: s.add('Strings', (bar0 + k) * BAR, n(v) + 12, vel, 2 * BAR - 20, jitter=2)

def choir(bar0, bars=8, vel=42):
    for k in range(bars):
        _, voi, _ = CH[k % 8]
        for v in voi[1:3]: s.add('Choir', (bar0 + k) * BAR, n(v) + 12, vel, BAR - 15, jitter=2)

def bass(bar0, bars=8, busy=False, vel=92):
    for k in range(bars):
        root = n(CH[k % 8][0]); t = (bar0 + k) * BAR
        pat = [(0, 0, 1.4), (1.5, 0, .4), (2.5, 7, .4), (3, 12, .8)] if not busy else \
              [(0, 0, .45), (.75, 0, .2), (1.5, 12, .3), (2, 0, .45), (2.75, 7, .2), (3, 10 if k % 8 in (0, 3) else 12, .3), (3.5, 7, .3)]
        for beat, iv, ln in pat: s.add('Bass', t + beat * BEAT, root + iv, vel - (12 if beat % 1 else 0), ln * BEAT)

def harpsi(bar0, bars=8, vel=46, sixteenths=True):
    order = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 3, 0, 2, 1, 3]
    for k in range(bars):
        _, _, tones = CH[k % 8]; t = (bar0 + k) * BAR
        steps = 16 if sixteenths else 8
        for i in range(steps):
            ln = S16 if sixteenths else 2 * S16
            s.add('Harpsichord', t + i * ln, n(tones[order[i] if sixteenths else order[i * 2]]), vel + (8 if i % 4 == 0 else 0), ln - 8)

# 1. Intro (0-7): organ alone, celesta states the hook
organ(0, vel=42); mel(0, A, 'Celesta', 58, octave=1)
# 2. Break in (8-15): bass, 8th harpsichord, violin takes the hook
organ(8, vel=40); bass(8); harpsi(8, sixteenths=False); mel(8, A, 'Violin', 74)
# 3. Think groove (16-23): busy bass, 16th harpsichord, celesta climbs on motif B, choir pad
bass(16, busy=True); harpsi(16); choir(16); mel(16, B, 'Celesta', 62, octave=1)
# 4. Breakdown (24-31): strings + choir, violin sparse, organ swells back in for the last 2 bars
strings(24, vel=48); choir(24, vel=46); mel(24, A, 'Violin', 60, sparse=True, legato=1.1); organ(30, bars=2, vel=56)
# 5. Peak (32-39): everything, violin on B, harpsichord 16ths, organ
organ(32, vel=48); bass(32, busy=True, vel=96); harpsi(32, vel=50); choir(32, vel=44); mel(32, B, 'Violin', 84)
mel(32, B, 'Celesta', 46, octave=1, sparse=True)
# 6. Outro (40-47): thins to organ + celesta hook, lands on A7 so the loop returns to Dm
organ(40, vel=40); bass(40, bars=4, vel=80); mel(40, A, 'Celesta', 54, octave=1, sparse=True); strings(44, bars=4, vel=40)

# --- development (48-111) ---
# 7. Low chamber (48-55): organ, bass, 8th harpsichord, violin states the new hook C
organ(48, vel=40); bass(48); harpsi(48, sixteenths=False, vel=42); mel(48, C, 'Violin', 72)
# 8. Think groove on C (56-63): busy bass, 16th harpsichord, choir, celesta C up an octave
bass(56, busy=True); harpsi(56); choir(56, vel=40); mel(56, C, 'Celesta', 60, octave=1)
# 9. Call and response (64-71): violin hook A, celesta answers with C (sparse)
organ(64, vel=44); bass(64, busy=True, vel=94); harpsi(64, vel=46); mel(64, A, 'Violin', 78); mel(64, C, 'Celesta', 44, octave=1, sparse=True)
# 10. Second breakdown (72-79): strings + choir alone, celesta C sparse, organ swells in at the end
strings(72, vel=46); choir(72, vel=44); mel(72, C, 'Celesta', 52, octave=1, sparse=True, legato=1.1); organ(78, bars=2, vel=54)
# 11. Build (80-87): organ, busy bass, 8ths then 16ths harpsichord, violin C
organ(80, vel=44); bass(80, busy=True); harpsi(80, bars=4, sixteenths=False); harpsi(84, bars=4); mel(80, C, 'Violin', 80)
# 12-13. Second peak (88-103): everything; violin C then B, celesta doubles
for b0, m1, m2 in ((88, C, B), (96, B, C)):
    organ(b0, vel=48); bass(b0, busy=True, vel=96); harpsi(b0, vel=50); choir(b0, vel=44); strings(b0, vel=40)
    mel(b0, m1, 'Violin', 86); mel(b0, m2, 'Celesta', 46, octave=1, sparse=True)
# 14. Pull back (104-111): organ + strings, celesta A, bass on the turnaround leading home
organ(104, vel=42); strings(104, vel=42); mel(104, A, 'Celesta', 56, octave=1); bass(108, bars=4, vel=84)
# --- return (112-127): the peak and the outro again, outro lands on A7 back into the intro ---
organ(112, vel=48); bass(112, busy=True, vel=96); harpsi(112, vel=50); choir(112, vel=44); mel(112, B, 'Violin', 84)
mel(112, B, 'Celesta', 46, octave=1, sparse=True)
organ(120, vel=40); bass(120, bars=4, vel=80); mel(120, A, 'Celesta', 54, octave=1, sparse=True); strings(124, bars=4, vel=40)

print(round(s.save(OUT), 1), 's ->', OUT)
