"""Remix sound set, rebuilt 1 Dec 2026 ("Foundry"): Jamil found the synth Remix MIDI-like, plinky and boopy.
Everything here is a real recording (Kenney Impact Sounds, RPG Audio, Casino Audio, CC0, tools/music/foley_src), layered and run
through one shared chain so the set sounds like one room:
  trim to the transient -> high-pass (120 Hz small sounds, 45 Hz big ones) -> low-pass (no glassy top) ->
  optional "weight" (low band driven so phone speakers imply bass at 150-300 Hz) -> one short dark stone-room
  reverb (same impulse for all) -> fade -> peak level by tier (small quiet, big loud).
Each gem kind has its own material (pop0..pop5: glass, iron plate, leather, coins, stone, pewter; 3 takes each), so you hear what
you matched. No pitched chimes; cascades step up only a little in js/audio.js.
Writes audio/sfx_gpt/*.ogg (the Remix folder). Run: python3 tools/music/foundry_sfx.py [name ...]
Jamil plans to record his own material strikes on his phone; drop them in foley_src and map them below."""
import os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'tools', 'music', 'foley_src')
# Clips whose licence forbids resharing the files (AHTu20's Fantasy SFX sampler: free in games, no redistribution) live here,
# gitignored; the processed .ogg in audio/sfx_gpt ships in the game. Missing in a fresh container: their sounds are skipped (kept).
PRIV = os.path.join(ROOT, 'tools', 'music', 'foley_private')
OUT = os.path.join(ROOT, 'audio', 'sfx_gpt')
SR = 44100
TIER = {'u': -12, 's': -7, 'm': -4, 'b': -1}  # peak dBFS: routine board sounds sit low, hits and specials loud

def load(name, rate):
    f = os.path.join(SRC, name + '.ogg')
    if not os.path.exists(f): f = os.path.join(PRIV, name + '.ogg')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(int(SR * rate)),
                          '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)  # resampled at SR*rate, played at SR: pitch and speed x rate

def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x)

def trim(x, th=.02):
    i = np.argmax(np.abs(x) > th * np.max(np.abs(x))); return x[max(0, i - int(.002 * SR)):]

rng = np.random.default_rng(11)
_n = int(.55 * SR); IR = filt(rng.uniform(-1, 1, _n), 'lowpass', 2800) * np.exp(-np.arange(_n) / SR * 9)
IR /= np.sqrt(np.sum(IR ** 2))  # the one stone room every sound shares

# name: (tier, [(source, delay ms, rate, gain dB, keep s or 0)], lowpass Hz, weight, reverb wet)
# A list of specs = takes: written as name_a, name_b, ... (js/audio.js TAKES picks one at random, so repeats never match)
def takes(tier, srcs, rate, lp, wet, keep=0, extra=()):
    return [(tier, [(s, 0, rate, 0, keep)] + list(extra), lp, 0, wet) for s in srcs]
