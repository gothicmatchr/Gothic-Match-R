// Gothic Match R: I Remember Your Name: game settings and balance values. Tune numbers here.
// Saved data moved from the old name's keys (gemslide-*) to gothicmatchr-*, once, keeping players' gold and settings.
try{for(const k of['gold','best','vol','music']){const o=localStorage.getItem('gemslide-'+k);if(o!==null){if(localStorage.getItem('gothicmatchr-'+k)===null)localStorage.setItem('gothicmatchr-'+k,o);localStorage.removeItem('gemslide-'+k)}}}catch(e){}
// Save format version (5 Dec): bump SAVE_VER when a release changes the shape of any gothicmatchr-* save, and add a step to
// SAVE_MIG[old version] that converts it. On any bump the mid-fight save is dropped (its many per-fight vars are not migrated):
// the player restarts that fight, never a broken one.
const GAME_VERSION='0.9.0';  // the store version (versionName in the Android build must match; see docs/RELEASE.md), shown on the title
const SAVE_VER=1,SAVE_MIG={0:()=>{}};
try{const v=+localStorage.getItem('gothicmatchr-ver')||0;if(v<SAVE_VER){for(let i=v;i<SAVE_VER;i++)try{(SAVE_MIG[i]||(()=>{}))()}catch(e){}
  if(v>0)localStorage.removeItem('gothicmatchr-fight');localStorage.setItem('gothicmatchr-ver',SAVE_VER)}}catch(e){}
// Board: N x N grid. Gem types: 0 Diamond (enemy), 1 Shield, 2 Plus (heal), 3 Coin, 4 Square, 5 Star. SP = force gem, SL = slingshot gem.
const TEST_SLINGS=false;// testing: start each battle with 3 slingshot gems
const N=7,TYPES=6,SP=6,SL=7,CR=8,POP=0.5,MAXHP=100,EVERY=3,DMG=2.5,RED=0,GREEN=2,COIN=3,STAR=5,COIN_GOLD=1,ATK=[1,3,4,5];
const COLORS=[['#7a6090','#4e3862','#2a1a38'],['#8fd3ff','#1f7ae0','#0e3f86'],['#9df2a8','#21b34a','#0d6428'],['#ffe58a','#f5a623','#9a5b06'],['#d9a8ff','#8b3ee0','#4b1586'],['#ffb3d9','#ff4fa0','#a0105a']];
// chalice caps were raised ~40% (Jamil: they filled too quickly); each chalice heals BUCKET_HEAL of max HP when fired
const BUCKET_HEAL=.06;  // halved (Jamil, playtest: potions should matter)
const STEAL_PER_COIN=3;
const HENCH_HITS=2,HENCH_DMG=8,RIPOSTE_DMG=4,BOAT_PRICE=960;  // Miguel (Jamil 3 Dec): his men strike twice (his summon is his damage); his rapier ripostes whenever you fire a chalice; Dask's boat to the island  // gold an enemy steals per coin it matches (Jamil: gold should be scarcer)
// chalice caps (Jamil): gems of that kind to fill ~ cap/pts: Shield ~18, Coin ~15, Granite (Square) ~31, Goblet (Star) ~15
const GEMS=[
 {n:'Diamond',pts:10},
 {n:'Shield',pts:12,cap:216,atk:'Shield blast',dmg:22,fx:'22 armour damage'},
 {n:'Plus',pts:8},
 {n:'Coin',pts:15,cap:230,atk:'Coin blast',dmg:27,fx:'3 hits of 9 armour damage'},
 {n:'Square',pts:20,cap:620,atk:'Square blast',dmg:33,fx:'33 armour damage'},
 {n:'Star',pts:25,cap:385,atk:'Star blast',dmg:40,fx:'40 armour damage'}];
// Items (Jamil: scarce): bought only from the merchant between fights (price p, raised 1.5x); none for sale mid-fight.
// Carried in a satchel of SATCHEL slots; using one is a free action on your turn.
const ITEMS={draught:{n:'Healing draught',p:105,d:'Restores 35 HP'},glass:{n:'Hourglass',p:120,d:'The enemy waits one more turn'},
  holy:{n:'Holy water',p:150,d:'Every diamond on the board shatters'},hammer:{n:'Warhammer',p:225,d:'A Crush gem drops onto the board'}};
