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
  for(const it of items){const p=new Path2D(it.d),sv=it.m||it.clip;if(sv)x.save();if(it.m)x.transform(...it.m);if(it.clip)x.clip(new Path2D(it.clip));if(it.f){x.fillStyle=it.f;x.fill(p,it.fr||'nonzero')}else{x.strokeStyle=it.s;x.lineWidth=it.w;x.stroke(p)}if(sv)x.restore()}  // clip: chain mail rings stay on their plate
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
// rotate canvas c by deg (clockwise, screen coords) about pivot (px,py) in the canvas's own pixels; m: mirrored about x=px first
function rotated(c,deg,px,py,m){const u=up4(c),key=deg+'|'+px.toFixed(1)+'|'+py.toFixed(1)+(m?'m':'');if(c._rot[key])return c._rot[key];
  const ks=Object.keys(c._rot);if(ks.length>48)delete c._rot[ks[0]];
  const a=deg*Math.PI/180,cs=Math.cos(a),sn=Math.sin(a),b=u.b;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const[X0,Y]of[[b.x0,b.y0],[b.x0+b.w,b.y0],[b.x0,b.y0+b.h],[b.x0+b.w,b.y0+b.h]]){const X=m?2*px-X0:X0,dx=X-px,dy=Y-py,rx=px+dx*cs-dy*sn,ry=py+dx*sn+dy*cs;
    x0=Math.min(x0,rx);y0=Math.min(y0,ry);x1=Math.max(x1,rx);y1=Math.max(y1,ry)}
  x0=Math.floor(x0)-1;y0=Math.floor(y0)-1;const w=Math.ceil(x1)-x0+2,h=Math.ceil(y1)-y0+2;
  const o=document.createElement('canvas');o.width=w;o.height=h;const ox=o.getContext('2d'),id=ox.createImageData(w,h),dst=new Uint32Array(id.data.buffer);
  for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const dx=X+x0+.5-px,dy=Y+y0+.5-py,sx=m?px-dx*cs-dy*sn:px+dx*cs+dy*sn,sy=py-dx*sn+dy*cs;
    const ux=Math.floor((sx-b.x0)*4),uy=Math.floor((sy-b.y0)*4);if(ux<0||uy<0||ux>=u.w||uy>=u.h)continue;dst[Y*w+X]=u.px[uy*u.w+ux]}
  ox.putImageData(id,0,0);return c._rot[key]={c:o,x:x0,y:y0}}
/* ---------- the enemy compositor ---------- */
// eldritch blades (Isolde, August2): a pixel halo round the violet blade, built once per forearm canvas (no live blur or filters):
// a solid violet ring and a dithered outer ring; pts are the blade's pixels, where the motes start
function eldGlow(c){if(c._glow!==undefined&&c._glowv===c._up)return c._glow;c._glowv=c._up;const W=c.width,H=c.height,d=c.getContext('2d').getImageData(0,0,W,H).data,V=RAMPS.violet,vs=new Set(V.slice(2).map(h=>parseInt(h.slice(1),16)));
  const bl=new Uint8Array(W*H),pts=[];for(let i=0;i<W*H;i++)if(d[i*4+3]&&vs.has(d[i*4]<<16|d[i*4+1]<<8|d[i*4+2])){bl[i]=1;pts.push([i%W,(i/W)|0])}
  if(pts.length<6)return c._glow=null;const o=document.createElement('canvas');o.width=W;o.height=H;const ox=o.getContext('2d');
  for(const[X,Y]of pts)for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const r=Math.abs(dx)+Math.abs(dy);if(r===0||r>4)continue;const x2=X+dx,y2=Y+dy;if(x2<0||y2<0||x2>=W||y2>=H||bl[y2*W+x2])continue;
    if(r>=3&&(x2+y2)%2)continue;ox.fillStyle=r>=3?V[3]:V[4];ox.fillRect(x2,y2,1,1)}
  o._rot={};return c._glow={c:o,pts}}
const RIGW=Math.round(240*PS),RIGH=Math.round(330*PS),OX=Math.round(20*PS),OY=Math.round(40*PS),J0={rS:[150,108],rE:[157,146],lS:[50,108],lE:[43,146]};
const rp=([x,y])=>[(x+20)*PS,(y+40)*PS];
const Comp={J:J0,on:false,acc:1,sig:'',flash:0,falls:{},tmp:null,motes:[]};
Comp.attach=function(baseC,armC,rig){const fig=baseC.parentNode;this.fig=fig;this.base=baseC;this.arm=armC;
  this.face={fn:fig.querySelector('.fn'),ff:fig.querySelector('.ff'),fa:fig.querySelector('.fa')};
  this.lU=rig.lU.querySelector(':scope>canvas');this.lF=rig.lU.querySelector('.lF>canvas');this.rU=rig.rU.querySelector(':scope>canvas');this.rF=rig.rU.querySelector('.rF>canvas');
  const c=document.createElement('canvas');c.className='comp';c.width=RIGW;c.height=RIGH;fig.appendChild(c);this.c=c;this.x=c.getContext('2d');
  this.tmp=document.createElement('canvas');this.tmp.width=RIGW;this.tmp.height=RIGH;
  this.falls={};this.pads=null;this.frames=null;this.whole=null;this.bare=null;this.bared=false;this.cloak=null;this.motes=[];this.hit=false;this.flash=0;this.sig='';this.acc=1;this.on=true;this.outl={};this.draw()};
// imported faces carry a dark outline along their rounded top edge; the helmet hides it, but bare-headed it drew a line
// across the forehead (Jamil). Each column's top one or two pixels are dropped where they are darker than the skin below.
function stripBrow(x,X,Y,W,H){const im=x.getImageData(X,Y,W,H),d=im.data,L=i=>d[i]*.3+d[i+1]*.59+d[i+2]*.11;
  for(let c=0;c<W;c++){let y=0;while(y<H&&d[(y*W+c)*4+3]===0)y++;if(y>H*.55)continue;
    for(let k=0;k<2&&y+3<H;k++,y++){const i=(y*W+c)*4,j=((y+3)*W+c)*4;if(d[j+3]&&L(i)<L(j)-22)d[i+3]=0;else break}}
  x.putImageData(im,X,Y)}
function outline(c,col){const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d'),s=c.getContext('2d').getImageData(0,0,c.width,c.height).data,id=x.createImageData(c.width,c.height),d=id.data,W=c.width;
  const v=parseInt(col.slice(1),16);for(let i=0;i<W*c.height;i++){if(s[i*4+3])continue;const X=i%W;
    if((X>0&&s[(i-1)*4+3])||(X<W-1&&s[(i+1)*4+3])||(i>=W&&s[(i-W)*4+3])||(s[(i+W)*4+3])){d[i*4]=v>>16;d[i*4+1]=(v>>8)&255;d[i*4+2]=v&255;d[i*4+3]=255}}
  x.putImageData(id,0,0);return o}
// the inside edge of a piece (its own outermost pixels), so a rim never spills onto the face or anything around it, and
// whatever is drawn later (arms, pauldrons, weapons) covers it like the piece itself (Jamil: Harrow's rim crossed his chin)
// the current piece (Jamil 3 Dec: the gold line didn't read as a marker): the piece glows in the cleave ring's blue, pulsing slowly.
// Baked once per piece: the piece tinted blue plus a one-pixel halo round it; drawn additively, alpha breathing over ~2.6 s.
const CUR_GLOW=['#8fc9f0','#d8edff'],CUR_STEP=2600/12;
function curGlow(x,a,cache,k,OX,OY,now){let g=cache[k];if(!g){g=document.createElement('canvas');g.width=a.width;g.height=a.height;const q=g.getContext('2d');
    q.drawImage(a,0,0);q.globalCompositeOperation='source-in';q.fillStyle=CUR_GLOW[0];q.fillRect(0,0,g.width,g.height);q.globalCompositeOperation='source-over';
    q.globalAlpha=.8;q.drawImage(outline(a,CUR_GLOW[1]),0,0);q.globalAlpha=1;cache[k]=g}
  const w=.5+.5*Math.sin(Math.floor(now/CUR_STEP)%12/12*Math.PI*2);  // 12 steps a cycle: the comp redraws ~5 times a second for it, not every frame
  x.save();x.globalCompositeOperation='lighter';x.globalAlpha=.12+.3*w;x.drawImage(g,OX,OY);x.restore()}
function inline(c,col,under){const W=c.width,H=c.height,o=document.createElement('canvas');o.width=W;o.height=H;const x=o.getContext('2d'),s=c.getContext('2d').getImageData(0,0,W,H).data,id=x.createImageData(W,H),d=id.data,v=parseInt(col.slice(1),16);
  const U=(under||[]).filter(Boolean).map(u=>u.getContext('2d').getImageData(0,0,W,H).data),
    on=i=>s[i*4+3]>40,bare=i=>!on(i)&&!U.some(u=>u[i*4+3]>40);  // only where the piece meets empty air: an edge laid over the face or body is no edge
  for(let i=0;i<W*H;i++){if(!on(i))continue;const X=i%W;
    if(X===0||X===W-1||i<W||i>=W*(H-1)||(X>0&&bare(i-1))||bare(i+1)||bare(i-W)||bare(i+W)){d[i*4]=v>>16;d[i*4+1]=(v>>8)&255;d[i*4+2]=v&255;d[i*4+3]=255}}
  x.putImageData(id,0,0);return o}
const Q=a=>Math.round(a/5)*5;
const SMEAR_MS=340,SMEAR_N=6;
// August3's blows leave a light trail instead of the red smear (Jamil 1 Dec: "impressive light trails"): more afterimages,
// gold to white-hot along the path, added light ('lighter', no filters), lingering longer
const SMEAR_FOE={August3:{ms:620,n:11,ramp:'gold',lo:4,hi:6,glow:1}};
const BUST_TIP={Isolde:[91,132]};  // knife tip of the rest frame, comp px (pose_swords.py SW frame 0)
// still-bust faces (face-panel px): rows of [y, x0, x1, colour] painted over the calm face; blink, talk (t1 ajar, t2 open), hurt, angry
const FACE_OPS={/* Isolde (still bust, rejected 3 Dec) */_:(()=>{const Z='#141018',O='#1a100c',K='#a8735a',E='#c4945e',B='#2a0a10',J='#2a1418',Q='#d8ccb4',G='#9a6a44',
  shut=[[52,30,36,K],[52,43,49,K],[53,31,36,O],[53,43,49,O],[54,32,35,E],[54,44,48,E]];
  return{blink:shut,t1:[[64,38,41,Z],[65,39,40,J]],t2:[[64,38,41,Z],[65,38,41,Z],[66,39,40,G]],
    hurt:[...shut,[52,36,36,O],[52,43,43,O],[53,36,36,K],[53,43,43,K],[54,32,35,K],[54,44,48,K],[48,35,36,B],[48,43,44,B],[50,34,36,K],[50,43,44,K],[64,37,37,Z],[64,42,42,Z],[64,38,41,Q],[65,38,41,Z]],
    angry:[[48,31,32,B],[48,46,47,B],[49,31,32,K],[49,46,47,K],[51,35,36,B],[51,43,44,B],[53,31,36,'#4a2828'],[53,43,49,'#4a2828'],[64,37,37,K],[64,42,42,K],[65,37,37,J],[65,43,43,J]]}})()};
const smearOf=()=>(typeof foe!=='undefined'&&foe&&SMEAR_FOE[foe.key])||{ms:SMEAR_MS,n:SMEAR_N,ramp:'oxblood',lo:4,hi:6};
// the weapon hand's wrist pivot in the right forearm sheet (x, top of the fist), from tools/art/regrip.py FIG and the
// Morwen/Lorcan grip scripts; the hand below it turns by Pose.cur.wr. Aisling (ice-pick grip) has none.
const WRIST={Jack:[161,211],Harrow:[161,209],Varro:[161,213],August:[161,215],Oren:[162,216],Dask:[160,218],Isolde:[147,214],
  August3:[162,211],Gang:[161,215],Miguel:[162,212],Zabulon:[162,216],Morwen:[148,213]};  // Lorcan: no wrist (a hammer, no crossguard; cocked, its head met his face)
const wristOf=()=>typeof foe!=='undefined'&&foe?WRIST[artKey(foe.key)]:null;
function splitHand(c,wy){if(c._split&&c._splitv===scarVer&&c._splitY===wy)return c._split;const mk=()=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d');x.drawImage(c,0,0);return [o,x]};
  const[a,ax]=mk(),[h,hx]=mk();ax.clearRect(0,wy,c.width,c.height-wy);hx.clearRect(0,0,c.width,wy);c._splitv=scarVer;c._splitY=wy;return c._split={arm:a,hand:h}}  // the blow's red smear (living portraits): how long it lasts, how many afterimages
function redTint(c,i,ramp){ramp=ramp||'oxblood';const k='_'+ramp+i;if(c[k])return c[k];const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const x=t.getContext('2d');
  x.drawImage(c,0,0);x.globalCompositeOperation='source-in';x.fillStyle=RAMPS[ramp][i];x.fillRect(0,0,t.width,t.height);return c[k]=t}
function faceNow(f,now){const k=f.classList.contains('flinch')||f.classList.contains('tired')?'ff':f.classList.contains('threat')||f.classList.contains('glint')?'fa':'fn',X=Comp.faceX;if(!X||k!=='fn')return k;
  const sp=document.getElementById('speech'),n=sp&&sp.classList.contains('on')&&typeof sayT!=='undefined'?(now-sayT)/1000:9,len=sp?sp.textContent.length*.055:0;
  if(n<len)return['t2','t1','fn','t1'][(n/.11|0)%4];  // talking: the mouth flaps while her line types out
  if(now>Comp.blinkAt+130||!Comp.blinkAt)Comp.blinkAt=now+2200+Math.random()*3200;return now>Comp.blinkAt?'blink':'fn'}
Comp.tick=function(dt){if(!this.on||!this.c.isConnected)return;this.acc+=dt;const f=$('foe'),now=performance.now();
  const hit=f.classList.contains('hit')||!!this.fig.querySelector('canvas.struck');const rd=Math.min(.05,(now-(this.lastT||now))/1000);this.lastT=now;let fl=false;if(hit&&!this.hit){this.flash=.09;fl=true}this.hit=hit;
  if(this.flash>0){this.flash-=rd;if(this.flash<=0)fl=true}  // real time: a hit-stop slows dt, and the white frame must never linger
  for(const p of[0,1,2,3]){const a=this.arm[p];if(a&&a.classList.contains('off')){if(!this.falls[p])this.falls[p]=now}else delete this.falls[p]}
  const falling=Object.values(this.falls).some(t=>now-t<800),rage=$('stage').classList.contains('rage')&&!f.classList.contains('down'),
    tg=[...this.fig.querySelectorAll('.arm.target')].map(a=>a.dataset.p).join(''),cp=(this.fig.querySelector('.arm.cur')||{dataset:{}}).dataset.p,cur=Pose.cur;
  const sig=[this.frames||this.whole?'F'+Pose.frame:'',Q(cur.rU),Q(cur.rF),Q(cur.lU),Q(cur.lF),Q(cur.wr||0),f.classList.contains('flinch')?'f':f.classList.contains('threat')||f.classList.contains('glint')?'a':f.classList.contains('tired')?'t':faceNow(f,now),Object.keys(this.falls).join(''),tg,cp,rage,scarVer,this.flash>0,typeof augRisen!=='undefined'&&augRisen].join(',');
  const eldA=typeof foe!=='undefined'&&foe&&(foe.eblade||foe.eblade2)&&!f.classList.contains('down');for(const m of this.motes)m.t+=dt;this.motes=this.motes.filter(m=>m.t<m.life);
  const smA=Pose.smear&&now-Pose.smear.t0<smearOf().ms;const cst=Math.floor(now/CUR_STEP)%12,cAn=cst!==this.cst&&this.arm.some(q=>q&&q.classList.contains('cur'));this.cst=cst;const anim=cAn||smA||Pose.tele||eldA||this.motes.length||falling||tg||this.flash>0||(typeof lights!=='undefined'&&lights.length>0);if(!fl&&(this.acc<1/15||(sig===this.sig&&!anim)))return;this.acc=0;this.sig=sig;this.draw()};
