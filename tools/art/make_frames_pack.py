"""Whole-frame GPT pack per foe (3 Dec 2026, roster rollout after Isolde). One GPT chat per foe, 5 replies:
  reply 1 = the 6-frame sheet, all armour on (3x2: idle, wind-up, strike, hurt, defeated, thrust)
  replies 2-5 = the SAME sheet edited, one more armour piece off each time in break order (reply 5 = bare)
So every state shares one layout and scale, and import_frames.py finds each piece as the change between two states.
Needs art/raw/<key>_rest_on.png / _rest_off.png from tools/art/frames_refs.js (the game's current look).
Usage: python3 tools/art/make_frames_pack.py Jack   -> art/<key>_frames_gpt.zip (gitignored), sent to Jamil.
Jamil saves reply N as art/raw/<key>_w<N-1>_gpt.png."""
import sys, os, zipfile
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); os.chdir(ROOT)
KEY = sys.argv[1]; low = KEY.lower()
# who, pronoun, face (copy the game's face), weapon (in the image-RIGHT fist), temper (how the poses move), pieces in break order:
# (what the piece is, what shows once it is gone)
BRIEF = {
 'Jack': dict(  # Jamil 3 Dec: GPT's reply 1 redesign is his choice (segmented leather armour, tan hood and cloak, one ring belt); not gaunt, he is really Lorcan
  who="Poor Jack, a cringing beggar of a sea town who is secretly a hard, well-fed cult captain (his whine hides real strength)",
  pr='he',
  face="a long, lined face with worried brows lifted in the middle, tired heavy-lidded eyes, a long nose, a thin mouth, short "
       "grey-brown stubble; a strong man of about forty-five, not starved",
  weapon="a short, worn knife with a plain wooden grip, held in his image-RIGHT fist",
  temper="He fights like a desperate man with a hidden trained streak: quick, low, mean, never graceful.",
  pieces=[
   ("the two segmented brown leather shoulder plates (with their rivets)",
    "his dark brown tunic sleeves and the tan cloak lying straight over his shoulders, as if the plates were never there"),
   ("the tan hood",
    "his bare shaved head and ears; the tan cloak's collar lies around his neck"),
   ("the leather belt with the round ring buckle",
    "the plain dark brown tunic at his waist"),
   ("the brown leather cuirass (the chest armour with the chevron plates)",
    "his dark brown tunic, plain and a little worn, open at the neck")]),
}
BRIEF['Harrow'] = dict(exact=1,  # Jamil 3 Dec: his GPT revision (broken bottle, braces, no pads/strap) is the look now
  who="Smilin' Harrow, a big, hard pub brawler and cult heavy in a fishing town",
  pr='he',
  face="a broad, heavy face with a low brow, hard narrow eyes under thick dark brows, a flattened nose, a thin pale scar on "
       "his cheek, a short dark stubble beard; a bald, shaved head; a strong man of about forty",
  weapon="a broken green glass bottle held by the neck in his image-RIGHT fist",
  temper="He fights like a pub brawler: heavy, direct, shoulders behind every blow.",
  pieces=[
   ("the dark leather wrist bracer", "his bare forearm, the same skin as the other arm"),
   ("the flat brown cap", "his bald shaved head"),
   None,  # lower chest: none (Jamil 3 Dec: not every foe wears all four slots)
   ("the dark braces (suspenders) with their buckles and clips", "his cream shirt, plain, and the trousers' waistband")])
BRIEF['Kell'] = dict(exact=1, name='Keller',  # Jamil 3 Dec: keep his GPT look; his name is Keller (key stays Kell)
  who="Keller, a city company clerk in his thirties, taken by a cult and worked like a mule for six weeks, now forced to guard "
      "their carts with a club; not a fighter: thin, tired, frightened, decent",
  pr='he',
  face="a narrow, tired young face: worried brows, heavy-lidded grey-brown eyes with dark rings, a straight nose, a downturned mouth, "
       "light stubble, untidy fair hair, a faded bruise on one cheekbone; about thirty-five",
  weapon="a short, heavy wooden club studded with iron nails, held in his image-RIGHT fist", wname='club', tip='club head', slash='swings the club', stab='a short, hard jab with the club head',
  grip="The club's handle runs across the fist, the head out of the thumb side, never along the forearm.",
  temper="He fights like a frightened amateur: big clumsy swings, wincing at his own blows.",
  note="The arms and the club in the reference are rough code placeholders laid over him: paint proper arms in his rolled "
       "shirt sleeves and a proper club, and don't let the club hide the breastplate in the idle pose.",
  # Jamil 3 Dec, his reply-1 revision: blue tweed cap, blue padded waistcoat, spiked club, leather gloves = his bracer slot
  pieces=[("the dark brown leather gloves", "his bare hands and wrists, the same skin as his face"),
   ("the blue tweed cap", "his untidy fair hair"),
   None,
   ("the rusty iron breastplate and its leather straps and buckles",
    "his off-white shirt and the same blue padded waistcoat that already shows at his sides, buttoned down the front")])
