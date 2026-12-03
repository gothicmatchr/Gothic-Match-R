"""Varro's GPT repaint (Jamil 2 Dec 2026: "he's the worst"). Both GPT paintings are snapped to the 180x153 grid on their own alpha
(not the old base_ref/pieces_ref: their egg head, ball shoulders and narrow mail are what we replaced).
  img/bodies/Varro_base.png <- art/raw/varro_body_bare_gpt.png, sleeves GPT painted down his sides trimmed (the rig draws his arms)
  img/bodies/Varro.png      <- the pixels that differ between armoured and bare: piece 1 (Hat) = hat + bandana (above HAT_Y, or
                               the bandana's blue anywhere), piece 3 (Mail) = the rest. Pieces 0 and 2 stay empty (durability 0).
Usage: python3 tools/art/import_varro_gpt.py ramps.json [--key Jack]
General since Jack (2 Dec): --key picks the figure; SPLIT says which armoured-minus-bare pixel goes to which piece.
Lorcan: Shoulders = outside x 64..116 below y 78, Helmet = above y 78 round a face oval, Belt from y 133, Cuirass = the rest.
Jack: Shoulders = outside x 62..118 above y 120, Hood = inside it above y 88, Lower chest = from y 125, Chest = the rest."""
import sys,json,numpy as np
from PIL import Image
R=json.load(open(sys.argv[1]))
KEY0=sys.argv[sys.argv.index('--key')+1] if '--key' in sys.argv else ''
FAM=['obsidian','midnight','moon','oxblood',*(['violet'] if KEY0=='Kell' else []),'gold','verdigris','skin','leather','bone','silver']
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
KEY=sys.argv[sys.argv.index('--key')+1] if '--key' in sys.argv else 'Varro';low=KEY.lower()
b=snap(f'art/raw/{low}_body_bare_gpt.png');a=snap(f'art/raw/{low}_body_armoured_gpt.png')
ARM_X=(ARMX0,ARMX1)=(int(sys.argv[sys.argv.index('--armx')+1]),int(sys.argv[sys.argv.index('--armx')+2])) if '--armx' in sys.argv else (0,180)
ARM_Y=int(sys.argv[sys.argv.index('--army')+1]) if '--army' in sys.argv else 153
CAP_Y,PLATE_Y=42,80
HAT_Y=int(sys.argv[sys.argv.index('--haty')+1]) if '--haty' in sys.argv else 70
def trim(o):
  o=o.copy();o[ARM_Y:,:ARMX0]=0;o[ARM_Y:,ARMX1:]=0;return o
b=trim(b);a=trim(a)
if KEY=='Kell':  # GPT's tan skin sits between ramps: the snap scattered pale gold and pink-red specks over his face; put them on the skin ramp
  SKR=np.array([[int(c[i:i+2],16) for i in (1,3,5)] for c in R['skin']]);lum=lambda c:c@[.3,.59,.11]
  OFF=[tuple(int(c[i:i+2],16) for i in (1,3,5)) for c in R['gold'][5:]+R['oxblood'][4:]]
  for o in (a,b):
    for y in range(34,90):
      for x in range(64,118):
        if ((x-91)/26.)**2+((y-60)/30.)**2>1 or tuple(o[y,x,:3]) not in OFF:continue
        o[y,x,:3]=SKR[np.abs(lum(SKR)-lum(o[y,x,:3].astype(float))).argmin()]
d=(a[...,3]>0)&((b[...,3]==0)|(np.abs(a[...,:3].astype(int)-b[...,:3].astype(int)).sum(-1)>30))
blue=np.array([[tuple(p[:3]) in MID for p in row] for row in a])
yy=np.arange(153)[:,None]
xx=np.arange(180)[None,:]
if KEY=='Varro':
  hat=d&((yy<HAT_Y)|blue);P4=[None,hat,None,d&~hat]
elif KEY=='Lorcan':
  from scipy import ndimage
  op=a[...,3]>0;solid=lambda m:ndimage.binary_fill_holes(ndimage.binary_closing(m,np.ones((3,3))))&op
  sh=solid(d&((xx<64)|(xx>116))&(yy>=78))  # scale pauldrons + arm plates
  face=(((xx-89)/16.)**2+((yy-58)/16.)**2<=1)|((yy>=66)&(xx>=78)&(xx<=100))  # face opening + neck stay on the base
  helm=op&(yy<74)&~face
  low2=solid(d&~sh&(yy>=133)&(xx>=52)&(xx<=128))&~sh
  chest=d&~sh&~helm&~low2&(yy>=66)&~(face&(yy<74))
  P4=[sh,helm,low2,chest]