Comp.draw=function(){const x=this.x,f=$('foe'),now=performance.now(),cur=Pose.cur,J=this.J;x.clearRect(0,0,RIGW,RIGH);
  const FR=this.frames,piece=p=>{const a=this.arm[p];if(!a||this.falls[p])return;let dy=0;  // a broken piece is gone: game.js smash() throws its chunks
    x.drawImage(a,OX,OY+dy);x.globalAlpha=1;  // pose frames carry their own pauldrons; the static piece 0 stays under them as filler (the bare blouse showed round their edges) and as the hit shape
    if(a.classList.contains('target')){const o=this.outl[p]||(this.outl[p]=outline(a,'#8cc0aa'));x.globalAlpha=.55+.45*Math.sin(now/110);x.drawImage(o,OX,OY);x.globalAlpha=1}
    else if(a.classList.contains('cur')&&!f.classList.contains('down'))curGlow(x,a,this.outl,'b'+p,OX,OY,now)};  // the current piece: a still gold rim (no redraw cost)
  {const wi=typeof foe!=='undefined'&&foe&&WINGS[foe.key];if(wi&&wi.naturalWidth)x.drawImage(wi,0,0);  // final August's GPT dove wings + halo (comp space, behind him; Jamil 2 Dec)
    else if(typeof augRisen!=='undefined'&&augRisen&&foe&&foe.revive)x.drawImage(angelArt(),OX,OY)}  // (?classic, or before they load) the old code wings once he rises
  {const bk=this.fig.querySelector('canvas.armback');if(bk&&!this.falls[1])x.drawImage(bk,OX,OY)}  // pieces worn behind the body (Morwen's collar)
  if(typeof foe!=='undefined'&&foe&&foe.behindBack&&!Pose.busy){const s0=rp(J.rS),e0=rp(J.rE),qU=Q(cur.rU),qF=Q(cur.rU+cur.rF),r=qU*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r),
      ex=s0[0]+(e0[0]-s0[0])*cs-(e0[1]-s0[1])*sn,ey=s0[1]+(e0[0]-s0[0])*sn+(e0[1]-s0[1])*cs,a=rotated(this.rU,qU,s0[0],s0[1]),b=rotated(this.rF,qF,e0[0],e0[1]);
    x.drawImage(b.c,Math.round(b.x+ex-e0[0]),Math.round(b.y+ey-e0[1]))}  // her knife hand and forearm, tucked behind her back (the upper arm stays in front, under the pauldron)
  const hid=typeof foe!=='undefined'&&foe&&foe.behindBack&&!Pose.busy;  // Aisling keeps her knife hand behind her back until she strikes
  if(this.bare&&!this.bared&&this.falls[3]){const g=this.base.getContext('2d');g.save();g.globalCompositeOperation='destination-in';g.drawImage(this.bare,0,0);g.restore();this.bared=true;this.outl={}}  // the cloak comes off with the last piece (Dask, Jamil 2 Dec): <Key>_bare.png masks it out of the base, bruises kept
  if(this.whole){let s=0;while(s<4&&(this.falls[s]||(this.arm[s]&&this.arm[s].classList.contains('off'))))s++;  // whole painted frames (Jamil 3 Dec): one picture per pose, armour already in it
    let fi=Pose.frame===4?4:f.classList.contains('flinch')?3:Pose.frame;if(!this.whole[fi])fi=fi===5?2:0;if(fi!==this.lastFi){this.lastFi=fi;window.compFrameAt=now}  /* hd2d's rim light rebuilds at once (it traced the old pose) */const W=this.whole,sm=Pose.smear,SM=smearOf(),sa=sm?1-(now-sm.t0)/SM.ms:0,gf=sm&&sm.gf!=null?sm.gf:1;  // 0 idle, 1 wind-up, 2 strike, 3 hurt
    if(sa>0&&gf!==fi&&W[gf]){x.globalAlpha=sa*.55;x.drawImage(redTint(W[gf][s],SM.lo,SM.ramp),18,30);x.globalAlpha=1}  // the wind-up lingers as a red ghost behind the blow
    x.drawImage(W[fi][s],18,30);
    if(!fi)for(const p of[0,1,2,3]){const a=this.arm[p];if(!a||this.falls[p]||a.classList.contains('off'))continue;  // the target / current piece rims (frame 0 shapes)
      if(a.classList.contains('target')){const o=this.outl[p]||(this.outl[p]=outline(a,'#8cc0aa'));x.globalAlpha=.55+.45*Math.sin(now/110);x.drawImage(o,OX,OY);x.globalAlpha=1}
      else if(a.classList.contains('cur')&&!f.classList.contains('down'))curGlow(x,a,this.outl,'b'+p,OX,OY,now)}}
  else{
  x.drawImage(this.base,OX,OY);
  const face=faceNow(f,now),fc=this.faceX&&this.faceX[face]||this.face[face];if(fc)x.drawImage(fc,OX,OY);  // tired: mouth open, panting
  if(this.cloak&&!this.falls[3])x.drawImage(this.cloak,OX,OY);  // a separately painted cloak (<Key>_cloak.png, manifest `cloak`): over the body, under the armour; gone with the last piece
  for(const p of(typeof foe!=='undefined'&&foe&&foe.shirtOver?[3,2,1]:[2,3,1]))piece(p);  // Harrow's shirt is worn over his leather
  // hands are painted hanging down (thumb forward, back of the hand to us); a forearm raised past level shows the palm,
  // so it is drawn mirrored about the elbow and the thumb lands on the outside (Jamil: thumbs were on the wrong side)
  // forearm mirroring is off (foe.handFlip turns it on): it flicked across-the-palm weapons to the other side of the fist mid-swing;
  // the weapons are drawn mirrored in the arm sheets instead (tools/art/regrip.py)
  const handFlip=q=>!!(typeof foe!=='undefined'&&foe&&foe.handFlip)&&Math.abs((((q%360)+540)%360)-180)>100;
  const limb=(U,F,S,E,aU,aF,noF,part)=>{const s=rp(S),e=rp(E),qU=Q(aU),qF=Q(aU+aF),r=qU*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r),
      ex=s[0]+(e[0]-s[0])*cs-(e[1]-s[1])*sn,ey=s[1]+(e[0]-s[0])*sn+(e[1]-s[1])*cs;
    if(part!=='F'){const a=rotated(U,qU,s[0],s[1]);x.drawImage(a.c,a.x,a.y)}if(part==='U')return;
    // the forearm is drawn in its own rest frame, rotated about its elbow, then moved to where the elbow now sits
    if(noF)return;
    const wp=F===this.rF&&wristOf(),wa=wp?Q(cur.wr||0):0;
    if(wp&&wa){const sp=splitHand(F,wp[1]),A=rotated(sp.arm,qF,e[0],e[1]),r2=qF*Math.PI/180,c2=Math.cos(r2),s2=Math.sin(r2),  // the wrist: the hand turns on its own
        wx=e[0]+(wp[0]-e[0])*c2-(wp[1]-e[1])*s2+ex-e[0],wy=e[1]+(wp[0]-e[0])*s2+(wp[1]-e[1])*c2+ey-e[1],hd=rotated(sp.hand,qF+wa,wp[0],wp[1]),g2=eld&&eldGlow(F);
      if(g2){const g=rotated(g2.c,qF+wa,wp[0],wp[1]);x.globalAlpha=.55+.25*Math.sin(now/1000*Math.PI*2/1.6);x.drawImage(g.c,Math.round(g.x+wx-wp[0]),Math.round(g.y+wy-wp[1]));x.globalAlpha=1}
      x.drawImage(A.c,Math.round(A.x+ex-e[0]),Math.round(A.y+ey-e[1]));x.drawImage(hd.c,Math.round(hd.x+wx-wp[0]),Math.round(hd.y+wy-wp[1]));return}
    const fl=handFlip(qF),b=rotated(F,qF,e[0],e[1],fl),gl=eld&&eldGlow(F);
    if(gl){const g=rotated(gl.c,qF,e[0],e[1],fl);x.globalAlpha=.55+.25*Math.sin(now/1000*Math.PI*2/1.6);x.drawImage(g.c,Math.round(g.x+ex-e[0]),Math.round(g.y+ey-e[1]));x.globalAlpha=1;  // the eldritch halo, behind the arm, pulsing slowly
      if(Math.random()<.12&&this.motes.length<(lowFx?3:7)){const[px,py]=gl.pts[Math.floor(Math.random()*gl.pts.length)],u=(fl?-1:1)*(px-e[0]),v=py-e[1],r=qF*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r);
        this.motes.push({x:e[0]+u*cs-v*sn+ex-e[0],y:e[1]+u*sn+v*cs+ey-e[1],t:0,life:1.4+Math.random(),g:Math.random()<.35})}}  // violet and green motes drift up off the blade
    x.drawImage(b.c,Math.round(b.x+ex-e[0]),Math.round(b.y+ey-e[1]))};
  const eld=typeof foe!=='undefined'&&foe&&(foe.eblade||foe.eblade2);
  // upper arms, then the pauldrons over them, then the forearms (Jamil: a raised forearm slid behind the pauldron)
  if(FR){piece(0);const row=this.arm[0]&&!this.falls[0]&&!this.arm[0].classList.contains('off')?0:1,fi=Pose.frame,sm=Pose.smear,SM=smearOf(),sa=sm?1-(now-sm.t0)/SM.ms:0;
    const gf=sm&&sm.gf!=null?sm.gf:2;if(sa>0&&gf!==fi&&FR[row][gf]){x.globalAlpha=sa*.55;x.drawImage(redTint(FR[row][gf],SM.lo,SM.ramp),18,30);x.globalAlpha=1}  // the pose before the blow lingers as a red ghost behind it
    x.drawImage(FR[row][fi],18,30)}
  else{
  limb(this.lU,this.lF,J.lS,J.lE,cur.lU,cur.lF,0,'U');limb(this.rU,this.rF,J.rS,J.rE,cur.rU,cur.rF,hid,'U');
  piece(0);
  if(this.pads&&this.arm[0]&&!this.arm[0].classList.contains('off')&&!this.falls[0])for(const[P,S,aU]of[[this.pads[0],J.lS,cur.lU],[this.pads[1],J.rS,cur.rU]]){  // shoulder guards that ride on the upper arms (Harrow: _pads.png), gone with piece 0
    if(!P)continue;const s=rp(S),g=rotated(P,Q(aU),s[0],s[1]);x.drawImage(g.c,g.x,g.y)}
  const sm=Pose.smear,SM=smearOf(),sa=sm?1-(now-sm.t0)/SM.ms:0;
  if(sa>0&&!hid){const s0=rp(J.rS),e0=rp(J.rE);  // the blow's smear: red afterimages of the forearm and blade along the path it snapped through
    if(SM.glow)x.globalCompositeOperation='lighter';
    for(let k=1;k<=SM.n;k++){const u=k/(SM.n+1),aU=sm.fU+(sm.tU-sm.fU)*u,aF=sm.fF+(sm.tF-sm.fF)*u,qU=Q(aU),qF=Q(aU+aF),r=qU*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r),
        ex=s0[0]+(e0[0]-s0[0])*cs-(e0[1]-s0[1])*sn,ey=s0[1]+(e0[0]-s0[0])*sn+(e0[1]-s0[1])*cs,b=rotated(this.rF,qF,e0[0],e0[1]),t=redTint(b.c,u>.5?SM.hi:SM.lo,SM.ramp);
      x.globalAlpha=sa*(.2+.65*u)*(SM.glow?.8:1);x.drawImage(t,Math.round(b.x+ex-e0[0]),Math.round(b.y+ey-e0[1]))}x.globalAlpha=1;x.globalCompositeOperation='source-over'}
  limb(this.lU,this.lF,J.lS,J.lE,cur.lU,cur.lF,0,'F');limb(this.rU,this.rF,J.rS,J.rE,cur.rU,cur.rF,hid,'F')}}
  if(this.motes.length){const V=RAMPS.violet,G=RAMPS.verdigris;for(const m of this.motes){const k=m.t/m.life;x.globalAlpha=k<.2?k/.2:1-(k-.2)/.8;x.fillStyle=m.g?G[4]:V[5];x.fillRect(Math.round(m.x),Math.round(m.y-m.t*9),1,1)}x.globalAlpha=1}
  if(typeof lights!=='undefined'&&lights.length){x.globalCompositeOperation='source-atop';  // the backdrop's flares also wash over the figure, from their side
    for(const L of lights){const k=L.t/L.dur,a=L.a*.32*(k<.12?k/.12:1-(k-.12)/.88)**1.4;if(a<.02)continue;const v=parseInt(L.col.slice(1),16),c=`${v>>16},${(v>>8)&255},${v&255}`;
      const g=x.createLinearGradient(0,L.y<.5?0:RIGH,0,L.y<.5?RIGH:0);g.addColorStop(0,`rgba(${c},${a.toFixed(3)})`);g.addColorStop(.55,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(0,0,RIGW,RIGH)}
    x.globalCompositeOperation='source-over'}
  if(this.flash>0){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(255,246,230,.3)';x.fillRect(0,0,RIGW,RIGH);x.globalCompositeOperation='source-over'}
  if(Pose.bust){const sm=Pose.smear,SM=smearOf(),sa=sm?1-(now-sm.t0)/SM.ms:0;  // still bust: the figure left behind as red ghosts along the lunge
    if(sa>0&&(sm.gx||sm.gy)){const t=this.tmp,tx=t.getContext('2d');tx.clearRect(0,0,RIGW,RIGH);tx.drawImage(this.c,0,0);tx.globalCompositeOperation='source-in';tx.fillStyle=RAMPS.oxblood[4];tx.fillRect(0,0,RIGW,RIGH);tx.globalCompositeOperation='source-over';
      x.globalCompositeOperation='destination-over';for(let k=3;k>=1;k--){x.globalAlpha=sa*(.62-.16*k);x.drawImage(t,Math.round(sm.gx*k/3),Math.round(sm.gy*k/3))}x.globalAlpha=1;x.globalCompositeOperation='source-over'}
    const tip=BUST_TIP[foe&&foe.key];if(tip&&Pose.tele){const ph=(now/90|0)%4,r=ph<2?1:2,[gx,gy]=tip,L=RAMPS.bone;  // the knife's glint: a four-point star that twinkles
      x.fillStyle=L[3];x.fillRect(gx,gy,1,1);x.fillStyle=L[2];for(let i=1;i<=r;i++){x.fillRect(gx-i,gy,1,1);x.fillRect(gx+i,gy,1,1);x.fillRect(gx,gy-i,1,1);x.fillRect(gx,gy+i,1,1)}}}
  if($('stage').classList.contains('rage')&&!f.classList.contains('down')&&!document.body.classList.contains('scening')){const t=this.tmp,tx=t.getContext('2d');tx.clearRect(0,0,RIGW,RIGH);tx.drawImage(this.c,0,0);
    tx.globalCompositeOperation='source-in';tx.fillStyle='#c24a44';tx.fillRect(0,0,RIGW,RIGH);tx.globalCompositeOperation='source-over';
    x.globalCompositeOperation='destination-over';for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])x.drawImage(t,a,b);x.globalCompositeOperation='source-over'}
  // the grey men (twin): a second man stands behind and to the left, mirrored in the canvas (no CSS flip) and in shadow
  if(typeof foe!=='undefined'&&foe&&foe.twin){let tc=this.twinC;if(!tc||!tc.isConnected){tc=document.createElement('canvas');tc.className='comp twin';tc.width=RIGW;tc.height=RIGH;this.fig.insertBefore(tc,this.fig.firstChild);this.twinC=tc}
    const tx=tc.getContext('2d');tx.clearRect(0,0,RIGW,RIGH);tx.save();tx.translate(RIGW,0);tx.scale(-1,1);tx.drawImage(this.c,0,0);tx.restore();
    tx.globalCompositeOperation='source-atop';tx.fillStyle='rgba(8,6,12,.45)';tx.fillRect(0,0,RIGW,RIGH);tx.globalCompositeOperation='source-over'}};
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
// Sister Morwen, after Jamil's references (semi-realistic anime / manhwa portraits): a soft V jaw with a deep shadow
// beneath it, pale skin with a rosy flush under the eyes, across the cheeks and on the nose tip, heavy-lidded almond eyes
// with a thick winged upper lash line, large green irises, a highlight and pinkish lower lids, a small nose shown by its
// tip, full mauve lips with a glossy lower lip, loose strands of hair falling across her face, and a beauty mark.
// fn: calm, heavy-lidded, lips closed; ff: eyes wide, lips parted; fa: narrowed eyes and a slow, dark smile.
{const k=i=>C_('pale',i),f=i=>C_('flush',i),g=i=>C_('verdigris',i),v=i=>C_('violet',i),W=i=>C_('bone',i),K=C_('obsidian',0);
 // one eye, mirrored for the right; the highlight sits on the same (upper-left) side of both irises
 const eye=(P,s,o)=>{o=o||{};const X=x=>s>0?x:31-x,L=o.lash??19,rows=o.rows??2;
   for(let x=7;x<=12;x++)P(X(x),L,K);P(X(6),L,K);P(X(5),L-1,K);P(X(6),L-1,K);P(X(7),L+1,K);   // thick upper lash, winged out
   P(X(13),L+1,hb(1));                                                                            // inner corner
   for(let j=1;j<=rows;j++){const y=L+j;P(X(8),y,W(j===1?3:2));P(X(12),y,W(2));
     P(X(9),y,j===rows&&rows>1?g(3):g(2));P(X(10),y,j===1?K:g(2));P(X(11),y,j===1?g(1):g(4))}   // large iris, dark at the top
   P(s>0?9:20,L+1,W(3));                                                                         // highlight
   for(let x=8;x<=12;x++)P(X(x),L+rows+1,f(2));P(X(7),L+rows,f(2))};                             // pink lower lid
 const hb=i=>[C_('obsidian',0),C_('obsidian',1),C_('midnight',2)][i];  // black hair with a cool blue sheen
 const brow=(P,s,pts)=>{const X=x=>s>0?x:31-x;pts.forEach(([x,y])=>P(X(x),y,hb(1)))};
 FACES.Morwen={o:[74,29],
  base(P,S){// half-width of the face per row (matches the fem face path in art.js): cheeks, soft V jaw, small chin
    const hw=y=>y<23?12.6:y<25.9?12.9-(y-23)*.41:y<32.4?11.7-(y-25.9)*.65:7.5*Math.sqrt(Math.max(0,1-((y-32.4)/3.6)**2));  // a rounder head, a soft short chin (shortened 3 px: Jamil found her face too tall)
    for(let y=4;y<=52;y++)for(let x=0;x<=31;x++){const dx=x+.5-16,h=hw(y)||.1,u=dx/h;
      if(Math.abs(dx)>h){if(y>=28)S(x,y,k(y<=44?1:2));continue}                                  // a deep shadow under the jaw
      let t=5;if(u>.5)t=4;if(u>.82)t=3;if(y<=8)t=4;                                              // soft side shadow
      S(x,y,k(t))}
    // rosy flush: under the eyes and across the cheeks (stronger on the lit side), and the tip of the nose
    for(let x=5;x<=10;x++){S(x,25,f(x>=7&&x<=9?3:4));if(x>=6&&x<=9)S(x,26,f(4))}                   // soft solid patches of blush
    for(let x=21;x<=26;x++){S(x,25,f(x>=22&&x<=24?3:4));if(x>=22&&x<=25)S(x,26,f(4))}
    P(14,24,k(6));P(17,25,k(4));P(17,26,k(4));P(15,27,f(3));P(16,27,f(3));P(14,27,k(4));        // small nose: bridge, side, pink tip
    P(14,28,f(2));P(17,28,f(2));P(15,28,k(4));P(16,28,k(4));P(15,29,k(6));P(16,29,k(5));          // nostrils, philtrum
    P(15,34,k(6));                                                                               // a small glint on the chin
    P(6,23,K);                                                                                   // beauty mark
    // loose strands of hair falling from under the helm across her face
    // locks of hair falling from under the helm along the sides of her face, framing it like a bob (solid, smooth curves)
    for(let y=8;y<=29;y++){const e=Math.round(16+hw(y)-1.2-(y<14?(14-y)*.35:0));P(e,y,hb(0));P(e-1,y,hb(1));if(y>=12&&y<=25)P(e-2,y,hb(y%4===0?2:1))}
    for(let y=8;y<=24;y++){const e=Math.round(16-hw(y)+.6+(y<14?(14-y)*.3:0));P(e,y,hb(0));P(e+1,y,y%3?hb(1):hb(2))}
    // a fringe over the forehead: parted a little off centre, longer towards the temples, ending in soft pointed clumps
    // just above the brows, with a cool sheen band across it and a thin shadow cast on the skin below
    for(let x=3;x<=28;x++){const c=Math.abs(x+.5-14.5),ph=(x+2)%4,tip=[0,1,2,1][ph];
      let e=Math.round(10.2+Math.min(1.6,c*.22))+tip;if(c<1.2)e=9;if((x>=5&&x<=12)||(x>=19&&x<=26))e=Math.min(e,13);  // parted at 14|15
      const sh=Math.round(6+c*c*.012);                                                         // the sheen follows the curve of the head
      for(let y=4;y<=e;y++)P(x,y,y>=e-1&&tip<2?hb(0):ph===0&&y>=e-3?hb(0):y===sh&&c>1.5?hb(2):hb(1));
      S(x,e+1,k(3))}},
  fn(P){for(const s of[1,-1]){brow(P,s,[[7,16],[8,16],[9,15],[10,15],[11,15],[12,16]]);eye(P,s)}
    for(let x=13;x<=18;x++)P(x,30,f(1));P(15,30,f(0));P(16,30,f(0));                            // upper lip with its dip
    for(let x=12;x<=19;x++)P(x,31,f(0));                                                         // the line between the lips
    for(let x=13;x<=18;x++)P(x,32,f(2));P(14,32,f(4));P(15,32,f(3));for(let x=14;x<=17;x++)P(x,33,k(4))},  // full, glossy lower lip
  ff(P){for(const s of[1,-1]){brow(P,s,[[7,15],[8,14],[9,14],[10,14],[11,14],[12,15]]);eye(P,s,{lash:18,rows:3})}
    for(let x=13;x<=18;x++)P(x,30,f(1));for(let x=13;x<=18;x++)P(x,31,K);P(14,32,K);P(15,32,f(0));P(16,32,f(0));P(17,32,K);  // lips parted
    for(let x=13;x<=18;x++)P(x,33,f(2));P(14,33,f(4));for(let x=14;x<=17;x++)P(x,34,k(4))},
  fa(P){for(const s of[1,-1]){brow(P,s,[[6,15],[7,15],[8,16],[9,16],[10,17],[11,17],[12,18]]);eye(P,s,{lash:20,rows:1})}
    for(let x=13;x<=18;x++)P(x,30,f(0));P(19,29,f(0));                                           // a slow, dark smile
    for(let x=12;x<=19;x++)P(x,31,K);P(20,30,K);
    for(let x=13;x<=18;x++)P(x,32,f(1));P(14,32,f(3));for(let x=14;x<=17;x++)P(x,33,k(4))}}}