BRIEF['Varro'] = dict(  # Jamil 3 Dec redesign: ponytail, woodland-green coat, mail pauldrons + mail chest sheet over the coat
  who="Varro of Szarronetska, a boastful highwayman of the salt-marsh road, all swagger and flourish, secretly a coward",
  pr='he',
  face="a pudgy, round face with full, soft cheeks and smooth skin shading from under the eyes to the jaw, a slightly bulbous "
       "nose, clear, carefully drawn blue eyes (white of the eye, blue iris, dark pupil, a heavy upper lid; readable at this size, never dots or slits), a short dark-brown beard; mousy light-brown hair pulled back tight into a ponytail; about forty; the blue "
       "bandana covers his nose, mouth and beard while he wears it",
  weapon="a long serrated knife", wname='knife',
  temper="He fights like a showy duellist: big flourishes and posing, then a startled flinch when anything comes back at him.",
  hurt="he yelps and flinches away theatrically: eyes wide with fright, brows shot up, his empty forearm thrown up in front of his "
       "face, shoulders turned away, knife held out wide",
  design="Outfit: a long woodland-green coat with a darker green collar, worn open; a dark grey buttoned waistcoat and a cream "
         "shirt under it. Over the coat: plain, basic chain-mail pauldrons on both shoulders and a chain-mail sheet draped over "
         "his chest, on top of the coat. A black bowler hat and a blue bandana tied over his nose and mouth.",
  under="the woodland-green coat with its darker collar, the grey waistcoat and the cream shirt",
  # Jamil 3 Dec: GPT paints the mail as one mantle over shoulders and chest = one piece (the chest slot); bare = clean-shaven
  pieces=[None,
   ("the black bowler hat and the blue bandana", "his mousy hair pulled back into a ponytail and his round, clean-shaven face"),
   None,
   ("the chain-mail mantle over his shoulders and chest", "his open, worn woodland-green coat, the dark grey buttoned waistcoat and the cream shirt at his neck")])
BRIEF['Morwen'] = dict(exact=1, name='Sister Morwen',  # Jamil 3 Dec: keep her look exactly; all four pieces
  who="Sister Morwen, a weary witch-nun of a ruined sea chapel, worn out by a long life with eldritch darkness, not afraid of death, "
      "hungry to see her enemy hurt",
  pr='she',
  face="a pale, grey-tinged, gaunt face: heavy-lidded pale green eyes with dark rings under them, thin dark brows, a long straight nose, "
       "thin dusky violet lips; long straight black hair with a blunt fringe; tired and cold, not young",
  weapon="a slim ritual dagger, held in her image-RIGHT fist", wname='dagger', slash='slashes the dagger', stab='a slow, deliberate stab with the dagger',
  note="The arms in the reference are rough code placeholders: paint proper arms in the dark sleeves of her violet cloak, pale bony "
       "hands, and the dagger (in the idle pose it hangs low by her image-right hip, the blade pointing down).",
  temper="She is no trained fighter: slow, cold, deliberate ritual cuts, as if she has all the time in the world; no wild swings.",
  hurt="she sways back from a blow, more annoyed than afraid: eyes half closed, lips parted in a cold hiss, head tilted back, the "
       "empty hand pressed to her chest, the dagger held low",
  pieces=[
   ("the two steel pauldrons with gold trim", "the shoulders of her torn violet cloak"),
   ("the violet hooded helm with its gold horns", "her long straight black hair with its blunt fringe and a thin gold circlet across her brow"),
   ("the silver steel plate skirt below her gold belt", "the torn violet dress below the gold belt with the amethyst buckle"),
   ("the dark steel cuirass", "her violet dress with its gold-trimmed neckline and a small amethyst pendant on a gold chain")])
