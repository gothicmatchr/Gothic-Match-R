// Gothic Match R V2 art: board and gems (active only with ?art=v2, see palette.js).
// Gems are 28 px faceted jewels in the master palette (same pixel size as the enemy: one gem pixel is about
// 1.5 CSS px), keeping the six silhouettes so the board reads without colour. Special gems are shaded pixel orbs.
// The board is carved stone with gold studs, and panels get a gold 9-slice frame (CSS var --frame).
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
  if(t===SP){c=orb([R_.gold[1],R_.gold[2],R_.gold[3],R_.gold[4],R_.gold[5],R_.gold[6]],R_.gold[4]);const k=x(),D=R_.leather[1],H=R_.gold[6];
    // double arrow (up/down): the force gem's burst runs along its column
    for(const s of[-1,1]){const tip=13.5+s*8;for(let i=0;i<4;i++){const Y=Math.round(tip-s*i);for(let X=13-i;X<=14+i;X++)px(k,X,Y,D)}
      for(let i=4;i<7;i++){const Y=Math.round(tip-s*i);px(k,13,Y,D);px(k,14,Y,D)}}
    px(k,12,10,H);px(k,12,17,H);px(k,8,8,R_.gold[6]);px(k,9,8,R_.gold[6])}
  else if(t===SL){c=orb([R_.verdigris[1],R_.verdigris[2],R_.verdigris[3],R_.verdigris[4],R_.moon[2],R_.moon[3]],R_.verdigris[3]);const k=x();
    for(const oy of[-3,3])for(let i=-5;i<=5;i++){const Y=13+oy+Math.abs(i)-2;px(k,13+i,Y,R_.moon[3]);px(k,13+i,Y+1,R_.moon[3]);px(k,13+i,Y+2,R_.verdigris[1])}
    px(k,8,8,R_.moon[3])}
  else{c=orb([R_.silver[0],R_.silver[1],R_.silver[2],R_.silver[3],R_.silver[4],R_.silver[5]],R_.oxblood[4]);const k=x();
    // iron orb, crimson band, warhammer across it
    for(let a=0;a<64;a++){const t2=a/64*Math.PI*2,X=Math.round(13.5+Math.cos(t2)*10.5),Y=Math.round(13.5+Math.sin(t2)*10.5);px(k,X,Y,R_.oxblood[3])}
    for(let i=0;i<12;i++){const X=8+i,Y=19-i;px(k,X,Y,R_.leather[3]);px(k,X+1,Y,R_.leather[2])}
    for(let i=-4;i<=4;i++)for(let j=0;j<4;j++){const X=16+i+j,Y=7+j-i;px(k,X,Y,j===0?R_.silver[6]:j===3?R_.silver[2]:R_.silver[4])}
    px(k,9,18,R_.gold[4]);px(k,10,17,R_.gold[4])}
  return finish(c,[...R_.gold,...R_.verdigris,...R_.moon,...R_.silver,...R_.oxblood,...R_.leather],R_.obsidian[0])}
const sh=s=>s.map(([a,b])=>[a*GS/24,b*GS/24]);
const SHAPES={1:sh([[3,2],[12,1],[21,2],[21.5,11],[18,18],[12,23],[6,18],[2.5,11]]),
  2:sh([[8,1],[16,1],[16,8],[23,8],[23,16],[16,16],[16,23],[8,23],[8,16],[1,16],[1,8],[8,8]]),
  4:sh([[4,1],[20,1],[23,4],[23,20],[20,23],[4,23],[1,20],[1,4]]),
  5:[...Array(10)].map((_,k)=>{const a=-Math.PI/2+Math.PI/5*k,r=k%2?6:13.4;return[14+r*Math.cos(a),14.9+r*Math.sin(a)]})};
const cache={};
gemArt=function(t){if(cache[t])return cache[t];let c;
  if(t>=SP)c=special(t);else if(t===0)c=enemyGem();else if(t===3)c=coin();else c=jewel(t,SHAPES[t],t===2||t===5?.48:.56);
  return cache[t]=c};
