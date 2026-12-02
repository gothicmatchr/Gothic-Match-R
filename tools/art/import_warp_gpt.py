"""GPT repaint where the bare and armoured paintings disagree on layout (Isolde 2 Dec 2026: GPT drew her armoured torso ~15% taller,
face 18 px further right). The ARMOURED painting is the master: the base = the armoured painting outside the armour pieces, and the
bare painting, warped onto the armoured layout by hand-measured landmarks (head: the eyes; body: shoulder line and belt, blended
across the neck), fills in under each piece (seen only once it breaks). Pieces = regions of the armoured painting by colour family.
Usage: python3 tools/art/import_warp_gpt.py ramps.json Isolde"""
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage
R=json.load(open(sys.argv[1]));KEY=sys.argv[2];low=KEY.lower()
FAM=['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver','violet','flush']
P=np.array([[int(c[i:i+2],16) for i in (1,3,5)] for k in FAM for c in R[k]],float)
FAMOF=[k for k in FAM for c in R[k]]
# armoured px -> bare px. head: (ax,ay,bx,by,scale) about the eye midpoint; body: x same, y by two rows; blend rows ny0..ny1
LM={'Isolde':dict(head=(692.5,498,672.5,466,1.067),body=((693,673),(1108,1032)),ny=(640,700))}[KEY]
A=np.asarray(Image.open(f'art/raw/{low}_body_armoured_gpt.png').convert('RGB'),float)
B=np.asarray(Image.open(f'art/raw/{low}_body_bare_gpt.png').convert('RGB'),float)
H,W=A.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(float)
ax,ay,bx,by,s=LM['head'];hx,hy=bx+(xx-ax)*s,by+(yy-ay)*s
(a0,b0),(a1,b1)=LM['body'];k=(b1-b0)/(a1-a0);gx,gy=xx,b0+(yy-a0)*k
t=np.clip((yy-LM['ny'][0])/(LM['ny'][1]-LM['ny'][0]),0,1);sx=hx*(1-t)+gx*t;sy=hy*(1-t)+gy*t
Bw=np.stack([ndimage.map_coordinates(B[...,c],[sy,sx],order=0,mode='constant',cval=0) for c in range(3)],-1)
Bw[(sx<0)|(sy<0)|(sx>=B.shape[1])|(sy>=B.shape[0])]=[255,0,255]
Image.fromarray(Bw.astype(np.uint8)).save(f'art/raw/{low}_body_bare_warped.png')
sc=W/1080
def snap(im):
  o=np.zeros((153,180,4),np.uint8);fam=np.full((153,180),'',object)
  for y in range(153):
    for x in range(180):
      cx,cy=(x+.5)*6*sc,(y+.5)*6*sc;h=6*sc*.35
      col=np.median(im[int(cy-h):int(cy+h)+1,int(cx-h):int(cx+h)+1].reshape(-1,3),0)
      if col[0]>180 and col[2]>180 and col[1]<110:continue
      j=((P-col)**2).sum(1).argmin();o[y,x]=[*P[j].astype(int),255];fam[y,x]=FAMOF[j]
  return o,fam
a,fa=snap(A);b,fb=snap(Bw)
op=a[...,3]>0;Y,X=np.mgrid[0:153,0:180]
solid=lambda m:ndimage.binary_fill_holes(ndimage.binary_closing(m,np.ones((3,3))))&op
hair=np.isin(fa,['oxblood','flush']);skin=fa=='skin'
if KEY=='Isolde':
  helm=solid(op&((Y<50)|((Y<55)&(X>=68)&(X<=114)))&~hair&~skin)|(op&(Y<46)&(X>=94))  # cap to its brim + the whole feather (its red tip reads as hair colour)
  cape=np.isin(fa,['obsidian','midnight','violet','moon'])
  sh=solid(op&~cape&~skin&(((X>=46)&(X<72))|((X>108)&(X<=134)))&(Y>=86)&(Y<120))
  low2=solid(op&~cape&(Y>=128)&(X>=58)&(X<=122))&~sh
  chest=op&~sh&~low2&~skin&(Y>=88)&(Y<128)&(X>=66)&(X<=114)  # the bodice and the hair lying over it: the warped bare painting is under it
  chest|=op&~sh&~low2&~hair&(np.isin(fb,['moon','silver'])|((fb=='skin')&(Y>=92)))&(Y>=80)&(Y<128)&(X>=62)&(X<=118)  # bodice tones that snapped to skin, over the bare blouse (left brown specks on it)
  chest|=op&~sh&~low2&~hair&~np.isin(fb,['oxblood','flush',''])&(Y>=92)&(Y<128)&(X>=74)&(X<=108)  # the blouse's middle: all bare (tear edges)
P4=[sh,helm,low2,chest]
anyp=np.zeros((153,180),bool)
for m in P4:anyp|=m
base=a.copy();base[anyp]=b[anyp]
lab,n=ndimage.label(base[...,3]>0,np.ones((3,3)));sz=ndimage.sum(base[...,3]>0,lab,range(1,n+1))
for i in range(n):
  if sz[i]<12:base[lab==i+1]=0  # warp crumbs (magenta-edge pixels snapped pink above the head)
out=np.zeros((153,720,4),np.uint8)
for i,m in enumerate(P4):out[:,i*180:(i+1)*180][m]=a[m]
Image.fromarray(base,'RGBA').save(f'img/bodies/{KEY}_base.png',optimize=True)
Image.fromarray(out,'RGBA').save(f'img/bodies/{KEY}.png',optimize=True)
print('pieces',[int(m.sum()) for m in P4])