R = {
 'match':   takes('s', ['impactWood_medium_000', 'impactWood_medium_001', 'impactWood_medium_002'], 1, 6000, .14, .25),  # a chess piece set down hard
 'pop':     ('s', [('impactWood_light_001', 0, 1.1, 0, 0)], 6000, 0, .12),
 'pop0':    takes('s', ['impactGlass_medium_000', 'impactGlass_medium_001', 'impactGlass_medium_002'], .85, 4500, .14, .25),  # Diamond: thick glass
 'pop1':    takes('s', ['impactPlate_medium_000', 'impactPlate_medium_001', 'impactPlate_medium_002'], 1, 6000, .14, .25),    # Shield: iron plate
 'pop2': [('s', [('~impactSoft_medium_001', 0, r, 0, 0), ('~impactSoft_heavy_000', 25, r * 1.2, -7, 0), ('impactGlass_light_001', 0, .9, -10, 0)], 4500, 0, .2)
             for r in (1, .9, 1.12)] + [('s', [('water-drop-01', 0, 1, 0, 0)], 6000, 0, .14)],  # Plus: liquid plops; d = Jamil's round-3 water drop
 'nudge': takes('s', ['chip-lay-1', 'chip-lay-2', 'chip-lay-3', 'impactSoft_medium_000'], .8, 3500, .1, .15),  # d: Jamil's pick
 'gold': [('m', [('coin_pickup_01', 0, 1, 0, 0)], 7000, 0, 0.12),
             ('m', [('coins_pouch_01', 0, 1, 0, 0)], 7000, 0, 0.12),
             ('m', [('coins-shake-01', 0, 1, 0, 0)], 7000, 0, 0.12),
             ('m', [('coinflip-01', 0, 1, 0, 0)], 7000, 0, 0.12)],  # Jamil's round-3 picks (5 Dec)
 'gold_perfect': ('m', [('coins_pouch_01', 0, 1, 0, 0), ('impactBell_heavy_002', 30, .8, -12, 0)], 7000, 0, .2),
 'forge': [('b', [('impactMetal_medium_000', 0, .9, 0, 0), ('metalLatch', 40, 1, -4, 0), ('impactPunch_heavy_001', 0, .7, -4, 0)], 6000, .6, .22),
             ('b', [('metal-knife-scrape-01', 0, 1, 0, 0)], 6500, 0.3, 0.2),
             ('b', [('handsaw-knife-scrape-01', 0, 1, 0, 0)], 6500, 0.3, 0.2)],  # Jamil's round-3 picks (5 Dec)
 'fizzle':  ('s', [('impactSoft_medium_001', 0, .9, 0, 0), ('cloth1', 0, 1, -6, 0)], 4000, 0, .12),
 'sling': ('m', [('sword_swing_02', 0, 1, 0, 0)], 7000, 0, .1),
 'bucket':  ('m', [('metalPot2', 0, 1, 0, 0), ('impactBell_heavy_001', 60, .7, -10, 0)], 5000, .3, .22),
 'clunk':   takes('s', ['impactPlank_medium_000', 'impactPlank_medium_001'], .85, 2500, .12, .3),  # "not yet": a dull muffled thud
 'snap':    ('s', [('metalLatch', 0, 1, 0, 0)], 6000, 0, .12),
 'spill':   ('s', [('impactMining_003', 0, .9, 0, .4)], 5000, 0, .14),
 'hit': [('b', [('impactPunch_medium_000', 0, 1, 0, 0), ('impactPlate_light_000', 20, 1, -8, .25)], 6000, .4, .16),
             ('b', [('impactPunch_heavy_001', 0, 1.1, 0, 0), ('impactMetal_heavy_002', 10, 1, -10, 0)], 6000, .4, .16),
             ('b', [('impactPunch_heavy_003', 0, 1, 0, 0), ('impactPlate_light_002', 15, 1, -9, .25)], 6000, .4, .16),
             ('b', [('impactPunch_heavy_000', 0, 1, 0, 0)], 6000, .4, .16),
             ('b', [('lofi_hit05', 0, 1, 0, 0)], 6000, 0.4, 0.16),
             ('b', [('sword-clash-02', 0, 1, 0, 0)], 7000, 0.3, 0.16)],  # Jamil's round-3 picks (5 Dec)
 'crush':   ('b', [('impactPlate_heavy_000', 0, 1, 0, 0), ('impactMetal_heavy_002', 15, 1, -3, 0), ('impactPunch_heavy_001', 0, .7, -3, 0)], 6000, .7, .2),
 'anvil':   ('b', [('impactMetal_heavy_000', 0, 1, 0, 0), ('impactBell_heavy_003', 0, .8, -7, 0)], 5500, .5, .22),
 'boom':    ('b', [('impactPunch_heavy_001', 0, .75, 0, 0), ('impactWood_heavy_000', 10, .7, -3, 0), ('impactMining_002', 0, .7, -6, .5)], 4500, .8, .25),
 'vial': ('m', [('slime_01', 0, 1, 0, 0)], 6000, 0, .16),
 'drain':   ('m', [('cloth1', 0, .7, 0, 0), ('metalPot2', 0, .6, -10, 0)], 3500, 0, .25),
 'bell':    ('b', [('impactBell_heavy_001', 0, .5, 0, 0), ('impactBell_heavy_000', 15, .5, -4, 0)], 3500, .4, .35),  # low toll
 'armour_drop': ('b', [('impactPlate_heavy_002', 0, .95, 0, 0), ('impactMetal_heavy_000', 90, .9, -4, 0), ('dropLeather', 40, .9, -6, 0)], 5500, .4, .2),
 'blade_draw':  ('m', [('drawKnife1', 0, .9, 0, 0)], 6500, 0, .14),
 'curse':   ('m', [('impactBell_heavy_000', 0, .45, 0, 0)], 1500, .3, .35),
 'eldritch':('m', [('impactBell_heavy_001', 0, .4, 0, 0), ('cloth1', 0, .6, -6, 0)], 1200, .3, .35),
 'feathers':('s', [('cloth1', 0, 1, 0, 0), ('bookFlip1', 40, 1.2, -4, 0)], 5000, 0, .14),
 'foe_heal': ('m', [('heal_01', 0, 1, 0, 0)], 6000, 0, .22),  # played at .84 in game.js: the foe's heal, deeper
 'footstep':takes('s', ['footstep_concrete_000', 'footstep_concrete_002'], .85, 3000, .14),
 'freeze': [('m', [('ice_spell_02', 0, 1, 0, 0)], 7000, 0, .22),
             ('m', [('lofi_freeze_break01', 0, 1, 0, 0)], 7000, 0, 0.2)],  # Jamil's round-3 picks (5 Dec)
 'heal': [('m', [('heal_01', 0, 1, 0, 0)], 7000, 0, .2),
             ('m', [('lofi_potion_use01', 0, 1, 0, 0)], 7000, 0, 0.18),
             ('m', [('lofi_potion_use02', 0, 1, 0, 0)], 7000, 0, 0.18),
             ('m', [('lofi_vitality01', 0, 1, 0, 0)], 7000, 0, 0.18),
             ('m', [('vial-glass-uncork-01', 0, 1, 0, 0)], 7000, 0, 0.18),
             ('m', [('bottle-glass-uncork-01', 0, 1, 0, 0)], 7000, 0, 0.18)],  # Jamil's round-3 picks (5 Dec)
 'portal': ('b', [('lightning_01', 0, .85, 0, 0)], 5000, .3, .28),
 'power_full': ('m', [('metalLatch', 0, 1, 0, 0), ('impactBell_heavy_003', 30, .9, -10, 0)], 5500, 0, .18),
 'star':    ('s', [('impactGlass_light_002', 0, .8, 0, 0)], 6000, 0, .16),
 'summon': [('m', [('lightning_01', 0, 1, 0, 0)], 6500, 0, .22),
             ('m', [('lofi_enemy_summoned01', 0, 1, 0, 0)], 6500, 0, 0.2),
             ('m', [('lofi_fireball_cast01', 0, 1, 0, 0)], 6500, 0, 0.2)],  # Jamil's round-3 picks (5 Dec)
 'ward': [('m', [('impactPlate_medium_003', 0, .8, 0, 0), ('impactBell_heavy_002', 0, .6, -12, 0)], 4500, 0, .2),
             ('m', [('lofi_shield_raised01', 0, 1, 0, 0)], 6500, 0, 0.18)],  # Jamil's round-3 picks (5 Dec)
 'ward_block': [('m', [('impactPlate_heavy_000', 0, 1.1, 0, 0), ('impactMetal_heavy_002', 0, 1, -6, 0)], 6000, .3, .16),
                ('m', [('impactBell_heavy_002', 0, 1, 0, 0)], 6000, .2, .22),
             ('m', [('lofi_shield_deflect01', 0, 1, 0, 0)], 6500, 0.2, 0.18)],  # Jamil's round-3 picks (5 Dec)
 'wind':    ('m', [('cloth1', 0, .5, 0, 0), ('clothBelt', 80, .5, -3, 0)], 2500, 0, .3),
 'swing': [('s', [('sword_swing_02', 0, 1.05, 0, 0)], 6000, 0, .1),
             ('s', [('lofi_axe_woosh01', 0, 1, 0, 0)], 6000, 0, 0.1),
             ('s', [('lofi_dodge_woosh', 0, 1, 0, 0)], 6000, 0, 0.1)],  # Jamil's round-3 picks (5 Dec)
 'slinghit': ('m', [('impactWood_medium_002', 0, 1, 0, 0)], 6000, .2, .16),
 'rubble':   ('b', [('impactMining_003', 0, 1, 0, 0)], 5500, .3, .2),
 'book': [('s', [('bookFlip2', 0, 1, 0, 0)], 7000, 0, .08),
             ('s', [('book-page-02', 0, 1, 0, 0)], 7000, 0, 0.08)],  # Jamil's round-3 picks (5 Dec)
 'belt':     ('s', [('beltHandle1', 0, 1, 0, 0)], 7000, 0, .08),
 'door': [('m', [('doorOpen_1', 0, 1, 0, 0)], 5000, 0, .25),
             ('m', [('lofi_door_closed01', 0, 1, 0, 0)], 5000, 0, 0.25)],  # Jamil's round-3 picks (5 Dec)
 'tap':      ('u', [('click_002', 0, 1, 0, 0)], 8000, 0, 0),  # buttons: dry, quiet
 'tap_soft': ('u', [('click_soft_01', 0, 1, 0, 0)], 7000, 0, 0),
 'blast':    ('b', [('lofi_fireball_impact01', 0, 1, 0, 0)], 6000, .5, .22),  # layered on the smite and every Final blow
 'final':    ('b', [('lofi_slash04', 0, .85, 0, 0), ('sword-clash-02', 70, .8, -3, 0), ('impactMetal_heavy_000', 70, .75, -5, 0), ('lofi_hit05', 70, .8, -4, 0)], 6500, .6, .26),  # Final blow (Jamil 5 Dec: a weapon, not the fireball): slash, then steel bites
 'kill':     ('m', [('lofi_checkpoint_stinger01', 0, 1, 0, 0)], 7000, 0, .25),  # with the bell when a foe falls
 'start':    ('m', [('lofi_combat_start03', 0, 1, 0, 0)], 7000, 0, .2),  # the board drops in, the fight begins
}

