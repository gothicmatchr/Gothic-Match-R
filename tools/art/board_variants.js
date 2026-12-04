// four board surfaces, code-drawn like board2.js boardTile (palette only, 30 art px per cell, baked once)
window.makeBoard=function(kind){const CT=30,N=7,W=CT*N,c=document.createElement('canvas');c.width=c.height=W;const x=c.getContext("2d"),P=Object.assign({},RAMPS,SCENE_RAMPS);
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
  return c};
