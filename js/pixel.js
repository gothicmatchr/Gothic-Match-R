// Gothic Match R V2 art pipeline (active only with ?art=v2, see palette.js).
// 1. rasterV2: every enemy layer is snapped to the master palette and lit with palette steps
//    (key light upper-left, form shading, bevelled edges, ordered dither only on soft transitions),
//    then given a selective outline and a cool moonlight rim on the right.
// 2. RotSprite: limbs are rotated at 4x after Scale2x, then sampled back to 1x, so lines stay one
//    pixel wide instead of smearing (no CSS rotate on pixel art).
// 3. Comp: the whole enemy (body, faces, armour, arms) is drawn into one native-resolution canvas at
//    up to 15 fps. The original canvases stay in the DOM, invisible, so hit tests, scars and armour work as before.
// 4. A chapel backdrop drawn at the stage's real aspect, one pixel size with the enemy.
(()=>{if(!ART2)return;
/* ---------- palette matching ---------- */
const near=new Map();let rampSet=null,rampKey='';  // rampSet: the ramps the enemy being drawn may use (FOES[].ramps)
function nearest(r,g,b){const key=rampKey+((r<<16)|(g<<8)|b);let v=near.get(key);if(v!==undefined)return v;
  let best=0,bd=1e9;for(let i=0;i<PAL.length;i++){const p=PAL[i];if(rampSet?!rampSet[p.ramp]:ENEMY_ONLY[p.ramp])continue;const rm=(r+p.r)/2,dr=r-p.r,dg=g-p.g,db=b-p.b;
    const d=(2+rm/256)*dr*dr+4*dg*dg+(2+(255-rm)/256)*db*db;if(d<bd){bd=d;best=i}}
  near.set(key,best);return best}
const rampOf=i=>RAMPS[PAL[i].ramp],palAt=(ramp,idx)=>PAL.find(p=>p.ramp===ramp&&p.idx===idx);
const lum=p=>.3*p.r+.59*p.g+.11*p.b;
/* ---------- raster v2 ---------- */
function rasterV2(items,shade,vb){const f=typeof foe!=='undefined'&&foe;rampSet=f&&f.ramps?Object.fromEntries(f.ramps.map(k=>[k,1])):null;rampKey=rampSet?f.key+':':'';try{return rasterV2_(items,shade,vb)}finally{rampSet=null;rampKey=''}}
function rasterV2_(items,shade,vb){vb=vb||{w:200,h:170,ox:0,oy:0};const PW=Math.round(vb.w*PS),PH=Math.round(vb.h*PS);
  const cnv=document.createElement('canvas');cnv.width=PW;cnv.height=PH;const x=cnv.getContext('2d');
  x.setTransform(PS,0,0,PS,vb.tr?-vb.ox*PS:0,vb.tr?-vb.oy*PS:0);x.lineCap='round';x.lineJoin='round';
  for(const it of items){const p=new Path2D(it.d);if(it.m){x.save();x.transform(...it.m)}if(it.f){x.fillStyle=it.f;x.fill(p)}else{x.strokeStyle=it.s;x.lineWidth=it.w;x.stroke(p)}if(it.m)x.restore()}
  const im=x.getImageData(0,0,PW,PH),d=im.data,N=PW*PH,on=new Uint8Array(N),base=new Int16Array(N).fill(-1);
  for(let i=0;i<N;i++)if(d[i*4+3]>=110){on[i]=1;base[i]=nearest(d[i*4],d[i*4+1],d[i*4+2])}
  // distance to the silhouette edge (chamfer), for rounded form shading
  let dist=null;if(shade){dist=new Float32Array(N);const BIG=99;
    for(let i=0;i<N;i++)dist[i]=on[i]?BIG:0;
    for(let y=0;y<PH;y++)for(let X=0;X<PW;X++){const i=y*PW+X;if(!on[i])continue;let v=dist[i];
      if(X>0)v=Math.min(v,dist[i-1]+1);if(y>0)v=Math.min(v,dist[i-PW]+1);if(X>0&&y>0)v=Math.min(v,dist[i-PW-1]+1.4);if(X<PW-1&&y>0)v=Math.min(v,dist[i-PW+1]+1.4);
      if(X===0||y===0)v=Math.min(v,1);dist[i]=v}
    for(let y=PH-1;y>=0;y--)for(let X=PW-1;X>=0;X--){const i=y*PW+X;if(!on[i])continue;let v=dist[i];
      if(X<PW-1)v=Math.min(v,dist[i+1]+1);if(y<PH-1)v=Math.min(v,dist[i+PW]+1);if(X<PW-1&&y<PH-1)v=Math.min(v,dist[i+PW+1]+1.4);if(X>0&&y<PH-1)v=Math.min(v,dist[i+PW-1]+1.4);
      if(X===PW-1||y===PH-1)v=Math.min(v,1);dist[i]=v}}
  const SOFT={oxblood:1,obsidian:1,midnight:1},GAIN={silver:1.9,vsteel:1.9,osteel:1.9,gold:1.35};  // only soft cloth and stone get dithered
  const differs=(a,b)=>{if(b<0)return false;const A=PAL[a],B=PAL[b];return A.ramp!==B.ramp||Math.abs(A.idx-B.idx)>=3};
  const out=new Int16Array(N).fill(-1);
  for(let y=0;y<PH;y++)for(let X=0;X<PW;X++){const i=y*PW+X;if(!on[i])continue;const b=base[i],P=PAL[b],R=RAMPS[P.ramp];
    // key light: warm candle light from the upper left of the hall
    const vx=X/PS+vb.ox,vy=y/PS+vb.oy,kd=Math.hypot(vx+70,vy-20),L=Math.max(.5,Math.min(1.3,1.5-kd/250));let off=(L-1)*2.2;
    if(shade){const dv=dist[i];if(dv<6){const gx=(X<PW-1?dist[i+1]:0)-(X>0?dist[i-1]:0),gy=(y<PH-1?dist[i+PW]:0)-(y>0?dist[i-PW]:0),gl=Math.hypot(gx,gy)||1;
        const facing=(gx*.6+gy*.8)/gl;off+=facing*(1-dv/6)*1.3}
      // bevel: edges of a region that face the light catch it, edges facing away fall into shadow
      const ul=(X>0&&y>0)?base[i-PW-1]:-1,u=y>0?base[i-PW]:-1,lf=X>0?base[i-1]:-1,dr=(X<PW-1&&y<PH-1)?base[i+PW+1]:-1,dn=y<PH-1?base[i+PW]:-1,rt=X<PW-1?base[i+1]:-1;
      const lit=differs(b,ul)||differs(b,u)||differs(b,lf),dark=differs(b,dr)||differs(b,dn)||differs(b,rt);
      if(lit&&!dark)off+=.9;else if(dark&&!lit)off-=.9}
    if(shade)off*=GAIN[P.ramp]||1;
    let f=P.idx+off,fl=Math.floor(f),fr=f-fl,k;
    k=shade&&SOFT[P.ramp]&&dist[i]>2&&fr>.4&&fr<.6?fl+((X+y)&1):Math.round(f);k=Math.max(0,Math.min(R.length-1,k));
    out[i]=PAL.indexOf(palAt(P.ramp,k))}
  if(shade){ // moonlight rim down the right-hand edges
    for(let y=0;y<PH;y++)for(let X=Math.floor(PW*.45);X<PW-1;X++){const i=y*PW+X;if(!on[i]||on[i+1])continue;const l=lum(PAL[out[i]]);
      out[i]=PAL.indexOf(l<70?palAt('midnight',3):l<150?palAt('moon',0):palAt('moon',1))}}
  for(let i=0;i<N;i++){if(out[i]<0){d[i*4+3]=0;continue}const p=PAL[out[i]];d[i*4]=p.r;d[i*4+1]=p.g;d[i*4+2]=p.b;d[i*4+3]=255}
  if(shade){ // selective outline: darkest step of the neighbour's own ramp; a step lighter on the lit top/left
    const o2=new Uint8ClampedArray(d);
    for(let y=0;y<PH;y++)for(let X=0;X<PW;X++){const i=y*PW+X;if(on[i])continue;
      const r=X<PW-1&&on[i+1]?i+1:-1,dn=y<PH-1&&on[i+PW]?i+PW:-1,l=X>0&&on[i-1]?i-1:-1,u=y>0&&on[i-PW]?i-PW:-1,n=r>=0?r:dn>=0?dn:l>=0?l:u;
      if(n<0)continue;const R=rampOf(base[n]),lit=(r>=0||dn>=0)&&l<0&&u<0,h=R[lit&&R.length>3?1:0],v=parseInt(h.slice(1),16);
      o2[i*4]=v>>16;o2[i*4+1]=(v>>8)&255;o2[i*4+2]=v&255;o2[i*4+3]=255}
    d.set(o2)}
  x.setTransform(1,0,0,1,0,0);x.putImageData(im,0,0);return cnv}
window.rasterV1=raster;raster=rasterV2;  // every enemy, lackey and familiar layer now goes through the new pipeline
/* ---------- RotSprite ---------- */
// Scale2x (EPX): doubles pixel art while keeping diagonal edges as clean steps
function scale2x(src,w,h){const out=new Uint32Array(w*h*4),W=w*2;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const P=src[y*w+x],A=y>0?src[(y-1)*w+x]:P,B=x<w-1?src[y*w+x+1]:P,C=x>0?src[y*w+x-1]:P,D=y<h-1?src[(y+1)*w+x]:P;
    const o=(y*2)*W+x*2;out[o]=(C===A&&C!==D&&A!==B)?A:P;out[o+1]=(A===B&&A!==C&&B!==D)?B:P;out[o+W]=(D===C&&D!==B&&C!==A)?C:P;out[o+W+1]=(B===D&&B!==A&&D!==C)?D:P}
  return out}
function bounds(c){if(c._bb)return c._bb;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=c.width,y0=c.height,x1=-1,y1=-1;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  return c._bb=x1<0?{x0:0,y0:0,w:1,h:1}:{x0,y0,w:x1-x0+1,h:y1-y0+1}}
let scarVer=0;
function up4(c){if(c._up&&c._upv===scarVer)return c._up;const b=bounds(c),src=new Uint32Array(c.getContext('2d').getImageData(b.x0,b.y0,b.w,b.h).data.buffer);
  const s2=scale2x(src,b.w,b.h),s4=scale2x(s2,b.w*2,b.h*2);c._upv=scarVer;c._rot={};return c._up={px:s4,w:b.w*4,h:b.h*4,b}}
// rotate canvas c by deg (clockwise, screen coords) about pivot (px,py) in the canvas's own pixels
function rotated(c,deg,px,py){const u=up4(c),key=deg+'|'+px.toFixed(1)+'|'+py.toFixed(1);if(c._rot[key])return c._rot[key];
  const ks=Object.keys(c._rot);if(ks.length>48)delete c._rot[ks[0]];
  const a=deg*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),b=u.b;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const[X,Y]of[[b.x0,b.y0],[b.x0+b.w,b.y0],[b.x0,b.y0+b.h],[b.x0+b.w,b.y0+b.h]]){const dx=X-px,dy=Y-py,rx=px+dx*cs-dy*sn,ry=py+dx*sn+dy*cs;
    x0=Math.min(x0,rx);y0=Math.min(y0,ry);x1=Math.max(x1,rx);y1=Math.max(y1,ry)}
  x0=Math.floor(x0)-1;y0=Math.floor(y0)-1;const w=Math.ceil(x1)-x0+2,h=Math.ceil(y1)-y0+2;
  const o=document.createElement('canvas');o.width=w;o.height=h;const ox=o.getContext('2d'),id=ox.createImageData(w,h),dst=new Uint32Array(id.data.buffer);
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const dx=X+x0+.5-px,dy=Y+y0+.5-py,sx=px+dx*cs+dy*sn,sy=py-dx*sn+dy*cs;
    const ux=Math.floor((sx-b.x0)*4),uy=Math.floor((sy-b.y0)*4);if(ux<0||uy<0||ux>=u.w||uy>=u.h)continue;dst[Y*w+X]=u.px[uy*u.w+ux]}
  ox.putImageData(id,0,0);return c._rot[key]={c:o,x:x0,y:y0}}