// Captain Oren, pirate of the Black Gull: hard grey-blue eyes, crow's feet, a once-broken nose, a long black beard and
// heavy moustache, and an old scar cut down through the right brow and cheek.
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
    const bd=i=>C_('obsidian',i);for(let y=29;y<=54;y++){const w=y<38?13:Math.max(3,13-(y-38)*.62);for(let x=0;x<=31;x++){const dx=Math.abs(x+.5-16);  // a long black beard (Jamil), tapering to a point
      if(dx>w)continue;if(y<33&&dx<6)continue;if(y>=33&&y<=35&&dx<5)continue;S(x,y,(x*3+y*5)%11===0?bd(3):(x+y)%4===0?bd(2):x>18?bd(0):bd(1))}}
    for(let x=10;x<=21;x++)S(x,32,bd(1));S(9,33,bd(1));S(22,33,bd(1));                                // a heavy moustache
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
// Poor Jack: gaunt and worried rather than wicked. Sunken cheeks and temples, dark bags under tired olive eyes, brows
// lifted in the middle, a long thin nose knocked crooked, a thin down-turned mouth, a faded bruise, grime, brown stubble.
// fn: worried, fn: wince (eyes squeezed, teeth bared), fa: desperate snarl (brows down, gritted teeth).
FACES.Jack={o:[74,29],
  base(P,S){const k=i=>C_('skin',i),br=i=>C_('leather',i);
    for(let x=6;x<=13;x++)P(x,18,k(3));for(let x=18;x<=25;x++)P(x,18,k(2));                      // deep sockets
    for(let x=7;x<=12;x++)P(x,22,k(2));for(let x=19;x<=24;x++)P(x,22,k(1));                      // dark bags under the eyes
    for(let x=8;x<=11;x++)P(x,23,k(3));for(let x=20;x<=23;x++)P(x,23,k(2));
    for(let y=12;y<=17;y++){P(4,y,k(3));P(27,y,k(2))}                                              // hollow temples
    for(let y=24;y<=31;y++){P(6,y,k(3));P(7,y,y>26?k(2):k(3));P(24,y,k(2));P(25,y,k(1))}           // sunken cheeks
    for(let y=20;y<=27;y++)P(15,y,k(5));P(16,24,k(5));P(16,25,k(4));                               // a long nose, knocked crooked
    for(let y=21;y<=28;y++)P(17,y,k(2));P(14,28,k(1));P(18,28,k(1));for(let x=15;x<=17;x++)P(x,28,k(3));
    P(9,24,C_('violet',2));P(10,24,C_('violet',2));P(10,25,C_('violet',1));P(9,25,k(2));          // a faded bruise
    S(21,27,br(2));S(22,28,br(2));S(23,27,br(3));S(5,33,br(3));                                    // grime
    for(let y=30;y<=46;y++)for(let x=3;x<=28;x++){if(y<33&&x>9&&x<22)continue;const dot=(x<7||x>24||y>40)?(x+2*y)%5===0:(x*3+y*2)%11===0;
      if(dot&&!(y>=33&&y<=36&&x>=11&&x<=20))S(x,y,y>41||x>22?br(1):br(2))}                          // patchy brown stubble
    for(let x=11;x<=20;x++)if(x%2)S(x,32,br(2))},
  fn(P){const k=i=>C_('skin',i),h=i=>C_('leather',i),g=C_('verdigris',2);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,17],[7,16],[8,16],[9,15],[10,15],[11,14],[12,14]].forEach(([x,y])=>P(X(x),y,h(1)));      // brows lifted in the middle: worried
      for(let x=7;x<=12;x++)P(X(x),19,k(1));                                                       // heavy lid
      P(X(7),20,k(3));P(X(8),20,C_('bone',1));P(X(9),20,g);P(X(10),20,C_('obsidian',0));P(X(11),20,C_('bone',1));P(X(12),20,k(3))}
    for(let x=12;x<=19;x++)P(x,34,k(1));P(11,35,k(1));P(20,35,k(1));for(let x=13;x<=18;x++)P(x,35,k(3))},  // thin, turned down
  ff(P){const k=i=>C_('skin',i),h=i=>C_('leather',i);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,16],[7,15],[8,15],[9,15],[10,15],[11,16],[12,17]].forEach(([x,y])=>P(X(x),y,h(1)));
      for(let x=7;x<=12;x++)P(X(x),20,k(1));P(X(8),19,k(1));P(X(11),21,k(2))}                     // eyes squeezed shut
    for(let x=12;x<=19;x++){P(x,33,k(1));P(x,35,k(1))}for(let x=12;x<=19;x++)P(x,34,x%2?C_('bone',2):C_('bone',1))},  // wincing, teeth bared
  fa(P){const k=i=>C_('skin',i),h=i=>C_('leather',i),g=C_('verdigris',2);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,15],[7,15],[8,16],[9,16],[10,17],[11,17],[12,18],[9,17],[10,18]].forEach(([x,y])=>P(X(x),y,h(1)));  // brows down: desperate
      for(let x=7;x<=12;x++)P(X(x),19,k(1));P(X(8),20,C_('bone',2));P(X(9),20,g);P(X(10),20,C_('obsidian',0));P(X(11),20,C_('bone',1))}
    for(let x=11;x<=20;x++)P(x,33,k(1));for(let x=12;x<=19;x++)P(x,34,x%2?C_('bone',2):C_('bone',1));for(let x=11;x<=20;x++)P(x,35,k(1))}};
// August, the Envoy's elder brother: sharp and handsome, clean-shaven, high cheekbones, a straight nose, cold grey eyes
// with a teal glint (whatever he can call on), and a knowing half-smile. ff: annoyed, teeth set; fa: eyes lit teal, still smiling.
FACES.August={o:[74,29],
  base(P,S){const k=i=>C_('skin',i);
    for(let x=6;x<=13;x++)P(x,18,k(3));for(let x=18;x<=25;x++)P(x,18,k(2));                      // brow shadow
    for(let y=24;y<=29;y++){P(6,y,k(3));P(25,y,k(2))}for(let x=7;x<=10;x++)P(x,29,k(3));for(let x=21;x<=24;x++)P(x,29,k(2));  // cheekbones
    for(let y=20;y<=27;y++)P(15,y,k(5));for(let y=21;y<=28;y++)P(17,y,k(3));P(14,28,k(2));P(18,28,k(2));for(let x=15;x<=17;x++)P(x,28,k(3));  // straight nose
    for(let y=36;y<=44;y++){P(5,y,k(3));P(26,y,k(2))}for(let x=10;x<=21;x++)P(x,45,k(2));         // a clean, firm jaw
    P(15,38,k(5));P(16,38,k(4));                                                                  // chin
    const bd=i=>C_('leather',i);                                                                  // a short, full brown beard, trimmed
    for(let y=29;y<=47;y++)for(let x=2;x<=29;x++){const jaw=x<8||x>23||y>36;if(!jaw&&!(y>=32&&y<=33&&x>=10&&x<=21))continue;if(y>=34&&y<=36&&x>=11&&x<=20)continue;
      S(x,y,(x*5+y*3)%7===0?bd(3):(x+y)%3===0?bd(1):bd(2))}
    for(let x=10;x<=21;x++)S(x,32,x===10||x===21?bd(1):bd(2));},  // moustache (the brown hair band across his forehead is gone, Jamil)
  fn(P){const k=i=>C_('skin',i),h=i=>C_('oxblood',i),g=C_('silver',4);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,16],[7,15],[8,15],[9,15],[10,15],[11,15],[12,16]].forEach(([x,y])=>P(X(x),y,h(1)));      // level, dark auburn brows
      for(let x=7;x<=12;x++)P(X(x),19,k(1));
      P(X(7),20,k(3));P(X(8),20,C_('bone',2));P(X(9),20,g);P(X(10),20,C_('obsidian',0));P(X(11),20,C_('verdigris',3));P(X(12),20,k(3))}  // grey eyes, a teal glint
    for(let x=12;x<=18;x++)P(x,34,k(1));P(19,33,k(1));P(20,33,k(2));for(let x=13;x<=18;x++)P(x,35,k(3))},  // a half-smile
  ff(P){const k=i=>C_('skin',i),h=i=>C_('oxblood',i),g=C_('silver',4);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,15],[7,15],[8,16],[9,16],[10,17],[11,17],[12,17]].forEach(([x,y])=>P(X(x),y,h(1)));
      for(let x=7;x<=12;x++)P(X(x),19,k(1));P(X(8),20,C_('bone',1));P(X(9),20,g);P(X(10),20,C_('obsidian',0));P(X(11),20,k(2))}
    for(let x=12;x<=19;x++)P(x,33,k(1));for(let x=12;x<=19;x++)P(x,34,x%2?C_('bone',2):C_('bone',1));for(let x=12;x<=19;x++)P(x,35,k(1))},
  fa(P){const k=i=>C_('skin',i),h=i=>C_('oxblood',i),t=i=>C_('verdigris',i);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,16],[7,16],[8,16],[9,16],[10,17],[11,17],[12,17]].forEach(([x,y])=>P(X(x),y,h(1)));
      for(let x=7;x<=12;x++)P(X(x),19,k(1));P(X(8),20,t(4));P(X(9),20,t(3));P(X(10),20,t(4));P(X(11),20,t(2))}  // eyes lit teal
    for(let x=12;x<=18;x++)P(x,34,k(1));P(19,33,k(1));P(20,32,k(1));for(let x=13;x<=18;x++)P(x,35,k(3))}};
FACES.Varro.wrap=()=>({y0:22,y1:31,y2:46,c:[C_('obsidian',0),C_('leather',1),C_('leather',2)]});
FACES.Oren.wrap=()=>({y0:22,y1:28,y2:54,c:[C_('obsidian',0),C_('obsidian',1),C_('obsidian',2)]});
FACES.August.wrap=()=>({y0:24,y1:32,y2:46,c:[C_('leather',0),C_('leather',1),C_('leather',2)]});
FACES.August2=FACES.August;FACES.August3=FACES.August;
// August risen (Jamil: biblical angel vibes, still a man): three pairs of pale feathered wings fanned behind him, a few
// watching eyes set in the upper feathers, and a gold halo ring set with eyes above his head. Drawn behind the body.
let angelC=null;
const WINGS={};if(!/[?&]classic/.test(location.search)){const i=new Image();i.onload=()=>{if(typeof Comp!=='undefined')Comp.sig=''};i.src='img/bodies/August3_wings.png?v=dev';WINGS.August3=i}  // tools/art/import_wings.py
function angelArt(){if(angelC)return angelC;const W='#f4ecdc',Wd='#d8ccb4',Wl='#eef2f8',G='#c9a24a',Gl='#e8d08a',I='#9a72c4',K='#2c2533',it=[];
  // one feather: a long leaf from its root to its tip
  const feather=(bx,by,ang,len,w,f)=>{const r=ang*Math.PI/180,tx=bx+Math.cos(r)*len,ty=by+Math.sin(r)*len,mx=(bx+tx)/2,my=(by+ty)/2,px=-Math.sin(r)*w,py=Math.cos(r)*w;
    it.push({d:`M${bx} ${by}Q${mx+px} ${my+py} ${tx} ${ty}Q${mx-px} ${my-py} ${bx} ${by}Z`,f},{d:`M${bx} ${by}L${(bx+tx*2)/3} ${(by+ty*2)/3}`,s:Wd,w:.7})};
  for(const sx of[1,-1]){const X=v=>sx>0?v:200-v,A=a=>sx>0?a:180-a;
    for(let k=0;k<6;k++)feather(X(90),116,A(140+k*7),46+k*3,8,k%2?Wd:W);     // the lower pair, sweeping down
    for(let k=0;k<6;k++)feather(X(88),106,A(170+k*6),62+k*4,9,k%2?W:Wd);     // the middle pair, spread wide
    for(let k=0;k<7;k++)feather(X(90),98,A(200+k*8),70+k*5,9.5,k%2?Wd:W);    // the upper pair, raised high
    for(const[x,y]of[[42,58],[30,104]]){const ex=X(x);it.push({d:`M${ex-4} ${y}Q${ex} ${y-3} ${ex+4} ${y}Q${ex} ${y+3} ${ex-4} ${y}Z`,f:Wl},{d:`M${ex-1.4} ${y}a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z`,f:I},{d:`M${ex-4} ${y}Q${ex} ${y-3} ${ex+4} ${y}`,s:K,w:.7})}}  // watching eyes among the feathers
  it.push({d:'M68 44a32 32 0 1 0 64 0a32 32 0 1 0 -64 0Z',s:G,w:3.4},{d:'M68 44a32 32 0 1 0 64 0a32 32 0 1 0 -64 0Z',s:Gl,w:1.1});  // a halo ring behind his head
  for(let k=0;k<10;k++){const an=k/10*Math.PI*2-Math.PI/2,x=100+Math.cos(an)*32,y=44+Math.sin(an)*32;it.push({d:`M${x-3} ${y}Q${x} ${y-2.2} ${x+3} ${y}Q${x} ${y+2.2} ${x-3} ${y}Z`,f:Wl},{d:`M${x-1} ${y}a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z`,f:I})}  // eyes set in the ring
  return angelC=raster(it,true)}
// Dask: a clever, handsome warlord. Warm olive-brown skin (one step darker on the skin ramp), high cheekbones, an
// aquiline nose, kohl-lined dark eyes, a neat black boxed beard and moustache. fn: one brow raised, a knowing smile;
// ff: brows down, a sneer; fa: cold, eyes narrowed, mouth a thin line.
FACES.Dask={o:[74,29],wrap:()=>({y0:22,y1:30,y2:47,c:[C_('obsidian',0),C_('obsidian',1),C_('obsidian',2)]}),
  base(P,S){const k=i=>C_('skin',i),ob=i=>C_('obsidian',i);
    for(let x=6;x<=13;x++)P(x,18,k(2));for(let x=18;x<=25;x++)P(x,18,k(1));                      // deep-set eyes
    for(const[x,y]of[[4,22],[5,22],[5,23],[6,23],[5,24]])P(x,y,k(4));for(let y=24;y<=29;y++){P(25,y,k(1));P(26,y,k(1))}  // high cheekbones
    for(let y=20;y<=27;y++)P(15,y,k(4));P(14,23,k(4));P(14,24,k(4));for(let y=21;y<=28;y++)P(17,y,k(1));   // an aquiline nose
    for(let x=15;x<=17;x++)P(x,28,k(2));P(14,28,k(1));P(18,28,k(1));
    for(let y=30;y<=45;y++)for(let x=3;x<=28;x++){const jaw=x<8||x>23||y>37;if(!jaw)continue;if(y<33&&(x>5&&x<26))continue;  // a neat black boxed beard
      S(x,y,x>23?ob(0):(x*5+y*3)%9===0?ob(2):ob(1))}
    for(let x=11;x<=20;x++)S(x,32,ob(1));S(10,31,ob(1));S(21,31,ob(1));S(9,30,ob(1));S(22,30,ob(1));  // a thin moustache, ends turned up
    for(let y=37;y<=38;y++)for(let x=13;x<=18;x++)S(x,y,ob(1));for(let y=44;y<=47;y++)for(let x=12+(y-44);x<=19-(y-44);x++)S(x,y,ob(1));  // beard under the lip, a point at the chin
    for(let x=6;x<=25;x++){const y=5+((x*5)%2);for(let yy=3;yy<=y;yy++)P(x,yy,(x+yy)%4?ob(1):ob(2))}},  // black hair under the coif
  fn(P){const k=i=>C_('skin',i),ob=i=>C_('obsidian',i),ir=C_('leather',2);
    [[6,16],[7,15],[8,14],[9,14],[10,14],[11,15],[12,16]].forEach(([x,y])=>P(x,y,ob(1)));        // one brow raised: amused
    [[6,16],[7,15],[8,15],[9,15],[10,15],[11,16],[12,16]].forEach(([x,y])=>P(31-x,y,ob(1)));
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      for(let x=7;x<=12;x++)P(X(x),19,k(1));P(X(7),20,ob(0));P(X(8),20,C_('bone',1));P(X(9),20,ir);P(X(10),20,ob(0));P(X(11),20,C_('bone',1));P(X(12),20,ob(0));  // kohl-lined eyes
      for(let x=8;x<=11;x++)P(X(x),21,k(1))}
    for(let x=12;x<=18;x++)P(x,34,k(1));P(19,33,k(1));P(20,33,k(1));for(let x=13;x<=18;x++)P(x,35,k(3))},  // a knowing smile
  ff(P){const k=i=>C_('skin',i),ob=i=>C_('obsidian',i),ir=C_('leather',2);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,15],[7,15],[8,16],[9,16],[10,17],[11,17],[12,18]].forEach(([x,y])=>P(X(x),y,ob(1)));
      for(let x=7;x<=12;x++){P(X(x),19,k(1));P(X(x),21,k(1))}P(X(8),20,C_('bone',1));P(X(9),20,ir);P(X(10),20,ob(0));P(X(11),20,ob(0))}
    for(let x=12;x<=19;x++)P(x,33,k(1));for(let x=12;x<=19;x++)P(x,34,x%2?C_('bone',2):C_('bone',1));for(let x=13;x<=19;x++)P(x,35,k(1));P(20,33,k(1))},  // a sneer
  fa(P){const k=i=>C_('skin',i),ob=i=>C_('obsidian',i),ir=C_('leather',2);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,16],[7,16],[8,16],[9,16],[10,16],[11,17],[12,17]].forEach(([x,y])=>P(X(x),y,ob(1)));
      for(let x=7;x<=12;x++){P(X(x),19,k(1));P(X(x),21,k(2))}P(X(8),20,ir);P(X(9),20,ob(0));P(X(10),20,ir);P(X(11),20,k(2))}  // cold, narrowed
    for(let x=11;x<=20;x++)P(x,34,k(1))}};
// Jack Lorcan: Poor Jack's face without the act: no bruise, no hollows or grime, a straight nose, neat stubble, a level
// confident look and a faint smile. ff: brows down, teeth set; fa: eyes narrowed, mouth a hard line.
// Isolde: an occult enforcer, Jack's partner. Same soft-jawed head as Morwen's, warmer weathered skin, cool grey-green
// eyes with a short sharp lash, dark auburn hair swept back with loose strands, and a thin pale scar across the left
// cheek. fn: cool and level, lips pressed; ff: snarling, teeth bared; fa: eyes narrowed, a fierce half-smile.
{const k=i=>C_('skin',i),f=i=>C_('flush',i),g=i=>C_('verdigris',i),W=i=>C_('bone',i),K=C_('obsidian',0),hb=i=>[C_('obsidian',1),C_('oxblood',1),C_('oxblood',3)][i];
 const eye=(P,s,o)=>{o=o||{};const X=x=>s>0?x:31-x,L=o.lash??19,rows=o.rows??2;
   for(let x=7;x<=12;x++)P(X(x),L,K);P(X(6),L,K);                                                // a short, sharp lash line
   for(let j=1;j<=rows;j++){const y=L+j;P(X(8),y,W(2));P(X(12),y,W(2));P(X(9),y,g(2));P(X(10),y,j===1?K:g(1));P(X(11),y,g(3))}
   P(s>0?9:20,L+1,W(3));for(let x=8;x<=12;x++)P(X(x),L+rows+1,k(3))};
 const brow=(P,s,pts)=>{const X=x=>s>0?x:31-x;pts.forEach(([x,y])=>P(X(x),y,hb(0)))};
 FACES.Isolde={o:[74,29],
  base(P,S){const hw=y=>y<23?12.6:y<25.9?12.9-(y-23)*.41:y<32.4?11.7-(y-25.9)*.65:7.5*Math.sqrt(Math.max(0,1-((y-32.4)/3.6)**2));
    for(let y=4;y<=52;y++)for(let x=0;x<=31;x++){const dx=x+.5-16,h=hw(y)||.1,u=dx/h;
      if(Math.abs(dx)>h){if(y>=28)S(x,y,k(y<=44?1:2));continue}
      let t=4;if(u>.5)t=3;if(u>.82)t=2;if(y<=8)t=3;S(x,y,k(t))}
    for(let x=21;x<=25;x++)S(x,25,k(2));                                                         // a hard cheekbone shadow
    P(14,24,k(5));for(let y=21;y<=26;y++)P(17,y,k(3));P(14,27,k(3));P(15,27,k(4));P(16,27,k(4));P(14,28,k(2));P(17,28,k(2));P(15,29,k(5));  // a straight nose
    for(let i=0;i<6;i++)P(5+i,22+Math.round(i*.6),k(5));                                         // a thin pale scar across the left cheek
    for(let y=8;y<=30;y++){const e=Math.round(16+hw(y)-1.2-(y<14?(14-y)*.35:0));P(e,y,hb(0));P(e-1,y,hb(1));if(y>=14&&y<=28&&y%3===0)P(e-2,y,hb(2))}  // loose strands
    for(let y=8;y<=22;y++){const e=Math.round(16-hw(y)+.6+(y<14?(14-y)*.3:0));P(e,y,hb(0));P(e+1,y,y%4?hb(1):hb(2))}
    for(let x=3;x<=28;x++){const c=Math.abs(x+.5-16),e=Math.round(8+c*.16);for(let y=4;y<=e;y++)P(x,y,(x+y)%5===0?hb(2):y===e?hb(0):hb(1));S(x,e+1,k(2))}},  // hair swept back
  fn(P){for(const s of[1,-1]){brow(P,s,[[7,16],[8,16],[9,16],[10,16],[11,16],[12,17]]);eye(P,s)}
    for(let x=13;x<=18;x++)P(x,31,f(0));for(let x=13;x<=18;x++)P(x,32,f(2));P(14,32,f(3))},     // lips pressed
  ff(P){for(const s of[1,-1]){brow(P,s,[[7,15],[8,15],[9,16],[10,16],[11,17],[12,18]]);eye(P,s,{rows:1})}
    for(let x=12;x<=19;x++)P(x,30,f(0));for(let x=12;x<=19;x++)P(x,31,x%2?W(3):W(2));for(let x=12;x<=19;x++)P(x,32,f(0))},  // a snarl
  fa(P){for(const s of[1,-1]){brow(P,s,[[6,15],[7,15],[8,16],[9,16],[10,17],[11,17],[12,18]]);eye(P,s,{lash:20,rows:1})}
    for(let x=13;x<=18;x++)P(x,31,K);P(19,30,K);P(20,29,K);for(let x=13;x<=18;x++)P(x,32,f(1))}}}  // a fierce half-smile
