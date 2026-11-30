# Isolde face import (painted-head reference): samples Gemini's 3-panel sheet block by block, keeps only the face (skin mask
# of her painted base), calm = her base face as painted. Usage: python3 tools/art/import_face_painted.py <dir with ramps.json>
import numpy as np, json, sys
from PIL import Image
from scipy import ndimage
SP=sys.argv[1]
g=np.asarray(Image.open('art/raw/isolde_face.png').convert('RGB').resize((1960,576),Image.BILINEAR),float)
base=Image.open('img/bodies/Isolde_base.png').convert('RGBA').crop((50,12,130,84));B=np.asarray(base,float)
R=json.load(open(SP+'/ramps.json'))
cols={tuple(c) for c in B[B[...,3]>0][:,:3].astype(int)}
for k in ('skin','obsidian','midnight','leather','bone'):
  for c in R[k]:cols.add(tuple(int(c[i:i+2],16) for i in (1,3,5)))
P=np.array(sorted(cols),float)
def panel(i,dx=0,dy=0):
  out=np.zeros((72,80,3))
  for y in range(72):
    for x in range(80):
      X=i*660+x*8+4+dx;Y=y*8+4+dy
      if 0<=X-2 and X+2<1960 and 0<=Y-2 and Y+2<576:out[y,x]=np.median(g[Y-2:Y+3,X-2:X+3].reshape(-1,3),0)
  return out
# alignment: best sub-block shift of panel 0 against the base
best=None
for dx in range(-6,7,2):
  for dy in range(-6,7,2):
    p=panel(0,dx,dy);m=B[...,3]>0;e=np.abs(p[m]-B[...,:3][m]).mean()
    if best is None or e<best[0]:best=(e,dx,dy)
print('shift',best)
_,dx,dy=best
r,gg,b=B[...,0],B[...,1],B[...,2]
skin=(B[...,3]>0)&(r>110)&(r>b+25)&(gg>70)
skin[:20]=False
M=ndimage.binary_fill_holes(ndimage.binary_closing(skin,iterations=2))
M=ndimage.binary_opening(M,iterations=1)
lab,n=ndimage.label(M);sz=ndimage.sum(M,lab,range(1,n+1));M=lab==(1+int(np.argmax(sz)))  # the face only
out=np.zeros((72,240,4),np.uint8)
for i in range(3):
  p=base_rgb=B[...,:3] if i==0 else panel(i,dx,dy)
  q=P[((p[...,None,:]-P[None,None])**2).sum(-1).argmin(-1)]
  out[:,i*80:i*80+80][M]=np.concatenate([q,np.full(q.shape[:2]+(1,),255)],-1)[M].astype(np.uint8)
Image.fromarray(out,'RGBA').save('img/faces/Isolde.png')
prev=Image.new('RGBA',(250,72),'#333')
for i in range(3):
  o=base.copy();o.alpha_composite(Image.fromarray(out[:,i*80:i*80+80],'RGBA'));prev.alpha_composite(o,(i*85,0))
prev.crop((0,14,250,64)).resize((2000,400),Image.NEAREST).save(SP+'/chk3.png')
m=Image.fromarray((M*255).astype(np.uint8)).resize((320,288),Image.NEAREST);m.save(SP+'/mask.png')
