"""August3's eyes (Jamil 4 Dec): GPT's own eyes stay (painted-on whites/pupils read stuck on, reverted). Only errant pixels
round them are cleaned in the open-eyed frames (0 idle, 1 wind-up, 5 thrust): GPT's dull pink specks over the lids and lone
white glints that touch no dark eye pixel take their commonest neighbour's colour. Run after import_whole.py August3 + clean_strays.py."""
from PIL import Image
import numpy as np
from collections import Counter
P='img/bodies/August3_frames.png';PW,PH=180,159
BOX={0:(74,45),1:(90,43),5:(78,53)}  # eye band (cell x, y), 26 x 14
a=np.array(Image.open(P).convert('RGBA'));A=a.astype(int)
L=lambda p:.3*p[0]+.59*p[1]+.11*p[2]
MAUVE={(98,60,55),(211,134,96),(187,113,91),(166,97,87),(109,60,68),(145,81,63)}  # GPT's dull pink specks (the face's own ramp has none)
pink=lambda p:tuple(int(v) for v in p[:3]) in MAUVE
n=0
for f,(bx,by) in BOX.items():
  for s in range(a.shape[1]//PW):
    for y in range(f*PH+by,f*PH+by+14):
      for x in range(s*PW+bx,s*PW+bx+26):
        p=A[y,x]
        if not p[3]:continue
        nb=[tuple(A[y+dy,x+dx,:3]) for dy in (-1,0,1) for dx in (-1,0,1) if (dy or dx) and A[y+dy,x+dx,3]]
        lone=L(p)>215 and (f==5 or not any(L(q)<60 for q in nb))  # thrust: GPT put one glint beside one eye only
        if pink(p) or lone:
          ok=[q for q in nb if not pink(q) and L(q)<=215]
          if ok:a[y,x,:3]=Counter(ok).most_common(1)[0][0];n+=1
Image.fromarray(a).save(P);print(P,n,'px')
