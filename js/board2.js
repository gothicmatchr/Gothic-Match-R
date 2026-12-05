// Gothic Match R: I Remember Your Name V2 art: board and gems (active only with ?art=v2, see palette.js).
// Gems are 28 px faceted jewels in the master palette (same pixel size as the enemy: one gem pixel is about
// 1.5 CSS px), keeping the six silhouettes so the board reads without colour. Special gems are shaded pixel orbs.
// The board is carved stone with gold studs, and panels get a gold 9-slice frame (CSS var --frame).
// gem skins (Jamil 5 Dec: secrets for the store page): a secret unlocks an alternate gem sheet, Options > Gems switches it.
// Unlocks are permanent, in their own key (gothicmatchr-skins), so a new journey keeps them. Same 9-gem layout as img/gems.png.
const GEMSKINS={classic:{n:'Classic',src:'img/gems_classic.png',free:1,lift:1,core:'red'},  // the pre-5 Dec set, always free (Jamil)
  cathedral:{n:'Cathedral',src:'img/gems_cathedral.png',glint:1,from:'Miguel'}};  // GPT 5 Dec, hues swapped to each kind's colour (import_gems.py --swap)
const Skins=(()=>{const K='gothicmatchr-skins';let s;try{s=JSON.parse(localStorage.getItem(K))}catch(e){}if(!s||typeof s!=='object')s={};
  s.own=Array.isArray(s.own)?s.own.map(k=>k==='reliquary'?'cathedral':k).filter(k=>GEMSKINS[k]):[];if(s.on==='reliquary')s.on='cathedral';const has=k=>!!GEMSKINS[k]&&(GEMSKINS[k].free||s.own.includes(k));if(!has(s.on))s.on='';const save=()=>{try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}};
  return{list:()=>Object.keys(GEMSKINS),own:has,get on(){return s.on},
    unlock(k){if(!GEMSKINS[k]||GEMSKINS[k].free||s.own.includes(k))return false;s.own.push(k);save();return true},
    use(k){s.on=has(k)?k:'';save();if(window.loadGems)loadGems()}}})();
