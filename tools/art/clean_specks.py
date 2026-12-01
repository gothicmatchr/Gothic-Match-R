# Magenta specks (Jamil 1 Dec): imports snap the magenta background's anti-aliased edge to pinks/reds, leaving a reddish
# fringe on figure outlines. An outline pixel (touching transparency) that is pink-red (red high, blue >= green) and unlike
# every non-pink neighbour is a speck: it goes transparent when a dark outline sits just inside it, else it takes the
# darkest non-pink neighbour's colour. Real reds (Dask's cape, Aisling's lips) are inner pixels or match neighbours: kept.
# Usage: python3 tools/art/clean_specks.py [files]  (default img/bodies/*.png img/faces/*.png). Re-run after any re-import
# (import_all, regrip, harmonize_arms, import_face_painted): they bring the fringe back.
import numpy as np,sys,glob
from PIL import Image
from scipy import ndimage
def specks(a):
  al=a[...,3]>0;edge=al&ndimage.binary_dilation(~al)
  r,g,b=a[...,0],a[...,1],a[...,2];pink=(r>120)&(r>g+50)&(b>g-10)&(r>b)
  out=[]
  for y,x in zip(*np.where(edge&pink)):
    ys,xs=slice(max(0,y-1),y+2),slice(max(0,x-1),x+2);nb=a[ys,xs][al[ys,xs]&~pink[ys,xs]]
    if len(nb)==0 or np.abs(nb[:,:3]-a[y,x,:3]).sum(-1).min()>60:out.append((y,x,nb))
  return out
def clean(f):
  a=np.asarray(Image.open(f).convert('RGBA')).astype(int);n=0
  for _ in range(2):  # a speck can sit behind another
    s=specks(a)
    if not s:break
    for y,x,nb in s:
      dark=[a[yy,xx] for yy,xx in ((y-1,x),(y+1,x),(y,x-1),(y,x+1)) if 0<=yy<a.shape[0] and 0<=xx<a.shape[1] and a[yy,xx,3]>0 and a[yy,xx,:3].sum()<200]
      if dark or len(nb)==0:a[y,x]=0
      else:a[y,x]=nb[nb[:,:3].sum(-1).argmin()]
      n+=1
  if n:Image.fromarray(a.astype(np.uint8),'RGBA').save(f)
  return n
if __name__=='__main__':
  fs=sys.argv[1:] or sorted(glob.glob('img/bodies/*.png')+glob.glob('img/faces/*.png'))
  for f in fs:
    if 'scene' in f:continue
    n=clean(f)
    if n:print(f,n)
