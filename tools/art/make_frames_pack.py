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
       "nose, blue eyes, a short dark-brown beard; mousy light-brown hair pulled back tight into a ponytail; about forty; the blue "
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
B = BRIEF[KEY]; WN = B.get('wname', 'weapon'); TIP = B.get('tip', 'blade')
GRIP = B.get('grip', 'The blade comes out of the thumb side, square across the fist, never along the forearm.')
pr = B['pr']; po = {'he': 'his', 'she': 'her'}[pr]; PO = po.capitalize(); P = pr.capitalize(); ob = {'he': 'him', 'she': 'her'}[pr]
on, off = (Image.open(f'art/raw/{low}_rest_{s}.png').convert('RGBA') for s in ('on', 'off'))
def mag(im, s):
  b = Image.new('RGBA', im.size, (255, 0, 255, 255)); b.alpha_composite(im); return b.convert('RGB').resize((im.width * s, im.height * s), Image.NEAREST)
S = 4
d = f'art/{low}_frames_pack'; os.makedirs(d, exist_ok=True)
mag(on, S).save(f'{d}/{low}_rest_ref.png')
if B.get('exact'):  # a redesign gets the framing ref only: the old face and bare look would fight the description
  mag(off, S).save(f'{d}/{low}_bare_ref.png')
  bb = on.getbbox(); hx = (bb[0] + bb[2]) // 2; mag(on.crop((hx - 40, 0, hx + 40, 86)), 8).save(f'{d}/{low}_face_ref.png')
ATT = f'{low}_rest_ref.png, ' + (f'{low}_face_ref.png, {low}_bare_ref.png, ' if B.get('exact') else '') + 'example_frames.png, palette.js'
NAME = B.get('name', KEY); n = len(B['pieces']); worn = [q for q in B['pieces'] if q]
HAND = (f"{PO} {WN} is in the hand on the RIGHT side of the image as we look at {ob} ({po} own left hand); {po} other hand is "
        f"empty. Whichever hand holds the {WN} in the resting pose holds it in every panel.")
# Jamil 3 Dec, from GPT's own advice: design first (one resting pose, corrected a feature or two at a time), then the six-panel
# sheet from the approved image, then one piece off per reply; three levels of instruction: style rules, character, task
STYLE = f"""- Hand-made pixel art at the pixel size of {low}_rest_ref.png (each art pixel a 4x4 block); flat colour blocking with 3-4
  tones per material (dark, mid, light, a rare highlight) in clean clusters with hard edges; every pixel a colour from palette.js.
- Matte materials; metal dull and worn with one small highlight each.
- Plain even light from the upper left. Clean hard dark outlines; curves step evenly.
- Smooth flat skin and cloth: clean shapes, no grain, speckle, scratches, pores or photo wrinkles; no blur, gradients or glow.
- Background flat pure magenta (#FF00FF) with no shadow; no borders, text or numbers.
- No blood and no wounds anywhere; skin marks only where the character description names them."""
CHAR = f"""{NAME}: {B['who']}.
- Face: {B['face']}. Keep {po} character: a real, unglamorous face.
- Weapon: {B['weapon']}. {GRIP} {HAND}
- Wears, outermost first (each comes off in a later reply): {'; '.join(q[0] for q in worn)}. Under them: {B.get('under', 'what ' + low + '_bare_ref.png shows' if B.get('exact') else 'their clothes')}.
- {B['temper']}""" + (f"\n- {B['design']}" if B.get('design') else '') + (f"\n- {B['note']}" if B.get('note') else '')
LOOK = ("Keep the look of the reference exactly: every garment, colour and proportion." if B.get('exact') else
        f"{low}_rest_ref.png shows the framing and pixel size only; paint {ob} as the character description says, wherever it differs.")