(()=>{if(!ART2)return;
const GS=28,LX=-.62,LY=-.78,R_=RAMPS;
const hexv=h=>{const v=parseInt(h.slice(1),16);return[v>>16,(v>>8)&255,v&255]};
// gem ramps, dark -> light (all palette colours)
const GR=[R_.obsidian,R_.sapphire,R_.emerald,R_.gold,R_.amethyst,R_.garnet];
// match-burst and dust colours follow the new gems: [light, mid, dark]
COLORS[0]=['#c24a44','#4a1018','#1e060a'];COLORS[1]=['#b0d0f8','#3e6ed0','#1a2a6e'];COLORS[2]=['#b8ecc4','#34a05a','#124a2c'];
COLORS[3]=['#e8d08a','#c9a24a','#6b4e1e'];COLORS[4]=['#dcc4f8','#8048c4','#34145e'];COLORS[5]=['#fcd0e0','#d84a80','#6e1438'];
function canvas(){const c=document.createElement('canvas');c.width=c.height=GS;return c}
// snap every pixel to the nearest colour of a small set, hard alpha, then a selective outline
function finish(c,set,outlineCol){const x=c.getContext('2d'),im=x.getImageData(0,0,GS,GS),d=im.data,on=new Uint8Array(GS*GS),S=set.map(hexv);
  for(let i=0;i<GS*GS;i++){if(d[i*4+3]<128){d[i*4+3]=0;continue}on[i]=1;let b=0,bd=1e9;
    for(let k=0;k<S.length;k++){const dr=d[i*4]-S[k][0],dg=d[i*4+1]-S[k][1],db=d[i*4+2]-S[k][2],dd=dr*dr*2+dg*dg*4+db*db*3;if(dd<bd){bd=dd;b=k}}
    d[i*4]=S[b][0];d[i*4+1]=S[b][1];d[i*4+2]=S[b][2];d[i*4+3]=255}
  if(outlineCol){const o=hexv(outlineCol);for(let i=0;i<GS*GS;i++){if(on[i])continue;const X=i%GS,Y=(i-X)/GS;
    if((X>0&&on[i-1])||(X<GS-1&&on[i+1])||(Y>0&&on[i-GS])||(Y<GS-1&&on[i+GS])){d[i*4]=o[0];d[i*4+1]=o[1];d[i*4+2]=o[2];d[i*4+3]=255}}}
  x.putImageData(im,0,0);return c}
const px=(x,X,Y,col)=>{x.fillStyle=col;x.fillRect(X,Y,1,1)};
// faceted jewel: outer outline O, inner table T; each crown facet shaded by how its edge faces the light
function jewel(t,O,K){const c=canvas(),x=c.getContext('2d'),ramp=GR[t],n=ramp.length,cx=O.reduce((a,p)=>a+p[0],0)/O.length,cy=O.reduce((a,p)=>a+p[1],0)/O.length;
  const T=O.map(([a,b])=>[cx+(a-cx)*K,cy+(b-cy)*K]),mid=(n-1)*.5,span=(n-1)*.55,col=v=>ramp[Math.max(0,Math.min(n-1,Math.round(v)))];
  for(let i=0;i<O.length;i++){const j=(i+1)%O.length,ex=O[j][0]-O[i][0],ey=O[j][1]-O[i][1],l=Math.hypot(ex,ey)||1,nx=ey/l,ny=-ex/l;
    let s=nx*LX+ny*LY;const mx=(O[i][0]+O[j][0])/2-cx,my=(O[i][1]+O[j][1])/2-cy;if(nx*mx+ny*my<0)s=-s;  // outward normal
    x.fillStyle=col(mid+s*span);x.beginPath();x.moveTo(...O[i]);x.lineTo(...O[j]);x.lineTo(...T[j]);x.lineTo(...T[i]);x.closePath();x.fill()}
  // table: lit upper-left half, deeper lower-right half
  x.save();x.beginPath();T.forEach((p,k)=>x[k?'lineTo':'moveTo'](...p));x.closePath();x.clip();
  x.fillStyle=col(mid+.6);x.fillRect(0,0,GS,GS);x.fillStyle=col(mid-1.2);x.beginPath();x.moveTo(cx+14,cy-14);x.lineTo(cx+14,cy+14);x.lineTo(cx-14,cy+14);x.closePath();x.fill();
  x.fillStyle=col(mid-.3);x.beginPath();x.moveTo(cx+14,cy-14);x.lineTo(cx-14,cy+14);x.lineTo(cx-11,cy+14);x.lineTo(cx+14,cy-11);x.closePath();x.fill();x.restore();
  finish(c,ramp,t===0?R_.oxblood[2]:ramp[0]);
  // catch-light along the table's upper-left edges, then a four-point sparkle (not on the matte enemy gem)
  if(t!==0){const im=x.getImageData(0,0,GS,GS).data,tb=col(mid+.6),tv=parseInt(tb.slice(1),16);
    for(let Y=1;Y<GS-1;Y++)for(let X=1;X<GS-1;X++){const i=(Y*GS+X)*4;if(((im[i]<<16)|(im[i+1]<<8)|im[i+2])!==tv)continue;
      const j=((Y-1)*GS+X)*4,k=(Y*GS+X-1)*4;if((((im[j]<<16)|(im[j+1]<<8)|im[j+2])!==tv)||(((im[k]<<16)|(im[k+1]<<8)|im[k+2])!==tv))px(x,X,Y,ramp[n-2])}
    const tx=Math.round(Math.min(...T.map(p=>p[0]))+2.5),ty=Math.round(Math.min(...T.map(p=>p[1]))+2.5);
    px(x,tx,ty,ramp[n-1]);px(x,tx+1,ty,ramp[n-2]);px(x,tx-1,ty,ramp[n-2]);px(x,tx,ty+1,ramp[n-2]);px(x,tx,ty-1,ramp[n-2])}
  return c}
function enemyGem(){const O=[[14,1],[27,14],[14,27],[1,14]],c=jewel(0,O,.55),x=c.getContext('2d');
  // a dull oxblood heart: the enemy's gem looks like a hole with something red inside
  for(let Y=9;Y<=18;Y++)for(let X=9;X<=18;X++){const d=Math.abs(X-13.5)+Math.abs(Y-13.5);if(d>4.6)continue;
    px(x,X,Y,R_.oxblood[d<1.2?5:d<2.4?4:d<3.6?3:2])}
  px(x,12,12,R_.oxblood[6]);
  px(x,9,9,R_.obsidian[5]);return c}
function coin(){const c=canvas(),x=c.getContext('2d'),G=R_.gold,cx=13.5,cy=13.5;
  for(let Y=0;Y<GS;Y++)for(let X=0;X<GS;X++){const dx=X-cx,dy=Y-cy,r=Math.hypot(dx,dy);if(r>13)continue;
    const face=(dx*LX+dy*LY)/(r||1);let k;
    if(r>10.6){k=3+face*2;const a=Math.atan2(dy,dx);if(Math.abs(Math.sin(a*12))<.25&&r<12)k-=1}  // milled rim
    else if(r>9.6)k=3-face*1.5;  // inner bevel, lit on the far side
    else k=4+((dx+dy)<-4?1:(dx+dy)>6?-1:0);
    px(x,X,Y,G[Math.max(1,Math.min(6,Math.round(k)))])}
  // embossed crown
  const M=new Set(),add=(X,Y)=>M.add(X+','+Y);
  for(let X=8;X<=19;X++)for(let Y=15;Y<=18;Y++)add(X,Y);
  for(const[px0,top]of[[8,9],[13,8],[14,8],[19,9]])for(let Y=top;Y<15;Y++){add(px0,Y);if(px0===13||px0===14){}else add(px0+(px0<13?1:-1),Y+1)}
  for(let Y=11;Y<15;Y++){add(10,Y+1);add(17,Y+1);add(11,Y+1);add(16,Y+1)}for(let X=12;X<=15;X++)for(let Y=10;Y<15;Y++)add(X,Y);
  M.forEach(k=>{const[X,Y]=k.split(',').map(Number),ul=!M.has((X-1)+','+(Y-1))||!M.has(X+','+(Y-1))||!M.has((X-1)+','+Y),dr=!M.has((X+1)+','+(Y+1))||!M.has(X+','+(Y+1))||!M.has((X+1)+','+Y);
    px(x,X,Y,ul&&!dr?G[6]:dr&&!ul?G[2]:G[5])});
  for(const[a,b]of[[8,8],[13,7],[14,7],[19,8]])px(x,a,b,R_.oxblood[5]);  // garnet tips
  for(let X=9;X<=18;X+=3)px(x,X,17,G[2]);
  finish(c,[...G,R_.oxblood[5]],G[0]);px(x,6,6,G[6]);px(x,7,5,G[6]);px(x,5,7,G[5]);return c}
// shaded sphere for special gems, with an optional dithered aura ring
function orb(ramp,aura){const c=canvas(),x=c.getContext('2d'),n=ramp.length,cx=13.5,cy=13.5,R=10.5,L=[-.48,-.6,.64];
  for(let Y=0;Y<GS;Y++)for(let X=0;X<GS;X++){const dx=(X-cx)/R,dy=(Y-cy)/R,rr=dx*dx+dy*dy;
    if(rr>1){const r=Math.sqrt(rr)*R;if(aura&&r<R+2&&((X&1)&&(Y&1)))px(x,X,Y,aura);continue}
    const dz=Math.sqrt(1-rr),l=dx*L[0]+dy*L[1]+dz*L[2],k=(l*.5+.5)*(n-1)+(((X+Y)&1)?.18:-.18);px(x,X,Y,ramp[Math.max(0,Math.min(n-1,Math.round(k)))])}
  return c}
function special(t){let c;const x=()=>c.getContext('2d');
  if(t===SP||t===9){  // Cleave: a greatsword hung down a dark steel orb, its garnet pommel a raised button (t 9: the pommel pressed in),
    // a crack running from the tip and the pommel to the orb's edges: the cleave splits the whole column
    const P=t===9;c=orb([R_.obsidian[1],R_.obsidian[2],R_.silver[0],R_.silver[1],R_.silver[2],R_.silver[3]],R_.gold[4]);const k=x(),S=R_.silver,G=R_.gold,Gr=R_.garnet;
    for(const[X,Y]of[[13,1],[14,2],[13,3],[14,24],[13,25],[14,26],[15,25]])px(k,X,Y,R_.moon[3]);
    for(let Y=12;Y<=23;Y++){const w=Y>=21?(Y===23?0:1):2;for(let X=14-w;X<=13+w;X++)px(k,X,Y,X<13?S[6]:X===13?S[5]:X===14?S[4]:S[2])}  // blade, lit left, dark right
    for(let Y=13;Y<=20;Y++)px(k,13,Y,S[3]);                                                    // fuller down the middle
    for(let X=8;X<=19;X++){px(k,X,11,X<12?G[6]:G[4]);px(k,X,12,G[2])}px(k,8,12,G[4]);px(k,19,12,G[1]); // crossguard
    for(let Y=8;Y<=10;Y++){px(k,13,Y,R_.leather[4]);px(k,14,Y,R_.leather[2])}                    // grip
    const cy=P?6.5:5.5;  // pommel: up and lit from the top left, or pressed a pixel in, its light turned over
    for(let Y=2;Y<=9;Y++)for(let X=10;X<=17;X++){const dx=X+.5-14,dy=Y+.5-cy,r=Math.hypot(dx,dy);if(r>3.2)continue;
      if(r>2.3){px(k,X,Y,(dx+dy<0)!==P?G[5]:G[2]);continue}
      const l=(-dx-dy)*(P?-1:1);px(k,X,Y,P?(l>1?Gr[3]:l>-1?Gr[2]:Gr[1]):(l>1.2?Gr[5]:l>-.6?Gr[3]:Gr[2]))}
    if(!P){px(k,12,4,Gr[6]);px(k,13,4,Gr[5])}
    px(k,8,8,S[6])}
  else if(t===SL){c=orb([R_.verdigris[1],R_.verdigris[2],R_.verdigris[3],R_.verdigris[4],R_.moon[2],R_.moon[3]],R_.verdigris[3]);const k=x();
    for(const oy of[-3,3])for(let i=-5;i<=5;i++){const Y=13+oy+Math.abs(i)-2;px(k,13+i,Y,R_.moon[3]);px(k,13+i,Y+1,R_.moon[3]);px(k,13+i,Y+2,R_.verdigris[1])}
    px(k,8,8,R_.moon[3])}
  else{  // Crush: a dark iron roundel with a crimson rim and a big warhammer across it, head up and to the right
    c=orb([R_.obsidian[1],R_.obsidian[2],R_.obsidian[3],R_.obsidian[4],R_.silver[2],R_.silver[3]],R_.oxblood[4]);const k=x();
    for(let a=0;a<96;a++){const t2=a/96*Math.PI*2;for(const rr of[10.5,11.4]){const X=Math.round(13.5+Math.cos(t2)*rr),Y=Math.round(13.5+Math.sin(t2)*rr);px(k,X,Y,rr>11?R_.oxblood[2]:R_.oxblood[4])}}
    // haft: three pixels wide, pale ash wood with a dark edge, gold band near the grip
    for(let i=0;i<15;i++){const X=5+i,Y=22-i;px(k,X,Y,R_.leather[5]);px(k,X+1,Y,R_.leather[4]);px(k,X,Y+1,R_.leather[4]);px(k,X+1,Y+1,R_.leather[2])}
    for(const[a,b]of[[8,19],[9,19],[8,20],[9,18],[10,18]])px(k,a,b,R_.gold[5]);
    // head: a big steel block set across the haft (lit face, dark underside, gold collar), back spike
    for(let Y=0;Y<GS;Y++)for(let X=0;X<GS;X++){const dx=X+.5-17.5,dy=Y+.5-10.5,u=(dx-dy)/1.414,v=(dx+dy)/1.414;
      if(Math.abs(u)<=3.6&&Math.abs(v)<=7.6)px(k,X,Y,u<-2.2?R_.silver[6]:u>2.4?R_.silver[2]:v<-5.4?R_.silver[5]:v>5.6?R_.silver[3]:R_.silver[4]);
      else if(Math.abs(v)<=1.1&&u>3.6&&u<4.8)px(k,X,Y,R_.gold[4])}
    px(k,17,10,R_.oxblood[5]);px(k,18,11,R_.oxblood[4])}
  return finish(c,[...R_.gold,...R_.verdigris,...R_.moon,...R_.silver,...R_.oxblood,...R_.leather,...R_.garnet],R_.obsidian[0])}
const sh=s=>s.map(([a,b])=>[a*GS/24,b*GS/24]);
const SHAPES={1:sh([[3,2],[12,1],[21,2],[21.5,11],[18,18],[12,23],[6,18],[2.5,11]]),
  2:sh([[8,1],[16,1],[16,8],[23,8],[23,16],[16,16],[16,23],[8,23],[8,16],[1,16],[1,8],[8,8]]),
  4:sh([[4,1],[20,1],[23,4],[23,20],[20,23],[4,23],[1,20],[1,4]]),
  5:[...Array(10)].map((_,k)=>{const a=-Math.PI/2+Math.PI/5*k,r=k%2?6:13.4;return[14+r*Math.cos(a),14.9+r*Math.sin(a)]})};
// gem 5 in V2: a garnet glass goblet with dark wine and a thin gold rim (replaces the star, which read poorly).
// Glass, not gold, so it never looks like the gold chalice buckets; it is still called the Star gem in the code.
GEMS[5].n='Goblet';GEMS[5].atk='Goblet blast';
function goblet(){const c=canvas(),x=c.getContext('2d'),Gr=R_.garnet,G=R_.gold,px2=(X,Y,col)=>{x.fillStyle=col;x.fillRect(X,Y,1,1)};
  // bowl: wide at the rim, rounding in to the stem; lit on the left, deep on the right
  for(let Y=3;Y<=16;Y++){const t=(Y-3)/13,hw=10.5*Math.sqrt(1-t*t*.82);for(let X=Math.round(13.5-hw);X<=Math.round(13.5+hw);X++){
    const u=(X-13.5)/(hw||1);let k=u<-.55?4:u<-.15?3:u<.45?2:1;if(Y>=7)k=Math.max(0,k-1);  // wine below the surface line is darker
    px2(X,Y,Gr[k])}}
  for(let X=5;X<=22;X++)px2(X,7,X<10?Gr[4]:Gr[3]);                                    // the wine's surface
  for(let X=4;X<=23;X++){px2(X,3,G[X<9?5:4]);}px2(4,4,G[3]);px2(23,4,G[2]);           // thin gold rim
  for(let Y=8;Y<=13;Y++)px2(7+Math.round((Y-8)*.4),Y,Gr[5]);px2(8,5,Gr[6]);px2(9,5,Gr[5]);  // glass highlight down the near side
  // stem with a gold knot, and a round foot
  for(let Y=17;Y<=21;Y++){px2(13,Y,Gr[3]);px2(14,Y,Gr[1])}px2(12,19,G[4]);px2(13,19,G[5]);px2(14,19,G[3]);px2(15,19,G[2]);
  for(let X=7;X<=20;X++){px2(X,22,X<12?Gr[3]:Gr[2]);px2(X,23,X<11?Gr[2]:Gr[1])}for(let X=9;X<=18;X++)px2(X,21,Gr[2]);
  for(let X=6;X<=21;X++)px2(X,24,G[X<10?4:3]);                                        // gilded foot rim
  finish(c,[...Gr,...G],Gr[0]);return c}
const cache={};window.CLEAVE_P=1;
// imported gem sheet (Jamil's Gemini test): ?gems=img swaps in img/gems.png (9 gems of 28x28 art px, tools/art/import_gems.py);
// without it, or until it loads, the code-drawn gems below are used. The pressed cleave frame reuses the imported cleave.
window.loadGems=function(){if(GEMIMG)GEMIMG.src=(Skins.on?GEMSKINS[Skins.on].src:'img/gems.png')+'?v=dev'}
const GEMIMG=!/[?&]classic/.test(location.search)?new Image():null;  // imported gems are the default; ?classic = code-drawn
if(GEMIMG){GEMIMG.onload=()=>{for(const k in cache)delete cache[k];try{resize();for(let t=0;t<6;t++)icons[t]=gemCanvas(t,64).toDataURL();
  document.querySelectorAll('#gauges .g').forEach((g,j)=>g.querySelectorAll('img').forEach(im=>im.src=icons[ATK[j]]))}catch(e){}};GEMIMG.onerror=()=>{if(Skins.on)GEMIMG.src='img/gems.png?v=dev'};loadGems()}  // a skin sheet that fails to load falls back to the classic gems  // V2 has a pressed-pommel cleave frame (gemArt(9))
// the Diamond (enemy gem) on the dark board (Jamil, Royal Match study): its obsidian body lifted a step, a pale silver rim
// lit top-left, then a black outline outside it, so it never reads as an empty tile. ?gems=old keeps it as painted.
// 5 Dec (Jamil: "blacker"): the gothic set's Diamond has its own iron rim, so it is drawn as painted; the lift stays for older sheets (LIFT_DIA).
const LIFT_DIA=()=>!!(Skins.on&&GEMSKINS[Skins.on].lift);  // the Classic sheet keeps it
function liftDiamond(c){if(!LIFT_DIA()||/[?&]gems=old/.test(location.search))return c;const x=c.getContext('2d'),im=x.getImageData(0,0,GS,GS),d=im.data,O=R_.obsidian,UP={};
  for(let i=1;i<O.length;i++)UP[O[i-1]]=O[i];UP[O[O.length-1]]=R_.silver[3];const hx=i=>'#'+((d[i]<<16)|(d[i+1]<<8)|d[i+2]).toString(16).padStart(6,'0'),on=i=>i>=0&&i<GS*GS&&d[i*4+3]>0,set=(i,h)=>{const v=parseInt(h.slice(1),16);d[i*4]=v>>16;d[i*4+1]=(v>>8)&255;d[i*4+2]=v&255;d[i*4+3]=255};
  const was=[...Array(GS*GS)].map((_,i)=>on(i));
  for(let i=0;i<GS*GS;i++){if(!was[i])continue;const X=i%GS,Y=(i-X)/GS,edge=!(X>0&&was[i-1])||!(X<GS-1&&was[i+1])||!(Y>0&&was[i-GS])||!(Y<GS-1&&was[i+GS]);
    if(edge)set(i,X+Y<GS?R_.silver[4]:O[5]);else{const h=hx(i*4);if(UP[h])set(i,UP[h])}}
  for(let i=0;i<GS*GS;i++){if(was[i])continue;const X=i%GS,Y=(i-X)/GS;if((X>0&&was[i-1])||(X<GS-1&&was[i+1])||(Y>0&&was[i-GS])||(Y<GS-1&&was[i+GS]))set(i,O[0])}
  x.putImageData(im,0,0);return c}
gemArt=function(t){if(cache[t])return cache[t];let c;
  if(GEMIMG&&GEMIMG.complete&&GEMIMG.naturalWidth&&t<=9){c=canvas();c.getContext('2d').drawImage(GEMIMG,(t===9?6:t)*GS,0,GS,GS,0,0,GS,GS);return cache[t]=t===0?liftDiamond(c):c}
  if(t>=SP)c=special(t);else if(t===0)c=enemyGem();else if(t===3)c=coin();else if(t===5)c=goblet();else c=jewel(t,SHAPES[t],t===2?.48:.56);
  return cache[t]=c};
gemCanvas=function(t,px){const o=document.createElement('canvas');o.width=o.height=px;const x=o.getContext('2d');x.imageSmoothingEnabled=false;
  const old=/[?&]gems=old/.test(location.search),g=Math.round(px*(t===0?-.02:old?.05:.015)),w=px-2*g,a=gemArt(t);
  if(!old&&px>=32){const u=Math.max(1,Math.round(w/GS)),sh=document.createElement('canvas');sh.width=sh.height=w;const k=sh.getContext('2d');k.imageSmoothingEnabled=false;  // a hard drop shadow one art pixel down-right (Jamil, Royal Match study): grounds the gem, no blur
    k.drawImage(a,0,0,w,w);k.globalCompositeOperation='source-in';k.fillStyle='#0a080c';k.fillRect(0,0,w,w);x.globalAlpha=.6;x.drawImage(sh,g+u,g+u);x.globalAlpha=1}
  x.drawImage(a,g,g,w,w);return o};  // Diamonds drawn a touch larger (Jamil); bigger gems, smaller margin (Jamil, 30 Nov 2026); ?gems=old = the old size
/* ---------- board: one continuous surface, no slab under each gem ----------
   (Jamil: the black carved slabs were hard on the eye and boxed every gem in.) A muted dusk-violet stone with a gothic
   ogee trellis that ignores the cell grid, small quatrefoils where its lines cross, a dim gold thread in a few of them,
   and a dithered darkening toward the rim. Palette colours only. */
const CT=30,tiles={};
// one surface per stretch of the route (Jamil 4 Dec): grain, not pattern, all at one brightness so the gems read the same on each
const BOARD_KIND={Isolde:'cave',Aisling:'cave',August3:'glass',Zabulon:'cath'};
function makeBoard(kind){const W=CT*N,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext("2d"),P=Object.assign({},RAMPS,SCENE_RAMPS);
  const px=(X,Y,col)=>{X=Math.round(X);Y=Math.round(Y);if(X>=0&&Y>=0&&X<W&&Y<W){x.fillStyle=col;x.fillRect(X,Y,1,1)}};
  let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  const O=P.obsidian,G=P.gold,R={stone:O,cave:[O[0],O[1],O[2],P.verdigris[0],P.verdigris[1],P.verdigris[2]],
    glass:[O[0],O[0],O[1],O[2],O[3],O[4]],cath:[O[0],O[1],P.crimson[0],P.crimson[1],P.crimson[2],P.crimson[3]]}[kind];
  x.fillStyle=R[3];x.fillRect(0,0,W,W);
  for(let Y=0;Y<W;Y++)for(let X=0;X<W;X++){const d=Math.hypot(X-W/2,Y-W/2)/(W*.71),t=B[Y&3][X&3]/16;
    if(d<.42&&t<(.42-d)*1.6)px(X,Y,R[4]);else if(d>.62&&t<(d-.62)*2.4)px(X,Y,kind==='cath'&&d>.8&&t<(d-.8)*2?P.crimson[3]:d>.86&&t<(d-.86)*3?R[1]:R[2])}  // the cathedral's rim warms (embers), the others darken
  if(kind==='stone'){  // dusk-violet stone grain: speckle one tone either side, a few faint violet flecks, short chisel marks
    for(let i=0;i<2400;i++)px(rnd()*W,rnd()*W,rnd()<.55?R[2]:R[4]);
    for(let i=0;i<60;i++)px(rnd()*W,rnd()*W,P.violet[2]);
    for(let i=0;i<70;i++){const X=rnd()*W,Y=rnd()*W,L=2+rnd()*5,d=rnd()<.5?1:-1;for(let t=0;t<L;t++)px(X+t,Y+d*t*.5,R[2])}}
  if(kind==='cave'){  // wet sea-stone grain: soft horizontal water-laid grain, sparse pale seeps
    for(let i=0;i<2000;i++)px(rnd()*W,rnd()*W,rnd()<.55?R[2]:R[4]);
    for(let i=0;i<120;i++){const X=rnd()*W,Y=rnd()*W,L=6+rnd()*16;for(let t=0;t<L;t++)px(X+t,Y+Math.round(Math.sin((X+t)/9)*.7),R[2])}
    for(let i=0;i<24;i++)px(rnd()*W,rnd()*W,P.verdigris[2])}
  if(kind==='glass'){  // grain, not pattern (Jamil): faint long streaks one tone up, as in polished black glass, and a rare dull gold fleck
    for(let i=0;i<170;i++){const X=rnd()*W,Y=rnd()*W,L=4+rnd()*14,a=.35+rnd()*.15;for(let t=0;t<L;t++)px(X+t*Math.cos(a),Y+t*Math.sin(a),R[4])}
    for(let i=0;i<900;i++)px(rnd()*W,rnd()*W,rnd()<.5?R[2]:R[4]);
    for(let i=0;i<14;i++)px(rnd()*W,rnd()*W,G[1])}
  if(kind==='cath'){  // stone grain: speckle one tone either side and short broken strata, no shapes
    for(let i=0;i<2600;i++)px(rnd()*W,rnd()*W,rnd()<.55?R[2]:R[4]);
    for(let i=0;i<90;i++){const X=rnd()*W,Y=rnd()*W,L=3+rnd()*8;for(let t=0;t<L;t++)px(X+t,Y+Math.round(Math.sin(t/3)*.6),R[2])}}
  return c}
window.boardTile=function(){const k=(typeof foe!=='undefined'&&foe&&BOARD_KIND[foe.key])||'stone';return tiles[k]||(tiles[k]=makeBoard(k))};
/* ---------- gold 9-slice frame ---------- */
{const F=18,c=document.createElement('canvas');c.width=c.height=F;const x=c.getContext('2d'),G=R_.gold,O=R_.obsidian,f=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  // rings from outside in: dark edge, gold band with light top-left / shadow bottom-right, dark gap, thin gold line
  const ring=(i,tl,br)=>{f(tl,i,i,F-2*i,1);f(tl,i,i,1,F-2*i);f(br,i,F-1-i,F-2*i,1);f(br,F-1-i,i,1,F-2*i)};
  ring(0,O[0],O[0]);ring(1,G[5],G[2]);ring(2,G[4],G[3]);ring(3,G[3],G[2]);ring(4,O[0],O[0]);ring(5,G[2],G[1]);
  // corner ornaments: small gold diamond studs with a garnet
  for(const[a,b]of[[0,0],[F-6,0],[0,F-6],[F-6,F-6]]){f(O[0],a,b,6,6);f(G[3],a+1,b+1,4,4);f(G[5],a+1,b+1,3,1);f(G[5],a+1,b+1,1,3);f(G[1],a+4,b+2,1,3);f(R_.oxblood[4],a+2,b+2,2,2);f(R_.oxblood[6],a+2,b+2,1,1)}
  document.documentElement.style.setProperty('--frame','url('+c.toDataURL()+')')}
/* ---------- pixel versions of the live-drawn effects ---------- */
// art pixel size in CSS px: the board is N*30 art pixels wide, so one art pixel is cell/30
const artPx=()=>typeof cell!=='undefined'&&cell?cell/30:1.6;
let pxC=null,pxX=null;
// Draw a vector shape at art resolution, snap it to the palette, outline it, then scale it up crisply.
// fn(c) draws in the target's own coordinates; (x0,y0,w,h) is the area it may cover.
function pixelDraw(ctx,x0,y0,w,h,alpha,fn){const u=artPx(),W=Math.max(1,Math.ceil(w/u)+2),H=Math.max(1,Math.ceil(h/u)+2),ox=Math.floor(x0/u)-1,oy=Math.floor(y0/u)-1;
  if(!pxC){pxC=document.createElement('canvas');pxX=pxC.getContext('2d',{willReadFrequently:true})}
  if(pxC.width<W||pxC.height<H){pxC.width=Math.max(W,pxC.width);pxC.height=Math.max(H,pxC.height)}
  const x=pxX;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,pxC.width,pxC.height);x.globalAlpha=1;x.setTransform(1/u,0,0,1/u,-ox,-oy);fn(x);x.setTransform(1,0,0,1,0,0);
  const im=x.getImageData(0,0,W,H),d=im.data,on=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++){if(d[i*4+3]<100){d[i*4+3]=0;continue}on[i]=1;const p=PAL[nearestPal(d[i*4],d[i*4+1],d[i*4+2])];d[i*4]=p.r;d[i*4+1]=p.g;d[i*4+2]=p.b;d[i*4+3]=255}
  for(let i=0;i<W*H;i++){if(on[i])continue;const X=i%W;if((X>0&&on[i-1])||(X<W-1&&on[i+1])||(i>=W&&on[i-W])||(i<W*H-W&&on[i+W])){d[i*4]=10;d[i*4+1]=8;d[i*4+2]=12;d[i*4+3]=255}}
  x.putImageData(im,0,0);const ga=ctx.globalAlpha,sm=ctx.imageSmoothingEnabled;ctx.imageSmoothingEnabled=false;ctx.globalAlpha=ga*alpha;
  ctx.drawImage(pxC,0,0,W,H,ox*u,oy*u,W*u,H*u);ctx.globalAlpha=ga;ctx.imageSmoothingEnabled=sm}
