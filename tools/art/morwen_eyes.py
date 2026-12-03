"""Morwen: hand-placed gold eyes with a dark pupil on every whole frame but hurt (3) and defeated (4), whose eyes are shut.
Run after import_whole.py Morwen. python3 tools/art/morwen_eyes.py <preview.png> <eyes_zoom.png> --save"""
import numpy as np, sys
from PIL import Image
import os
P='img/bodies/Morwen_frames.png'; im=np.asarray(Image.open(P).convert('RGBA')).astype(int); W,H=180,159
h=lambda s:[int(s[i:i+2],16) for i in (0,2,4)]
D,G1,G2,Cn=h('141114'),h('e89a46'),h('fac883'),h('3d1b2d')
E_={}
for x,c in zip(range(801,806),[Cn,G1,D,G2,Cn]): E_[(x,50)]=c
for x,c in zip(range(813,818),[Cn,G2,D,G1,Cn]): E_[(x,50)]=c
ref=im[34:66,775:840]; refm=ref[...,3]>0
ADJ={2:2}
out=im.copy(); rep=[]; CR=[]
for f in range(6):
  for s in (4,3,2,1,0):
    ox,oy=s*W,f*H; best=None
    for dy in range(-10,11):
      for dx in range(-12,13):
        y0,x0=oy+34+dy,ox+55+dx
        if y0<oy or x0<ox: continue
        c=im[y0:y0+32,x0:x0+65]
        if c.shape[:2]!=ref.shape[:2]: continue
        m=refm&(c[...,3]>0); e=np.abs(c[...,:3]-ref[...,:3]).sum(-1)[m].mean() if m.sum()>500 else 1e9
        if best is None or e<best[0]: best=(e,dx+ox-720,dy+oy)
    if s==4: B4=best
    e,dx,dy=(B4[0],B4[1]+ox-4*W,B4[2]) if s<2 else best;  # hat/hood states: the bare state's head position, in this cell
    rep.append((f,s,round(e),dx-ox+720,dy-oy))
    if f in (3,4): continue  # hurt + defeated: eyes shut
    dy+=ADJ.get(f,0)
    CR.append((f,s,dx,dy))
    for (x,y),c in E_.items():
      X,Y=x+dx,y+dy; q=im[Y,X]
      skin=q[3]>0
      if skin: out[Y,X]=[*c,255]
print(rep)
if '--save' in sys.argv: Image.fromarray(out.astype(np.uint8)).save(P)
Image.fromarray(out.astype(np.uint8)).save(sys.argv[1])

o=Image.new('RGBA',(4*300,5*120),(30,24,36,255)); src=[Image.fromarray(im.astype(np.uint8)),Image.fromarray(out.astype(np.uint8))]
rows=[f for f in range(6) if f!=3]
for f,s,dx,dy in CR:
  if s not in (0,4): continue
  for j in (0,1):
    c=src[j].crop((797+dx,44+dy,822+dx,56+dy)).resize((300,144),0).crop((0,0,300,120))
    o.paste(c,(((0 if s==0 else 2)+j)*300,rows.index(f)*120))
o.save(sys.argv[2])
