"""Batch GPT repaint pack (Jamil 2 Dec 2026: "any way I don't have to do it one at a time"; option B = all foes prepared at once).
For each foe: art/raw/<key>_now.png (in-game look, 6x), <key>_skin_ref.png (four skin tones of the face), <key>_faces_ref.png
(three copies of the face rect at 8x, 40 px gaps: the layout for reply 3), then art/gpt_pack/<n>_<key>/ with a numbered prompt and
copies of every attachment, zipped to art/gpt_pack.zip. One GPT conversation per foe: reply 1 bare, reply 2 armoured, reply 3 faces.
Usage: python3 tools/art/make_gpt_pack.py   (foes and their briefs in FOES below)"""
import os,json,shutil,zipfile,numpy as np
from PIL import Image
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'));os.chdir(ROOT)
MAN=json.loads(open('js/art_manifest.js').read().split('=',1)[1].strip().rstrip(';').split(';')[0])
STYLE='''- Hand-made pixel art, not a rendered illustration: flat colour blocking, simplified shapes, unblended colours. Each material gets
  3-4 tones (dark, mid, light, a rare highlight) laid in clean clusters with hard edges between them.
- Matte finish: cloth, skin and leather are matte; metal is dull and worn, with one small clear highlight, never a glossy sheen.
- Plain, even light from the upper left. No cinematic lighting: no rim light, no glow, no dramatic backlight, no bloom, no deep
  shadows hiding the form.
- No grain, no speckle, no noise texture, no fine scratches all over the metal, no photo-like wrinkles or skin pores.
- Hair and beards as a few big clumps (3-5 locks), each with one light edge; never individual strands.
- Faces simplified like a game sprite: at most two lines on the forehead and one under each eye; slightly stronger brows and darker
  eye sockets so the face reads at small size.
- Metal: no diagonal glare streaks, no white reflections; light shows as one soft lighter area on the side facing the light.
- Curves and edges step evenly (1-1-2-2 pixels), no ragged stair-steps.
- Every pixel must be a colour from js/palette.js. No other colours, no anti-aliasing, no gradients, no blur, no glow.
- One pixel size everywhere: each reference is 180x153 art pixels drawn at 6x (each art pixel one 6x6 block). Clean, hard outlines
  in the darkest obsidian tones. Light from the upper left.
- No blood anywhere: damage only as dents, scratches and torn cloth.
- No hands, no arms below the shoulders, no weapons (those are separate layers in the game).
- Solid pure magenta (#FF00FF, exactly 255,0,255) background, with no magenta or pink bleeding into the edges.'''
FOES=[
 ('Oren','he','Captain Oren, a hard, mean pirate captain who runs cargoes for a cult',
  'a weathered, tanned face, cold grey eyes under heavy brows, a broken scarred nose, a long black beard and moustache, black hair tied back',
  'a torn, patched off-white linen shirt open at the neck, a heavy gold-buckled leather belt, a black sea cloak with a deep red lining falling behind both shoulders',
  ['SHOULDERS: rounded bronze shoulder plates with gold rivets, worn and dented.',
   'HAT: a black bicorne pirate hat with a thin gold edge and a small red cockade; two thin black braids hang from under it beside his face.',
   'LOWER CHEST: a band of riveted bronze plates over the belt.',
   'CUIRASS: a riveted bronze breastplate with a gold clasp down the middle, salt-stained, dented.']),
 ('Isolde','she','Isolde, a cold, precise cult enforcer and archer\'s captain, protective of her partner',
  'a fair, freckle-free face, green-grey eyes, a straight nose, a small firm mouth; long straight dark red hair falling past her shoulders, a thin gold circlet',
  'a torn pale-blue linen dress with a leather belt and small pouches, a dark night-violet cloak behind both shoulders',
  ['SHOULDERS: small brown leather shoulder caps, scuffed.',
   'CAP: a small olive-green wool hunting cap worn forward, with one cream and coral feather at its side. It must not cover her face.',
   'LOWER CHEST: a band of woven brown leather strips round her hips over the belt.',
   'CUIRASS: a brown boiled-leather bodice laced down the front.']),
 ('Aisling','she','Aisling, a beautiful, unhinged high priestess of a drowned cult, all white silk and ivory',
  'a pale porcelain face, violet eyes, a fine nose, red lips (lip colour only, no blood), long wavy golden-blonde hair with a thin red ribbon braided at one temple',
  'a torn white silk gown with a thin gold belt and gold trim, a ragged white silk mantle falling behind both shoulders like torn wings',
  ['SHOULDERS: small ivory pauldrons with fine gold engraving.',
   'HAIR ORNAMENT: a small gold filigree comb on one side of her head. Nothing else on her head.',
   'LOWER CHEST: an ivory plate band round her hips, gold-engraved, with a deep red silk sash hanging at one side.',
   'CUIRASS: an ivory breastplate with fine gold engraving and a red silk cord at one shoulder.']),
 ('Gang','he','one of the Grey Men, a cult footman: gaunt, silent, dangerous',
  'a gaunt, pale, hairless face, deep-set grey eyes, hollow cheeks, a thin hard mouth, grey stubble',
  'a long dark grey wool robe buttoned to the throat, a thin chain with a small black stone at the chest, a dark grey cloak behind both shoulders with two round bone clasps',
  ['SHOULDERS: dark blackened-steel pauldrons, plain and heavy.',
   'HOOD: a deep black wool hood over his head, open at the face. It must not cover his eyes.',
   'LOWER CHEST: a band of dark steel plates over the robe at the hips.',
   'CUIRASS: a dark blackened-steel breastplate with a black cowl folded over its top edge.']),
 ('Miguel','he','Miguel Alberto Ibarra, a tired, proud old Spanish soldier of fortune holding an island fort',
  'a lean, tanned, lined face, tired dark eyes, a thin black waxed moustache and pointed goatee; a black wide-brimmed felt hat',
  'a loose off-white linen shirt with two crossed brown leather straps over the chest, a wide brown sash at the waist, a black cloak behind both shoulders with two round brass clasps',
  ['(none)','(none)','(none)',
   'CUERA: a sleeveless brown leather soldier\'s coat (cuera) of layered hide, closed down the front, the crossed straps over it. This is his only armour.']),
 ('August','he','August, a tall, beautiful, stern holy knight (secretly an angel; show nothing angelic)',
  'a noble, calm face, grey-blue eyes, a straight nose, a short brown beard, long straight brown hair past his shoulders, a thin silver circlet',
  'bare-chested and muscular, a small teal stone on a silver chain at his throat, dark trousers',
  ['SHOULDERS: polished blue-steel pauldrons, rounded, plain.',
   'GORGET: a blue-steel collar of overlapping plates round his neck.',
   'LOWER CHEST: blue-steel tassets with the long white tabard hanging between them.',
   'CUIRASS: a polished blue-steel breastplate with a long white linen tabard with a thin gold edge over its middle.']),
]
R=json.loads(__import__('subprocess').check_output(['node','-e',"const vm=require('vm'),fs=require('fs');const c={};vm.createContext(c);vm.runInContext(fs.readFileSync('js/palette.js','utf8').replace(/\\bconst RAMPS\\b/,'RAMPS'),c);console.log(JSON.stringify(c.RAMPS))"]))
SKIN={h.lower() for r in ('skin','flush','pale') for h in R.get(r,[])[1:]}  # not the outline step
def rgba(p):return Image.open(p).convert('RGBA')
def comp(k,arm=True):
  c=rgba(f'img/bodies/{k}_base.png')
  if arm:
    a=rgba(f'img/bodies/{k}.png')
    for i in range(4):c.alpha_composite(a.crop((i*180,0,i*180+180,153)))
  f=f'img/faces/{k}.png';x,y,w,h=MAN[k]['face']
  if os.path.exists(f) and MAN[k].get('strip',1):c.alpha_composite(rgba(f).crop((0,0,w,h)),(x,y))
  return c
