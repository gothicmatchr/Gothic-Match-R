# Voices: disposition and speech style (Jamil's script pass, 30 Nov 2026)

Dialogue lives in `js/story.js` (scenes, after-win scenes, `declare`, `opening`, `KEEP_LINE`) and `js/enemies.js`
(`ENEMY_LINES`, `AUGUST_LATER`, `CLEAVE_LINES`: battle barks and parchment preludes). The Journal text (`h`/`t` of each
scene) is fine as it is: never edit it.

## Rules for every speaker
- **Tone: elegant and subtle, where the character allows** (Jamil). Imply rather than state; understatement over
  exclamation; a well-chosen image over an explanation. Rough characters (Harrow, Oren, Poor Jack, the grey men) stay
  rough, but even they say less and mean more.
- **Say it once.** No comment tacked onto a sentence that already landed ("…I'll take it back off somebody else",
  "Not that I care", "Funny, isn't it"). Cut the tail unless the tail *is* the character (each voice below says which
  tails it is allowed).
- **No monologues.** One thought per line, usually one or two short sentences. Three lines in a row from one speaker is
  the most; if a run is longer, merge what repeats and cut throat-clearing ("Anyhow", "Well", "You know", "Funny, though").
- **Keep the lines.** Every fact, name, place, date, clue and gameplay hint stays (hints tell the player about the next
  fight: keep the mechanic in it). Keep the meaning and the jokes that carry character; change only how it is said.
