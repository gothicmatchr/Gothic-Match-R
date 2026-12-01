# Isolde face import (painted-head reference): samples Gemini's 3-panel sheet block by block, keeps only the face (skin mask
# of her painted base), calm = her base face as painted. Usage: python3 tools/art/import_face_painted.py <dir with ramps.json> [Key]
# Key (default Isolde; also Harrow, Varro): reads art/raw/<key>_face.png (ref: <key>_face_ref.png), face box from js/art_manifest.js.
import numpy as np, json, sys, re
from PIL import Image
from scipy import ndimage
SP=sys.argv[1];KEY=sys.argv[2] if len(sys.argv)>2 else 'Isolde'
X0,Y0,FW,FH=json.loads(re.search(r'"'+KEY+r'":\{"face":(\[[0-9,]+\])',open('js/art_manifest.js').read()).group(1))
g=np.asarray(Image.open('art/raw/'+KEY.lower()+'_face.png').convert('RGB').resize((1960,FH*8),Image.BILINEAR),float)  # GPT returns ~2000 wide: squeezed back to the ref's size
base=Image.open('img/bodies/'+KEY+'_base.png').convert('RGBA').crop((X0,Y0,X0+FW,Y0+FH));B=np.asarray(base,float)
R=json.load(open(SP+'/ramps.json'))
cols={tuple(c) for c in B[B[...,3]>0][:,:3].astype(int)}
for k in ('skin','obsidian','midnight','leather','bone'):
  for c in R[k]:cols.add(tuple(int(c[i:i+2],16) for i in (1,3,5)))
P=np.array(sorted(cols),float)
def panel(i,dx=0,dy=0):
  out=np.zeros((FH,80,3))
  for y in range(FH):
    for x in range(80):
      X=i*660+x*8+4+dx;Y=y*8+4+dy
      if 0<=X-2 and X+2<1960 and 0<=Y-2 and Y+2<FH*8:out[y,x]=np.median(g[Y-2:Y+3,X-2:X+3].reshape(-1,3),0)
  return out
# alignment: best shift per panel against the base (GPT's sheets come a little off-grid; panels drift apart)
def quick(i,dx,dy):
  ys=np.arange(FH)*8+4+dy;xs=i*660+np.arange(80)*8+4+dx
  if ys.min()<0 or ys.max()>=g.shape[0] or xs.min()<0 or xs.max()>=g.shape[1]:return None
  return g[ys][:,xs]
SH=[]
for i in range(3):
  best=None;R0=6 if KEY=='Isolde' else 30
  for dx in range(-R0,R0+1,2):
    for dy in range(-R0,R0+1,2):
      q0=quick(i,dx,dy)
      if q0 is None:continue
      m=B[...,3]>0
      if KEY in ('Harrow','Varro'):x0,y0,x1,y1={'Harrow':(22,10,58,44),'Varro':(20,14,58,72)}[KEY];m=m.copy();m[y0:y1,x0:x1]=False  # match on what must not change
      e=np.abs(q0[m]-B[...,:3][m]).mean()
      if best is None or e<best[0]:best=(e,dx,dy)
  SH.append(best[1:]);print('panel',i,'shift',best)
dx,dy=SH[0]
r,gg,b=B[...,0],B[...,1],B[...,2]
skin=(B[...,3]>0)&(r>110)&(r>b+25)&(gg>70)
skin[:{'Isolde':20,'Harrow':0,'Varro':0}.get(KEY,0)]=False  # Isolde: her circlet
M=ndimage.binary_fill_holes(ndimage.binary_closing(skin,iterations=2))
M=ndimage.binary_opening(M,iterations=1)
lab,n=ndimage.label(M);sz=ndimage.sum(M,lab,range(1,n+1));M=lab==(1+int(np.argmax(sz)))  # the face only
# GPT repaints (Harrow: dark skin, the mask above finds his shirt; Varro): a fixed face box (x0,y0,x1,y1 in the face crop),
# and inside it only the pixels the new panel changed (grown by one), so the rest stays the base exactly
FACEBOX={'Harrow':(22,10,58,44),'Varro':(20,14,58,72)}
if KEY in FACEBOX:
  x0,y0,x1,y1=FACEBOX[KEY];M=np.zeros(B.shape[:2],bool);M[y0:y1,x0:x1]=True;M&=B[...,3]>0
  if KEY=='Harrow':  # his scar (mouth corner up the cheek) stays as painted: GPT faded it in the new faces
    sc=np.zeros_like(M);sc[21:35,43:55]=True;M&=~(sc&(B[...,:3].sum(-1)>400))