const nearMap=new Map();
function nearestPal(r,g,b){const k=(r<<16)|(g<<8)|b;let v=nearMap.get(k);if(v!==undefined)return v;let best=0,bd=1e9;
  for(let i=0;i<PAL.length;i++){const p=PAL[i];if(ENEMY_ONLY[p.ramp])continue;const dr=r-p.r,dg=g-p.g,db=b-p.b,dd=dr*dr*2+dg*dg*4+db*db*3;if(dd<bd){bd=dd;best=i}}nearMap.set(k,best);return best}
// match-burst sparkle: a four-point star built from whole art pixels (no rotation), shrinking as it fades
window.pxGlint=function(ctx,cx,cy,L,a,cl){const u=cl/30,n=Math.max(2,Math.round(L/u*.7)),X=Math.round(cx/u)*u,Y=Math.round(cy/u)*u,ga=ctx.globalAlpha;
  ctx.globalAlpha=a;ctx.fillStyle='#fff6e0';ctx.fillRect(X-n*u,Y,(2*n+1)*u,u);ctx.fillRect(X,Y-n*u,u,(2*n+1)*u);
  const m=Math.max(1,Math.round(n/3));ctx.fillRect(X-m*u,Y-u,(2*m+1)*u,u*3);ctx.fillRect(X-u,Y-m*u,u*3,(2*m+1)*u);
  ctx.fillStyle='#e8d08a';const dg=Math.max(1,Math.round(n/2));for(const[sx,sy]of[[-1,-1],[1,-1],[-1,1],[1,1]])ctx.fillRect(X+sx*dg*u,Y+sy*dg*u,u,u);
  ctx.globalAlpha=ga};