- **Speech bubbles stay short** (Jamil 4 Dec): battle barks under ~55 characters, one beat each.
- **No one reacts to Raphon's "light"** (Jamil 4 Dec): Raphon fights with strength, not light. Holy light shows only in the
  cleave (Aisling's chain line); flinch lines react to the blow itself.
- Keep the structure: `ask`/`then`/`if`/`fx` nodes, keys, reply counts. A reply label is Raphon speaking: short too.
- **Only the intelligent wonder what Raphon is** (Jamil 4 Dec): Dask, Morwen, Aisling, Jack Lorcan, August, Zabulon. The rest
  (Poor Jack, Harrow, Keller, Varro, Oren, Isolde, the grey men) react to the force, never ask "what are you".
- Unchanged rules: mild oaths only (sod, git, rat); **no references to blood at all** (Jamil: not "blood", "bleed", "bloody" or "bloodied"; bruises, cuts and dents are fine); dialogue never in all caps (only "RISE AGAIN MY
  CHILD"); angels have no gender; August wears a bearded man's form, so calling him "he" is fine where "they" would read oddly (Jamil 5 Dec); **nobody can tell what Raphon or Zabulon are: never he/she for either** (name, "this one", envoy); exception (Jamil 5 Dec): Raphon knows Zabulon and may say "he"/"his" (journal); **no thou/thee/thy at all** (Jamil 4 Dec: everyone says you; was: the cult, Morwen and Zabulon). Never "it didn't take" (Jamil: say "nothing changed").

## The cast (Jamil's dispositions, 30 Nov 2026)
- **Raphon (the Envoy)**: almost silent, cold. Plain words, never explains, never jokes. Could pass for a man or a
  woman: ordinary people can't tell, so no one genders Raphon (envoy, stranger, city-folk, "this one").
- **Factor Hollis Vane**: brisk. Clipped business sentences.
- **Poor Jack**: cringing, cockney (nothin', don't; never "ser" or "sir": nobody genders Raphon), **with hidden strength**: the whine slips now and then and
  something steady shows (he is really Jack Lorcan, a cult captain; never say so outright).
- **Jack Lorcan**: an experienced soldier; knows this will be his toughest fight but thinks he can win. Calm, sure,
  professional. He calls Andressa **"Andi"** (Jamil 2 Dec); as Poor Jack it slips out once and he corrects it.
- **Smilin' Harrow**: ignorant, rude and punchy; the toughest goon in the village, not clever: when it goes wrong he gets flustered and mad, never thoughtful (Jamil 4 Dec). His scar: they came from behind him, drew a blade across his face and
  ran. He knows who they were, and they've been dealt with (never named in the game; he only hints it). Mild oaths only.
- **Kostya** (key/code `Varro`; Jamil 4 Dec: Kostya in every text): blustering, in over his head. Bravado that keeps cracking.
- **Andressa** (Varro's archer): curt, cool, practical.
- **Sister Morwen**: tired from a long life lived with eldritch darkness; not afraid of death; cryptic images; calls you
  "child". She badly wants to see your pain, said with cold appetite, never gore or screaming (age rating).
  Jamil 4 Dec: on this coast far longer than anyone; older than people live, thanks to a dark pact; a little command of hell
  magic and a familiar (Silent); pleasure only from pain, hers or anyone's. Close to Aisling somehow (Aisling visits her;
  never say how they met).
- **Silent** (her crow, renamed from Vesper 3 Dec: "it never chirps"): makes no sound at all (no caws).
- **August**: teasing, dry; calls Raphon "envoy", never pup/brother/kin (Jamil 5 Dec); modern "you". **In the finale, a little nervous about something else** (the time, the
  tide, the bells across the bay: the delay; never say what).
- **Captain Oren**: the fewest words in the game. A lifetime pirate who has fought and killed a great deal: flat,
  unimpressed; sea dialect (ye, yer, ta).
- **Warlord Dask**: intelligent, courtly; hopes he can sway the player (reasons, offers, flatters).
- **Miguel Alberto Ibarra** (Jamil 5 Dec): the Church's man, high up, sent to see if this coast needs a false relic burned out again. Ready to call the Church's might but can't work out what this is (August on the cliffs, Dask genuinely powerful and in it, with Oren and Harrow). Attacks Raphon out of surprise, taking Raphon for a cultist. Beaten, can choose to warn the Cardinal without orders (flag `warned`: one line in the ending). Plain English; Spanish only rarely and low-key (Dios, madre), never as a caricature (Jamil 5 Dec).
- **The grey men** (gang, Jamil 4 Dec): cult men who know from Aisling who Raphon is (who, never what), sent with the dogs to delay or stop the
  envoy; they know it will be very hard. Few words, quiet, workmanlike; they don't care about the dogs. Little story weight.
- **Isolde**: blunt; wants to make it out alive to see Jack again.
- **Aisling**: soft questions that cut; calls Raphon "angel". Backstory (Jamil 5 Dec): last child of an old pagan sect that kept the coast before the Church; the Church burned her mother and father with its last false relic (no "Church took her mother", no fishermen). Revenge drives her. August chose her to carry the relic because he could not without God's full wrath; she is mad, and now powerful, which is why everyone fears her. The maddest of them all (Jamil 4 Dec): everyone, Dask and the
  crew included, is afraid of her; nobody asks her anything. Hint it in others' lines (they go quiet, won't ask); she stays soft.
- **Zabulon**: believes it is the highest being under God. Hates the sight of the two angels (Raphon, August), but shows
  disgust and disdain, not rage: cold, bored, superior; full stops, no exclamation marks; water imagery (Jamil 4 Dec).
  Tragedy (Jamil 5 Dec): once kept the waters and sang over them before the first morning; fell for asking God why, once, and
  watched August, who did worse, forgiven. Came up only to see one morning. Raphon, God's enforcer since always, held the door at
  the fall. The kindness Raphon gives at the end is Zabulon's old name, never written (the box shows "…").
- **Mutt**: no lines.

## Who knows whom (Jamil 4 Dec): reveal it a little at a time
- The cult hired a seasoned mercenary crew as its muscle, led by **Jack Lorcan and Isolde**, with **Andressa** and **Kostya**.
  That is why they all know each other. They look after their own and never put each other in danger; Kostya is no good
  alone (Andressa minds him; Isolde keeps him in the chapel cellar, out of harm). Nobody in the crew is coerced.
- **Harrow** is a tier below: paid to keep Hastinges in line, off the shore and away from the caves; the hired swords look
  down on him. **Harrow and Captain Oren** are smugglers together of twenty years (Oren's rum in Harrow's pub).
- Seeds, early to late: Poor Jack's "Andi" slip; Harrow "Jack sent you?", "hired swords", "The Captain's rum"; Keller "the grey
  men never touch them"; Andressa minding Kostya (prelude), Kostya's "Isolde? A cousin"; Oren names Harrow; Lorcan names
  his crew; Isolde says it plainly (all four took the contract); Aisling "I hired swords; love bought them back".
- **Dask** is the power Harrow and Oren answer to: a smuggling operation up and down the Channel. **Miguel** is the Church's own man, watching the coast from the island (Jamil 5 Dec; was "powers across the water").

## On-board text is Raphon's thoughts (Jamil)
Floats, pops, banners and toasts on the board (game.js) are Raphon thinking: first person ("my ward", "at me"), cold and
plain, full stops over exclamation marks ("Twice.", "Blocked.", "Staggered."). Calls August "he" (Jamil 5 Dec). How-to hints
(shake the phone, tap three times) stay clear instructions.
Raphon enjoys combat (Jamil, 1 Dec 2026): big matches (fives, fours, L/T) get a quiet, cold relish ("Five. I had missed this.",
"A corner. I like that."), never gushing. Lines live in THOUGHTS (game.js).
