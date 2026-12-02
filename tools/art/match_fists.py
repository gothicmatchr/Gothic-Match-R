"""Fists the colour of the body (Jamil 2 Dec: Dask's fist skin didn't match his body). grip.py cut every fist from one pale GPT
hand onto the skin ramp; this moves only the fist's skin pixels (the lowest rows of skin in the forearm cells 1 and 3 of
img/bodies/<Key>_arms.png) along the skin ramp by the gap between their mean step and the body's (base + face skin).
--to RAMP maps fist skin onto another ramp by lightness instead (Zabulon's pale blue: --to moon).
Usage: python3 tools/art/match_fists.py ramps.json Dask [Isolde ...] [--to moon] [--rows 24]"""
import json,sys
import numpy as np
from PIL import Image
args=sys.argv[1:];R=json.load(open(args.pop(0)))
to=None;rows=24
if '--to' in args:i=args.index('--to');to=args[i+1];del args[i:i+2]
if '--rows' in args:i=args.index('--rows');rows=int(args[i+1]);del args[i:i+2]
S=[h.lower() for h in R['skin']];hx=lambda c:'#%02x%02x%02x'%tuple(c[:3]);rgb=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
def skin(a):
  o=np.full(a.shape[:2],-1)
  for y,x in zip(*np.where(a[...,3]>=128)):
    h=hx(a[y,x])
    if h in S:o[y,x]=S.index(h)
  return o
for key in args:
  b=skin(np.array(Image.open('img/bodies/%s_base.png'%key).convert('RGBA')));body=list(b[b>=0])
  try:f=skin(np.array(Image.open('img/faces/%s.png'%key).convert('RGBA')));body+=list(f[f>=0])
  except FileNotFoundError:pass
  p='img/bodies/%s_arms.png'%key;im=np.array(Image.open(p).convert('RGBA'))
  for c in(1,3):
    cell=im[:,c*216:(c+1)*216];s=skin(cell);ys=np.where(s>=0)[0]
    if not len(ys):continue
    sel=np.zeros_like(s,bool);sel[max(0,ys.max()-rows+1):ys.max()+1]=True;sel&=s>=0
    if to:
      T=[rgb(h) for h in R[to]];L=lambda c:.299*c[0]+.587*c[1]+.114*c[2];sl=[L(rgb(h)) for h in R['skin']];tl=[L(t) for t in T]
      for y,x in zip(*np.where(sel)):
        j=int(np.argmin([abs(t-sl[s[y,x]]) for t in tl]));cell[y,x,:3]=T[j]
      print(key,'cell',c,'fist ->',to,int(sel.sum()),'px');continue
    d=int(round(np.mean(body)-s[sel].mean()))
    if not d:print(key,'cell',c,'fist already matches');continue
    for y,x in zip(*np.where(sel)):cell[y,x,:3]=rgb(S[max(0,min(len(S)-1,s[y,x]+d))])
    print(key,'cell',c,'fist %+d steps on %d px'%(d,int(sel.sum())))
  Image.fromarray(im).save(p)
