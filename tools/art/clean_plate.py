"""Hand-style cleanup of GPT armour plates (Jamil 2 Dec 2026: AI art must not read as "AI slop"; a blind whole-figure filter
was rejected). Per piece cell of img/bodies/<Key>.png: steel (obsidian/silver/bone/moon pixels, plus small brown/skin specks
lying on it) is re-shaded from its own smoothed light into a few flat tones; gold is re-shaded the same way into 3 tones + a
highlight; the darkest steps (outlines, gaps between scales) and larger brown parts (straps, buckles) are kept.
Usage: python3 tools/art/clean_plate.py ramps.json Lorcan 0,3 [--sig 2.2] [--gsig 1] [--out img]"""
import sys,json,os,numpy as np
from PIL import Image
from scipy import ndimage
a=sys.argv[1:];R=json.load(open(a[0]));KEY=a[1];CELLS=[int(c) for c in a[2].split(',')]
opt=lambda n,d:type(d)(a[a.index(n)+1]) if n in a else d
SIG=opt('--sig',3.0);GSIG=opt('--gsig',1.0);OUT=opt('--out','img')
rgb=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5));W={}
for r,cs in R.items():
  for i,c in enumerate(cs):W.setdefault(rgb(c),(r,i))
STEEL=[rgb(R['obsidian'][i]) for i in (1,2,3,4,5)]+[rgb(R['silver'][3])]; SQ=[.14,.24,.28,.2,.11,.03]   # tones + their shares
GOLD=[rgb(R['gold'][i]) for i in (2,3,4,5)]; GQ=[.25,.40,.27,.08]
def lum(p):return p[...,:3].astype(float)@[.299,.587,.114]
def reshade(o,mask,sig,tones,q):
  L=lum(o);w=ndimage.gaussian_filter(mask.astype(float),sig);s=ndimage.gaussian_filter(L*mask,sig)/np.maximum(w,1e-6)
  s=.8*s+.2*L  # mostly the broad painted form, a little of its detail
  v=s[mask];cut=np.quantile(v,np.cumsum(q)[:-1]);idx=np.searchsorted(cut,s)
  for k,t in enumerate(tones):o[mask&(idx==k),:3]=t
def clean(p):
  o=p.copy();op=o[...,3]>0
  cls=np.full(op.shape,'',object)
  for y,x in zip(*np.nonzero(op)):cls[y,x]=W.get(tuple(int(v) for v in o[y,x,:3]),('?',0))
  r=np.vectorize(lambda c:c[0] if c else '')(cls);i=np.vectorize(lambda c:c[1] if c else -1)(cls)
  dark=(r=='obsidian')&(i==0)|(r=='gold')&(i<=1)|(r=='leather')&(i<=1)
  steel=op&np.isin(r,['obsidian','silver','bone','moon'])&~dark
  gold=op&(r=='gold')&~dark
  brown=op&np.isin(r,['leather','skin'])&~dark
  lab,n=ndimage.label(brown);sz=ndimage.sum(brown,lab,range(1,n+1))
  for k in range(n):
    if sz[k]<8:
      m=lab==k+1;near=ndimage.binary_dilation(m,np.ones((3,3)))&~m
      (gold if (near&gold).sum()>(near&steel).sum() else steel)[m]=True
  if steel.sum()>30:reshade(o,steel,SIG,STEEL,SQ)
  if gold.sum()>30:reshade(o,gold,GSIG,GOLD,GQ)
  return o
im=np.array(Image.open(f'img/bodies/{KEY}.png').convert('RGBA'))
for c in CELLS:im[:,c*180:(c+1)*180]=clean(im[:,c*180:(c+1)*180])
os.makedirs(f'{OUT}/bodies',exist_ok=True);Image.fromarray(im,'RGBA').save(f'{OUT}/bodies/{KEY}.png',optimize=True);print('cleaned',KEY,CELLS)