const SATCHEL=2,  // two slots, one of each kind (Jamil)
 EMERGENCY_MULT=2,DRAUGHT_HP=35;
// Crush gem: made by the 3rd perfect force hit in a row (one per chain); cuts the current armour piece by this share of its
// total (perfect release / outside the band / overshoot). Its ring charges at force-chain stage CRUSH_STAGE speed.
const CRUSH_CUT={perfect:1,weak:.6,fizzle:.25},CRUSH_STAGE=3;  // a perfect Crush knocks the piece clean off
// Gem matches hit the current armour piece as well as HP: each gem deals DMG x ARMOUR_HIT to it (x chain multiplier),
// x ARMOUR_WEAK if it is the piece's weakness, x ARMOUR_RESIST if resisted. Coin gems hit armour too (no HP damage).
// Overflow carries on to the next piece. Plus (heal) and enemy diamond gems never hit armour.
// A weak 3-gem match takes ~20% of a 110 piece (5 of them break the shoulders; chains do it faster).
const ARMOUR_HIT=.6,ARMOUR_WEAK=2,ARMOUR_RESIST=.5;  // ARMOUR_WEAK was 3: armour came off every foe in average play (Jamil, 30 Nov 2026)
// Slingshot hits fire the piece's weak blast at this multiple (two good hits usually break a piece).
const SLING_WEAK=2.2;
const ARCHER_MISS=.3,ARCHER_AGAIN_AT=.4,ARCHER_DMG=14;  // Varro under 40% HP: Andressa's second arrow hits my HP bar (x1.3 = 18)
const MOCK_CHANCE=.5,MOCK_MAX=2,MOCK_HEAL=.3;  // August2: at 25% HP or below, a chance he heals you this much of your max HP and mocks you (at most twice)
const CRACK_CHANCE=.35,CRACK_N=4;  // Jack Lorcan's war pick: chance per move, and how many gems in a column turn to rubble  // Varro's Andressa, shooting at your fourth cleave gem, misses this often and hits the gem beside it
const SLING_BUFF=.15,SLING_BUFF_MAX=3;  // one slingshot on the board at a time (Jamil): another L/T instead makes it 15% stronger, up to 3 times
const SLING_SKIN=10;  // a slingshot bolt on bare skin: 10 HP (it no longer drains the summon bar: Jamil, Dec 2026)
// Crush aim (golf style): hold the Crush gem and a marker sweeps across a meter while you hold; let go to stop it.
// CRUSH_SWEEP = seconds for one pass, CRUSH_ZONE = width of the gold zone (share of the meter), CRUSH_NEAR = the band
// either side of it that still counts as a weak blow. Anywhere else is a glancing blow (CRUSH_CUT.fizzle).
const CRUSH_SWEEP=.75,CRUSH_ZONE=.14,CRUSH_NEAR=.12;
// Damage to the enemy (HP + armour) shows as strikes on his body and armour: one strike per STRIKE_HP (a basic 3-gem
// match ~10 = one strike; big cascades ~60-100 = 6-10), at most STRIKE_MAX, STRIKE_GAP seconds apart.
const STRIKE_HP=10,STRIKE_MAX=10,STRIKE_GAP=.045;
// Delayed impact: a move's strikes are held while he stands for a beat (small glints mark where each blow will land),
// then they all go off in a rapid burst. They erupt STRIKE_DELAY s after the last damage of the move (cascades keep
// adding), but never later than STRIKE_WAIT_MAX s after the first. Armour they break smashes off after the last blow.
const STRIKE_DELAY=.6,STRIKE_WAIT_MAX=1.2;  // 3 Dec: was 1.6 (+1.2 during a refill); held hit sparkles read as lingering
// timing pass (1 Dec 2026): a gold spark leaves each match as it bursts (WISP_LAG) and flies WISP_FLY s to its mark on the foe;
// the blows erupt once every mark has sat MARK_BEAT s. Bar ghosts hold GHOST_HOLD s after the last hit; the win waits KILL_HOLD s
// after the killing blow; toasts stay ~60 ms a letter (TOAST_CH) between TOAST_MIN and TOAST_MAX ms.
const DUST_G=30,DUST_N=.65,TAL_FLOAT=.75,KROW_Y=-.1,WISP_LAG=.35,WISP_FLY=.3,MARK_BEAT=.15,GHOST_HOLD=.7,KILL_HOLD=1.15,TOAST_CH=60,TOAST_MIN=1100,TOAST_MAX=2400;
// Matching this many different kinds of gem in one move makes it a free move (the enemy's counter doesn't go down).
// 2 made fights ~30% easier in balance runs; 3 keeps it a rarer reward.
const FREE_KINDS=3;
// The enemy's Summon/Power bar pulses as a warning once it is this full.
const SUMMON_WARN=.75;
// Summon bar (Jamil, Dec 2026): it fills only as the foe takes damage (armour or HP); dealing SUMMON_FILL of the foe's whole
// pool (HP + armour at the start of the fight) fills it once, so a fight sees a summon 2-3 times. They call for help because they need it.
const SUMMON_FILL=.33;
// Force gem charge: hold time to start, full charge seconds, perfect window size, chain strike limits (a perfect cleave cuts Diamonds without a burn).
// Perfect cleave: the current armour piece loses FORCE_CUT[0]..FORCE_CUT[1] % of its strength (+4% per chain link);
// any excess carries to the next piece. (Was 12-16% off every piece at once: too strong with cascades.)
const FORCE_CUT=[20,26];  // was 24-32 (playtest: cleaves a bit strong)
// BRUTAL BLOW (the CHAIN_MAX-th perfect Cleave in a row): a big visual moment only (was MAX CHAIN: armour torn off + gold); the chain then resets
const CHAIN_MAX=5,CHAIN_SPEEDUP=.06,HOLD=.28,CHARGE=1.6,VR=3.4,PERFECT=.08;
// Falling gems: gravity (cells/s^2), top speed (cells/s), bounce kept on landing (0-1).
const FALL_G=30,FALL_MAX=13,FALL_BOUNCE=.28;
// Most moves the enemy's counter can be delayed to. Raise later to allow stacking delays.
const MAX_TURNS=EVERY;
// The enemy always acts after at most this many of your turns, whatever delays you stack.
const QUIET_MAX=4;
// Cascade chains multiply damage (x2, x3...). The enemy's chain multiplier stops at this.
const FOE_CHAIN_MAX=2;
// Most HP one enemy turn can take (multi-strikes and chains included), so no turn ends a battle out of nowhere.
const TURN_CAP=45;
// 3-turn rhythm (Jamil: room to set up cleave chains). Enemy blows scale by FOE_DMG to keep the old difficulty (tuned by sim).
// A cleave gem left unused for CLEAVE_LIFE of your turns cracks into an ordinary gem (hairline cracks on its last turn).
// CRUSH_BARE: a crush on a foe with no armour left deals this share of the last piece's durability (was 1: 170 to Harrow).
// RAGE_READ: seconds between the rage line and the board tearing up.
// READ: seconds every enemy declaration stays up before its action fires (Jamil: time to read it first).
const CRUSH_BARE=.4,RAGE_READ=1.6,READ=1.05,PUNISH_DMG=4;  // PUNISH_DMG: each of Punish's first three cuts (the last cuts twice as deep)
const FOE_DMG=(typeof window!=="undefined"&&window.__FD)||1.3,CLEAVE_LIFE=4;  // __FD: the balance sim tries other values
// An enemy blow this big gets the heavy slam, hit-stop and a triumphant shout (once per enemy turn).
const BIG_HIT=18;
// Pacing trim (Jamil 2 Dec, flowchart 6: waiting must never read as lag): READ 1.4->1.05 (summon/spell wind-up), RAGE_READ 2->1.6,
// GHOST_HOLD .9->.7, KILL_HOLD 1.5->1.15, enemy slide/hold .7/.3->.55/.25 (game.js enemyTick).
const ENEMY_PAUSE=.4;  // was 1.2, then .6 (Jamil 30 Nov); .4 since 1 Dec: the foe now also waits for the tally to land, which is its own beat
// Story mode (Options, Jamil): every blow you take is 25% lighter; remembered on the device, marked in the battle log
const STORY_DMG=.75;let STORYMODE=false;try{STORYMODE=localStorage.getItem('gothicmatchr-story')==='1'}catch(e){}
// The Long Night (score mode): on while gothicmatchr-night holds a run; Story mode and the secret assist are off in it
let NIGHT_ON=false;try{NIGHT_ON=!!(JSON.parse(localStorage.getItem('gothicmatchr-night')||'null')||{}).on}catch(e){}
const NIGHT_HEAL=.2,NIGHT_SECRET=1.5,MEND_HP=15,MEND_P=50,MEND_STEP=35;  // MEND_*: the Pale Pedlar's mending in the Long Night (+15 HP for 50 gold, 35 dearer each time that night; Jamil 4 Dec)
   // HP healed between fights (of max); Miguel and Lorcan's wins x1.5