BRIEF['August'] = dict(exact=1,  # Jamil 3 Dec: keep his look; only his pauldrons break (unbreak), frames shared with August2 (ART_ALIAS)
  who="August, a veteran knight and the hero's elder brother, calm, proud and amused, who fights to send the hero home, never to kill",
  pr='he',
  face="a long, handsome, weathered face: high cheekbones, calm grey eyes, straight brows, a straight nose, a knowing half-smile, "
       "a short full brown beard and moustache; long straight brown hair parted in the middle, falling past his shoulders; about forty",
  weapon="a plain steel arming sword with a simple crossguard, held in his image-RIGHT fist", wname='sword',
  slash='cuts the sword', stab='a quick, precise thrust with the sword',
  temper="He fights like a master swordsman toying with a pupil: economical, exact, unhurried, never wild.",
  hurt="he rocks back from a blow, more surprised than hurt: brows raised, eyes narrowed, jaw set, a wry grimace, the empty hand "
       "half raised, the sword held steady low",
  note="The arms and the sword in the reference are rough code placeholders: paint proper arms (bare muscular upper arms, a brown "
       "leather bracer on the sword forearm) and a proper sword. In the idle pose the sword rests point-down across his body. "
       "His gorget, steel cuirass and grey tabard stay on in every panel and every reply; only the pauldrons ever come off.",
  # only the pauldrons come off in his fight; gorget, cuirass and tabard stay on in every state
  pieces=[("the two blackened steel pauldrons with silver trim", "his bare, muscular shoulders and upper arms, the same skin as his forearms"),
   None, None, None])
BRIEF['Oren'] = dict(exact=1, name='Captain Oren',  # Jamil 3 Dec: "he looks great as he is"; all four pieces
  who="Captain Oren, a hard, cold pirate captain of a black ketch who takes cargoes for a cult; terse and mean",
  pr='he',
  face="a weathered, tanned face: deep-set dark eyes under heavy scowling brows, a thin scar across one brow and cheek, a broad nose, "
       "a long, full black beard down to his chest; black hair slicked back; about fifty",
  weapon="a heavy, curved cutlass with a simple brass knuckle-guard, held in his image-RIGHT fist", wname='cutlass',
  slash='cuts the cutlass', stab='a short, brutal thrust with the cutlass point',
  grip="The cutlass grip runs across the fist inside its knuckle-guard, the blade out of the thumb side, never along the forearm.",
  temper="He fights like an old sea dog: short, brutal, economical cuts, no flourish, all weight behind them.",
  hurt="he snarls back from a blow: teeth bared in the beard, eyes narrowed with fury, head pulled back, the empty fist clenched, "
       "the cutlass held out low",
  note="The arms and the blade in the reference are rough code placeholders: paint proper arms in his dark navy coat sleeves with "
       "weathered hands, and a proper cutlass (in the idle pose it hangs low by his image-right side, point down).",
  pieces=[("the two riveted bronze pauldrons with gold trim", "the shoulders of his dark navy coat with its red lining"),
   ("the black bicorne hat with gold trim and the red cockade", "his black hair slicked straight back"),
   ("the bronze plates at his waist below the breastplate", "the bottom of his torn cream shirt and his plain dark belt"),
   ("the riveted bronze breastplate", "his torn, patched cream shirt, open at the neck, under the open navy coat")])

BRIEF['Dask'] = dict(exact=1, name='Warlord Dask',  # Jamil 3 Dec: keep his look, all four pieces
  who="Warlord Dask, the cult's courtly, intelligent warlord who has seized the town's counting house; calm, proud, persuasive",
  pr='he',
  face="a handsome brown face: dark almond eyes under straight black brows, a short, neatly trimmed black beard and moustache, "
       "short black hair; about forty, composed and watchful",
  weapon="a curved shamshir with a gilded guard, held in his image-RIGHT fist", wname='shamshir',
  slash='sweeps the shamshir', stab='a quick, precise thrust with the shamshir point',
  grip="The shamshir grip runs across the fist, the blade out of the thumb side, never along the forearm.",
  temper="He fights like a trained cavalry officer: smooth, controlled, elegant sweeping cuts, never wild.",
  hurt="he recoils from a blow: jaw set, eyes wide with offended surprise, head turned a little away, the empty fist clenched, "
       "the shamshir held out low",
  note="In the reference his arms are folded with the blade across his chest: paint proper arms instead, in the poses asked, "
       "and keep the navy cloak with its red lining hanging behind his shoulders in every state.",
  pieces=[("the mail shoulder mantle with its gold trim", "his bare, muscular brown shoulders, with the navy cloak still behind them"),
   ("the mail coif with the steel nasal and gold rim", "his short black hair"),
   ("the mail skirt at his waist below the hauberk", "his dark trousers and a plain dark sash"),
   ("the mail hauberk over his chest", "his bare, muscular brown chest with a thin gold chain at the neck")])

