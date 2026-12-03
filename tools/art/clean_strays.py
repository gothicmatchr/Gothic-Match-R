"""Clear errant detached pixels (Jamil 3 Dec): clusters of <= MAX px not touching the figure (8-connected), in whole-frame
foes' sheets (_frames, _base and the pieces .png). Run last after any whole-frame import. Usage: clean_strays.py Key [Key...]"""
import sys,os
from PIL import Image
import numpy as np
from scipy import ndimage
MAX=4
for k in sys.argv[1:]:
    for f in ['img/bodies/%s%s.png'%(k,s) for s in ('_frames','_base','')]:
        if not os.path.exists(f):continue
        a=np.array(Image.open(f).convert('RGBA'));m=a[...,3]>0
        lab,n=ndimage.label(m,structure=np.ones((3,3)));sz=ndimage.sum(m,lab,range(1,n+1))
        bad=np.isin(lab,1+np.nonzero(sz<=MAX)[0]);a[bad]=0
        Image.fromarray(a).save(f);print(f,int(bad.sum()),'px cleared')