// the warhammer swing (same arc and timing as before), drawn at art resolution
function hammerVec(c,h){const k=Math.min(1,h.t/.28),e=k*k*k,L=cell*2.4,a=.6+(-Math.PI/2-.6)*e;
  c.save();c.translate(h.x+L,h.y);c.rotate(a);
  c.fillStyle='#2a1a12';c.fillRect(-cell*.13,-L-2,cell*.26,L+4);c.fillStyle='#6e4a30';c.fillRect(-cell*.09,-L,cell*.18,L);c.fillStyle='#9a6a44';c.fillRect(-cell*.09,-L,cell*.05,L);
  c.fillStyle='#c9a24a';c.fillRect(-cell*.11,-cell*.5,cell*.22,cell*.12);c.fillRect(-cell*.11,-L*.55,cell*.22,cell*.1);
  const hx=-cell*.75,hy=-L-cell*.45;c.fillStyle='#1c1e26';c.fillRect(hx-2,hy-2,cell*1.5+4,cell*.9+4);
  c.fillStyle='#9aa2ae';c.fillRect(hx,hy,cell*1.5,cell*.9);c.fillStyle='#eceef2';c.fillRect(hx,hy,cell*1.5,cell*.18);c.fillStyle='#4a505e';c.fillRect(hx,hy+cell*.68,cell*1.5,cell*.22);
  c.fillStyle='#9aa2ae';c.beginPath();c.moveTo(hx+cell*1.5,hy+cell*.2);c.lineTo(hx+cell*1.95,hy+cell*.45);c.lineTo(hx+cell*1.5,hy+cell*.7);c.fill();
  c.fillStyle='#c24a44';c.fillRect(hx+cell*.62,hy+cell*.3,cell*.26,cell*.26);c.restore()}
