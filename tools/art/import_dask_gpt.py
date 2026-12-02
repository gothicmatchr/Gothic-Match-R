"""Dask's GPT repaint, base + cloak (Jamil 2 Dec). The armour pieces go through import_body.py as usual; this does the rest:
  img/bodies/Dask_base.png  <- art/raw/dask_body_bare_gpt.png, the WHOLE painted figure (not the old base_ref shape, which included
                               the cloak), with the arms GPT painted down his sides trimmed off below the shoulder caps (the rig
                               draws his arms; painted ones would stay put while the real ones swing)
  img/bodies/Dask_cloak.png <- art/raw/dask_cloak_gpt.png, its own layer (manifest "cloak"), dropped with his last piece
Usage: python3 tools/art/import_dask_gpt.py ramps.json"""
import sys,json,numpy as np
from PIL import Image
R=json.load(open(sys.argv[1]))
FAM=['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver']
P=np.array([[int(c[i:i+2],16) for i in (1,3,5)] for k in FAM for c in R[k]],float)
OBS=[int(R['obsidian'][0][i:i+2],16) for i in (1,3,5)];OX=np.array([[int(c[i:i+2],16) for i in (1,3,5)] for c in R['oxblood']])
def snap(path):
  im=np.asarray(Image.open(path).convert('RGB'),float);s=im.shape[1]/1080;o=np.zeros((153,180,4),np.uint8)
  for ay in range(153):
    for ax in range(180):
      cx,cy=(ax+.5)*6*s,(ay+.5)*6*s;h=6*s*.35
      col=np.median(im[int(cy-h):int(cy+h)+1,int(cx-h):int(cx+h)+1].reshape(-1,3),0)
      if col[0]>180 and col[2]>180 and col[1]<110:continue
      o[ay,ax]=[*P[((P-col)**2).sum(1).argmin()].astype(int),255]
  op=o[...,3]>0;edge=op&~(np.roll(op,1,0)&np.roll(op,-1,0)&np.roll(op,1,1)&np.roll(op,-1,1))
  red=(o[...,None,:3].astype(int)==OX[None,None]).all(-1).any(-1);o[edge&red,:3]=OBS  # magenta fringe snapped to red -> outline
  return o
b=snap('art/raw/dask_body_bare_gpt.png')
ARM_X=(54,126);ARM_Y=104  # torso spans x 54..126; below y 104 everything outside it is arm
b[ARM_Y:,:ARM_X[0]]=0;b[ARM_Y:,ARM_X[1]+1:]=0
Image.fromarray(b).save('img/bodies/Dask_base.png');print('img/bodies/Dask_base.png')
Image.fromarray(snap('art/raw/dask_cloak_gpt.png')).save('img/bodies/Dask_cloak.png');print('img/bodies/Dask_cloak.png')