def onmag(im,s):b=Image.new('RGBA',im.size,(255,0,255,255));b.alpha_composite(im);return b.convert('RGB').resize((im.width*s,im.height*s),Image.NEAREST)
def build(n,k,pr,who,face,bare,pieces):
  low=k.lower();x,y,w,h=MAN[k]['face'];c=comp(k);onmag(c,6).save(f'art/raw/{low}_now.png');onmag(comp(k,False),6).save(f'art/raw/{low}_bare_now.png')
  head=onmag(comp(k,False).crop((x,y,x+w,y+h)),8);r=Image.new('RGB',(3*w*8+80,h*8),(255,0,255))
  for i in range(3):r.paste(head,(i*(w*8+40),0))
  r.save(f'art/raw/{low}_faces_ref.png')
  a=np.array(comp(k,False).crop((x+20,y+20,x+w-20,y+h-12)));m=a[...,3]>0;u,cnt=np.unique(a[m][:,:3],axis=0,return_counts=True)
  ok=np.array([('#%02x%02x%02x'%tuple(c)) in SKIN for c in u]);top=sorted(u[ok][np.argsort(-cnt[ok])][:4].tolist(),key=lambda c:sum(c))
  sw=Image.new('RGB',(540,420),(255,0,255))
  for i,c in enumerate(top):sw.paste(tuple(c),(20+i*130,20,130+i*130,400))
  sw.save(f'art/raw/{low}_skin_ref.png');hexs=', '.join('#%02x%02x%02x'%tuple(c) for c in top)
  P=pr.capitalize();po={'he':'his','she':'her'}[pr];PO=po.capitalize();ob={'he':'him','she':'her'}[pr]
  worn=[p for p in pieces if p!='(none)']
  armour='\n'.join(f'{i+1}. {p}' for i,p in enumerate(worn))
  txt=f'''{who.split(",")[0]}: GPT repaint, 3 replies in ONE conversation (Jamil relays; Claude imports all foes in one batch).
Attach to every reply: {low}_bare_now.png, {low}_now.png, {low}_skin_ref.png, style_ref_gpt.png, palette.js
(and for reply 3 also {low}_faces_ref.png). Save the replies as {low}_body_bare_gpt.png, {low}_body_armoured_gpt.png, {low}_faces_gpt.png.

=== Reply 1 ({low}_body_bare_gpt.png, exactly 1080x918) ===
Paint {who}: original gothic pixel art in exactly the style of style_ref_gpt.png, no likeness of any existing character.
Keep the design and colours of {low}_bare_now.png (how {pr} looks in the game now without armour), but paint {ob} fresh with real craft:
its drawing is rough; yours must be clean.
{PO} face: {face}. Skin painted ONLY in the four tones of {low}_skin_ref.png ({hexs}).
Without armour: {bare}.
Lay {ob} out exactly like {low}_bare_now.png: same canvas, same framing, head, neck, shoulders and torso in the same places and
sizes (paint natural shoulders where the reference has round pale stubs).

=== Reply 2 ({low}_body_armoured_gpt.png, exactly 1080x918) ===
The same {"woman" if pr=="she" else "man"}, the SAME face, hair and clothes as reply 1, pixel for pixel where nothing covers them, now in {po} armour,
laid out exactly like {low}_now.png (each part in the same place and shape; they come off one by one in the game):
{armour}
Worn, used and dented, not shiny new; colours as in {low}_now.png.

=== Reply 3 ({low}_faces_gpt.png) ===
Three copies of {po} head from reply 1 (with exactly what reply 1 has on the head), laid out exactly like {low}_faces_ref.png: same canvas size, three panels in
the same places, each head the same size and position, magenta between them. Change ONLY the expression (eyes, brows, the skin around
them, the mouth); hair, head shape, ears, jaw, neck and outline stay exactly as in reply 1.
1. LEFT, calm: exactly {po} face from reply 1.
2. MIDDLE, hurt: {pr} has just taken a heavy blow: a wince of real pain, eyes squeezed or shocked, brows knotted, teeth or lips tight. No blood, no wounds, no tears.
3. RIGHT, angry: {po} own turn to strike: brows driven down, eyes fixed and hard, the mouth set or bared in fury. In character, not cartoonish.

=== Art rules (all replies) ===
{STYLE}
Before you answer, check: same canvas size and framing as the reference, the same face in every reply, skin only in the four tones of
{low}_skin_ref.png, one pixel size, flat clean shading with no grain, no hands, palette colours only.
'''
  d=f'art/gpt_pack/{n}_{low}';os.makedirs(d,exist_ok=True)
  open(f'{d}/0_prompt.txt','w').write(txt)
  for f in (f'art/raw/{low}_bare_now.png',f'art/raw/{low}_now.png',f'art/raw/{low}_skin_ref.png',f'art/raw/{low}_faces_ref.png','art/raw/style_ref_gpt.png','js/palette.js'):
    shutil.copy(f,d)
DONE={'Oren','Isolde'}  # imported 2 Dec (GPT, pack test): rebuilding its refs would show the new art as 'now'
for n,f in enumerate(FOES,1):
  if f[0] not in DONE:build(n,*f)
with zipfile.ZipFile('art/gpt_pack.zip','w',zipfile.ZIP_DEFLATED) as z:
  for r,_,fs in os.walk('art/gpt_pack'):
    for f in sorted(fs):z.write(os.path.join(r,f),os.path.relpath(os.path.join(r,f),'art'))
print('pack',os.path.getsize('art/gpt_pack.zip')//1024,'KB')
