# Handoff for GPT / Codex (Claude is away until about 4 Dec 2026)

Read `CLAUDE.md` first: it holds the working rules, file map, game state and URL params, and it applies to you too.
`docs/NOTES.md` has the full design history and rules for each mechanic. Read only the section your task needs.

## Who and what
- Jamil builds "Gothic Match R: I Remember Your Name", a gothic match-3 battle game for Android (tests on a Xiaomi 13T).
- Plain JS/HTML/CSS on a 2D canvas, classic `<script>` tags, no build step and no npm.
- Live build: https://gothicmatchr.github.io/gothic-match-r-graphic-redesign/?art=v2 (GitHub Pages deploys `main`).
- Jamil's budget is limited. Keep replies short, make targeted edits and don't rewrite whole files.

## How to work
1. Make a small, targeted change. Keep the existing code style: dense one-line functions with comments on why.
2. Check it: `node --check js/<file>.js`. Load the page if you can (`python3 -m http.server`, then open
   `localhost:8000/?art=v2&fight=N&noprelude&notitle`) and check the console has no errors.
3. Commit with a clear message, then `git push origin main`, then give Jamil the live link above.
4. New `<script>`/`<link>` tags keep `?v=dev`; the Pages workflow stamps the commit SHA onto them.
5. Ask Jamil before guessing an ambiguous gameplay rule. Don't run balance or stress loops unless he asks.

## Hard rules (Play Store and weak phones)
- Original IP only, fully offline, no personal data, **no blood** (bruises, cuts and dents only), no rapid flashing.
- Mali-G57-class phones: no live `shadowBlur`, no CSS or canvas filters, keep particle counts capped.
- Pixel art uses only the colours in `js/palette.js`, at one pixel size. Never CSS-scale or rotate pixel art.
- Don't apply scripts that resize or re-cut existing art (that deformed sprites before and had to be reverted).
- Keep `TEST_SLINGS` off.

## Where things stand (30 Nov 2026)
- Battle logs: Jamil pastes the in-game report (Options > Debug > Battle log). Read the code before suggesting
  balance changes. Key constants in `js/config.js`: `TURN_CAP` 45 (most damage one enemy turn can do), `FOE_CHAIN_MAX` 2.
  Per-enemy stats are in `FOES` in `js/enemies.js` (`hit`, `big`, `cap`, `every`, `arm`).
  A recent Morwen loss was mostly low player damage (only 3-gem matches) while two of her turns hit the 45 cap.
  We left three options with Jamil and he hasn't picked one: `hit` 3 to 2, a lower cap on her first turn, or her opening further away.
- Sound effects: Options > Sounds switches between Original (recorded Kenney foley, `audio/sfx`) and Remix (GPT's
  synthesised suite, `audio/sfx_gpt`). The choice is saved in localStorage; `?sfx=gpt` forces Remix.
  `Sfx.fx(name)` plays a Remix-only cue and returns false when Original is on, so callers write
  `Sfx.fx('eldritch')||Sfx.drain()`. Cues are hooked in `js/game.js`.
  `curse.ogg` isn't hooked yet: ask Jamil where a curse lands.
  Once Jamil decides which set wins, make it the default (the `GPT` flag in `js/audio.js`).
  The prompt that made the suite is `tools/music/gpt_sfx_prompt.txt`.
- Possible bug, not yet confirmed: in `renderFoe()` (`js/game.js`), the old `#pwBar` width and full/warn updates sit after a `//`
  comment on the same line, so they never run. Check whether the V2 HUD still uses `#pwBar` before you fix it.
