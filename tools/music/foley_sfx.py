"""Sound effects from recorded foley (Jamil chose real recordings over synthesis, which sounded like a MIDI keyboard).
Sources: Kenney Impact Sounds and RPG Audio, CC0 (tools/music/foley_src, License-*.txt). Each game sound is one or more
recordings layered with ffmpeg (optional delay, pitch and gain), mono, peak-normalised to -1 dB like the old set, then
written to audio/sfx/<name>.ogg. Pitch steps per gem still come from playbackRate in js/audio.js.
Kept from synth_sfx.py (no fitting recording): caw, bark, hiss, poison, drain.
Run: python3 tools/music/foley_sfx.py [name ...]"""
import os, subprocess, sys, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'tools', 'music', 'foley_src')
OUT = os.path.join(ROOT, 'audio', 'sfx')
# name: [(source, delay ms, pitch rate, gain dB), ...]
R = {
 'match':        [('impactGlass_light_000', 0, 1, 0)],                                    # a struck crystal, stepped up per gem
 'pop':          [('impactGlass_light_002', 0, 1.1, 0)],
 'forge':        [('impactBell_heavy_000', 0, 1, 0), ('metalLatch', 40, 1, -4)],           # a special gem is forged
 'gold':         [('handleCoins', 0, 1, 0)],
 'gold_perfect': [('handleCoins2', 0, 1, 0), ('impactBell_heavy_002', 30, 1.2, -6)],
 'fizzle':       [('impactSoft_medium_001', 0, 1, 0), ('cloth1', 0, 1, -6)],
 'sling':        [('clothBelt', 0, 1, 0)],
 'bucket':       [('metalPot2', 0, 1, 0), ('impactBell_heavy_001', 60, .8, -8)],            # a chalice empties
 'clunk':        [('impactWood_light_001', 0, 1, 0)],
 'snap':         [('metalClick', 0, 1, 0)],
 'spill':        [('impactMining_002', 0, 1, 0)],
 'hit':          [('impactPunch_medium_000', 0, 1, 0), ('impactPlate_light_000', 20, 1, -8)],
 'crush':        [('impactPlate_heavy_000', 0, 1, 0), ('impactMetal_heavy_002', 15, 1, -3)],
 'anvil':        [('impactMetal_heavy_000', 0, 1, 0), ('impactBell_heavy_003', 0, .9, -6)],
 'boom':         [('impactPunch_heavy_001', 0, .8, 0), ('impactWood_heavy_000', 10, .7, -3)],
 'vial':         [('impactGlass_heavy_001', 0, 1, 0)],
}
def peak(path):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.search(r'max_volume: (-?[\d.]+)', o).group(1))
def build(name, layers):
    args, chains = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error'], []
    for i, (src, ms, rate, db) in enumerate(layers):
        args += ['-i', os.path.join(SRC, src + '.ogg')]
        chains.append(f'[{i}:a]aformat=channel_layouts=mono,aresample=48000,asetrate={int(48000*rate)},aresample=48000,adelay={ms},volume={db}dB[a{i}]')
    mix = ''.join(f'[a{i}]' for i in range(len(layers))) + (f'amix=inputs={len(layers)}:normalize=0' if len(layers) > 1 else 'anull')
    tmp = os.path.join(OUT, name + '.tmp.wav')
    subprocess.run(args + ['-filter_complex', ';'.join(chains) + ';' + mix + ',silenceremove=start_periods=1:start_threshold=-50dB[o]', '-map', '[o]', tmp], check=True)
    g = -1 - peak(tmp)
    subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', tmp, '-af', f'volume={g}dB', '-c:a', 'libvorbis', '-q:a', '4', os.path.join(OUT, name + '.ogg')], check=True)
    os.remove(tmp)
for n, L in R.items():
    if len(sys.argv) > 1 and n not in sys.argv[1:]: continue
    build(n, L); print(n)