POSES = f"""1. top left, IDLE: the approved resting pose, unchanged.
2. top middle, WIND-UP: the {WN} arm drawn up and back, the fist beside {po} shoulder at chin height, elbow out and down, the {TIP}
   pointing up and back; shoulders turned a little toward the {WN} side; eyes narrowed, brows down.
3. top right, STRIKE: {pr} lunges and {B.get('slash', 'slashes')} down across {po} body to the other side, the {WN} arm nearly straight,
   the fist low by {po} opposite hip; torso leaning forward and twisting, head forward and a little down, teeth bared.
4. bottom left, HURT: {B.get('hurt', pr + ' recoils from a blow: head snapped back, eyes squeezed shut, brows pinched, mouth open in a grimace, shoulders hunched, arms pulled in close, fists low')}.
5. bottom middle, DEFEATED: beaten, {pr} slumps where {pr} stands: head bowed, eyes closed, shoulders dropped and rounded, arms
   hanging limp, the {WN} loose in {po} fingers; the same size as panel 1.
6. bottom right, THRUST: {B.get('stab', 'a quick stab')} straight at the viewer: the {WN} arm drives toward the bottom centre of the
   panel, foreshortened, the {TIP} toward us; head and shoulders leaning in behind it, eyes fixed hard."""
edits = ''; rn = 2
for k in range(1, n + 1):
  if not B['pieces'][k - 1]: continue  # a piece this foe doesn't wear: no reply, the importer reuses the state before
  what, under = B['pieces'][k - 1]; rn += 1
  edits += f"""
=== Reply {rn} (text only; save as art/raw/{low}_w{k}_gpt.png) ===
The same six-panel image as your last one with one change: {what} taken off. Where {'they were' if what.split()[1:2] in (['two'],) or what.endswith('s') else 'it was'}, paint {under}.
Every panel keeps its pose, place, size, face, expression, colours, hands and {WN} exactly as in your last image; the picture
shows only what was under the piece. Plain magenta background and gaps.
"""
FACEREF = f' {PO} face is the face in {low}_face_ref.png.' if B.get('exact') else ''
txt = f"""{NAME}: one new GPT chat. Attach to reply 1: {ATT}.
How the chat runs: reply 1 = one resting pose (the design). Correct it in the same chat, one or two features per message, saying
what you want to see, until it is right; save the approved one as art/raw/{low}_rest_gpt.png. Then reply 2 = the six-panel sheet
from it, then one text-only reply per armour piece taken off.

=== Reply 1 (attach the files above) ===
I'm making a gothic pixel-art match-3 battle game. Paint my enemy {NAME} in ONE resting pose, as one picture the size of
{low}_rest_ref.png: head and shoulders down to the waist, facing the viewer, the head where the reference has it, the figure cut off
at the bottom edge like the reference. {LOOK}{FACEREF}

STYLE RULES (they hold for every reply in this chat):
{STYLE}

CHARACTER:
{CHAR}

TASK: the resting pose: standing calm, {po} {WN} held low.

=== Reply 2 (text only, once the resting pose is approved; save as art/raw/{low}_w0_gpt.png) ===
Now a six-panel sheet of this exact character, 3 across and 2 down, each panel the size of your resting pose, on plain magenta with
magenta gaps (example_frames.png shows the layout and how much the poses move). The same character in every panel: the same face,
hair, clothes, armour, colours and size, the head in the same place, the figure cut off at the same height. Only pose and expression
change:
{POSES}
{edits}"""
open(f'{d}/0_prompt.txt', 'w').write(txt)
import shutil
shutil.copy('js/palette.js', d); shutil.copy('art/raw/isolde_frames3_gpt.png', f'{d}/example_frames.png')
with zipfile.ZipFile(f'art/{low}_frames_gpt.zip', 'w', zipfile.ZIP_DEFLATED) as z:
  for f in sorted(os.listdir(d)): z.write(os.path.join(d, f), f)
shutil.rmtree(d); print('pack', f'art/{low}_frames_gpt.zip', os.path.getsize(f'art/{low}_frames_gpt.zip') // 1024, 'KB')
