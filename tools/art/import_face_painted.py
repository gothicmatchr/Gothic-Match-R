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
      if KEY in ('Harrow','Varro'):x0,y0,x1,y1={'Harrow':(22,10,58,44),'Varro':(20,28,58,72)}[KEY];m=m.copy();m[y0:y1,x0:x1]=False  # match on what must not change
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
FACEBOX={'Harrow':(22,10,58,44),'Varro':(20,28,58,72)}
if KEY in FACEBOX:
  x0,y0,x1,y1=FACEBOX[KEY];M=np.zeros(B.shape[:2],bool);M[y0:y1,x0:x1]=True;M&=B[...,3]>0
  if KEY=='Harrow':  # his scar (mouth corner up the cheek) stays as painted: GPT faded it in the new faces
    sc=np.zeros_like(M);sc[21:35,43:55]=True;M&=~(sc&(B[...,:3].sum(-1)>400))
out=np.zeros((FH,240,4),np.uint8)
for i in range(3):
  p=base_rgb=B[...,:3] if i==0 else panel(i,*SH[i])
  q=P[((p[...,None,:]-P[None,None])**2).sum(-1).argmin(-1)]
  Mi=M
  if KEY in FACEBOX:Mi=M&ndimage.binary_dilation(ndimage.binary_opening(np.abs(q-B[...,:3]).sum(-1)>30),iterations=1) if i else M&False
  out[:,i*80:i*80+80][Mi]=np.concatenate([q,np.full(q.shape[:2]+(1,),255)],-1)[Mi].astype(np.uint8)
Image.fromarray(out,'RGBA').save('img/faces/'+KEY+'.png')
prev=Image.new('RGBA',(250,FH),'#333')
for i in range(3):
  o=base.copy();o.alpha_composite(Image.fromarray(out[:,i*80:i*80+80],'RGBA'));prev.alpha_composite(o,(i*85,0))
prev.resize((2000,FH*8),Image.NEAREST).save(SP+'/chk3.png')
m=Image.fromarray((M*255).astype(np.uint8)).resize((320,FH*4),Image.NEAREST);m.save(SP+'/mask.png')