BRIEF['Miguel'] = dict(exact=1, name='Miguel Alberto Ibarra',  # Jamil 3 Dec: keep his look; armour = the cuera in two pieces (skirt, chest)
  who="Miguel Alberto Ibarra, a Spanish cavalier who commands the cult's island fort; proud, weary, a fencer, not expecting a fight",
  pr='he',
  face="a lean, olive-skinned face with high cheekbones: dark, tired eyes under arched black brows, a thin upturned black moustache "
       "and a small pointed goatee; about forty-five",
  weapon="a slim main-gauche parrying dagger with a steel guard, held in his image-RIGHT fist", wname='main-gauche',
  slash='flicks the main-gauche', stab='a fencer\'s quick, precise lunge with the main-gauche point',
  grip="The dagger grip runs across the fist, the blade out of the thumb side, never along the forearm.",
  temper="He fights like a trained fencer: light on his feet, quick precise thrusts and parries, elegant and economical.",
  hurt="he winces back from a blow: brows drawn up, eyes narrowed, mouth tight under the moustache, the empty hand raised, "
       "the dagger held out low",
  note="Keep the black wide-brimmed hat and the black cloak on in every state: they are not armour.",
  pieces=[None, None,
   ("the banded leather skirt of his cuera below the belt", "the bottom of his loose cream linen shirt over dark breeches"),
   ("the brown leather cuera (sleeveless leather jerkin) over his chest", "his loose cream linen shirt, open at the neck, with the crossed leather straps still over it")])
BRIEF['Gang'] = dict(name='The Grey Men',  # Jamil 4 Dec: GPT's reply-1 redesign kept (deep hood shading the eyes, spiked mace, a second hooded man
  # painted behind him = the twin, the game's own twin copy goes); the chest plate is the ONLY armour piece
  who="one of the Grey Men, a silent, drilled cult footman who walks the fog of the low-tide mudflats with his dogs; grim, cold, patient",
  pr='he',
  face="a hard face half lost in the shadow of his deep hood: only the heavy jaw, a thin unsmiling mouth and the nose show",
  weapon="a spiked iron mace with a wooden haft, held in his fist", wname='mace', tip='mace head',
  slash='swings the mace', stab='a short, hard jab with the mace head',
  temper="He fights like a drilled soldier doing a dull job: short, heavy, emotionless blows, no flourish, no wasted motion.",
  pieces=[None, None, None,
   ("the riveted steel plate on his chest", "the dark grey-brown robe, plain, with the brown leather belt still around his waist")])
BRIEF['Lorcan'] = dict(name='Jack Lorcan',  # Jamil 4 Dec redesign: gold trim -> crimson, clean professional bandages under the armour, grim not smirking
  who="Jack Lorcan, the cult captain who played the beggar Poor Jack, now in his real armour with a war pick; a hard veteran who is "
      "already hurt and knows this will be a very hard fight",
  pr='he',
  face="a long, lean, weathered face: deep-set tired eyes under heavy level brows, a long straight nose, hollow cheeks, short grey-brown "
       "stubble, a thin scar across his nose and cheek; cropped grey-brown hair; about forty-five. GRIM and set: mouth a hard flat line, "
       "jaw clenched, never smiling or smirking in any panel",
  weapon="a war pick (a short wooden haft with a steel pick head), held in his image-RIGHT fist", wname='war pick', tip='pick head',
  slash='swings the war pick', stab='a short, hard downward chop with the pick point',
  grip="The haft runs across the fist, the head out of the thumb side, never along the forearm.",
  temper="He fights like a hurt veteran saving his strength: short, heavy, economical blows, every one meant, no wasted motion.",
  hurt="he grits his teeth and hunches over the old wound: eyes narrowed, brows drawn hard, the empty hand pressed to his bandaged side, "
       "the war pick held low",
  design="REDESIGN (the reference shows his old look; change only this): every gold band, trim, rim and scale on his armour and arm rings "
         "becomes a deep CRIMSON RED instead (no gold anywhere). Under the armour he wears no shirt: clean, fresh, white linen bandages, "
         "neatly and professionally wrapped round his chest, ribs and shoulders, tidy overlapping layers, no stains at all. He is grim, not "
         "smiling. Keep the steel helm shape, the steel and dark plate, the straps, the war pick and his face as they are.",
  note="The arms and the war pick in the reference are rough code placeholders laid over him: paint proper arms (bare forearms, with "
       "the crimson arm rings) and a proper war pick (in the idle pose it hangs low by his image-right side, head down).",
  pieces=[("the two crimson scale pauldrons with their leather straps and buckles", "his bare shoulders and upper arms with the clean white bandages wrapped over them"),
   ("the steel helm", "his cropped grey-brown hair and his whole face, grim as before"),
   ("the crimson scale plates hanging at his waist and the leather flap in front", "his dark brown trousers below the leather belt, which stays"),
   ("the steel breastplate", "his bare chest and ribs wrapped in the clean, neat white bandages")],
  bare_fix=", but with the redesign: the clean white bandages wrapped round his chest, ribs and shoulders, and plain white bandages on his arms")
