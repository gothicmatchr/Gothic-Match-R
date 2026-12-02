"""Cut a foe's cloak out of its imported base sprite -> img/bodies/<Key>_bare.png (Jamil 2 Dec: Dask's cloak comes off with
his last armour piece). Cloak = the cloth ramps (default midnight + oxblood), then any trim (gold/silver/moon/bone/verdigris) or
outline (obsidian) pixel touching removed cloth that doesn't touch skin/leather. Usage: python3 tools/art/strip_cloak.py Dask ramps.json"""
import json,sys
from PIL import Image
key,rp=sys.argv[1],sys.argv[2];cloth=set((sys.argv[3] if len(sys.argv)>3 else 'midnight,oxblood').split(','))
R=json.load(open(rp));m={}
for k,v in R.items():
  for h in v:m.setdefault(h.lower(),k)
im=Image.open('img/bodies/%s_base.png'%key).convert('RGBA');W,H=im.size;px=im.load()
def ramp(x,y):
  r,g,b,a=px[x,y];return None if a<128 else m.get('#%02x%02x%02x'%(r,g,b),'?')
cls={(x,y):ramp(x,y) for y in range(H) for x in range(W)}
gone={p for p,c in cls.items() if c in cloth}
N=lambda x,y:[(x+dx,y+dy) for dx in(-1,0,1) for dy in(-1,0,1) if (dx or dy) and 0<=x+dx<W and 0<=y+dy<H]
keep={'skin','leather'}
for _ in range(3):
  add=set()
  for p,c in cls.items():
    if p in gone or c is None or c in keep:continue
    if c in ('gold','silver','moon','bone','verdigris','obsidian','?'):
      nb=N(*p)
      if any(q in gone for q in nb) and not any(cls[q] in keep for q in nb):add.add(p)
  if not add:break
  gone|=add
for p in gone:px[p]=(0,0,0,0)
# then keep only the main body: trim lines and specks left floating where the cloak was go too (4-connected, so a thin
# trim line touching the body only at a corner is cut off)
from scipy import ndimage
import numpy as np
a=np.array(im);lab,k=ndimage.label(a[...,3]>=128)
if k>1:
  big=np.argmax(ndimage.sum(np.ones_like(lab),lab,range(1,k+1)))+1;a[(lab!=big)&(lab>0)]=0;im=Image.fromarray(a);print('floating bits cleared:',k-1)
# collar trim lines still hanging off the neck: prune thin dangling strokes (a non-skin pixel with <=2 opaque neighbours) until none
# are left; the body's own outline always has the skin inside it as a third neighbour, so it stays
a=np.array(im);skin=np.zeros(a.shape[:2],bool)
for y in range(H):
  for x in range(W):
    if a[y,x,3]>=128 and m.get('#%02x%02x%02x'%tuple(a[y,x,:3]),'?') in keep:skin[y,x]=True
n=0
while True:
  o=(a[...,3]>=128).astype(int);c=sum(np.roll(np.roll(o,dy,0),dx,1) for dy in(-1,0,1) for dx in(-1,0,1) if dy or dx)
  cut=(o==1)&(c<=2)&~skin
  if not cut.any():break
  a[cut]=0;n+=int(cut.sum())
im=Image.fromarray(a);print('dangling strokes pruned:',n)
# a tall collar's trim (2 px thick, joined at the neck) survives that: clear every non-skin pixel inside the foe's collar boxes
COLLAR={'Dask':[(48,28,70,84,77),(110,28,132,84,77)]}  # x0,y0,x1,y1, clear-all-above-y in base px, beside the head (Dask's face spans x 72-108)
a=np.array(im);n=0
for x0,y0,x1,y1,ya in COLLAR.get(key,[]):
  for y in range(y0,y1+1):
    for x in range(x0,x1+1):
      if a[y,x,3]>=128 and (y<ya or not skin[y,x]):a[y,x]=0;n+=1  # the trim's shading snapped to skin tones too: above ya all of it goes
lab,k=ndimage.label(a[...,3]>=128)
if k>1:big=np.argmax(ndimage.sum(np.ones_like(lab),lab,range(1,k+1)))+1;a[(lab!=big)&(lab>0)]=0
im=Image.fromarray(a);print('collar trim cleared:',n)
# the beard's dark-red shading shares the cloak's ramps (Jamil 2 Dec: "beard holes"): put back every removed pixel the body encloses,
# and notches up to 2 px wide in a row between body pixels, above the shoulders
a=np.array(im);orig=np.array(Image.open('img/bodies/%s_base.png'%key).convert('RGBA'));o=a[...,3]>=128
fill=ndimage.binary_fill_holes(o)&~o
for y in range(H):
  if y>90:break
  xs=np.where(o[y])[0]
  for i in range(len(xs)-1):
    if 1<xs[i+1]-xs[i]<=3:fill[y,xs[i]+1:xs[i+1]]=True
fill&=orig[...,3]>=128;a[fill]=orig[fill];im=Image.fromarray(a);print('beard/edge holes restored:',int(fill.sum()))
im.save('img/bodies/%s_bare.png'%key);print(key,'cloak pixels removed:',len(gone))