/* ---------- the enemy compositor ---------- */
const RIGW=Math.round(240*PS),RIGH=Math.round(330*PS),OX=Math.round(20*PS),OY=Math.round(40*PS),J0={rS:[150,108],rE:[157,146],lS:[50,108],lE:[43,146]};
const rp=([x,y])=>[(x+20)*PS,(y+40)*PS];
const Comp={J:J0,on:false,acc:1,sig:'',flash:0,falls:{},tmp:null};
Comp.attach=function(baseC,armC,rig){const fig=baseC.parentNode;this.fig=fig;this.base=baseC;this.arm=armC;
  this.face={fn:fig.querySelector('.fn'),ff:fig.querySelector('.ff'),fa:fig.querySelector('.fa')};
  this.lU=rig.lU.querySelector(':scope>canvas');this.lF=rig.lU.querySelector('.lF>canvas');this.rU=rig.rU.querySelector(':scope>canvas');this.rF=rig.rU.querySelector('.rF>canvas');
  const c=document.createElement('canvas');c.className='comp';c.width=RIGW;c.height=RIGH;fig.appendChild(c);this.c=c;this.x=c.getContext('2d');
  this.tmp=document.createElement('canvas');this.tmp.width=RIGW;this.tmp.height=RIGH;
  this.falls={};this.hit=false;this.flash=0;this.sig='';this.acc=1;this.on=true;this.outl={};this.draw()};