def plop(x, f0=380, f1=1150, ms=70, q=9):
    """A water drop from a real soft impact: a resonant band-pass whose centre rises fast (the bubble's note), as foley designers do."""
    y = np.zeros_like(x); z1 = z2 = 0.0
    for n in range(len(x)):
        f = f0 * (f1 / f0) ** min(1, n / (ms / 1000 * SR)); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); a0 = 1 + al
        b0, b2, a1, a2 = al / a0, -al / a0, -2 * np.cos(w) / a0, (1 - al) / a0
        v = x[n] - a1 * z1 - a2 * z2; y[n] = b0 * v + b2 * z2; z2, z1 = z1, v
    return y

TRIM = {'gold_a': -4, 'gold_b': -2, 'gold_c': 4, 'gold_d': 4, 'nudge_d': -4, 'ward_block_b': -2, 'ward_block_c': -2.5, 'hit_e': -2,
        'swing_b': -3, 'swing_c': -3, 'ward_b': -6, 'freeze_b': -4, 'summon_b': -1.5, 'summon_c': -2, 'heal_a': -2, 'heal_b': 3, 'heal_c': 2.5,
        'heal_d': 3, 'heal_e': 3, 'heal_f': 3, 'pop2_d': -2.5, 'forge_b': -2.5, 'book_a': 5, 'book_b': -5, 'door_b': -2}  # dB, measured 5 Dec (ebur128 momentary max)