// Aisling: a temptress of the occult in flowing white. Pale warm skin, heavy-lidded violet eyes with a long winged lash,
// dark red lips, honey-gold hair swept to one side, a long flat crimson ribbon trailing down the far side. fn: a knowing, inviting smile; ff: lips parted, eyes
// wide; fa: eyes narrowed, a slow red smile.
{const k=i=>C_('skin',i),L=i=>C_('oxblood',i),v=i=>C_('violet',i),W=i=>C_('bone',i),K=C_('obsidian',0),hb=i=>[C_('gold',2),C_('gold',3),C_('gold',5)][i];
 const eye=(P,s,o)=>{o=o||{};const X=x=>s>0?x:31-x,Y=o.lash??19,rows=o.rows??2;
   for(let x=7;x<=12;x++)P(X(x),Y,K);P(X(6),Y,K);P(X(5),Y-1,K);P(X(4),Y-2,K);P(X(6),Y-1,K);   // a long winged lash
   for(let x=8;x<=12;x++)P(X(x),Y-1,k(3));                                                      // a heavy lid
   for(let j=1;j<=rows;j++){const y=Y+j;P(X(8),y,W(2));P(X(12),y,W(2));P(X(9),y,v(3));P(X(10),y,j===1?K:v(2));P(X(11),y,v(4))}
   P(s>0?9:20,Y+1,W(3))};
 const brow=(P,s,pts)=>{const X=x=>s>0?x:31-x;pts.forEach(([x,y])=>P(X(x),y,hb(1)))};
 FACES.Aisling={o:[74,29],
  base(P,S){const hw=y=>y<23?12.6:y<25.9?12.9-(y-23)*.41:y<32.4?11.7-(y-25.9)*.65:7.5*Math.sqrt(Math.max(0,1-((y-32.4)/3.6)**2));
    for(let y=4;y<=52;y++)for(let x=0;x<=31;x++){const dx=x+.5-16,h=hw(y)||.1,u=dx/h;
      if(Math.abs(dx)>h){if(y>=28)S(x,y,k(y<=44?2:3));continue}
      let t=5;if(u>.5)t=4;if(u>.82)t=3;if(y<=8)t=4;S(x,y,k(t))}
    P(14,24,k(6));for(let y=22;y<=26;y++)P(17,y,k(4));P(15,27,k(4));P(16,27,k(4));P(14,28,k(3));P(17,28,k(3));  // a fine nose
    for(let y=6;y<=34;y++){const e=Math.round(16-hw(y)+.4+(y<14?(14-y)*.3:0));P(e,y,hb(0));P(e+1,y,y%3?hb(1):hb(2));if(y<30)P(e+2,y,hb(1))}  // hair falling over one side
    for(let y=8;y<=20;y++){const e=Math.round(16+hw(y)-1.2-(y<14?(14-y)*.35:0));P(e,y,hb(0))}
    for(let x=3;x<=28;x++){const e=Math.round(7+(x-3)*.18);for(let y=4;y<=e;y++)P(x,y,(x+y)%6===0?hb(2):y===e?hb(0):hb(1));S(x,e+1,k(3))}  // swept to one side
    const rb=i=>C_('oxblood',i);  // a long, flat crimson ribbon tied round her hair, trailing back down the far side of her head
    for(let x=19;x<=29;x++){const y=Math.round(5+(x-19)*.25);P(x,y,rb(x<23?5:4));P(x,y+1,rb(3))}             // tied back, high on the far side
    for(let y=8;y<=42;y++){const x=Math.min(31,Math.round(29.6+(y-8)*.03+Math.sin(y*.35)*.5));P(x,y,rb(y%7<2?5:4));if(x<31)P(x+1,y,rb(2))}},  // the tail, flat, falling behind her hair  // the tail, flat and falling
  fn(P){for(const s of[1,-1]){brow(P,s,[[7,16],[8,15],[9,15],[10,15],[11,15],[12,16]]);eye(P,s)}
    for(let x=13;x<=18;x++)P(x,30,L(4));for(let x=12;x<=19;x++)P(x,31,L(2));for(let x=13;x<=18;x++)P(x,32,L(5));P(14,32,L(6))},  // an inviting smile (no stray corner pixel: it read as a beauty mark)
  ff(P){for(const s of[1,-1]){brow(P,s,[[7,15],[8,14],[9,14],[10,14],[11,14],[12,15]]);eye(P,s,{lash:18,rows:3})}
    for(let x=13;x<=18;x++)P(x,30,L(4));for(let x=13;x<=18;x++)P(x,31,K);for(let x=13;x<=18;x++)P(x,32,L(5))},
  fa(P){for(const s of[1,-1]){brow(P,s,[[6,15],[7,15],[8,16],[9,16],[10,17],[11,17],[12,18]]);eye(P,s,{lash:20,rows:1})}
    for(let x=13;x<=18;x++)P(x,30,L(3));P(19,29,L(3));P(20,28,L(3));for(let x=12;x<=19;x++)P(x,31,L(1));for(let x=13;x<=18;x++)P(x,32,L(4))}}}
// Smilin' Harrow: Hastinges' street boss. Bald, a heavy brow, small hard eyes, a flattened nose, coarse dark stubble, and
// a pale scar from the corner of his mouth to his ear (a knife from behind, another gang). fn: a contemptuous sneer;
// ff: a snarl, teeth bared; fa: a wide nasty grin.
FACES.Harrow={o:[74,29],wrap:()=>({y0:26,y1:60,y2:46,wd:9,c:[C_('skin',1),C_('skin',2),C_('skin',1)]}),
  base(P,S){const k=i=>C_('skin',i),st=i=>C_('obsidian',i);
    for(let x=5;x<=26;x++)P(x,17,k(2));for(let x=6;x<=13;x++)P(x,18,k(3));for(let x=18;x<=25;x++)P(x,18,k(2));   // a heavy brow
    for(let y=21;y<=27;y++){P(15,y,k(4));P(16,y,k(4))}P(14,26,k(3));P(17,26,k(2));for(let x=13;x<=18;x++)P(x,28,k(2));P(12,27,k(1));P(19,27,k(1));  // a broad, flattened nose
    for(let y=24;y<=31;y++){P(5,y,k(3));P(26,y,k(2))}
    for(let y=29;y<=46;y++)for(let x=3;x<=28;x++){if(y<33&&x>9&&x<22)continue;if(y>=33&&y<=36&&x>=11&&x<=20)continue;  // stubble: a solid blue-grey shadow over the jaw,
      S(x,y,(x*7+y*3)%13===0?k(1):x>23||y>41?k(1):k(2))}                                                          // flecked darker here and there (not a checkerboard)
    for(let x=11;x<=20;x++)S(x,32,k(2));
    for(let i=0;i<=9;i++){const x=21+i,y=Math.round(35-i*1.2);P(x,y,k(6));P(x,y-1,k(5))}},  // the scar: a clean pale seam from the corner of his mouth up to his ear
  fn(P){const k=i=>C_('skin',i),h=C_('obsidian',1),e=C_('oxblood',1);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;[[6,17],[7,17],[8,18],[9,18],[10,18],[11,19],[12,19]].forEach(([x,y])=>P(X(x),y,h));  // brows driven down
      for(let x=7;x<=12;x++)P(X(x),19,k(1));P(X(8),20,C_('bone',1));P(X(9),20,e);P(X(10),20,C_('obsidian',0));P(X(11),20,k(2))}
    for(let x=12;x<=19;x++)P(x,34,k(1));P(20,33,k(1));P(21,32,k(1));for(let x=13;x<=17;x++)P(x,35,k(3))},  // a one-sided sneer
  ff(P){const k=i=>C_('skin',i),h=C_('obsidian',1);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;[[6,16],[7,16],[8,17],[9,17],[10,18],[11,18],[12,19]].forEach(([x,y])=>P(X(x),y,h));for(let x=7;x<=12;x++)P(X(x),20,k(1))}
    for(let x=11;x<=20;x++){P(x,33,k(1));P(x,35,k(1))}for(let x=11;x<=20;x++)P(x,34,x%2?C_('bone',2):C_('bone',0))},  // teeth bared, a few missing
  fa(P){const k=i=>C_('skin',i),h=C_('obsidian',1),e=C_('oxblood',2);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;[[6,17],[7,17],[8,18],[9,18],[10,18],[11,19],[12,19]].forEach(([x,y])=>P(X(x),y,h));for(let x=7;x<=12;x++)P(X(x),19,k(1));P(X(9),20,e);P(X(10),20,C_('obsidian',0))}
    for(let x=10;x<=21;x++)P(x,33,k(1));for(let x=11;x<=20;x++)P(x,34,x%3?C_('bone',2):C_('bone',1));for(let x=12;x<=19;x++)P(x,35,k(1))}};  // a wide, nasty grin
FACES.Lorcan={o:[74,29],
  base(P,S){const k=i=>C_('skin',i),br=i=>C_('leather',i);
    for(let x=6;x<=13;x++)P(x,18,k(2));for(let x=18;x<=25;x++)P(x,18,k(1));                      // eye sockets
    for(let y=24;y<=28;y++){P(6,y,k(2));P(25,y,k(1))}                                              // cheekbones
    for(let y=20;y<=27;y++)P(15,y,k(5));for(let y=21;y<=28;y++)P(17,y,k(2));P(14,28,k(1));P(18,28,k(1));for(let x=15;x<=17;x++)P(x,28,k(3));  // a straight nose
    for(let y=36;y<=46;y++)for(let x=4;x<=27;x++)if((x*3+y*2)%7===0&&!(y<=38&&x>=11&&x<=20))S(x,y,br(2))},  // neat stubble along the jaw
  fn(P){const k=i=>C_('skin',i),h=i=>C_('leather',i),g=C_('verdigris',2);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,16],[7,16],[8,16],[9,16],[10,16],[11,17],[12,17]].forEach(([x,y])=>P(X(x),y,h(1)));      // level brows
      for(let x=7;x<=12;x++)P(X(x),19,k(1));
      P(X(7),20,k(3));P(X(8),20,C_('bone',1));P(X(9),20,g);P(X(10),20,C_('obsidian',0));P(X(11),20,C_('bone',1));P(X(12),20,k(3))}
    for(let x=12;x<=19;x++)P(x,34,k(1));P(20,33,k(1));P(21,33,k(1))},                              // a faint, one-sided smile
  ff(P){const k=i=>C_('skin',i),h=i=>C_('leather',i);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,15],[7,15],[8,16],[9,16],[10,17],[11,17],[12,18]].forEach(([x,y])=>P(X(x),y,h(1)));
      for(let x=7;x<=12;x++)P(X(x),20,k(1));P(X(8),19,k(1));P(X(11),21,k(2))}
    for(let x=12;x<=19;x++){P(x,33,k(1));P(x,35,k(1))}for(let x=12;x<=19;x++)P(x,34,x%2?C_('bone',2):C_('bone',1))},
  fa(P){const k=i=>C_('skin',i),h=i=>C_('leather',i),g=C_('verdigris',2);
    for(const s of[1,-1]){const X=x=>s>0?x:31-x;
      [[6,15],[7,15],[8,16],[9,16],[10,17],[11,17],[12,18]].forEach(([x,y])=>P(X(x),y,h(1)));
      for(let x=7;x<=12;x++){P(X(x),19,k(1));P(X(x),21,k(1))}P(X(8),20,C_('bone',1));P(X(9),20,g);P(X(10),20,C_('obsidian',0));P(X(11),20,C_('bone',1))}
    for(let x=11;x<=20;x++)P(x,34,k(1))}};
// P(x,y,col) paints a pixel; S(x,y,col) paints only over skin already there (for stubble, freckles, scars on the face)
const SKIN=new Set([...RAMPS.skin,...RAMPS.pale].map(h=>parseInt(h.slice(1),16)));
function paintFace(c,fn,o){const x=c.getContext('2d'),id=x.getImageData(0,0,c.width,c.height),d=id.data;
  const at=(px,py)=>{const X=o[0]+px,Y=o[1]+py;return X<0||Y<0||X>=c.width||Y>=c.height?-1:(Y*c.width+X)*4};
  const put=(i,h)=>{const v=parseInt(h.slice(1),16);d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255;d[i+3]=255};
  fn((px,py,h)=>{const i=at(px,py);if(i>=0)put(i,h)},(px,py,h)=>{const i=at(px,py);if(i>=0&&d[i+3]&&SKIN.has((d[i]<<16)|(d[i+1]<<8)|d[i+2]))put(i,h)});
  x.putImageData(id,0,0)}
// beards wrap round the jaw (Jamil): on each row from y0 (sideburn) down, paint the face's own skin from both edges inward,
// tapering from 2 px at y0 to the full width at y1, stopping at the first non-skin pixel (the beard already painted)
function wrapBeard(c,o,w){const x=c.getContext('2d'),id=x.getImageData(0,0,c.width,c.height),d=id.data;
  const sk=(X,Y)=>{const i=(Y*c.width+X)*4;return d[i+3]&&SKIN.has((d[i]<<16)|(d[i+1]<<8)|d[i+2])};
  const put=(X,Y,h)=>{const i=(Y*c.width+X)*4,v=parseInt(h.slice(1),16);d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255};
  for(let y=w.y0;y<=w.y2;y++){const Y=o[1]+y,lim=y>=w.y1?99:Math.round(2+(y-w.y0)/(w.y1-w.y0)*(w.wd||5));
    for(const s of[1,-1]){let X=s>0?o[0]-8:o[0]+40,n=0;while(X>=0&&X<c.width&&!sk(X,Y)&&n<12){X+=s;n++}
      for(let k=0;k<lim&&X>=0&&X<c.width&&sk(X,Y);k++,X+=s){if(w.dot&&(X*3+Y*2)%w.dot&&k>0)continue;put(X,Y,k===0?w.c[0]:(s>0&&(X+Y)%3===0?w.c[2]||w.c[1]:w.c[1]))}}}
  x.putImageData(id,0,0)}