BRIEF['Aisling'] = dict(name='Aisling',  # Jamil 4 Dec: his GPT revision kept (curly hair, bronze-gold plate over a white robe, no waist plates); 3 pieces
  who="Aisling, 'the Lady', the cult's priestess in the drowned chapel under the bay: a temptress of the occult, calm, soft-spoken "
      "and cold, who tries to win the angel over before she fights",
  pr='she',
  face="a pale, fine-boned face: heavy-lidded grey-blue eyes, fine arched brows, a straight nose, dark red lips, a calm, faintly "
       "pitying look; long wavy honey-gold hair falling past her shoulders, a long flat crimson ribbon down one side; about thirty",
  weapon="a slim steel dagger held in an ICE-PICK grip (point DOWN, out of the little-finger side of the fist), in her image-RIGHT fist",
  wname='dagger', tip='point',
  slash='stabs', stab='a short, fast downward stab with the dagger point', wind_tip='the dagger point still DOWN in her ice-pick grip',
  grip="The dagger is held point DOWN: the grip runs across the fist, the blade coming out of the little-finger side below the fist, "
       "never along the forearm.",
  temper="She fights like a cold, unhinged zealot: short, fast, repeated downward stabs, her face calm the whole time; the free arm still.",
  hurt="she recoils from a blow: lips parted, brows drawn up in shock and contempt, hair swinging, the dagger hand pulled in to her chest",
  note="The arms and the dagger in the reference are rough code placeholders: paint proper slender arms in torn white silk sleeves "
       "with brown leather bracers, pale hands, and a proper slim dagger (in the idle pose her image-right hand hangs low by her side, "
       "dagger point down).",
  pieces=[("the two engraved bronze-and-gold pauldrons", "the shoulders of her white robe with its wide sleeves"),
   ("the thin gold circlet across her brow", "her honey-gold hair and the crimson ribbon, unchanged"),
   None,
   ("the engraved bronze-and-gold breastplate that runs down to a point over the robe", "her plain white robe, high at the neck")])

BRIEF['August3'] = dict(name='August',  # Jamil 4 Dec: the new August's face/braids in the gilded armour; 3 pieces (no faulds); wings + halo stay their own layer
  who="August, the hero's elder brother, risen in the drowned chapel as a holy warrior for the last fight: calm, proud, solemn now, "
      "fighting to send the hero home, never to kill",
  pr='he',
  face="the face in the face reference, exactly: a long, handsome, weathered face, high cheekbones, calm eyes, straight brows, a short "
       "full brown beard and moustache, long brown hair worn in several thin braids with gold beads; about forty. Solemn, not smiling",
  weapon="a plain steel arming sword with a gilded crossguard, held in his image-RIGHT fist", wname='sword',
  slash='cuts the sword', stab='a quick, precise thrust with the sword',
  temper="He fights like a master swordsman who now means it: economical, exact, unhurried, every cut clean.",
  hurt="he rocks back from a blow: brows drawn, eyes narrowed, jaw set, the empty hand half raised, the sword held steady low",
  design="REDESIGN (the reference shows his old look; change only this): his FACE, BEARD and HAIR are exactly those in "
         "august3_face_ref.png (long brown hair in thin braids with gold beads, short beard), NOT the reference's loose hair. Keep "
         "everything else from the reference: the gold engraved pauldrons, gorget and breastplate, the white quilted padding under "
         "them, the dark blue cloak over his shoulders. NO wings and NO halo in any panel (they are added separately).",
  note="The arms and the sword in the reference are rough code placeholders: paint proper arms (white quilted padded sleeves, "
       "brown leather bracers, bare hands) and a proper sword (in the idle pose it rests point-down across his body).",
  face_src=('art/raw/august_w0_gpt.png', (110, 40, 330, 260)),
  # Jamil 4 Dec: GPT's reply 1 (segmented steel plate, bone greatsword with a red gem, two hands) kept
  pieces=[("the two big segmented steel pauldrons", "his bare, muscular shoulders and upper arms, the same skin as his forearms"),
   ("the steel gorget round his neck", "his bare neck and the top of his chest above the breastplate"),
   None,
   ("the engraved steel breastplate and the plates hanging below his belt", "a plain undyed linen shirt over his chest, tucked into the belt, and the brown skirt below")])