function outline(c,col){const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d'),s=c.getContext('2d').getImageData(0,0,c.width,c.height).data,id=x.createImageData(c.width,c.height),d=id.data,W=c.width;
  const v=parseInt(col.slice(1),16);for(let i=0;i<W*c.height;i++){if(s[i*4+3])continue;const X=i%W;
    if((X>0&&s[(i-1)*4+3])||(X<W-1&&s[(i+1)*4+3])||(i>=W&&s[(i-W)*4+3])||(s[(i+W)*4+3])){d[i*4]=v>>16;d[i*4+1]=(v>>8)&255;d[i*4+2]=v&255;d[i*4+3]=255}}
  x.putImageData(id,0,0);return o}
const Q=a=>Math.round(a/5)*5;
Comp.tick=function(dt){if(!this.on||!this.c.isConnected)return;this.acc+=dt;const f=$('foe'),now=performance.now();
  const hit=f.classList.contains('hit')||!!this.fig.querySelector('canvas.struck');if(hit&&!this.hit)this.flash=.09;this.hit=hit;
  if(this.flash>0)this.flash-=dt;
  for(const p of[0,1,2,3]){const a=this.arm[p];if(a&&a.classList.contains('off')){if(!this.falls[p])this.falls[p]=now}else delete this.falls[p]}
  const falling=Object.values(this.falls).some(t=>now-t<800),rage=$('stage').classList.contains('rage')&&!f.classList.contains('down'),
    tg=[...this.fig.querySelectorAll('.arm.target')].map(a=>a.dataset.p).join(''),cur=Pose.cur;
  const sig=[Q(cur.rU),Q(cur.rF),Q(cur.lU),Q(cur.lF),f.classList.contains('flinch')?'f':f.classList.contains('threat')?'a':'n',Object.keys(this.falls).join(''),tg,rage,scarVer,this.flash>0].join(',');
  const anim=falling||tg||this.flash>0;if(this.acc<1/15||(sig===this.sig&&!anim))return;this.acc=0;this.sig=sig;this.draw()};
Comp.draw=function(){const x=this.x,f=$('foe'),now=performance.now(),cur=Pose.cur,J=this.J;x.clearRect(0,0,RIGW,RIGH);
  const piece=p=>{const a=this.arm[p];if(!a||this.falls[p])return;let dy=0;  // a broken piece is gone: game.js smash() throws its chunks
    x.drawImage(a,OX,OY+dy);x.globalAlpha=1;
    if(a.classList.contains('target')){const o=this.outl[p]||(this.outl[p]=outline(a,'#8cc0aa'));x.globalAlpha=.55+.45*Math.sin(now/110);x.drawImage(o,OX,OY);x.globalAlpha=1}};
  x.drawImage(this.base,OX,OY);
  const face=f.classList.contains('flinch')?'ff':f.classList.contains('threat')?'fa':'fn';if(this.face[face])x.drawImage(this.face[face],OX,OY);
  for(const p of[2,3,1])piece(p);
  const limb=(U,F,S,E,aU,aF)=>{const s=rp(S),e=rp(E),qU=Q(aU),qF=Q(aU+aF),r=qU*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r),
      ex=s[0]+(e[0]-s[0])*cs-(e[1]-s[1])*sn,ey=s[1]+(e[0]-s[0])*sn+(e[1]-s[1])*cs;
    const a=rotated(U,qU,s[0],s[1]);x.drawImage(a.c,a.x,a.y);
    // the forearm is drawn in its own rest frame, rotated about its elbow, then moved to where the elbow now sits
    const b=rotated(F,qF,e[0],e[1]);x.drawImage(b.c,Math.round(b.x+ex-e[0]),Math.round(b.y+ey-e[1]))};
  limb(this.lU,this.lF,J.lS,J.lE,cur.lU,cur.lF);limb(this.rU,this.rF,J.rS,J.rE,cur.rU,cur.rF);
  piece(0);
  if(this.flash>0){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(255,246,230,.85)';x.fillRect(0,0,RIGW,RIGH);x.globalCompositeOperation='source-over'}
  if($('stage').classList.contains('rage')&&!f.classList.contains('down')){const t=this.tmp,tx=t.getContext('2d');tx.clearRect(0,0,RIGW,RIGH);tx.drawImage(this.c,0,0);
    tx.globalCompositeOperation='source-in';tx.fillStyle='#c24a44';tx.fillRect(0,0,RIGW,RIGH);tx.globalCompositeOperation='source-over';
    x.globalCompositeOperation='destination-over';for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])x.drawImage(t,a,b);x.globalCompositeOperation='source-over'}};