const NIGHT_PAR=[10,12,14,16,14,16,16,14,16,16,18,20,22];  // par turns per route stop: first guesses, to measure with the bot
const storyD=d=>STORYMODE&&!NIGHT_ON?Math.round(d*STORY_DMG):d;
const START_DIAMONDS=5;
const DIAMOND_CAP=9;  // refills bring no new Diamond while this many sit on the board (Jamil 1 Dec: the diamond glut)
// The cap rises along the road (Jamil 1 Dec: subtly harder): early boards stay clean, late boards crowd unless cleared
// (perfect cleaves, Grow, fives). Per foe so fight=N tests match the journey; fork foes take the middle of their stops.
const DIAMOND_CAPS={Jack:7,Harrow:7,Varro:8,Morwen:8,August:9,Oren:9,Dask:10,Miguel:10,August2:10,Isolde:11,Gang:11,Lorcan:11,Aisling:12,August3:12,Zabulon:12};
const diaCap=()=>foe&&DIAMOND_CAPS[foe.key]||DIAMOND_CAP;
const STOOL_DMG=18;  // Harrow's thrown stool (his summon; was a wrist knife 2 x 9)
const DIA_FLY_DMG=2,DIA_FLY_T=.5,SMASH_CHANCE=.25,SHOVE_CHANCE=.3;  // SHOVE_CHANCE: Keller's 'go away' row shove (Jamil 4 Dec), rolled with the smash, never both
  // Kell (Jamil 2 Dec): his summon flings every Diamond at my HP bar; now and then his club smashes a 3x3 for no one's gain
