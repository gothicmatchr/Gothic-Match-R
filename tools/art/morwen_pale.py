"""Morwen's skin paler and less yellow (Jamil 3 Dec). Recolours the yellow-peach skin tones only where they form
large connected blobs (face, neck, hands; her bone dagger hilt shares them), so small armour glints keep their colour.
Run after every Morwen import (after morwen_nohorns.py, morwen_pupil.py, morwen_eyes.py). Updates morwenOwn in js/palette.js."""
import sys,re,colorsys
from PIL import Image
from scipy import ndimage
import numpy as np
SKIN=['#ecaf79','#edb283','#df9670','#cc7b63']
MIN=12
def pale(h):
    r,g,b=(int(h[i:i+2],16)/255 for i in (1,3,5));H,L,S=colorsys.rgb_to_hls(r,g,b)
    H=H-0.025;S*=0.6;L=min(.95,L+.09)
    return '#%02x%02x%02x'%tuple(round(v*255) for v in colorsys.hls_to_rgb(H%1,L,S))
MAP={k:pale(k) for k in SKIN}
def run(path):
    im=Image.open(path).convert('RGBA');a=np.array(im)
    rgb=a[...,:3];m=np.zeros(a.shape[:2],bool)
    for k in SKIN:m|=(rgb==[int(k[i:i+2],16) for i in (1,3,5)]).all(-1)&(a[...,3]>0)
    lab,n=ndimage.label(m,structure=np.ones((3,3)));sz=ndimage.sum(m,lab,range(1,n+1))
    keep=np.isin(lab,1+np.nonzero(sz>=MIN)[0])
    for k,v in MAP.items():
        sel=keep&(rgb==[int(k[i:i+2],16) for i in (1,3,5)]).all(-1)
        a[sel,:3]=[int(v[i:i+2],16) for i in (1,3,5)]
    Image.fromarray(a).save(path);print(path,int(keep.sum()),'px')
for p in sys.argv[1:] or ['img/bodies/Morwen_frames.png','img/bodies/Morwen.png','img/bodies/Morwen_base.png']:run(p)
P='js/palette.js';s=open(P).read();m=re.search(r"morwenOwn:\[([^\]]*)\]",s);cols=m.group(1)
for k,v in MAP.items():
    if v not in cols:cols+=",'%s'"%v
s=s[:m.start(1)]+cols+s[m.end(1):];open(P,'w').write(s);print(MAP)