window.Comp=Comp;
/* ---------- hand-pixelled faces ---------- */
// Each face is placed pixel by pixel in base-canvas pixels from an origin at the face's top-left.
// base: sockets, nose, cheeks, moustache, beard (painted onto the body). fn/ff/fa: brows, eyes, mouth per expression.
const C_=(r,i)=>RAMPS[r][i];
const FACES={Varro:{o:[74,29],
  base(P){const sk=i=>C_('skin',i),hr=i=>C_('leather',i);
    // brow ridge and eye-socket shade (darker on the far side)
    for(let x=6;x<=13;x++)P(x,18,sk(3));for(let x=18;x<=25;x++)P(x,18,sk(2));
    for(let x=7;x<=12;x++)P(x,21,sk(3));for(let x=19;x<=24;x++)P(x,21,sk(2));P(9,22,sk(3));P(10,22,sk(3));P(21,22,sk(2));P(22,22,sk(2));
    // nose: lit bridge on the left, shadowed side on the right, tip and nostrils
    for(let y=20;y<=27;y++)P(14,y,sk(5));for(let y=21;y<=28;y++){P(17,y,sk(3));P(18,y,sk(2))}
    P(13,28,sk(3));P(14,28,sk(5));P(15,28,sk(5));P(16,28,sk(4));P(17,28,sk(3));
    P(13,29,sk(2));P(14,29,sk(3));P(15,29,sk(4));P(16,29,sk(4));P(17,29,sk(3));P(18,29,sk(1));for(let x=14;x<=17;x++)P(x,30,sk(3));
    // cheekbones: warm light on the near cheek, hollow under the far one
    for(const[x,y]of[[4,23],[5,23],[6,23],[4,24],[5,24],[5,22]])P(x,y,sk(5));
    for(let y=24;y<=29;y++)for(let x=24;x<=27;x++)if(x-24<=(y-23))P(x,y,sk(2));for(let y=26;y<=30;y++)P(26,y,sk(1));
    // tired lines from nose to mouth
    for(let y=29;y<=32;y++){P(11,y,sk(3));P(20,y,sk(2))}
    // sideburns along the jaw
    for(let y=22;y<=33;y++){P(1,y,hr(1));P(2,y,hr(2));P(29,y,hr(1));P(30,y,hr(0))}
    // beard: dark mass, strands lit on the left, deep shadow on the right and underneath
    const edge=y=>y<38?[3+Math.round((y-33)*.4),28-Math.round((y-33)*.4)]:y<44?[5+Math.round((y-38)*.7),26-Math.round((y-38)*.7)]:[9+(y-44)*2,22-(y-44)*2];
    for(let y=33;y<=47;y++){const[a,b]=edge(y);for(let x=a;x<=b;x++){
      let c=hr(1);if(x<a+5&&(x+y)%3===0)c=hr(2);if(x<a+3&&(x+2*y)%5===0)c=hr(3);if(x>b-5)c=(x+y)%3?C_('obsidian',1):hr(1);if(y>=45)c=C_('obsidian',1);
      if(x===a||x===b)c=C_('obsidian',0);P(x,y,c)}}
    // moustache drooping over the mouth
    for(let x=11;x<=20;x++)P(x,31,hr(1));for(let x=10;x<=21;x++)P(x,32,hr(1));for(let x=11;x<=13;x++)P(x,31,hr(3));P(14,31,hr(2));
    for(const x of[9,10,21,22])P(x,33,hr(1));P(9,34,hr(1));P(22,34,hr(1));
    // lip and chin skin showing through the beard
    for(let x=13;x<=18;x++)P(x,34,sk(3));for(let x=14;x<=17;x++)P(x,35,sk(2));P(15,36,hr(2));P(16,36,hr(2))},
  fn(P){const hr=i=>C_('leather',i),sk=i=>C_('skin',i);  // weary: inner brows lifted, heavy lids, flat downturned mouth
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,17],[7,17],[8,16],[9,16],[10,16],[11,16],[12,15],[13,15],[8,17],[9,17],[10,17]].forEach(([x,y])=>P(X(x),y,hr(1)));
      for(let x=7;x<=12;x++){P(X(x),19,hr(0));P(X(x),18,sk(s>0?3:2))}
      P(X(7),20,sk(3));P(X(8),20,C_('bone',2));P(X(9),20,hr(3));P(X(10),20,C_('obsidian',0));P(X(11),20,hr(3));P(X(12),20,sk(3))}
    for(let x=13;x<=18;x++)P(x,33,C_('oxblood',1));P(12,34,C_('oxblood',1));P(19,34,C_('oxblood',1))},
  ff(P){const hr=i=>C_('leather',i),sk=i=>C_('skin',i);  // fear: brows high and arched, eyes wide, mouth open
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,15],[7,14],[8,13],[9,13],[10,13],[11,13],[12,14],[13,15]].forEach(([x,y])=>P(X(x),y,hr(1)));
      for(let x=7;x<=12;x++){P(X(x),18,hr(0));P(X(x),19,C_('bone',3));P(X(x),20,C_('bone',3));P(X(x),21,sk(3))}
      P(X(9),19,hr(3));P(X(10),19,hr(3));P(X(9),20,hr(3));P(X(10),20,C_('obsidian',0));P(X(6),19,hr(0));P(X(13),19,hr(0))}
    for(let x=13;x<=18;x++){P(x,33,C_('oxblood',1));P(x,34,C_('bone',2));P(x,37,C_('oxblood',1))}
    for(let x=12;x<=19;x++){P(x,35,C_('oxblood',0));P(x,36,C_('oxblood',0))}
    P(27,16,C_('moon',2));P(27,17,C_('moon',1));P(26,17,C_('moon',3))},
  fa(P){const hr=i=>C_('leather',i),sk=i=>C_('skin',i);  // snarl: brows driven down to a V, narrowed eyes, bared teeth
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,14],[7,14],[8,15],[9,15],[10,16],[11,16],[12,17],[13,17],[7,15],[8,16],[9,16],[10,17],[11,17]].forEach(([x,y])=>P(X(x),y,hr(0)));
      for(let x=7;x<=12;x++){P(X(x),18,sk(s>0?3:2));P(X(x),19,hr(0));P(X(x),21,sk(2))}
      P(X(7),20,sk(2));P(X(8),20,C_('bone',2));P(X(9),20,hr(3));P(X(10),20,C_('obsidian',0));P(X(11),20,C_('bone',1));P(X(12),20,sk(2))}
    P(13,22,sk(3));P(18,22,sk(2));
    for(let x=11;x<=20;x++)P(x,33,C_('oxblood',1));for(let x=12;x<=19;x++)P(x,34,x===14||x===17?C_('bone',1):C_('bone',2));for(let x=13;x<=18;x++)P(x,35,C_('oxblood',0))}}};