gemCanvas=function(t,px){const o=document.createElement('canvas');o.width=o.height=px;const x=o.getContext('2d');x.imageSmoothingEnabled=false;
  const g=Math.round(px*.05);x.drawImage(gemArt(t),g,g,px-2*g,px-2*g);return o};
/* ---------- carved-stone board ---------- */
const CT=30;let tile=null;
window.boardTile=function(){if(tile)return tile;const W=CT*N;tile=document.createElement('canvas');tile.width=tile.height=W;const x=tile.getContext('2d'),O=R_.obsidian,G=R_.gold;
  let seed=11;const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  x.fillStyle=O[0];x.fillRect(0,0,W,W);
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const X=c*CT,Y=r*CT,b=(r+c)%2?1:2;
    x.fillStyle=O[b];x.fillRect(X+1,Y+1,CT-2,CT-2);
    x.fillStyle=O[b+1];x.fillRect(X+1,Y+1,CT-2,1);x.fillRect(X+1,Y+1,1,CT-2);  // lit top/left bevel
    x.fillStyle=O[0];x.fillRect(X+1,Y+CT-2,CT-2,1);x.fillRect(X+CT-2,Y+1,1,CT-2);  // shadowed bottom/right
    // a faint carved quatrefoil sunk into each slab
    x.fillStyle=O[Math.max(0,b-1)];for(const[a,bb]of[[0,-4],[0,4],[-4,0],[4,0]])for(let i=-1;i<=1;i++){x.fillRect(X+14+a+i,Y+14+bb-1,1,1);x.fillRect(X+14+a+i,Y+14+bb+1,1,1);x.fillRect(X+14+a-1,Y+14+bb+i,1,1);x.fillRect(X+14+a+1,Y+14+bb+i,1,1)}
    for(let k=0;k<3;k++){x.fillStyle=rnd()<.5?O[0]:O[b+1];x.fillRect(X+3+Math.floor(rnd()*(CT-6)),Y+3+Math.floor(rnd()*(CT-6)),1,1)}}
  // antique gold studs where the slabs meet
  for(let r=1;r<N;r++)for(let c=1;c<N;c++){const X=c*CT,Y=r*CT;x.fillStyle=G[1];x.fillRect(X-2,Y-2,4,4);x.fillStyle=G[3];x.fillRect(X-1,Y-1,2,2);x.fillStyle=G[5];x.fillRect(X-1,Y-1,1,1)}
  return tile};
/* ---------- gold 9-slice frame ---------- */
{const F=18,c=document.createElement('canvas');c.width=c.height=F;const x=c.getContext('2d'),G=R_.gold,O=R_.obsidian,f=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
  // rings from outside in: dark edge, gold band with light top-left / shadow bottom-right, dark gap, thin gold line
  const ring=(i,tl,br)=>{f(tl,i,i,F-2*i,1);f(tl,i,i,1,F-2*i);f(br,i,F-1-i,F-2*i,1);f(br,F-1-i,i,1,F-2*i)};
  ring(0,O[0],O[0]);ring(1,G[5],G[2]);ring(2,G[4],G[3]);ring(3,G[3],G[2]);ring(4,O[0],O[0]);ring(5,G[2],G[1]);
  // corner ornaments: small gold diamond studs with a garnet
  for(const[a,b]of[[0,0],[F-6,0],[0,F-6],[F-6,F-6]]){f(O[0],a,b,6,6);f(G[3],a+1,b+1,4,4);f(G[5],a+1,b+1,3,1);f(G[5],a+1,b+1,1,3);f(G[1],a+4,b+2,1,3);f(R_.oxblood[4],a+2,b+2,2,2);f(R_.oxblood[6],a+2,b+2,1,1)}
  document.documentElement.style.setProperty('--frame','url('+c.toDataURL()+')')}
})();
