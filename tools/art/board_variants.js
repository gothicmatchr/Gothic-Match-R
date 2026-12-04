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
  if(kind==='stone'||kind==='cath'){const S=CT*2.5,wave=u=>Math.round(Math.sin(u/S*Math.PI*2)*4),ln=R[2],lt=R[4];
    for(let k=-W;k<2*W;k+=S)for(let t=0;t<W;t++){px(k+t+wave(t),t,ln);px(k-t+W-wave(t),t,ln);px(k+t+wave(t)+1,t,lt);px(k-t+W-wave(t)-1,t,lt)}
    let n=0;for(let a=-W;a<2*W;a+=S)for(let b=-W;b<2*W;b+=S){const cx=Math.round((a+b)/2+W/2),cy=Math.round((a-b)/2+W/2);if(cx<-8||cy<-8||cx>W+8||cy>W+8)continue;
      const gold=(n++)%2===0,acc=kind==='cath'?(gold?G[2]:P.crimson[4]):(gold?G[1]:P.violet[2]);
      for(const[ox,oy]of[[0,-4],[0,4],[-4,0],[4,0]])for(let q=0;q<16;q++){const an=q/16*Math.PI*2;px(cx+ox+Math.cos(an)*2.6,cy+oy+Math.sin(an)*2.6,acc)}
      px(cx,cy,kind==='cath'?G[4]:gold?G[3]:P.violet[3])}}
  if(kind==='cave'){  // water-worn strata: long soft waves, lit on top, with drips of pale verdigris where the sea seeps
    for(let s=-10;s<W+20;s+=19){const ph=rnd()*6,amp=2+rnd()*3;for(let X=0;X<W;X++){const Y=s+Math.sin(X/37+ph)*amp+Math.sin(X/11+ph*2)*1;px(X,Y,R[2]);if((X+s)%3)px(X,Y-1,R[4])}}
    for(let i=0;i<46;i++){const X=rnd()*W,Y=rnd()*W;px(X,Y,P.verdigris[2]);if(rnd()<.5)px(X,Y+1,R[4])}}
  if(kind==='glass'){  // black glass: a few long gold veins wandering corner to corner, thin, with a dim halo
    for(let v=0;v<6;v++){let X=rnd()*W,Y=-2,a=Math.PI/2+(rnd()-.5)*1.2;for(let t=0;t<W*1.6&&Y<W+2;t++){a+=(rnd()-.5)*.35;a=Math.max(.5,Math.min(Math.PI-.5,a));X+=Math.cos(a);Y+=Math.sin(a);
      px(X+1,Y,O[3]);px(X,Y,v%3?G[2]:G[3]);if(t%23===0&&rnd()<.5){let bx=X,by=Y,ba=a+(rnd()<.5?.9:-.9);for(let u=0;u<14;u++){bx+=Math.cos(ba);by+=Math.sin(ba);ba+=(rnd()-.5)*.4;px(bx,by,G[1])}}}}
    for(let i=0;i<30;i++)px(rnd()*W,rnd()*W,O[5])}  // glints in the glass
  return c};
