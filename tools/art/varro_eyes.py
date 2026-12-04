"""Varro: hand-placed eyes (white, iris, pupil, lid) on every whole frame but the hurt one. Run after import_whole.py Varro.
python3 tools/art/varro_eyes.py <preview.png> <eyes_zoom.png> --save"""
import numpy as np, sys
from PIL import Image
P='img/bodies/Varro_frames.png'; im=np.asarray(Image.open(P).convert('RGBA')).astype(int); W,H=180,159
h=lambda s:[int(s[i:i+2],16) for i in (0,2,4)]
D,Wt,Ir,Lid,Cn=h('161212'),h('c8bdb1'),h('2d2e47'),h('2e2018'),h('492f1f')
# eye patch, relative to cell (4,0) coords; base cell origin x=720 (3 Dec: after SIZE 1.04 + floor)
E_={}
# 4 Dec (Jamil: "idling eyes look cheap"): 6 wide, heavy upper lid that drops at the outer corner, blue iris round the pupil
# (sapphire ramp, like GPT's painting), soft lower lid under the white
Ib,Il=h('2a48a8'),h('3e6ed0')
for x in range(802,808): E_[(x,46)]=Lid
for x in range(813,819): E_[(x,46)]=Lid
for x,c in zip(range(802,808),[Lid,Wt,Ib,D,Il,Wt]): E_[(x,47)]=c
for x,c in zip(range(813,819),[Wt,Il,D,Ib,Wt,Lid]): E_[(x,47)]=c
for x in (803,804,805,806): E_[(x,48)]=Cn
for x in (814,815,816,817): E_[(x,48)]=Cn
ref=im[30:62,780:845]; refm=ref[...,3]>0
out=im.copy(); rep=[]; CR=[]
for f in range(6):
  for s in (4,3,2,1,0):
    ox,oy=s*W,f*H; best=None
    for dy in range(-10,11):
      for dx in range(-12,13):
        y0,x0=oy+30+dy,ox+60+dx
        if y0<oy or x0<ox: continue
        c=im[y0:y0+32,x0:x0+65]
        if c.shape[:2]!=ref.shape[:2]: continue
        m=refm&(c[...,3]>0); e=np.abs(c[...,:3]-ref[...,:3]).sum(-1)[m].mean() if m.sum()>500 else 1e9
        if best is None or e<best[0]: best=(e,dx+ox-720,dy+oy)
    if s==4: B4=best
    e,dx,dy=(B4[0],B4[1]+ox-4*W,B4[2]) if s<2 else best;  # hat/hood states: the bare state's head position, in this cell
    rep.append((f,s,round(e),dx-ox+720,dy-oy))
    if f==3: continue  # hurt frame keeps GPT's wide eyes
    dy+={1:1,5:1}.get(f,0)
    CR.append((f,s,dx,dy))
    for (x,y),c in E_.items():
      X,Y=x+dx,y+dy; q=im[Y,X]
      skin=q[3]>0 and q[0]-q[2]>40 or tuple(q[:3])in{tuple(D),tuple(Wt),tuple(h('bf9765')),tuple(h('5e5254')),tuple(h('2e2018')),tuple(h('492f1f')),tuple(h('2a48a8')),tuple(h('3e6ed0'))}
      if skin: out[Y,X]=[*c,255]
print(rep)
if '--save' in sys.argv: Image.fromarray(out.astype(np.uint8)).save(P)
Image.fromarray(out.astype(np.uint8)).save(sys.argv[1])

o=Image.new('RGBA',(4*300,5*120),(30,24,36,255)); src=[Image.fromarray(im.astype(np.uint8)),Image.fromarray(out.astype(np.uint8))]
rows=[f for f in range(6) if f!=3]
for f,s,dx,dy in CR:
  if s not in (0,4): continue
  for j in (0,1):
    c=src[j].crop((797+dx,39+dy,822+dx,51+dy)).resize((300,144),0).crop((0,0,300,120))
    o.paste(c,(((0 if s==0 else 2)+j)*300,rows.index(f)*120))
o.save(sys.argv[2])