const ART_ON=!/[?&]classic/.test(location.search);  // the imported (Gemini) art is the default; ?classic shows the code-drawn look
const artOf=k=>ART_ON&&typeof ART_IMPORTED!=='undefined'&&ART_IMPORTED[(typeof ART_ALIAS!=='undefined'&&ART_ALIAS[k])||k];
const artKey=k=>(typeof ART_ALIAS!=='undefined'&&ART_ALIAS[k])||k;
{const at=Comp.attach;Comp.attach=function(b,a,rig){const F=typeof foe!=='undefined'&&foe&&foe.pxFace&&FACES[foe.face||foe.key];
  if(F){const fig=b.parentNode,o=[F.o[0],F.o[1]+Math.round((foe.headDy||0)*PS)];paintFace(b,F.base,o);if(F.wrap)wrapBeard(b,o,F.wrap());for(const k of['fn','ff','fa']){const c=fig.querySelector('.'+k);if(c)paintFace(c,F[k],o)}}
  // imported faces (Jamil's Gemini test, ?faces=img): img/faces/<key>.png, three 48x56 panels (calm, hurt, threat) painted over
  // the head at base-canvas (66,14) on the fn/ff/fa canvases (tools/art/import_face.py); hair, helm and collar stay the game's
  const AM=foe&&artOf(foe.key);
  // every imported sheet loads first, then all are painted in the same frame; the figure stays hidden till then (Jamil: Oren
  // popped in section by section over the code-drawn look). A slow or missing sheet stops holding it back after 2.5 s.
  const fig=b.parentNode,key=foe&&foe.key,ok=()=>fig.isConnected&&foe.key===key;let wait=0,shown=false;const ready=[];  // painted in call order, so the face can be clipped to the body
  const show=()=>{if(shown)return;shown=true;if(!ok())return;ready.forEach(f=>f&&f());ready.length=0;fig.style.visibility=''};
  const load=(src,fn)=>{const slot=wait++;const im=new Image();im.onload=()=>{if(shown){if(ok())fn(im)}else{ready[slot]=()=>fn(im);if(!--wait)show()}};im.onerror=()=>{if(!shown&&!--wait)show()};im.src=src};
  if(AM&&AM.body){const ak=artKey(key);
    load('img/bodies/'+ak+'.png?v=dev',img=>{for(const q of[0,1,2,3]){const c=fig.querySelector('.arm[data-p="'+q+'"]');if(!c)continue;
      const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.drawImage(img,q*180,0,180,153,0,0,180,153)}Comp.sig='';Comp.outl={}});
    load('img/bodies/'+ak+'_base.png?v=dev',bi=>{const x=b.getContext('2d');x.clearRect(0,0,b.width,b.height);x.drawImage(bi,0,0);Comp.sig='';Comp.outl={};
      if(!AM.face)for(const k of['fn','ff','fa']){const c=fig.querySelector('.'+k);if(c)c.getContext('2d').clearRect(0,0,c.width,c.height)}});  // the body under the armour; with no imported face its own face shows (August3: the old code-drawn face sat on it in blocks)
    if(AM.whole)load('img/bodies/'+ak+'_frames.png?v=dev',pi=>{Comp.whole=[...Array(Math.round(pi.height/159)).keys()].map(r=>[0,1,2,3,4].map(i=>{const c=document.createElement('canvas');c.width=180;c.height=159;  // whole frames: rows = poses, columns = pieces broken (tools/art/import_frames.py)
        c.getContext('2d').drawImage(pi,i*180,r*159,180,159,0,0,180,159);return c}));Pose.useWhole();Comp.sig=''});
    if(AM.poses)load('img/bodies/'+ak+'_poses.png?v=dev',pi=>{const F=[0,1].map(r=>[...Array(Math.round(pi.width/180)).keys()].map(i=>{const c=document.createElement('canvas');c.width=180;c.height=159;  // pose frames (Jamil 2 Dec): row 0 with pauldrons, row 1 without
        c.getContext('2d').drawImage(pi,i*180,r*159,180,159,0,0,180,159);return c}));Comp.frames=F;Pose.useFrames(true,F[0].length);Comp.sig=''});
    if(AM.cloak)load('img/bodies/'+ak+'_cloak.png?v=dev',ci=>{Comp.cloak=ci;Comp.sig=''});
    if(AM.bare)load('img/bodies/'+ak+'_bare.png?v=dev',bi=>{Comp.bare=bi;Comp.sig=''});  // tools/art/strip_cloak.py
    if(AM.arms)load('img/bodies/'+ak+'_arms.png?v=dev',ai=>{  // the arms: lU, lF, rU, rF rig canvases (same sizes)
      [rig.lU.querySelector(':scope>canvas'),rig.lU.querySelector('.lF>canvas'),rig.rU.querySelector(':scope>canvas'),rig.rU.querySelector('.rF>canvas')].forEach((c,i)=>{
        if(!c)return;const x=c.getContext('2d'),k=(foe.armS||ARM_S)/(foe.armsBaked||ARM_S),[sx,sy]=rp(i<2?Comp.J.lS:Comp.J.rS);x.clearRect(0,0,c.width,c.height);  // sheets are baked at ARM_S (Oren at his own armS); any other size is grown about the shoulder
        x.save();x.imageSmoothingEnabled=false;x.translate(sx,sy);x.scale(k,k);x.translate(-sx,-sy);x.drawImage(ai,i*c.width,0,c.width,c.height,0,0,c.width,c.height);x.restore();c._rot={};c._up=null;c._bb=null});
      if(foe.eblade2)eldritchBlade(rig.lU.querySelector('.lF>canvas'));
      if(AM.pads)load('img/bodies/'+ak+'_pads.png?v=dev',pi=>{const u=[rig.lU.querySelector(':scope>canvas'),rig.rU.querySelector(':scope>canvas')];  // shoulder guards on the upper arms, same layout as _arms.png (panels 0 and 2)
        Comp.pads=u.map((c,j)=>{if(!c)return null;const p=document.createElement('canvas');p.width=c.width;p.height=c.height;const x=p.getContext('2d'),k=(foe.armS||ARM_S)/(foe.armsBaked||ARM_S)*(foe.padS||1),[sx,sy]=rp(j?Comp.J.rS:Comp.J.lS);  /* padS: bigger pauldrons, grown about the shoulder on the same pixel grid (Harrow, Jamil 2 Dec) */
          x.imageSmoothingEnabled=false;x.translate(sx,sy);x.scale(k,k);x.translate(-sx,-sy);x.drawImage(pi,j*2*c.width,0,c.width,c.height,0,0,c.width,c.height);p._rot={};return p});Comp.sig=''});
      scarVer++;Comp.sig=''})}
  Comp.faceX=null;const FO=!/[?&]bust=0/.test(location.search)&&FACE_OPS[artKey(key)];
  if(AM&&AM.face)load('img/faces/'+artKey(key)+'.png?v=dev',img=>{const[X,Y,W,H]=AM.face;const fb=fig.querySelector('.fn'),mk=()=>{const c=document.createElement('canvas');c.width=fb.width;c.height=fb.height;return c};
    if(FO&&fb)Comp.faceX={blink:mk(),t1:mk(),t2:mk()};
    [['fn',0],['ff',1,'hurt'],['fa',2,'angry'],...(FO&&fb?[['blink'],['t1'],['t2']]:[])].forEach(([k,i,o])=>{const c=Comp.faceX&&Comp.faceX[k]||fig.querySelector('.'+k);if(c){const x=c.getContext('2d');if(AM.body)x.clearRect(0,0,c.width,c.height);
    const ops=FO&&FO[o||k];if(ops){const t=document.createElement('canvas');t.width=W;t.height=H;const g=t.getContext('2d');g.drawImage(img,0,0,W,H,0,0,W,H);  // code-built expressions: the calm face with a few pixels changed (Jamil: GPT's read as a mask)
      for(const[y,a,b2,col]of ops){g.fillStyle=col;g.fillRect(a,y,b2-a+1,1)}x.drawImage(t,X,Y)}else x.drawImage(img,i*W,0,W,H,X,Y,W,H);if(AM.strip!==0)stripBrow(x,X,Y,W,H);  // whole-head panels (August3) keep their brows
    if(AM.body){x.globalCompositeOperation='destination-in';x.drawImage(b,0,0);x.globalCompositeOperation='source-over'}}});Comp.sig=''});  // imported body: the face is clipped to its outline (Oren's stray collar bits)
  if(wait){fig.style.visibility='hidden';setTimeout(show,2500)}
  at.call(this,b,a,rig)}}
// hooks: capture the enemy's joints, attach the compositor after the enemy is built, redraw after every pose tick
// per-figure weapon-shoulder nudge (rig units): a painted body narrower than the rig left a gap at the shoulder (Jamil 1 Dec: Dask)
const SHOULDER={Dask:[-7,0]};
{const pb=Pose.build;Pose.build=(fig,L)=>{const J=L.rig.J||J0,o=typeof foe!=='undefined'&&foe&&SHOULDER[foe.key];
  Comp.J=o?{...J,rS:[J.rS[0]+o[0],J.rS[1]+o[1]],rE:[J.rE[0]+o[0],J.rE[1]+o[1]]}:J;return pb(fig,L)};
 const pt=Pose.tick;Pose.tick=(dt,th)=>{pt(dt,th);Comp.tick(dt)};
 const sa=Scars.attach;Scars.attach=(b,a,rig)=>{sa(b,a,rig);Comp.attach(b,a,rig)};
 const sk=Scars.skin,sr=Scars.armour;Scars.skin=n=>{sk(n);scarVer++;Comp.sig=''};Scars.armour=(p,h)=>{sr(p,h);Comp.sig='';Comp.outl={}}}  // armour dents never touch the arms: keep their rotation cache
// August2 (Jamil): a second sword in his off hand, tellingly eldritch: a violet blade with green-lit runes and a black guard.
// Held across the palm like every weapon (Jamil: never along the forearm): the grip lies behind the curled fingers, the
// blade leaves past the thumb at a cocked-wrist 2:1 angle, painted BEHIND the fist (destination-over) with an ink outline.
function eldritchBlade(c){if(!c)return;const x=c.getContext('2d'),W=c.width,H=c.height,d=x.getImageData(0,0,W,H).data;let y1=-1,xs=0,n=0;
  for(let y=H-1;y>=0&&y1<0;y--)for(let X=0;X<W;X++)if(d[(y*W+X)*4+3]){y1=y;break}if(y1<0)return;
  for(let y=y1-6;y<=y1;y++)for(let X=0;X<W;X++)if(d[(y*W+X)*4+3]){xs+=X;n++}
  const V=RAMPS.violet,G=RAMPS.verdigris,O=RAMPS.obsidian,cx=xs/n,cy=y1-8,dx=2/Math.sqrt(5),dy=1/Math.sqrt(5),L=44,col={};
  const shape=(u,v)=>{if(u>=-12&&u<-9&&Math.abs(v)<=2.6)return G[3];                                   // pommel
    if(u>=-9&&u<5&&Math.abs(v)<=1.8)return v>.6?O[4]:O[2];                                                  // black grip, in the fist
    if(u>=5&&u<=7.5&&Math.abs(v)<=5)return Math.abs(v)>4?G[3]:v>1?O[4]:O[2];                                // black guard, green-lit tips
    if(u>7.5&&u<=7.5+L){const k=(u-7.5)/L,h=2.6*(k<.75?1:Math.max(.15,(1-k)/.25));if(Math.abs(v)>h)return null;
      if(Math.abs(v)<.7&&Math.round(u)%7===3&&k<.75)return G[4];                                           // runes down the fuller
      return v>h-1.1?V[5]:v<-h+1.1?V[2]:v>0?V[4]:V[3]}return null};
  for(let y=Math.max(0,Math.floor(cy-30));y<Math.min(H,cy+40);y++)for(let X=Math.max(0,Math.floor(cx-30));X<Math.min(W,cx+50);X++){
    const ux=X+.5-cx,uy=y+.5-cy,u=ux*dx+uy*dy,v=ux*dy-uy*dx,k=shape(u,v);if(k)col[y*W+X]=k}
  const ink={};for(const key in col){const X=key%W,y=(key-X)/W;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=(y+b)*W+X+a;if(!col[q])ink[q]=O[0]}}
  x.globalCompositeOperation='destination-over';
  for(const key in col){const X=key%W;x.fillStyle=col[key];x.fillRect(X,(key-X)/W,1,1)}
  for(const key in ink){const X=key%W;x.fillStyle=ink[key];x.fillRect(X,(key-X)/W,1,1)}
  x.globalCompositeOperation='source-over'}
/* ---------- chapel backdrop ---------- */
const CATH_BG=new Image();CATH_BG.onload=()=>{if(typeof foe!=='undefined'&&foe&&foe.key==='Zabulon'){bgStatic=backdrop(foe);drawBackdrop(1)}};CATH_BG.src='img/bg/cathedral.png?v=dev';  // GPT's cathedral nave (Zabulon, tools/art/import_cathedral.py)
const BG_ART={Jack:'jack_alley',Kell:'kell_ropewalk',Harrow:'harrow_pub',Varro:'varro_road',August:'august_cliff',Morwen:'morwen_chapel',Oren:'oren_cove',Dask:'dask_hall',August2:'august2_bay',Lorcan:'lorcan_town',Isolde:'isolde_cave',Aisling:'aisling_chapel',August3:'august3_altar',Gang:'gang_fog',Miguel:'miguel_fort'},BG_IMG={},BG_FOCUS={August:0,Lorcan:0};  // BG_FOCUS: where a short stage crops (0 = keep the top, .5 = even); August's moon sits high  // GPT backdrops in the alley style (tools/art/import_bg.py)
for(const k in BG_ART){const im=new Image();im.onload=()=>{if(typeof foe!=='undefined'&&foe&&foe.key===k){bgStatic=backdrop(foe);drawBackdrop(1)}};im.src='img/bg/'+BG_ART[k]+'.png?v=dev';BG_IMG[k]=im}
const VANE_BG=new Image();VANE_BG.onload=()=>{if(typeof foe!=='undefined'&&foe&&foe.key==='Vane'){bgStatic=backdrop(foe);drawBackdrop(1)}};VANE_BG.src='img/bg/vane.png?v=dev';  // the opening scene's room
const BGW=256;
// Tilt-shift (Octopath-style depth of field, test: ?dof): the backdrop's top and bottom bands blur, baked ONCE per backdrop at
// the art's own pixel size (no live filter, one pixel size kept), strongest at the edges, sharp through the middle where the foe stands
const DOF=/[?&]dof/.test(location.search),DOF_TOP=.52,DOF_BOT=.26,DOF_R=8;  // Jamil 3 Dec: "much stronger" (was .4/.18/4)
function tiltShift(c){const W=c.width,H=c.height,x=c.getContext('2d');let im;try{im=x.getImageData(0,0,W,H)}catch(e){return}const d=im.data,b=new Float32Array(d.length);
  for(let i=0;i<d.length;i++)b[i]=d[i];const t=new Float32Array(d.length),R=DOF_R;
  for(let pass=0;pass<2;pass++){  // two separable box passes ~ a soft gaussian
    for(let y=0;y<H;y++)for(let X=0;X<W;X++)for(let ch=0;ch<3;ch++){let s=0,n=0;for(let k=-R;k<=R;k++){const xx=X+k;if(xx<0||xx>=W)continue;s+=b[(y*W+xx)*4+ch];n++}t[(y*W+X)*4+ch]=s/n}
    for(let y=0;y<H;y++)for(let X=0;X<W;X++)for(let ch=0;ch<3;ch++){let s=0,n=0;for(let k=-R;k<=R;k++){const yy=y+k;if(yy<0||yy>=H)continue;s+=t[(yy*W+X)*4+ch];n++}b[(y*W+X)*4+ch]=s/n}}
  const T=H*DOF_TOP,B=H*DOF_BOT;
  for(let y=0;y<H;y++){const k=y<T?Math.min(1,1.25*Math.pow(1-y/T,.6)):y>H-B?Math.min(1,1.1*(y-(H-B))/B):0;if(!k)continue;
    for(let X=0;X<W;X++){const i=(y*W+X)*4;for(let ch=0;ch<3;ch++)d[i+ch]=Math.round(d[i+ch]*(1-k)+b[i+ch]*k)}}
  x.putImageData(im,0,0)}
function hex(h){const v=parseInt(h.slice(1),16);return[v>>16,(v>>8)&255,v&255]}
function backdropV2(e){const st=$('stage').getBoundingClientRect(),H=Math.max(150,Math.min(300,Math.round(BGW*(st.height||323)/(st.width||385))));
  if(e.key==='Zabulon'&&CATH_BG.naturalWidth&&!/[?&]classic/.test(location.search)){const c=document.createElement('canvas');c.width=BGW;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(CATH_BG,0,0);c.noFlame=1;return c}
  if(BG_IMG[e.key]&&!BG_IMG[e.key].naturalWidth&&!/[?&]classic/.test(location.search)){const c=document.createElement('canvas');c.width=BGW;c.height=H;const x=c.getContext('2d');x.fillStyle=RAMPS.obsidian[0];x.fillRect(0,0,BGW,H);c.noFlame=1;return c}  // dark until the painting loads (no flash of the old code scene)
  if(BG_IMG[e.key]&&BG_IMG[e.key].naturalWidth&&!/[?&]classic/.test(location.search)){const c=document.createElement('canvas');c.width=BGW;c.height=H;const x=c.getContext('2d');x.imageSmoothingEnabled=false;c.sy=Math.max(0,Math.round((BG_IMG[e.key].naturalHeight-H)*(BG_FOCUS[e.key]??.5)));x.drawImage(BG_IMG[e.key],0,-c.sy);c.noFlame=1;if(DOF)tiltShift(c);return c}  // short stages (Jamil's phone shows ~210 of 300 rows): crop top and bottom evenly, not just the bottom; hd2d shifts its lights by sy
  if(e.key==='Vane'&&VANE_BG.naturalWidth&&!/[?&]classic/.test(location.search)){const c=document.createElement('canvas');c.width=BGW;c.height=H;  // GPT's counting room (tools/art/import_vane.py)
    const x=c.getContext('2d');x.imageSmoothingEnabled=false;const D=40;x.drawImage(VANE_BG,0,0,BGW-D,H,D,0,BGW-D,H);x.save();x.scale(-1,1);x.drawImage(VANE_BG,0,0,D,H,-D,0,D,H);x.restore();c.noFlame=1;return c}  // shifted right D px (Jamil: more sphere, less window); the gap mirrors the shelves
  if(e.scene.outdoor)return outdoorV2(e,H);
  if(e.scene.alley)return alleyV2(e,H);
  if(e.scene.pub)return pubV2(e,H);if(e.scene.cliff)return cliffV2(e,H);if(e.scene.cove)return coveV2(e,H);if(e.scene.hall)return hallV2(e,H);if(e.scene.bay)return bayV2(e,H);if(e.scene.steps)return stepsV2(e,H);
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
  // the window behind the enemy: a round stained-glass rose window (scene.rose, Morwen's chapel) or a tall lancet
  let ww=56,wx=cx-ww/2,wy=10,wh=floorY-52;const win=e.scene.win.map(hex);
  let rose=null;if(e.scene.rose){rose=roseWindow(x,R,O,G,cx,H,floorY,win,rnd);({ww,wx,wy,wh}=rose)}else{
  const ap=Math.round(ww*.55);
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
  }
  // light falling from the window across the floor (dithered, no alpha blending)
  const glow=PAL[nearest(...win[2])];
  if(!rose)for(let Y=wy+wh+5;Y<H;Y++){const t=(Y-wy-wh)/(H-wy-wh),hw=ww/2+t*40;for(let X=Math.round(cx-hw);X<cx+hw;X++){if(((X+Y)&1)||(Y&1)&&t>.5)continue;if(X<0||X>=BGW)continue;
    x.fillStyle=`rgba(${glow.r},${glow.g},${glow.b},.10)`;x.fillRect(X,Y,1,1)}}
  // pillars framing the hall
  const pillar=(px,w)=>{for(let X=0;X<w;X++){const k=X<2?1:X<w*.4?4:X<w*.75?3:2;R(O[k],px+X,0,1,floorY)}R(O[1],px-1,0,1,floorY);R(O[1],px+w,0,1,floorY);
    for(let Y=8;Y<floorY;Y+=22)R(O[1],px,Y,w,1);R(O[4],px-3,floorY-8,w+6,3);R(O[2],px-3,floorY-5,w+6,5)};
  pillar(6,16);if(!rose)pillar(BGW-22,16);  // the rose window takes the right-hand wall
  // floor: worn flagstones receding
  for(let y=floorY;y<H;y++){const t=(y-floorY)/(H-floorY);R(O[t<.3?3:2],0,y,BGW,1)}
  R(O[4],0,floorY,BGW,1);for(let y=floorY+4,s=26;y<H;y+=5,s+=6)for(let X=(y*3)%s;X<BGW;X+=s)R(O[1],X,y,1,5);
  for(let y=floorY+4;y<H;y+=5)R(O[1],0,y,BGW,1);
  if(rose)roseBeam(x,rose,H,floorY,c);
  // candle sconce on the left wall (flames animate in drawBackdrop)
  const sx=42,sy=Math.round(H*.42);R(O[1],sx-1,sy,3,14);R(G[1],sx-7,sy+12,15,2);R(G[3],sx-7,sy+12,15,1);R(G[2],sx-6,sy-1,13,2);R(G[4],sx-6,sy-1,13,1);
  for(const dx of[-5,0,5]){const ch=dx?6:9;R(RAMPS.bone[2],sx+dx-1,sy-1-ch,3,ch);R(RAMPS.bone[3],sx+dx-1,sy-1-ch,1,ch);R(RAMPS.bone[1],sx+dx+1,sy-1-ch,1,ch)}
  c.scx=sx;c.scy=sy;
  // vignette by ordered dither into black (keeps edges dark without blur)
  return c}