- Open art: backdrops (a drowned chapel for Aisling/August3, Miguel's island fort, rework Jack's alley and Varro's road).
  Character redesigns follow `docs/GEMINI_BRIEF.md` and the "Art rebrand" pipeline in NOTES.md
  (`tools/art/import_all.py`, `export_refs.js`, `make_sheet.py`).
- Still to playtest: Varro + Andressa, Lorcan's rubble, August2's mocking heal, the three strike styles,
  the killing blow (bell, music cut, feathers) and the finale reveal sprite.
- After that: the pre-launch checklist in NOTES.md (portrait lock, Capacitor API 36, store assets, privacy policy, closed test).

## Leave notes for Claude
Add a dated line to "Log while Claude was away" below for each change, so Claude can catch up in one read.

## Log while Claude was away
- 2026-11-30: Added `OUT=balance.csv` export to `tools/tests/balance.js`, including battle stats, bot profile and reproducible seeds; fixed Windows file URL handling for the simulator.
- 2026-11-30: Restored the summon/power meter fill and full/warn state updates in `renderFoe()`.
- 2026-11-30: Jack's slingshot skin check now ignores his warm-coloured bandage wraps; refreshed the cleave charge ring and Crush timing slider without changing their timing rules.
- 2026-11-30: Added visible keyboard focus outlines across game controls, using the current pink and gold themes.
- 2026-11-30: Lowered Captain Oren's regular attack strength from 3 to 2.5 after the battle log showed 91 damage from ordinary moves; bombs and cold wind are unchanged.
- 2026-11-30: Redrew Oren's bomb as a pixel iron keg and cold wind as layered sea gusts; damage and timing remain unchanged.
- 2026-11-30: Applied the chosen Reliquary Seal treatment to the Cleave timing ring; its target zone stays light blue and success gets a separate pale glint.
- 2026-11-30: Kept the Reliquary Seal decoration within the original Cleave ring footprint after Jamil's feedback.
- 2026-11-30: Fixed Poor Jack slingshot freeze: skin detection referenced private `FACES` data and threw during projectile impact; it now uses Jack's face boundary without that cross-script reference.
- 2026-11-30: Restored a broad continuous light-blue Cleave zone with a clear centre jewel; Granite now resolves its recoloured block as one match, including green healing at board edges.
- 2026-11-30: Turned off Poor Jack's Plus-gem heal stealing; Granite matches now record their gem kinds, including coin gems.
- 2026-11-30 (Claude): Journeys resume. `Prog.at()` saves the next route stop after each win (and on Next battle); a fresh load with a journey in progress opens the title on Continue (shows the foe and date) and New journey (two taps, wipes the run). Test options (`?fight`, `?notitle`, `?noprelude`) still start fresh. A lost journey clears it.
- 2026-11-30 (Claude): Defeat screen shows how close you came (`howClose()`: the foe's HP bar, HP and armour left) and a "Bad luck" line when an enemy cascade, Oren's powder keg or August's Cross Slash landed the deciding blow (`killBy`, set in `hurtMe`).
- 2026-11-30 (Claude): Secret assist, help only (`assist`, `assistStep`, `refillGem`, `assisted()` in game.js; `ASSIST_*` in config.js). When you fall well behind (or after a heavy enemy turn, or on a retried fight) it eases in: fewer Diamonds and more of the current piece's weak gem in refills, the foe sometimes takes its 2nd/3rd best move, chance specials fire up to 30% less. No visible numbers change. Off in the finale and with `?noassist`; balance.js, stress.py and perf.js now pass `?noassist`. Changes appear in the Raw battle log. stress.patch regenerated.
- 2026-11-30 (Claude): balance.js takes ASSIST=1 to leave the secret assist on. Note: runs with the same SEED are not repeatable (same August3 seed gave a win and a loss), so compare win rates over many battles, not single runs.
- 2026-11-30 (Claude): docs/RESEARCH_FINDINGS.md: the match-3 research, V2 benchmark, luck/skill analysis, Jamil's decisions, what was built, bot balance results and open items. Read it before balance or difficulty work.
- 2026-11-30 (Claude): Shorter enemy turns: `ENEMY_PAUSE` 1.2→0.6 s, lift/slide/hold 0.7/1.1/0.5→0.4/0.7/0.3 s (READ unchanged). Story mode in Options > Mode (`STORYMODE`, saved as `gothicmatchr-story`): every blow you take ×0.75 (`storyD()` in hurtMe, eldritch, bite, poison, Vesper drain); battle log header says STORY MODE.
- 2026-11-30 (Claude): One slingshot on the board at a time: another L/T match is an ordinary match that buffs the existing one +15% (`SLING_BUFF`, up to 3x; `slingBuff`, `proj.lv`, `fireBoost` in fire()). Cross cleave (Jamil's "bloody cleave", renamed for the no-blood rule): slide a cleave onto another and the one it lands on also clears its row (`crossMerge`, `g.x2`, gold side arrows `crossMark`); free, costs a cleave (chain trade-off). Specials forming: neighbours lean in then snap out (`bump` in the forge tick). Colour check: Square gem one ramp step lighter in img/gems.png (Shield/Square were near-identical blues for red-green colour blindness); other close pairs are told apart by shape.
- 2026-11-30 (Claude): Buffed slingshots show one teal pip per buff along the gem's bottom edge (`slingPips`).
- 2026-11-30 (Claude): Slingshot bare skin: while the helmet is intact, the face inside its outline (stretched 40% down for the chin, `inBox`) counts as the helmet: a helmet hit when it's the target, otherwise no hit. Fixes Jack's head shots reading "Bare skin!" while his hood was the target.
- 2026-11-30 (Claude): Zabulon, hell's lieutenant: the real finale after August3 (ROUTE, story.js, enemies.js); Undertow summon: gravity sideways for 3 moves (`grav`, `packLine`, `runUndertow`, `tideStep` in game.js). Lore in docs/NOTES.md Story.
- 2026-11-30 (Claude): Script passes over story.js and enemies.js per new docs/VOICES.md (dispositions, elegant tone, no blood words, Raphon never gendered); on-board text rewritten as Raphon's thoughts; multi-strike banners Twice./Thrice./Four times.
- 2026-11-30 (Claude): Zabulon redesigned (angel in Hell, no armour, sickle) and his fight made an HP burndown: noArmour, take .75, stones summon via runPortal, rage at ZAB_RAGE heals to full + smashes 30% of the board.
- 2026-11-30 (Claude): Zabulon casts the Undertow every 3rd of his turns (tideEvery, zabN), besides the stones summon.
- 2026-11-30 (Claude): Zabulon's GPT sheet imported (pxFace); his fist mirrored in img/bodies/Zabulon_arms.png by tools/art/fix_zabulon_fist.py.
- 2026-11-30 (Claude): GPT's cathedral nave imported as Zabulon's backdrop (img/bg/cathedral.png, CATH_BG in backdropV2).
- 2026-11-30: Added the palette-verified Gothic cathedral battle backdrop to art/raw/cathedral_gpt.png.
- 2026-11-30: Added both palette-verified spell effect atlases to art/raw/.
- 2026-11-30 (Claude): Fixed: no enemy swung on a hit since the howClose change (a // comment in hurtMe swallowed `enemyStrikeFx(d)` and the backlash flash). Lorcan's fist + war pick redrawn with the haft across the palm (tools/art/lorcan_grip.py, img/hands.png from GPT's empty-hands sheet).
- 2026-11-30 (Claude): Whole roster re-gripped (tools/art/regrip.py, morwen_grip.py): GPT fists in each fighter's skin/glove/wraps, weapons redrawn in code across the palm. Per-fighter stance, idle and strikes: PERSONA in js/pose.js.
- 2026-12-02 (Claude): Learning stops up to August's first fight: chained powers that unlock fight by fight, slingshot from stop 3, Jack without vial/steal, first-special spotlight (see CLAUDE.md flowchart step 4).