addEventListener('DOMContentLoaded',()=>{  // game.js functions exist only after it has loaded
  const cb=crossbow;
  crossbow=function(c,ox,oy,ang,pull,nx,ny,sc,alpha){const R=cell*1.25*sc,x0=Math.min(ox-R,nx-4),y0=Math.min(oy-R,ny-4),x1=Math.max(ox+R,nx+4),y1=Math.max(oy+R,ny+4);
    pixelDraw(c,x0,y0,x1-x0,y1-y0,alpha,x=>cb(x,ox,oy,ang,pull,nx,ny,sc,1))};
  const dh=drawHammer;drawHammer=function(){const h=hammer;if(!h)return;if(stkOk())return dh();const fade=h.t>.45?Math.max(0,1-(h.t-.45)/.17):1,L=cell*2.4,R=L+cell*2.2;
    pixelDraw(fctx,h.x+L-R,h.y-R,R*2,R*2,fade,x=>hammerVec(x,h))}});
/* ---------- satchel item icons (20 px, palette) ---------- */
const IS=20;
itemArt=function(k){const c=document.createElement('canvas');c.width=c.height=IS;const x=c.getContext('2d'),R=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)},G=R_.gold,S=R_.silver,L=R_.leather,B=R_.bone;
  if(k==='draught'){  // round flask of green draught, cork stopper
    for(let Y=0;Y<IS;Y++)for(let X=0;X<IS;X++){const d=Math.hypot(X-9.5,Y-12.5);if(d>6.6)continue;const liq=Y>=11,lit=(X-9.5)*-.6+(Y-12.5)*-.8;
      R(liq?(lit>2?R_.emerald[4]:lit>-1.5?R_.emerald[3]:R_.emerald[2]):(lit>1?R_.moon[2]:R_.moon[0]),X,Y,1,1)}
    R(R_.moon[1],8,3,4,4);R(R_.moon[2],8,3,1,4);R(L[3],7,1,6,3);R(L[4],7,1,6,1);R(R_.emerald[5],7,12,3,1);R(B[3],6,8,1,2);R(B[3],7,7,1,1)}
  else if(k==='holy'){  // slender vial of holy water with a silver cap and a cross
    R(R_.moon[0],7,5,6,13);R(R_.moon[1],7,5,2,13);R(R_.sapphire[3],8,10,4,7);R(R_.sapphire[4],8,10,1,7);R(R_.sapphire[2],11,10,1,7);
    R(S[4],6,3,8,2);R(S[6],6,3,8,1);R(S[3],8,1,4,2);R(B[3],9,11,2,5);R(B[3],8,12,4,1);R(R_.moon[3],7,6,1,3)}
  else if(k==='hammer'){  // warhammer on the diagonal
    for(let i=0;i<13;i++){R(L[3],4+i,15-i,2,2);R(L[4],4+i,15-i,1,1)}R(G[4],6,13,2,2);
    // head: a solid block set across the haft (u runs along the haft, v across it)
    for(let Y=0;Y<IS;Y++)for(let X=0;X<IS;X++){const dx=X+.5-14.5,dy=Y+.5-5.5,u=(dx-dy)/1.414,v=(dx+dy)/1.414;if(Math.abs(u)>2.3||Math.abs(v)>5.2)continue;
      R(u<-1.2?S[6]:u>1.2?S[2]:v<-3.5?S[5]:S[4],X,Y,1,1)}
    R(R_.oxblood[4],14,5,2,2);R(R_.oxblood[6],14,5,1,1)}
  else if(k==='salt'){  // a small stoneware jar of tide salt, white crystals heaped on top
    for(let Y=7;Y<18;Y++){const w=Y<9?4:6;for(let X=10-w;X<10+w;X++)R(X<8?B[3]:X>13?B[1]:B[2],X,Y,1,1)}R(R_.midnight[2],4,12,12,2);
    for(let i=0;i<9;i++)R(i%3?R_.moon[3]:R_.moon[2],6+i,5+(i%2),1,2);R(R_.moon[3],9,3,2,2)}
  else if(k==='bell'){  // a gilt hand-bell with a wooden handle
    R(L[3],9,1,2,5);R(L[4],9,1,1,5);for(let Y=6;Y<16;Y++){const w=Math.round(2+(Y-6)*.55);for(let X=10-w;X<10+w;X++)R(X<9?G[5]:X>11?G[3]:G[4],X,Y,1,1)}
    R(G[2],3,16,14,2);R(G[4],3,16,14,1);R(G[3],9,18,2,2)}
  else if(k==='bcandle'){  // a black candle with a violet flame
    for(let Y=7;Y<18;Y++)for(let X=7;X<13;X++)R(X<9?R_.obsidian[4]:X>11?R_.obsidian[1]:R_.obsidian[2],X,Y,1,1);R(R_.obsidian[3],6,17,8,2);
    R(R_.violet[3],9,2,2,4);R(R_.violet[5],9,3,1,2);R(R_.violet[2],10,1,1,2);R(B[1],9,6,1,1)}
  else{  // hourglass: gold caps and posts, pale sand running down
    R(G[4],3,1,14,2);R(G[5],3,1,14,1);R(G[4],3,17,14,2);R(G[2],3,18,14,1);R(G[3],4,3,2,14);R(G[3],14,3,2,14);R(G[5],4,3,1,14);
    for(let Y=3;Y<17;Y++){const w=Math.max(1,Math.round(Math.abs(Y-10)*.75));for(let X=10-w;X<10+w;X++)R(R_.moon[0],X,Y,1,1)}
    for(let Y=4;Y<8;Y++){const w=Math.max(1,Math.round(Math.abs(Y-10)*.75)-1);R(B[2],10-w,Y,2*w,1)}R(B[2],9,10,2,4);for(let Y=14;Y<17;Y++){const w=Y-12;R(B[2],10-w,Y,2*w,1)}}
  // outline every shape in the darkest ink
  const im=x.getImageData(0,0,IS,IS),d=im.data,on=new Uint8Array(IS*IS);for(let i=0;i<IS*IS;i++)on[i]=d[i*4+3]>0?1:0;
  for(let i=0;i<IS*IS;i++){if(on[i])continue;const X=i%IS;if((X>0&&on[i-1])||(X<IS-1&&on[i+1])||(i>=IS&&on[i-IS])||(i<IS*IS-IS&&on[i+IS])){d[i*4]=10;d[i*4+1]=8;d[i*4+2]=12;d[i*4+3]=255}}
  x.putImageData(im,0,0);return c};
/* ---------- chalice buckets: a gold chalice that fills with the gem's colour ---------- */
{const W=25,H=24,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),G=R_.gold,R=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  for(let Y=3;Y<=11;Y++){const l=2+Math.round((Y-3)*.55),r=22-Math.round((Y-3)*.55);R(G[4],l,Y,2,1);R(G[2],r-1,Y,2,1);R(R_.obsidian[1],l+2,Y,r-l-3,1)}
  R(G[5],1,1,23,2);R(G[6],2,1,10,1);R(G[3],1,2,23,1);  // rim
  R(G[3],7,12,11,1);R(G[4],8,12,4,1);R(G[4],9,13,7,2);R(G[5],9,13,2,1);R(R_.oxblood[4],12,13,2,2);R(R_.oxblood[6],12,13,1,1);  // knot with a garnet
  R(G[3],11,15,3,4);R(G[5],11,15,1,4);R(G[4],10,19,5,1);
  for(let Y=20;Y<=22;Y++){const w=3+(Y-20)*2;R(G[4],12-w,Y,2*w+1,1);R(G[5],12-w,Y,2,1);R(G[2],12+w-1,Y,2,1)}R(G[2],4,23,17,1);
  const im=x.getImageData(0,0,W,H),d=im.data,on=new Uint8Array(W*H);for(let i=0;i<W*H;i++)on[i]=d[i*4+3]>0?1:0;
  for(let i=0;i<W*H;i++){if(on[i])continue;const X=i%W;if((X>0&&on[i-1])||(X<W-1&&on[i+1])||(i>=W&&on[i-W])||(i<W*H-W&&on[i+W])){d[i*4]=10;d[i*4+1]=8;d[i*4+2]=12;d[i*4+3]=255}}
  x.putImageData(im,0,0);document.documentElement.style.setProperty('--chalice','url('+c.toDataURL()+')')}