elif KEY=='Oren':
  from scipy import ndimage
  op=a[...,3]>0;solid=lambda m:ndimage.binary_fill_holes(ndimage.binary_closing(m,np.ones((3,3))))&op
  RM={}
  for r in ('gold','leather','bone','silver','skin'):
    for c in R[r]:RM[tuple(int(c[i:i+2],16) for i in (1,3,5))]=1
  metal=np.array([[tuple(p[:3]) in RM for p in row] for row in a])  # bronze, rivets, shirt collar (not the black/red cloak)
  face=((xx-88)/15.)**2+((yy-60)/18.)**2<=1
  SKN={tuple(int(c[i:i+2],16) for i in (1,3,5)) for c in R['skin']};skin=np.array([[tuple(p[:3]) in SKN for p in row] for row in a])
  helm=op&((yy<36)|((yy<50)&~face&~skin))
  sh=solid(d&metal&((xx<60)|(xx>120))&(yy>=72)&(yy<130))
  low2=solid(d&metal&~sh&(yy>=116)&(xx>=52)&(xx<=128))&~sh
  chest=solid(d&metal&~sh&~low2&~helm&(yy>=66)&(xx>=52)&(xx<=128))&~sh&~low2&~helm&~face
  P4=[sh,helm,low2,chest]
elif KEY=='Kell':  # felt cap above the brow (CAP_Y), breastplate + straps from the collar down (the face is the same in both paintings)
  from scipy import ndimage
  BN={tuple(int(c[i:i+2],16) for i in (1,3,5)) for c in R['bone']};shirt=np.array([[tuple(p[:3]) in BN for p in row] for row in a])
  m=ndimage.binary_opening(d&~shirt&(yy>=PLATE_Y)&(xx>=50)&(xx<=130),np.ones((2,2)))  # plate + straps, minus the shirt's snapping noise
  lab,n=ndimage.label(m);sz=ndimage.sum(m,lab,range(1,n+1));m=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>=80])
  plate=ndimage.binary_fill_holes(ndimage.binary_closing(m,np.ones((3,3))))&(a[...,3]>0)
  plate&=~(shirt&(yy<96))  # the collar inside the straps stays on the base
  P4=[None,d&(yy<CAP_Y),None,plate]
  LE=[[int(c[i:i+2],16) for i in (1,3,5)] for c in R['leather']]
  for i,c in enumerate(OX):a[(a[...,:3]==c).all(-1)&(plate|(yy<CAP_Y)),:3]=LE[min(i,5)]
  for i,c in enumerate(OX):b[(b[...,:3]==c).all(-1)&(yy>=PLATE_Y),:3]=LE[min(i,5)]  # the brown waistcoat snaps to oxblood otherwise  # red rust specks read as blood: rust brown instead
else:  # Jack
  from scipy import ndimage
  SK={tuple(int(c[i:i+2],16) for i in (1,3,5)) for c in R['skin']};skin=np.array([[tuple(p[:3]) in SK for p in row] for row in a])
  op=a[...,3]>0;solid=lambda m,fill=True:(ndimage.binary_fill_holes(ndimage.binary_closing(m,np.ones((3,3)))) if fill else ndimage.binary_closing(m,np.ones((3,3))))&op
  sh=solid(d&((xx<62)|(xx>118))&(yy<120))
  face=((xx-90)/17.)**2+((yy-52)/21.)**2<=1  # the hood's face opening (GPT's armoured painting; leather and skin share tones)
  hood=op&~sh&(yy<86)&(xx>=58)&(xx<=122)&~face  # the face stays on the base (expressions), the hood is everything round it
  low2=solid(d&~sh&(yy>=125)&(xx>=52)&(xx<=128))&~sh
  chest=solid(d&~sh&~hood&~low2&(yy>=80)&(xx>=56)&(xx<=124))&~sh&~hood&~low2
  P4=[sh,hood,low2,chest]
out=np.zeros((153,720,4),np.uint8)
for i,m in enumerate(P4):
  if m is not None:out[:,i*180:(i+1)*180][m]=a[m]
Image.fromarray(b,'RGBA').save(f'img/bodies/{KEY}_base.png',optimize=True)
Image.fromarray(out,'RGBA').save(f'img/bodies/{KEY}.png',optimize=True)
print('base px',int((b[...,3]>0).sum()),[int(m.sum()) if m is not None else 0 for m in P4])