// Sister Morwen: a narrow oval face (art.js gives fem enemies their own face shape), moon-pale skin modelled by the
// candle on the left (lit cheekbone, the far side rounding into cool violet shadow, a shadow under the jaw), almond eyes
// two pixels tall (whites, green iris, pupil, lashes, lid crease), a short nose drawn by its shadow side and nostrils,
// full berry lips. Proportions: eyes at mid-head, nose tip halfway to the chin, mouth a third of the way below it.
// fn: serene and knowing (one corner lifted), ff: wide-eyed shock, fa: a cold, cruel smile.
{const k=i=>C_('pale',i),r=i=>C_('rose',i),g=i=>C_('verdigris',i),v=i=>C_('violet',i),W=i=>C_('bone',i),K=C_('obsidian',0);
 const eye=(P,X,o)=>{o=o||{};const top=o.top??19;  // one eye; X mirrors the columns; o: wide / narrow / lookAt
   if(!o.narrow)for(let x=8;x<=11;x++)P(X(x),top-1,k(4));                      // lid crease
   for(let x=7;x<=12;x++)P(X(x),top,v(0));P(X(6),top-1,v(0));                    // lashes, with an outer flick
   const rows=o.wide?[top+1,top+2,top+3]:o.narrow?[top+1]:[top+1,top+2];
   for(const y of rows){P(X(7),y,y===rows[0]?W(2):k(4));P(X(8),y,W(3));P(X(11),y,W(2));P(X(12),y,k(4))}
   const ir=o.narrow?[top+1]:o.wide?[top+1,top+2]:rows;
   P(X(9),ir[0],g(4));P(X(10),ir[0],K);if(ir[1]){P(X(9),ir[1],g(3));P(X(10),ir[1],g(2))}  // iris with pupil and a glint
   for(let x=8;x<=11;x++)P(X(x),rows[rows.length-1]+1,k(3))};                     // lower lid
 const brow=(P,X,pts)=>pts.forEach(([x,y])=>P(X(x),y,v(1)));
 FACES.Morwen={o:[74,29],
  base(P,S){// planes of the face, lit by the candle on the left. hw(y) is the face's half-width at each row (local px,
    // matching the fem face path in art.js): temples, widest at the cheekbones, jaw corner at y 31, a rounded chin at y 41.
    const hw=y=>y<17?12.4:y<29?13-Math.abs(y-24)*.08:y<31.3?12.2-(y-29)*.6:y<38.5?10.8-(y-31.3)*.75:5.4*Math.sqrt(Math.max(0,1-((y-38.5)/2.4)**2));
    for(let y=4;y<=52;y++)for(let x=0;x<=31;x++){const dx=x+.5-16,h=hw(y),u=dx/(h||1);
      if(Math.abs(dx)>h){if(y>=30)S(x,y,k(y<=46?2:3));continue}                          // neck, in the jaw's shadow
      let t=5;
      if(dx<-5&&y>=21&&y<=28&&dx+(y-21)*.55<-4.5)t=6;                                    // near cheekbone: a slanted lit plane
      if(u>.62)t=4;if(u>.86)t=3;                                                          // far side turns away
      if(dx>3&&y>=27&&y<=33&&dx<10)t=Math.min(t,4);                                       // hollow under the far cheekbone
      if(dx<-5&&y>=29&&y<=32)t=Math.min(t,5);
      if(y>=31&&Math.abs(dx)>h-2.2)t=dx<0?Math.min(t,5):3;                                // jaw edge: lit on the near side, dark on the far
      if(y>=36&&y<=37&&Math.abs(dx)<2.5)t=4;                                              // shadow under the lower lip
      if(y>=38)t=Math.min(t,Math.abs(dx)<2?5:4);                                          // the small rounded chin
      if(y<=8)t=Math.min(t,4);                                                             // the helm's brim shades her brow
      S(x,y,k(t))}
    for(const x of[12,13])S(x,18,k(4));for(const x of[18,19])S(x,18,k(3));               // eye sockets beside the bridge
    for(let x=8;x<=11;x++)S(x,24,k(4));for(let x=20;x<=23;x++)S(x,24,k(3));           // soft shadow beneath the eyes
    // nose: a light bridge, its shadow side, the tip and nostrils
    P(14,23,k(6));P(14,24,k(6));P(14,25,k(6));P(17,25,k(4));P(17,26,k(4));P(17,27,k(3));
    P(15,28,k(6));P(16,28,k(5));P(13,29,k(4));P(14,29,k(3));P(17,29,k(3));P(18,29,k(4));P(15,30,k(4));P(16,30,k(4));
    P(15,31,k(5))},                                                                      // philtrum
  fn(P){for(const s of[1,-1]){const X=x=>s>0?x:31-x;brow(P,X,[[6,17],[7,16],[8,16],[9,15],[10,15],[11,15],[12,16],[13,16]]);eye(P,X)}
    P(13,32,r(0));for(let x=14;x<=17;x++)P(x,32,r(1));P(18,32,r(0));                  // upper lip
    for(let x=12;x<=19;x++)P(x,33,r(0));P(20,32,r(0));                                 // mouth line, one corner lifted
    for(let x=13;x<=18;x++)P(x,34,r(2));P(14,34,r(3));for(let x=14;x<=17;x++)P(x,35,k(4))},
  ff(P){for(const s of[1,-1]){const X=x=>s>0?x:31-x;brow(P,X,[[6,16],[7,15],[8,15],[9,14],[10,14],[11,13],[12,13],[13,14]]);eye(P,X,{wide:1,top:18})}
    for(let x=14;x<=17;x++)P(x,32,r(1));for(let x=13;x<=18;x++){P(x,33,C_('oxblood',0));P(x,34,C_('oxblood',0))}
    for(let x=14;x<=17;x++){P(x,35,r(2));P(x,36,k(4))}},
  fa(P){for(const s of[1,-1]){const X=x=>s>0?x:31-x;brow(P,X,[[6,15],[7,15],[8,15],[9,16],[10,16],[11,17],[12,17],[13,18]]);eye(P,X,{narrow:1,top:19})}
    P(11,31,r(0));P(20,31,r(0));for(let x=12;x<=19;x++)P(x,32,r(0));                    // a thin smile, corners drawn up
    for(let x=13;x<=18;x++)P(x,33,x===15||x===16?W(3):W(2));for(let x=13;x<=18;x++)P(x,34,r(1));P(15,34,r(2))}}}
