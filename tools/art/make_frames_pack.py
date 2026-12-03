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
 'Jack': dict(
  who="Poor Jack, a gaunt, cringing beggar of a sea town who is secretly a hard cult captain (his whine hides real strength)",
  pr='he',
  face="a long gaunt face with hollow cheeks and deep lines, worried brows lifted in the middle, tired heavy-lidded eyes, a long "
       "nose, a thin mouth, short grey-brown stubble, a shaved head with big ears; a man of about forty-five",
  weapon="a short, worn knife with a plain wooden grip, held in his image-RIGHT fist",
  temper="He fights like a desperate man with a hidden trained streak: quick, low, mean, never graceful.",
  pieces=[
   ("the two patched brown leather shoulder plates",
    "his torn brown cloak, with its frayed teal rags, now lies straight over his shoulders and upper arms, as if the plates were never there"),
   ("the brown leather hood (with its stitched seam and teal rag)",
    "his bare shaved head and big ears, exactly as in jack_bare_ref.png; the cloak's collar lies around his neck"),
   ("the upper of his two leather belts (the wide one with the square buckle)",
    "the bottom of his laced leather jerkin; the lower belt stays"),
   ("the laced leather jerkin",
    "his gaunt chest wrapped in dirty pale bandages, one diagonal leather strap with a buckle across it, exactly as in jack_bare_ref.png")]),
}
B = BRIEF[KEY]; pr = B['pr']; po = {'he': 'his', 'she': 'her'}[pr]; PO = po.capitalize(); P = pr.capitalize(); ob = {'he': 'him', 'she': 'her'}[pr]
on, off = (Image.open(f'art/raw/{low}_rest_{s}.png').convert('RGBA') for s in ('on', 'off'))
def mag(im, s):
  b = Image.new('RGBA', im.size, (255, 0, 255, 255)); b.alpha_composite(im); return b.convert('RGB').resize((im.width * s, im.height * s), Image.NEAREST)
S, G, W, H = 4, 24, 180, 159
sheet = Image.new('RGB', (3 * W * S + 2 * G, 2 * H * S + G), (255, 0, 255))
for i in range(6): sheet.paste(mag(on, S), ((i % 3) * (W * S + G), (i // 3) * (H * S + G)))
d = f'art/{low}_frames_pack'; os.makedirs(d, exist_ok=True)
sheet.save(f'{d}/{low}_frames_ref.png'); mag(off, S).save(f'{d}/{low}_bare_ref.png')
bb = on.getbbox(); hx = (bb[0] + bb[2]) // 2; mag(on.crop((hx - 40, 0, hx + 40, 86)), 8).save(f'{d}/{low}_face_ref.png')
n = len(B['pieces'])
def gone(k): return ', '.join(B['pieces'][i][0] for i in range(k))
edits = ''
for k in range(1, n + 1):
  what, under = B['pieces'][k - 1]
  edits += f'''
=== Reply {k + 1} (no attachment; save as art/raw/{low}_w{k}_gpt.png) ===
Now the same six-panel image as your last one, with ONE change: remove {what}. Where it was: {under}.
Everything else stays exactly as in your last image, pixel for pixel: the same six poses, the same places and sizes in every
panel, the same face and expression in each panel, the same {B['weapon'].split(',')[0]}, the same colours. Nothing new appears
(no straps, buckles, torn bits or marks left behind). Plain magenta background and gaps, no borders, no text.
'''
txt = f'''{KEY}: whole-figure frames for my game, 1 + {n} replies in ONE new GPT chat. Attach to reply 1: {low}_frames_ref.png,
{low}_face_ref.png, {low}_bare_ref.png, example_frames.png, palette.js. Replies 2-{n + 1} are text only (same chat).

=== Reply 1 (save as art/raw/{low}_w0_gpt.png) ===
I'm making a gothic pixel-art match-3 battle game. {low}_frames_ref.png shows my enemy {B['who']}, six identical copies in a 3x2
grid on magenta. I need {ob} in six poses, like the frames of a fighting-game animation; the game swaps the whole picture
between them. Repaint each panel into its pose. example_frames.png shows another character done this way: copy its finish and
how much the poses move, nothing of her look.

1. top left, IDLE: standing at rest as in the reference, {po} weapon held low, calm.
2. top middle, WIND-UP: {pr} draws the weapon arm (image-RIGHT) up and back, the fist beside {po} image-right shoulder at chin
   height, elbow out and down, blade pointing up and back; shoulders turn a little to the image right, eyes narrowed, brows down.
3. top right, STRIKE: {pr} lunges and slashes down across {po} body to the image LEFT, the weapon arm nearly straight, the fist low
   by {po} image-left hip; torso leans forward and twists, head forward and a little down, teeth bared in effort.
4. bottom left, HURT: {pr} recoils from a blow: head snapped back, eyes squeezed shut, brows pinched, mouth open in a grimace,
   shoulders hunched, arms pulled in close, fists low.
5. bottom middle, DEFEATED: beaten, {pr} slumps: head bowed, eyes closed, shoulders dropped and rounded, arms hanging limp,
   the weapon hanging loosely from {po} fingers. Standing, not fallen. Same size as panel 1.
6. bottom right, THRUST: a quick stab straight at the viewer: the weapon arm drives forward toward the bottom centre of the
   panel, foreshortened, point toward us; head and shoulders lean in behind it, eyes fixed hard.
{B['temper']}

MOST IMPORTANT:
- The SAME {'woman' if pr == 'she' else 'man'} in all six panels, the same size as the reference: same face, same clothes, same armour, same
  colours. Copy {ob} from the reference and only move what the pose needs. Head stays about where it is in the reference.
- {PO} face is the face in {low}_face_ref.png: {B['face']}. Keep {po} character; do NOT make {ob} younger, prettier, smoother or
  more heroic, and no big anime eyes. Only the expression changes from panel to panel.
- Weapon: {B['weapon']}. The blade comes out of the thumb side, square across the fist, never along the forearm. Fingers wrap
  the grip simply and clearly; no extra or missing fingers.
- Arms as thick as in the reference. The shoulder armour sits on the shoulders and turns with the arms.
- What {pr} wears, layer by layer (break order; later replies take these off one at a time): {gone(n)}. Under them: what
  {low}_bare_ref.png shows. Nothing else: no extra garments, no undershirt, no jewellery that is not in the reference.
- Fully inside each panel, same panel size and layout as the reference, plain magenta gaps, no borders, no text, no numbers.
- Background exactly flat pure magenta (#FF00FF), no shadow on it.
- No blood, no bruises, no wounds, no red marks on the skin, in any panel.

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
