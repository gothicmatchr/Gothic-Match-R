# Gothic Match R: I Remember Your Name — detailed design notes (moved from CLAUDE.md; read only when a task needs them)

Gothic Match R: I Remember Your Name (formerly "Gem Slide", renamed to avoid clashing with other games of that name; then "Gothic Match R"; full name from 5 Dec 2026)
is a gothic match-3 battle game for Android, built by Jamil entirely from his phone
(Xiaomi 13T). Plain JavaScript + HTML + CSS on a 2D canvas, no framework, no build step.
Target: Google Play (wrap with Capacitor, AAB, target API 36).

Jamil tests every build on his phone through GitHub Pages (this repo's `main` branch is
published automatically by `.github/workflows/pages.yml`). After every change: commit, push
to `main`, and tell him the build is live at https://gothicmatchr.github.io/gothic-match-r-graphic-redesign/?art=v2
(he refreshes the page on his phone). The original game lives on separately in the `Gothic-Match-R` repo.
Cache busting: `index.html` loads every script and the stylesheet with `?v=dev` and has `<meta name="build" content="dev">`;
the Pages workflow replaces `dev` with the commit SHA, and audio.js appends the same `?v=` to music and sound URLs.
Keep `?v=dev` on any new `<script>`/`<link>` tag, or phones can run a stale cached file for ~10 minutes after a deploy.

## Standing rules (always apply)
- **Google Play compliance on everything.** Original IP only (no copied characters, art, music
  or samples). Works offline (font is bundled with its OFL licence). Collects no personal data.
  Content stays consistent with the planned age rating: **no blood** (battle damage is bruises,
  dark cuts, grazes, dents, scratches, cracks). Check Play's payments policy before any
  real-money purchases. Comfort: sound/volume settings, no rapid flashing.
- **Weak phones matter.** Typical 2026 Android buyer (incl. India): Galaxy A07 / A16 class,
  Helio G99 / Dimensity 6300 / Exynos 1330, Mali-G57 MC2 GPU, 4–6 GB RAM, 720p–1080p.
  Avoid live `shadowBlur`, full-screen filters, unbounded particles, decoded music in memory.
  Music streams via `<audio>`; only short effects are decoded into Web Audio.
- **Art style:** gothic, Castlevania: Symphony of the Night *inspired* (original art only),
  procedural pixel art drawn from Path2D shapes (see `js/art.js`).
- **Audio style:** gothic atmospheric lofi breakcore in D harmonic minor. Keep this theme
  for all music and effects (see `tools/music`).
- **Visual signposting over written guidance.** Show cause and effect on screen (e.g. bucket bars
  fill only as gem dust lands in them). Keep text tutorials and explanatory toasts to a minimum; the
  game does not explain every mechanic, and discovering tricks (like chaining force gems) is part of
  the fun. When a change could teach through motion, colour or sound instead of words, prefer that,
  and suggest better ways to Jamil when you see them.
- Ask Jamil before guessing on gameplay rules that are ambiguous. He prefers short, factual
  answers, no "Title: description" bullet formatting.
- `TEST_SLINGS` in `js/config.js` places 3 test slingshots at battle start when true. Now **off** (Jamil asked);
  keep it off for launch.

## V2 art (graphic redesign, in progress)
- This repo is the V2 visual redesign. The old art stays the default; `?art=v2` on the URL switches the new art on,
  `?art=v1` back off (remembered in `gothicmatchr-art`). Varro is the quality benchmark; other enemies run through the
  same pipeline with their old drawings until each is redone. Done: Varro, Sister Morwen, Captain Oren (face, expressions, palette).
- `js/palette.js`: the `ART2` switch and the master palette (`RAMPS`, `PAL`). All V2 art uses only these colours.
- `js/pixel.js` (does nothing unless `ART2`): `rasterV2` replaces `raster` (palette snap, key light upper-left, form
  shading, bevels, dither only on cloth/stone (oxblood, obsidian, midnight; not violet, which checkered on flat areas), selective outline, moonlight rim on the right); RotSprite limb rotation
  (Scale2x ×2 then sampled back, cached per angle, rebuilt after scars); `Comp`, one native-resolution canvas per
  enemy redrawn at ≤15 fps (faces, armour pieces with fall-off, target outline, hit flash, rage outline). The old
  canvases stay in the DOM but invisible, so hit tests (`pixHit`, `armourSpot`) and `Scars` work unchanged.
  `FACES` holds hand-placed pixel faces (base + `fn`/`ff`/`fa`), used when an enemy has `pxFace:1` (Varro, Morwen, Oren). In a face's
  `base(P,S)`, `S` paints only over skin already there (stubble, scars), so detail never spills onto hair or armour.
  Fem enemies get their own face path in art.js: widest at the cheekbones, a soft V jaw to a short, soft chin (Jamil:
  "a little rounder, less chin"), and, with `style:'long'`, two full locks of hair in front of the cloak falling past the
  jaw over the collarbones. Morwen's hair is black (`hair:'#0c0a10'`) with a cool blue `sheen` used for HL/HM highlights
  (her old violet-black hair vanished against her violet cloak); brows and face-framing locks in FACES use the same.
  `headDy` (FOES; V2 hand-faced enemies only) moves the whole head down in body units — face, hair (ranges recorded in
  `headAt` in layers()), the helm piece and the FACES origin — without redrawing anything. Morwen uses 13.333 (12 px):
  her neck was ~22 px chin-to-collar, then ~14, still "too long" for Jamil; her chin/jaw were also shortened 3 px (face path
  in art.js and `hw` in FACES.Morwen end at y 36 instead of 39) because her face read too tall.
  Morwen's face follows Jamil's references (semi-realistic anime / manhwa portraits): a deep shadow under the jaw,
  soft side shading, solid patches of rosy blush (enemy-only `flush` ramp) under the eyes and on the nose tip,
  heavy-lidded almond eyes with a thick winged upper lash, large green irises with a highlight on the same side in both
  eyes and pink lower lids, a small nose shown by its tip, full mauve lips with a glossy lower lip, locks of hair framing
  the face along its edges (strands crossing the face read as cracks at this size), and a beauty mark under one eye. A parted fringe (Jamil: too much forehead) covers the forehead down to just above the brows in pointed
  clumps, with a curved blue sheen line and a thin shadow cast on the skin below (end of `base` in FACES.Morwen).
  History: a plain oval read as an egg, a long V as pointed, a big-eyed chibi-anime test was disliked. Her eyes are
  two pixels tall with whites, iris, pupil, lashes and lid crease; nose drawn by its shadow side; proportions follow
  eyes at mid-head, nose tip halfway to the chin, mouth a third below. Jamil found the first version mask-like.
  Per-enemy palettes: `FOES[].ramps` limits which ramps that enemy's layers (and its lackey/familiar) snap to; ramps in
  `ENEMY_ONLY` (palette.js: `pale` cool skin, `vsteel` violet-blued plate, `osteel` Oren's olive-blackened plate) are used only by enemies that list them, so
  e.g. Varro's steel never drifts purple. Morwen uses `pale` + `vsteel` (her plate used to snap to grey steel).
  `backdropV2`: candlelit chapel at the stage's real aspect, window light from `scene.win`, dust motes.
  Morwen's chapel (`scene.rose`) has a round stained-glass **rose window** instead of the lancet (`roseWindow()` in pixel.js:
  stone ring, twelve leaded round lobes, twelve petal panes between mullions, a gold quatrefoil on crimson at the centre;
  violet / blue / crimson glass snapped to the palette), big and off to the right (Jamil: not a halo behind her head; the
  right-hand pillar is dropped), with a shaft of light (`roseBeam()`) slanting down to a pool on the floor to her right: an
  ordered dither of faint pixels tinted in the glass colours, fading with distance (no blur, no full-screen blending); the
  dust motes drift in it (`bgStatic.motes`).
  **Journey backdrops** (Jamil, Nov 2026: nothing directly behind an enemy's head; the centre column stays plain and dark,
  lights and landmarks in the outer thirds, horizon behind the shoulders; the top ~20% sits under the HUD): `scene.pub`
  (Harrow: hearth left, bar and lamprey sign right), `scene.cliff` (August: cliff face left, moon over the sea right),
  `scene.cove` (Oren: cliff left, the ship at anchor right, crates on the shingle), `scene.hall` (Dask: red silk, brass
  lamps, chart of the coast). Kit: `kit()`, `nightSea()`, Voronoi `rock()`; `noFlame`, `noMotes`, `glowR` on the canvas.
  `scene.bay` (the road down to the bay: 'glow' August2, the chapel's light under the water; 'town' Lorcan, Hastinges'
  roofs on the hill; 'fog' Grey Men, low tide, mud, reeds, a fog bank), `scene.steps` (Isolde: steps up the cliff left, the
  drowned chapel's arch half-sunk right). Still to do: Jack's alley and Varro's road reworked; drowned chapel (Aisling,
  August3), island fort (Miguel).
  Varro's stage is **outdoors** (`scene.outdoor`, `outdoorV2()` in pixel.js): a dithered dusk sky from `scene.win` with a
  crescent moon and first stars, a castle on a far hill, pine silhouettes, a rutted road, and his oxblood-and-gilt stagecoach
  (lit window, roof luggage, lamp whose flame drawBackdrop animates: `oneFlame`) with a pair of black horses, placed small on
  the left near the horizon because Varro covers the lower stage.
- Rules for V2 art: one pixel size everywhere (1 art px ≈ 1.6 CSS px); never rotate, scale or skew pixel art with CSS
  (`.art2` overrides in game.css use whole-pixel translate steps); no CSS filters on the enemy.
