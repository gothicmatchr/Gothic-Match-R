"""Harrow's pupils (Jamil 3 Dec: eyes read as black slits). Each open eye's 1-px slit is repainted: white sclera, brown
iris either side of a black pupil at its centre. Frames 0,1,2,5 (hurt/defeated eyes are shut). Run after any Harrow import
(and after clean_strays). Eye rows found from GPT's white glints inside the face box."""
import sys
from PIL import Image
import numpy as np
P='img/bodies/Harrow_frames.png';PW,PH=180,159
a=np.array(Image.open(P).convert('RGBA'));A=a.astype(int)
L=.3*A[...,0]+.59*A[...,1]+.11*A[...,2]
cols={tuple(c) for c in A[...,:3][A[...,3]>0].reshape(-1,3)}
near=lambda t:min(cols,key=lambda c:sum((c[i]-t[i])**2 for i in range(3)))
WH=near((236,226,206));IR=near((110,66,40));PU=near((20,14,12))
n=0
for r in (0,1,2,5):
  for c in range(a.shape[1]//PW):
    X0,Y0=c*PW+72,r*PH+38;X1,Y1=c*PW+112,r*PH+66
    ys,xs=np.nonzero((L[Y0:Y1,X0:X1]>200)&(A[Y0:Y1,X0:X1,3]>0))
    if not len(xs):continue
    mid=X0+int(np.median(xs+X0)-X0) if False else None
    xs=xs+X0;ys=ys+Y0;cx=(xs.min()+xs.max())/2
    for side in (xs<cx,xs>=cx):
      if not side.any():continue
      yy=np.bincount(ys[side]).argmax();x0=int(xs[side&(ys==yy)].mean())
      # span: dark or white pixels contiguous along the row from the glint
      dk=lambda x:A[yy,x,3]>0 and (L[yy,x]<75 or L[yy,x]>200)
      lo=x0
      while dk(lo-1) and x0-lo<6:lo-=1
      hi=x0
      while dk(hi+1) and hi-x0<6:hi+=1
      if hi-lo<3:continue
      if hi-lo>=6:lo+=1;hi-=1        # keep a lash pixel at each corner of a long slit
      m=(lo+hi)//2
      for x in range(lo,hi+1):a[yy,x,:3]=WH
      a[yy,m,:3]=PU;a[yy,m-1,:3]=IR;a[yy,m+1,:3]=IR;n+=1
Image.fromarray(a).save(P);print(P,n,'eyes')