BRIEF['Zabulon'] = dict(exact=1, name='Zabulon',  # Jamil 4 Dec: keep his look; no armour (one reply); wings stay their own layer (img/bodies/Zabulon_wings.png)
  who="Zabulon, a fallen angel, a lieutenant of Hell dragged up through a cathedral font: towering, furious, contemptuous",
  pr='he',
  face="a long, hard, handsome face with pale blue-grey skin, a strong jaw, a straight nose, deep-set amber eyes under heavy "
       "brows locked in a furious scowl, a tight down-turned mouth; long, wavy black hair to below the jaw; two thin gold halo "
       "rings crossed low over his brow like a crown. Always angry, never calm, never smiling",
  weapon="a long-handled sickle with a dark red wooden haft and a black iron crescent blade", wname='sickle', tip='blade',
  grip='He holds the haft near its end, the crescent blade above his fist; fingers wrap the haft simply.',
  slash='rips the sickle', stab='a hooked jab with the sickle point',
  wind_tip='the crescent blade hooked up behind his shoulder', idle='glaring, seething, the sickle loose in his fist',
  temper="He fights like something that has never had to be careful: huge, contemptuous, brutal sweeping arcs, all rage.",
  hurt="he jerks back from a blow, more outraged than hurt: teeth bared, eyes wide with fury, brows pinched, the empty hand clenched",
  note="The arms in the reference are rough code placeholders (cut short, a dark gap by the hand): paint whole, heavily muscled "
       "bare arms and big bare hands in his pale blue-grey skin. The reference shows the sickle in the WRONG hand: in every panel it is "
       "in the green-arrow hand (image right), and the red-cross hand is empty. He wears NOTHING: bare, "
       "heavily muscled chest and arms; the panel's bottom edge cuts him at the waist so nothing below is ever shown. NO WINGS "
       "in any panel (they are added separately behind him): nothing behind his shoulders, magenta there.",
  pieces=[None, None, None, None])

B = BRIEF[KEY]; WN = B.get('wname', 'weapon'); TIP = B.get('tip', 'blade')
GRIP = B.get('grip', 'The blade comes out of the thumb side, square across the fist, never along the forearm.')
pr = B['pr']; po = {'he': 'his', 'she': 'her'}[pr]; PO = po.capitalize(); P = pr.capitalize(); ob = {'he': 'him', 'she': 'her'}[pr]
on, off = (Image.open(f'art/raw/{low}_rest_{s}.png').convert('RGBA') for s in ('on', 'off'))
def mag(im, s):
  b = Image.new('RGBA', im.size, (255, 0, 255, 255)); b.alpha_composite(im); return b.convert('RGB').resize((im.width * s, im.height * s), Image.NEAREST)