- `js/board2.js` (only with `ART2`): 28 px faceted gems keeping the six silhouettes, using gem-only jewel ramps
  (`sapphire`, `emerald`, `amethyst`, `garnet`, plus `gold` for the coin; these stay out of `PAL` so enemy art never
  snaps to them); the enemy Diamond is matte obsidian with an oxblood heart; force/slingshot/crush are shaded pixel
  orbs. Overrides `gemArt`/`gemCanvas` and the `COLORS` used by bursts and dust.
  Gem 5 (Star in code) is drawn in V2 as a **garnet glass goblet** with dark wine and a thin gold rim (`goblet()`;
  the star read poorly), and renamed Goblet for display (`GEMS[5].n`/`atk`, "Goblet power!"). Glass rather than gold,
  so it never reads as one of the gold chalice buckets. `boardTile()` is one continuous
  dusk-violet stone surface with an ogee trellis off the cell grid, quatrefoils (some gold) and a dithered rim (Jamil: the
  black per-cell slabs were hard on the eye and boxed every gem in). `--frame` is a gold 9-slice frame used by CSS
  `border-image` on the stage, board, buckets and satchel slots. V2 UI styles are the `.art2` rules at the end of game.css.
  Also in board2.js: `pixelDraw()` renders a live vector drawing at art resolution (palette snap + outline, then scaled
  up crisply); the crossbow and warhammer swing go through it (overridden on DOMContentLoaded, after game.js loads).
  `pxGlint` is the match-burst sparkle in whole art pixels. `itemArt` draws 20 px palette item icons (shown at 32 px).
  Buckets are gold chalices (`--chalice`) that fill from the bottom: `renderGauges` sets `--f` (0..1) on each `.g`.
  HUD icons are also drawn in board2.js as CSS vars: `--coin`, `--pip` (HP shields), `--a0`..`--a3` (pauldrons, helm,
  faulds, cuirass) used by the armour row (`.segs i::before`; a broken piece is matched by `b[style="width:0%"]`).
  **No top bar in V2** (Jamil: the info was duplicated): `.top` is hidden; both HPs are only the board's side bars
  (pips and HP numbers dropped). game.js moves `#wardTag`/`#ammoTag` (gem badges, `--ico` from `icons[]`, Pierce count
  via `data-n`) into `.hudL` at the stage's bottom-left beside ♪ (above your HP bar), and the gold + merchant pouch
  (`.score`) into `.hudR` at the bottom-right. Element ids are unchanged, so flyIcon targets still work.
  **V2 layout** (end of game.css): `main` is a one-screen grid (100dvh): stage (takes all the height left) /
  board / chalices + satchel side by side. The enemy header floats over the backdrop in two lines (name + Moves; Summon
  bar + armour icons, weak/resists under them), and `#foe` fills the stage below it, so characters grow with the screen
  (393×780: ~313 px tall without the top bar, was 217 originally). They are drawn at ~1.7–2 CSS px per art pixel,
  chunkier than gems/backdrop; re-rasterising at a higher PS would need the hand-pixelled faces redrawn. The satchel's
  + is hidden (merchant pouch in the top bar); the toast is a fixed overlay sitting centred on the board's top edge
  (`toast()` sets its top from the board's position each time). Base rule `.stage>*:not(#id)…` has ID
  specificity, hence `!important` on the floated header's position.
- `tools/tests/perf.js` takes `ART=v2`. First V2 pass: ×4 busy mean 23.2 ms vs 25.1 (p95 33 vs 50); enemy build ~250 ms at ×4.

## Files
- `index.html` — markup only. Scripts load in order: config, palette, audio, enemies, art, pose, scars, pixel, board2, crow, jack, story, progress, game
  (classic scripts sharing global scope, no modules).
- `js/config.js` — constants (board size, gem types, timings), and the one-time move of saved data
  from the old `gemslide-*` localStorage keys to `gothicmatchr-*`.
- `js/enemies.js` — enemies, armour pieces (weak/resist/durability), dialogue lines.
- `js/art.js` — procedural pixel art: gems, enemy layers, articulated arm rig parts, backdrop.
- `js/pose.js` — enemy arm rig animator (threat pose on the enemy turn, sword strikes).
- `js/scars.js` — battle damage painted onto enemy skin/armour canvases.
- `js/audio.js` — music (calm/rage crossfade), Web Audio effects, volume panel.
- `js/game.js` — rules, board, effects, input, UI.
- `audio/` — battle themes, each a calm + rage pair of the same length, synced bar for bar:
  `battle_theme*.ogg` (original, 170 BPM, 48 bars), `battle_theme2*.ogg` (Varro's theme, 176 BPM, 48 bars),
  `battle_theme3*.ogg` (Sister Morwen's theme, 140 BPM, 96 bars ≈ 2:45, softer and atmospheric).
  `theme_*.ogg` (make_suite.py, 8 more): battle themes with rage pairs `oren` (Garrison Bell, 150 BPM), `dask` (Warlord's Pyre,
  180), `vesper` (Vesper's Prowl, 165), `andressa` (Andressa's Quarrel, 172); moment themes without rage versions `vigil`
  (prelude, 84), `pedlar` (merchant, 108), `victory` (Candles Gutter, 128), `defeat` (Ashen Requiem, 66).
  `TRACKS` in audio.js: 0–6 battle themes (`BATTLE`=7), 7–10 moments. A battle starts on the enemy's `theme` (Morwen 2,
  Varro 1, Oren 3, Dask 4, Jack and Lorcan 7 (Two Faces), August/August2 11 (The General's Oath), August3 12 (Oath Unbroken); random battle theme if none); when a battle track ends the next battle track plays, staying on
  rage versions while raging; moment tracks loop. game.js plays Vigil during the prelude (`MUS_VIGIL`, the battle theme
  starts in `dropBoard`), Victory on `win()`, Defeat on `lose()`, the Pedlar in the after-win merchant (`shop(false)`).
  The Next button cycles through all 11. `sfx/*.ogg`.
  The Options panel (`#volPanel`) shows the current track and has a Next button (`Music.next`, names in `NAMES` in audio.js).
  In V2 it opens from a **crimson cloth** knotted round the stage's top gold rim (`#optBtn`, `--cloth` drawn in board2.js);
  the ♪ button is hidden in V2 (V1 still uses it). Options also has **Battle log** (debug, `#logView`). It opens on the
  **Battle report** (`js/stats.js`, `Stat`): each action is labelled as it starts (`Stat.act`: slide, cleave with its link,
  crush and its zone, slingshot, chalice, Goblet pick, item, relic; enemy move, summon, spell, vial, cross slash, rage,
  hidden breastplate, poison tick) and `Stat.tick()` (every frame) charges whatever changed to the live action: enemy HP,
  each armour piece, your HP, gold; hooks add the chain, multi-strike count, gem kinds matched and notes (ward blocks,
  gold stolen, heals snatched, breaks). The report has a header (enemy, HP, every, armour, relics, edges), one line per
  action grouped by turn, and totals: dealt / taken / healed / gold by source, your actions, best chain, biggest action,
  and when each piece broke. Copy copies all battles this session (last 8) plus the live one; "Raw" switches to the old
  line-by-line log (`LOG`/`logIt`). `REPORT=1 node tools/tests/balance.js` prints each bot battle's report.
- `tools/music/` — MIDI sources and Python generators for all audio (see below).
- `tools/tests/` — headless Playwright stress bot and performance test (see below).

## Game rules (current)
- 7×7 board, HuniePop-style drag: slide a gem any distance along its row/column; no match = snap back.
- Gems: Diamond (enemy gem, dark matte purple), Shield (blue), Plus (green, heals you), Coin
  (gold coin), Square (purple), Star (pink).
- Enemy HP = right board border; player HP = left border. Matches damage enemy HP (`DMG` 2.5 per gem,
  lowered from 3 so armour has time to come off without fights dragging). Armour comes off from **gem matches**
  (each Shield/Coin/Square/Star gem deals `DMG`×`ARMOUR_HIT` (0.6) × chain to the current piece, ×`ARMOUR_WEAK` (2, was 3) if it
  is the piece's weakness, ×`ARMOUR_RESIST` (0.5) if resisted; overflow carries to the next piece; coins hit armour though
  not HP), slingshot hits (the weak blast ×`SLING_WEAK` 2.2), perfect force hits and Crush gems (buckets no longer damage
  the enemy). History: 0.4 with weak ×1.5 (a weak 3-match = ~4% of a 110 piece) felt far too tough in Jamil's play even
  though the greedy bot stripped ~3 pieces per fight; now a weak 3-match is ~12% and two good slingshot hits usually
  break a piece. The bot now strips nearly everything (it plays weak matches and crushes far better than a person);
  tune `ARMOUR_HIT` from Jamil's feel, not the bot. Armour comes off in order: shoulders, helmet, lower chest,
  upper chest; each piece has its own weakness/resistance. A piece that breaks is **smashed off** (`smash()` in
  renderFoe, for every source): it bursts into chunks of its own pixels that tumble away (no spin in V2), with steel
  sparks, a ring, `Sfx.crush` and a shake. Goal: strip all armour before the
  enemy dies (bonus 300 per piece + 1000 for a full strip; less reward with armour left).
- Coins: your coin matches give 1 gold per coin gem, hit HP at half a gem's blow (`COIN_HIT` .5, Jamil 5 Dec; was no damage), still fill the Coin bucket.
  Enemy coin matches take half that (rounded) from your gold, no damage, and it is made obvious (`robbed()`): the gold
  counter jolts and flashes red, a red -N drops off it, coins fly from your purse into the enemy, a sour low clink, and
  the toast says "<Name> steals N of your gold!" (messages use `foe.key`, e.g. Morwen, not "Sister").
- Green (Plus) dust flows into the HP bar of whoever matched it (yours or the enemy's) and the bar tops up only as it
  lands (`pendHeal` in game.js: the heal still on its way; caught up after 1.5 s if no dust arrives).
- Your green matches never heal the enemy.
- **Fight order** (FOES in enemies.js, Jamil): Poor Jack, Varro, August, Sister Morwen, Captain Oren, August (again, key `August2`),
  Warlord Dask. Story: Jack (Hastinges' alleys) sends you to Varro (coast road by the dunes), who points you up the cliff road to
  Morwen's chapel; his route reply "I'll go to the garrison first." puts Oren before Morwen.
- Enemy acts every 2 of your turns (Morwen every 3: `every:3` in FOES), and always after at most 3 (`QUIET_MAX`) whatever delays are
  stacked. Making specials no longer delays him; force gem use still does (+1, capped at 2).
  He matches all gems; goes for a heal only below 75% HP and then 35% of the time (`HEAL_BELOW`,
  `HEAL_CHANCE`), else looks for 4 of a kind, then a multi-strike. One enemy turn can take at most
  45 HP (`TURN_CAP`). Blows of 18+ (`BIG_HIT`) get a heavy slam, hit-stop and a triumphant shout
  (once per turn). Every blow plays `Sfx.hit` and shows a red damage number by your HP bar.
- Idle taunts: after 14–24 s without input on your turn, 70% chance the enemy taunts (`IDLE_TAUNT`).
- If your HP hits 0 you lose the fight (Try again restarts it). The enemy no longer straps a broken armour piece back on
  (Jamil). Gold resets to 0 at the start of a new game (battle() at fight 0, not a retry) and carries between fights;
  the satchel still carries over.
- On the enemy's turn the board's gold frame dims (`.box.foeturn`, opacity only; toggled in frame()).
- Rage signatures (Jamil 4 Dec, RAGE_ACT in game.js): after the rage board and the foe's blow, Jack/Gang loose Mutt/the dogs, Varro Andressa,
  Morwen Silent, Dask a barrage, Lorcan a rubble crack, Isolde Jack, Miguel his men, Keller a club smash. A full summon bar is spent on it (no summon on top).
- Stripping the last armour piece = a spoken reaction only (BARE_LINES in enemies.js, game.js armourSay; Jamil 4 Dec).
- Rage once at 25% HP (`RAGE_AT`), just before the foe's turn, which it still takes (Jamil 4 Dec 2026; was: all armour off; non-clever foes then play loose, see CLEVER in game.js): enemy destroys ~30% of gems, refilled with Plus gems;
  music crossfades to the rage version. The cascade that follows is hers (`rageHeal`): its Plus matches heal **her** (green dust
  flies to her bar), up to `RAGE_HEAL` (10%) of her max HP; its diamonds still burn you; nothing else lands and it starts no
  multi-strike (Jamil: healing the player from her rage felt unfair to her).
- **Cleave gem** (shown as "Cleave" since Jamil renamed it; still "force"/`SP` in code) (4+ in a line): tap clears 1 above/below; hold to charge a ring, release in the
  perfect band (fizzles if overshot). The cleave shatters every ordinary gem in its own column within reach (specials skipped; a perfect release
  reaches the whole column). **Diamonds it shatters burn you** like matching them (Jamil: the tradeoff). Perfect releases no
  longer snipe random diamonds elsewhere (`PERFECT_REDS` unused; those scattered holes caused big free cascades). Perfect: the
  **current armour piece only** loses 24–32%
  of its strength (`FORCE_CUT`; excess carries to the next piece), +4% per chain link up to 5. (It used to cut 12–16% off
  all four pieces at once; with the cascades from the refilled diamond holes, which count as your chain at ×2/×3 and feed
  multi-strike, cleave turns stripped armour and HP far too fast in Jamil's play.) Gives 8–12 gold. **Never costs a turn** (Jamil: it used to delay the enemy by one, but the forced-move cap made some cleaves seem to keep the turn and others not); the turn counter bumps to show it.
  Drag horizontally only; other gems slide through it on both axes. No gravity.
- **Local shakes and gem physics** (Jamil): `shake(where,heavy)` shakes the enemy stage (`#stage`) or your board (`.box`)
  separately; with no target it follows the phase (your blows shake the enemy, theirs your board). `bump(x,y,f,rad)` pushes
  nearby gems outward on springs (`jx/jvx`, `jy/jv`): cleaves, crush landings, arrows, blasts and every popping gem.
- **BRUTAL BLOW** (was MAX CHAIN; Jamil): the 5th perfect Cleave in a row (`CHAIN_MAX`) is a show, not a reward: a big
  "BRUTAL BLOW!" banner, long hit-stop, slam, double ring, sparks off the foe, boom + anvil, the foe flinches. No extra
  armour or gold (the escalating cuts already did the work). The chain then resets to 0.
- **Crush gem** (`CR`): only the 3rd perfect force hit in a row (chain link 3) earns one (Jamil 4 Dec; was links 2 and 4). Once that
  burst settles it falls from the top of that column and smashes into the second force gem's spot
  (`dropCrush`, `Sfx.anvil`). **Golf-style aim**: hold it (after `HOLD`, like the force gem) and a meter appears across the board with an iron
  marker sweeping back and forth while you hold (`startAim`/`aimTick`/`drawAim`, `CRUSH_SWEEP` s per pass); let go to stop it.
  The meter is drawn on the fx layer, always just above the held gem (the thumb comes from below), rising over the
  enemy panel for the top rows.
  A short tap only wiggles it.
  In the gold zone (`CRUSH_ZONE`, random position each time) = perfect, in the bands beside it (`CRUSH_NEAR`) = weak,
  elsewhere = glancing. Then a warhammer swings down onto the current armour piece (`crushAt`, `drawHammer`,
  `Sfx.crush`) and cuts it by 100% (a perfect Crush knocks the piece clean off) / 60% / 25% of its total (`CRUSH_CUT`); with no armour left it hits HP. Uses your turn.
  Treated as a special: no gravity, slingshots push it aside, Andressa can shoot it.
- **Slingshot gem** (L/T/cross): pull down and release; free action; pops gems in its path;
  hitting the current armour piece fires that piece's weak bucket ×1.5; no armour = **Stagger**
  (Jamil; was a 16-HP body blow): the enemy's Summon/Power bar empties and their turn comes one later. Pushes force gems aside. Specials can't destroy each other.
  Bare skin (Jamil, Nov 2026): while armour is left, a bolt that hits the body where no unbroken piece covers it hits for `SLING_SKIN` 10 and drains
  `SLING_SKIN_DRAIN` 35% of the Summon/Power bar (`skinHit`). Slingshots always sink to the bottom row of their column (`collapse`); other specials keep no gravity.
  Drawn as a crossbow (`crossbow()` in game.js: recurve limbs, stock with steel rail, string to the
  nock). Idle nudge every 3.2 s on your turn: a small crossbow fades in over the gem, draws it down
  and lets go. No text label. Aiming shows the full crossbow flexing with the pull.
- Buckets fill from gem dust: the bar rises only as dust lands (`shown[]`; `gauge[]` is the true
  total, 1.5 s catch-up if no dust arrives); fire once the bar is visibly full; tap to fire; each heals `BUCKET_HEAL` (12%, was 20%) of max HP.
  A full chalice left untapped for 2 of your turns gets a bigger bounce (`.g.nudge`, `fullAt`/`myTurnN`; Jamil, after the sim showed a
  player who never taps them dies to Jack in ~8 turns).
  Caps (`GEMS[].cap`) were raised ~40% because they filled too quickly, then weighted by power (Jamil): Shield 216 (~18
  gems), Coin 230 (~15), Square/Granite 620 (~31, it was the strongest), Star/Goblet 385 (~15).
  Emptying a bucket does **not** damage the enemy (removed: it stripped armour too fast and unclearly).
  Slingshot hits still fire the piece's weak bucket ×1.5 as armour damage (`fire()`).
  Shield: also a Ward that blocks the next enemy attack. Coin: also +15 gold.
  Square: **Grow** (Jamil; first called Masonry, then Granite; replaced the Piercing shot, which needed a rare slingshot): tap a gem and the 3×3 block
  around it turns into that kind and resolves as one big match (not diamonds: the tap clunks); free action; tap the chalice again to cancel.
  Star/Goblet: **Goblet power** (Jamil: no choosing): up to `GOBLET_N` (3) random diamonds shatter one by one in random order (`GOBLET_GAP`) at 1.25× value (`gobletBlast`; Varro's pistols, a keepsake, add 3);
  free action.
- **Items** (`ITEMS` in config.js): Healing draught 70g (+35 HP), Hourglass 80g (enemy waits one more
  turn), Holy water 100g (every diamond shatters), Warhammer 150g (a Crush gem drops onto a random cell).
  Bought from the merchant after a win (spare/kill screen → Merchant) or mid-battle from the satchel's
  + button at double price (`EMERGENCY_MULT`). Carried in a 3-slot satchel under the buckets (saved in
  `gothicmatchr-satchel`); tap one on your turn to use it as a free action. A useless use (full HP, no
  diamonds) shakes the slot with a clunk and keeps the item. Prices assume ~155–210 gold per battle.
- Signposting cues (no explanatory text): tapping a bucket that isn't ready shakes it with a
  dull clunk (`Sfx.clunk`); touching the board on the enemy's turn shakes it with a lower clunk;
  bucket bonuses fly as icons into the Ward/Pierce tags, gold counter (5 coins) and HP bar (3 plus
  gems), and those update when they land; dust landing in a full bucket sparks over the rim
  (`Sfx.spill`); a weak slingshot pull makes the band go slack and wobble (`Sfx.snap`); in Star
  power, tapping a special gem wiggles it and clunks. No opening tutorial toast, no tutorial Star prompt (only the short "Choose a gem" label).
- **Multi-strike (yours)**: every different gem kind matched during your whole move, **cascades included** (Jamil: Goblet,
  slingshot, cleave and crush blasts start a move too, `finishBlast`; only a slide's own kinds earn a free move, `mvSlide`;
  extra strikes replay ordinary gems only, never Diamonds) (`mv` in
  step(), Jamil's call), counts; 2–4 kinds give 1–3 extra strikes, decided when the cascade settles. Each extra strike
  replays your **opening match** at an escalating multiplier: 2nd ×2, 3rd ×3, 4th ×4 (`resolve(...,mult=r.n)`, on HP,
  armour, chalices, gold), lands ~0.3 s after the board settles; its HP damage goes **onto the current armour** instead
  (`onArmour` in resolve(); only what is left once every piece is gone spills into HP; Jamil: one lucky first move took
  31% of Morwen's HP with all her armour still on). It bursts on its own (`quietT` nudged). Before, only
  the slide's own kinds counted and every extra strike was ×1, 2.5 s later. The enemy's multi-strike is unchanged
  (own move only, ×1) so Morwen's Third-strike spell and enemy balance hold. A move is **free** when your *own slide*
  matches `FREE_KINDS` (3)+ kinds (cascade kinds don't count for this; counting them made Morwen fights ~8 turns).
  Balance bot after this (6/enemy): your turns ~12–17 per fight (was ~17–25), enemy turns ~3–6, all wins.
- Multi-strike banners (`strikeBanner`) share one spot mid-board; each replaces the last (they used to pile up).
  Your multi-strike counter shows live and counts up as each cascade adds a new kind (Jamil: it used to appear late).
  Build-up banners are small and pink; the strikes themselves ("Second strike!", no "x2") big and pale gold.
- Each burst of held blows shows its total damage as a number over the enemy (`dmgNums`, drawn on the fx layer).
- Match chains: each cascade link multiplies damage and bucket fill (x2, x3…) for you; the enemy's
  chains multiply his damage up to x2 (`FOE_CHAIN_MAX`). A live ×N badge (top right of the board,
  red for the enemy) grows with each link. Your links also cut the enemy's Summon/Power bar by 1/5.
- Cleave chain: 4 notches and then a garnet jewel set in gold (the MAX CHAIN reward, `chainPips`) under each cleave gem
  light up per perfect link in a row; the jewel pulses gold while the next perfect release would max the chain; the perfect
  release chime rises in pitch with each link. No text explains it.
- Match bursts: each gem flares (white-hot core, expanding halo in its colour, spinning four-point glint,
  `flares` in game.js); big matches (4+, L/T, 5+ gems, cascades) kick the board and play `Sfx.boom`.
- Star power shows a pulsing "Choose a gem" label on the board's top edge (`#choose`) until a gem is picked.
- L/T matches blast their dust outward with a shockwave before it gathers into the buckets.
- **Morwen's eldritch blast** (`eldritch:1`): when one of her moves reaches a **Third strike**, `spellQ` → `eldritch()`:
  the screen darkens (`#eldritch`, a static violet vignette faded in by opacity), she cries "Scream! Writhe!!"
  (`lines.spell`), violet wisps stream into your HP bar, every Plus gem withers, and you lose a third of base HP (33;
  not limited by `TURN_CAP`). A Ward that was up when her move began (`wardAtTurn`, set in `enemyMove`) smothers the
  damage even if it already blocked one of her strikes; the ward is spent, the gems still go, and she adds "That bloody
  nuisance." (`lines.nuisance`). The cells refill in place with gems that form no match (no free cascade for her).
  Her prelude has a third page hinting at it ("…fall thrice in one breath… keep thy little shield raised").
- Sister Morwen (first fight, HP 460 vs Varro's 520: less armoured): petite figure (`petite:1`: slimmer cloak, narrower shoulders, arms squeezed via per-item
  transforms, joints from `rig.J`), feminine plate (`femArmour` in art.js: layered pauldrons, open-face helm
  with a widow's peak, sweetheart breastplate with filigree, laced corset-plate), and under it a sleeveless
  gown with a plunging V neckline showing an amulet, and a modest feminine bust shape (two softly lit curves with
  underbust shadows) so she reads as a woman when her breastplate is off. Her cloak has no tall collar (Jamil; the `back` / `canvas.armback`
  mechanism in layers()/Comp that let it come off with the helm is now unused). Dagger in reverse grip (`dagger:1`), held point down
  at her shoulder at rest. Her Summon bar fills from every gem she matches (`powerAll`); at full, her familiar **Vesper, a crow**
  (`js/crow.js`, `Crow`), which perches on her right shoulder all fight (blinks, glances, caws; flaps in a fluster whenever
  Morwen is struck, from `flinch()`), flies down to your HP bar (`Crow.swoop` from `runFamiliar`), rakes it, steals `steal`
  HP (14) as violet wisps and flies back to her shoulder, healing Morwen by the same amount. Drawn on a 24×20 design grid
  scaled ×1.5 into 36×30 art px (about head-sized), on a fixed canvas `#crow` that tracks her shoulder in whole art-pixel
  steps; mirrored frames are drawn on the canvas (no CSS flips). `Sfx.caw` (synth_sfx.py `kraa`). The cat (`catArt`) is unused. In Morwen's danger state Vesper's eyes burn red and she steals
  `DANGER_STEAL` (1.5×) her usual HP (21 instead of 14; still within `TURN_CAP`). The ward blocks it; it counts toward `TURN_CAP`. 14 was chosen
  from balance runs (8 battles each): her fights match Varro's pace (~21 vs 19.5 turns, lowest HP ~39 vs 35);
  higher values mostly lengthened fights. ~4–5 summons per battle.
- **August**, the Envoy's elder brother, a recurring foe (keys `August` and `August2`, after Varro and before Dask; HP 1000
  / 1100, more than usual). He is doing his own thing on this coast and wants the Envoy to go home. **Driven off, never
  defeated** (`flees:1`): when his HP reaches his danger state (`DANGER`) he says his piece (`STORY.after.August*`) and
  withdraws (`driveOff`: he fades out, "August withdraws", Merchant / Next battle, no Spare/Kill, no relic; normal gold).
  **Only his pauldrons break** (`unbreak:1`: `piece()` reports no armour once they're gone, so everything hits HP; the
  rest shows as "Unyielding armour"). **Something extra** (`noSummon:1`): his power bar is labelled "???", fills from his
  matches but caps just short of full and never fires; as it fills, teal and violet motes rise around him and his eyes
  glint teal (`glint` class → `fa` face). **Cross Slash** (`cross:1`, `crossSlash`): on `CROSS_CHANCE` (60%) of his turns,
  after his move, two blade-strokes cut an X corner to corner across the board (drawn on the fx layer) and every ordinary
  gem on both diagonals shatters as his (`resolve` in the enemy phase at `CROSS_MULT` 0.5: strikes on you, Plus heals him,
  coins stolen, ??? bar fills); lines `lines.cross`. Look: a dark-blue cloth **hood** in place of a helm (`hood:1`, still the
  unyielding helm piece), no tall collar (`noCollar`), blackened steel with silver trim, hand-pixelled face (`FACES.August`:
  high cheekbones, grey eyes with a teal glint, a knowing half-smile, a short full brown beard and moustache, brown hair
  showing under the hood). Calls the Envoy "pup". Theme: The General's Oath (finale: Oath Unbroken, same melody made holy and apocalyptic). Backdrop: the chapel in blue for now.
- **Poor Jack** (now the 1st fight, HP 390 (Jamil 5 Dec: was 460, too long a first fight) and `hit` 2, softened for opening the game: at 540/3 the bot lost most fights to
  poison + Mutt + heal-snatching; `js/jack.js` for his extras): a lame street cutthroat, desperate and poor rather than
  evil. Patchwork leather armour (`patch:1`: odd-coloured patches sewn on with pale thread, a patched leather hood instead
  of a helm, no tall cloak collar, a cord belt), a wooden crutch under his left arm (`crutch:1`), a hunch and a lurching
  limp every ~2.6 s (`limp:1`, `Pose.setLimp`), a hidden knife (`dagger:1`), a hand-pixelled face (`FACES.Jack`: gaunt, sunken cheeks and temples, dark bags under
  tired olive eyes, brows lifted in the middle, a long crooked nose, thin down-turned mouth, a faded bruise, grime, patchy
  brown stubble; ff wince, fa desperate snarl). Leather pieces are weaker (105–150). Steals **3×** the usual gold from coin
  matches (`greed:3`). **Hidden breastplate** (`stash:1`, `stashArmour`): once per fight, when he is stripped bare and
  in his danger state, he digs a spare out of hiding (grime puff by the crates, clank) and the upper chest piece comes back
  at full strength. Backdrop: a **back alley at night** (`scene.alley`, `alleyV2()` in pixel.js): brick walls converging
  on a far wall with a dark arch, a slit of starry sky, a washing line of patched rags, a candlelit shuttered window, crates
  and a barrel by the left wall, an iron lantern on a bracket (animated flame), wet cobbles and a puddle catching the lamp.
  **Snatches heals** (`snatch:1`): when your Plus match would heal you, `SNATCH_CHANCE` (30%, at most once per `SNATCH_GAP`
  6 s) Jack takes it for himself ("I'll be taking that, kind ser"); the green dust flies to his bar (`snatched` cells).
  Summon **Mutt** (`mutt:1`, `runMutt`, `Mutt.run`; drawn on a 34×24 design grid at ×1.5, like the crow): a scrawny stray runs in along the stage floor, leaps at your HP bar and
  bites for `bite` (16); a ward blocks it; counts toward `TURN_CAP`; Jack gains nothing. **Vial** (`vial:1`): on his
  Third strike (`vialQ`, `throwVial`, `Vial.toss`) he throws a vial of gutter-water that tumbles to your HP bar and shatters
  (glass + murky splash); you are **poisoned** for `POISON_TURNS` (3) of your turns and **no ward stops it** (Jamil). Poison
  (`poisonTick`, in afterTurn when your turn is used, not on free moves) takes `POISON_HIT` (10%) of max HP each time; a
  poison badge with the turns left sits in `.hudL` (`#poisonTag`, vial icon) and your HP bar turns sickly and pulses
  (`.vbar.me.poisoned`). Sounds `bark`, `vial`, `poison` (synth_sfx.py). Lines in `ENEMY_LINES.Jack` incl. `vial` and a
  3-page prelude. Balance bot (4 fights): all wins, 9–17 turns.
- Varro of Szarronetska: Summon bar charges from every gem he matches (and your diamond
  matches); at full it waits and the summon happens at the **end of his own turn**, max once
  per turn. His lackey Andressa (female archer, brown sleeveless jerkin) shoots a random
  special gem (destroying it and gems within radius 2) or, with none, a random bottom-row gem.
- Enemy turn: enemy snarls, raises the short sword and a clenched fist; strikes chop overhead
  and down across the body, then circle back up.
  Each blow tears the screen: 2–3 parallel jagged rips (dark inside, crimson torn edges) that shed
  slivers (`drawShred`). Varro's short sword is serrated (`serrated:1`) and he holds it up in a guard
  at rest (`rest` pose in FOES, `Pose.setRest`) so it is always in view.
- Damage to the enemy shows as **strikes** (`strikeFx`): one per `STRIKE_HP` (10) of HP + armour damage (a basic
  3-gem match = 1, a big cascade = 6–10), max `STRIKE_MAX`, `STRIKE_GAP` apart. **Delayed impact** (Jamil's idea): a
  move's strikes are held (`strikeQ`) while he stands still and glinting crosses mark where each blow will land
  (`drawMark`); `STRIKE_DELAY` (0.6 s) after the move's last damage (cascades keep adding, capped by `STRIKE_WAIT_MAX`)
  they all go off in a rapid burst (`erupt`): his hit reaction, a boom and shake for big ones. Armour those blows break
  stays on him until the last blow, then smashes off (`pendingSmash`). Crush on skin and bucket body blows land at once. When a match hits armour ~80% of the
  strikes land on that piece (steel sparks + clank), the rest on the body (pale dust + thwack; no blood). Also on
  bucket body blows and crush on skin.
- The Summon/Power bar pulses (slow opacity, `.bar.warn`) once it is `SUMMON_WARN` (75%) full, as a warning.
- **Danger state** (enemy below `DANGER`, 25% HP): the enemy sags (`Pose.setTired`, `TIRED` in pose.js: lower, leaning),
  heaves for breath (quick heavy breathing bob), the weapon arm droops and the free (left) hand reaches down to brace on
  the frame below; the face switches to the open-mouthed `ff` (panting), and pale breath puffs leave the mouth on each
  exhale (`breathPuff`, fx layer, off in low effects). Eases in; the threat pose on its turn overrides it.
- Merchant: a button in the top bar (`#merchBtn`, a coin pouch in V2) opens the mid-battle merchant on your turn at
  `EMERGENCY_MULT` prices (same as the satchel's +), because the satchel row sits below the fold on most phones.
- **Prelude** (before each new fight, not on a retry): the board is hidden (`.box.intro`) and the enemy speaks on
  parchment in the board's place (`prelude`/`preludePage`/`preludeTap`, lines in `ENEMY_LINES.*.prelude`: who they are,
  then their summon or power attack; on that page the Summon bar pulses and Andressa/Vesper is shown). Lines type out;
  a tap finishes the line, the next tap moves on; the last page has "To battle". Then `dropBoard()`: the board canvas
  falls like a stone slab (`.box.drop`, `slab` keyframes), slams (shake, `Sfx.anvil` + `Sfx.boom`, stone dust, a ring)
  and the gems, held above until then, rain in. `?noprelude` skips it (perf.js, balance.js and stress.py use it).
- End screens, the merchant, the speech bubble and the prelude use the V2 parchment texture (`--parch`, board2.js).
- Battle log: your actions left, enemy's right. Every enemy log entry (`pop(...,'foe')`) is also shown in the toast through `foeToast`, a queue that holds
  each message ≥0.9 s (last 4 kept), so moves, summons, spells, heals, gold stolen and rage are always announced. Gothic parchment speech bubbles to the right
  of the enemy's head; each enemy has a distinct voice (Varro blusters to hide fear of death).
- No score on screen (still counted internally; shown on the defeat screen).

- **Art rebrand** (Jamil): the Gemini art is the default (`?classic` = code-drawn). Per character: tools/art/export_refs.js →
  make_sheet.py (one all-in-one reference: faces, armoured, bare, arms) → Jamil uploads art/raw/<key>_sheet.png →
  `python3 tools/art/import_all.py <Key> ramps.json` (split, import, js/art_manifest.js). August2 reuses August (`ART_ALIAS`).
  Men's heads are 1.12x (`headS`), faces repainted to fit.
- Oren (Jamil): a black felt bicorne with gold trim and a crimson cockade (`bicorne`, his helm piece) and a turned-down sea
  captain's greatcoat collar (`seaCollar`) instead of the pointed cloak collar.
- Heads (Jamil: too small, too oval): the male face shape is squarer (broad cheekbones and jaw, flat chin); `headS` scales a
  head up from the chin (Oren 1.12 first, as his face is repainted to fit; others keep 1 until their faces are redone).
- Necks (Jamil: front on only an inch or two of neck shows): every man's head sits `HEAD_DY` (8) units lower (`headDy`,
  which also moves the helm and the pixel face); women already use 13.333.
- Imported arms: img/bodies/<key>_arms.png (rig canvases lU, lF, rU, rF), tools/art/import_arms.py stretches each generated
  piece onto the game's own outline (offsets in art/raw/<key>_arms_ref.json); the rotation cache is cleared after.
  Arm size (Jamil: hands and arms looked comically small): `ARM_S` 1.25 (config.js) grows every rig arm about its shoulder
  (art.js, like Oren's own `armS` 1.3); the arm sheets in img/bodies are baked at that size (palette-sampled, one pixel
  size); `armsBaked` (default ARM_S) tells the loader what size a sheet was painted at. The stage shows only comp x 18..198,
  y < 189 (of 216x297), so rest guards (-20/-170) and THREAT (-35/-155) hold the blade upright beside the shoulder.
  Forearms and hands are a further `FORE_S` 1.15 about the elbow (Jamil: Jack's, the template, looked small; sheets baked).
  The off hand moves at `OFF` 0.35 of its old swing in strikes and THREAT (pose.js; Jamil: the waving distracted).
- Art fixes (Nov 2026): Oren's base lost its painted shirt sleeves (four arms); Harrow's head and face grown 1.3x up
  from the neck (face panel [50,38,80,84]); August3 wears August's painted head and face (his own was blocky) and lost the
  salmon caps on his pauldrons; Morwen, August and Lorcan had armour painted on their upper arms (it stayed after
  the pauldrons broke): Morwen's is now sleeve cloth, August's and Lorcan's bare skin. Re-importing these with import_all.py would undo the fixes.
- Imported armour (Gemini test): `?bodies=img` paints img/bodies/<key>.png (4 pieces of 180x153) over the piece canvases
  (`IMPORTED_BODIES`); tools/art/import_body.py fills the game's own piece shapes (art/raw/<key>_pieces_ref.png) with colours
  sampled from the repainted reference. Oren first.
- Imported faces (Gemini test): `?faces=img` paints img/faces/<key>.png (3 panels of 48x56: calm, hurt, threat) over the
  head on fn/ff/fa (`IMPORTED_FACES`, pixel.js); tools/art/import_face.py registers on head top + nose-guard tip and masks
  to the face using the game's own head (art/raw/<key>_face_ref.png). Oren first.
- Imported UI (Gemini test): `?ui=img` swaps in img/ui/* (frame 9-slice, bow, chalice, pip, pouch, armour and item icons,
  buttons; tools/art/import_icons.py, import_frames.py) and img/parchment.png; CSS vars need full URLs (relative ones resolve
  against css/). The coin and ward stay code-drawn.
- Imported gems (Jamil's Gemini test): `?gems=img` swaps in img/gems.png (from art/raw/gems.jpg via tools/art/import_gems.py:
  magenta cut-out, area-averaged to 26 px in a 28 px tile, each gem snapped to its own palette ramps). Off = code gems.
- Stage feeds (Jamil): numbers only (damage, heals, gold, armour %) in the action colour; the strip under the stage names
  the action (both sides). Feeds sit low on the stage, one short line each (`FEED_MAX` 3), fading after `FEED_LIFE` 3 s; texts already
  shown as board banners (multi-strike, strikes, Brutal blow) are not repeated (`BANNER_RX`); details stay in the battle log.
- **Aisling and August** (Jamil: a hint of romance): soundly beating anyone sets flag `sound_<key>`. If Aisling was soundly
  beaten, the finale prelude gains `aislingPre` pages (he is upset) and August opens with **Punish** (`punish()`): one diagonal
  cut 3 times, then the other once, `PUNISH_DMG` 4/4/4/8, before your first move.
- **Branching route** (Jamil: you don't meet everyone in one run): `ROUTE` in progress.js, 11 stops with forks chosen on
  a pixel map (`RouteMap`, routemap.js): Varro or Morwen; then Oren or whichever of those you passed; Isolde is fixed; then
  the grey men (`Gang`, filler, kept easy: two hooded faceless men (`twin`, a mirrored shadowed second figure) who each move in
  turn (`twinNow`), and a dog pack summon that bites 3 times; `?fight=13`) or, secretly, **Jack Lorcan**: soundly beat Poor Jack,
  feed his dog (flag `bread`), hear Dask's hint (flag `lorcan`, `{if:'flag:x'}`), then take the faint unlabelled path on
  the map. Missing him, you still see Jack summoned by Isolde: the hint that he matters.
  `ROUTE_DAY` dates the stops (travel days between) so the finale stays on 12 August. Scenes point down both roads with
  `{if:'beat:Key'}`; Dask and Aisling mention the foes you skipped. `?fight=N` still plays FOES[N-1] alone.
- Wording (Jamil): armour is "destroyed", never "stripped". Poor Jack wears grubby bandage wraps round his chest under the
  armour (`wraps`, art.js), so he is never bare.
## Story (Jamil's outline; scenes in `js/story.js`)
- The player is **the Envoy**: sent from the city by a trading company (the Gilt Anchor, Factor Hollis Vane) to find out
  why trade imports are going missing on the coast road. The town isn't known at first (it turns out to be Hastinges, near
- **Reading time** (Jamil: every declaration must be readable before its action): enemy specials wait `READ` (1.4 s)
  after their line before acting (summons, knives, volleys, wind, bombs, vials, Cross Slash, freeze, chains, hold still);
  rage waits `RAGE_READ` (2 s) before tearing up the board.
  the coast). Reports speak of wild murderous beasts, or something worse. Morwen knows the occult is behind it: a cult
  (grey-clad, a sigil under the sleeve) needs goods and unwilling captives ("hands") to build its strength for something
  old under the bay (Aisling, "the Lady", served by Dask; a drowned chapel). Locals like Poor Jack just don't like outsiders.
  Keep it consistent with the age rating (no blood; menace, captives and the occult are fine).
- **The hired crew** (Jamil 4 Dec): Jack Lorcan and Isolde lead a seasoned mercenary crew (Andressa, Kostya) the cult hired
  as muscle; Harrow is a paid local tier below them and Oren's smuggling partner. Who knows whom + where it is seeded: docs/VOICES.md.
- **The finale declaration and endless lives** (Jamil): the Envoy says almost nothing all game; after August3's prelude a
  scene (`STORY.declare`, `{reveal}` node) shows their true self (hood thrown back, pale-gold hair, halo: `Envoy.art(true)`)
  declaring for God against August. In that fight you cannot lose: once the one cheat of death is spent, dying shows
  `riseAgain` ("RISE AGAIN MY CHILD", the only all-caps text in the game; never signposted) and the fight restarts, and
  August breaks the fourth wall (`risen` lines in order: "So it's to be His will. Again. And for eternity.").
  No other all-caps text: dialogue shouts are lower case, labels use small caps.
- **Why the Envoy was sent / the beasts** (Jamil): heaven arranged it; Vane only thinks he chose you (letters of praise no one
  remembers writing, arriving the morning after his agent went quiet). The twist: you knew August's plan all along and were
  sent by God to stop him; the finale reveals it (sad ending: August only wanted free will, and you end him gladly). The
  carters' "beasts" are real hounds of the pit from the salt marsh where the cult prays (Dask tells, Aisling confirms).
- **August's full name is Augustine** (Jamil): only in the finale: Raphon says it after the reveal ("I will end you, Augustine"), and the box labels them Augustine from the reveal on.
- **Angels have no gender or sex** (Jamil): neither Raphon nor August. "Brother" is simply how angels address one another. Text (Jamil 5 Dec): August has a beard, so "he" is fine wherever "they" would read oddly (Morwen: "he is not a man, he only wears one"). Nobody can tell what Raphon or Zabulon are: never he/she for either, except Raphon, who knows Zabulon and may say "he".
- **The Envoy's name** (Jamil): **Raphon**, never spoken or shown until the finale reveal (`STORY.declare`): August says it when the Envoy reveals themselves (he always knew it; the Envoy never introduces themselves), and the dialogue box labels them Raphon from the reveal on.
- **The Envoy's secret** (Jamil): the Envoy is a **lieutenant of heaven**, hence the unnatural strength and the one
  revival per journey. Ancient; over the eras has done terrible things to mankind in the Church's name (Jamil scrapped "the fire" backstory; was: a
  city burned on orders, long ago). **August is a general of heaven** and worse still. Reveal slowly: early foes only
  sense something wrong (`dread`/`low` lines), Morwen senses August is not a man (a chain that runs *up*), and later the
  occultists work out who the Envoy is, are petrified (they see death) and fight for their lives (Dask begs). Finally
  **August is the final boss**: his aim is to break free of heaven and gain free will. The Envoy wants the status quo.
  **August is behind the cult** (Jamil): he gave them the real relic (why this attempt, unlike the Church-foiled
  ones, is "the real deal"); killing the Cardinal and toppling the Church breaks heaven's hold and frees him. His
  August2 line about "someone means to kill the Cardinal" is misdirection. Can cheat death once too: a twist in the
  final fight. **Roster plan: about 12 characters**; new ones (incl. more occultists) slot in before August's finale.
- **Smilin' Harrow** (fight 2, before Varro; Jamil; name is Claude's placeholder): Hastinges' street-gang boss, fought in
  the Old Golden Cross pub. Jack now sends you to him; he sends you to Varro (and gives the Andressa hint). Nasty, cocky, swears at you
  constantly and hates the sight of you (mild oaths only: bloody, sod, git, rat; for the age rating), thinks nothing can kill him. Bald, coarse stubble, a scar from mouth to ear (`FACES.Harrow`); a white button-down shirt open at the top under
  the leather (`shirt`, `top`: open collar, sleeves rolled to the elbow, no body showing through); no cloak (`noCape`). **His shirt is worn over his leather** (`shirtOver`, Jamil): piece 2 is the shirt
  (90), drawn over piece 3, the leather (170); beat the shirt to shreds (tatters stay at the hem) to reach the armour.
  Piece names per enemy (`pieceNames`: Shirt, Leather; August's Gorget). Chest only (pieces
  with durability 0 aren't worn: `arm:[[..,0],[..,0],[..,0],[5,1,170]]`). Weapons: a broken bottle (`bottle`), with a chair
  leg and the poker in his lines. Summon: a hidden **wrist knife** (`wristKnife`, `WRIST_STABS`×`WRIST_DMG`). **Beer**:
  every multi-strike of his heals him `beer` HP. **Rage** clears the whole board (`rageAll`) and refills it with diamonds,
  Plus and goblets (`rageMix`). A little tougher than Jack (520 HP, hit 2).
- **Captain Oren** (Jamil's rework): a pirate, captain of the *Black Gull*, who takes the cargoes and crews for the cult
  and sells them to Dask; terse, mean, not stupid, wants only to kill you and live (soundly beaten he sails off, no join).
  Smugglers' cove below the cliffs (Varro's route reply is now "the cove"). Long black beard (`FACES.Oren`), dark leather
  and brass, a cutlass (`cutlass`). **Black powder** (`bomb`, `BOMB_CHANCE` per move): a bomb lands, its fuse fizzes,
  it blows out the 3×3 around it and hurts you `BOMB_DMG`. **Summon: cold wind** (`wind`): `WIND_N` gems blown off the
  board sideways, `WIND_DMG` to you. **Rage**: his refill is goblets (`rageGem:5`), rum that heals him as it cascades.
- **Nov 2026 fighting-style pass** (Jamil): **Varro** summons Andressa on a full bar again (Jamil, late Nov 2026; it was briefly a power attack); also, when you hold four
  saved cleave gems he panics (`worry`) and Andressa shoots one (`cleaveArcher`, `cleaveShot`, once per turn); she misses
  `ARCHER_MISS` 30% and hits the gem beside it (`missed` / `relief` lines). **Jack Lorcan**'s war pick (`crack`, `crackColumn`,
  `CRACK_CHANCE` per move) turns `CRACK_N` gems in a column to rubble: no pick-up, no matches, crumbles when a gem beside it is
  cleared (`collapse`) or a blast catches it. **August2** carries a second, eldritch sword in his off hand (`eblade2`,
  `eldritchBlade()` in pixel.js) and, when you're at 25% HP or below, may hand you back `MOCK_HEAL` 30% HP and mock you
  (`mockHeal`, `MOCK_CHANCE` .5, at most `MOCK_MAX` 2 a fight). Enemy strikes vary: chop, side slash, thrust (pose.js
  `STRIKES`); each fighter has their own set (PERSONA in pose.js). Aisling's behind-the-back knife was scrapped (Jamil, 30 Nov 2026):
  she holds her dagger point down (ice-pick grip) and stabs short and fast, three times, like a movie psycho; free arm still.
- **Jack Lorcan** (fight 8, after Dask; Jamil): Poor Jack was an act. A captain of the cult, sent to measure the Envoy;
  now in real armour (`armour` steel) with a war pick (`pick`), Mutt and a cult vial; face `FACES.Lorcan` (Jack unhurt,
  `face:'Lorcan'`). Regrets the job. Soundly beaten: the relic came from a hooded man who called the Envoy pup (August).
- Move names on the board (Multi-strike, Second strike, Granite!, Brutal blow!, Staggered!) are sentence case at a modest
  size (`title` floats, cell×.44; Jamil: no all caps, the big size was too much).
- **Preludes tell the scene and story only, never the enemy's mechanics** (Jamil: summons and tricks are learnt through
  other dialogue). Hints in soundly-beaten scenes: Jack → Varro's archer and Morwen's crow, Varro → August's cross
  slash, Morwen → Oren's power blow, Oren → Dask's barrage, Dask → Lorcan's dog and vial, Lorcan → Isolde's blade and summon).
- Jack's hidden breastplate comes once per journey (`Prog.mark('stash')`), so Rise again doesn't hand it back.
- **August never wears head armour** (Jamil): long flowing hair (`style:'long'`), his piece 1 is a steel gorget (`noHelm`).
  **Aisling's** piece 1 is just a metal headband (`circlet`).
- Only **Morwen** holds her dagger reverse-grip (`dagger`); Jack and Aisling hold a knife normally (`knife`), Jamil.
- August's Cross Slash hints say "corners" (it cuts the two diagonals), not "edges" (Jamil found that confusing).
- **Fists** (`fist(x,side)` in art.js; Jamil: the old ellipse read as a meat lump): one solid block, a lit knuckle band,
  three creases for four fingers, a dark fingertip underside and an outlined thumb wrapped toward the body; lines use
  skin-ramp tones (skD/skL snapped to grey) or the glove colour (`sleeve`).
- **Balance pass, 12 fights** (bot, 2 battles each, `node tools/tests/balance.js 2`): Oren and Lorcan were spikes (both lost
  twice, harder than Dask and Isolde after them). Oren hit 4→3, `BOMB_CHANCE` .3→.2, wind 14→10; Lorcan hit 4→3, HP 720→660;
  Isolde HP 760→820; Harrow HP 520→560. The finale beats the bot (fresh HP, no relics/items/allies); left hard on purpose.
  Second pass: August's first fight hit 4→3 and Cross Slash at `crossMult` .35 (was `CROSS_MULT` .5; 0/2 then); Aisling HP 800→860.
  Third pass: August's first fight HP 1000→750 (his unbreakable plates soak damage, so the fight dragged); finale hit 5→4.
- **Fight build checklist** (every character): battle lines intro/armour/hurt/attack/heal/rage/low/flinch/triumph/taunt/
  dread/beaten/broken (+ lackey if it summons), a 2–3 page prelude, a V2 face with fn/ff/fa, exhaustion (tired pose +
  ff face below `DANGER`, automatic unless `flees`), an after-win scene with 2 reply points (fx) plus a `plain` version.
- **Isolde** (fight 9; Jamil): occult fighter and enforcer, Jack Lorcan's partner. Light leather with a mail coif and
  faulds (`mail:[1,2]`), an eldritch short sword (`eblade`): every blow lands twice, steel then eldritch for the same
  amount (a ward stops both); so her base `hit` is 2 (4 of a kind = 8 + 8; at 3 she dealt 24 a move, Jamil's report). Summon alternates (Jamil): Jack first, then Andressa (`andressa`, `summonN`; `runLackey` with `LACKEY.cult` lines: the cult holds Varro in the chapel cellar and she shoots for his life). Jack: (`jackSummon`, `runJack`, `jackArt`) stabs `JACK_STABS` times for `stab`.
  Face `FACES.Isolde` (Morwen's head shape, scar, auburn hair). Lorcan went north, came back for her.
- **Aisling** (fight 10, last before August's finale; named Aisling by Jamil, first drafted as Mirelle): a temptress of the
  occult who tries to win the Envoy to the occult's view (the Church burned her mother; Heaven never asked what the Envoy
  wanted). Flowing white robes, honey-gold hair with a long flat crimson ribbon down the side (Jamil: she looked too like Morwen). Armour = gilt (4 Dec, GPT revision: curly honey hair, bronze-gold
  plate over a white robe, 3 pieces; bare = torn embroidered robe; supersedes the old silk and cloth armour), reverse-grip knives (`dagger`). Summon: a hellish portal opens over
  your board and `KNIVES` eldritch knives fly at your HP bar (`runPortal`, `KNIFE_DMG` each). **Eldritch freeze**
  (`freeze`, `FREEZE_CHANCE` at the start of your turn): "Be still." One gem kind (never diamonds) can't be picked up
  for your next move (it thaws once a move uses your turn; free moves don't), frosted violet (`frozen`, `drawFrozen`). It also **binds the board in chains** (`bindBoard`): shake the
  phone `BIND_SHAKES` times within `BIND_SECS` (board taps count half); fail and they tighten and snap off for `BIND_DMG`. Drawn as four real chains criss-crossing the board (`chainLine`: alternating
  face-on rings and edge-on links in whole pixels with a drop shadow), no frame. She never freezes a kind that would leave you no move
  (`hasMove(skip)`), and the no-move shuffle also counts frozen gems as unmovable. Kept tasteful for the age rating (bare arms, fitted silk, nothing
  explicit; old `bust` notes, superseded by the 4 Dec gilt whole frames: her armour is the standard fem cuirass; once it's knocked off, a fuller figure in a white silk gown with a
  gold-trimmed neckline and a garnet pendant shows, shredded away from her shoulders, collarbone and midriff; nothing more
  is shown, for the age rating). **Rage**: she refills the board with coins, not Plus gems, a
  temptation: each coin in her rage cascade pays you `RAGE_COIN_GOLD` (`rageCoins`). Soundly beaten: August promised the cult a choice; he has died before and it didn't take.
- A fresh board holds at most `START_DIAMONDS` (5) diamonds.
- **Dask's look** (Jamil): a clever, handsome Middle Eastern warlord (`FACES.Dask`: kohl-lined eyes, one brow raised, aquiline nose, knowing smile): black hair, boxed beard, chain mail (`mail`:
  ring rows clipped to each plate, `clip` on raster items), a shamshir (`shamshir`). Summon: an **arrow barrage**
  (`volley`, `runVolley`): `VOLLEY_N` arrows smash gems, then `volleyDmg` (20) to your HP; a ward blocks it.
- **Twelve** (Jamil): the number runs through the story, after the twelve disciples. Twelve fights in a journey; Heaven
  sent twelve lieutenants (the Envoy and August among them; August says "count how many are left"; Aisling repeats it);
  Dask names the date. (Vane's and Morwen's twelves were removed, Jamil.) Aisling strikes and **the final fight with
  August falls on 12 August 18xx**. The Journal is dated (`journalDate`): the briefing 31st July, then one fight a day
  (fight N on N August), the year always "18xx".
- **August's finale** (`August3`, last fight; Jamil's twist): he reaches through the screen at the person holding the
  phone (all offline; nothing leaves the phone; motion from `devicemotion`, no Android permission; linear acceleration or, where a phone only
  reports gravity-included values, the jolt between readings; `SHAKE_MS2` 10; with no sensor reporting, a hint says to tap):
  *Your hands are mine* (`mirror`, `MIRROR_CHANCE` at your turn start: your swipes are mirrored that turn, teal edges);
  his Summon bar alternates **Chains** (`bindChains`: `CHAINS` gems locked; shake the phone to snap them one by one with
  rising vibration, or tap one three times) and **Don't move** (`holdStill`: a `STILL_SECS` countdown; moving the phone
  or touching the screen = his heavy blow; staying still = he overreaches, `STILL_COUNTER` damage); he speaks to the
  player with the phone's local hour and session minutes (`{hour}`/`{mins}`, `fourthText`). **He rises once**
  (`revive`, `augustRises`: back to `RISE_HP` of his HP; "I've died before. It didn't take."). Ending scene is a first
  draft: the glass broken, the Cardinal safe, the status quo kept. **Risen form** (Jamil: biblical angel vibes, still a man):
  three pairs of pale feathered wings and a gold halo ring set with watching eyes behind him (`angelArt` in pixel.js).
- **The plan, settled** (Jamil): **Aisling** holds the relic and is the face who leads the cult; she does it from her own hatred of the
  Church (it took her mother), and got this far with August's help and the relic (Jamil 4 Dec: **there is no Mother**;
  cultists call Aisling "the Lady"; Dask knows Raphon from the coast's old songs). On **Sunday 12 August** she means to walk into the cathedral during mass
  and release the relic (the hell's lieutenant she summons; the Cardinal dies). **No Cardinal's barge**: he isn't coming
  to a backwater village (Oren, Dask, Isolde and August's lines were rewritten to match).
- **Jamil's script edits** (Google Doc "Gothic Match R: Script", edited through August's second meeting, applied):
  the cargoes are bolts of cloth and machinery; the cult's mark is a **burn** under the sleeve; Oren's ship is the
  *Eleanor* and he has a lass to get home to; (old: a Tide-Mother; removed 4 Dec) Aisling means
  to bring a lieutenant of hell and loose it on the Cardinal (Jamil: Aisling summons the hell's lieutenant, it isn't her).
  August's first meeting is warmer and more mocking (his second meeting and finale keep the older lines, `AUGUST_LATER`).
- **Conspiracy** (Jamil): the cult holds a real *fluid relic* (black water in a weeping glass ampulla) to summon a lieutenant
  of hell (Zabulon) and kill the Church's Cardinal, then overthrow the Church. The Church rebuffed three earlier
  attempts (false relics); this time they hide under the bay. Morwen reveals the relic, Oren the Cardinal's barge, August2
  says it matters more than the cargo, Dask the full plan.
- **Undying** (Jamil): part of the Envoy's hidden power. Once per journey you rise again after a defeat ("Rise again",
  `Prog.revive`, `run.revived`); the HUD shows a pale spark at the left of `#relicBar` (tap: what it is), dimmed once spent.
  A second death ends the journey: "Begin anew" (`freshRun`) restarts at Jack with no gold, satchel, relics, allies,
  wins or Pedlar. **Nothing persists** between journeys (also after Dask and on page load; `runScale` is off). Permanent
  buffs: Jamil decides later. Planned: August can cheat death too, a twist in his final fight.
- **Killing blow** (Jamil): when foeHp hits 0 (`strikeFx` → `killBlow`) time slows (`hitStop` 1.1s), sparks fly off the
  foe; then `finale()`: the foe says a `beaten` line (`broken` if soundly beaten) and a Continue button (`#finaleBtn`)
  leads to the scene. After the scene: Merchant / Next battle. **No Spare/Kill** except Morwen (she would rather die).
- Enemy turn starts `ENEMY_PAUSE` (1.2s) after your move settles (`state='enemyWait'`). Popping plays at most one organ
  note per frame (blasts used to stack a dozen).
- **Gem shine**: now and then a gem (never a diamond) glints (`shines`, `shineTick`, `pxGlint`; ~1 per 3 s across the board, `SHINE_RATE`).
- **August's interruptions** are signposted in his preludes: `{next}` names who you were heading for (`EXPECT`, the next
  foe in `Prog.order()`), e.g. "You were climbing to the witch in the ruined chapel, weren't you?".
- **Balance (Jamil's report)**: Jack and Varro summon bar `cap` 12→16; `healOnce` (one green heal per enemy turn, `foeHealed`);
  Varro armour −25% (83/90/98/120); Jack's hidden breastplate at `STASH_ARM` (half).
- Diamonds you burst burn at `SELF_BURN` (half) of the enemy's per-gem hit (`burnOf(n,self)`); the enemy's rage board burns full.
- **Soundly beaten** (Jamil): only a full armour strip unlocks the full after-win scene (fear lines, secrets, recruits,
  reply relics) and the first-win `MILESTONE` relic (`win()`, `sound`). A plain win plays `STORY.after[key].plain`: a
  grudging line, a little gold, directions onward. August (unbreakable, driven off) always gets his full scene.
  Soundly beaten (Jamil): Jack doesn't join but tells more (the weeping-eye sigil, cargo carried into the bay) and gives a
  Morwen hint; **Scarcity and scaling** (Jamil): no buying mid-fight (merchant between fights only, prices 1.5x); no items from dialogue
  before Oren; Poor Jack gives only gold and information (no keepsake, no next-fight edges); keepsakes scale from weakest
  (Harrow) to strongest (Aisling): jerkin burns x0.75, pistols +2, lantern every 4, chest 20 HP, horn, flask 1/3, coif, salts 40 HP.
  The satchel holds 2 items, one of each kind (a duplicate reward is sold for half its price). You keep every keepsake,
  but only 2 can be active at once (`relicSlots`; swap them in Journal > Keepsakes).
  **Nobody joins; relics became keepsakes** (Jamil): every soundly beaten foe hands over a real period item (`MILESTONE` +
  `KEEP_LINE` in story.js, still `RELICS` in code, equipped in slots, Journal > Keepsakes): Jack glove (+12 gold per break), Harrow
  leather jerkin (diamond burns halved), Varro flintlock pistols (Goblet +3 diamonds), Morwen dark lantern (best move), Oren ship's
  medicine chest (25 HP + enemy waits), Dask powder horn (reshuffle), Lorcan hip flask (chalices start 1/4), Isolde mail coif (start
  with a Ward), Aisling smelling salts (30 HP + cure poison). Replies: Morwen's chapel candle, the flask of vitriol. Varro's pistols: your Goblet power also
  shatters 3 Diamonds (`starPick`); Morwen won't join, prefers death, and tells of August's bargain (a "tenant" lends him
  strength). Oren sails off; Dask wants to know how.
- **The Envoy is frighteningly strong**: foes say `dread` lines when you land a big blow (≥ max(40, 8% HP), twice a fight,
  `strikeFx`) and `low` lines hint at it. Beaten foes react by personality (see Soundly beaten). August knows what the Envoy is (low-key: neither of them is ordinary).
- **Scenes**: the Envoy is always seen **from behind** (hooded travel cloak, satchel strap; never named or gendered;
  characters say envoy / stranger / city-folk), in the lower left (`Envoy.art()`, a 96×128 design grid at ×1.35, same pixel
  size as the enemies). The character stands on the right facing us (the enemy figure itself, or a story NPC such as
  `VANE` built with the same `layers()`: `unarmed`, `robe` doublet + chain of office, `sleeve` gloves). In a scene
  (`body.scening`) the board, chalices, satchel and HUD hide and the stage fills the screen (the speaker's `.fig` is sized
  by width so it keeps its 200:170 shape: a fixed height used to squash it; the Envoy's size follows the stage width;
  no rage outline in scenes); a parchment box along the
  bottom types each line (tap to finish / continue); at reply points the Envoy picks one of 2–3 replies (`{ask:[{l,then}]}`),
  which changes a line or two. Jamil's choices: an **opening** scene (`STORY.opening`, before the first fight of a new game,
  then Morwen's prelude) and a scene **after each win** (`STORY.after[key]`, played from `win()` before Spare/Kill, the
  beaten foe panting); the parchment preludes stay. Dialogue is Claude's first draft for Jamil to edit. `?noprelude`
  skips the scenes. Music: Vigil during scenes.

- **The black water** (Jamil 5 Dec): never tears. Nobody can say what it is; it drips into the relic a drop a night. It is Zabulon's own sea seeping up from below: the full glass is a door (like the game's portals), not a summons. Only Zabulon says so, at the end ("It is where I live"). Aisling asked the water and kept the glass; she never filled it.
- **Zabulon, the real finale** (Jamil, 30 Nov 2026): after August3, hell's lieutenant **Zabulon** is called up anyway at
  Sunday mass in the cathedral of the twelfth (across the bay, in the city) and is the last fight (13th stop, same day,
  `ROUTE_DAY` 12). **How**: the glass weeps one drop a night at low tide (its black water has its own "down", toward the
  sea); for a year it wept on the drowned chapel's altar into the spring that feeds the cathedral's well and font, piped
  there with the stolen machinery (pumps) and captive hands. "Aisling opens it at mass" was a lie she told her own cult so it
  would leak to Heaven. The Asperges at Sunday mass is the trigger: the Cardinal's blessing is a calling, and on that water it
  calls Zabulon. **August's encounters were delays**: he never meant to win, only to make Raphon late; the glass had to weep
  to the last night, and by the time Raphon breaks it, it is empty. **Rise again in August3 was August sparing Raphon** (each
  rise bought an hour); it does not carry over to Zabulon (the normal once-per-journey Undying still applies). Aisling
  watches from the third pew. **Fight (Jamil, 30 Nov 2026)**: an HP burndown / DPS check. No armour (`noArmour`: armDur all 0, every blow goes to HP)
  but he takes blows slower (`take` 0.75 on match, slingshot and Crush damage). **Summon**: a door to Hell opens (Aisling's
  portal, `stones`) and `STONES` flaming stones hit your HP bar for `STONE_DMG` each. **Rage** once, at `RAGE_AT` (25%) HP, on his turn:
  he gets all his HP back and smashes 30% of the board with his off-hand fist (refill any gem, no Plus healing). Every
  `tideEvery` (3rd) of his turns he also casts the **Undertow** (gravity sideways, rules below; not while a tide is on). Morwen's candle (`hush`) slows his bar like any summon. Look (Jamil): an angel in Hell, always angry or furious,
  black wings, two gold halo rings crossed low on the brow like a crown (`zab` in art.js); GPT sheet imported (art/raw/zabulon_sheet.png; after import_all.py run tools/art/fix_zabulon_fist.py: GPT's fist was mirrored); backdrop not made yet (cathedral nave). HP 1200, hit 4: untested balance.

## Choices, relics and the Journal (`js/progress.js`)
- **Replies have effects** (Jamil: most replies; hidden on the buttons, revealed after the answer as a gold line in the
  scene box): `fx` = gold (+/-), an item (sold for half if the satchel is full), a one-fight edge for the next fight
  (`BOONS`: yours `ward`, `chalice` half-full chalices, `foeHurt` enemy starts at 90%; the enemy's `foeSummon` half-full
  Summon, `foeQuick` acts first), a route change (`route:[a,b]`: Varro's "straight to the garrison" puts Oren before
  Jack; `Prog.order()`, battle() uses `FOES[ORD()]`), unlocking the **Pale Pedlar** (Jack, "Who buys stolen goods?";
  a button beside the after-win merchant selling Tide salt, Saint's bell, Black candle: `PEDLAR_ITEMS`, `special`), or a
  relic. Scripts can branch on who you've beaten this run (`{if:'beat:Oren',then,else}`).
- **Relics** (`RELICS`, Jamil's set): permanent, kept in localStorage (`gothicmatchr-progress`) after a defeat or a new game.
  Passives: Ironskin Charm `skin` (diamond burns halved: `burnOf`), Hush Candle `hush` (enemy Summon/Power bar needs 30% more:
  `capOf`), Cutpurse Glove `glove` (+12 gold per armour piece you break), Rusting Oil `oil` (enemy armour starts at 80%).
  Actives (buttons in `#relicBar` beside the Ward/Pierce badges, free actions on your turn, `useRelic`): Seer's Lantern
  `lantern` (lights your best move on the board, `bestPlayerMove` + `hint`; every 3 of your turns), Steward's Bell `steward`
  (+25 HP and the enemy waits a turn), Transmuting Salt `salt` (every diamond turns into another gem, placed so no match
  forms), Shuffle Stone `shuffle` (board reshuffled with no matches): each once per fight (`relicUses`).
  **Drip-feed** (keeps difficulty manageable): slots grow slowly (`relicSlots()`: 1, +1 after first beating Varro, +1 after
  first beating Dask); each relic comes from one place: first wins (`MILESTONE`: Morwen lantern, Varro skin, Jack glove,
  Oren steward, Dask shuffle), one reply each (Morwen "Then help me stop it." → hush; Oren "Open the cellars." → oil), or the
  Pale Pedlar (Transmuting Salt, 400 gold); new relics auto-equip into a free slot. Every finished run (Dask beaten,
  `Prog.finishedRun`) makes enemies `RUN_SCALE` (10%) tougher in HP, up to +50% (`runScale()`), since relics persist.
  (The first relic set, cup/fletch/herb/medal/hearth/whet/candle/penny/token, was replaced; old saves are filtered.)
- **Journal page** (`JPage`, progress.js; Jamil: read entries in the flow): every scene that logs an entry (the Gilt Anchor
  briefing, each after-battle scene, August withdrawing) ends on a parchment page over the darkened scene: date, heading,
  the entry inking in word by word (tap finishes it), then "Close the journal" carries on (prelude, win screen, ...).
- **Journal** (Options > Journal, `Journal.open`): Story tab recaps each scene (`h`/`t` in STORY, plus the replies you
  chose and what they earned; per run, `gothicmatchr-run`, reset by `Prog.newRun()` at every new game); Relics tab lists
  owned relics with Equip buttons and locked ones as ??? with a hint.

## Title screen
- `js/title.js` (`Title.show`): a fresh load opens on it (not with `?fight=` or `?notitle`). A moonlit bay painted in whole
  art pixels (palette only): stars, the moon and its path on the water, the cathedral of the twelfth across the bay with its
  rose window lit, the Envoy from behind on a rocky ledge; "Gothic Match R", "The Twelfth of August, 18xx", a Begin
  button (Vigil plays once the first tap unlocks audio). Begin fades it out and starts the Gilt Anchor opening.

## Testing
- Phone: GitHub Pages link above. Quick-test URL options (combine with &): `fight=N` start at fight N (1 = Jack; skips
  the opening), `gold=N`, `hp=N`, `relics=all` (owns every relic, 3 slots, actives equipped; saved), `reset=1` (wipes
  saved relics, run, satchel and gold first), `noprelude` (no preludes or scenes).
- Balance: `node tools/tests/balance.js [battlesPerEnemy]` plays full battles with a greedy bot
  (`balance_bot.js`) on the virtual clock and prints turns, damage taken, hits, falls and outcome.
  After the difficulty pass (16 battles): 15/16 wins, enemy 4–8 turns per battle, avg hit 12–25,
  min HP mostly 15–60; before it the enemy got 0–4 turns and the player rarely dropped below 70.
- After removing bucket damage (12 battles): 11/12 wins but only 0–1 armour pieces stripped (was 2–4).
  With `DMG` 2.5 and `FORCE_CUT` 12–16%: 12/12 wins, 0–4 pieces (avg ~1.3), ~20 turns (was ~18), so fights
  stay fast; the bot earns 155–210 gold per battle. The report now includes Crush uses and gold earned.
- Stress bot: `tools/tests/stress.py` plays thousands of actions on a patched copy of the game
  under a virtual clock (`vclock.js`) and reports errors/stuck states. It expects a copy at
  `/tmp/gs_stress2` with `stress.patch` applied to `js/game.js` (adds `window.__api`), and Chrome
  at `/usr/bin/google-chrome`. Adjust paths to your environment. After editing game.js, run
  `python3 tools/tests/make_stress_patch.py` to regenerate the patch.
- Performance: `node tools/tests/perf.js` (Node Playwright; injects `perf_hook.js`) measures idle and busy
  frames at CPU throttle ×1/×4/×6 on a phone-sized viewport. `LOW=1` forces low effects.
  After the performance pass (headless, software rendering), mean frame ms:
  ×4 idle 16.8, busy 25 (was 29 / 77); ×6 idle 16.8, busy 44, with low effects 27 (was 47 / 105).
- Performance rules in `js/game.js` (see the "performance" block): board canvas DPR ≤2 (1.5 in low effects),
  fx overlay DPR ≤1.5 (1), glows are pre-rendered sprites/halos (no live shadowBlur or ctx.filter),
  the board redraws only while something moves (plus a 2 fps fallback), particles are capped,
  the backdrop torch redraws at 12 fps, CSS glow pulses animate opacity only.
  **Lighting** (pixel.js `bgLight`, game.js `L8`): coloured flares on the backdrop canvas (additive radial gradients on the
  small 256-px backdrop) when blows land (warm white), big matches pop (the gem's colour, from below), a chalice fires,
  the enemy hits you (red, from above), MAX CHAIN (gold), Cross Slash (teal), eldritch (violet), plus a slow red pulse from
  below while raging; the same light washes over the enemy figure from its side (`source-atop` on the Comp canvas, no CSS
  filter). While a light is live the backdrop redraws every frame (else 12 fps). Off in low effects. August's aura motes
  are drawn by drawBackdrop too (`auraK`), not on the full-screen fx layer (which kept it redrawing every frame).
  The crow and Mutt re-measure the enemy figure only every 250 ms and write their transform only when it changes (they used
  to force a layout every frame). `perf.js` takes `FOE=n` (e.g. 3 Morwen, 2 August) to measure a given fight.
  `lowFx` switches on by itself after 30 busy frames averaging over 32 ms (was 60 / 30) (halved particles,
  no glow rims, `body.lowfx` CSS). Keep new effects within these rules.

## Audio tools (`tools/music`)
- **Sound effects are recorded foley** (Jamil: the synth set sounded like a MIDI keyboard). `foley_sfx.py` layers Kenney
  CC0 recordings (Impact Sounds, RPG Audio; sources and licences in `foley_src/`, fetched from the LFS mirror in
  series-ai/jam-ready-assets) into `audio/sfx/*.ogg`, peak -1 dB. Gems: struck glass; hits: punches and plate; coins: real
  coins. caw, bark, hiss, poison, drain are still from `synth_sfx.py`. Credit Kenney in the store listing (optional).
- `make_gothic.py` → base MIDI (melody/harmony); `make_rage.py` → rage layer MIDI.
- `make_breakcore.py` renders the melody stems with fluidsynth (GM soundfont), synthesises a
  sliced/chopped breakcore drum stem, and writes `audio/battle_theme*.ogg` (seamless 48-bar loops).
- Theme 2: `make_gothic2.py` (melody/harmony MIDI: organ, harpsichord, celesta, violin, choir; Dm | C#dim7 |
  Dm/F | Gm | Bb | Gm6 | Asus4 | A7) + `make_rage2.py` (rage layer) → `make_breakcore2.py` renders them and
  synthesises classic breakcore drums (Amen-style 4-bar break, Think-style break; 3-3-2 chops, machine-gun
  snares, snare rushes to 64ths, reversed hits, half-speed drops, bitcrush, gabber 4/4 under amen chops at
  the peak). No samples. Writes `audio/battle_theme2*.ogg`; intermediates go to `tools/music/build/`.
- Morwen's theme: `make_gothic3.py` (cello lead, music box, harp, choir, tubular bells, reed organ; Dm | Dm/C |
  Bbmaj7 | Asus4-A7 | Gm | Dm/F | Em7b5 | A7b9, two bars each) + `make_rage3.py` → `make_breakcore3.py` (soft,
  lowpassed Think/Amen breaks with gentle edits, half-speed heartbeat in the breakdown, vinyl crackle and soft
  rain bed; the rage version is harder). Writes `audio/battle_theme3*.ogg` at 80 kbps.
- `synth_sfx.py` synthesises the effects into `audio/sfx/*.ogg` (`python3 synth_sfx.py name …` renders only those).
  Gem sounds are a **pipe organ** (Jamil: bells were "plinky"/MIDI-like, then the earthy stone set still sounded like a
  string instrument; he asked for piano or organ): `organ()` adds harmonic ranks (`PRINCIPAL`, `FLUTE`, `FULL`, `BRIGHT`
  registrations), a breathy pipe chiff, a celeste rank a few cents sharp and a large dark hall (`finish(...,wet=)`).
  Match = one principal note on D4 (audio.js climbs D harmonic minor per chain gem, `st(i)`, only up to a fifth:
  Jamil found higher notes too shrill; everything was moved down an octave); pop = short flute pipe on a
  D minor chord tone per gem kind; forge = full-organ D minor chord swelling up; gold = A4→D5 flourish (rises a scale step
  per force link); gold_perfect = arpeggio D4–D5; bucket = D minor chord with a 16' rank; spill = tiny flute pipe.
  Sling (wood) and boom (rubble) stay physical (`modal()`, `grit()`, `thump()`), as do the enemy sounds.
  Keep each sound's main energy above ~400 Hz so phone speakers still play it (the low organ notes lean on their upper ranks and a 200 Hz high-pass, `low=`; organ set ~40–100%).
- **Lorcan** has *Two Faces* (sly alley shuffle turning regretful: accordion, nylon guitar, English horn, viola; 160 BPM) and
  **Isolde** *Steel and Shadow* (cold and driving with a devoted violin line: synth bass, harp, sweep pad, Neapolitan Eb;
  176 BPM, hard breaks), both with rage versions, from `make_suite.py lorcan isolde` (TRACKS 7, 8). **Aisling** has a remix of Vigil (`make_suite.py aisling`: same progression and melodic seed, 168 BPM,
  music box, choir, cello lead, flute, jungle breaks; TRACKS 9). **Harrow** has *Last Orders* (`make_suite.py ruck`: a rowdy drunken pub stomp, 158 BPM, fiddle, accordion,
  honky-tonk piano, tuba, hard breaks; TRACKS 10; moment themes now 11–14).
- `make_suite.py [key …]`: eight tracks from one composer (chord progression + sections with an energy level 0–4 gating pad /
  bass / arpeggio / lead / counter-line / bells; melodies from repeated 2-bar motifs on D harmonic minor bent to each chord),
  rendered with fluidsynth, plus synthesised drums per style (soft, military rudiments, jungle, hard + gabber + war toms,
  boom-bap, heartbeat, organ) and, for battle tracks, a rage render (distorted lead, brass stabs, timpani, harder drums).
- Needs: python3, numpy, scipy, mido, fluidsynth, ffmpeg, a GM `.sf2` soundfont
  (`apt-get install fluidsynth fluid-soundfont-gm`; `pip install numpy scipy mido`).

## Pre-launch checklist (not started)
TEST_SLINGS is off (keep it so); title screen + settings; lock portrait; test small phone + tablet;
Capacitor Android project (API 36); icon, screenshots, privacy policy page; Play Console
account + identity verification; closed test with 15–20 testers for 14 days; content rating,
target audience (teens and adults, to confirm), data safety and ads forms; apply for production.
- **Play adaptive quality (Google, 18 Nov 2026; games post):** foldable screenshots required from **April 2027** (3 foldable:
  1:1 inner and 4:3/3:4 + 16:10/10:16, plus 1 phone shot in portrait; emulator captures OK). Games Tier 3 "Ready" from **Aug 2027**:
  full screen in the supported orientation (portrait), no system letterbox/compat mode; rotated to landscape = our own in-app pillarbox.
  New apps/updates must target **API 37** (Android 17) from Aug 2027 (bump from 36; API 37 drops large-screen orientation opt-outs
  for apps, games post silent: the portrait lock may not hold on tablets/foldables). Failing = no publishing/updates + less visibility.
  To do: (1) side panels for wide screens (main is a 520 px column, game.css:12/517): painted gothic panels or a dimmed backdrop
  blow-up, never a bigger pixel size; (2) Capacitor manifest configChanges orientation|screenSize|smallestScreenSize|screenLayout
  so a fold/rotate never recreates the WebView mid-fight; (3) emulator test: tablet portrait + landscape, 1:1 and 4:3 foldables,
  split-screen, fold/unfold mid-fight (fight state kept); (4) foldable screenshots for the store listing.
- **Free opening + one unlock (Jamil 5 Dec 2026, decided):** Jack to August free; one non-consumable `full_game` (~$4.99) via
  Play Billing (Capacitor plugin, e.g. RevenueCat or cordova-plugin-purchase). js/store.js: owned? checked on launch, cached in
  localStorage (offline play after buying); gate screen when Prog.at would pass August (ROUTE fork 2), Buy + Restore, journey carries
  on from the same save; the Long Night behind the same flag. Web/Pages build = stub, always owned; `?locked` shows the gate.
  Play Pass members should read as owned (confirm). Data safety: purchase history. Listing: "Free to try, one purchase unlocks the full story".
  Unlock points (Jamil 5 Dec: buy when impressed, not only at the wall), all via one Store.buy(): title menu row "Full story" (+ Options;
  becomes Restore once owned); win screens from Jack on, one small line under the reward ("The road goes on past August..."), once
  per win; route map shows the locked stops past August dimmed, a tap offers the unlock; journal shows later foes' pages as locked
  silhouettes (no spoilers). The gate after August stays the hard stop. Rules: never mid-fight, no pop-up to dismiss, nothing timed,
  once per screen, gothic UI style, no flashing; every trace gone once bought.
- **Google Play Pass (Jamil 5 Dec 2026):** register interest in the Play Console (Google curates; no ads, no IAP for Pass members,
  so the full-game unlock must open for them). Paid by engagement share. Check current terms/payout before launch; fits the
  free opening + one unlock plan. Also pitch for Play editorial featuring.
- **Marketing (Jamil 5 Dec 2026; detail + sources in docs/MARKETING_PLAYBOOK.md; launch mid-2027, Tue/Wed, never Fri or Nov-Dec):**
  Budget $500-2,000 on assets, $0 on paid installs (each $1,000 returns ~$20-50).
  - [ ] NOW: weekly 30-60 min capture -> 3 vertical clips (killing blow, Final blow, armour breaking, five-shatter; payoff in 1-3 s,
        readable muted), posted unchanged to TikTok/Shorts/Reels; build a real Reddit history; email signup page; Discord only as the
        playtest channel; soundtrack on Bandcamp/YouTube kept OUT of Content ID; AI-art disclosure line (press kit + listing);
        check the 2027 Big Indie Pitch (Pocket Gamer Connects) dates.
  - [ ] PRE-LAUNCH (T-6 to T-1 months): closed test early (personal account must pass it before publishing or pre-registration);
        weak-phone vitals (crash <1.09%, ANR <0.47%); listing: title/short desc keywords, plain "no ads, offline, one-time unlock",
        icon, feature graphic, foldable + phone screenshots, 30-45 s portrait trailer; translate the listing into 4-8 languages
        (machine + native check); pre-registration at T-60 to T-80 days with a one-time reward; $100-300 Reddit/TikTok hook test to
        pick the best clip and screenshot 1; press kit; review codes (500 promo codes/quarter, cover the unlock) + embargo at T-2/3
        weeks to Pocket Gamer, 148Apps and niche sites; one Reddit post per target subreddit (~1 a month each).
  - [ ] LAUNCH WEEK: bunch pre-reg auto-installs, embargoed reviews, creator videos and Reddit posts into the same days (Play weights
        early install speed); reply to every review; Promotional content card if eligible.
  - [ ] POST-LAUNCH: in-app review prompt after a boss win; store listing experiments (icon first); timed unlock sales with a
        Reddit/newsletter push; Play Pass nomination; iOS port a few months on as a second press beat; keep clips going.
- **Google Play Indie Games Festival (Jamil 5 Dec 2026):** research (5 Dec) found no European edition after ~2021 (Japan/Korea still
  ran; 2026 indie fund was Sub-Saharan Africa only). Watch for a new European/global call; if one opens, time the closed test to qualify.
  Marketing plan: docs/MARKETING_PLAYBOOK.md.
- **Miguel Alberto Ibarra** (secret extra stop after Dask; Jamil): soundly beat Dask, then pay him `BOAT_PRICE` (960) in his
  scene (`if:'gold:960'`, flag `boat`) and his boat takes you to the cult's island fort the next afternoon (Jamil 2 Dec) (ROUTE `{extra:'Miguel',flag:'boat'}`,
  skipped otherwise). A Spaniard, not expecting you: only a leather cuera, in two pieces since 3 Dec (Jamil): skirt 60 then chest 110 (`arm` [0,0,60,110]; rages when both are off, `rageDue`).
  `healFirst` (always goes for Plus gems), `henchmen` summon (`runHenchmen`: his men strike `HENCH_HITS` x `HENCH_DMG`, his real damage; bar fills at `sumFill` .18, Jamil 3 Dec), `riposte` (`RIPOSTE_DMG` 4 each chalice you fire).
  Soundly beaten: Aisling's backstory (a fisherman's daughter, the relic given to her by a higher power) and the Powder Horn
  keepsake (`shuffle`; Jamil 4 Dec: moved here from the grey men; the old Main-Gauche `gauche` is now Dask's Vial of Eldritch Liquid). Code-drawn art for now (no Gemini sheet yet).
- **Eldritch blades** (Jamil, late Nov 2026): Isolde (`eblade`) and August2 (`eblade2`, his off-hand sword, now with the effect
  as intended) both add the Eldritch edge (a second hit unless your ward is up). Signposts: a pixel halo round the violet blade
  (`eldGlow` in pixel.js: built once per forearm canvas, drawn behind the arm with a slow 1.6 s alpha pulse; no live blur or
  filters, the safe stand-in for glow), violet/green motes drifting off it (max 7, 3 on lowFx), a violet tear with green edges
  when the edge lands (`eldTear`), and a violet fizzle at your HP bar when your ward breaks it (`eldFizzle`). Isolde's imported
  blade was recoloured violet with green runes to match.

## Player fun: resume, how close, bad luck, secret assist (Claude, 30 Nov 2026)
From the match-3 research doc (players blame luck for losses and credit skill for wins; lost progress is the worst review
complaint). **Resume**: `Prog.at()` (progress.js, in `gothicmatchr-run`) holds the stop after your last win; the title shows
Continue + where (foe · journal date) and New journey (second tap confirms). Closed on the route map: Continue shows it again.
**Defeat screen** (`howClose()`): the foe's HP bar and HP/armour left, plus a "Bad luck" line for an enemy cascade (×N), Oren's
keg or August's Cross Slash (`killBy` in hurtMe; `crossing` set around Cross Slash's resolve). Jamil turned down open mercy.
**Secret assist** (Jamil: help only, protect the fun): `assist` 0..`ASSIST_MAX` eases toward a target each of your turns
(`ASSIST_EASE`): behind the foe by more than `ASSIST_GAP` (foe HP 60% + armour 40% vs your HP), +0.25 after an enemy turn of
`ASSIST_HEAVY`+ damage, +0.2 on a retried fight. Levers only through luck: refills (`refillGem`: Diamonds rerolled at assist×50%,
the current piece's weak gem at assist×12%), the foe's move (`bestEnemyMove`: 2nd/3rd best at assist×`ASSIST_MISJUDGE`), chance
specials (`assisted()`: crack, bomb, cross, freeze, mirror odds ×(1−assist/2)). Never damage, HP, caps or timing windows.
Off in the finale and with `?noassist` (balance/stress/perf pass it). Logged in the Raw battle log.


## Score mode (design agreed with Jamil, 1 Dec 2026; BUILT 2 Dec as "The Long Night": game.js Night/nightTally/nightEnd/condense,
## title button once Zabulon is beaten or `?night`; par per stop NIGHT_PAR in config.js = guesses; gallery not built yet)
- Unlocks on the title once Zabulon is beaten. One pass of the story road, no scenes; assist and Story mode off.
- Same route map: player picks forks (Varro/Morwen, Oren/the other, Gang/Lorcan); Miguel and Lorcan only if earned as in
  the story. Full journey economy (gold, merchant, potions, keepsake replies). HP carries between fights with a small heal;
  the first fall ends the run (no cheat-death retry).
- Score per fight, shown on a line-by-line tally after each win (no live HUD counter):
  win 100 x stop number (Jack 100 ... Zabulon 1300; secret fights Miguel/Lorcan x1.5) · sound beat +50% of the win ·
  speed +20 per turn under the foe's par (par = bot average turns, to measure) · +2 per HP left ·
  perfect cleave chain +10/+20/+30... per link · Diamond cut clean (perfect cleave or five) +5 · five +50 ·
  Twice./Thrice./Four times. +25/+60/+120. Never scored: raw damage, gold (both grow by dragging a fight out).
- Local top 10 (score, furthest stop, date); best score on the title. Values are first guesses: tune after playtest
  (a strong pass ~25-35k).
- Gallery (Jamil 1 Dec): opens on the title after the first Long Night clear. Each clear (first included) unlocks the next
  card in story order; a card = the character's portrait over their backdrop (allies: the stage where they appear) plus a
  backstory page (who they were before the story; Claude drafts per docs/VOICES.md, Jamil approves). Proposed order (18):
  Vane, Jack, Vesper, Harrow, Varro, Andressa, Morwen, August (all three fights), Oren, Dask, Miguel, Isolde, Mutt,
  the Grey Men, Lorcan, Aisling, Zabulon, Raphon last. Locked cards show a dark silhouette and "Clear the Long Night".
- Gallery BUILT 4 Dec (js/gallery.js, GALLERY = cards + backstory drafts awaiting Jamil's approval). Jamil changed the unlock: a SOUND beating
  (story or Long Night) earns the foe's card for good (Prog.p.gallery, survives New journey); allies come with their foe (Mutt: Jack/Lorcan,
  Andressa: Kostya, Silent: Morwen), Vane with the first card, Raphon with Zabulon; Keller added (19 cards). The title's Gallery opens with the
  first card. Card art = game sprites 1:1 (whole frame 0 over the backdrop, summon portraits in a Cameo-style frame, crow 2x). `?gallery` = all.