const BOMB_CHANCE=.2,BOMB_FALL=.35,BOMB_FUSE=.7,BOMB_DMG=12,WIND_N=7,WIND_DMG=14;  // Captain Oren: black powder (per move), the cold wind (his summon)
const TIDE_MOVES=3;  // Zabulon's Undertow: your moves with sideways gravity (Jamil)
// August's finale: phone mechanics (motion in m/s² from devicemotion)
const BIND_SHAKES=3,BIND_SECS=3,BIND_DMG=15;  // Aisling's Be still: shakes to break the board's chains, seconds you have, the hit if you don't
const SHAKE_MS2=10,STILL_MS2=2.2,STILL_SECS=3,STILL_COUNTER=60,CHAINS=5,MIRROR_CHANCE=.3,RISE_HP=.5;  // a fresh board holds at most this many diamonds
const ZAB_RISE=.8;  // Zabulon draws from the black (his rage at RAGE_AT, and again when beaten) back to this share of his HP (Jamil 6 Dec: was full; bots showed ~90-turn fights)
const STONES=5,STONE_DMG=4,RAGE_AT=.25;  // Zabulon (Jamil): flaming stones through his portal; every foe rages once at RAGE_AT of HP, on its turn (Zabulon: back to full HP)
const KNIVES=5,KNIFE_DMG=4,FREEZE_CHANCE=.35,RAGE_COIN_GOLD=3;  // RAGE_COIN_GOLD: gold per coin in Aisling's rage cascade (her bribe)  // Aisling: eldritch knives through her portal; her freeze, at the start of your turn
const GOBLET_N=3,GOBLET_GAP=.32;  // GOBLET_GAP: seconds between each diamond shattering  // diamonds the Goblet power shatters (a board holds ~8; Varro's pistols add 3)
const LIT_MS=350;  // a Diamond's red core fades in over this once it settles on the board (it falls in dark)
const SELF_BURN=.5;  // diamonds you burst burn you at half the enemy's per-gem hit
const FOE_POT_AT=.4,FOE_POT_HEAL=.08;  // Keller's weak potions (foe.potions a fight): drunk under 40% HP, +8% max HP each, he still moves (Jamil 6 Dec)
const JACK_STABS=3,JACK_LINES=['For you, love!','Sorry, city-folk. Not sorry.','She asked nicely.','Hold still!'];  // Isolde's summon: Jack stabs this many times
const VOLLEY_N=8,VOLLEY_FALL=.32;  // Dask's arrow barrage: arrows onto the board, seconds each takes to fall  // Jack's hidden breastplate comes back at half strength  // seconds between the end of your move and the enemy's turn
// Idle taunts: seconds of no input on your turn before the enemy may taunt (min, random extra).
const IDLE_TAUNT=[14,10];
// Enemy AI: goes for a heal only below this share of its HP, and then only this often.
const HEAL_BELOW=.75,HEAL_CHANCE=.35;
// Slingshot: minimum pull (in gem widths) to fire, and how far down it must go. Short pulls aim just as well; distance doesn't change power.
const SLING_MIN_PULL=.3,SLING_MIN_DOWN=.12;
// Match pop timing (seconds): pause after the last gem lights, swell before each burst, settle after the last burst.
const LIGHT_HOLD=.1,SWELL=.14,POST=.22;
// After her rage tears up the board, the Plus gems she conjures heal the enemy as they cascade, up to this share of max HP
const RAGE_HEAL=.1;
// Danger state: below this share of max HP the enemy sags, pants and braces a hand on the frame (Pose.setTired)
const DANGER=.25;
// In Morwen's danger state Silent's eyes burn red and she steals this many times her usual HP
const DANGER_STEAL=1.5;
// Poor Jack's vial: poisoned for POISON_TURNS of your turns, each ending with POISON_HIT of max HP lost (no ward stops it)
const POISON_TURNS=3,POISON_HIT=.1,VIAL_POISON=2;  // Dask's vial: 2 turns
// August's Cross Slash: chance on each of his turns, and the weight of the shattered gems as his blows
const CROSS_CHANCE=.6,CROSS_MULT=.5;
// Secret assist (help only, game.js): ASSIST_MAX its ceiling (0..1), ASSIST_EASE how far it moves toward its target each of
// your turns, ASSIST_GAP how far behind the foe you can fall before it starts, ASSIST_HEAVY an enemy turn that counts as
// heavy, ASSIST_MISJUDGE how often (x assist) the foe takes its 2nd or 3rd best move.
const ASSIST_MAX=.6,ASSIST_EASE=.35,ASSIST_GAP=.15,ASSIST_HEAVY=25,ASSIST_MISJUDGE=.5;
// quick-test: ?reset=1 wipes saved progress (relics, run, satchel, gold) before anything loads
try{if(new URLSearchParams(location.search).get('reset'))for(const k of['gothicmatchr-progress','gothicmatchr-run','gothicmatchr-satchel','gothicmatchr-gold'])localStorage.removeItem(k)}catch(e){}
const ARM_S=1.25;  // arm size for every figure (enemies may set their own armS); imported arm sheets are scaled to match
const FORE_S=1.15;  // forearms and hands grown again about the elbow (Jamil: Jack's, the template, looked small); imported sheets are baked to match
// the Final blow (a Flurry's 4th strike, Jamil 5 Dec): it skips armour and lands on HP at this multiple of a normal strike
const FINAL_MULT=2;
// your Coin gems also hit HP, at this share of a normal gem's blow (Jamil 5 Dec; was 0: coin-only moves were dead turns)
const COIN_HIT=.5;