/* ---------- HUD icons: coin, HP pips, armour pieces (CSS vars, shown at 1.6x) ---------- */
{const S=R_.silver,G=R_.gold,ink=[10,8,12];
  // draw by a per-pixel function f(x,y) -> colour or null, then outline in ink
  const icon=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data,on=new Uint8Array(w*h);
    for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){const col=f(X,Y);if(!col)continue;const v=parseInt(col.slice(1),16),i=(Y*w+X)*4;d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255;d[i+3]=255;on[Y*w+X]=1}
    for(let i=0;i<w*h;i++){if(on[i])continue;const X=i%w;if((X>0&&on[i-1])||(X<w-1&&on[i+1])||(i>=w&&on[i-w])||(i<w*h-w&&on[i+w])){d[i*4]=ink[0];d[i*4+1]=ink[1];d[i*4+2]=ink[2];d[i*4+3]=255}}
    x.putImageData(im,0,0);return'url('+c.toDataURL()+')'};
  const lit=(X,Y,cx,cy)=>(cx-X)*.6+(cy-Y)*.8;  // >0 toward the upper-left light
  const set=(k,v)=>document.documentElement.style.setProperty(k,v);
  // merchant: a leather coin pouch tied with gold cord, a coin peeking out
  // options (Jamil 5 Dec: "more on brand"): an oxblood wax seal hanging from the stage's top gold rim on two ribbon tails,
  // like the seal on a letter of the papers; a gilded cross pressed into the wax, lit from the upper left
  set('--cloth',icon(22,20,(X,Y)=>{const O=R_.oxblood,M=R_.midnight;
    const cx=10.5,cy=11.5,dx=X-cx,dy=Y-cy,an=Math.atan2(dy,dx),rim=7.6+.6*Math.sin(an*5+1)+.35*Math.sin(an*9);  // a poured, uneven edge
    const r=Math.hypot(dx,dy);
    const CR=new Set(['10,7','9,7','11,7','10,8','10,9','10,10','10,11','10,12','10,13','10,14','9,14','11,14','7,10','7,9','7,11','8,10','9,10','11,10','12,10','13,10','13,9','13,11']);  // a flared cross, gilt
    if(r<=rim){const l=lit(X,Y,cx,cy);
      if(r>rim-1.2)return l>1?O[5]:l>-2?O[3]:O[1];                     // the raised wax lip
      if(CR.has(X+','+Y))return(X===10&&Y<10)||(Y===10&&X<10)?G[6]:G[4];  // pressed in and gilded
      if(CR.has((X-1)+','+(Y-1)))return O[1];                          // the die's shadow below-right of each stroke
      return l>2?O[4]:l>-2?O[3]:O[2]}
    // two ribbon tails from the rim (y 0) down behind the seal, splayed
    for(const[x0,k]of[[7,-.25],[14,.25]]){const x=x0+k*Y;if(Y<=6&&X>=Math.round(x)&&X<=Math.round(x)+1)return X===Math.round(x)?M[3]:M[1]}
    return null}));
  set('--pouch',icon(14,14,(X,Y)=>{const L=R_.leather;if(Y>=1&&Y<=3&&Math.abs(X-6.5)<=1.5+(Y===1?1:0))return Y===1?G[5]:L[3];
    if(Y===4&&Math.abs(X-6.5)<=3)return G[4];const r=Math.hypot((X-6.5)/5.6,(Y-9)/4.6);if(r>1||Y<5)return(X>=10&&X<=12&&Y>=2&&Y<=4)?(Y===2?G[6]:G[4]):null;
    const l=lit(X,Y,6.5,8);return l>2?L[5]:l>0?L[4]:l>-2.5?L[3]:L[2]}));
  // a struck gold coin (Jamil 4 Dec: the old blob read as a square): raised rim, a sunk ring inside it, a stamped crown
  // hand-placed (Jamil 4 Dec: the shaded blob read as a square/bean): bright rim, darker sunk ring, lit face with a stamped bar
  {const M=['..aaaa..','.abbbba.','abcddcba','abdeedca','abdeedca','abcddcba','.accccb.','..bbbb..'];  // a rim hi, b rim, c ring, d face, e mark
   const K={a:G[6],b:G[4],c:G[2],d:G[5],e:G[3]};set('--coin',icon(8,8,(X,Y)=>{const ch=M[Y][X];return ch==='.'?null:K[ch]}))}
  // HP pip: a small heater shield
  set('--pip',icon(9,10,(X,Y)=>{const w=Y<5?4.4:4.4-(Y-4)*.8;if(Math.abs(X-4)>w||Y>8)return null;const l=lit(X,Y,4,4);
    return X===4?S[6]:l>1?S[5]:l>-1?S[4]:S[3]}));
  // armour pieces: 0 pauldrons, 1 helm, 2 lower chest (faulds), 3 upper chest (cuirass)
  const steel=l=>l>2?S[6]:l>.5?S[5]:l>-1.5?S[4]:S[3];
  set('--a0',icon(13,11,(X,Y)=>{for(const[cx,cy,r]of[[6,10,8],[6,12,7.3]]){}const r1=Math.hypot(X-6,Y-11);
    if(r1>9||r1<3.5||Y>9)return null;const band=r1>6.8?0:r1>5.4?1:2;if(Math.abs(r1-6.8)<.5||Math.abs(r1-5.4)<.5)return S[2];
    if(Math.abs(r1-8.6)<.45&&Y<5)return G[4];return steel(lit(X,Y,6,6)+1-band*.6)}));
  set('--a1',icon(13,11,(X,Y)=>{const dome=Y<6&&Math.hypot((X-6)/5.6,(Y-6)/5.4)<=1,lower=Y>=6&&Y<=10&&Math.abs(X-6)<=5.6-(Y-6)*.3;if(!dome&&!lower)return null;
    if(Y===6&&Math.abs(X-6)>1)return R_.obsidian[1];if(X===6&&Y>=1&&Y<=8)return Y===1?G[5]:S[6];if(Y===7&&(X===3||X===9))return R_.obsidian[2];return steel(lit(X,Y,6,4))}));
  set('--a2',icon(13,11,(X,Y)=>{if(Y<1||Y>9)return null;const band=Math.floor((Y-1)/3),w=5.4+band*.4;if(Math.abs(X-6)>w)return null;
    if((Y-1)%3===2)return S[2];if(X===6)return G[4];return steel(lit(X,Y,6,band*3+1))}));
  set('--a3',icon(13,11,(X,Y)=>{if(Y>10)return null;const w=Y<6?5.6:5.6-(Y-5)*1.05;if(Math.abs(X-6)>w)return null;
    if(Y===0&&Math.abs(X-6)<3)return null;if(Y<=1&&Math.abs(X-6)<=3)return G[4];if(X===6)return S[6];return steel(lit(X,Y,6,3)+(X<6?.6:-.6))}));
}
// imported UI (Jamil's Gemini test, ?ui=img): frames, bow, chalice, HP pip and armour icons from img/ui/ (pouch: code-drawn, Jamil 4 Dec: the import read muddy)
// (tools/art/import_icons.py, import_frames.py); the coin and ward stay code-drawn. Off = everything code-drawn.
if(!/[?&]classic/.test(location.search)){const st=document.documentElement.style,u=n=>'url('+new URL('img/ui/'+n+'.png?v=dev',location.href).href+')';document.documentElement.classList.add('ui-img');  // full URLs: a relative one in a CSS variable resolves against the stylesheet
  st.setProperty('--frame',u('frame'));st.setProperty('--frameG',u('frame_gem')+' 9');st.setProperty('--chalice',u('chalice'));st.setProperty('--pip',u('pip'));
  for(const p of[0,1,2,3])st.setProperty('--a'+p,u('a'+p))}
/* ---------- per-foe armour icons (Jamil 4 Dec): one shape per kind of piece, in the piece's own material ----------
   foe.armIcons = [[shape, ramp], ...] per slot (0 pauldrons, 1 helm, 2 lower chest, 3 upper chest); none = the steel set above.
   Shapes: pauldrons helm cap hat hood coif plate leather faulds skirt mantle bracers gloves braces gorget. Ramps from js/palette.js. */
