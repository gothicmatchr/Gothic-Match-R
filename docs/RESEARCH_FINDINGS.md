# Match-3 research, V2 benchmark and balance findings (Claude, 30 Nov 2026)

For GPT and Claude. Everything Jamil and Claude studied on 30 Nov 2026: what makes match-3 games popular, how Gothic
Match R V2 compares, what Jamil decided, what was built, bot balance results, and what is still open.
Code references are to this repo at commit a471c2f. Read alongside `CLAUDE.md` and `AGENTS.md`.

## 1. What the research says

Sources are listed in section 9. Player sentiment came from app-store review studies, Steam, itch.io and game forums
(Reddit pages could not be read directly).

### Market (2025–2026)
- Match-3 in-app revenue is flat at just under $5B a year since 2023; monthly downloads fell from ~90M to ~70M (AppMagic).
- H1 2026: about $2.5B IAP, 392M downloads. Leaders: Royal Match, Candy Crush Saga, Royal Kingdom.
- Of 120 new match-3 releases in H1 2026, none reached $100K/month (one Gardenscapes regional version aside).
- Growth in puzzle is in sort, screw and block puzzles, not match-3. Standing out needs a distinct theme and polish.

### Why the core loop works
- Match-3 mixes luck and skill: a stuck player blames bad luck, a winner credits their own skill (Torulf Jernström,
  PocketGamer.biz). Pure logic puzzles make stuck players feel less clever.
- Cascades let one move turn a session around; a win can come on the last move.
- The engine controls which pieces fall, so top games tune difficulty per player. Naavik says Royal Match difficulty is
  "almost certainly algorithmically tuned" to leave players one or two moves short.
- Weaknesses of the loop (Jernström): nothing permanent is built, no upgradable stats, most games look alike.
- Good day-7 retention for match-3 is above 20% (GameAnalytics).

### Gameplay lessons (mostly Royal Match)
- Speed and agency win: input during cascades, short power-up animations, ~25 moves per level, goal screen skipped on
  retry, free automatic shuffle, timed blockers always open on the last move.
