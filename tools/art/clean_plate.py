"""Hand-style cleanup of GPT armour plates (Jamil 2 Dec 2026: AI art must not read as "AI slop"; a blind whole-figure filter
was rejected). Per piece cell of img/bodies/<Key>.png: steel (obsidian/silver/bone/moon pixels, plus small brown/skin specks
lying on it) is re-shaded from its own smoothed light into a few flat tones; gold is re-shaded the same way into 3 tones + a
highlight; the darkest steps (outlines, gaps between scales) and larger brown parts (straps, buckles) are kept.
Then one hand-placed shine stroke on the breastplate (SHINE, per foe). Usage: python3 tools/art/clean_plate.py ramps.json Lorcan 0,3 [--sig 3] [--gsig 1] [--out img] [--noshine]"""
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
def deglare(p,cell):
  """--deglare (Oren): GPT's glare streaks (bone/skin tones lying on bronze) and stray red specks are filled from the plate around
  them (most common non-glare colour within 2 px, repeated until none are left); everything else stays GPT's. The shirt collar
  (by the neck) and pixels not surrounded by plate are left alone."""
  o=p.copy();op=o[...,3]>0;H,W_=op.shape;yy,xx=np.mgrid[0:H,0:W_]
  def isr(r,lo=0,hi=9):
    S_={rgb(c) for c in R[r][lo:hi]};return np.array([[tuple(int(v) for v in q[:3]) in S_ for q in row] for row in o])
  plate=isr('gold')|isr('leather')
  bad=op&(isr('bone')|isr('skin')|isr('oxblood'))&~((yy<84)&(xx>=64)&(xx<=116))
  near=ndimage.uniform_filter(plate.astype(float),7)>.35;bad&=near
  key=(o[...,0].astype(int)<<16)|(o[...,1].astype(int)<<8)|o[...,2]
  for _ in range(6):
    if not bad.any():break
    new=bad.copy()
    for y,x in zip(*np.nonzero(bad)):
      ys,xs=slice(max(0,y-2),y+3),slice(max(0,x-2),x+3);ok=plate[ys,xs]&~bad[ys,xs]&op[ys,xs]
      if ok.sum()<3:continue
      v,n=np.unique(key[ys,xs][ok],return_counts=True);m=int(v[n.argmax()]);o[y,x,:3]=[m>>16,(m>>8)&255,m&255];new[y,x]=False;plate[y,x]=True
    key=(o[...,0].astype(int)<<16)|(o[...,1].astype(int)<<8)|o[...,2];bad=new
  return o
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
for c in CELLS:im[:,c*180:(c+1)*180]=deglare(im[:,c*180:(c+1)*180],c) if '--deglare' in a else clean(im[:,c*180:(c+1)*180])
SHINE={'Lorcan':(3,[((89,90),(95,98),(104,109),'oCsc'),((99,90),(102,94),(106,99),'s')])}  # cell, strokes: start, bend, end, tones across
def shine(o,strokes):
  """a pixel artist's glint on the steel (upper-left light): a band of tones across the stroke (o obsidian 5, s silver 3,
  C silver 4 core, c silver 3), painted on steel pixels only, so straps and trim stay on top"""
  T={'o':rgb(R['obsidian'][5]),'s':rgb(R['silver'][3]),'C':rgb(R['silver'][4]),'c':rgb(R['silver'][3])}
  st=set(STEEL)|set(T.values())
  ok=lambda y,x:0<=y<153 and 0<=x<180 and o[y,x,3] and tuple(int(v) for v in o[y,x,:3]) in st
  for (x0,y0),(x1,y1),(x2,y2),tones in strokes:
    pts={(round((1-t)**2*x0+2*(1-t)*t*x1+t*t*x2),round((1-t)**2*y0+2*(1-t)*t*y1+t*t*y2)) for t in np.linspace(0,1,80)}
    for x,y in pts:
      for k,ch in enumerate(tones):
        xx=x+k-tones.find('C') if 'C' in tones else x+k
        if ok(y,xx):o[y,xx,:3]=T[ch]
if '--noshine' not in a and KEY in SHINE:
  c,strokes=SHINE[KEY];v=im[:,c*180:(c+1)*180];shine(v,strokes)
os.makedirs(f'{OUT}/bodies',exist_ok=True);Image.fromarray(im,'RGBA').save(f'{OUT}/bodies/{KEY}.png',optimize=True);print('cleaned',KEY,CELLS)