// Captain Oren: a weathered veteran. Steady grey-blue eyes under heavy grey brows, crow's feet, a once-broken nose,
// grey stubble on a square jaw, and an old scar cut down through the right brow and cheek.
// fn: stern and level, ff: alarmed, mouth open mid-shout ("Hold the line!"), fa: teeth gritted, brows driven down.
FACES.Oren={o:[74,29],
  base(P,S){const k=i=>C_('skin',i),gr=i=>C_('silver',i);
    for(let x=6;x<=13;x++)P(x,18,k(3));for(let x=18;x<=25;x++)P(x,18,k(2));                     // deep-set eyes
    for(let x=7;x<=12;x++)P(x,21,k(3));for(let x=19;x<=24;x++)P(x,21,k(2));
    P(5,19,k(3));P(5,20,k(3));P(26,19,k(2));P(26,20,k(2));P(4,20,k(3));P(27,20,k(2));            // crow's feet
    for(let y=20;y<=27;y++)P(14,y,k(5));P(13,24,k(5));P(13,25,k(4));                              // nose, with the old break
    for(let y=22;y<=28;y++){P(17,y,k(3));P(18,y,k(2))}
    for(let x=12;x<=18;x++)P(x,29,x===12||x===18?k(2):k(4));P(13,30,k(2));P(17,30,k(2));for(let x=14;x<=16;x++)P(x,30,k(3));
    for(let y=25;y<=31;y++){P(25,y,k(2));P(26,y,k(2))}                                            // hard cheek planes
    for(let y=24;y<=29;y++)P(6,y,k(5));
    for(let y=30;y<=46;y++)for(let x=3;x<=28;x++){                                                 // grey stubble, only on skin:
      const edge=x<7||x>24||y>40,dot=edge?(x+y)%3===0:(x+2*y)%6===0;if(y<33&&(x>9&&x<22))continue;   // sparse on the cheeks,
      if(dot&&!(y>=33&&y<=36&&x>=11&&x<=20))S(x,y,x>20||y>41?C_('bone',0):k(3))}                     // a little denser on the jaw
    for(let x=11;x<=20;x++)if(x%2)S(x,32,k(3));                                                    // stubbled upper lip
    // the scar: a pale seam with a dark edge, from the brow down across the cheek
    for(let y=12;y<=27;y++){const x=Math.round(24+(y-12)*.22);P(x,y,k(6));P(x+1,y,k(2))}},
  fn(P){const gr=i=>C_('silver',i),k=i=>C_('skin',i),e=C_('midnight',3);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      for(let x=6;x<=13;x++){P(X(x),16,gr(2));if(x>=8)P(X(x),17,gr(1))}                           // heavy, level brows
      for(let x=7;x<=12;x++)P(X(x),19,k(1));
      P(X(7),20,k(3));P(X(8),20,C_('bone',2));P(X(9),20,e);P(X(10),20,C_('obsidian',0));P(X(11),20,C_('bone',1));P(X(12),20,k(3))}
    for(let x=12;x<=19;x++)P(x,34,k(1));for(let x=13;x<=18;x++)P(x,35,k(3))},                      // a firm, straight mouth
  ff(P){const gr=i=>C_('silver',i),k=i=>C_('skin',i),e=C_('midnight',3);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,15],[7,14],[8,14],[9,14],[10,14],[11,14],[12,15],[13,15]].forEach(([x,y])=>P(X(x),y,gr(2)));
      for(let x=7;x<=12;x++){P(X(x),18,k(1));P(X(x),19,C_('bone',3));P(X(x),20,C_('bone',2))}
      P(X(9),19,e);P(X(10),19,e);P(X(9),20,e);P(X(10),20,C_('obsidian',0))}
    for(let x=13;x<=18;x++)P(x,33,k(1));for(let x=12;x<=19;x++){P(x,34,C_('oxblood',0));P(x,35,C_('oxblood',0))}
    for(let x=13;x<=18;x++)P(x,36,C_('oxblood',1));for(let x=14;x<=17;x++)P(x,34,C_('bone',2))},  // shouting: mouth open, top teeth
  fa(P){const gr=i=>C_('silver',i),k=i=>C_('skin',i),e=C_('midnight',3);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,15],[7,15],[8,16],[9,16],[10,17],[11,17],[12,18],[13,18],[8,17],[9,17],[10,18],[11,18]].forEach(([x,y])=>P(X(x),y,gr(1)));
      for(let x=7;x<=12;x++)P(X(x),19,k(1));P(X(8),20,C_('bone',1));P(X(9),20,e);P(X(10),20,C_('obsidian',0));P(X(11),20,k(2));
      for(let x=8;x<=11;x++)P(X(x),21,k(2))}
    P(13,22,k(2));P(18,22,k(2));                                                                    // a furrow at the nose
    for(let x=11;x<=20;x++)P(x,33,k(1));for(let x=12;x<=19;x++)P(x,34,(x%2)?C_('bone',2):C_('bone',1));for(let x=11;x<=20;x++)P(x,35,k(1))}};  // gritted teeth