window.armIcon=(()=>{const cache={},ink=[10,8,12],W=13,H=11;
  const draw=f=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H),d=im.data,on=new Uint8Array(W*H);
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const col=f(X,Y);if(!col)continue;const v=parseInt(col.slice(1),16),i=(Y*W+X)*4;d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255;d[i+3]=255;on[Y*W+X]=1}
    for(let i=0;i<W*H;i++){if(on[i])continue;const X=i%W;if((X>0&&on[i-1])||(X<W-1&&on[i+1])||(i>=W&&on[i-W])||(i<W*H-W&&on[i+W])){d[i*4]=ink[0];d[i*4+1]=ink[1];d[i*4+2]=ink[2];d[i*4+3]=255}}
    x.putImageData(im,0,0);return'url('+c.toDataURL()+')'};
  const lit=(X,Y,cx,cy)=>(cx-X)*.6+(cy-Y)*.8;
  const SH={  // f(X,Y,m,R): m(l) = the ramp shaded by light l, R = the ramp itself
    pauldrons:(X,Y,m,R)=>{const r=Math.hypot(X-6,Y-11);if(r>9||r<3.5||Y>9)return null;if(Math.abs(r-6.8)<.5||Math.abs(r-5.4)<.5)return R[1];return m(lit(X,Y,6,6)+1-(r>6.8?0:r>5.4?1:2)*.6)},
    helm:(X,Y,m,R)=>{const dome=Y<6&&Math.hypot((X-6)/5.6,(Y-6)/5.4)<=1,lo=Y>=6&&Y<=10&&Math.abs(X-6)<=5.6-(Y-6)*.3;if(!dome&&!lo)return null;
      if(Y===6&&Math.abs(X-6)>1)return R_.obsidian[1];if(X===6&&Y>=1&&Y<=8)return R[R.length-1];return m(lit(X,Y,6,4))},
    cap:(X,Y,m,R)=>{const dome=Y>=2&&Y<=7&&Math.hypot((X-6)/5.2,(Y-7)/5)<=1,peak=Y>=7&&Y<=8&&X>=1&&X<=11-(Y-7)*2;if(!dome&&!peak)return null;
      if(peak&&Y>=7&&!dome)return m(lit(X,Y,6,8)-1);if(Y===7)return R[1];if(X===6&&Y===2)return R[R.length-1];return m(lit(X,Y,6,4)+((X+Y)%3===0?-.8:0))},  // flat cap: a tweed dome, the peak out front
    hat:(X,Y,m,R)=>{const crown=Y>=1&&Y<=6&&Math.abs(X-6)<=3.4+(Y>4?.6:0)&&!(Y===1&&Math.abs(X-6)>2.4),brim=Y>=7&&Y<=8&&Math.abs(X-6)<=6-(Y===8?1:0);if(!crown&&!brim)return null;
      if(Y===5||Y===6&&crown)return R_.oxblood[3];return brim?m(lit(X,Y,6,6)-.5):m(lit(X,Y,6,2))},  // bowler / wide hat with a band
    hood:(X,Y,m,R)=>{const w=Y<1?0:Y<4?(Y-.5)*1.4:Y<9?4.8+(Y-4)*.25:6;if(Y>10||Math.abs(X-6)>w)return null;const face=Y>=4&&Y<=9&&Math.abs(X-6)<=2.4-(Y>7?(Y-7)*.6:0);
      if(face)return R_.obsidian[0];return m(lit(X,Y,6,3)+(Math.abs(X-6)>w-1.2?-1:0))},
    coif:(X,Y,m,R)=>{const r=Math.hypot((X-6)/5.6,(Y-6)/5.6);if(r>1||Y>10)return null;if(Y>=4&&Y<=8&&Math.abs(X-6)<=2.2)return R_.skin[3];
      return(X+Y*2)%3===0?R[1]:m(lit(X,Y,6,4))},  // mail hood round a face
    plate:(X,Y,m,R)=>{if(Y>10)return null;const w=Y<6?5.6:5.6-(Y-5)*1.05;if(Math.abs(X-6)>w||Y===0&&Math.abs(X-6)<3)return null;
      if(Y<=1&&Math.abs(X-6)<=3)return R_.gold[4];if(X===6)return R[R.length-1];return m(lit(X,Y,6,3)+(X<6?.6:-.6))},
    leather:(X,Y,m,R)=>{if(Y>10)return null;const w=Y<6?5.6:5.6-(Y-5)*.7;if(Math.abs(X-6)>w||Y===0&&Math.abs(X-6)<3)return null;
      if((Y===4||Y===7)&&Math.abs(X-6)<w-.5)return R[1];if(Math.abs(X-6+(Y-5)*.9)<.6&&Y>1&&Y<10)return R_.leather[1];return m(lit(X,Y,6,3)+(X<6?.4:-.4))},  // jerkin/cuera: stitched panels, a crossed belt
    faulds:(X,Y,m,R)=>{if(Y<1||Y>9)return null;const band=Math.floor((Y-1)/3);if(Math.abs(X-6)>5.4+band*.4)return null;if((Y-1)%3===2)return R[1];if(X===6)return R_.gold[4];return m(lit(X,Y,6,band*3+1))},
    skirt:(X,Y,m,R)=>{if(Y<1||Y>10)return null;if(Y<=2){if(Math.abs(X-6)>5)return null;return X===6||X===7?R_.gold[4]:R[1]}const w=5+(Y-3)*.3;if(Math.abs(X-6)>w)return null;
      if(Math.round(X-6+(X<6?.5:0))%3===0)return R[1];return m(lit(X,Y,6,4))},  // a belted skirt of leather tabs
    mantle:(X,Y,m,R)=>{if(Y<1||Y>9)return null;const w=Y<3?3+Y:Y<7?6:6-(Y-6)*1.2;if(Math.abs(X-6)>w)return null;if(Y<=2&&Math.abs(X-6)<2)return null;
      return(X+Y)%2===0?m(lit(X,Y,6,3)):R[2]},  // a mail capelet over the shoulders
    bracers:(X,Y,m,R)=>{const L=X>=1&&X<=5,Rr=X>=7&&X<=11;if(!(L||Rr)||Y<1||Y>9)return null;if(Y===2||Y===8)return R[1];if(Y===5&&(X===3||X===9))return R_.gold[4];
      return m(lit(X,Y,L?3:9,3))},  // two cuffs
    gloves:(X,Y,m,R)=>{const g=(cx)=>{const dx=X-cx;if(Y>=4&&Y<=9&&Math.abs(dx)<=2.4)return true;if(Y>=1&&Y<=3&&(dx===-2||dx===0||dx===2))return true;if(Y>=5&&Y<=6&&dx===-3)return true;return false};
      if(!g(3)&&!g(9))return null;if(Y===8)return R[1];return m(lit(X,Y,X<6?3:9,4))},
    braces:(X,Y,m,R)=>{const s1=Math.abs(X-(3+Y*.25))<1.5,s2=Math.abs(X-(9-Y*.25))<1.5;if(Y>=9&&Y<=10&&Math.abs(X-6)<=5)return R[2];if(!(s1||s2)||Y>10)return null;
      if(Y===4)return R_.gold[4];return m(lit(X,Y,6,3))},  // a pair of braces on a belt
    bicorne:(X,Y,m,R)=>{const w=Y<2?0:Y<=6?2+(Y-2)*1.1:Y<=8?6:0;if(Math.abs(X-6)>w||Y>8)return null;if(Y===8&&Math.abs(X-6)>4)return null;
      if(Y===6||Y===7&&Math.abs(X-6)>4.5)return R_.gold[4];if(Y>=3&&Y<=4&&X>=8&&X<=9)return R_.oxblood[5];return m(lit(X,Y,6,3))},  // a two-pointed hat, gold trim, red cockade
    belt:(X,Y,m,R)=>{if(Y<3||Y>7)return null;const ring=Math.hypot(X-6,Y-5);if(ring<=2.6&&ring>=1.3)return R_.gold[ring<2?5:4];if(ring<1.3)return m(lit(X,Y,6,4)-1.5);
      if(Y===3||Y===7)return R[1];return m(lit(X,Y,6,4)+(X%4===0?-.6:0))},  // a broad belt with a ring buckle
    hauberk:(X,Y,m,R)=>{if(Y>10)return null;const w=Y<1?3:Y<5?6:4.6;if(Math.abs(X-6)>w||Y===0&&Math.abs(X-6)<2)return null;if(Y<5&&Math.abs(X-6)>4.6&&Y>3)return null;
      return(X+Y)%2===0?m(lit(X,Y,6,3)):R[2]},  // a short-sleeved mail shirt
    gorget:(X,Y,m,R)=>{const r=Math.hypot((X-6)/6,(Y-2)/7.5);if(r>1||r<.55||Y<2)return null;if(Math.abs(r-.78)<.07)return R[1];return m(lit(X,Y,6,4))}};
  return(shape,ramp)=>{const k=shape+'/'+ramp;if(cache[k])return cache[k];const R=R_[ramp]||SCENE_RAMPS[ramp]||R_.silver,n=R.length,
      m=l=>R[Math.max(1,Math.min(n-1,Math.round((n-1)*.62+l*.55)))];
    return cache[k]=draw((X,Y)=>(SH[shape]||SH.plate)(X,Y,m,R))}})();