// A rose window: a stone ring, an outer crown of twelve round lobes, twelve petal panes between radial mullions, an inner
// ring and a gold-and-crimson centre with a quatrefoil, all glass snapped to the palette in violet, blue and crimson,
// brighter toward the centre (lit from behind), with leading. It sits high, ringing the enemy's head like a halo.
function roseWindow(x,R,O,G,cx,H,floorY,win,rnd){
  const Rr=Math.max(40,Math.min(64,Math.round(H*.32))),cy=Math.round(H*.33),N=12,TAU=Math.PI*2;cx=Math.round(BGW*.8);  // big, off to the right (not a halo)
  const glass=[[RAMPS.violet,3],[RAMPS.midnight,2],[RAMPS.oxblood,4],[RAMPS.violet,4],[RAMPS.midnight,3],[RAMPS.oxblood,3]];
  const snap=(rgb)=>{const p=PAL[nearest(...rgb.map(Math.round))];return`rgb(${p.r},${p.g},${p.b})`};
  const BAY=[0,.5,.75,.25];
  for(let Y=cy-Rr-6;Y<=cy+Rr+6;Y++)for(let X=cx-Rr-6;X<=cx+Rr+6;X++){const dx=X+.5-cx,dy=Y+.5-cy,r=Math.hypot(dx,dy);if(r>Rr+5)continue;
    if(r>Rr+2){R(O[1],X,Y,1,1);continue}                                                   // deep reveal
    if(r>Rr-1){R(((X+Y)&3)===0?O[4]:O[3],X,Y,1,1);continue}                               // moulded stone ring
    let th=Math.atan2(dy,dx)+Math.PI/2;th=((th%TAU)+TAU)%TAU;const sec=Math.floor(th/TAU*N),mid=(sec+.5)*TAU/N,off=Math.abs(th-mid)*r;
    const u=r/Rr,lit=1-u*.55+(BAY[(X&1)+((Y&1)<<1)]-.375)*.25;
    let col=null;
    if(u>.66){  // outer crown: a round lobe of glass in each sector, stone between
      const lx=Math.sin(mid)*Rr*.82,ly=-Math.cos(mid)*Rr*.82,lr=Math.hypot(dx-lx,dy-ly);
      if(lr<Rr*.15){const g=glass[(sec+3)%glass.length],ll=lit+.35*(1-lr/(Rr*.15))-.15*((dx-lx)+(dy-ly))/(Rr*.15);col=g[0][Math.max(0,Math.min(g[0].length-1,Math.round(g[1]-1+ll*2)))];
        if(lr>Rr*.13||Math.abs((dx-lx)*Math.cos(mid)+(dy-ly)*Math.sin(mid))<.6)col=O[0]}  // each lobe lit from its centre, with a lead bar
      else col=lr<Rr*.19?O[1]:O[2]}
    else if(u>.61)col=O[1];                                                                  // inner stone ring
    else if(u>.24){col=off<1.1?O[1]:null;                                                    // petals between radial mullions
      if(!col){const g=glass[sec%glass.length],k=Math.max(0,Math.min(g[0].length-1,Math.round(g[1]-1+lit*2.4)));col=g[0][k];
        if(Math.abs(u-.43)<.025)col=O[0]}}                                                     // a lead line across each petal
    else if(u>.2)col=G[2];                                                                   // gilded rim of the centre
    else{const q=Math.min(...[0,1,2,3].map(a=>Math.hypot(dx-Math.cos(a*Math.PI/2)*Rr*.08,dy-Math.sin(a*Math.PI/2)*Rr*.08)));
      col=q<Rr*.075?(lit>.9?G[5]:G[4]):RAMPS.oxblood[lit>.95?5:4]}                           // a gold quatrefoil on crimson
    R(col,X,Y,1,1)}
  for(let i=0;i<40;i++){const a=rnd()*TAU,rr=Rr*(.27+rnd()*.32);R(O[0],Math.round(cx+Math.sin(a)*rr),Math.round(cy-Math.cos(a)*rr),1,1)}  // leading
  R(O[3],cx-Rr-4,cy+Rr+5,Rr*2+8,2);R(O[4],cx-Rr-4,cy+Rr+5,Rr*2+8,1);                      // a ledge under it
  return{ww:Rr*2,wx:cx-Rr,wy:cy-Rr,wh:Rr*2,cx,cy,Rr}}
/* Varro's stage: a road outside at dusk. A dithered sunset sky (scene.win), a castle on a far hill, pine silhouettes,
   a rutted dirt road, and his black stagecoach standing behind him (right) with its lamp lit, the two black horses
   harnessed in front of it (left; the traces run behind Varro). Shapes are filled pixel by pixel in palette colours,
   with a dark outline and a warm rim from the sunset on the left. The lamp flame is animated by drawBackdrop. */
function outdoorV2(e,H){
  const c=document.createElement('canvas');c.width=BGW;c.height=H;const x=c.getContext('2d'),O=RAMPS.obsidian,G=RAMPS.gold,Lr=RAMPS.leather,Mn=RAMPS.moon,Ox=RAMPS.oxblood;
  let seed=11;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  const px=new Map(),P=(X,Y,col)=>{X=Math.round(X);Y=Math.round(Y);if(X>=0&&Y>=0&&X<BGW&&Y<H)px.set(Y*BGW+X,col)};
  const win=e.scene.win.map(hex),BAY=[0,.5,.75,.25],hz=Math.round(H*.5),gy=Math.round(H*.9);
  const snap=rgb=>{const p=PAL[nearest(...rgb.map(Math.round))];return`rgb(${p.r},${p.g},${p.b})`};
  // sky: dusk gradient top -> horizon, ordered-dithered between palette colours
  for(let Y=0;Y<hz;Y++){const t=Y/hz;for(let X=0;X<BGW;X++){const k=t<.55?[0,1,t/.55]:[1,2,(t-.55)/.45],d=(BAY[(X&1)+((Y&1)<<1)]-.375)*.3,m=Math.max(0,Math.min(1,k[2]+d)),
    a=win[k[0]],b=win[k[1]];P(X,Y,snap([0,1,2].map(j=>a[j]+(b[j]-a[j])*m*(t<.55?1:.85))))}}
  for(let i=0;i<26;i++){const sx=Math.floor(rnd()*BGW),sy=Math.floor(rnd()*hz*.35);P(sx,sy,i%5?RAMPS.bone[1]:RAMPS.bone[3])}   // first stars
  for(let Y=-6;Y<=6;Y++)for(let X=-6;X<=6;X++)if(X*X+Y*Y<=30&&!((X-2)**2+(Y+1)**2<=22))P(46+X,20+Y,Mn[2]);                   // a thin crescent moon
  // far hills with a castle on the right hill
  const hill=X=>hz-6-Math.round(5*Math.sin(X/23)+4*Math.sin(X/9+1)+(X>150&&X<215?10*Math.sin((X-150)/65*Math.PI):0));
  for(let X=0;X<BGW;X++)for(let Y=hill(X);Y<hz;Y++)P(X,Y,O[2]);
  const ck=182,cb=hill(ck);for(const[tx,tw,th]of[[ck-10,5,16],[ck-3,8,12],[ck+6,5,19],[ck+12,4,10]]){for(let Y=cb-th;Y<cb;Y++)for(let X=tx;X<tx+tw;X++)P(X,Y,O[1]);
    for(let X=tx;X<tx+tw;X+=2)P(X,cb-th-1,O[1]);P(tx+Math.floor(tw/2),cb-th+4,G[4])}                                          // towers, a lit window each
  // pines along the horizon
  for(let X=-4;X<BGW+4;X+=5+Math.floor(rnd()*4)){const h=8+Math.floor(rnd()*10),base=hz+1;for(let Y=0;Y<h;Y++){const w=Math.floor(Y*.45);for(let dx=-w;dx<=w;dx++)P(X+dx,base-h+Y,O[1])}}
  // ground: dark grass, then a rutted road widening toward us
  for(let Y=hz;Y<H;Y++){const t=(Y-hz)/(H-hz),rw=10+t*150,cx=128-t*20;for(let X=0;X<BGW;X++){const onRoad=Math.abs(X-cx)<rw/2;
    let col=onRoad?(t<.25?Lr[1]:Lr[2]):(((X*7+Y*13)%23)===0?RAMPS.verdigris[1]:O[1]);if(onRoad&&Math.abs(Math.abs(X-cx)-rw*.2)<1+t*1.5)col=Lr[1];    // wheel ruts
    if(onRoad&&((X+Y)&1)&&Y<hz+3)col=Lr[2];P(X,Y,col)}}
  for(let i=0;i<60;i++){const X=Math.floor(rnd()*BGW),Y=hz+4+Math.floor(rnd()*(H-hz-4));P(X,Y,Lr[3])}                     // pebbles
  // --- shapes
  const inPoly=(X,Y,p)=>{let q=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>Y)!==(yj>Y)&&X<(xj-xi)*(Y-yi)/(yj-yi)+xi)q=!q}return q};
  const ell=(X,Y,cx,cy,rx,ry)=>((X-cx)/rx)**2+((Y-cy)/ry)**2<=1;
  const shape=new Set();
  // the stagecoach and its horses stand off the road on the left, in the clear space beside Varro (facing left)
  const fill2=(x0,y0,x1,y1,test,shade)=>{for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++)if(test(X+.5,Y+.5)){const v=shade(X,Y);if(v){shape.add(Y*BGW+X);P(X,Y,v)}}};
  const wb=Math.round(H*.58),cx0=44,cw=32;  // up near the horizon: Varro fills the lower stage
  fill2(cx0,wb-30,cx0+cw,wb-10,(X,Y)=>inPoly(X,Y,[[cx0+2,wb-30],[cx0+cw-2,wb-30],[cx0+cw,wb-26],[cx0+cw-1,wb-11],[cx0+1,wb-11],[cx0,wb-26]]),
    (X,Y)=>Y<wb-29?G[3]:X<cx0+2?Ox[3]:X>cx0+cw-3?Ox[0]:Y>wb-14?Ox[1]:Ox[2]);                                                 // lacquered oxblood body
  for(let X=cx0+1;X<cx0+cw;X++){P(X,wb-26,G[3]);P(X,wb-12,G[2])}                                                           // gilt mouldings
  const dx0=cx0+Math.round(cw/2);for(let Y=wb-25;Y<wb-13;Y++){P(dx0-6,Y,G[2]);P(dx0+6,Y,G[2])}                              // door
  fill2(dx0-4,wb-24,dx0+4,wb-19,()=>true,(X,Y)=>X===dx0?O[1]:((X+Y)%4===0)?G[5]:G[4]);                                     // a warm lit window
  fill2(cx0+4,wb-34,cx0+cw-5,wb-31,()=>true,(X,Y)=>Y===wb-34?Lr[4]:(X+Y)%3?Lr[3]:Lr[2]);                                   // luggage on the roof
  fill2(cx0-9,wb-19,cx0,wb-17,()=>true,()=>Lr[2]);fill2(cx0-10,wb-25,cx0-8,wb-17,()=>true,()=>Lr[1]);                       // driver's box
  const wheel=(wx,r)=>fill2(wx-r,wb-2*r,wx+r,wb,(X,Y)=>ell(X,Y,wx,wb-r,r,r),(X,Y)=>{const d=Math.hypot(X+.5-wx,Y+.5-(wb-r));if(d>r-1.3)return Lr[3];if(d<1.6)return G[3];
      const a=Math.atan2(Y+.5-(wb-r),X+.5-wx);return Math.abs(Math.sin(a*4))<.35?Lr[2]:null});                                // spokes; gaps show the road
  wheel(cx0+cw-7,7);wheel(cx0+6,5);
  const lampX=cx0-1,lampY=wb-31;fill2(lampX-1,lampY,lampX+1,lampY+4,()=>true,(X,Y)=>Y===lampY?G[3]:X===lampX?G[5]:G[2]);   // the lamp (flame animated)
  for(let X=cx0-14;X<cx0-9;X++)P(X,wb-15,Lr[1]);                                                                            // the pole to the horses
  // a pair of black horses, the far one darker and set back
  const horse=(hx,y,dark)=>{const B=dark?[O[1],O[2],O[3]]:[O[2],O[3],O[5]];
    fill2(hx-16,y-24,hx+13,y,(X,Y)=>{
        if(ell(X,Y,hx,y-13,10,5))return true;                                                                                 // barrel
        if(inPoly(X,Y,[[hx-6,y-17],[hx-11,y-23],[hx-16,y-22],[hx-17,y-19],[hx-13,y-18],[hx-10,y-15],[hx-5,y-11]]))return true; // neck and head
        for(const lx of[hx-8,hx-5,hx+5,hx+8])if(X>=lx&&X<lx+2&&Y>y-10&&Y<=y)return true;                                      // legs
        if(inPoly(X,Y,[[hx+9,y-16],[hx+13,y-12],[hx+12,y-5],[hx+10,y-8]]))return true;                                         // tail
        return false},
      (X,Y)=>{const l=(hx-X)*.06+(y-13-Y)*.18;return l>1?B[2]:l>-.5?B[1]:B[0]});
    for(let i=0;i<5;i++)P(hx-10+i,y-22+i,O[0]);P(hx-14,y-21,dark?O[3]:Mn[1]);                                               // mane, an eye glint
    for(let X=hx-8;X<hx+6;X++)P(X,y-15,G[2]);
    for(let X=hx-9;X<hx+9;X++){const top=[...Array(14).keys()].map(k=>y-19+k).find(Y=>ell(X+.5,Y+.5,hx,y-13,10,5));if(top!==undefined)P(X,top-1,Mn[0])}};  // moonlit back                                                                              // harness strap
  horse(29,wb-2,true);horse(24,wb,false);
  // dark outline round the coach and horses, with a faint warm rim where the sunset catches their tops
  for(const k of shape){const X=k%BGW,Y=(k/BGW)|0;for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]]){const q=(Y+dy)*BGW+X+dx;if(X+dx<0||X+dx>=BGW||Y+dy<0||Y+dy>=H||shape.has(q))continue;
      px.set(q,dy===-1?Ox[3]:'#0a080c')}}
  for(const[k,v]of px){if(!v)continue;x.fillStyle=v;x.fillRect(k%BGW,(k/BGW)|0,1,1)}
  c.scx=lampX;c.scy=lampY+10;c.oneFlame=1;   // drawBackdrop's flame sits on the lamp
  return c}
// Light through the rose window: a broad shaft slanting down to the left onto the floor, split into the colours of the
// glass, laid down as an ordered dither of faint tinted pixels (no blur, no full-screen blending), ending in a soft pool.
function roseBeam(x,w,H,floorY,c){const P=[w.cx-52,floorY+9],dx=P[0]-w.cx,dy=P[1]-w.cy,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
  const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],cols=[RAMPS.violet[5],RAMPS.moon[2],RAMPS.oxblood[6],RAMPS.violet[4],RAMPS.moon[3]].map(hex);
  for(let Y=0;Y<H;Y++)for(let X=0;X<BGW;X++){const rx=X+.5-w.cx,ry=Y+.5-w.cy,s=rx*ux+ry*uy;if(s<w.Rr*.85||s>L+6)continue;
    const q=rx*nx+ry*ny,hw=w.Rr*.7+(s/L)*w.Rr*.55,f=q/hw;if(Math.abs(f)>1)continue;
    const fall=(1-.55*s/L)*(1-f**4)*(Y>floorY?.75:1),dens=fall*.55,th=(B4[(X&3)+((Y&3)<<2)]+.5)/16;if(th>dens)continue;
    const k=cols[Math.min(4,Math.floor((f+1)/2*5))];x.fillStyle=`rgba(${k[0]},${k[1]},${k[2]},${(.14+.2*fall).toFixed(3)})`;x.fillRect(X,Y,1,1)}
  for(let Y=floorY+1;Y<H;Y++)for(let X=Math.round(P[0]-44);X<P[0]+44;X++){const e=((X-P[0])/44)**2+((Y-P[1])/9)**2;if(e>1||X<0)continue;   // the pool of light
    const th=(B4[(X&3)+((Y&3)<<2)]+.5)/16;if(th>(1-e)*.6)continue;const k=hex(RAMPS.moon[2]);x.fillStyle=`rgba(${k[0]},${k[1]},${k[2]},.16)`;x.fillRect(X,Y,1,1)}
  c.motes=[P[0]-14,w.cx-w.Rr*.3]}
/* Poor Jack's stage: a back alley at night, seen down its length. Brick walls close in on both sides towards a far wall
   with a dark arch; a slit of starry sky above, a washing line of patched rags strung across, a shuttered window with
   candlelight on the left, crates (his hiding place) at the left wall, an iron lantern on a bracket on the right (its flame
   animated by drawBackdrop: oneFlame), wet cobbles with a puddle catching the lamp. */
function alleyV2(e,H){
  const c=document.createElement('canvas');c.width=BGW;c.height=H;const x=c.getContext('2d'),O=RAMPS.obsidian,G=RAMPS.gold,Lr=RAMPS.leather,Mn=RAMPS.moon,Ox=RAMPS.oxblood,Bn=RAMPS.bone;
  let seed=19;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  const R=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},P=(X,Y,col)=>R(col,Math.round(X),Math.round(Y),1,1);
  const inPoly=(X,Y,p)=>{let q=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>Y)!==(yj>Y)&&X<(xj-xi)*(Y-yi)/(yj-yi)+xi)q=!q}return q};
  const poly=(pts,shade)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[a,b]of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
    for(let Y=Math.floor(y0);Y<=y1;Y++)for(let X=Math.floor(x0);X<=x1;X++)if(inPoly(X+.5,Y+.5,pts)){const v=shade(X,Y);if(v)R(v,X,Y,1,1)}};
  const fx0=104,fx1=152,fy0=38,hz=Math.round(H*.56),B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],dith=(X,Y,a)=>(B4[(X&3)+((Y&3)<<2)]+.5)/16<a;
  // the side walls in perspective: u = depth (0 near edge .. 1 far wall), v = height (0 top .. 1 ground)
  const wl=(u,v)=>[fx0*u,(1-u)*(-6+v*(H+20))+u*(fy0+v*(hz-fy0))],wr=(u,v)=>[BGW-(BGW-fx1)*u,(1-u)*(-6+v*(H+20))+u*(fy0+v*(hz-fy0))];
  const quad=(f,u0,u1,v0,v1)=>[f(u0,v0),f(u1,v0),f(u1,v1),f(u0,v1)];
  // sky slit with stars and a thin moon
  const win=e.scene.win.map(hex);R(O[0],0,0,BGW,H);
  for(let Y=0;Y<fy0+2;Y++)for(let X=0;X<BGW;X++){const t=Y/(fy0+2),a=win[0],b=win[1],m=Math.min(1,t*.9+(dith(X,Y,.5)?.08:0));
    const pp=PAL[nearest(...[0,1,2].map(j=>Math.round(a[j]+(b[j]-a[j])*m)))];R(`rgb(${pp.r},${pp.g},${pp.b})`,X,Y,1,1)}
  for(let i=0;i<22;i++)P(fx0-20+rnd()*(fx1-fx0+40),rnd()*(fy0-4),i%4?Bn[1]:Bn[3]);
  for(let Y=-3;Y<=3;Y++)for(let X=-3;X<=3;X++)if(X*X+Y*Y<=9&&(X-1)**2+(Y+1)**2>6)P(140+X,12+Y,Mn[2]);
  // the far wall: plaster, a dark arch, one small lit window
  for(let Y=fy0;Y<=hz;Y++)for(let X=fx0;X<=fx1;X++)R(dith(X,Y,.35)?O[2]:O[1],X,Y,1,1);
  poly([[120,hz],[120,hz-20],[128,hz-27],[136,hz-20],[136,hz]],()=>O[0]);R(G[3],111,fy0+12,4,5);R(G[5],112,fy0+13,2,3);
  // side walls: brick courses converging on the far wall, darker with depth
  const wall=(f,dark)=>{for(let k=0;k<26;k++){const u0=k/26,u1=(k+1)/26;poly(quad(f,u0,u1,0,1),(X,Y)=>{const d=1-u0*.7;return d>.75?(dark?O[2]:O[3]):d>.45?O[2]:O[1]})}
    for(let r=0;r<30;r++){const v=r/30;for(let k=0;k<60;k++){const[a,b]=f(k/60,v);P(a,b,O[1])}}
    for(let r=0;r<30;r++)for(let k=(r%2)*2;k<26;k+=4){const u=k/26;for(let t=0;t<4;t++){const[a,b]=f(u,(r+t/4)/30);P(a,b,O[1])}}};
  wall(wl,false);wall(wr,true);
  // left: a shuttered window with candlelight, and a door
  poly(quad(wl,.18,.38,.2,.4),(X,Y)=>((X+Y)&3)===0?G[5]:G[4]);poly(quad(wl,.18,.22,.2,.4),()=>Lr[1]);poly(quad(wl,.34,.38,.2,.4),()=>Lr[1]);
  for(let k=0;k<20;k++){const[a,b]=wl(.18+.2*k/20,.3);P(a,b,Lr[1])}
  poly(quad(wl,.5,.64,.62,1),(X,Y)=>X%3?Lr[1]:Lr[0]);
  // right: a drainpipe and the iron lantern on its bracket
  for(let v=0;v<1;v+=.004){const[a,b]=wr(.22,v);R(O[3],a,b,2,1);R(O[4],a,b,1,1)}
  const[lx0,ly0]=wr(.06,.32);const lx=Math.round(lx0-16),ly=Math.round(ly0);R(O[1],lx,ly-14,16,2);R(O[1],lx+14,ly-14,2,8);   // bracket
  R(O[0],lx-4,ly-12,9,13);R(G[2],lx-3,ly-11,7,11);R(G[4],lx-2,ly-9,5,7);R(G[5],lx-1,ly-8,3,5);R(O[1],lx-4,ly-12,9,2);R(O[1],lx-1,ly-15,3,3);
  // washing line of patched rags strung across the alley
  const line=t=>[30+t*196,26+t*8+Math.sin(Math.PI*t)*16];for(let t=0;t<1;t+=.003){const[a,b]=line(t);P(a,b,Bn[0])}
  for(const[t,w,h,col]of[[.12,9,13,Lr[3]],[.24,7,10,Ox[2]],[.33,11,8,Bn[1]],[.62,8,12,RAMPS.verdigris[1]],[.74,10,9,Lr[2]],[.86,6,11,Ox[3]]]){const[a,b]=line(t);
    for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++)if(Y<h-1||X%3)R(((X*3+Y)%9===0)?Lr[1]:col,Math.round(a+X-w/2),Math.round(b+Y),1,1);R(Bn[3],Math.round(a-w/2+1),Math.round(b),1,1)}
  // wet cobbles narrowing to the far end, and a puddle catching the lamp
  for(let Y=hz+1;Y<H;Y++){const t=(Y-hz)/(H-hz),xl=fx0*(1-t)*(1-t)*.0+wl(1-Math.min(1,t*1.1),1)[0],xr=wr(1-Math.min(1,t*1.1),1)[0];
    const rowh=Math.max(2,Math.round(2+t*7)),r=Math.floor((Y-hz)/rowh);
    for(let X=Math.max(0,Math.floor(xl));X<Math.min(BGW,xr);X++){const cw=Math.max(3,Math.round(4+t*12)),edge=(Y-hz)%rowh===0||((X+r*cw/2)%cw)<1;
      R(edge?O[1]:t>.6?O[3]:O[2],X,Y,1,1)}}  // no pale glint pattern (Jamil: read as dots behind Jack)
  for(let Y=H-34;Y<H-14;Y++)for(let X=lx-34;X<lx+30;X++){const e2=((X-lx+2)/32)**2+((Y-(H-24))/9)**2;if(e2>1)continue;R(dith(X,Y,.5)?O[1]:O[0],X,Y,1,1);
    if(Math.abs(X-lx)<3&&dith(X,Y,.6))R(G[(Y&1)?3:4],X,Y,1,1);if(e2<.3&&dith(X,Y,.15))R(Mn[1],X,Y,1,1)}
  // crates and a barrel at the left wall (where Jack keeps things hidden)
  const crate=(cx,cy,w,h)=>{R(Lr[2],cx,cy,w,h);R(Lr[3],cx,cy,w,2);R(Lr[1],cx,cy+h-2,w,2);for(let i=0;i<w;i+=5)R(Lr[1],cx+i,cy,1,h);R(Lr[1],cx,cy,w,1);R(Lr[1],cx,cy,1,h);R(Lr[1],cx+w-1,cy,1,h)};
  crate(4,H-46,30,26);crate(10,H-66,22,20);
  for(let Y=H-40;Y<H-12;Y++){const w=Math.round(9-Math.abs(Y-(H-26))*.12);R(Lr[2],40-w,Y,w*2,1);if((Y-(H-40))%9===0)R(O[1],40-w,Y,w*2,1);R(Lr[3],40-w,Y,2,1)}
  c.scx=lx;c.scy=ly+1;c.oneFlame=1;c.motes=[fx0-10,fx1+10];
  return c}
