# Zabulon's wings, 1.35x (Jamil 4 Dec: about August3's size): resampled from GPT's high-res painting, snapped to the old wing colours.
# python3 tools/art/zabulon_wings.py 1.35 110  (scale, anchor y in comp space)
from PIL import Image;import numpy as np
import sys;S=float(sys.argv[1]);AX,AY=107.5,float(sys.argv[2])
src=np.array(Image.open('art/raw/zabulon_body_bare.png').convert('RGB')).astype(int)
H,W,_=src.shape;r,g,b=src[...,0],src[...,1],src[...,2]
mag=(r>170)&(b>170)&(g<110)
blue=((b>r+12)&(b>120))|((r+g+b)/3>120)          # grey-blue skin
xs=np.arange(W)[None,:].repeat(H,0)
m=~mag&~blue&((xs<425)|(xs>665))
# clear the arm balls region below y 520 between x 210..880 only where skin-like (already blue); keep dark pixels
ys,xx=np.nonzero(m);print('src bbox',xx.min(),xx.max(),ys.min(),ys.max())
old=np.array(Image.open(sys.argv[3] if len(sys.argv)>3 else 'img/bodies/Zabulon_wings.png'));om=old[...,3]>0
pal=np.unique(old[om][:,:3],axis=0).astype(int)
# old comp bbox 21..194 x, 46..174 y -> src bbox map
sx0,sx1=xx.min(),xx.max();sy0=ys.min()
k=(sx1-sx0)/(194-21)                 # src px per old art px
kn=k/S
out=np.zeros((189,216,4),np.uint8)
for cy in range(189):
  for cx in range(216):
    ox=AX+(cx+.5-AX)/S; oy=AY+(cy+.5-AY)/S   # old comp coords
    px=sx0+(ox-21)*k; py=sy0+(oy-46)*k
    x0,y0=int(px-kn/2),int(py-kn/2);x1,y1=int(px+kn/2)+1,int(py+kn/2)+1
    if x0<0 or y0<0 or x1>W or y1>H: continue
    bm=m[y0:y1,x0:x1]
    if bm.mean()<.5: continue
    c=np.median(src[y0:y1,x0:x1][bm],0)
    out[cy,cx,:3]=pal[((pal-c)**2).sum(1).argmin()];out[cy,cx,3]=255
from scipy import ndimage
cc=np.zeros((189,216),bool);yy,xg=np.mgrid[0:189,0:216]
for bx,by in [(272,602),(812,602)]:
  ox=21+(bx-sx0)/k;oy=46+(by-sy0)/k;cx=AX+(ox-AX)*S;cy=AY+(oy-AY)*S;rr=72/k*S
  cc|=(xg-cx)**2+(yy-cy)**2<=rr*rr
d=int(2*rr)+2
src2=out.copy()
for y,x in zip(*np.nonzero(cc)):
  if y-d>=0 and not cc[y-d,x]: out[y,x]=src2[y-d,x]
  else: out[y,x]=0
cool={(74,80,94),(46,50,64),(28,30,38),(14,20,36),(26,37,64),(44,61,99)}
red={(42,20,24):(31,26,36),(74,40,40):(61,52,69),(30,6,10):(20,16,24),(42,10,16):(20,16,24),(26,16,12):(20,16,24)}
for y,x in zip(*np.nonzero(out[...,3])):
  c=tuple(int(v) for v in out[y,x,:3])
  if y>=125 and c in cool: out[y,x]=0
  elif c in red: out[y,x,:3]=red[c]
lab,n=ndimage.label(out[...,3]>0);sz=ndimage.sum(np.ones_like(lab),lab,range(1,n+1));keep=np.argsort(sz)[-2:]+1;out[~np.isin(lab,keep)]=0
Image.fromarray(out).save('img/bodies/Zabulon_wings.png')
a=out[...,3]>0;y,x=np.nonzero(a);print('new',x.min(),x.max(),y.min(),y.max(),a.sum())