/* ---------- parchment: a tiling pixel texture (bone ramp, fibres, foxing) for speech, end screens and the prelude ---------- */
{const W=112,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext('2d'),B=R_.bone;let seed=21;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  x.fillStyle=B[2];x.fillRect(0,0,W,W);
  for(let i=0;i<900;i++){x.fillStyle=rnd()<.8?B[3]:B[1];x.fillRect(Math.floor(rnd()*W),Math.floor(rnd()*W),1+Math.floor(rnd()*2),1)}  // speckle
  for(let i=0;i<40;i++){const y=Math.floor(rnd()*W),x0=Math.floor(rnd()*W),l=4+Math.floor(rnd()*10);x.fillStyle=rnd()<.7?B[3]:B[1];x.fillRect(x0,y,l,1)}  // fibres
  for(let i=0;i<9;i++){const cx=rnd()*W,cy=rnd()*W,r=1+rnd()*2.5;for(let Y=-3;Y<=3;Y++)for(let X=-3;X<=3;X++)if(X*X+Y*Y<=r*r&&((X+Y)&1)){x.fillStyle=B[1];x.fillRect(((cx+X)|0+W)%W,((cy+Y)|0+W)%W,1,1)}}  // foxing
  document.documentElement.style.setProperty('--parch',!/[?&]classic/.test(location.search)?'url('+new URL('img/parchment.png?v=dev',location.href).href+')':'url('+c.toDataURL()+')')}  // ?ui=img: Jamil's imported parchment tile (64 px, art/raw/ui_parchment.jpg)
})();

/* ---------- gauge icons (Jamil, 1 Dec 2026; replaced the domed trunks) ----------
   Each bucket is an icon of its power: Shield = heater shield, Coin = spilling purse, Square = 3x3 block (Grow),
   Goblet = a diamond splitting (it shatters diamonds). The gem-metal parts are iron until filled; the gem's colour
   rises from the bottom as it fills; when full the outline turns the gem's colour (static, no flashing).
   16x16 art px + outline, 2px blocks. Masks: g gem, G gem bright, h gem dark, s/S iron, l leather, k dark detail. */
const CHEST_RAMP={1:'sapphire',3:'gold',4:'amethyst',5:'garnet'},chestCache={};
const GAUGE_ICON={
 1:["................",".ggggggssgggggg.",".ggggggssgggggg.",".ggggggssgggggg.",".ssssssssssssss.",".ssssssssssssss.",".ggggggssgggggg.",".ggggggssgggggg.","..gggggssggggg..","..gggggssggggg..","...ggggssgggg...","....gggssggg....",".....ggssgg.....","......gssg......",".......ss.......","................"],
 3:["................","....l....l......",".....llll.......","....gggggg......",".....llll.......","....llllll......","..llllllllll....",".llllllllllll...",".llllllllllll...",".lllllllllllGG..",".llllllllllGGGG.","..lllllllllGGGG.","...lllllllhGGGh.","....llll...hhh..","................","................"],
 4:null,
 5:["......G..G......","...gggg..gggg...","..gGGGg..gGGGg..",".gGGGGg.GgGGGGg.",".gggggg..gggggg.",".ggggg...ggggg..","..gggg..G.gggg..","...ggg....ggg...","....gg....gg....",".....g....g.....","................","..G..........G..",".GG....GG....GG.","................","................","................"]};
{const m=[];for(let y=0;y<16;y++){let r='';for(let x=0;x<16;x++){if(x<1||y<1||x>14||y>14){r+='.';continue}
  const bx=Math.floor((x-1)/(14/3)),by=Math.floor((y-1)/(14/3)),lx=(x-1)-bx*(14/3),ly=(y-1)-by*(14/3);
  r+=lx<.7||ly<.7?'.':bx===1&&by===1?'G':'g'}m.push(r)}GAUGE_ICON[4]=m}
// The lock over a power not yet earned (learning stops, game.js POWER_AT): one iron-shackled gold padlock,
// 18 x 18 art px at 2 css px like the icons; it slides off (CSS .unchain) in the fight the power arrives.
let chainC=null;function chainArt(){if(chainC)return chainC;const T=18,U=2,c=document.createElement('canvas');c.width=c.height=T*U;const x=c.getContext('2d');
  const I=RAMPS.silver,O=RAMPS.obsidian[0],G=RAMPS.gold,p=(X,Y,col)=>{if(X<0||Y<0||X>=T||Y>=T)return;x.fillStyle=col;x.fillRect(X*U,Y*U,U,U)};
  // one clean iron padlock (Jamil 4 Dec: the slung chain read as noise): o outline, a/b/c iron light..dark, g/h/k gold light..dark
  const M=['..................','..................','......oooooo......','.....oaabbbco.....','....oao....oco....','....obo....oco....',
    '....obo....oco....','...oooooooooooo...','...oggggggggggho..','...oghhhhhhhhhko..','...oghhhoohhhhko..','...oghhhoohhhhko..',
    '...oghhhhohhhhko..','...oghhhhohhhhko..','...okkkkkkkkkkko..','...oooooooooooooo.','..................','..................'];
  const C={o:O,a:I[5],b:I[3],c:I[2],g:G[5],h:G[4],k:G[2]};
  for(let Y=0;Y<T;Y++)for(let X=0;X<T;X++){const m=M[Y][X];if(C[m])p(X,Y,C[m])}
  return chainC=c}
// GPT power icons (img/ui/power_icons.png, tools/art/import_power_icons.py): 4 x 2 cells of 18 x 18, top row empty, bottom row charged;
// the charged row rises through the empty one as the power fills. `?classic` keeps the code-drawn icons below.
const POWER_IMG=new Image();if(!/[?&]classic/.test(location.search))POWER_IMG.src='img/ui/power_icons.png?v=dev';
function chestArt(t,f,full){if(POWER_IMG.complete&&POWER_IMG.naturalWidth){const T=18,col=ATK.indexOf(t),lv=full?T:Math.max(0,Math.min(T,Math.floor(f*T+.001))),key='g'+t+'|'+lv;
    if(chestCache[key])return chestCache[key];const c=document.createElement('canvas');c.width=c.height=T*2;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
    if(T-lv>0)x.drawImage(POWER_IMG,col*T,0,T,T-lv,0,0,T*2,(T-lv)*2);if(lv>0)x.drawImage(POWER_IMG,col*T,T*2-lv,T,lv,0,(T-lv)*2,T*2,lv*2);
    return chestCache[key]=c}
  const S=16,lv=full?S:Math.max(0,Math.min(S,Math.floor(f*S+.001))),key=t+'|'+lv+'|'+(full?1:0);
  if(chestCache[key])return chestCache[key];
  const U=2,c=document.createElement('canvas');c.width=c.height=(S+2)*U;const x=c.getContext('2d');
  const J=RAMPS[CHEST_RAMP[t]]||RAMPS.gold,Fe=RAMPS.silver,L=RAMPS.leather,M=GAUGE_ICON[t]||GAUGE_ICON[1];
  const at=(X,Y)=>(X<0||Y<0||X>=S||Y>=S)?'.':M[Y][X],p=(X,Y,col)=>{x.fillStyle=col;x.fillRect((X+1)*U,(Y+1)*U,U,U)},lit=Y=>S-1-Y<lv;
  for(let Y=-1;Y<=S;Y++)for(let X=-1;X<=S;X++)if(at(X,Y)==='.')for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const m=at(X+a,Y+b);if(m!=='.'&&m!=='k'){p(X,Y,full?J[2]:RAMPS.obsidian[0]);break}}
  for(let Y=0;Y<S;Y++)for(let X=0;X<S;X++){const m=at(X,Y);if(m==='.')continue;if(m==='k'){p(X,Y,RAMPS.obsidian[2]);continue}
    const up=at(X,Y-1)==='.'||at(X-1,Y)==='.',dn=at(X,Y+1)==='.'||at(X+1,Y)==='.';let R,b;
    if('gGh'.includes(m)){const on=lit(Y);R=on?J:Fe;b=(m==='G'?3:m==='h'?1:2)+(on?1:0)}else if(m==='l'){R=L;b=3}else{R=Fe;b=m==='S'?5:3}
    p(X,Y,R[Math.max(0,Math.min(R.length-1,b+(up?1:0)-(dn?1:0)))])}
  chestCache[key]=c;return c}