backdrop=backdropV2;
/* ---------- journey backdrops (Jamil, Nov 2026): nothing directly behind the enemy's head ----------
   The centre column (x ~84-172, head and shoulders) stays plain and dark; lights and landmarks sit in the outer thirds and
   the horizon falls behind the shoulders. Palette colours only, ordered dither for gradients. Shared kit: kit(H,seed). */
function kit(H,seed){const c=document.createElement('canvas');c.width=BGW;c.height=H;const x=c.getContext('2d');
  let s=seed;const rnd=()=>(s=(s*1664525+1013904223)>>>0)/4294967296;
  const R=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},P=(X,Y,col)=>{X=Math.round(X);Y=Math.round(Y);if(X>=0&&Y>=0&&X<BGW&&Y<H)R(col,X,Y,1,1)};
  const B4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],dith=(X,Y,a)=>(B4[(X&3)+((Y&3)<<2)]+.5)/16<a;
  const inPoly=(X,Y,p)=>{let q=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>Y)!==(yj>Y)&&X<(xj-xi)*(Y-yi)/(yj-yi)+xi)q=!q}return q};
  const poly=(pts,shade)=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[a,b]of pts){x0=Math.min(x0,a);x1=Math.max(x1,a);y0=Math.min(y0,b);y1=Math.max(y1,b)}
    for(let Y=Math.max(0,Math.floor(y0));Y<=Math.min(H-1,y1);Y++)for(let X=Math.max(0,Math.floor(x0));X<=Math.min(BGW-1,x1);X++)if(inPoly(X+.5,Y+.5,pts)){const v=shade(X,Y);if(v)R(v,X,Y,1,1)}};
  // vertical gradient through a list of palette colours, dithered between neighbours
  const vgrad=(x0,y0,w,h,cols)=>{for(let Y=y0;Y<y0+h;Y++){const t=(Y-y0)/Math.max(1,h-1)*(cols.length-1),i=Math.min(cols.length-2,Math.floor(t)),f=t-i;
    for(let X=x0;X<x0+w;X++)R(dith(X,Y,f)?cols[i+1]:cols[i],X,Y,1,1)}};
  const box=(x0,y0,w,h,col)=>R(col,x0,y0,w,h);
  // rock: irregular stacked blocks, lit on their top edges, cracks between (for cliff faces)
  const h2=(a,b)=>{let v=(a*374761393+b*668265263)>>>0;v=(v^(v>>13))*1274126177>>>0;return(v>>>8)/16777216};
  const seeds=[];for(let Y=-10;Y<H+20;Y+=13)for(let X=-10;X<BGW+20;X+=15)seeds.push([X+h2(X,Y)*12,Y+h2(Y,X)*10,h2(X+7,Y+3)]);
  const rock=(X,Y,lit)=>{let b=1e9,b2=1e9,s0=null;for(const q of seeds){if(Math.abs(q[0]-X)>26||Math.abs(q[1]-Y)>24)continue;const d=(q[0]-X)**2+(q[1]-Y)**2*1.4;if(d<b){b2=b;b=d;s0=q}else if(d<b2)b2=d}
    const O=RAMPS.obsidian;if(!s0)return O[2];if(Math.sqrt(b2)-Math.sqrt(b)<1.3)return O[1];const dx=X-s0[0],dy=Y-s0[1],face=-(dx*.5+dy)/9,k=s0[2]+face*.5+(lit?.25:0);
    return k>1.05?O[4]:k>.6?O[3]:k>.2?O[2]:(X+Y)%2?O[2]:O[1]};
  return{c,x,R,P,rnd,dith,poly,vgrad,box,inPoly,rock}}
// a night sky with a moon (or none), a few stars kept out of the centre column, and a sea below the horizon
function nightSea(K,H,hz,moon,sky){const{P,R,rnd,dith,vgrad}=K,M=RAMPS.midnight,Mn=RAMPS.moon,O=RAMPS.obsidian;
  vgrad(0,0,BGW,hz,sky||[O[0],M[0],M[1],M[2]]);
  for(let i=0;i<34;i++){const X=Math.floor(rnd()*BGW),Y=Math.floor(rnd()*hz*.7);if(X>78&&X<178)continue;P(X,Y,i%4?M[3]:Mn[1])}
  if(moon){const[mx,my,mr]=moon;for(let Y=-mr-7;Y<=mr+7;Y++)for(let X=-mr-7;X<=mr+7;X++){const d=Math.hypot(X,Y);
      if(d<=mr)P(mx+X,my+Y,d>mr-1.2?Mn[1]:((X*3+Y*5)%11===0&&d<mr-3)?Mn[1]:(X+Y<-mr*.3)?Mn[3]:Mn[2]);
      else if(d<mr+7&&dith(mx+X,my+Y,(1-(d-mr)/7)*.35))P(mx+X,my+Y,M[3])}}
  // sea: darker toward us, long low swells; the moon's path a broken column of light
  for(let Y=hz;Y<H;Y++){const t=(Y-hz)/(H-hz);for(let X=0;X<BGW;X++){let col=dith(X,Y,.5-t*.5)?M[1]:M[0];
      if(((X+Math.floor(Y*7.3))%(23+Math.floor(t*30)))<3+t*4)col=dith(X,Y,.5)?M[2]:M[1];R(col,X,Y,1,1)}}
  if(moon){const mx=moon[0];for(let Y=hz+1;Y<H;Y+=2){const t=(Y-hz)/(H-hz),w=3+t*18;for(let X=Math.round(mx-w);X<mx+w;X++)if(rnd()<.32-t*.18)R(rnd()<.3?Mn[2]:Mn[0],X,Y,Math.min(3,1+Math.floor(t*3)),1)}}
  R(M[2],0,hz,BGW,1)}
// Harrow: the Old Golden Cross. Low beams, dark panelling behind him; the hearth on the left, the bar and its bottles on the right
function pubV2(e,H){const K=kit(H,23),{c,R,P,rnd,dith,poly,vgrad,box}=K,O=RAMPS.obsidian,L=RAMPS.leather,G=RAMPS.gold,Ox=RAMPS.oxblood,Bn=RAMPS.bone,V=RAMPS.verdigris;
  const floorY=H-26,rail=Math.round(H*.5),hx=40;
  // plaster above, warm near the hearth, dark behind him
  for(let Y=0;Y<rail;Y++)for(let X=0;X<BGW;X++){const warm=Math.max(0,1-Math.hypot(X-hx,(Y-rail)*1.2)/150),k=warm*1.3+(Y/rail)*.45;R(dith(X,Y,k%1)?[O[1],O[2],L[1]][Math.min(2,Math.floor(k)+1)]:[O[1],O[2],L[1]][Math.min(2,Math.floor(k))],X,Y,1,1)}
  // panelling below the rail
  for(let Y=rail;Y<floorY;Y++)for(let X=0;X<BGW;X++){const pX=(X+6)%28,warm=Math.max(0,1-Math.hypot(X-hx,Y-floorY)/110);R(pX<1?L[0]:pX<2?(dith(X,Y,.5+warm*.5)?L[2]:L[1]):dith(X,Y,warm*.7)?L[2]:L[1],X,Y,1,1)}
  box(0,rail,BGW,3,L[2]);box(0,rail,BGW,1,L[3]);box(0,rail+3,BGW,1,L[0]);
  // low beams: a heavy one along the top, joists coming toward us, posts at the edges
  box(0,0,BGW,9,L[1]);box(0,8,BGW,1,L[0]);for(let X=0;X<BGW;X+=3)if(rnd()<.3)P(X,3+Math.floor(rnd()*4),L[2]);
  for(const jx of[18,74,182,238]){poly([[jx-6,9],[jx+6,9],[jx+4,16],[jx-4,16]],(X,Y)=>Y>14?L[0]:X<jx-3?L[2]:L[1])}
  box(0,0,7,floorY,L[1]);box(6,0,1,floorY,L[0]);box(BGW-7,0,7,floorY,L[1]);box(BGW-7,0,1,floorY,L[2]);
  // the hearth (left): stone surround, mantel with tankards, a fire of logs; drawBackdrop flickers its glow at (scx,scy)
  const h0=12,h1=72,ht=Math.round(H*.46);
  for(let Y=ht;Y<floorY;Y++)for(let X=h0;X<h1;X++){const row=Math.floor((Y-ht)/7),bx=(X+row*5)%12;R(bx<1||(Y-ht)%7<1?O[2]:(X+Y)%5?O[4]:O[3],X,Y,1,1)}
  box(h0-4,ht-5,h1-h0+8,5,L[2]);box(h0-4,ht-5,h1-h0+8,1,L[4]);box(h0-4,ht-1,h1-h0+8,1,L[0]);
  for(const tx of[h0+4,h0+14,h1-12]){box(tx,ht-11,5,6,Bn[1]);box(tx,ht-11,1,6,Bn[2]);box(tx+5,ht-9,1,3,Bn[0])}
  const o0=h0+9,o1=h1-9,oy=Math.round(H*.6);poly([[o0,floorY],[o0,oy+6],[o0+6,oy],[o1-6,oy],[o1,oy+6],[o1,floorY]],(X,Y)=>dith(X,Y,(Y-oy)/(floorY-oy)*.5)?Ox[0]:O[0]);
  const fc=(o0+o1)/2;for(let i=0;i<3;i++)box(o0+4+i*3,floorY-5+i%2,o1-o0-8-i*6,3,i?L[2]:L[1]);
  poly([[fc-12,floorY-5],[fc-7,floorY-17],[fc-3,floorY-11],[fc,floorY-22],[fc+4,floorY-12],[fc+8,floorY-18],[fc+12,floorY-5]],(X,Y)=>{const t=(floorY-5-Y)/17;return t>.6?Ox[5]:t>.3?(dith(X,Y,.5)?G[4]:Ox[5]):dith(X,Y,.6)?G[5]:G[4]});
  for(let i=0;i<10;i++)P(o0+3+rnd()*(o1-o0-6),floorY-2-rnd()*3,rnd()<.5?Ox[5]:G[4]);
  // the bar (right): shelves of bottles, a counter with tankards, the lamprey sign on its chain
  const b0=184;
  for(const sy of[Math.round(H*.36),Math.round(H*.5)]){box(b0+2,sy,BGW-b0-9,3,L[2]);box(b0+2,sy,BGW-b0-9,1,L[3]);
    for(let bx=b0+5;bx<BGW-12;bx+=6+Math.floor(rnd()*3)){const col=[V[2],Ox[3],G[2],V[1],Bn[0]][Math.floor(rnd()*5)],bh=7+Math.floor(rnd()*4);box(bx,sy-bh,4,bh,col);box(bx+1,sy-bh-3,2,3,col);box(bx,sy-bh+1,1,bh-2,O[4])}}
  const cy=Math.round(H*.64);box(b0-6,cy,BGW-b0,floorY-cy,L[2]);box(b0-6,cy,BGW-b0,3,L[3]);box(b0-6,cy,BGW-b0,1,L[4]);
  for(let X=b0-6;X<BGW-7;X+=9)box(X,cy+4,1,floorY-cy-4,L[1]);
  for(const tx of[b0+6,b0+30]){box(tx,cy-7,6,7,Bn[1]);box(tx,cy-7,6,1,Bn[3]);box(tx+6,cy-5,2,3,Bn[0])}
  const sg=Math.round(H*.22),gx=200;box(gx+6,9,1,sg-9,O[3]);box(gx+18,9,1,sg-9,O[3]);box(gx,sg,24,11,L[3]);box(gx,sg,24,1,L[4]);box(gx,sg+10,24,1,L[1]);
  for(let i=0;i<16;i++){const X=gx+3+i,Y=sg+5+Math.round(Math.sin(i*.8)*2);P(X,Y,V[3]);P(X,Y+1,V[2])}P(gx+3,sg+4,G[4]);
  // floor: dark boards running away from us
  for(let Y=floorY;Y<H;Y++){const t=(Y-floorY)/(H-floorY);for(let X=0;X<BGW;X++){const lane=Math.floor((X-128)/(10+t*30)+100);R((X-128)%Math.round(10+t*30)===0?L[0]:dith(X,Y,.3+(lane%2)*.2)?L[1]:L[0],X,Y,1,1)}}
  box(0,floorY,BGW,1,L[2]);
  c.scx=Math.round(fc);c.scy=floorY-8;c.oneFlame=1;c.motes=[o0-20,o1+30];return c}
// August, first meeting: halfway up the cliff road at night. Rock face on the left, the moon over the sea on the right
function cliffV2(e,H){const K=kit(H,31),{c,R,P,rnd,dith,poly}=K,O=RAMPS.obsidian,M=RAMPS.midnight,Mn=RAMPS.moon,L=RAMPS.leather;
  const hz=Math.round(H*.6);nightSea(K,H,hz,[212,Math.round(H*.33),12]);
  // a far headland on the right, very dark, with two pin lights (Hastinges is behind us)
  poly([[150,hz+1],[176,hz-6],[200,hz-9],[226,hz-5],[256,hz-3],[256,hz+1]],()=>O[1]);
  // the cliff face rising on the left, moonlit on its right edge
  const edge=Y=>58+Math.round(10*Math.sin(Y/19)+6*Math.sin(Y/7+2)+Y*.12);
  for(let Y=0;Y<H;Y++){const ex=edge(Y);for(let X=0;X<=ex;X++){const k=K.rock(X,Y,X>ex-14);R(X>=ex&&((Y>>2)&1)?M[3]:X>=ex-1?O[1]:k,X,Y,1,1)}}
  // the road: a rough ledge in the foreground, falling away to the right
  poly([[0,H],[0,H-40],[90,H-34],[180,H-30],[256,H-20],[256,H]],(X,Y)=>(X*7+Y*13)%19===0?O[4]:dith(X,Y,.4)?L[1]:O[2]);
  for(let X=0;X<BGW;X++){const Y=Math.round(H-40+X*.08+(X>180?(X-180)*.1:0));P(X,Y,dith(X,Y,.5)?Mn[0]:O[3])}
  // a wind-bent dead tree at the right edge
  for(let Y=H-34;Y>hz-60;Y--){const X=244+Math.round((H-34-Y)*-.12+Math.sin(Y/9)*2);R(O[1],X,Y,3,1)}
  for(const[a,b,dx,dy,n]of[[236,hz-40,-1,-.6,14],[240,hz-25,-1,-.3,10],[232,hz-50,1,-1,8]])for(let i=0;i<n;i++)P(a+dx*i,b+dy*i,O[1]);
  c.noFlame=1;c.noMotes=1;return c}
