# Gothic Match R: I Remember Your Name (V2 art redesign) — lean notes for Claude
Gothic match-3 battle game for Android by Jamil (tests on a Xiaomi 13T). Plain JS/HTML/CSS on 2D canvas, no build step.
Full design history and rules per mechanic: `docs/NOTES.md` (read only the section a task needs).
Match-3 research, benchmark, balance findings and open items (30 Nov 2026): `docs/RESEARCH_FINDINGS.md`.
When back: read the "Log while Claude was away" section at the end of `AGENTS.md` first (GPT handoff, Dec 2026).

## Working rules
- Jamil's token budget is limited: targeted edits, 1–2 short bullets of explanation, no "Title: description" bullets.
- No builds, broad scans, or test loops (balance/stress/perf) unless asked. Ask before guessing ambiguous gameplay rules.
- Commit every change (session trailers), but push to main (each push = a Pages build) only once a change is ready to test on the phone;
  prompts, refs and notes ride along with it (Jamil 2 Dec: "many pushes are premature"). Report https://gothicmatchr.github.io/gothic-match-r-graphic-redesign/?art=v2
- New `<script>`/`<link>` tags keep `?v=dev` (Pages workflow stamps the commit SHA).
- Play compliance: original IP only, offline, no personal data, **no blood** (bruises/cuts/dents), no rapid flashing.
- Weak phones (Mali-G57 class): no live shadowBlur, no CSS/canvas filters, capped particles, music streamed via `<audio>`.
- Art: gothic SotN-inspired pixel art, palette-only (`js/palette.js`), one pixel size, never CSS-scale/rotate pixel art.
- Audio: gothic lofi breakcore, D harmonic minor; sound effects = the one Remix set (real Kenney CC0 foley, `tools/music/foundry_sfx.py` → audio/sfx_gpt;
  old Original set and its switch deleted 1 Dec); caw/bark/hiss/poison still synth in audio/sfx.
  5 Dec: Jamil's audition picks (audio/try, audio/try2; tools/music/audition.py) are specs in foundry_sfx.py, same room chain; Fantasy SFX
  sampler sources sit gitignored in tools/music/foley_private (no-redistribution licence: re-upload to rebuild them); levels in audio.js EXTRA + TRIM. Falling gems clack in their own material on landing (Sfx.land).
- Visual signposting over text tutorials. `TEST_SLINGS` stays off.
- Pre-v1 housekeeping (5 Dec): `git config core.hooksPath tools/hooks` in every fresh clone (pre-commit: parse + swallowed-comment check;
  prose false positives go in tools/hooks/swallowed_ok.txt). `node tools/tests/smoke.js [full]` before a push that changes rules (PASS/FAIL).
  Save shape changed? bump SAVE_VER + SAVE_MIG (config.js). Crashes on a phone: errlog.js keeps them, shown at the end of the Battle log.
  Version = GAME_VERSION (config.js) + CHANGELOG.md; release steps docs/RELEASE.md; licences docs/CREDITS.md.