S, G, W, H = 4, 24, 180, 159
sheet = Image.new('RGB', (3 * W * S + 2 * G, 2 * H * S + G), (255, 0, 255))
for i in range(6): sheet.paste(mag(on, S), ((i % 3) * (W * S + G), (i // 3) * (H * S + G)))
# GPT's tip (Jamil 3 Dec): mark the arms on the ref: green arrow = the weapon arm (image right), red cross = the empty arm
from PIL import ImageDraw
dr = ImageDraw.Draw(sheet); x0, y0, x1, y1 = on.getbbox(); LW = 10
def arrow(ox, oy):  # from outside the figure's image-right edge, pointing in at the weapon forearm
  tx, ty = ox + (x1 - (x1 - x0) * .12) * S, oy + (y0 + (y1 - y0) * .72) * S; sx = ox + W * S - 14
  dr.line([(sx, ty - 60), (tx + 18, ty)], (0, 255, 0), LW)
  dr.polygon([(tx, ty), (tx + 44, ty - 6), (tx + 26, ty - 38)], (0, 255, 0))
def cross(ox, oy):
  cx, cy, r = ox + (x0 + (x1 - x0) * .12) * S, oy + (y0 + (y1 - y0) * .78) * S, 28
  dr.line([(cx - r, cy - r), (cx + r, cy + r)], (255, 0, 0), LW); dr.line([(cx - r, cy + r), (cx + r, cy - r)], (255, 0, 0), LW)
for i in range(6):
  ox, oy = (i % 3) * (W * S + G), (i // 3) * (H * S + G); arrow(ox, oy); cross(ox, oy)
d = f'art/{low}_frames_pack'; os.makedirs(d, exist_ok=True)
sheet.save(f'{d}/{low}_frames_ref.png')
if any(B['pieces']): mag(off, S).save(f'{d}/{low}_bare_ref.png')
if B.get('face_src'): fp, fb = B['face_src']; Image.open(fp).convert('RGB').crop(fb).resize(((fb[2] - fb[0]) * 3, (fb[3] - fb[1]) * 3), Image.NEAREST).save(f'{d}/{low}_face_ref.png')
else: bb = on.getbbox(); hx = (bb[0] + bb[2]) // 2; mag(on.crop((hx - 40, 0, hx + 40, 86)), 8).save(f'{d}/{low}_face_ref.png')
n = len(B['pieces'])
def gone(k): return ', '.join(B['pieces'][i][0] for i in range(k) if B['pieces'][i])
edits = ''
rn = 1
for k in range(1, n + 1):
  if not B['pieces'][k - 1]: continue  # a piece this foe doesn't wear: no reply, the importer reuses the state before
  what, under = B['pieces'][k - 1]; rn += 1
  edits += f'''
=== Reply {rn} (no attachment; save as art/raw/{low}_w{k}_gpt.png) ===
Now the same six-panel image as your last one, with ONE change: remove {what}. Where it was: {under}.
Everything else stays exactly as in your last image, pixel for pixel: the same six poses, the same places and sizes in every
panel, the same face and expression in each panel, the same {WN} in the same hand (the green-arrow arm), the same colours.
Hands, arms and the {WN} do not move. Nothing new appears
(no straps, buckles, torn bits or marks left behind). Plain magenta background and gaps, no borders, no text.
'''
nr = 1 + sum(1 for q in B['pieces'] if q)
WEARS = (f"- What {pr} wears, layer by layer (break order; later replies take these off one at a time): {gone(n)}. Under them: what\n  {low}_bare_ref.png shows{B.get('bare_fix', '')}. Nothing else: no extra garments, no undershirt, no jewellery that is not in the reference."
         if nr > 1 else f"- {P} wears no clothes and no armour in any panel; nothing new appears on {ob} (no garments, belts, jewellery or marks).")
EXACT = (f"- Keep {po} look PRECISELY as in the reference: every garment, colour, proportion, scar and detail. Do not redesign,\n"
         f"  restyle or improve anything; only the pose and expression change.\n") if B.get('exact') else ''
NAME = B.get('name', KEY)
txt = f'''{NAME}: whole-figure frames for my game, {nr} {'reply' if nr == 1 else 'replies'} in ONE new GPT chat. Attach to reply 1: {low}_frames_ref.png,
{low}_face_ref.png, {'' if nr == 1 else low + '_bare_ref.png, '}example_frames.png, palette.js.{'' if nr == 1 else ' Replies 2-' + str(nr) + ' are text only (same chat).'}

=== Reply 1 (save as art/raw/{low}_w0_gpt.png) ===
I'm making a gothic pixel-art match-3 battle game. {low}_frames_ref.png shows my enemy {B['who']}, six identical copies in a 3x2
grid on magenta. I need {ob} in six poses, like the frames of a fighting-game animation; the game swaps the whole picture
between them. Repaint each panel into its pose. example_frames.png shows another character done this way: copy its finish and
how much the poses move, nothing of her look.

1. top left, IDLE: standing at rest as in the reference, {po} weapon held low, {B.get('idle', 'calm')}.
2. top middle, WIND-UP: {pr} draws the weapon arm (image-RIGHT) up and back, the fist beside {po} image-right shoulder at chin
   height, elbow out and down, {B.get('wind_tip', TIP + ' pointing up and back')}; shoulders turn a little to the image right, eyes narrowed, brows down.
3. top right, STRIKE: {pr} lunges and {B.get('slash', 'slashes')} down across {po} body to the image LEFT, the weapon arm nearly straight, the fist low
   by {po} image-left hip; torso leans forward and twists, head forward and a little down, teeth bared in effort.
4. bottom left, HURT: {B.get('hurt', pr + ' recoils from a blow: head snapped back, eyes squeezed shut, brows pinched, mouth open in a grimace, shoulders hunched, arms pulled in close, fists low')}.
5. bottom middle, DEFEATED: beaten, {pr} slumps: head bowed, eyes closed, shoulders dropped and rounded, arms hanging limp,
   the weapon hanging loosely from {po} fingers. Standing, not fallen. Same size as panel 1.
6. bottom right, THRUST: {B.get('stab', 'a quick stab')} straight at the viewer: the weapon arm drives forward toward the bottom centre of the
   panel, foreshortened, the {TIP} toward us; head and shoulders lean in behind it, eyes fixed hard.
{B['temper']}
{B.get('note', '')}
{B.get('design', '')}

MOST IMPORTANT:
{EXACT}- The SAME {'woman' if pr == 'she' else 'man'} in all six panels, the same size as the reference: same face, same clothes, same armour, same
  colours{' (after the REDESIGN above)' if B.get('design') and not B.get('exact') else ''}. Copy {ob} from the reference and only move what the pose needs. Head stays about where it is in the reference.
- {PO} face is the face in {low}_face_ref.png: {B['face']}. Keep {po} character; do NOT make {ob} younger, prettier, smoother or
  more heroic, and no big anime eyes. Only the expression changes from panel to panel.
- Weapon: {B['weapon']}, in the hand on the RIGHT side of the image as we look at {ob}, in every panel. {GRIP} Fingers wrap
  the grip simply and clearly; no extra or missing fingers.
- In {low}_frames_ref.png the GREEN arrow marks the arm that holds the {WN} and makes every attack (wind-up, strike, thrust);
  the arm marked with a RED cross stays empty in every panel. Remove all markings from the finished artwork.
- Arms as thick as in the reference.{' The shoulder armour sits on the shoulders and turns with the arms.' if B['pieces'][0] else ''}
{WEARS}
- Fully inside each panel, same panel size and layout as the reference, plain magenta gaps, no borders, no text, no numbers.
- The figure is cut off at the SAME height in all six panels (the bottom edge of each panel cuts the body at the same line).
- Same framing as the reference: the bottom edge cuts the body at the SAME line as in the reference; do not show more of
  the waist or legs, and do not shrink the figure to fit more in (August, 3 Dec: GPT drew him to the thighs).
- Background exactly flat pure magenta (#FF00FF), no shadow on it.
- No blood, no wounds, no new marks on the skin in any panel (keep only what the reference shows).

Style rules:
- Hand-made pixel art, the same pixel size as the reference (each art pixel a 4x4 block): flat colour blocking, 3-4 tones per
  material (dark, mid, light, a rare highlight) in clean clusters with hard edges.
- Matte; metal dull and worn with one small highlight, no glare streaks.
- Plain even light from the upper left. No rim light, no glow, no bloom.
- No grain, no speckle, no noise, no fine scratches, no skin pores or photo wrinkles.
- Clean hard dark outlines; curves step evenly. Every pixel a colour from palette.js. No anti-aliasing, gradients or blur.
{edits}'''
open(f'{d}/0_prompt.txt', 'w').write(txt)
import shutil
shutil.copy('js/palette.js', d); shutil.copy('art/raw/isolde_frames3_gpt.png', f'{d}/example_frames.png')
with zipfile.ZipFile(f'art/{low}_frames_gpt.zip', 'w', zipfile.ZIP_DEFLATED) as z:
  for f in sorted(os.listdir(d)): z.write(os.path.join(d, f), f)
shutil.rmtree(d); print('pack', f'art/{low}_frames_gpt.zip', os.path.getsize(f'art/{low}_frames_gpt.zip') // 1024, 'KB')