// Oren: the smugglers' cove at night. Cliff on the left, broken Company crates on the shingle, the Black Gull at anchor right
function coveV2(e,H){const K=kit(H,41),{c,R,P,rnd,dith,poly,box}=K,O=RAMPS.obsidian,M=RAMPS.midnight,Mn=RAMPS.moon,L=RAMPS.leather,G=RAMPS.gold,Bn=RAMPS.bone,S=RAMPS.silver;
  const hz=Math.round(H*.55);nightSea(K,H,hz,[208,Math.round(H*.2),9],[O[0],O[1],M[0],M[1]]);
  // clouds dragging over the moon
  for(const[cx,cy,w]of[[214,Math.round(H*.22),40],[70,Math.round(H*.22),30],[150,Math.round(H*.17),44]])for(let Y=-3;Y<=3;Y++)for(let X=-w/2;X<w/2;X++)if(Math.abs(Y)<=3-Math.abs(X)/w*6&&dith(cx+X,cy+Y,.55))P(cx+X,cy+Y,Y<0?M[2]:M[1]);
  // the cliff wall on the left
  const edge=Y=>Y<hz?44+Math.round(8*Math.sin(Y/13)+Y*.05):50+Math.round(6*Math.sin(Y/9));
  for(let Y=0;Y<H;Y++){const ex=edge(Y);for(let X=0;X<=ex;X++)R(X>=ex&&((Y>>2)&1)?M[2]:X>=ex-1?O[1]:K.rock(X,Y,X>ex-10),X,Y,1,1)}
  // the ship: black hull, two masts with furled sails, rigging, a lantern at the stern (it flickers: scx)
  const wl=hz+22,s0=156,s1=252;
  poly([[s0-8,wl-18],[s0+4,wl-16],[s1-10,wl-16],[s1+2,wl-24],[s1-2,wl],[s0+8,wl]],(X,Y)=>Y<wl-15?S[2]:Y>wl-3?O[0]:dith(X,Y,.3)?O[2]:O[1]);
  box(s0+4,wl-12,s1-s0-14,1,G[2]);for(let X=s0+14;X<s1-14;X+=9)box(X,wl-9,3,2,O[0]);
  const ms=[[188,wl-104],[228,wl-90]];for(const[mx,mh]of ms){box(mx,mh,3,wl-16-mh,O[1]);box(mx+2,mh,1,wl-16-mh,O[3]);for(const[yy,w]of[[mh+14,34],[mh+40,42]]){box(mx-w/2+1,yy,w,2,O[2]);box(mx-w/2+3,yy+2,w-4,4,Bn[0]);box(mx-w/2+3,yy+2,w-4,1,Bn[1]);box(mx-w/2+3,yy+5,w-4,1,O[3])}}
  const line=(a,b,c2,d)=>{const n=Math.ceil(Math.hypot(c2-a,d-b));for(let i=0;i<=n;i+=1)if(i%2===0)P(a+(c2-a)*i/n,b+(d-b)*i/n,S[1])};
  line(189,wl-104,s0-6,wl-18);line(229,wl-90,s1,wl-24);line(189,wl-102,229,wl-88);
  const lx=s1-4,ly=wl-30;box(lx-2,ly-1,5,6,O[1]);box(lx-1,ly,3,4,G[5]);P(lx,ly+1,G[6]);
  for(let i=0;i<9;i++){const Y=wl+2+i*3;box(lx-2+Math.round(Math.sin(i*1.7)*2),Y,2+(i%2),1,i<4?G[4]:G[2])}
  // surf line and the shingle beach
  const sh=Math.round(H*.76);for(let X=0;X<BGW;X++){const Y=sh-2+Math.round(Math.sin(X/11)*1.5);if(dith(X,Y,.7))P(X,Y,Bn[2]);if(dith(X,Y+1,.4))P(X,Y+1,M[3])}
  for(let Y=sh;Y<H;Y++)for(let X=0;X<BGW;X++){const v=(X*13+Y*7+((X*Y)>>3))%37;R(v===0?O[4]:dith(X,Y,.35-(Y-sh)/(H-sh)*.25)?O[3]:O[2],X,Y,1,1)}
  // stove-in Gilt Anchor crates on the shingle, left
  const crate=(x0,y0,w,h,broken)=>{box(x0,y0,w,h,L[2]);box(x0,y0,w,2,L[3]);for(let i=0;i<w;i+=5)box(x0+i,y0,1,h,L[1]);box(x0,y0+h-1,w,1,L[0]);
    if(broken)poly([[x0+4,y0],[x0+w-5,y0],[x0+w-8,y0+7],[x0+9,y0+9]],()=>O[0]);
    const sx=x0+Math.round(w*.6),sy=y0+Math.round(h*.6);box(sx-1,sy-1,3,3,G[4]);P(sx,sy,G[2])};
  crate(4,sh-4,26,18,1);crate(26,sh+6,22,15,0);poly([[52,sh+16],[60,sh+11],[66,sh+14],[58,sh+19]],()=>L[2]);
  c.scx=lx;c.scy=ly+1;c.oneFlame=1;c.noMotes=1;c.glowR=.45;return c}
// Dask: his hall. Red silk on both sides, sweet-oil lamps on brass stands, his chart of the coast on the left wall
function hallV2(e,H){const K=kit(H,53),{c,R,P,rnd,dith,poly,vgrad,box}=K,O=RAMPS.obsidian,L=RAMPS.leather,G=RAMPS.gold,Ox=RAMPS.oxblood,Bn=RAMPS.bone,V=RAMPS.verdigris;
  const floorY=H-24;
  // dark panelled wall, warmed at the sides by the lamps
  for(let Y=0;Y<floorY;Y++)for(let X=0;X<BGW;X++){const w=Math.max(0,1-Math.min(Math.hypot(X-46,Y-H*.46),Math.hypot(X-210,Y-H*.46))/80),pX=X%32;
    R(pX===0?O[0]:dith(X,Y,w*.8)?(w>.6&&dith(X+1,Y,w-.5)?Ox[2]:Ox[1]):O[1],X,Y,1,1)}
  for(let X=0;X<BGW;X++){R(G[2],X,Math.round(H*.12),1,1);R(G[1],X,Math.round(H*.12)+1,1,1)}
  // silk hangings, gathered at a gilt rod, heavy folds
  const silk=(x0,w)=>{box(x0-2,4,w+4,3,G[3]);box(x0-2,4,w+4,1,G[5]);for(let Y=7;Y<floorY;Y++)for(let X=x0;X<x0+w;X++){const f=Math.sin((X-x0)/w*Math.PI*3.2+Y*.01),k=f>.6?5:f>.1?4:f>-.4?3:2;
      R(dith(X,Y,(f+1)/2%1*.4)?Ox[Math.min(6,k+1)]:Ox[k],X,Y,1,1)}box(x0,floorY-4,w,2,G[3])};
  silk(0,30);silk(BGW-30,30);
  // the chart of the coast, framed, on the left wall
  const c0=40,c1=82,r0=Math.round(H*.18),r1=Math.round(H*.36);box(c0-2,r0-2,c1-c0+4,r1-r0+4,G[2]);box(c0-2,r0-2,c1-c0+4,1,G[4]);
  for(let Y=r0;Y<r1;Y++)for(let X=c0;X<c1;X++)R(dith(X,Y,.5+.3*Math.sin(X*.3+Y*.2))?Bn[1]:Bn[2],X,Y,1,1);
  for(let Y=r0+2;Y<r1-1;Y++){const X=c0+12+Math.round(6*Math.sin(Y*.35)+(Y-r0)*.4);P(X,Y,L[2]);for(let xx=X+1;xx<c1-1;xx+=3)if((xx+Y)%2)P(xx,Y,V[3])}
  P(c0+18,r0+6,Ox[4]);P(c0+16,r1-6,Ox[4]);P(c1-8,r0+8,O[3]);P(c1-9,r0+7,O[3]);P(c1-7,r0+7,O[3]);
  // brass lamp stands with sweet-oil flames: the left one flickers (scx), the right one is lit too
  const lamp=(lx)=>{const ly=Math.round(H*.46);box(lx,ly+6,2,floorY-ly-6,G[2]);box(lx-1,ly+6,1,floorY-ly-6,G[3]);box(lx-5,floorY-3,12,3,G[2]);box(lx-4,ly+2,10,4,G[3]);box(lx-4,ly+2,10,1,G[5]);box(lx-3,ly+6,8,1,G[1]);return ly+1};
  const ly=lamp(44);lamp(210);box(210,ly-6,1,4,G[5]);P(210,ly-7,G[6]);P(211,ly-5,Ox[5]);
  // floor: a rich carpet with a gilt border
  for(let Y=floorY;Y<H;Y++){const t=(Y-floorY)/(H-floorY);for(let X=0;X<BGW;X++)R(((X>>3)+(Y>>2))%5===0?Ox[3]:dith(X,Y,.4-t*.3)?Ox[2]:Ox[1],X,Y,1,1)}
  box(0,floorY,BGW,2,G[3]);box(0,floorY+2,BGW,1,O[0]);
  c.scx=44;c.scy=ly;c.oneFlame=1;c.noMotes=1;return c}
// green-blue light leaking up through the water from the drowned chapel (a dithered pool under the surface)
function seaGlow(K,cx,cy,rx,ry){const{P,dith}=K,V=RAMPS.verdigris;for(let Y=Math.round(cy-ry);Y<cy+ry;Y++)for(let X=Math.round(cx-rx);X<cx+rx;X++){const d=((X-cx)/rx)**2+((Y-cy)/ry)**2;if(d>=1)continue;
  if(dith(X,Y,(1-d)*.95))P(X,Y,d<.12&&dith(X+1,Y,.6)?V[3]:d<.4?V[2]:V[1])}}
// the road down to the bay: hillside and road on the left, the bay on the right. scene.bay: 'glow' (August2: the chapel's
// light under the water), 'town' (Jack Lorcan: Hastinges' lights far behind on the hill), 'fog' (the Grey Men: low tide,
// mud flats, reeds, a fog bank)
function bayV2(e,H){const K=kit(H,61),{c,R,P,rnd,dith,poly,box}=K,O=RAMPS.obsidian,M=RAMPS.midnight,Mn=RAMPS.moon,L=RAMPS.leather,G=RAMPS.gold,V=RAMPS.verdigris,S=RAMPS.silver,mood=e.scene.bay;
  const hz=Math.round(H*.52);nightSea(K,H,hz,mood==='fog'?null:[214,Math.round(H*.24),8],[O[0],M[0],M[0],M[1]]);
  if(mood==='glow')seaGlow(K,196,hz+36,50,20);
  if(mood==='fog'){  // low tide: mud flats with pools in front, a fog bank on the water behind
    for(let Y=hz+10;Y<H;Y++)for(let X=0;X<BGW;X++)R(dith(X,Y,.3)?L[1]:O[2],X,Y,1,1);
    for(let i=0;i<34;i++){const py=hz+12+Math.floor(rnd()*(H-hz-14)),t=(py-hz)/(H-hz),pw=8+rnd()*30*(.5+t),px=rnd()*BGW;box(Math.round(px),py,Math.round(pw),1+(t>.5?1:0),M[1]);box(Math.round(px+2),py,Math.round(pw*.6),1,rnd()<.5?M[2]:M[1])}
    for(let Y=hz-20;Y<hz+14;Y++)for(let X=0;X<BGW;X++){const t=1-Math.abs(Y-hz+3)/17;if(dith(X,Y,t*.85*(.75+.25*Math.sin(X/17))))P(X,Y,t>.6&&dith(X+2,Y,.5)?S[3]:M[3])}}
  // the hillside falling to the shore on the left, the road winding down it toward us
  const hill=X=>Math.round(hz-46+X*.55+6*Math.sin(X/14));
  for(let X=0;X<118;X++)for(let Y=hill(X);Y<H;Y++)R(Y===hill(X)&&(X>>1)%3?M[2]:Y===hill(X)?O[1]:K.rock(X,Y,Y<hill(X)+8),X,Y,1,1);
  const rl=Y=>{const t=(Y-hill(26))/(H-hill(26));return[Math.round(22+t*14+Math.sin(t*5)*6),Math.round(30+t*58+Math.sin(t*5)*6)]};
  for(let Y=hill(26)+2;Y<H;Y++){const[a,b]=rl(Y);for(let X=a;X<b;X++)R(X===a||X===b-1?O[1]:(X*7+Y*11)%31===0?O[4]:dith(X,Y,.35)?O[3]:L[1],X,Y,1,1)}
  if(mood==='town'){  // Hastinges far behind on the hilltop: roofs and a few lit windows
    for(const[hx,hw,hh]of[[4,10,9],[14,8,13],[24,12,8],[38,9,11],[48,7,7]]){const by=hill(hx+hw/2)-1;poly([[hx,by],[hx,by-hh],[hx+hw/2,by-hh-5],[hx+hw,by-hh],[hx+hw,by]],()=>O[1]);if(hh>8)P(hx+3,by-hh+4,G[4])}
    box(28,hill(28)-22,2,10,O[1]);P(28,hill(28)-24,O[1])}
  // the reeds: tall on the shore (right foreground), and on both sides at low tide
  const reeds=(x0,x1,base,n)=>{for(let i=0;i<n;i++){const X=x0+rnd()*(x1-x0),h=10+rnd()*22,lean=(rnd()-.5)*.5;for(let k=0;k<h;k++)P(X+lean*k,base-k,k>h-4?L[2]:V[0]);if(rnd()<.5){P(X+lean*h,base-h,L[3]);P(X+lean*h,base-h-1,L[3])}}};
  reeds(196,256,H-2,26);if(mood==='fog'){reeds(0,70,H-2,22);reeds(150,256,H-14,18)}
  c.noFlame=1;c.noMotes=1;return c}
// Isolde: the foot of the sea-steps. Steps cut in the cliff climb away on the left; the drowned chapel's arch stands half-sunk
// in the water on the right, green-blue light leaking out of it
function stepsV2(e,H){const K=kit(H,71),{c,R,P,rnd,dith,poly,box}=K,O=RAMPS.obsidian,M=RAMPS.midnight,Mn=RAMPS.moon,V=RAMPS.verdigris,S=RAMPS.silver;
  const hz=Math.round(H*.56);nightSea(K,H,hz,null,[O[0],O[1],M[0],M[1]]);
  // the cliff and the steps cut into it, climbing up and away to the left
  const edge=Y=>70+Math.round(8*Math.sin(Y/17)+Y*.08);
  for(let Y=0;Y<H;Y++){const ex=edge(Y);for(let X=0;X<=ex;X++)R(X>=ex&&((Y>>2)&1)?M[2]:X>=ex-1?O[1]:K.rock(X,Y,X>ex-10),X,Y,1,1)}
  for(let i=0;i<14;i++){const sx=100-i*7,sy=H-34-i*12,w=32-i;if(sy<H*.2)break;box(sx-w,sy,w,4,O[4]);box(sx-w,sy,w,1,S[2]);box(sx-w,sy+4,w,8,O[3]);box(sx-w,sy+4,w,1,O[1]);for(let X=sx-w;X<sx;X+=3)if(dith(X,sy+7,.4))P(X,sy+7,O[2]);box(sx-1,sy,1,12,O[1])}
  // the drowned chapel: a pointed arch and a stub of wall above the water, light leaking from inside and below
  const ax=212,aw=40,top=hz-58,wl=hz+6;seaGlow(K,ax,wl+20,48,22);
  const archIn=(X,Y,w)=>{const r=w*.86,dy=Math.max(0,top+w*.55-Y);return((X-(ax-w/2+w-r))**2+dy*dy<=r*r)&&((X-(ax+w/2-(w-r)))**2+dy*dy<=r*r)&&Math.abs(X-ax)<=w/2};
  for(let Y=top-8;Y<wl;Y++)for(let X=ax-aw/2-8;X<ax+aw/2+8;X++){if(!archIn(X,Y+6,aw+16))continue;const inner=archIn(X,Y,aw);
    if(inner)R(dith(X,Y,(Y-top)/(wl-top)*.8)?V[1]:V[0],X,Y,1,1);else R(K.rock(X,Y,X<ax),X,Y,1,1)}
  box(ax-1,top+18,2,wl-top-18,O[1]);box(ax-aw/4,top+30,1,wl-top-30,O[1]);box(ax+aw/4,top+30,1,wl-top-30,O[1]);  // tracery
  for(let X=ax-aw/2-8;X<ax+aw/2+8;X++){const Y=wl+Math.round(Math.sin(X/3));if(dith(X,Y,.6))P(X,Y,V[3]);if(dith(X,Y+2,.3))P(X,Y+2,V[2])}
  // wet rocks at the foot of the steps
  poly([[60,H],[70,H-22],[96,H-28],[124,H-18],[136,H]],(X,Y)=>K.rock(X,Y,Y<H-20));
  c.noFlame=1;c.noMotes=1;return c}
let motes=[],bgT=0,bgA=1;
// Lighting on the backdrop (small canvas, upscaled): flares of coloured light behind the enemy when blows land, big
// matches pop, a chalice fires, and for spells; a slow red pulse from below while the enemy rages. Drawn with additive
// radial gradients on the 256-px-wide backdrop only, so it stays cheap; while a light is live the backdrop redraws every
// frame, otherwise at 12 fps. game.js calls it through L8() (a no-op without V2 art).
let lights=[];
window.bgLight=(col,x,y,r,dur,a)=>{if(lights.length<8)lights.push({col,x,y,r,dur,a,t:0})};
drawBackdrop=function(dt){const bg=$('bg');if(!bgStatic||!bg)return;bgT+=dt;bgA+=dt;for(const L of lights)L.t+=dt;lights=lights.filter(L=>L.t<L.dur);
  const raging=$('stage').classList.contains('rage');if(!lights.length&&!raging&&bgA<(lowFx?1/8:1/12))return;if(raging&&!lights.length&&bgA<1/24)return;bgA=0;
  if(bg.width!==bgStatic.width||bg.height!==bgStatic.height){bg.width=bgStatic.width;bg.height=bgStatic.height}
  const x=bg.getContext('2d'),sx=bgStatic.scx,sy=bgStatic.scy;x.imageSmoothingEnabled=false;x.drawImage(bgStatic,0,0);
  if(!bgStatic.noFlame){const fl=.85+.15*Math.sin(bgT*11)+.08*Math.sin(bgT*23.7),gr=x.createRadialGradient(sx,sy-12,1,sx,sy-12,40*fl*(bgStatic.glowR||1));
  gr.addColorStop(0,'rgba(255,170,80,.35)');gr.addColorStop(1,'rgba(255,120,40,0)');x.globalCompositeOperation='lighter';x.fillStyle=gr;x.fillRect(sx-45,sy-57,90,90);x.globalCompositeOperation='source-over';
  for(const[i,dx]of(bgStatic.oneFlame?[[1,0]]:[[0,-5],[1,0],[2,5]])){const top=sy-1-(dx?6:9),h=2+((Math.sin(bgT*9+i*2)>0)?1:0),sw=Math.sin(bgT*6+i)>.6?1:0;
    x.fillStyle='#c24a44';x.fillRect(dx+sx+sw,top-h-1,1,h+1);x.fillStyle='#fff2c4';x.fillRect(dx+sx,top-h,1,h)}}
  // dust motes drifting in the window light
  const n=lowFx||bgStatic.noMotes?0:12;if(motes.length>n)motes.length=n;while(motes.length<n)motes.push({x:(bgStatic.motes?bgStatic.motes[0]+Math.random()*(bgStatic.motes[1]-bgStatic.motes[0]):100+Math.random()*56),y:Math.random()*bg.height,v:2+Math.random()*3});
  x.fillStyle='rgba(244,236,220,.5)';for(const m of motes){m.y+=m.v*1/12;m.x+=Math.sin(bgT+m.v)*.15;if(m.y>bg.height)m.y=0;x.fillRect(Math.round(m.x),Math.round(m.y),1,1)}
  // August's '???' aura: teal and violet motes rising around him, more as his bar fills (here at 12 fps, not on the fx layer)
  const ak=typeof auraK!=='undefined'?auraK:0,na=lowFx||ak<.2?0:Math.round(6+16*ak);if(aura.length>na)aura.length=na;
  while(aura.length<na)aura.push({x:BGW/2+(Math.random()-.5)*110,y:bg.height*(.45+.55*Math.random()),v:3+Math.random()*5,c:Math.random()<.55});
  for(const m of aura){m.y-=m.v*(1+ak)/12;m.x+=Math.sin(bgT*1.7+m.v)*.2;if(m.y<bg.height*.2){m.y=bg.height;m.x=BGW/2+(Math.random()-.5)*110}
    x.fillStyle=m.c?'rgba(58,192,176,.75)':'rgba(154,114,196,.7)';x.fillRect(Math.round(m.x),Math.round(m.y),1,1+(ak>.6&&m.v>6?1:0))}
  if(lights.length||raging){const W=bg.width,H=bg.height;x.globalCompositeOperation='lighter';
    const glow=(col,cx,cy,r,a)=>{const v=parseInt(col.slice(1),16),c=`${v>>16},${(v>>8)&255},${v&255}`,g=x.createRadialGradient(cx,cy,0,cx,cy,r);
      g.addColorStop(0,`rgba(${c},${a.toFixed(3)})`);g.addColorStop(.45,`rgba(${c},${(a*.45).toFixed(3)})`);g.addColorStop(1,`rgba(${c},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
    if(raging)glow('#c24a44',W/2,H*1.08,W*.75,.16+.08*Math.sin(bgT*2.4));
    for(const L of lights){const k=L.t/L.dur,a=L.a*(k<.12?k/.12:1-(k-.12)/.88)**1.4;glow(L.col,L.x*W,L.y*H,L.r*W*(1+.15*k),a)}
    x.globalCompositeOperation='source-over'}
  if(window.HD&&HD.bake)HD.bake(x)};  // the static HD-2D light is drawn into the backdrop, not stacked as its own layer (overdraw)
let aura=[];
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(typeof foe!=='undefined'&&foe){bgStatic=backdropV2(foe);drawBackdrop(1)}},200)});
})();