# FIT (Varro, 1 Dec): GPT repainted every panel (calm too) on a sheet of another size: each head is found by its outline
# on the magenta, scaled onto the base head's box in art pixels (box filter), and taken whole inside the face box
FIT={'Varro'}
PF=np.array(sorted({tuple(c) for c in B[B[...,3]>0][:,:3].astype(int)}|{tuple(int(c[i:i+2],16) for i in (1,3,5)) for k in ('skin','obsidian','leather') for c in R[k]}),float)
RAW=Image.open('art/raw/'+KEY.lower()+'_face.png').convert('RGB')
def fit(i):
  a=np.asarray(RAW,int);mag=(a[...,0]>180)&(a[...,2]>180)&(a[...,1]<90);W=a.shape[1]
  ys,xs=np.where(~mag[:,i*W//3:(i+1)*W//3]);x0,x1,y0,y1=xs.min()+i*W//3,xs.max()+1+i*W//3,ys.min(),ys.max()+1
  by,bx=np.where(B[...,3]>0);X0b,X1b,Y0b,Y1b=bx.min(),bx.max()+1,by.min(),by.max()+1
  h=np.asarray(RAW.crop((x0,y0,x1,y1)).resize((X1b-X0b,Y1b-Y0b),Image.LANCZOS),float)
  o=B[...,:3].astype(float).copy();o[Y0b:Y1b,X0b:X1b]=h;return o
out=np.zeros((FH,240,4),np.uint8)
for i in range(3):
  p=base_rgb=B[...,:3] if i==0 else panel(i,*SH[i])
  if KEY in FIT:p=fit(i)
  PP=PF if KEY in FIT else P
  q=PP[((p[...,None,:]-PP[None,None])**2).sum(-1).argmin(-1)]
  if KEY in FIT:  # clean single-pixel specks: a pixel unlike all 4 neighbours takes their most common colour
    for _ in range(2):
      for y in range(1,FH-1):
        for x in range(1,79):
          nb=[tuple(q[y-1,x]),tuple(q[y+1,x]),tuple(q[y,x-1]),tuple(q[y,x+1])]
          if tuple(q[y,x]) not in nb:
            c=max(set(nb),key=nb.count)
            if nb.count(c)>=3:q[y,x]=c
  Mi=M
  if KEY in FACEBOX:Mi=M&ndimage.binary_dilation(ndimage.binary_opening(np.abs(q-B[...,:3]).sum(-1)>30),iterations=1) if (i or KEY in FIT) else M&False
  out[:,i*80:i*80+80][Mi]=np.concatenate([q,np.full(q.shape[:2]+(1,),255)],-1)[Mi].astype(np.uint8)
if KEY=='Varro':  # Jamil 1 Dec: shrunk to 80 px, GPT's eyes lose their whites and read as shut (he idled looking hurt):
  for i in (0,2):  # calm and threat get his painted open-eye row back (white, iris, pupil); the wince keeps them shut
    for x in list(range(31,37))+list(range(43,49)):out[49,i*80+x]=B[49,x].astype(np.uint8)
Image.fromarray(out,'RGBA').save('img/faces/'+KEY+'.png')
prev=Image.new('RGBA',(250,FH),'#333')
for i in range(3):
  o=base.copy();o.alpha_composite(Image.fromarray(out[:,i*80:i*80+80],'RGBA'));prev.alpha_composite(o,(i*85,0))
prev.resize((2000,FH*8),Image.NEAREST).save(SP+'/chk3.png')
m=Image.fromarray((M*255).astype(np.uint8)).resize((320,FH*4),Image.NEAREST);m.save(SP+'/mask.png')
