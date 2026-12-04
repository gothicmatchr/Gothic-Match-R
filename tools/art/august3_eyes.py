"""August3's eyes (Jamil 4 Dec: GPT painted them as dark shut lids). In the open-eyed frames (0 idle, 1 wind-up, 5 thrust)
each eye's dark slit becomes a lash line above + white, brown iris, black pupil; hurt/strike/defeated keep GPT's lids.
Seeds = (frame, cell y, cell x) of each slit in state 0; every state is searched +-3 px round them. Run after
import_whole.py August3 + clean_strays.py August3."""
from PIL import Image
import numpy as np
P='img/bodies/August3_frames.png';PW,PH=180,159
SEEDS={0:[(51,80),(51,89)],1:[(49,97),(50,109)],5:[(59,84),(59,92)]}
FULL={5}  # thrust: a short glare under the brows: paint the whole slit, no lash row
a=np.array(Image.open(P).convert('RGBA'));A=a.astype(int);L=.3*A[...,0]+.59*A[...,1]+.11*A[...,2]
cols={tuple(c) for c in A[...,:3][A[...,3]>0].reshape(-1,3)}
near=lambda t:min(cols,key=lambda c:sum((c[i]-t[i])**2 for i in range(3)))
WH=near((236,228,212));IR=near((96,62,36));PU=near((18,14,16));LA=near((40,26,22))
dark=lambda y,x:A[y,x,3]>0 and L[y,x]<50
n=0
for f,seeds in SEEDS.items():
  for s in range(a.shape[1]//PW):
    used=[]
    for sy,sx in seeds:
      best=None
      for y in range(sy-3,sy+4):
        for x0 in range(sx-5,sx+6):
          Y,X=f*PH+y,s*PW+x0
          if not dark(Y,X):continue
          lo=X
          while dark(Y,lo-1) and X-lo<6:lo-=1
          hi=X
          while dark(Y,hi+1) and hi-X<6:hi+=1
          sc=abs((lo+hi)/2-s*PW-sx)*2+abs(y-sy)-(hi-lo)  # nearest slit to the seed, longer is better
          if hi-lo>=3 and not any(lo<=u1 and hi>=u0 for u0,u1 in used) and (best is None or sc<best[3]):best=(Y,lo,hi,sc)
      if not best or best[2]-best[1]<3:print('no eye',f,s,sy,sx);continue
      Y,lo,hi=best[:3];used.append((lo,hi));inner=list(range(lo,hi+1)) if f in FULL else list(range(lo+1,hi));k=len(inner)
      pat={2:'WP',3:'WPW',4:'WIPW',5:'WIPIW',6:'WIPIWW',7:'WWIPIWW',8:'WWIPIWWW'}.get(k,'P'*k)
      for x,ch in zip(inner,pat):a[Y,x,:3]={'W':WH,'I':IR,'P':PU}[ch]
      if f not in FULL:
        for x in range(lo+1,hi):a[Y-1,x,:3]=LA;a[Y-1,x,3]=255
      n+=1
Image.fromarray(a).save(P);print(P,n,'eyes')
