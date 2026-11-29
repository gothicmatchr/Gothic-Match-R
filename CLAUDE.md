# Gothic Match R (V2 art redesign) — lean notes for Claude
Gothic match-3 battle game for Android by Jamil (tests on a Xiaomi 13T). Plain JS/HTML/CSS on 2D canvas, no build step.
Full design history and rules per mechanic: `docs/NOTES.md` (read only the section a task needs).

## Working rules
- Jamil's token budget is limited: targeted edits, 1–2 short bullets of explanation, no "Title: description" bullets.
- No builds, broad scans, or test loops (balance/stress/perf) unless asked. Ask before guessing ambiguous gameplay rules.
- After every change: commit (session trailers), `git push origin main`, report https://gothicmatchr.github.io/gothic-match-r-graphic-redesign/?art=v2
- New `<script>`/`<link>` tags keep `?v=dev` (Pages workflow stamps the commit SHA).
- Play compliance: original IP only, offline, no personal data, **no blood** (bruises/cuts/dents), no rapid flashing.
- Weak phones (Mali-G57 class): no live shadowBlur, no CSS/canvas filters, capped particles, music streamed via `<audio>`.
- Art: gothic SotN-inspired pixel art, palette-only (`js/palette.js`), one pixel size, never CSS-scale/rotate pixel art.
- Audio: gothic lofi breakcore, D harmonic minor; sound effects are recorded foley (Kenney CC0, `tools/music/foley_sfx.py`); caw/bark/hiss/poison/drain still synth.
- Visual signposting over text tutorials. `TEST_SLINGS` stays off.

## File map (classic scripts, load order = index.html)
config (constants, ITEMS) · palette (ART2, RAMPS/PAL) · audio (Music/Sfx, TRACKS) · enemies (FOES, armour, lines) ·
art (layers(), gems, rig parts) · pose (arm rig, rest/tired/limp) · scars · pixel (rasterV2, Comp, FACES, backdrops, bgLight) ·
board2 (V2 gems, frame, HUD icons, pixelDraw) · crow (Vesper) · jack (Mutt, Vial) · story (STORY, Envoy, Story.play) ·
progress (RELICS, BOONS, Prog, Journal) · stats (Stat battle report) · game (rules, board, fx, input, UI; ~largest file).
css/game.css (`.art2` V2 rules at the end) · audio/ · fonts/ · tools/tests (balance.js, stress.py, perf.js) · tools/music.

## Game state (globals in game.js unless noted)
- `grid` 7×7 cells `{t}` (t 0 Diamond,1 Shield,2 Plus,3 Coin,4 Square,5 Goblet; specials SP cleave, CR crush, sling).
- `state` / `phase` ('you' | 'enemy') · `fi` fight index (`FOES[ORD()]`) · `foe` current FOES entry.
- `hp` / `foeHp` · `armDur[4]` (pauldrons, helm, faulds, cuirass; break in order) · `gauge[]`/`shown[]` chalices.
- `money` gold · `satchel[3]` items (`gothicmatchr-satchel`) · `relicUses`, `lanternCd`.
- `Prog.p` permanent {owned, equipped, wins, runs, trader} (`gothicmatchr-progress`);
  `Prog.run` {order, next boons, journal} (`gothicmatchr-run`).
- Route (ROUTE in progress.js): Jack, Harrow, [Varro|Morwen], August, [Oren|the other], Dask, August2, Isolde, [Gang|secret Lorcan], Aisling, August3 (finale): 11 fights, finale on 12 August.

## Current milestone
V2 graphic redesign + story/relics systems done for all 7 fights; Varro/Morwen/Oren/Jack/August/Dask/Lorcan/Isolde/Aisling have V2 faces.
Next: balance pass from Jamil's battle reports (Options > Battle log > Copy), then the pre-launch checklist
(title screen, portrait lock, Capacitor API 36, store assets, privacy policy, closed test).

## Quick test URL params
`fight=N` (1 = Jack) · `gold=N` · `hp=N` · `relics=all` · `reset=1` · `noprelude` · `art=v1|v2` · `release` (hides the playtest Skip button: foe to 1 HP) · `notitle`.