- Special pieces: power follows rarity (Light Ball > TNT > Rocket > Propeller). Propellers retarget mid-flight; no wasted
  hits. Keep the power ranking obvious (the propeller's "super" role confused players).
- Junction matches (two lines crossing) earning a special, and wild-card tiles, are rare and add variety (Six Match).
- HuniePop's drag-any-distance movement is its most praised feature; players expect drag-to-swap by default.

### Level design and difficulty (King, Gamigion)
- "Complexity staircase": simple blockers early, complex ones later; a new blocker only if it behaves differently.
- A blocker should look like what it does. Mix new and familiar elements. A hard level is often followed by an easier one.
- Bots estimate pass rates, but human playtesting decides how a level feels.
- Royal Match puts a no-goal bonus level every 10 levels as a breather.

### Game feel, art and readability
- Short, eased animations; cascades played in sequence; invalid moves bounce back; sound synced to each clear; haptics.
- Pieces must read instantly: large, distinct in shape as well as colour ("dual coding"). ~1 in 12 men are colour-blind.
- Art also sells the meta layer (new palette and lighting per scene).

### Meta and live events
- Success formula: a fun core plus a metagame with a clean sense of progression (story, renovation, RPG, PvP).
- Dense live events are now the baseline in free-to-play (not relevant to Gothic Match R: I Remember Your Name's premium-style design).

### What players complain about (Unstar study of 1–3 star reviews of the top five match-3 games, June 2026)
| Complaint | Share of negative reviews |
| --- | --- |
| Ads showing gameplay the game lacks | 23% |
| Difficulty spikes engineered to sell boosters ("one move short") | 21% |
| Lives and energy gates | 16% |
| Ad overload, crashes after reward ads | 15% |
| Lost progress and failed sync (rated most damaging) | 13% |
- 84% of puzzle players say they play to relax (Mistplay, cited by Naavik).

### Premium/indie match-3 players rate highly
HuniePop (free drag movement, tactical), Spirit Swap: Lofi Beats to Match-3 To (lofi soundtrack praised, "Chill"
difficulty recommended to newcomers, Very Positive on Steam), You Must Build A Boat, Puzzle Quest, Gems of War.
Common thread: a second layer (RPG, story, dating sim, music) gives the matches a purpose.

### Dynamic difficulty evidence
- EA: dynamic difficulty adjustment gave up to 9% more engagement with neutral effect on monetisation.
- Columbia field study (~300,000 players, 12 weeks): lowering difficulty increased engagement and long-term retention.
- Risk: "feels rigged" reviews when tuning is noticeable or tied to selling boosters.

## 2. Benchmark of V2 against the research (commit fb3be68)

19 match, 4 partly, 2 gaps, 1 different by design (26 points).

| Finding | V2 | Verdict |
| --- | --- | --- |
| Drag movement | Slide any distance; snap back if no match | Matches |
| Free automatic shuffle | Yes | Matches |
| Never make players wait | Board takes input only when settled; enemy turn: 1.2 s `ENEMY_PAUSE`, then 0.7 s lift + 1.1 s slide + 0.5 s hold (`enemyTick`) before its pops; `READ` 1.4 s before specials (deliberate) | Gap |
| Own silhouette per piece | Six shapes (goblet replaced the star) | Matches |
| Colour-blind safe | Shapes carry it; garnet Goblet vs emerald Plus (red–green) and obsidian Diamond vs amethyst Square unchecked | Partly |
| Large readable pieces | 7×7, continuous stone board | Matches |
| Fewer colours = more cascades | 6 types, each tied to a chalice or rule | Different by design |
| Power follows rarity | Cleave < Slingshot < Crush | Matches |
| Junction matches earn a special | L/T makes a Slingshot | Matches |
| Cascades readable and rewarded | ×N badge, multipliers, multi-strike counter, delayed impact | Matches |
| Juice | Foley, local shakes, gem springs, armour smash, killing blow | Matches |
| Weak-phone option | Auto low-effects | Matches |
| Elements look like what they do | Visual signposting rule | Matches |
| Clear goal from fight 1 | Preludes; Jack softened; no mechanic tutorial; untested on new players | Partly |
| Difficulty alternates, breathers | 11-stop route, grey men filler | Matches |
| Selectable difficulty | None (Dark Lantern keepsake only) | Partly |
| Fair losses | 45 HP turn cap; first loss per journey = cheat death retry; second loss ends the journey (gold, satchel, keepsakes lost) | Matches |
| No lives timers | None, but one retry per journey | Matches |
| No ads / no pay pressure | None | Matches |
| Progress is safe | Fight index wasn't saved; reload went to fight 1 | Gap (fixed, see 4) |
| Second layer | Story, 13 foes, branching route, journal | Matches |
| Something permanent | Keepsakes end with the journey (by design) | Partly |
| Audio identity, sound settings | 11 tracks, per-enemy themes, Original/Remix | Matches |
| Simulated playtesting | Balance, stress, perf tools | Matches |

## 3. Luck vs skill: how V2 handles "unlucky when you lose, skilful when you win"

- Wins are credited to the player, including lucky cascades (×N badge, "Second strike!" banners). Matches the strategy.
- Losses mostly read as the player's fault or the enemy's skill, not bad luck:
  timing tests (cleave ring, Crush meter, slingshot) make fizzles clearly the player's mistake;
  `bestEnemyMove` searches every slide and takes the best (tiny random tiebreak);
  enemy specials are telegraphed (READ pause, summon warning, prelude) and the ward blocks most.
- Before 30 Nov there was no hidden tuning (uniform `rnd()` refills) and the defeat screen didn't show how close you came.
- Luck that exists: random refills, enemy cascades, chance specials (Oren bomb 20%, August Cross Slash 60%,
  Lorcan rubble 35%, Aisling freeze 35%, mirror 30%).

## 4. Jamil's decisions and what Claude built (pushed 30 Nov 2026, commit ad703a2)

Jamil's calls: show how close a defeat was (yes); name the bad luck (yes); open mercy such as a ward on retry (**no**);
secret on-the-fly difficulty tuning (**yes**, to protect the player's fun). Claude chose help-only and active in any fight
(Jamil didn't answer those two questions; easy to change).

1. **Resume journeys.** `Prog.at()` (progress.js) saves the next route stop after each win and on Next battle. A fresh load
   with a journey in progress opens the title on Continue (shows foe · journal date) and New journey (two taps).
   Closed on the route map: Continue shows the map again. Test params (`?fight`, `?notitle`, `?noprelude`) start fresh.
   A fight in progress restarts from its prelude (mid-fight state isn't saved). Cloud/backup save not built yet.
2. **Defeat screen** (`howClose()` in game.js): foe HP bar, HP and armour left, plus "Bad luck: …" when an enemy
   cascade (×N), Oren's powder keg or August's Cross Slash landed the deciding blow (`killBy` set in `hurtMe`).
3. **Secret assist** (game.js `assist`, `assistTarget`, `assistStep`, `refillGem`, `assisted`; config.js `ASSIST_*`).
   Target rises when you are behind the foe by more than `ASSIST_GAP` (foe HP 60% + armour 40% vs your HP), +0.25 after an
   enemy turn of `ASSIST_HEAVY`+ damage, +0.2 on a retried fight; eases by `ASSIST_EASE` each of your turns, max
   `ASSIST_MAX` 0.6. Levers only through luck: Diamond refills rerolled (assist×50%), current piece's weak gem in refills
   (assist×12%), foe takes its 2nd/3rd best move (assist×`ASSIST_MISJUDGE`), chance specials ×(1−assist/2).
   Never touches damage, HP, caps or timing windows. Off in the finale and with `?noassist`. Raw battle log shows it.
   Verified at full assist: ~37% fewer Diamonds and ~48% more of the weak gem in refills.
4. **Tools.** balance.js, stress.py and perf.js pass `?noassist`; `ASSIST=1 node tools/tests/balance.js N` leaves it on.

## 5. Bot balance results (BOT=human, Jamil's style; 30 Nov 2026)

Caveat: the simulator is **not repeatable** (the same August3 seed gave a win and a loss), so small samples are noisy.
Assist-off and assist-on batches were 3 battles per enemy each; neither showed a measurable assist effect
(3 vs 2 losses outside the finale; average turns 18.0 off vs 17.5 on). Grey men (Gang) and Miguel aren't in the simulator.

Combined 6 battles per enemy:

| Stop | Enemy | Wins | Avg turns | Avg lowest HP | Avg damage taken | Runs under 20 HP |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Jack | 6/6 | 12.0 | 52 | 54 | 0 |
| 2 | Harrow | 5/6 | 16.8 | 38 | 124 | 1 |
| 3/5 | Varro | 6/6 | 16.8 | 48 | 106 | 0 |
| 3/5 | Morwen | 6/6 | 13.5 | 49 | 82 | 0 |
| 4 | August | 6/6 | 16.3 | 43 | 118 | 0 |
| 5 | Oren | 6/6 | 18.7 | 29 | 118 | 3 |
| 6 | Dask | 6/6 | 16.3 | 42 | 113 | 1 |
| 8 | August2 | 6/6 | 18.0 | 25 | 175 | 2 |
| 9 | Isolde | 5/6 | 18.8 | 34 | 139 | 2 |
| 10 | Lorcan | 5/6 | 24.2 | 32 | 148 | 2 |
| 11 | Aisling | 4/6 | 23.8 | 19 | 177 | 3 |
| 12 | August3 | 3/6 | 31.3 | 10 | 252 | 4 (can't really lose: Rise Again) |

### Tuning leads (not yet confirmed; no numbers changed)
- Possibly overtuned: **Harrow** (stop 2 hurts more than stops 3–4), **Oren** (hardest mid-route; half his runs end under
  20 HP; fork 2 choice swings difficulty a lot), **August2** (blows reach the 45 HP cap; more damage than stops 9–10).
- Possibly undertuned: **Morwen** (easiest after Jack, clearly below fork partner Varro and stop-5 rival Oren),
  **Dask** (plays like a mid-route fight, easier than Oren before him).
- About right: Jack (opener), Isolde → Lorcan → Aisling rising, finale.
- Next step agreed with Jamil: not yet (asked again 30 Nov: skip for now). When asked, run ~10 assist-off battles each for Harrow, Morwen, Varro, Oren, Dask
  (`BOT=human FOE=<index> node tools/tests/balance.js 10`, FOES index: Jack 0, Harrow 1, Varro 2, August 3, Morwen 4,
  Oren 5, Dask 6) before changing any values. To judge the assist: ~10 per enemy each way, comparing only fights where it
  switched on.

### Sound-win audit (BOT=human, assist off, 1 Dec 2026)
Sound wins / all wins (10 battles each for stops 1-6 and August2, 8 for the rest; not repeatable, so rough):
Jack 2/10, Harrow 10/10, Varro 10/10, Morwen 2/9, August 0/10 and August2 0/7 (impossible: unbreak), Oren 7/10, Dask 5/8,
Lorcan 4/7, Isolde 4/7, Aisling 6/6, August3 4/4, Grey Men 3/8, Miguel 8/8, Zabulon always (noArmour).
- Cause: matches hit the current piece and HP at once, so low-HP foes (Jack, Morwen) fall in 7-14 turns with the cuirass on.
- Mid-route keepsakes are a coin flip (57-70%); Dask's 63% gates the Miguel route. The bot does not aim at armour.
- Fix not chosen (Jamil: log only). Levers: cap HP damage while armour stands, or tougher armour on the easy foes.

## 6. Still open
1. **Enemy turn length.** DONE 30 Nov (Jamil: trim): `ENEMY_PAUSE` .6, lift/slide/hold .4/.7/.3, READ kept. Was: Options to propose to Jamil before coding (keep `READ`): trim `ENEMY_PAUSE` 1.2 s and the
   0.7/1.1/0.5 s lift-slide-hold in `enemyTick`, or tap to fast-forward the slide.
2. **Gentler option.** DONE 30 Nov: Options > Mode, Story mode (`STORYMODE`, every blow ×`STORY_DMG` .75, marked in the battle log). Was: No difficulty setting; the assist may cover part of this. Ask Jamil.
3. **Onboarding test.** Watch 3–5 first-time players through Poor Jack (armour order/weakness, chalices, cleave).
4. **Colour check.** DONE 30 Nov: Square lightened one ramp step (Shield/Square blurred for protan/deutan); Plus/Goblet and Coin/Goblet stay close in colour but differ in shape. Was: Simulate the gem sheet under protanopia/deuteranopia/tritanopia; Goblet vs Plus first.
5. **Cloud/backup save** for Capacitor (Android Auto Backup or Play Games saved games) before launch.
6. Defeat screen fits 393×780; check smaller phones.

## 7. Working notes for whoever picks this up
- Ask Jamil before changing gameplay rules or balance values; he decides from playtests.
- Commit, push to main, report the test link; add a dated line to the AGENTS.md log.
- No blood, Play compliance, weak-phone rules, visual signposting over text (see CLAUDE.md).

## 8. Where the fuller write-up lives
Jamil's Claude doc "What Makes Match-3 Games Popular: Research Notes" holds the same research with full citations.

## 9. Sources
- Naavik, Why Dream Games' success is a challenge to replicate: https://naavik.co/digest/why-dream-games-success-is-a-challenge-to-replicate/
- Naavik, Royal Match, finding success through iteration: https://naavik.co/digest/royal-match-finding-success-through-iteration/
- ironSource LevelUp, Design Deep Dive: Royal Match: https://medium.com/ironsource-levelup/design-deep-dive-02-royal-match-948f7af96f04
- Ekin Melis Sezer, Game Analysis of Royal Match: https://medium.com/@ekinmelissezer/game-analysis-for-royal-match-and-toon-blast-9c4bff8ef48b
- Gamigion, Match-3 level design principles: https://www.gamigion.com/match-3-level-design-principles/
- PocketGamer.biz, Crafting Candy Crush's difficulty: https://www.pocketgamer.biz/crafting-candy-crushs-difficulty-blockers-level-design-ai-and-the-complexity-staircase
- PocketGamer.biz, Chain reaction of luck: https://www.pocketgamer.biz/chain-reaction-of-luck/
- MobileGamer.biz, Royal Kingdom analysis: https://mobilegamer.biz/as-royal-match-blazes-past-1bn-can-dream-games-repeat-the-trick-with-royal-kingdom/
- Game Developer, Six Match postmortem: https://gamedeveloper.com/design/six-match-or-how-i-learned-to-stop-worrying-and-finish-the-game
- AppMagic, Casual Games Report H1 2026: https://appmagic.rocks/blog/casual-report-H12026
- AppMagic, Casual Puzzles in 2026: https://appmagic.rocks/blog/puzzles-in-2026
- GameAnalytics, Match-3 metrics guide: https://www.gameanalytics.com/blog/match-3-games-metrics-guide
- Unstar, 1–3 star review analysis: https://unstar.app/vi/blog/candy-crush-royal-match-gardenscapes-homescapes-toon-blast-puzzle-games-ranked-2026
- Affogata, Match-3 sentiment benchmarks: https://www.affogata.com/benchmarks/match-3/
- Giant Bomb, HuniePop: https://www.giantbomb.com/wd/3030-48497/
- PC Gamer, Spirit Swap: https://www.pcgamer.com/games/puzzle/spirit-swap-lofi-beats-to-match-3-to-is-a-chill-haven-where-problems-melt-away
- EA, Dynamic Difficulty Adjustment for Maximized Engagement: https://archives.iw3c2.org/www2017/proceedings/companion/p465.pdf
- Columbia Business School, Easier games, more revenue: https://business.columbia.edu/research-brief/digital-future/easier-games-more-revenue

## Sound-beating rates after the redesigns (4 Dec 2026, bots, 8 fights per foe)
Human-style / armour bot: Morwen 29/29, Dask 57/38, Oren 88/0, Lorcan 88/33, Jack 86/63 (stripped at any point counts), Keller 100/38,
Isolde 100/63, Harrow/Varro/Aisling/Grey Men/Miguel 88-100/100. All 87% / 65%. Keepsakes swapped (Jamil): Morwen -> Vitriol (S), Keller -> Chapel Candle (A).
ARMOUR_WEAK kept at 2 (2.5 gave only +2-5 points).

## Keepsakes and gold (Jamil 4 Dec 2026)
- Story keepsakes (5): Dark Lantern (Jack), Pocket Revolver (Kostya), Mail Coif + Vial of Eldritch Liquid (Dask, was Miguel's Main-Gauche; id `gauche`), Powder Horn (Miguel, was the grey men's).
- Long Night only (`night:1` in RELICS): Jerkin, Vitriol, Chapel Candle, Hip Flask, Medicine Chest, Transmuting Salt, Harrow's Marker. In the story their reply gives `fx.day` (gold, Aisling a draught) and its lines were rewritten (the Long Night shows no lines).
- Gold (human bot, purse 400 carried, 6 fights each): fight net ≈ Jack 59, Harrow 127, Keller 57, Kostya 41, Morwen 84, August 79, Oren 84, Dask 69 → ~540 Jack to Dask.
  Scene gold before Dask raised so a sound winner who always takes gold has ~1,100-1,150 at Dask's boat (960): room for one draught, not for potions every stop.
  Plain wins: Jack 20, Harrow/Keller/Kostya/Morwen 25, Oren 30, Dask 40.

## Benchmark 2: against premium puzzle games on the store today (Claude, 4 Dec 2026)
Comparators (paid, no ads/IAP): Balatro ($10, replay king), Monument Valley ($4, cohesive craft), Baba Is You ($7, depth),
Cut the Rope Remastered (one-off, 3 Dec 2026), 10000000 / You Must Build A Boat ($3, match-3 RPG that ends), Ticket to Earth
($5, story + tactics match-3), Titanium Court (PC 2026 match-3 roguelite; critics: writing lifts it, the match-3 "can drag",
"you need to love match-three"), Spirit Swap (lofi + Chill difficulty). Price band for "complete" premium games: $5-10;
free opening + one unlock purchase is now common.

| Area | Premium bar | Gothic Match R: I Remember Your Name now | Verdict |
| --- | --- | --- | --- |
| Board, gems, feel | Cut the Rope / Balatro readable juice | Flurry rail, final blow, foley, gem materials | At bar |
| Audio | Spirit Swap | Own theme per foe, looping suite | At bar |
| Character art | Monument Valley: one hand, one style | Whole GPT frames for all 15, each with its own fix scripts; not yet seen side by side on the phone | Near: needs a roster consistency pass |
| Readability of systems | Baba: one rule at a time | 6 gems, cleave/cross/sling/crush, 4 powers, ward, keepsakes, boons, per-foe counters; staggered by LEARN_AT | Unknown: no new-player test yet (biggest risk) |
| Pace | Titanium Court's critique: fights drag | Holds trimmed 2 Dec; fight length not measured on phone | Measure (turns + minutes per fight) |
| Writing | Titanium Court: writing sells it | VOICES pass done; 4 open contradictions (Miguel's journal, Morwen "not aged", Zabulon "him", Aisling silk) | Near: fix the four |
| Length/replay | Balatro: hundreds of runs | 13 fights, branches, secrets, Long Night (par = guesses), no gallery | Gap: replay unproven |
| Difficulty options | Spirit Swap Chill mode | Story mode (x0.75), secret assist | At bar |
| Fair, no pressure | pay once, no timers | Offline, no ads/IAP, resume, fight save | At bar |
| Store package | trailer, screenshots, tablets | No Android build, screenshots, trailer; tablet/foldable rules (Aug 2027) | Gap |
| Weak phones | runs anywhere | ~19 canvases/frame, untested on Mali | Unknown |

Order of work (Claude's recommendation): (1) new-player test, 3-5 people, watch silently; (2) measure fight minutes/turns
and cut anything over ~6 min; (3) roster consistency sheet (all 15 idle frames side by side at phone scale); (4) fix the four
script contradictions; (5) replay: measure Long Night par, build the gallery; (6) Android build + weak-phone test +
store pack (trailer, foldable screenshots); decide price (~$4.99-6.99) or free opening (Jack-August) + one unlock.
**Decided (Jamil 5 Dec 2026): free opening (Jack to August) + one unlock** (non-consumable `full_game`, ~$4.99; gate when the road
leaves August; plan in docs/NOTES.md pre-launch checklist).