- Android app (6 Dec): app/ (Capacitor 9), tools/release/build.js -> app/www, GitHub workflow android.yml builds the APK/AAB (this container
  can't reach dl.google.com for the SDK). V2 art is the default now; the app forces it. Steps in docs/RELEASE.md section 3.

## File map (classic scripts, load order = index.html)
config (constants, ITEMS) · palette (ART2, RAMPS/PAL) · audio (Music/Sfx, TRACKS) · enemies (FOES, armour, lines) · art_manifest (ART_IMPORTED) ·
art (layers(), gems, rig parts) · pose (arm rig, rest/tired/limp) · scars · pixel (rasterV2, Comp, FACES, backdrops, bgLight) ·
board2 (V2 gems, frame, HUD icons, pixelDraw) · crow (Vesper) · jack (Mutt, Vial) · story (STORY, Envoy, Story.play) · title ·
progress (RELICS, BOONS, Prog, Journal) · routemap · stats (Stat battle report) · game (rules, board, fx, input, UI; ~largest file).
css/game.css (`.art2` V2 rules at the end) · audio/ · fonts/ · tools/tests (balance.js, stress.py, perf.js) · tools/music.

## Game state (globals in game.js unless noted)
- `grid` 7×7 cells `{t}` (t 0 Diamond,1 Shield,2 Plus,3 Coin,4 Square,5 Goblet; specials SP cleave, CR crush, sling).
- `state` / `phase` ('you' | 'enemy') · `fi` fight index (`FOES[ORD()]`) · `foe` current FOES entry.
- `hp` / `foeHp` · `armDur[4]` (pauldrons, helm, faulds, cuirass; break in order) · `gauge[]`/`shown[]` chalices.
- `money` gold · `satchel[2]` items (SATCHEL) (`gothicmatchr-satchel`) · `relicUses`, `lanternCd`.
- `Prog.p` permanent {owned, equipped, wins, runs, trader} (`gothicmatchr-progress`);
  `Prog.run` {order, next boons, journal} (`gothicmatchr-run`).
  Saves (5 Dec): mid-fight = gothicmatchr-fight (fightSave); a decided result = `Prog.pend` (win at the kill, driven off, or a fall with the cheat
  of death spent at once), resumed by Continue via pendResume (scene replayed unless a reward was paid: `took`); cleared when Prog.at moves on.
- Route (ROUTE in progress.js): Jack, Harrow, Kell (3 Aug, fight=16), [Varro|Morwen], August, [Oren|the other], Dask, [secret island: Miguel, if Dask is soundly beaten and paid 960 gold], August2, [Gang|secret Lorcan], Isolde (Jamil 2 Dec: the bay road before the sea-caves), Aisling, August3, Zabulon (hell's lieutenant, the real finale at Sunday mass; flaming-stone portal, full-heal rage; docs/NOTES.md Story): 13 fights, both finales on 12 August.

## Current milestone
Playtest build: 3-turn rhythm, cleave chains + per-enemy counters, branching route map (secret Lorcan, grey-men filler),
keepsakes, journal pages, title screen. Art rebrand in progress: Gemini art is the default (`?classic` = code-drawn).
Imported (Nov 2026 redesign, docs/REDESIGN.md): every enemy, plus Mutt and Andressa (tools/art/import_extras.py, img/mutt.png,
img/andressa.png). August3 uses August's painted head/face (grafted onto his base). Aisling arms done (torn silk sleeves, salmon blocks cut from her pauldrons/helm). Oren: armS 1.3 (bigger rig arms), Gemini sleeves/forearms, own cutlass kept (import_arms.py keepblade). Pipeline (docs/NOTES.md "Art rebrand"):
Jamil pastes/uploads `art/raw/<key>_sheet.png` → `python3 tools/art/import_all.py <Key> ramps.json` (ramps.json: export
RAMPS from js/palette.js with node vm). Prompts: one per character (all_prompts.txt, sent to Jamil).
Workflow with Gemini (it can't run the game): Gemini only paints sheets from reference layouts (brief: docs/GEMINI_BRIEF.md);
Claude does code, imports, render checks and pushes. Don't apply Gemini scripts that resize or re-cut existing art (deformed results, reverted).
Next task: character redesigns with Jamil: he gives creative changes, Claude rebuilds the code-drawn model (art.js), shows renders,
exports refs (`node tools/art/export_refs.js <Key>` + `python3 tools/art/make_sheet.py <key>`) and writes a Gemini prompt; Jamil relays.
Recent (Nov 2026): Miguel secret island fight (after Dask, 960 gold), keepsake rebalance (3rd slot after soundly beating Aisling),
gold scarcer (steal 3/coin, cleave gold 3-5), chalice heal 6%.
GPT art (late Nov 2026, Jamil relays prompts to GPT; Claude imports): Vane bust + counting room (opening scene, tools/art/import_vane.py,
img/bodies/Vane_scene.png, img/bg/vane.png), title key art with painted lettering (import_title.py; HTML h1 hidden), Raphon sprites
(import_raphon.py, img/envoy.png). Story: the Envoy is **Raphon**, August's full name **Augustine**, both only in the finale
(STORY.declare); angels have no gender (pronoun rules in docs/NOTES.md Story). Killing blow reworked (killBlow/drawKO in game.js:
music hush, dark stage, gold stroke, synth bell, board ripple, slack arm + stagger, feathers).
30 Nov 2026 (see AGENTS.md log + docs/RESEARCH_FINDINGS.md): resume journeys, defeat "how close", secret assist (`?noassist`),
shorter enemy turns, Story mode (Options > Mode, blows ×0.75), one slingshot at a time (extra L/T buffs it, teal pips), Cross cleave
(cleave slid onto cleave also clears its row, gold glow under it, Jamil 4 Dec: side arrows removed), special-forming lean-in, Square gem lightened (colour-blind check),
helmet covers the face for slingshot skin hits. Waiting on Jamil: Morwen balance, Original vs Remix sound default, where curse.ogg plays.
Open: backdrops (drowned chapel for Aisling/August3, Miguel's island fort, rework Jack's alley and Varro's road).
Arms (late Nov 2026): ARM_S 1.25 for every figure (config.js), arm sheets baked at that size; rests now lower the arm across the chest (2 Dec),
THREAT still holds the blade upright by the shoulder so it stays on stage (stage shows comp x 18..198, y <189). Harrow's head grown 1.3x. To playtest: Varro + Andressa, Lorcan's
rubble, August2's mocking heal, the three strike styles, the new killing blow (bell, music cut) and the finale reveal sprite.
Then: Jamil's playtest feedback and battle reports; then the pre-launch checklist (portrait lock, Capacitor API 37 + Play adaptive/foldable rules in NOTES,
store assets, privacy policy, closed test).

## Kell (Jamil 2 Dec, late): new fight 3 August, after Harrow
- August3 shows as **August** until the reveal (declare), **Augustine** after (realName; Jamil 4 Dec; journal prose still says August).
- Varro's story name = **Kostya** in every text (Jamil 4 Dec); key, files and code stay `Varro`.
- Name = **Keller** in every text (Jamil 3 Dec); the key, files and code stay `Kell`. Whole frames live (3 Dec, Jamil's GPT revision: blue tweed cap,
  blue padded waistcoat, spiked club, gloves = bracer slot 80): art/raw/kell_w0,w1,w2,w4_gpt.png, `import_whole.py ramps.json Kell` (SWAP plate, HEADFREE cap; AA since removed).
- Vane's lost agent, a captive "hand" guarding the cult's carts at the ropewalk (FOES last entry = fight=16, so other fight numbers stay).
  Felt cap + rusty breastplate (300, double), studded club (art.js `club`); summon `diaFly` (every Diamond flies at my HP bar, DIA_FLY_DMG 2;
  none on the board = a plain power blow); `smash` (SMASH_CHANCE .25 a turn: a dashed 3x3 wind-up, then gone, no damage; the refill's cascades count as his, Jamil 4 Dec);
  `shove` (SHOVE_CHANCE .3, rolled with the smash: one row slides a cell sideways, never into a match: his 'go away'). HP 400 (Jamil 4 Dec).
  LEARN_AT Kell 2 (Varro/Morwen 2.5, so their chains don't drop twice). Harrow's scene now points to the ropewalk; the two roads moved
  to Kell's scene. Keepsake `credit` (merchant + Pedlar 20% less). Script follows VOICES.md (says you).
- Body = GPT (3 Dec): art/raw/kell_body_*_src.png (GPT, facing front, 1360x1157) rescaled x0.936 onto Jack's 1360x1156 framing as *_gpt.png, then
  `import_varro_gpt.py ramps.json --key Kell` (cap above y 42, plate = solid non-shirt diff from y 80, red rust -> leather; face+neck snap to the Kell-only `tan` ramp in palette.js: nearest-RGB put GPT's orange skin between skin/gold/oxblood = specks). Rig arms still
  code-drawn; no faces sheet yet (GPT reply 3), no backdrop.
- Backdrop = GPT ropewalk (3 Dec, img/bg/kell_ropewalk.png, import_bg.py kell_ropewalk; hd2d SCENE lantern + moon windows). Music still theme 0. GPT pack: tools/art/kell_gpt_prompt.txt (zip art/kell_gpt.zip; layout refs = Jack's
  framing). Import when back: body like `import_varro_gpt.py --key Kell` (may need a manifest entry first), faces import_faces3.py,
  backdrop `import_bg.py kell_ropewalk` + BG_ART/hd2d SCENE. Own theme done 4 Dec: Rust and Rope (track 16, make_suite.py kell); Dask (The Counting House) and Zabulon (Sunday Mass, cold) remade for the new story; moment themes now 17-20.

## Session handoff (2 Dec 2026, night 3) — START HERE
- **5 Dec, gem skins (secrets for the store page):** GEMSKINS/Skins at the top of js/board2.js (unlocks in gothicmatchr-skins, kept across journeys);
  Options > Gems cycles Gothic, Classic (free, GEMSKINS free/lift/core red) and found secrets. Cathedral = soundly beat Miguel (win(): GEMSKINS[k].from), told once in the win overlay.
  Default gems = GPT's gothic set (5 Dec; Diamond = a drop of black water, cell 0 pasted from art/raw/gems_drop_gpt.png into gems_*2_gpt.png, its shine breathes (diamondCore DROP_GLINT); cleave: gilt rim + brighter blade (--lift=6:1:bone,silver --swap=6:leather>gold, Jamil 5 Dec); the Diamond drawn as painted, LIFT_DIA false). Cathedral skin: art/raw/gems_cathedral_gpt.png ->
  `python3 tools/art/import_gems.py art/raw/gems_cathedral2_gpt.png ramps.json img/gems_cathedral.png --strict --cold0 --fam=0:bone --swap=2:silver>emerald --swap=3:silver>gold --swap=4:emerald>amethyst` (kind colours kept).
- **5 Dec, finale rework (Jamil):** Zabulon fights in the drowned chapel (backdrop/light = August3's altar). He rises whole at 25% (rage), then a light falls on August (js/augreturn.js light(), after the first rage); at 0 HP he rises whole again (zabRises) and August, repentant, smites him for SMITE_PART .8 (augreturn.js smite(): August3's bare frames, halo+wings back, bone blade recoloured to gold light, finalBlow on Zabulon), says sorry, player finishes. Script doc (Google Doc 1ikmO5...) holds the new finale lines; story.js/enemies.js not yet imported from it (Jamil to say when). August/Raphon: not family, no 'pup' (memory note).
- **4-5 Dec overnight, /next/ ONLY (branch ccr-1be670a4-3a59e6, not main; Jamil reviews before merging):** https://gothicmatchr.github.io/gothic-match-r-graphic-redesign/next/
  (pages.yml publishes main at / and this branch at /next/ with its own saves; Pages deploys from main only, so after a branch push run
  `gh api -X POST repos/gothicmatchr/gothic-match-r-graphic-redesign/actions/workflows/pages.yml/dispatches -f ref=main`). New there:
  idle board life (idleTick), failed-slide squash (failedLand), last gem holds before the kill (lastGemHold, LAST_HOLD .42),
  route map lights/snuff (routemap.js lights()), journal history line (historyNote -> entry.n), weather (hd2d.js weather(): rain/drizzle/drip,
  fog by day; ?wx=), GPT route map (5 Dec: art/raw/route_map_gpt.png -> `python3 tools/art/import_map.py` -> img/ui/route_map.png 192x132; PLACE2 in routemap.js = landmark spots; beaten places' lit pixels go dark, the town's a few a day; --night pass rejected: red specks; far headland dark = no cathedral spoiler), shooting star (rare, ?rare=star; cat cut), sound (5 Dec): js/ambience.js Amb (synth surf/wind/rain/fire crackle per stage + cave drips on each painted drop; LV levels are guesses), Music.muffle (low-pass after PLAN_MUFFLE 6 s thinking, opens on any move; music now routed through Web Audio), the reveal (story node.reveal) cuts the music 3.5 s, Long Night rematch/keepsake barks (NIGHT_AGAIN/NIGHT_KEEP). Quiet beat + found papers (5 Dec, js/papers.js PAPERS/Interlude): after Next battle the music fades (Music.quiet), the beaten place stays with its ambience, a paper found there inks in (or one line for August/August2/August3); papers kept in Prog.run.papers, shown in the journal under their foe's entry; texts are drafts for Jamil. Tested: all 16 foes
  bot-played, kills, a 6-stop journey, Long Night barks: no errors. To ship: merge the branch into main.
- **4 Dec, night (NEWEST, START HERE):** all live on main. Dask's summon = cult vial (hit + 2-turn poison), Harrow's = thrown stool,
  summons2_a/_b sheets imported; Aisling's red ribbons -> gold (aisling_ribbon.py); Zabulon wing specks filled (zabulon_wing_holes.py);
  ward = steel plates on the HP bar frame (see Timing pass "Ward"); Kostya = Jamil's new GPT set, all 3 states (see "Varro (4 Dec)"),
  tears via varro_tears.py; his line now "terror of the coast road" (Szarronetska = his made-up home town, Russian-sounding).
  Play links: `fight=N` uses FOES order (1 Jack, 2 Harrow, 3 Varro, 4 August, 5 Morwen, ... 16 Kell); `from=N` starts the journey at that
  stop (from=4 gave August). Waiting on Jamil: phone test of Kostya + the ward plates (plates are thin: offered to widen).
- **4 Dec, late:** all live on main. Zabulon wings 1.35x (tools/art/zabulon_wings.py); August3 = "August" until the
  declare reveal, "Augustine" after (enemies.js realName; game.js sets it in the declare callback + fightResume, resets on a fresh battle);
  August3 mirror edge thinned to the glass band's outer 7 rows (drawMirror); still-bust code deleted; script pass done; NO thou/thee/thy
  anywhere (everyone says you; VOICES.md updated); "It didn't take" -> "Nothing changed". Script open questions closed 5 Dec (Jamil's doc import + Claude's continuity pass: Kostya/Keller/Dask/Miguel slips, Kostya's journal no longer assumes the revolver). Next candidates: cross-cleave joining animation, Keller's music theme, whites_neutral
  for other foes, pre-launch checklist.
- **4 Dec, end of earlier session:** whole frames live for Jack, Harrow, Keller, Varro, Isolde, Morwen, August (+August2 via ART_ALIAS),
  Oren, Dask, Miguel, Grey Men (4 Dec: GPT redesign kept: deep hood, mace, the second man painted in behind = the twin, so Comp skips
  its own twin canvas for whole frames; chest plate is the only piece, 550; w0/w4, no SIZE so the mace stays on stage; after any re-import run clean_strays.py Gang then tools/art/gang_backfill.py: GPT cut the back man at the panel edge; FULLSWAP: bare = w4 whole, GPT also took the leather band), Lorcan (4 Dec: Jamil's redesign: crimson scales for gold, clean white bandages under the armour, grim;
  all four pieces; `import_whole.py ramps.json Lorcan --ps` SIZE (1.2,'head',16), PURGE = leftover piece colours the diff missed taken from the next sheet; clean_strays.py Lorcan, then tools/art/lorcan_face.py: red specks off his skin, hurt-frame gap tooth). Aisling (4 Dec, Jamil's GPT revision: curly honey hair, bronze-gold plate over a white robe, torn embroidered robe bare; 3 pieces, no waist plates: 160/170/0/195; dagger image-LEFT); `import_whole.py ramps.json Aisling --nq=64` WITHOUT --ps (the snapper turned her ribbon brown, faces blotchy), SIZE (1.3,'head',20), then clean_strays.py Aisling, tools/art/aisling_blade.py (lilac blade -> steel), tools/art/aisling_ribbon.py (red hair ribbons -> gold). August3 (4 Dec, Jamil's GPT sheet: new August's braids, segmented steel plate, bone greatsword two-handed; 3 pieces, no faulds: 263/278/0/324): `import_whole.py ramps.json August3 --ps` (SIZE (1.35,'head',36): lowered to Lorcan's height, Jamil 4 Dec), clean_strays.py August3, tools/art/august3_halo.py (halo cut out of August3_wings.png into its own image, drawn above his head per frame: manifest halo = centres, wings = per-frame shifts, both printed by the script; it also redraws the halo as a solid ring; then tools/art/august3_eyes.py: GPT eyes kept (painted whites+pupils read stuck on, Jamil), only pink specks + a lone glint cleaned in frames 0,1,5; replies 2-4 imported 4 Dec). Zabulon (4 Dec, Jamil's GPT redesign: androgynous, grey skin, long wavy hair, long-handled scythe; no armour, w0 only): `import_whole.py ramps.json Zabulon --ps` SIZE (1.2,'head',22); wings = img/bodies/Zabulon_wings.png (tools/art/zabulon_wings.py 1.35 110 <old wings>: 1.35x from GPT hi-res, comp space; then zabulon_wing_holes.py fills see-through specks) drawn behind, manifest wings = per-frame shift (gold halo centre, dy x.6). Roster done; still-bust code deleted (4 Dec). Per foe: show Jamil the current look
  (frames_refs.js rest_on/off side by side) and ask about redesign + armour slots; BRIEF in make_frames_pack.py; zip via SendUserFile; import.
  Import habits learned (3-4 Dec): GPT keeps drawing to the thighs -> SIZE head mode, 3rd value = head-top row in the cell (Dask 7, Miguel 14)
  so the eye line lands ~row 47-52 (compare frame 0 side by side with Oren/Dask); `--ps` needs the Pixel Snapper binary (rebuild in the
  scratchpad in a fresh container, see PIXEL SNAPPER) and `pip install scipy`. The importer's piece diff usually takes in coat/sword/specks:
  write a small <key>_pieces.py (oren/dask/miguel_pieces.py = templates); piece shapes are only the slingshot's hit areas now (no rim, no
  target outline: both removed, Jamil 3 Dec). GPT whites come out cream / steel rose: whites_neutral.py <Key> + blade_from_state0.py (BOX per
  frame); check hurt-frame eye whites (dask_eyes.py). Weapon hand is usually image-LEFT in GPT's sheets: fine if it never swaps.
  Idle: whole-frame foes move only by PERSONA idle offsets (pose.js); ty < ~1 rounds to 0 px (Dask stood still; now hz .28, ty 2.2, lean 1.4).
  Still open: cross-cleave joining animation; Keller's own music theme; Dask's mail colour (offered greyer, done
  by whites_neutral); other foes' yellowed whites (offered whites_neutral roster-wide, Jamil to name them).
- **3 Dec, ROSTER RECIPE (whole frames, Jack first, live):** `node tools/art/frames_refs.js <Key> <fight>` (server 8765) -> art/raw/<key>_rest_on/_off.png;
  brief in tools/art/make_frames_pack.py BRIEF -> `python3 tools/art/make_frames_pack.py <Key>` -> art/<key>_frames_gpt.zip (reply 1 = 3x2 sheet:
  idle, wind-up, strike, hurt, defeated, thrust; replies 2-5 = text-only edits, one piece off each, break order) -> art/raw/<key>_w0..w4_gpt.png ->
  `git show HEAD:img/bodies/<Key>.png > art/raw/<key>_pieces_old.png` (piece anchors) -> `python3 tools/art/import_whole.py ramps.json <Key>`
  (no hand tables: size from the head top, own k-means ramp, states carry pixels outside each change, face oval kept out of piece shapes)
  -> manifest `whole`. Strike wthrust = frame 5. Jamil may redesign a foe in GPT on purpose (Jack: segmented leather, tan hood/cloak): update the BRIEF, don't revert.
  Slots (Jamil 3 Dec): not every foe wears all four (character/story); BRIEF None = no piece, no reply, the importer reuses the state before.
  Harrow = Jamil's GPT revision, live: bracers (slot 0, both arms), cap, no lower chest, braces (slot 3); pieceNames renamed.
  Piece shapes now = strong colour change (Lab dE>22, or >8 on colours that vanish with the piece) + shrunk silhouette, face oval
  (brows-chin) kept out; the old-piece anchor file is optional (skip it when the design changed). Jack was imported before this rule.
  Anti-aliasing (3 Dec): import_whole.py AA per foe (Harrow strong (14,18); mild = (25,12)), inner edges only; Jamil picked strong on Harrow.
  AA REMOVED (Jamil 3 Dec: too much on Varro, "forget that whole idea"): AA = {} in import_whole.py; Harrow/Keller re-imported without it.
  Morwen (3 Dec, live): Jamil's GPT redesign (magenta hood, horns removed at Jamil's ask: run tools/art/morwen_nohorns.py then morwen_pupil.py (idle image-left pupil), then morwen_pale.py (paler, less yellow skin, Jamil 3 Dec), then morwen_silver.py (silver blades; per-row boxes) after every import; brown hair, gold eyes, torn magenta robe when bare), dagger in her image-LEFT hand in every frame; `import_whole.py ramps.json Morwen --dk=.25`, no old-piece anchors.
  August (3 Dec): GPT reply 1 redesigned him (braids, bronze-grey plate, bracers, brown skirt, sword in image-LEFT hand, defeated = hands on hips):
  kept; `import_whole.py ramps.json August --ps` (SIZE 1.2: GPT drew him to the thighs, so he is scaled up from the head top and the legs fall off), manifest whole; shared by August2 (ART_ALIAS). Reply 2 (pauldrons off) live; then tools/art/august_blade.py (GPT fattened the idle/hurt blades in w1) and tools/art/august_pauldrons.py (piece 0 = pauldrons only; the diff took his hair/cuirass/sword). Then `tools/art/blade_silver.py August` (rose/peach blade -> steel, per-row boxes); `blade_silver.py Isolde` (violet blade swap) after any Isolde re-import.
  Oren (3 Dec, live): GPT kept his look (tricorne, cutlass in image-LEFT hand), all four pieces; `import_whole.py ramps.json Oren --ps` (SIZE 1.2 head, GPT drew to the thighs), then tools/art/oren_pieces.py (piece shapes: the diff took coat/collar/sword).
  Dask (3 Dec, live): GPT redesign kept (no cloak; mail coif+cape, short-sleeved hauberk, bracers, shamshir in image-LEFT hand); `import_whole.py ramps.json Dask --ps` (SIZE (1.4,'head',7): 3rd value = head-top row, his old sprite sat low), then clean_strays.py Dask, tools/art/dask_pieces.py (hit shapes). Manifest cloak dropped. Then tools/art/whites_neutral.py Dask (GPT's cream whites + rose mail -> neutral grey; not the HD-2D light) and tools/art/blade_from_state0.py Dask (steel blade copied to every state), tools/art/dask_eyes.py (hurt-frame eye whites).
  Miguel (4 Dec, live): GPT redesign kept (no hat, curly hair, red cloak, rapier in image-LEFT hand); armour = cuera skirt 60 + cuera chest 110 (Jamil); w0/w3/w4 only; `import_whole.py ramps.json Miguel --ps` (SIZE (1.3,'head',14)), clean_strays.py Miguel, tools/art/miguel_pieces.py (hit shapes; the skirt mostly falls below the stage).
  ONE DISTANCE (Jamil 3 Dec): every whole-frame foe's eye line sits at ~row 47 of the 159-row cell, faces about one size: import_whole.py SIZE
  (Harrow 1.10, Kell 1.03, Varro 1.04, Morwen 1.05 from the floor; August 1.35 from head-top row 31, Jamil 4 Dec: was 1.2, small beside August3), import_frames.py SC Isolde .93; Jack as is.
  Re-imports reproduce exactly; after one: varro_eyes.py --save, morwen_nohorns.py, morwen_pupil.py, morwen_pale.py, morwen_silver.py, august_blade.py, august_pauldrons.py, blade_silver.py August Isolde (coords are post-SIZE).
  FLOOR (Jamil 3 Dec: foes floated): tools/art/floor_whole.py <Key> moves each frame cell down onto the stage floor (hurt/defeated rows also down so the head never rises above idle) and rebuilds _base/.png; import_whole.py calls it, run it by hand after import_frames.py.
  EYE WHITES (Jamil 5 Dec: GPT's eye whites came out cream/orange): `python3 tools/art/eye_whites.py [--preview out.png] <Key>` whitens only the light
  pixels between each eye's lids/pupil (teeth too), every frame; run on Jack Harrow Kell August Miguel Isolde Aisling (re-run after a re-import).
  August3's eyes OPENED (Jamil 5 Dec, they read closed): GPT repainted only the eyes on close-ups of his heads (art/raw/august3_heads_ref.png/.json ->
  august3_heads_gpt.png; a full-sheet edit redrew his whole look, never do that); `python3 tools/art/august3_open_eyes.py` matches each frame x state
  and takes only an oval round each eye. Re-import order: import_whole --ps, clean_strays, august3_halo, august3_eyes, august3_open_eyes.
  Not for Oren/Dask/Lorcan/Varro/Morwen/Gang/Zabulon: shadowed eyes or pale faces, it caught helmets/glasses (preview first).
  STRAYS (Jamil 3 Dec): `tools/art/clean_strays.py <Key>` clears detached clusters of <=4 px (horn remnants, outline dots) from _frames/_base/.png; run it last after any whole-frame import (not Zabulon: his wing tips are small clusters).
  Harrow pupils (Jamil 3 Dec): `tools/art/harrow_eyes.py` repaints each open eye slit as white + brown iris + black pupil (frames 0,1,2,5); run after any Harrow import.
  PIXEL SNAPPER (3 Dec, Morwen live): `PS_BIN=<binary> import_whole.py ramps.json <Key> --ps` samples GPT's own drifting grid (Sprite Fusion's
  spritefusion-pixel-snapper: git clone github.com/Hugo-Dz/spritefusion-pixel-snapper, cargo build --release, into the scratchpad); panel pre-shrunk
  by PS_C/k (PS_C 3.65), colours locked to the foe's own ramp, placed where the old sampler puts the figure. Cleaner faces: no hand eyes needed.
  Varro eyes (3 Dec): `import_whole.py ramps.json Varro --dk=.25` (dark face lines kept, not over eye whites/irises), then tools/art/varro_eyes.py --save (hand eyes, hurt frame 3 untouched). Morwen: tools/art/morwen_eyes.py --save after import (gold eyes; hurt/defeated untouched).
  MIRROR (import_whole.py): Varro's strike + thrust (frames 2, 5) mirrored so the knife stays in one hand; head pasted back unmirrored, mirrored ponytail erased.
  Varro (4 Dec, live): Jamil's new GPT set (glasses, red waistcoat, brown collar under the mail, torn coat bare; knife in one hand, MIRROR off); import `--dk=.25`, clean_strays.py Varro, then tools/art/varro_tears.py (skin-coloured tears -> dark holes + frayed thread); varro_eyes.py no longer used.
  Varro (3 Dec, old): Jamil's redesign (ponytail, green coat, mail mantle = one piece, bowler+bandana = Hat); w0/w2/w4 only, GREY limits the mantle's piece shape to the mail.
  GPT tip (Jamil 3 Dec, built in): make_frames_pack.py marks every ref panel (green arrow = weapon arm, image right; red cross = empty arm) and the prompt says to remove the markings.
  Jack re-run (3 Dec): import_whole.py SWAP (per-foe lower swap threshold; piece shape = the swap area) for armour that shares tones with what's under it (his belt, cuirass).
- **3 Dec, defeat frame (frame 4) live:** art/raw/isolde_defeat(_noplates,_bare)_gpt.png, imported by import_frames.py (FSC 1.2 / FDY 33 match GPT's smaller framing to idle);
  killBlow calls Pose.setDown(true) at the stagger, Comp.draw shows row 4 over flinch. Roll out per foe with the whole frames.
- **3 Dec, latest: frames3 live** (Jamil's GPT redo, squarer face): `import_frames.py ramps.json Isolde frames3 --own --nq=48` (REG3; piece shapes = only what armour adds, cuirass below NECK).
  Plates off = art/raw/isolde_frames3_noplates_gpt.png (optional 3rd sheet, used for states 1-3). Neckline chemise -> skin (UNCHEM).
  Jamil 3 Dec: hurt frame approved as is; Isolde's whole frames done. Next: delete still-bust code, roll out to other foes. Face prompt: tools/art/isolde_face_gpt_prompt.txt.
- **3 Dec, later: frames2 = GPT paints the dagger in her hand** (no code knife): art/raw/isolde_frames2(_bare)_gpt.png,
  `import_frames.py ramps.json Isolde frames2 --own` (REG2 = break regions in final grid coords). Live on main, waiting on Jamil.
  `--own` (Jamil: errant face pixels): GPT's colours k-means'd into her own ramp (palette.js isoldeOwn, rewritten each run) and
  each art px = the commonest colour in its block (no median, no snap to world ramps). GPT's output has no clean pixel grid (soft, ~155k colours).
- **3 Dec: whole-figure painted frames, Isolde live on main** (still bust rejected: too static, code faces bad). GPT painted the
  WHOLE figure 4x (0 idle, 1 wind-up, 2 strike, 3 hurt), armoured + bare (art/raw/isolde_frames(_bare)_gpt.png, prompt
  tools/art/isolde_frames_gpt_prompt.txt; GPT changed her outfit a little: red bodice, cream sleeves). `import_frames.py ramps.json
  Isolde` -> img/bodies/Isolde_frames.png (rows = frames, cols = pieces broken 0-4; REG = per-frame piece regions, KN = code knife
  per frame, fingers put back over the grip; SC .885 figure size) + Isolde_base/Isolde.png from frame 0 (hit shapes, rims).
  Manifest `whole`; Comp.draw `this.whole` branch; pose.js useWhole, strikes wcut/wdouble (f1 -> f2, red ghost of f1); flinch = f3.
  Bust code (BUSTK, FACE_OPS) emptied, delete once whole frames are approved. Waiting on Jamil's phone test.
  Jamil (3 Dec): "rough but not bad, I like the concept"; the final method is one of two: these whole frames, or the first pose
  frames (painted arms, stab straight at the camera). Offered: a hybrid (whole frames whose strike is the stab at the camera).
- **Pivot (2 Dec, late): "still bust" prototype on Isolde (live on main; `&bust=0` = the painted pose frames).** Jamil judged
  pose frames too fragile; agreed: the painted figure stays whole (rest frame 0), life comes from code. Faces = calm face + a few
  pixels (pixel.js FACE_OPS: blink, talk t1/t2 while #speech types, hurt, angry; no GPT faces). Strikes blunge/bdouble (pose.js):
  tell = rise 3 + 1 px tremble + knife glint (BUST_TIP, comp px), blow = whole figure snaps down ~8 art px, red ghosts of the
  figure along the lunge (Comp.draw `Pose.bust`). Waiting on Jamil's verdict (clip sent) before other foes (BUSTK, FACE_OPS, BUST_TIP per foe).
- **The big change in progress: the arm rig is being replaced by painted pose frames.** Jamil (2 Dec): the old rotating rig
  "isn't fit for purpose": rotated pixel arms look bad, they slide under the static pauldrons, fists and weapons look bad, and
  every repaint needed re-grips/colour fixes. He wants "a completely different approach". Agreed plan: per foe, ~4 hand-painted
  arm key frames (0 rest, 1 guard, 2 pulled back, 3 stab at the viewer/board), pauldrons painted ON the arms, a second row with
  pauldrons broken; swapped whole (no rotation), snap timing + red ghost of the pulled-back frame on the stab. Small low
  motions (pull back, stab toward the board centre), no big overhead swings. GPT paints arms + EMPTY fists only (never hands
  gripping weapons); blades are drawn per frame by pose_swords.py.
- **Status:** Isolde is the prototype, live on main (fight=10). Recipe: "Pose frames" bullet below. Code: pose.js (pstab strike,
  useFrames, Pose.frame), pixel.js (Comp.frames loader on manifest `poses`, Comp.draw FR branch; the old rig path is untouched
  for every other foe). GPT's sheets: art/raw/isolde_poses(_bare)_gpt.png.
- **Waiting on Jamil's phone test of Isolde.** Known rough edges offered to him: the stab's fist/blade mostly sit below the
  stage (can lift the frame); she has only the one stab attack now; blue blouse shows at the armpits once pauldrons break;
  blades fairly slim. If he's happy: roll out foe by foe (refs via pose_refs.js, adapt isolde_pose_gpt_prompt.txt per foe,
  import, swords SW table per foe incl. fist anchors per row since GPT shifts fists between the two sheets). Consider more
  frames/attacks per foe later (e.g. a second strike) once the look is approved.
- **Isolde test 1 (Jamil, 2 Dec night):** done: stab frame lifted (import_poses LIFT re-samples the stab arm shorter from GPT's
  painting; pstab ty 4), second strike pfeint (double stab, two hits, from frames 2/3), hurt/angry faces = only an oval over brows,
  eyes, mouth (import_faces3 INNER; his note: the chin deformed, hair cut on the left). Waiting: GPT sheet 2 (frames 4-7: cross
  load, cross cut, low coil, rising thrust; tools/art/isolde_pose2_gpt_prompt.txt, refs art/refs/isolde_pose2_ref*.png,
  isolde_poses_painted.png), then SW entries + pcross/prise strikes. Blue at her shoulders = the bare body's blue blouse; GPT's
  sleeves are brown: Jamil to choose blue sleeves or brown shoulders.
- **Isolde sheet 2 (live, 2 Dec night):** GPT take 4 imported (`import_poses.py ramps.json Isolde 2`: anchored on the off arm, own
  frame colours only, LIFT/SHIFT per frame, feather crumbs dropped) + SW frames 4-7; strikes pcross (cut + backhand return, 2 hits)
  and prise (rising thrust); red ghost = the frame before each hit (smear.gf); .hudR fades while a foe swings (stage.swing).
  Row 1 of frames 4-7 = the ARMOURED arms (no bare sheet yet): pose.js NOBARE2 keeps those strikes off once pauldrons break.
  When GPT's bare reply arrives: save art/raw/isolde_poses2_bare_gpt.png, re-run import 2 + pose_swords (check 'bare' anchors), NOBARE2=false.
- **Also still open:** GPT repaints from the pack for Aisling, Gang, Miguel, August (Isolde's body/faces done this session:
  import_warp_gpt.py, import_faces3.py LANDMARK + QMATCH).

## Session handoff (2 Dec 2026, night 2)
- **Done (all live on main):** multi-strike callout smaller (strikeBanner tsz .46) and rail glow ends rounded; foes REST with the
  weapon arm across the chest (pose.js PERSONA rest rU 5 / rF 80; Harrow 18/108; Dask arms folded; Aisling, Jack, Morwen unchanged;
  THREAT guard and wind-ups still raise the blade upright: offered to lower, not asked); Harrow pauldrons padS 1.22 (enemies.js, pixel.js).
- **Backdrop light (hd2d.js):** candle/fire halos bigger + two-tone (CANDLE_R 18, per-light radius as 3rd value), new lights mapped
  (Varro coach window, Lorcan windows + hut lantern, Isolde floor lantern, August2 town, Harrow window). Living flames: #hdFlame
  canvas, the painted flame pixels brighten in a rising lick + tip flicks on the flicker beat (flameFind/flameTick; never darken:
  Jamil saw dancing black pixels). August cliff and Gang fog have no painted light sources.
- **Dask GPT repaint (done, Jamil: arms ok):** see "Re-run order" in Grip + wrist below; cloak = separate layer (Jamil's idea,
  manifest `cloak`), hurt/angry faces via import_faces3.py Dask. Fists match body skin roster-wide (tools/art/match_fists.py).
  Recipe to reuse for other foes: <key>_now.png + skin swatch + no-cloak/cloak refs from the sprite -> 3 GPT replies -> import.
- **Morwen GPT repaint (2 Dec):** `FAM=violet,vsteel import_body.py art/raw/morwen_body_armoured_gpt.png ramps.json Morwen
  art/raw/morwen_body_bare_gpt.png` (FAM env adds ramps), GPT's face kept (Jamil preferred it to her old one); hurt/angry = `import_faces3.py Morwen`
  (GPT, FULL mode) + 3 stray pixels by the angry mouth hand-fixed (x 44,42,46 / y 58,60,60 in panel 3). Prompt tools/art/morwen_body_gpt_prompt.txt. Arms/fists unchanged.
- **Varro GPT repaint (2 Dec):** `python3 tools/art/import_varro_gpt.py ramps.json` (snaps both GPT paintings on their own alpha;
  pieces = armoured minus bare: Hat = hat+bandana, Mail = the rest). hurt/angry = `import_faces3.py Varro` (GPT, FULL).
  Rig sleeves recoloured to the coat (luminance rank matched to the coat pixels of Varro_base, cells 0,2; scratchpad one-off).
- **Poor Jack GPT repaint (2 Dec):** `python3 tools/art/import_varro_gpt.py ramps.json --key Jack` (own alpha; pieces by region from
  armoured minus bare; hood = everything round a fixed face oval, since his leather and skin share tones). Hurt/angry =
  `import_faces3.py Jack` (GPT, FULL). GPT's red bandage stain snapped to dirt brown (no blood).
- **Jack Lorcan GPT repaint (2 Dec):** `import_varro_gpt.py ramps.json --key Lorcan` (helmet round a face oval), faces `import_faces3.py Lorcan`
  (TINT: GPT's warm sheet shifted to his calm face, scar kept), rig arm skin `harmonize_arms.py --shift` + match_fists, idle raised.
  Anti-"AI slop" (Jamil): a blind whole-figure filter (orphans/fewer tones/outline) was tried and rejected (eyes blob, blotchy).
  `tools/art/clean_plate.py` re-shades SMOOTH steel/gold plate only (flat tones + a hand-placed glint, SHINE per foe); Lorcan done.
  Jamil: use it where it works. Not for mail (Dask, Varro), engraved gilt (August3), leather (Jack, Isolde): texture is the material.
  Future GPT armour prompts: ask for flat shading, 3-4 tones per material, no grain on plate.
- **GPT batch pack (2 Dec, Jamil relays):** `python3 tools/art/make_gpt_pack.py` -> art/gpt_pack.zip (gitignored), one folder per foe,
  3 replies per chat (bare, armoured, faces); refs = current game renders (<key>_now/_bare_now); anti-AI rules in STYLE; DONE skips
  imported foes. Oren done from it: `import_varro_gpt.py --key Oren`, faces `import_faces3.py Oren` (HEADBOX: align on the head,
  GPT framed shoulders differently), plates `clean_plate.py ramps.json Oren 0,2,3 --noshine --deglare` (glare streaks and red
  specks filled from the plate; a whole re-shade made bronze brassy), arms --shift + match_fists. Isolde done: GPT drew bare and armoured at different layouts, so `import_warp_gpt.py ramps.json Isolde` warps bare onto armoured by landmarks (LM); faces LANDMARK + QMATCH (rank-match onto her calm skin; nearest-colour turned it tan/gold); fists rank-matched to her face (scratchpad one-off). Left: Aisling, Gang, Miguel, August.
- **Pose frames (2 Dec, Jamil: "the rig isn't fit for purpose"):** painted arm key frames replace the rotating rig, Isolde first.
  `node tools/art/pose_refs.js <Key> <fight>` (server on 8765) -> art/refs/<key>_pose_ref(_bare,_now).png -> GPT (prompt
  tools/art/isolde_pose_gpt_prompt.txt: arms only, body flat green, magenta bg, empty fists) -> art/raw/<key>_poses(_bare)_gpt.png
  -> `import_poses.py ramps.json <Key>` (aligns on the green silhouette) -> `pose_swords.py ramps.json <Key>` (blades drawn per
  frame, SW table) -> manifest "poses":1. Frames 0 rest, 1 guard, 2 pulled back, 3 stab (pstab strike); row 1 = pauldrons broken.
  Static piece 0 still drawn under the frames as filler. Waiting on Jamil's phone test before rolling out.
- **To do added:** damage floats stop at the centre text bar; Vesper dodges the slingshot (both done 2 Dec).

## Session handoff (2 Dec 2026, late night)
- **Done (all live on main):** chaos test (Playwright touch monkey: mashing, multi-touch, palm, holds, cancels, rotate, background;
  no crashes or stuck states) found one bug: a double-tap fell through Continue -> Next battle -> a road. Fix: uiArm() (fresh
  screens' buttons dimmed + untouchable .35 s). Scene parchment one fixed height game-wide (Story fit(), longest line in STORY).
  Jack: Mutt bite 10; hidden breastplate only when bare, <10% HP, on his own turn (STASH_AT). Multi-strike rail calmer
  (RAIL_GLOW/RAIL_CORE). Multi-strike counts different kinds only (Jamil: keep).
- **Fight save (2 Dec, late):** game.js fightSave/fightResume: the board and every per-fight var in FSAVE (gothicmatchr-fight) saved when
  my turn rests; the title's Continue resumes it (Jamil: A/A, a closed mid-move redo is accepted). Gold/potions roll back with it.
  New per-fight state that must survive a reload goes in FSAVE. Double-tap guard: uiArm() (fresh screens ignore taps 0.45 s).
- **The Long Night (score mode, 2 Dec, late):** built per docs/NOTES.md "Score mode" (no gallery yet). Title button once Zabulon is
  beaten (or `?night`); scenes cut to their choices (condense: replies tagged with their reward); HP carries (+20%); first fall ends it;
  tally per win (nightTally), top 10 (gothicmatchr-nightbest). NIGHT_PAR = guesses, to measure.
- **Title menu (2 Dec, late):** mock A: code-drawn pixel plaque (Title plaque()) + small-caps row below the heroes; hints/confirms
  in #modeNote. Bottom bar: viewport-fit=cover + `--sab`/`--sat` (env insets or `--cap-sab`/`--cap-sat`); every screen keeps clear of both; the Capacitor build must set them
  if the WebView reports no inset (pre-launch checklist).
- **August3 rework (Jamil):** full GPT repaint (art/raw/august3_body_*_gpt.png via import_body.py, then pixels GPT left magenta
  cleared: the snap turned them salmon); GPT dove wings + gold halo always on (img/bodies/August3_wings.png, tools/art/import_wings.py,
  drawn in Comp.draw behind him; risen keeps them, old code wings only in ?classic); sword blade 58 (regrip.py); hurt/angry faces
  (tools/art/import_faces3.py: only pixels GPT changed in eyes/brows/mouth go onto his sprite; manifest face [50,30,80,66], strip:0).
  Lesson: never graft a head at another pixel size (his face read "split"); make GPT refs from GPT's own painting, not the
  palette-snapped sprite (ropey hair, yellow skin).
- **Open / offered:** re-snap August3's body with wider ramps (closer to GPT's painting); Long Night par turns (NIGHT_PAR guesses,
  measure with the bot) and point values; the Gallery (18 backstory cards, Jamil approves text); Capacitor must pass bar insets
  (--cap-sab/--cap-sat) if the WebView reports none.

## Session handoff (2 Dec 2026, evening)
- **Done (all live on main):** Miguel's island = "tomorrow afternoon" everywhere (Dask's offer, route note); HUD first pass (13 px
  stage text, ghost flask in empty slots; Jamil: NO power names, NO HP numbers); Vane back to the old weary man (GPT bust,
  `import_vane.py ramps.json art/raw/vane_old_gpt.png`); GPT power icons (img/ui/power_icons.png, import_power_icons.py; chestArt
  fills the charged row up); Lorcan calls Andressa "Andi" (one slip as Poor Jack, a hint; VOICES.md); learning stops + chained
  powers (flowchart 4); four painted board-effect sheets (see "Board effects"); pacing trim (flowchart 6).
- **Audit:** the full sweep (scratchpad audit.js, lost with the container: fires every effect in v2 / ?classic / art=v1, logs
  errors and sprite positions) was clean after the ?classic crash fix, BEFORE sheet 4. The rerun with sheet 4 was stopped by
  Jamil; sheet 4 was only spot-checked (no errors in all three modes). Rerun it if asked.
- **Waiting on Jamil's phone:** the board effects, chained trunks, HUD text, five-shatter look (shattered Diamonds never burn:
  confirmed), the pacing trim, stillness-eye size (1.6 gems wide; offered bigger).
- **Next (Claude's list):** new-player test (flowchart 4), Diamonds rethink (5), score mode (7), weak-phone perf (8);
  pre-Play-Store anti-datamining pass ("To do").
- **Habits:** Jamil works on main (CLAUDE.md rule); the session branch is pushed too. Local test server: run it in the background
  with a timeout, stop it when done (Jamil asked what the long-running task was). Python `str.replace` edits: assert the anchor is
  unique first (several game.js lines repeat: draught/salts flyIcon, glass/relic turns).

## Session handoff (2 Dec 2026, morning)
- **Done (live on main):** every fight backdrop is now GPT art in one style (Jamil relays prompts; recipe in "Main flowchart" 1).
  Pipeline: refs via scratchpad Playwright (framing = stage render with the foe, 1024x1200; foe close-up x4) + art/refs/
  backdrop_style_ref.png + art/refs/palette.txt (backdrop palette, Jamil keeps his copy) -> tools/art/<key>_gpt_prompt.txt ->
  art/raw/<name>_gpt.png -> `python3 tools/art/import_bg.py <name>` (crops to 256:300, palette-snaps, MOONS phase, --calm
  darkens) -> BG_ART/BG_FOCUS in pixel.js -> light spots in hd2d.js SCENE (backdrop px; GPT 1089x1444 = crop 84 top, x0.2351).
  Jamil's phone stage shows 209 of 300 rows: test at 393x736. Prompts always: alley style, palette.txt, quiet centre, middle 70%.
- **Story follow-ups done:** Varro's prelude (coast road, bowler), Isolde = sea-caves' first chamber (prelude, route map, journal,
  feathered cap), Miguel arrives the afternoon after Dask (prelude, ROUTE_DAY 8). The drowned chapel lies inside the undersea
  sandstone caves (August2's bay shows the green-lit cave mouth); the relic = black-glass flask on gold legs (art/refs/relic_ref.png).
- **Fixed:** multi-strike rail measured 0 wide behind the pre-fight scene (re-measures now); GPT backdrops show dark until loaded.
- **Rejected:** code-repainted curled fists (Jamil: worse; lost skin shading). Hands parked; GPT hands stay.
- **Open:** August3's relic sits behind his head on short stages (Jamil: keep); GPT paints full moons whatever the prompt says
  (import fixes them).
- **Next (Claude's recommendation, Jamil to choose):** flowchart step 3, HUD for phones; then the new-player test.

## Session handoff (1 Dec 2026, night)
- **Done (live on main):** armour bug (an unworn piece, durability 0, was "restored" to 1 when the break cap hit: armHit and
  the perfect-cleave loop now skip it); battle log keeps each fight's piece names (B.pn in stats.js); diamond glut fixed
  (DIAMOND_CAP 9 + five in a line shatters adjacent Diamonds, no burn; numbers in "To do" below); test board `?five`.
- **Balance reads (Jamil's logs):** Harrow loss = rare roll (sim 45 fights: 0 losses, 3 doubles never seen); Jamil: leave
  Harrow as is. Dask loss = 12 plain 3-matches from a from=N start with no keepsakes, not a bug.
- **Test boards (Jamil's rule):** a URL param fills a fixed board at the end of fill(); link = `fight=N&<param>&fresh=N`
  (bump fresh each link: his phone caches the page ~10 min after a deploy and showed random boards without it).
- **Sim probe:** diamond/moves probe lived in the scratchpad (wraps __botAct; counts diamonds, legal 'p' slides, 4+ options);
  rebuild if needed. The player can't match Diamonds (matchesIn 'p'); they leave by cascades, foe moves, powers, fives.
- **Waiting on Jamil:** phone check of the five-shatter animation; whether shattered Diamonds should burn.
- **Subtle difficulty (Jamil 1 Dec, late):** DIAMOND_CAPS per foe (7 Jack/Harrow up to 12 Aisling/August3/Zabulon); a perfect
  cleave cuts Diamonds without a burn. Grow refund for converted Diamonds offered and declined. Sound-win audit in RESEARCH_FINDINGS.
- **Next (Jamil's list):** score-mode design; earlier open items below still stand.

## Session handoff (1 Dec 2026, evening)
- **Done (all live on main):** gauge buckets = power icons; special-gem glow pools breathe; the full timing pass (see
  "Timing pass" below and the audit page claude.ai/artifact/5nrsVQWfXnWXAZaJmhChGX). Jamil: "feels good", "snazzy".
- **Also done (late):** overdraw cuts and a busy-frame profile (see "Overdraw pass" below); swallowed-code checker
  (tools/tests/swallowed_code.js) found and removed one dead leftover in art.js. Other sessions pushed living portraits,
  elbow/grip/wrist and arm colour work in parallel (all merged; see the sections at the end).
- **Open perf idea (offered, not chosen):** fewer canvases changing per frame (light pools/corner shade only when the board
  changes, rail into the fx layer); ask whether Jamil's phone ever stutters first.
- **Next (Jamil's choice):** the diamond glut (done 1 Dec night); then score-mode design ("To do" below).
- **Waiting on Jamil's phone playtest:** summon hits on impact, quicker gem dust, the 1.4 s summon READ pause (trim if slow),
  thoughts on the board, foe target outline, rail step-down.
- **Gotchas:** Pages deploys take ~1 min after a push; if Jamil reports something already fixed, ask him to refresh.
  The fx canvas skips drawing when idle (drawFx `any`): anything that must draw every frame goes in the frame loop
  (as drawKindRow does). `settled` is local to frame(); use the global `boardSettled`. Test screenshots go in the scratchpad,
  never the repo root.

## Overdraw pass (1 Dec 2026, late)
- Stage layers cut: the static HD-2D light is baked into #bg by drawBackdrop (HD.bake; #hdLayer hidden), the V2 CSS rig layers
  are display:none (the compositor draws arms into .comp), the full-screen #fx canvas hides when empty. The rim light stays a
  layer (folding it into .comp would mean a pixel read every comp redraw).
- Perf test (scratchpad copy of tools/tests/perf.js served over http with img/, V2, Isolde): noise between identical runs is large
  (busy x4 17.7-30.6 ms); after the cuts busy stays within that spread, idle at x6 went 17.9-22.1 -> 16.7 ms. The CPU-throttle test
  cannot see GPU overdraw; real check = Chrome remote debugging on Jamil's phone. tools/tests/perf.js still loads file:// without
  img/, which taints V2 canvases: fix it before trusting it for V2.

- Busy-frame profile (CDP profile + trace, x4/x6, V2 Isolde): JS is ~25% of busy time; the main cost is Commit (~15 ms/frame
  here, no GPU in the cloud browser), i.e. ~19 canvas resources produced per frame. Fixed: figBox cached by figure size, not
  position (its 1600-pixel scan re-ran as the foe swayed); the rail canvas redraws only while it animates (each redraw is an
  upload); hd2d's rAF waits for game.js's $ (slow phones threw "$ is not defined"). Next if needed: fewer canvases changing per frame.

## Main flowchart (Jamil 1 Dec 2026, from Claude's honest benchmark vs premium phone puzzle games)
Strong already: gems/board (premium), audio + feel (near premium), identity (armour-breaking story fights), no ads/timers.
Work in this order:
1. **Backdrops, one pixel size** (DONE 2 Dec, all GPT, in route order): only Vane and Zabulon (cathedral) are GPT; the rest are code-drawn
   (pixel.js alleyV2/pubV2/outdoorV2/cliffV2/roseV2 chapel/coveV2/hallV2/bayV2/stepsV2). Soft painted textures next to crisp
   foes and gems read as "AI slop". Backdrop palette = world ramps + SCENE_RAMPS (crimson, plaster), no jewels/enemy-only (import_bg.py reads js/palette.js; art/refs/palette.txt). Short stages (~210 of 300 rows) crop by BG_FOCUS (default even). Moon (Jamil 1 Dec): waxes along the journal dates, lit on the RIGHT: 1 Aug thin crescent, 4th .25, 5th .3, 6th .4, 7th half, 8th .6, 9th .7, 10th .8, 11th .9, 12th full (finale); prompts name the phase, import_bg.py MOONS reshapes painted moons. Status: Jack alley (GPT, done 1 Dec: simple-shapes repaint, raw import; recipe = jack_alley_simple_gpt_prompt.txt + import_bg.py) ▶ Harrow pub (GPT fishermen's local, done 1 Dec; BG_ART map in pixel.js) ▶ Varro road (GPT beach road at dusk, Rye-like dunes, done 1 Dec) ▶ August cliff (GPT East Hill sandstone, moonlit, done 1 Dec; BG_FOCUS 0 keeps the moon on short stages) ▶ Morwen chapel (GPT 1880s sandstone chapel, broken lancet, candles, sea gap, done 1 Dec) ▶ Oren cove (GPT shingle cove, black ketch, net huts, done 1 Dec) ▶
   Dask hall (GPT seized counting house, silks, ledgers, half moon, done 1 Dec) ▶ August2 bay (GPT sandstone track, misty bay, green-lit sea-cave mouth and sea-steps (chapel lies inside the caves), done 2 Dec) ▶ Lorcan town (GPT looking back at the old town, castle ruin, church tower, BG_FOCUS 0, done 2 Dec) ▶ Isolde cave (GPT entrance chamber of the undersea sandstone cave network, green tunnel to the drowned chapel, done 2 Dec; Jamil: the chapel lies inside this cave network) ▶ Aisling chapel (GPT unholy chapel carved in the undersea sandstone, no windows, black water, floating candles, altar with the black-glass relic, pump and pipe, done 2 Dec) ▶ August3 altar (GPT closer view of the drowned chapel altar, relic matches, imported --calm so his gilt armour reads, done 2 Dec; relic sits high behind his head on short stages) ▶ Gang fog (GPT low-tide mudflats, causeway, wreck, weir stakes, fog with silhouettes, done 2 Dec) ▶ Miguel fort (GPT island fort wall walk, overcast afternoon, braziers, cannon, Dask's boat below, done 2 Dec). ALL 14 DONE 2 Dec; open: August3's relic sits behind his head on short stages.
2. **Hands/arms read** (PARKED 2 Dec: a code fist repaint was rejected; visual only): Isolde's fist reads as a waving hand, weapons float; foes cropped at the chest, keepsake box covers the weapon arm.
3. **HUD for phones**: ~10 px texts (weak/resists, Summon, Moves in) too small; player HP = thin rails, no number; 2 empty bottom
   slots look unfinished; power icons unlabeled; hide Skip in release.
   First pass 2 Dec: stage text 11->13 px, ghost flask in empty satchel slots. Jamil: NO power names, NO HP numbers.
   Skip still shown (Jamil's playtest tool).
4. **New-player test** (3-5 people, watch silently), then **stagger systems** (hold half the mechanics for later fights).
   Staggered 2 Dec (Jamil: "the game up to August 1 is about learning; then you fight on your own merit"; show, don't tell):
   learning stops by foe key (LEARN_AT in game.js: Jack 0, Harrow 1, Varro/Morwen 2, August 3, the rest all on). Powers not yet
   earned sit chained (chainArt in board2.js; no fill, a tap rattles); in the fight one arrives its chain falls off once the board
   is in play (chainDrop, armour_drop clank, gold dust). POWER_AT (Jamil 5 Dec, one per stop): Gold Jack, Ward Harrow, Grow Keller, Shatter Kostya/Morwen. Slingshot
   shapes make a cleave until August (SLING_AT 3). Jack holds back his vial and the gold steal. The first special ever formed
   (cleave, then slingshot) holds the board .45 s under the light shaft (firstForge, TAUGHT formCleave/formSling; ?teach resets).
5. **Diamonds rethink**: an unmatchable gem fights the genre's core habit; consider a readable way to clear them.
6. **Pacing**: trim holds (READ 1.4 s, ENEMY_PAUSE, KILL_HOLD) so waiting never reads as lag.
   Trimmed 2 Dec: READ 1.05, RAGE_READ 1.6, GHOST_HOLD .7, KILL_HOLD 1.15, enemy slide/hold .55/.25 (old values in config.js). Jamil to feel it.
7. **Replay/length**: score mode (below); ~12 fights is short for a paid game.
8. **Perf on Mali-class**: ~19 canvases committed per frame; test a real weak phone.

## To do (Jamil)
- DROPPED (Jamil 5 Dec): cross-cleave joining animation (not needed); Diamonds rethink (he is happy with how Diamonds work);
  Long Night par/point tuning (it just keeps score for now).
- (Jamil 3 Dec) Character defeated slump: the foe slumps when beaten (with whole frames: maybe a painted defeat frame).
- DONE 2 Dec: the flying damage total rests on the stage's lower bar (talEnd y1 = stage bottom - 6); Vesper hops out of a stone aimed at her
  (Crow.dodge, called from fireSling; the stone flies on and hits what is behind).
- **Anti-datamining pass, before the Play Store (Jamil 2 Dec):** (1) the GitHub repo is PUBLIC: docs/NOTES.md (finale twist),
  all dialogue, GPT prompts and art/raw are readable; make it private (Pages on a private repo needs a paid plan) or move testing.
  (2) Release APK = only index.html, css, js, audio, fonts, img (as pages.yml copies); never docs/tools/art/AGENTS.md/CLAUDE.md.
  (3) Release build strips test URL params (fight, gold, hp, relics, from, test boards) and the Skip button.
  (4) Bundle js/*.js into one file, minify + obfuscate (terser / javascript-obfuscator), no source maps.
  (5) Encode story text (decode per scene) and pack spoiler art (Zabulon, finale reveal) into one encoded file.
  Raises the bar only: the key ships in the app.
- Score mode (post-story): once the story is complete, a mode that runs through all the fights back to back, no story,
  aiming for the highest score. Designed 1 Dec (docs/NOTES.md "Score mode"), not built.
- Diamond glut (Jamil playtest, 1 Dec): diamonds pile up and crowd the board, too few good ways to clear them, so good
  player matches get scarce. Look at diamond spawn rate (refillGem/assist), clearing tools (Holy water, Goblet power) and
  maybe a cap or decay. Measure first (board diamond share over a fight in balance.js).
  Measured 1 Dec (human bot, assist on, Harrow/Oren/Lorcan, 24 fights): player slides can't match diamonds (matchesIn 'p'),
  so they only leave by chance cascades, foe moves, powers. Board diamonds creep ~5.5 -> ~9 over a fight (random board ~8.2);
  late (turn 12+) 21% of boards hold 10+. Legal moves 100 at <=5 diamonds, 73 at 9-11, 54 at 12+; a 4+ match is on offer
  80% / 59% / 30% of the time. Fixed (Jamil): DIAMOND_CAP 9 (refills bring no Diamond at 9+, refillGem/diaN) and a five
  in a line shatters the Diamonds beside it, no burn (step `shat`). Sim after: avg 6-7 diamonds, max 9-10, no errors.

## Timing pass (1 Dec 2026, evening; audit page: claude.ai/artifact/5nrsVQWfXnWXAZaJmhChGX)
- Results wait for causes: foe HP/armour/summon bars hold while strikes are queued (renderFoe `held`), drop at erupt; my HP holds
  until the foe's blow lands (heldQ, slashLand); killBlow fires at erupt (killPending); afterTurn waits KILL_HOLD before the win.
- Gold sparks fly match → foe mark (drawWisp, WISP_LAG/WISP_FLY); erupt once every mark has sat MARK_BEAT. Ghost bars hold GHOST_HOLD.
- Foe due: board locks at once, counter "Moves now" breathes (foeDue), foe waits for the tally to land, then ENEMY_PAUSE .4.
- Toasts stay ~60 ms a letter (TOAST_*); "Five." before the thought; failed slide clunks; floats rise from their anchor.
- Hit spots (Jamil 4 Dec): sparks spread over the whole figure, centred on chest/stomach (strikeFx: figBox x .5, y .58, soft spread, on painted pixels only); was one cluster per match.
- Multi-strike counter = the board's top rail (Jamil): #rail canvas over the frame (drawKindRow, called every frame), 4 segments
  split by gold lozenge studs; each kind matched in a move warms a segment (gold only, subtle, slow breath); "Twice." shows
  under the rail, lit segments brighten, the extra strike's sparks rise from the rail (strikeFromRow, KROW_Y).
  A multi-strike counts from "Once." (Jamil 1 Dec): shown as the replay starts, while the first blows land; "Twice." waits until it has had 0.6 s.
- Message strip (toast on the board's top edge) = only what words alone can say: pop() lines matching STRIP_QUIET (strikes!, broken,
  cracks, Five., Free., Good.) skip it (still logged, numbers still in feeds); any line max STRIP_REPEAT (2) a fight (stripOk);
  thoughts and lessons go through the queue so nothing overwrites a line mid-read; "Five." is a board title now.
- Raphon's thought box (#thought, THOUGHTS) REMOVED (Jamil 4 Dec). Strip lines name the foe by story name: fn()/fv() in game.js (SHORT map; Grey Men plural verbs).
- Strip = ticker (toast: lines slide in right, out left). Lines from my move wait while the board is busy (boardBusy) and play
  in the plan phase; dropped if a new move or the foe's turn starts first; the foe's turn runs live; duplicates collapse.
- Foe blows (Jamil 4 Dec): Dask hit 4 -> 3.5, August2 hit 5 -> 3.5 (his eldritch edge doubles every blow).
- Summons (Jamil 4 Dec): Dask = cult vial (summons row 3): tendrils hit once (vialDmg 8 = 10), then VIAL_POISON 2 turns (10 each); Harrow = thrown stool (STOOL_DMG 18, row 8; GPT couldn't paint the thug, Jamil kept the stool alone); summons2_a.png + summons2_b.png = Jamil's take 2 sheets (every portrait repainted; Jack now from the sheet); Miguel sumFill .25, HENCH_DMG 8, STONE_DMG 4; bites + Silent go through foeD (x1.3, story, curse; Jack bite 8 = 10); Varro under 40% HP: Andressa's second arrow at my HP (archerAgain, ARCHER_DMG 14 = 18).
- **Flurry** (Jamil 4 Dec) = the multi-strike's name from now on (say Flurry in notes, talk and any text). Banners Once./Twice./Thrice./**Final blow.**;
  a Final blow skips armour and lands on HP at FINAL_MULT 2 (Jamil 5 Dec: it barely moved Kostya's HP; `pierce` in resolve) and ends in finalBlow() (game.js): one huge blow at the chest centre (figBox .5/.55), hitStop .22, crush+boom, screen shake, HD moment.
  Art: GPT sheet img/final_blow.png (tools/art/final_blow_gpt_prompt.txt, zip art/final_blow_gpt.zip, ref art/refs/final_blow_ref.png;
  `python3 tools/art/import_final_blow.py`): GPT drew 4x3 cells of ~308x412 px at ~4 px/art px (not the asked format); the importer finds the grid,
  keys magenta + its pink fringe, lifts frames 2-3 by 32 px; cells 77x103 art px, anchor (38,76). The thud fires on frame 4 (3/16 s in).
- Rail charge (Jamil 4 Dec): during my move every match's sparks fly into the rail (its kind's segment; strikeQ s.held, railKind) and nothing hits the foe; when the board settles releaseCharge() sends them all rail -> foe ("Once." on a multi-strike), then each extra strike fires from the rail; extra-strike erupts shake the foe. Impact grows per strike (`surge` = r.n): more and longer cuts, bigger bursts, lower thuds, brighter flash, hitStop .03*n, Thrice+ shakes the screen. Each extra strike leaves the rail as the previous one erupts (no wait for its cuts to finish).
- Multi-strike (Jamil 4 Dec): each extra strike replays the move's first match as a normal match at x1 (armour share with weak/resist, rest to HP); was x2/x3/x4 all onto armour. HUD armour icon shakes when its bar drops (chips, .segs i.hit).
- Cleave age (Jamil 4 Dec): no cracks, no press-hint charge ring (pommel sink kept); a waiting cleave dims each turn (dark sprite over it, hd2d pool fades) and shivers on its last turn (cleaveShiver).
- Ward (Jamil 4 Dec) = steel plating: .plate in #vbMe slides down over the gold frame when the ward icon lands (.wwait until then), falls away on a block (wardFx adds .shed); the blue frame and spellAnim(8) arrival are gone.
- Rail light is one merged glow over the whole lit span (gradient ends), not one per segment.
- Lit rail segments = strikes still to land (railStep): one steps down (right to left) as my move ends, one as each
  Twice./Thrice. hit lands (railOnErupt); the glow's end retreats with it.
- Board text floats never overlap (first draw steps a float up until clear, f.dy kept). Foe feed (stage right numbers) removed
  with TALLY on: its damage shows on my bar, the red -d float and the red tally. Left feed (my gains) stays.
- Foe turn: its target line shows at once (enemyMove picks the move at the start; red band + pulsing outline over the gems,
  drag.t0), LIFT drops to .12 after that wind-up; the tally flies as soon as the foe is due; no "Enemy's turn" plate.
- Refill is the board's moment (Jamil): cuts on the foe don't erupt while the board falls (boardSettled), per-match numbers
  fade in TAL_FLOAT (.75 s) before the fall, no "A cleave gem."/"A slingshot." labels. Thoughts sit ON the board
  (THOUGHT_AT .3 of its height): off it they read as the foe's words.
- Summon/spell hits with their own impact (OWN_IMPACT: arrows, knives, stones, powder, wind, Jack's stab, Punish) land at once
  (slashLand, no foe swing, no held bar); the foe's own blows keep the swing. Gem dust flies faster and thinner (DUST_G, DUST_N)
  so it is mostly home before the refill. Crush and sling already apply damage on impact.
- Jamil: overlaps are fine where they build bombast; fix order and lead the eye, don't make it laborious.

## Session handoff (1 Dec 2026, afternoon)
- **Done this session (all live on main):** Remix = the only sound set (real Kenney foley, gem materials, liquid plop for Plus,
  drag shove, landing clacks); BGM/SFX sliders start at 100 (BGM_FULL/SFX_FULL in audio.js, storage key gothicmatchr-vol2);
  cleave lesson said on forge; fives (pause, bell, "Five.", gilded cleave, counts, 10 lifetime = gilded board edge, Prog.five);
  Raphon relishes big matches (THOUGHTS in game.js, VOICES.md rule); gauge buckets = power icons (chestArt/GAUGE_ICON in board2.js: heater shield, spilling purse, 3x3 block, splitting diamond; gem colour rises as they fill);
  Options button = leather wrap (code-drawn --cloth, img/ui/bow.png unused); August3 face fixed (old beard baked into helm/cuirass
  sheet cleared, full beard grafted); HD-2D light for every stage (see "HD-2D light" below). Jamil: "all seems fine".
- **Rejected/parked:** reliquary caskets and slimmer gauge layouts (mockups shown; Jamil keeps trunks in the bottom row for now).
- **Waiting on Jamil:** phone liquid recordings (bottle slosh, drips, pour) → foley_src → foundry_sfx.py pop2; maybe stronger rim light.
- **Open:** August3's grey crown piece floats above his head (helm armour layer); new HD-2D scenes need a SCENE entry in hd2d.js.
- **Env:** this repo has a personal cloud environment allowing kenney.nl, but kenney.nl refuses automated downloads: Jamil
  downloads packs and uploads the zips (only used clips go into tools/music/foley_src). Fresh container: `pip install scipy`.

## Session handoff (1 Dec 2026, morning)
- **Waiting on Jamil:** phone playtest of everything in "Latest (1 Dec)" below (tally, summon frame + portraits, summon bar from
  damage, one-item sound wins, road hints, HUD/ward frame, looping themes, Remix sounds); whether Remix becomes the default;
  Jack Lorcan's GPT portrait redraw (send GPT a crop of img/jack_summon.png as the reference; row 1 of img/summons.png, re-run
  tools/art/import_summons.py, then map 'jack' in SUMMON_ROW in art.js); maybe brighten the hounds row (very dark).
- **Rules learned this session (Jamil):** a summon frame never encroaches on the foe's head; the frame is one locked size/place
  (Cameo); summons are common (2-3 a fight); one item per win; no hands from GPT (Harrow's wrist knife stays code-only).
- **Careful:** three bugs this session came from an inline `// comment` swallowing the code after it on the same line. After any
  edit that appends code behind a comment, re-read the line, or run `node tools/tests/swallowed_code.js js/*.js` (finds code hidden in // comments). Syntax check: `node -e "new Function(require('fs').readFileSync(f,'utf8'))"`.
- **Render checks:** `python3 -m http.server 8765` + Playwright (pre-installed); fork stops (fight=3 Varro) open the route map, use fight=10.
- Open from the audit: curse.ogg unused (off-palette colours and dead `.art2` CSS fixed 1 Dec).

## Session handoff (30 Nov 2026, night)
- **Prime directive (Jamil):** AI art is fine, but craft must show everywhere so the game never reads as "AI slop". Hands are
  the biggest tell; GPT/Gemini cannot draw hands gripping weapons, so never ask for that.
- **Hands + weapons (done, whole roster):** GPT painted EMPTY hands (prompt tools/art/hands_gpt_prompt.txt; art/raw/hands.png
  → img/hands.png via import_hands.py; only the closed fist, column 4, is clean; its grip-hole fists and glove row are
  messy). grip.py re-cuts that fist at any width onto a foe's skin/glove/wrap ramps; weapons are code-drawn per foe:
  lorcan_grip.py, morwen_grip.py, regrip.py (table: fist rows, material, weapon), aisling_silk.py (after regrip). To redo
  a figure restore its pre-grip sheet first (`git show e73234b~1:img/bodies/<Key>_arms.png`; Morwen 5615741~1).
  RULES (Jamil): a weapon lies ACROSS the palm (~60-90 deg to the forearm), never along it "through the fingers"
  (Aisling alone: ice-pick grip, point down). Weapons and right fists are drawn MIRRORED in the sheets because the rig's
  forearm mirroring is off (`handFlip` in pixel.js, on only with foe.handFlip): it flicked weapons across mid-swing.
- **Stances and strikes (pose.js PERSONA):** each fighter has rest / idle / strike set / optional own guard (`threat`) and
  `offStill`. Idle (Jamil): elbow by the body (no "handbag"), forearm at 12 o'clock; the unskilled (Morwen, Poor Jack)
  hang at ~7 o'clock (their knives sit below the stage; Jamil not yet asked if he wants 8 o'clock instead). The right
  shoulder is ~45 px from the stage edge: wind-ups go UP, blows come down across the body, recovery comes back up the
  inside (any +-360 angle is safe). Enemy-turn guard keeps the free arm by the body. Aisling: behind-the-back knife
  scrapped; ice-pick grip and a triple psycho stab. Low HP sags the weapon arm down the inside.
  Off-stage check: a Playwright script measuring weapon pixels outside comp x 18..198 (y<189) per strike frame was clean
  for all 15 (rebuild it if needed; it lived in the session scratchpad).
- **Fixed this session:** no enemy swung on a hit since the howClose change (a // comment in hurtMe ate enemyStrikeFx).
  Texts: "His leather first. I can see its flaws and strength.", "Let go on the azure." (Jamil kept azure), pops
  "Diamonds burn me". Jamil merged in parallel (another window): first lesson vs Jack (`?teach`), current-armour gold rim,
  pouch = keepsake loadout, rage once all armour is off, weakness x2, damage tally (`?tally=0`).
- **Next (offered, not chosen):** Jamil's phone playtest of the new hands/stances/strikes; open decisions below; backdrops
  (drowned chapel, Miguel's fort, Jack's alley, Varro's road) via GPT prompts; pre-launch checklist.
- **Play links:** always `https://gothicmatchr.github.io/gothic-match-r-graphic-redesign/?art=v2&notitle&from=N`
  (fresh journey from FOES[N-1]'s stop, skips Vane; last tested Aisling = 11; add `&teach` for the Jack lesson). `fight=N` repeats one foe.
- Earlier (30 Nov): GPT spell atlas (img/spells.png), GPT strikes (img/strikes.png), split cleaved gems, buckets = gem
  filling, bigger gems (`?gems=old`), ward badge, Square power **Grow**, Twice./Thrice. banners, Raphon first-person board
  text, stripBrow. Waiting on Jamil: slingshot stone at 2x and 0.8x hit chips.

## Latest (30 Nov 2026, late)
- **Zabulon** (hell's lieutenant, fight=15): real finale after August3 at Sunday mass (lore: docs/NOTES.md Story, "Zabulon, the real finale").
  Look: angel in Hell, black wings, two gold halo rings crossed low like a crown, always angry/furious, muscular, wavy jaw-length hair,
  no clothes (nothing shown), sickle. GPT art imported (img/bodies/Zabulon*, faces; re-import = import_all.py then
  fix_zabulon_fist.py, which mirrors GPT's backwards fist). Backdrop: GPT cathedral nave (img/bg/cathedral.png, CATH_BG in pixel.js).
  Fight (all Jamil's, values Claude's guesses to confirm in playtest): no armour (`noArmour`, straight to HP), takes ×0.75 (`take`),
  summon = Aisling-style portal of flaming stones (`stones`, STONES 5 × STONE_DMG 5), Undertow every 3rd of his turns (`tideEvery`),
  rage once at 25% HP (`RAGE_AT`, every foe, just before its turn; then it still moves): full HP back + fist smash of 30% of the board. HP 1200 / hit 4 untested.
  Open: Jamil's playtest; is 30% / ×0.75 right; font low-left may be cut off on his phone.
  Import tools need `pip install scipy` in a fresh container.
- **Script**: every voice and dialogue rule is in `docs/VOICES.md` (read it before writing any line). Three passes done (trim,
  Jamil's dispositions, elegant/subtle tone). No blood words at all (not even "bloody"); nobody genders Raphon; on-board text
  is Raphon's first-person thoughts ("Blocked.", "my ward"); multi-strike banners "Twice." / "Thrice." / "Four times.".
- Waiting on Jamil: Dask's and Morwen's long exposition runs (split into a second reply?), playtest of the new lines.

## Latest (1 Dec 2026)
- **Damage tally** (`?tally=0` off): per-match numbers (gold flesh, grey armour); the ×N plate is GONE (Jamil 4 Dec): the total rises
  at the board centre (TAL_RISE), then flies to the stage bottom as -N (grey if the whole move hit armour); best move recorded once in the win overlay (Prog.record, `p.bestMove`).
- **Remix sounds** rebuilt again 1 Dec (tools/music/foundry_sfx.py → audio/sfx_gpt; Jamil: synth was "MIDI-like, plinky, boopy"): only real
  Kenney foley, one material per gem (pop0-5: glass, plate, leather, coins, stone, pewter), shared stone-room reverb, tiered peaks,
  driven low band on big hits; cascades lean up 3.5%/step, no scale. Kenney Impact/RPG/Casino/Interface packs (Jamil uploaded the zips; only used clips copied into foley_src); 3 takes per gem. Plus gem = liquid plop (plop() sweeps a
  real soft impact; stand-in until Jamil records liquid). Drag shove: Sfx.nudge per cell crossed (Remix only).
  Next: Jamil records real material strikes on his phone → foley_src → remap in foundry_sfx.py.
- **Music**: every theme loops (`a.loop`); suite fight themes 128 bars (`ext` in make_suite.py: dev section + return);
  new themes Miguel 13, Zabulon 14, Grey Men 15 (moment themes now 16-19). Varro's theme 128 bars / 174 s (1 Dec: make_gothic2.py motif C development, make_breakcore2.py PLAN).
  make_suite needs `apt-get install fluidsynth fluid-soundfont-gm` + `pip install mido scipy`.
- **Isolde face**: Gemini sheet imported with tools/art/import_face_painted.py (import_face.py mis-masks painted skin).
- Options panel fits the stage and scrolls (Battle log row was cut off).
- Summons Jack + Andressa: one fixed portrait frame (#lackey.cameo, cameoArt in art.js) hanging under the summon bar, 23.89% of
  stage width, never over the foe's head; 86x67 portrait at half the foes' pixel size; Andressa shoots no arrow (gem takes a strike).
  Cameo (game.js) is THE summon frame, locked size/place; every summon but Vesper will move into it (Jamil), portraits face
  right, spells start in it and leave its right edge (Cameo.origin). GPT portraits imported: img/summons.png
  (tools/art/import_summons.py; 5 frames each: idle, breath, wind-up, strike, follow; Cameo.act(i), Cameo.jolt()). In the frame now:
  Mutt, the Grey Men's hounds, Dask's archers, Aisling's + Zabulon's portals (knives/stones fly from the frame to my HP bar on the
  fx canvas), Miguel's soldiers, Andressa, Jack (old Lorcan crop until a GPT redraw matching his model). Not in the frame: Vesper,
  Oren's wind (blows across the board), Harrow's wrist knife (GPT can't do the hand).
  Summon bar (Jamil): fills only from damage dealt to the foe (SUMMON_FILL .33 of HP+armour pool per bar, so 2-3 summons a fight),
  right to left toward the frame; foe matches, my Diamonds and cascades no longer touch it (only the Chapel Candle and the Pedlar's ware still do).
  HUD: Undying icon gone, ward = HP bar frame; keepsakes/tags stay stage bottom-left, gold+pouch bottom-right (Jamil: no extra row).
- **Sound-win rewards** (Jamil): one item per win, chosen in the scene (one reply = the foe's keepsake, the other = a potion;
  gold and next-fight boons unchanged). No auto keepsake (MILESTONE/KEEP_LINE gone). Chapel Candle and Vitriol now Pedlar wares (350).
  Before a split (Harrow, August, Isolde) each reply names one road only.

- **HD-2D light** (js/hd2d.js, all on for V2; `&v3=0` turns it off, remembered; Jamil 1 Dec: translucent light OK, "all the additions"):
  stage shadow + floor fog, per-scene light in SCENE (light source + tone, rays, glows, candles/fires on a flickering #hdGlow layer),
  rim light on the foe from the scene light (#foe canvas.comp.hdrim, rebuilt every 140 ms), motes, moment shaft from the scene light
  below the HUD (kills, fives, summons); board corner shade, pools under specials, five sweep. lowFx: no motes/rim, slow flicker.
  Gotcha: `.stage > :not(...)` rule forces relative/z1 on new stage children, hence `!important` on #hdLayer/#hdGlow/#hdFx.

- **Living portraits** (Jamil 1 Dec): every foe's strike is snapped key poses (pose.js snapTick: wind-up held, blow snaps in on the hit,
  follow-through, back to rest); `?tween` = the old swing. The blow leaves a red smear of forearm+blade afterimages along the path
  (Pose.smear, Comp.draw, SMEAR_MS/SMEAR_N, redTint in pixel.js). Jamil liked the red streak: "like a video game or anime".

- **Arm/body match** (Jamil 1 Dec: Harrow's arms "a different colour and stuck on"): tools/art/harmonize_arms.py. Harrow's sleeves
  re-shaded (light model + creases, quantile-matched to his shirt). Others got `--shift` only (each material moved along its ramp
  by the mean gap to the body: August, August3, Aisling forearm skin; Isolde, Gang leather; Miguel skin+leather). The full re-shade
  made the others blotchy: use it only for creased cloth. Re-running an arm import (regrip etc.) undoes this: run the tool again.

- **Elbow rule** (Jamil 1 Dec: "broken arm" look): the right elbow bends one way only. In every STRIKES/PERSONA pose, rF normalised
  to -180..180 must be >= 0 (0 = straight; ~ +-180 = fully folded is fine). Fixed: chop and reap blows, all slash keys, jab.

- **Grip + wrist** (Jamil 1 Dec, from a reference photo): a guarded weapon sits square across the fist (blade out of the thumb side,
  crossguard flat along the top of the fist), drawn at dir (4,1) in tools/art/regrip.py FIG and morwen_grip.py; never at a slant.
  The wrist is a joint: pixel.js WRIST (pivot at the top of the fist per foe; Lorcan and Aisling have none) turns the hand by
  Pose.cur.wr: 0 (square) at idle (Jamil 1 Dec; blades may run off stage), W_UP -45 at guard/wind-up (blade stands up like the photo), W_DOWN +15 on the blow, half on follow-through.
  Re-run order after any arm change: regrip.py, morwen_grip.py, then the harmonize_arms.py commands (Arm/body match above),
  then tools/art/clean_specks.py (removes the reddish magenta fringe imports leave on outlines; 518 cleared 1 Dec).
  Then `python3 tools/art/match_fists.py ramps.json Dask Isolde August3 Lorcan August` and `... Zabulon --to moon` (2 Dec: fist skin
  moved to the body's tone; grip.py cut every fist from one pale hand). Dask = GPT repaint (2 Dec): `GAPS=1 import_body.py
  art/raw/dask_body_armoured_gpt.png ramps.json Dask` + `tools/art/import_dask_gpt.py ramps.json` (base with painted arms trimmed, cloak as
  its own layer img/bodies/Dask_cloak.png, manifest `cloak`, dropped with his last piece); hurt/angry faces = `import_faces3.py Dask` (GPT, whole face area, his own colours only);
  his rig upper arms are still cloak cloth. (`bare` + strip_cloak.py = the cut-out route for foes without a separate cloak.)

## Slingshot (audit, 1 Dec 2026 late)
- Old bug: the stone flew up the screen and only the CURRENT piece or bare skin counted, so it passed through everything else
  (misses, landing on the first piece, carrying on to the hat). Now (Jamil): the pull sets how far up the stage it flies
  (slingLand: angle = direction, pull = distance, full pull ~80% up the stage), the aim draws a crosshair there (teal = armour,
  amber = body, grey = nothing) and the stone hits what is under it (slingHit: any intact piece front-most first, the face
  inside an intact helmet = the helmet, any other body pixel = "Body hit." 10 HP). Out-of-order pieces take the blast but
  stop at 1 (break order kept, fire() `only`); August's plates past the pauldrons ring off ("Unyielding."). Pierce ammo is dead code.
- Rule (Jamil 3 Dec): armour ALWAYS comes off in order, whatever hits it; out-of-order damage (slingshot) stops at 1. No current-piece marker on the
  figure (gold line and blue glow both rejected); the HUD armour row shows the current piece.

## Damage number colours (1 Dec 2026 late, Jamil)
- Every damage number wears its source's colour: my per-match numbers the gem kind's (DMG_TINT; armour numbers always plain grey
  ARM_COL, Jamil 4 Dec, crush on armour too), the flying total the kind's colour when one kind made the move (else gold), gauge blasts their gem's, sling body hits
  teal (SLING_COL), crush bronze (CRUSH_COL); damage to me by source (hitCol(label): foe blows red, arrows wood, eldritch violet,
  flaming stones fire, powder amber, wind ice, Punish gold, chains grey, Jack/wrist knife coral; dogs, poison, Vesper keep theirs).

## Board effects (2 Dec 2026)
- GPT sheet img/board_fx.png (tools/art/board_fx_gpt_prompt.txt -> art/raw/board_fx.png -> tools/art/import_board_fx.py; 6x6 of 48 art px,
  rows: cut tile, cut tip, cut scar, sea gust tile, spray burst, chain lash). game.js bfx()/bfxPlay()/drawBfxA(): Cross Slash
  (drawXslashArt: tips race up both diagonals from the bottom corners, wake, scar; Punish uses it too), wind (drawWindArt: gust bands
  at two speeds + a spray burst as each gem tears loose), chains lash in staggered (drawChains, then the spells row 18 lock). ?classic = old.
- Second sheet img/board_fx2.png (board_fx2_gpt_prompt.txt; `import_board_fx.py board_fx2`, which also turns the crow's stone
  HP green, Jamil): cleave counters show what they do (cleaveCounter: Harrow bottle, Vesper crow, Mutt dig, Isolde a sword cut),
  iced cleaves wear Aisling's frost (spells row 17) or August3's gold seal (cleaveWear, g.iceKind), Oren's powder blast fireball + 4
  blooms (bombTick), war-pick rock bursts per rubble gem (crackColumn), August3's bind = painted chain diagonals (drawBind).
  fxBusyUntil keeps the board redrawing while a board-drawn animation runs.
- Third sheet, player side, img/board_fx3.png (board_fx3_gpt_prompt.txt; `import_board_fx.py board_fx3`; the importer merges grid
  lines with 1-2 px gaps): Goblet power and five shatters crack each Diamond into black glass (in step with g.bAt), holy water
  splashes + steam, the draught's heal bloom on my HP bar (healBloom), the hourglass turns beside the Moves counter, Grow spreads a
  gold stone frame cell by cell (masonPick).
- Fourth sheet, the curses, img/board_fx4.png (board_fx4_gpt_prompt.txt; `import_board_fx.py board_fx4`; the importer ignores 1 px
  lines, which are art, not grid): August3's mirror turns the board edge to silvered glass (drawMirror), his "Don't move" opens a
  gold eye over the board (drawStill), Zabulon's Undertow streams a faint current the way the gems are pulled (drawTide, flipped).
- Audit (2 Dec): every effect fired in v2, ?classic and art=v1 with no errors before sheet 4 (scratchpad audit.js; rebuild if needed).

## Quick test URL params
`fight=N` (1 = Jack) · `gold=N` · `hp=N` · `relics=all` · `reset=1` · `noprelude` · `art=v1|v2` · `release` (hides the playtest Skip button: foe to 1 HP) · `notitle` · `five` (a ready five in a line beside 8 Diamonds: slide column 3's Square up one) · `noassist` (turns the secret assist off; the test tools pass it).
