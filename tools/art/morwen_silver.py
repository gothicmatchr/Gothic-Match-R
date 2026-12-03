"""Morwen's dagger blades silver (Jamil 3 Dec). Blade boxes per frame row (panel px, 180x159 panels, same box in all 5 armour
columns); inside them every light, non-gold pixel is re-shaded on the silver ramp by luminance (dark outlines kept).
Run after morwen_pale.py. Boxes follow the floored frames (floor_whole.py): re-check them after a re-import."""
import sys
from PIL import Image
import numpy as np
SIL=['#4a505e','#6e7684','#9aa2ae','#c4cad2','#eceef2']
SIL=[[int(h[i:i+2],16) for i in (1,3,5)] for h in SIL]
BOX={0:[(50,90,68,116),(49,132,69,159)],
     1:[(48,38,65,63),(42,83,60,108)],
     2:[(43,114,74,140),(89,140,116,159)],
     3:[(50,93,67,115),(49,136,69,159)],
     5:[(54,135,78,159)]}  # 3 Dec: moved for SIZE 1.05 (from the floor) + 2 px margin
PW,PH=180,159
def gold(r,g,b):return r>150 and r-b>90 and g-b>40   # orange/gold bands and pommels
P=sys.argv[1] if len(sys.argv)>1 else 'img/bodies/Morwen_frames.png'
a=np.array(Image.open(P).convert('RGBA'));n=0
for row,boxes in BOX.items():
  for col in range(5):
    for x0,y0,x1,y1 in boxes:
      for y in range(row*PH+y0,row*PH+y1):
        for x in range(col*PW+x0,col*PW+x1):
          r,g,b,al=(int(v) for v in a[y,x])
          if al<200:continue
          L=.3*r+.59*g+.11*b
          if L<95 or gold(r,g,b) or r-g>85:continue  # robe pinks
          i=min(4,max(0,int((L-95)/(235-95)*5)));a[y,x,:3]=SIL[i];n+=1
Image.fromarray(a).save(P);print(P,n,'px')
