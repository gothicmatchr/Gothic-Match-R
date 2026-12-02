"""Varro's GPT repaint (Jamil 2 Dec 2026: "he's the worst"). Both GPT paintings are snapped to the 180x153 grid on their own alpha
(not the old base_ref/pieces_ref: their egg head, ball shoulders and narrow mail are what we replaced).
  img/bodies/Varro_base.png <- art/raw/varro_body_bare_gpt.png, sleeves GPT painted down his sides trimmed (the rig draws his arms)
  img/bodies/Varro.png      <- the pixels that differ between armoured and bare: piece 1 (Hat) = hat + bandana (above HAT_Y, or
                               the bandana's blue anywhere), piece 3 (Mail) = the rest. Pieces 0 and 2 stay empty (durability 0).
Usage: python3 tools/art/import_varro_gpt.py ramps.json [--dump DIR]"""
import sys,json,numpy as np
from PIL import Image
R=json.load(open(sys.argv[1]))
FAM=['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver']
P=np.array([[int(c[i:i+2],16) for i in (1,3,5)] for k in FAM for c in R[k]],float)
MID={tuple(int(c[i:i+2],16) for i in (1,3,5)) for c in R['midnight']}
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
  red=(o[...,None,:3].astype(int)==OX[None,None]).all(-1).any(-1);o[edge&red,:3]=OBS
  return o
b=snap('art/raw/varro_body_bare_gpt.png');a=snap('art/raw/varro_body_armoured_gpt.png')
ARM_X=(ARMX0,ARMX1)=(int(sys.argv[sys.argv.index('--armx')+1]),int(sys.argv[sys.argv.index('--armx')+2])) if '--armx' in sys.argv else (0,180)
ARM_Y=int(sys.argv[sys.argv.index('--army')+1]) if '--army' in sys.argv else 153
HAT_Y=int(sys.argv[sys.argv.index('--haty')+1]) if '--haty' in sys.argv else 70
def trim(o):
  o=o.copy();o[ARM_Y:,:ARMX0]=0;o[ARM_Y:,ARMX1:]=0;return o
b=trim(b);a=trim(a)
d=(a[...,3]>0)&((b[...,3]==0)|(np.abs(a[...,:3].astype(int)-b[...,:3].astype(int)).sum(-1)>30))
blue=np.array([[tuple(p[:3]) in MID for p in row] for row in a])
yy=np.arange(153)[:,None]
hat=d&((yy<HAT_Y)|blue);mail=d&~hat
out=np.zeros((153,720,4),np.uint8)
out[:,180:360][hat]=a[hat];out[:,540:720][mail]=a[mail]
Image.fromarray(b,'RGBA').save('img/bodies/Varro_base.png',optimize=True)
Image.fromarray(out,'RGBA').save('img/bodies/Varro.png',optimize=True)
print('base px',int((b[...,3]>0).sum()),'hat',int(hat.sum()),'mail',int(mail.sum()))