// P(x,y,col) paints a pixel; S(x,y,col) paints only over skin already there (for stubble, freckles, scars on the face)
const SKIN=new Set([...RAMPS.skin,...RAMPS.pale].map(h=>parseInt(h.slice(1),16)));
// ?face=anime: an anime-style Morwen to compare with (preview only). Big eyes (4 px tall: lash line, irises shading
// from dark to a glow, pupil, white highlight), thin short brows, a tiny nose, a small mouth, flat two-tone cel shading
// with hard shadow shapes, a touch of blush.
if(/face=anime/.test(location.search)){const k=i=>C_('pale',i),r=i=>C_('rose',i),g=i=>C_('verdigris',i),v=i=>C_('violet',i),W=i=>C_('bone',i),K=C_('obsidian',0);
  const eye=(P,s,o)=>{o=o||{};const X=x=>s>0?x:31-x,top=o.top??18,h=o.h??4;
    for(let x=6;x<=12;x++)P(X(x),top,v(0));P(X(5),top-1,v(0));P(X(6),top-1,v(0));             // heavy upper lash, outer flick
    for(let y=top+1;y<=top+h;y++){P(X(7),y,W(3));P(X(12),y,W(2))}
    const tones=[g(1),g(2),g(3),g(4)];for(let j=0;j<h;j++)for(let x=8;x<=11;x++)P(X(x),top+1+j,tones[Math.min(3,Math.round(j*3/(h-1||1)))]);
    if(h>=2){P(X(9),top+2,K);P(X(10),top+2,K);if(h>=3){P(X(9),top+3,K);P(X(10),top+3,g(2))}}  // pupil
    P(s>0?8:20,top+1,W(3));P(s>0?9:21,top+1,W(3));if(h>=4)P(s>0?11:23,top+h,W(3));          // highlights on the same side in both eyes
    for(let x=8;x<=11;x++)P(X(x),top+h+1,k(3))};                                             // thin lower lash
  FACES.Morwen={o:[74,29],
    base(P,S){const hw=y=>y<23?12.5:y<28.6?12.5-(y-23)*.3:y<40.3?10.8-(y-28.6)*.69:Math.max(0,2.7-(y-40.3)*1.6);
      for(let y=4;y<=52;y++)for(let x=0;x<=31;x++){const dx=x+.5-16,h=hw(y);
        if(Math.abs(dx)>h){if(y>=28)S(x,y,k(y<=44?3:4));continue}                               // neck: one hard shadow tone
        let t=5;if(dx>h-3.5&&y>=14)t=4;if(y>=33&&dx>h-4.5)t=4;if(y<=8)t=4;                      // cel shadow down the far side
        S(x,y,k(t))}
      P(17,28,k(4));P(16,29,k(3));                                                                // a tiny nose
      for(const[x,y]of[[5,27],[6,27],[7,26],[24,26],[25,27],[26,27]])S(x,y,r(3))},              // blush
    fn(P){for(const s of[1,-1]){const X=x=>s>0?x:31-x;[[7,15],[8,14],[9,14],[10,14],[11,15]].forEach(([x,y])=>P(X(x),y,v(1)));eye(P,s)}
      for(let x=14;x<=17;x++)P(x,33,r(1));P(18,32,r(1));P(15,34,r(3))},                          // small mouth, one corner up
    ff(P){for(const s of[1,-1]){const X=x=>s>0?x:31-x;[[7,14],[8,13],[9,13],[10,13],[11,14]].forEach(([x,y])=>P(X(x),y,v(1)));eye(P,s,{top:17,h:5})}
      for(let x=14;x<=17;x++){P(x,32,r(1));P(x,35,r(2))}P(14,33,K);P(14,34,K);for(let x=15;x<=16;x++){P(x,33,C_('oxblood',0));P(x,34,C_('oxblood',1))}P(17,33,K);P(17,34,K)},
    fa(P){for(const s of[1,-1]){const X=x=>s>0?x:31-x;[[6,15],[7,15],[8,16],[9,16],[10,17],[11,17]].forEach(([x,y])=>P(X(x),y,v(1)));eye(P,s,{top:19,h:2})}
      for(let x=13;x<=18;x++)P(x,33,r(1));P(12,32,r(1));P(19,32,r(1));P(17,34,W(3))}};            // a sly smile with a little fang
}
function paintFace(c,fn,o){const x=c.getContext('2d'),id=x.getImageData(0,0,c.width,c.height),d=id.data;
  const at=(px,py)=>{const X=o[0]+px,Y=o[1]+py;return X<0||Y<0||X>=c.width||Y>=c.height?-1:(Y*c.width+X)*4};
  const put=(i,h)=>{const v=parseInt(h.slice(1),16);d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255;d[i+3]=255};
  fn((px,py,h)=>{const i=at(px,py);if(i>=0)put(i,h)},(px,py,h)=>{const i=at(px,py);if(i>=0&&d[i+3]&&SKIN.has((d[i]<<16)|(d[i+1]<<8)|d[i+2]))put(i,h)});
  x.putImageData(id,0,0)}
{const at=Comp.attach;Comp.attach=function(b,a,rig){const F=typeof foe!=='undefined'&&foe&&foe.pxFace&&FACES[foe.key];
  if(F){const fig=b.parentNode;paintFace(b,F.base,F.o);for(const k of['fn','ff','fa']){const c=fig.querySelector('.'+k);if(c)paintFace(c,F[k],F.o)}}
  at.call(this,b,a,rig)}}
// hooks: capture the enemy's joints, attach the compositor after the enemy is built, redraw after every pose tick
{const pb=Pose.build;Pose.build=(fig,L)=>{Comp.J=L.rig.J||J0;return pb(fig,L)};
 const pt=Pose.tick;Pose.tick=(dt,th)=>{pt(dt,th);Comp.tick(dt)};
 const sa=Scars.attach;Scars.attach=(b,a,rig)=>{sa(b,a,rig);Comp.attach(b,a,rig)};
 const sk=Scars.skin,sr=Scars.armour;Scars.skin=n=>{sk(n);scarVer++;Comp.sig=''};Scars.armour=(p,h)=>{sr(p,h);Comp.sig='';Comp.outl={}}}  // armour dents never touch the arms: keep their rotation cache