def build(name, spec):
    tier, layers, lp, weight, wet = spec
    parts = []
    for src, ms, rate, db, keep in layers:
        x = trim(load(src.lstrip('~'), rate))
        if src[0] == '~': x = plop(x)  # ~source: turned into a liquid plop
        if keep: n = int(keep * SR); x = x[:n] * np.r_[np.ones(max(0, n - int(.04 * SR))), np.linspace(1, 0, int(.04 * SR))][:len(x[:n])]
        parts.append((int(ms / 1000 * SR), x / (np.max(np.abs(x)) + 1e-9) * 10 ** (db / 20)))
    y = np.zeros(max(i + len(p) for i, p in parts))
    for i, p in parts: y[i:i + len(p)] += p
    y = filt(y, 'highpass', 45 if tier == 'b' else 120)
    y = filt(y, 'lowpass', lp)
    if weight:  # low band, driven: harmonics a phone speaker can actually play
        lo = filt(y, 'lowpass', 220); lo = np.tanh(lo / (np.max(np.abs(lo)) + 1e-9) * 3)
        y = y / np.max(np.abs(y)) + lo * weight * .6
    y = np.pad(y, (0, len(IR)))
    y = y + np.convolve(y, IR)[:len(y)] * wet * np.max(np.abs(y)) / (np.max(np.abs(np.convolve(y, IR))) + 1e-9) * 1.5
    k = np.flatnonzero(np.abs(y) > np.max(np.abs(y)) * 10 ** (-55 / 20)); y = y[:k[-1] + 1]
    f = min(len(y), int(.03 * SR)); y[-f:] *= np.linspace(1, 0, f)
    y = y / np.max(np.abs(y)) * 10 ** (TIER[tier] / 20)
    y *= 10 ** (TRIM.get(name, 0) / 20)  # takes of one sound evened out by loudness (peak alone left them 2-4 dB apart)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libvorbis', '-q:a', '4',
                    os.path.join(OUT, name + '.ogg')], input=y.astype(np.float32).tobytes(), check=True)

for n, s in R.items():
    if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
    if isinstance(s, list):
        for i, t in enumerate(s): build(n + '_' + 'abcdefgh'[i], t)
    else: build(n, s)
    print(n, end=' ')
print()
