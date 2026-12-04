"""Steel blades for whole-frame foes whose GPT blades came out tinted (Jamil 3 Dec: "check everyone's blade for discoloration").
Isolde: her violet blade = two colours used nowhere else -> straight swap. August: rose/peach blade shares tones with skin and
plate -> per-row boxes (panel px, same in all 5 columns), light non-orange pixels re-shaded on the silver ramp by luminance.
Morwen has her own tool (morwen_silver.py). Run after any re-import of these foes (August after august_blade.py).
Usage: python3 tools/art/blade_silver.py Isolde August"""
import sys
from PIL import Image
import numpy as np
hx=lambda h:[int(h[i:i+2],16) for i in (1,3,5)]
SIL=[hx(h) for h in ['#4a505e','#6e7684','#9aa2ae','#c4cad2','#eceef2']]
SWAP={'Isolde':{'#6c3b55':'#6e7684','#a56d85':'#9aa2ae'}}
BOX={'August':{0:[(46,102,57,159)],1:[(31,10,45,75,1)],3:[(47,95,59,159)]}}  # 4 Dec: August SIZE 1.2 -> 1.35 (boxes scaled; frame 5's blade tip now below the cell)  # 5th value 1 = no skin in the box: every light pixel
PW,PH=180,159
for key in sys.argv[1:]:
    P='img/bodies/%s_frames.png'%key;a=np.array(Image.open(P).convert('RGBA'));n=0
    for f,t in SWAP.get(key,{}).items():
        m=(a[...,:3]==hx(f)).all(-1)&(a[...,3]>0);a[m,:3]=hx(t);n+=int(m.sum())
    for row,boxes in BOX.get(key,{}).items():
        for col in range(a.shape[1]//PW):
            for bx in boxes:
                x0,y0,x1,y1=bx[:4];allp=len(bx)>4
                for y in range(row*PH+y0,row*PH+y1):
                    for x in range(col*PW+x0,col*PW+x1):
                        r,g,b,al=(int(v) for v in a[y,x])
                        L=.3*r+.59*g+.11*b
                        if al<200 or L<75 or (r-b>100 and not allp):continue   # outlines, orange skin and gilt
                        a[y,x,:3]=SIL[min(4,max(0,int((L-75)/(235-75)*5)))];n+=1
    Image.fromarray(a).save(P);print(P,n,'px')