/* ---------- chapel backdrop ---------- */
const BGW=256;
function hex(h){const v=parseInt(h.slice(1),16);return[v>>16,(v>>8)&255,v&255]}
function backdropV2(e){const st=$('stage').getBoundingClientRect(),H=Math.max(150,Math.min(300,Math.round(BGW*(st.height||323)/(st.width||385))));
  const c=document.createElement('canvas');c.width=BGW;c.height=H;const x=c.getContext('2d'),R=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},O=RAMPS.obsidian,G=RAMPS.gold;
  let seed=7;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  const floorY=H-20,cx=128;
  // stone wall: irregular courses, lit from the window and the candles, darker towards the edges
  R(O[0],0,0,BGW,H);
  for(let y=0,row=0;y<floorY;row++){const ch=row%3===2?6:8;let xx=-(row*7%13);
    while(xx<BGW){const w=10+Math.floor(rnd()*9),mx=xx+w/2,my=y+ch/2,light=Math.max(0,1-Math.hypot((mx-cx)*.9,(my-H*.45)*1.3)/150)+Math.max(0,1-Math.hypot(mx-30,my-H*.42)/70)*.6;
      const edge=Math.max(0,Math.hypot((mx-cx)/BGW*1.6,(my-H*.5)/H*1.3)-.55)*3,k=Math.max(0,Math.min(3,Math.round(.8+light*2.4-edge+(rnd()-.5)*.8)));R(O[k],xx+1,y+1,w-1,ch-1);
      R(O[Math.min(5,k+1)],xx+1,y+1,w-1,1);R(O[Math.max(0,k-1)],xx+1,y+ch-1,w-1,1);if(rnd()<.2)R(O[Math.max(0,k-1)],xx+2+Math.floor(rnd()*(w-4)),y+2+Math.floor(rnd()*(ch-4)),2,1);xx+=w}
    y+=ch}
  // tall lancet window behind the enemy, glowing with the scene's sky
  const ww=56,wx=cx-ww/2,wy=10,wh=floorY-52,ap=Math.round(ww*.55),win=e.scene.win.map(hex);
  const arch=(x0,y0,w,h,fn)=>{for(let Y=y0;Y<y0+h;Y++)for(let X=0;X<w;X++){const ay=Y-y0;let ok;if(ay>=ap)ok=true;else{const r=w*.86,dx1=X-(w-r),dx2=X-(r-1),dy=ap-ay;ok=dx1*dx1+dy*dy<=r*r&&dx2*dx2+dy*dy<=r*r}if(ok)fn(x0+X,Y,X,ay)}};
  arch(wx-5,wy-5,ww+10,wh+8,(X,Y)=>R(O[1],X,Y,1,1));  // deep reveal
  arch(wx-3,wy-3,ww+6,wh+4,(X,Y,lx,ly)=>R(((lx+ly)&3)===0?O[3]:O[2],X,Y,1,1));  // moulding
  const BAY=[0,.5,.75,.25];
  arch(wx,wy,ww,wh,(X,Y,lx,ly)=>{const t=ly/wh,col=t<.3?[0,1,t/.3]:t<.62?[1,2,(t-.3)/.32]:[2,2,0],a=win[col[0]],b=win[col[1]],k=col[2]+(BAY[(X&1)+((Y&1)<<1)]-.375)*.35,m=Math.max(0,Math.min(1,k));
    const rgb=[0,1,2].map(j=>a[j]+(b[j]-a[j])*m),p=PAL[nearest(...rgb.map(Math.round))];R(`rgb(${p.r},${p.g},${p.b})`,X,Y,1,1)});
  // tracery: mullions, transom, a quatrefoil in the head, all in black iron/stone
  const T=O[1];R(T,cx-1,wy+ap-4,2,wh-ap+4);R(T,wx+ww/4-1,wy+ap+6,2,wh-ap-6);R(T,wx+ww*3/4-1,wy+ap+6,2,wh-ap-6);R(T,wx,wy+ap+Math.round((wh-ap)*.45),ww,2);
  for(let a=0;a<4;a++){const qx=cx+Math.round(Math.cos(a*Math.PI/2)*6),qy=wy+ap-12+Math.round(Math.sin(a*Math.PI/2)*6);x.strokeStyle=T;x.lineWidth=2;x.beginPath();x.arc(qx,qy,5,0,7);x.stroke()}
  for(let i=0;i<14;i++){const gx=wx+3+Math.floor(rnd()*(ww-6)),gy=wy+ap+Math.floor(rnd()*(wh-ap-4));R(T,gx,gy,1,1)}  // leaded panes
  for(let Y=wy+ap;Y<wy+wh;Y+=9)for(let X=wx+2;X<wx+ww-2;X+=2)if(((X>>1)+(Y/9|0))%2)R('rgba(10,8,12,.35)',X,Y,1,1);
  R(O[3],wx-6,wy+wh+2,ww+12,3);R(O[4],wx-6,wy+wh+2,ww+12,1);  // sill
  // light falling from the window across the floor (dithered, no alpha blending)
  const glow=PAL[nearest(...win[2])];
  for(let Y=wy+wh+5;Y<H;Y++){const t=(Y-wy-wh)/(H-wy-wh),hw=ww/2+t*40;for(let X=Math.round(cx-hw);X<cx+hw;X++){if(((X+Y)&1)||(Y&1)&&t>.5)continue;if(X<0||X>=BGW)continue;
    x.fillStyle=`rgba(${glow.r},${glow.g},${glow.b},.10)`;x.fillRect(X,Y,1,1)}}
  // pillars framing the hall
  const pillar=(px,w)=>{for(let X=0;X<w;X++){const k=X<2?1:X<w*.4?4:X<w*.75?3:2;R(O[k],px+X,0,1,floorY)}R(O[1],px-1,0,1,floorY);R(O[1],px+w,0,1,floorY);
    for(let Y=8;Y<floorY;Y+=22)R(O[1],px,Y,w,1);R(O[4],px-3,floorY-8,w+6,3);R(O[2],px-3,floorY-5,w+6,5)};
  pillar(6,16);pillar(BGW-22,16);
  // floor: worn flagstones receding
  for(let y=floorY;y<H;y++){const t=(y-floorY)/(H-floorY);R(O[t<.3?3:2],0,y,BGW,1)}
  R(O[4],0,floorY,BGW,1);for(let y=floorY+4,s=26;y<H;y+=5,s+=6)for(let X=(y*3)%s;X<BGW;X+=s)R(O[1],X,y,1,5);
  for(let y=floorY+4;y<H;y+=5)R(O[1],0,y,BGW,1);
  // candle sconce on the left wall (flames animate in drawBackdrop)
  const sx=42,sy=Math.round(H*.42);R(O[1],sx-1,sy,3,14);R(G[1],sx-7,sy+12,15,2);R(G[3],sx-7,sy+12,15,1);R(G[2],sx-6,sy-1,13,2);R(G[4],sx-6,sy-1,13,1);
  for(const dx of[-5,0,5]){const ch=dx?6:9;R(RAMPS.bone[2],sx+dx-1,sy-1-ch,3,ch);R(RAMPS.bone[3],sx+dx-1,sy-1-ch,1,ch);R(RAMPS.bone[1],sx+dx+1,sy-1-ch,1,ch)}
  c.scx=sx;c.scy=sy;
  // vignette by ordered dither into black (keeps edges dark without blur)
  return c}
backdrop=backdropV2;
let motes=[],bgT=0,bgA=1;
drawBackdrop=function(dt){const bg=$('bg');if(!bgStatic||!bg)return;bgT+=dt;bgA+=dt;if(bgA<(lowFx?1/8:1/12))return;bgA=0;
  if(bg.width!==bgStatic.width||bg.height!==bgStatic.height){bg.width=bgStatic.width;bg.height=bgStatic.height}
  const x=bg.getContext('2d'),sx=bgStatic.scx,sy=bgStatic.scy;x.imageSmoothingEnabled=false;x.drawImage(bgStatic,0,0);
  const fl=.85+.15*Math.sin(bgT*11)+.08*Math.sin(bgT*23.7),gr=x.createRadialGradient(sx,sy-12,1,sx,sy-12,40*fl);
  gr.addColorStop(0,'rgba(255,170,80,.35)');gr.addColorStop(1,'rgba(255,120,40,0)');x.globalCompositeOperation='lighter';x.fillStyle=gr;x.fillRect(sx-45,sy-57,90,90);x.globalCompositeOperation='source-over';
  for(const[i,dx]of[[0,-5],[1,0],[2,5]]){const top=sy-1-(dx?6:9),h=2+((Math.sin(bgT*9+i*2)>0)?1:0),sw=Math.sin(bgT*6+i)>.6?1:0;
    x.fillStyle='#c24a44';x.fillRect(dx+sx+sw,top-h-1,1,h+1);x.fillStyle='#fff2c4';x.fillRect(dx+sx,top-h,1,h)}
  // dust motes drifting in the window light
  const n=lowFx?0:12;while(motes.length<n)motes.push({x:100+Math.random()*56,y:Math.random()*bg.height,v:2+Math.random()*3});
  x.fillStyle='rgba(244,236,220,.5)';for(const m of motes){m.y+=m.v*1/12;m.x+=Math.sin(bgT+m.v)*.15;if(m.y>bg.height)m.y=0;x.fillRect(Math.round(m.x),Math.round(m.y),1,1)}};
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(typeof foe!=='undefined'&&foe){bgStatic=backdropV2(foe);drawBackdrop(1)}},200)});
})();
