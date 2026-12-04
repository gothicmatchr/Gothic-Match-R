// Pixel-art generation: gems, enemy portraits, castle backdrop and the archer.
const mix=(h,w,f)=>{const a=parseInt(h.slice(1),16),b=parseInt(w.slice(1),16);const ch=(x,s)=>(x>>s)&255;
  return'#'+[16,8,0].map(s=>Math.round(ch(a,s)+(ch(b,s)-ch(a,s))*f).toString(16).padStart(2,'0')).join('')};
const GP=24;
function crisp(c,outline){const x=c.getContext('2d'),W=c.width,im=x.getImageData(0,0,W,W),d=im.data,on=new Uint8Array(W*W);
  for(let i=0;i<W*W;i++){on[i]=d[i*4+3]>=120?1:0;d[i*4+3]=on[i]?255:0}
  if(outline)for(let i=0;i<W*W;i++){if(on[i])continue;const X=i%W,y=(i-X)/W;
    if((X>0&&on[i-1])||(X<W-1&&on[i+1])||(y>0&&on[i-W])||(y<W-1&&on[i+W])){d[i*4]=outline[0];d[i*4+1]=outline[1];d[i*4+2]=outline[2];d[i*4+3]=255}}
  x.putImageData(im,0,0)}
function gemArt(t){
  const c=document.createElement('canvas');c.width=c.height=GP;const x=c.getContext('2d');
  if(t>=SP){x.drawImage(orbCanvas(t,GP),0,0);crisp(c,[20,10,18]);return c}
  if(t===3){const[l,m,dk]=COLORS[3],rim=mix(dk,'#000000',.1);
    x.fillStyle=rim;x.beginPath();x.arc(12,12,11.2,0,7);x.fill();
    const g=x.createLinearGradient(4,3,20,21);g.addColorStop(0,mix(l,'#ffffff',.45));g.addColorStop(.5,m);g.addColorStop(1,dk);x.fillStyle=g;x.beginPath();x.arc(12,12,10,0,7);x.fill();
    for(let k=0;k<20;k++){const a=k/20*Math.PI*2;x.fillStyle=k%2?mix(dk,'#000000',.2):mix(l,'#ffffff',.2);x.fillRect(Math.round(12+Math.cos(a)*10.3),Math.round(12+Math.sin(a)*10.3),1,1)}
    const f=x.createLinearGradient(6,6,18,18);f.addColorStop(0,l);f.addColorStop(1,m);x.fillStyle=f;x.beginPath();x.arc(12,12,7.2,0,7);x.fill();
    x.strokeStyle=mix(dk,'#000000',.15);x.lineWidth=1;x.beginPath();x.arc(12,12,7.4,0,7);x.stroke();
    const cr=(dx,dy)=>{x.beginPath();x.moveTo(8+dx,15+dy);x.lineTo(8+dx,10+dy);x.lineTo(10+dx,12+dy);x.lineTo(12+dx,9+dy);x.lineTo(14+dx,12+dy);x.lineTo(16+dx,10+dy);x.lineTo(16+dx,15+dy);x.closePath();x.fill()};
    x.fillStyle=mix(dk,'#000000',.25);cr(.8,.8);x.fillStyle=mix(l,'#ffffff',.5);cr(0,0);
    x.fillStyle='#ffffff';x.fillRect(6,5,2,1);x.fillRect(5,6,1,2);crisp(c,[20,10,18]);return c}
  const[l,m,dk]=COLORS[t],matte=t===RED,hi=mix(l,'#ffffff',matte?.12:.55),dd=mix(dk,'#000000',.35);
  // silhouette per type: 0 enemy diamond, 1 Frost circle, 2 Bloom plus, 3 Volt triangle, 4 Hex square, 5 Star star
  const ring=(n,r,cx,cy,rot)=>[...Array(n)].map((_,k)=>[cx+r*Math.cos(rot+2*Math.PI*k/n),cy+r*Math.sin(rot+2*Math.PI*k/n)]);
  const O=t===0?[[12,1],[23,12],[12,23],[1,12]]
    :t===1?[[3,2],[12,1],[21,2],[21.5,11],[18,18],[12,23],[6,18],[2.5,11]]
    :t===2?[[8,1],[16,1],[16,8],[23,8],[23,16],[16,16],[16,23],[8,23],[8,16],[1,16],[1,8],[8,8]]
    :t===3?[[12,1],[23,21.5],[1,21.5]]
    :t===4?[[4,1],[20,1],[23,4],[23,20],[20,23],[4,23],[1,20],[1,4]]
    :[...Array(10)].map((_,k)=>{const a=-Math.PI/2+Math.PI/5*k,r=k%2?5:11.8;return[12+r*Math.cos(a),12.8+r*Math.sin(a)]});
  const cx=O.reduce((a,p)=>a+p[0],0)/O.length,cy=O.reduce((a,p)=>a+p[1],0)/O.length,K=t===2?.5:t===5?.5:.55;
  const T=O.map(([px,py])=>[cx+(px-cx)*K,cy+(py-cy)*K]);
  const tones=matte?[mix(l,'#ffffff',.1),l,m,dk,mix(dk,'#000000',.15)]:[hi,l,m,dk,dd];
  for(let i=0;i<O.length;i++){const j=(i+1)%O.length,mx=(O[i][0]+O[j][0])/2-cx,my=(O[i][1]+O[j][1])/2-cy,len=Math.hypot(mx,my)||1;
    const dot=(-mx-my)/(len*Math.SQRT2);x.fillStyle=dot>.55?tones[0]:dot>.15?tones[1]:dot>-.3?tones[2]:dot>-.7?tones[3]:tones[4];
    x.beginPath();x.moveTo(...O[i]);x.lineTo(...O[j]);x.lineTo(...T[j]);x.lineTo(...T[i]);x.closePath();x.fill()}
  const g=x.createLinearGradient(0,cy-6,0,cy+6);g.addColorStop(0,matte?m:l);g.addColorStop(1,matte?dk:m);x.fillStyle=g;
  x.beginPath();T.forEach((p,k)=>x[k?'lineTo':'moveTo'](...p));x.closePath();x.fill();
  if(!matte){x.fillStyle='#ffffff';const sx=Math.round(cx-3),sy=Math.round(cy-3);x.fillRect(sx,sy,2,1);x.fillRect(sx,sy+1,1,1);
    x.fillStyle=mix(l,'#ffffff',.35);x.fillRect(sx+2,sy,1,1)}
  crisp(c,[20,10,18]);return c;
}
// item icons (24px pixel art): green draught flask, holy water vial, warhammer, hourglass
function itemArt(k){const c=document.createElement('canvas');c.width=c.height=GP;const x=c.getContext('2d'),R=(f,a,b,w,h)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
  if(k==='draught'){x.fillStyle='#cfe8ff';x.beginPath();x.arc(12,15,7.5,0,7);x.fill();R('#cfe8ff',9,4,6,6);
    x.fillStyle='#21b34a';x.beginPath();x.arc(12,15.5,6,0,Math.PI);x.fill();R('#21b34a',6,14,12,2);R('#9df2a8',8,14,4,1);R('#7a4a22',9,2,6,3);R('#ffffff',8,11,2,3)}
  else if(k==='holy'){R('#d8e8f4',9,5,6,15);R('#8fd3ff',10,10,4,9);R('#1f7ae0',10,17,4,2);R('#c9d0d8',8,3,8,2);R('#7d8792',10,1,4,2);R('#ffffff',11.5,11,1,5);R('#ffffff',10.5,12.5,3,1);R('#ffffff',9.5,6,1,3)}
  else if(k==='hammer'){x.save();x.translate(12,12);x.rotate(-Math.PI/4);R('#5a3418',-1,-3,2.4,14);R('#c9a23a',-1.2,6,2.8,1.4);R('#d8dde4',-6,-8,12,5);R('#7d8792',-6,-4,12,1.5);R('#ffffff',-5.5,-7.5,4,1);x.restore()}
  else{R('#c9a23a',5,2,14,2);R('#c9a23a',5,20,14,2);R('#7a5a20',6,4,1.5,16);R('#7a5a20',16.5,4,1.5,16);
    x.fillStyle='#e8f2ff';x.beginPath();x.moveTo(8,4);x.lineTo(16,4);x.lineTo(12.6,12);x.lineTo(16,20);x.lineTo(8,20);x.lineTo(11.4,12);x.closePath();x.fill();
    x.fillStyle='#f5a623';x.beginPath();x.moveTo(9.5,5.5);x.lineTo(14.5,5.5);x.lineTo(12,10);x.closePath();x.fill();x.beginPath();x.moveTo(12,15);x.lineTo(15,19);x.lineTo(9,19);x.closePath();x.fill();R('#f5a623',11.6,11,.8,4)}
  crisp(c,[20,10,18]);return c}
function gemCanvas(t,px){
  const o=document.createElement('canvas');o.width=o.height=px;const x=o.getContext('2d');x.imageSmoothingEnabled=false;
  const g=Math.round(px*.07);x.drawImage(gemArt(t),g,g,px-2*g,px-2*g);return o;
}
function orbCanvas(t,px){
  const o=document.createElement('canvas');o.width=o.height=px;const c=o.getContext('2d'),m=px/2;
  if(t===CR){  // Crush: an iron orb with a crimson rim and a warhammer across it
    const R=px*.4,glow=c.createRadialGradient(m,m,R*.3,m,m,R*1.25);glow.addColorStop(0,'rgba(255,90,80,.75)');glow.addColorStop(1,'rgba(160,20,30,0)');
    c.fillStyle=glow;c.fillRect(0,0,px,px);
    const g=c.createRadialGradient(m-R*.3,m-R*.35,R*.1,m,m,R);g.addColorStop(0,'#9aa0aa');g.addColorStop(.55,'#4a4e58');g.addColorStop(1,'#1c1d24');
    c.beginPath();c.arc(m,m,R*.85,0,Math.PI*2);c.fillStyle=g;c.fill();c.lineWidth=px*.05;c.strokeStyle='#8c1f2a';c.stroke();
    c.save();c.translate(m,m);c.rotate(-Math.PI/4);const u=R/10;
    c.fillStyle='#5a3418';c.fillRect(-u*.8,-u*2,u*1.6,u*9);c.fillStyle='#c9a23a';c.fillRect(-u*.9,u*3.5,u*1.8,u*1.1);  // haft + band
    c.fillStyle='#d8dde4';c.fillRect(-u*4.6,-u*5.2,u*9.2,u*3.6);c.fillStyle='#7d8792';c.fillRect(-u*4.6,-u*2.6,u*9.2,u*1);  // head
    c.fillStyle='#ffffff';c.fillRect(-u*4.2,-u*4.9,u*3,u*.7);c.fillStyle='#1c1d24';c.fillRect(-u*.4,-u*5.2,u*.8,u*3.6);
    c.restore();return o;
  }
  if(t===SL){
    const R=px*.4,glow=c.createRadialGradient(m,m,R*.2,m,m,R*1.25);glow.addColorStop(0,'rgba(170,255,240,.9)');glow.addColorStop(1,'rgba(80,220,200,0)');
    c.fillStyle=glow;c.fillRect(0,0,px,px);
    const g=c.createRadialGradient(m-R*.3,m-R*.3,R*.1,m,m,R);g.addColorStop(0,'#e6fffb');g.addColorStop(.5,'#3fd6c0');g.addColorStop(1,'#0b7a6c');
    c.beginPath();c.arc(m,m,R*.82,0,Math.PI*2);c.fillStyle=g;c.fill();c.lineWidth=px*.035;c.strokeStyle='#064a42';c.stroke();
    c.strokeStyle='#fff';c.lineWidth=px*.07;c.lineCap='round';c.lineJoin='round';
    for(const o of[-.18,.12]){c.beginPath();c.moveTo(m-R*.38,m+R*(o+.18));c.lineTo(m,m+R*(o-.2));c.lineTo(m+R*.38,m+R*(o+.18));c.stroke()}
    return o;
  }
  if(t===SP){
    const R=px*.4,glow=c.createRadialGradient(m,m,R*.2,m,m,R*1.25);glow.addColorStop(0,'rgba(255,240,180,.9)');glow.addColorStop(1,'rgba(255,209,102,0)');
    c.fillStyle=glow;c.fillRect(0,0,px,px);
    const g=c.createRadialGradient(m-R*.3,m-R*.3,R*.1,m,m,R);g.addColorStop(0,'#fff6d5');g.addColorStop(.5,'#ffd166');g.addColorStop(1,'#c47f00');
    c.beginPath();c.arc(m,m,R*.82,0,Math.PI*2);c.fillStyle=g;c.fill();c.lineWidth=px*.035;c.strokeStyle='#8a5300';c.stroke();
    c.fillStyle='#5a2a00';const w=R*.2,h=R*.55,a=R*.3;
    for(const d of[-1,1]){c.beginPath();c.moveTo(m,m+d*(h+a*.2));c.lineTo(m+a,m+d*(h-a));c.lineTo(m+w*.5,m+d*(h-a));c.lineTo(m+w*.5,m);c.lineTo(m-w*.5,m);c.lineTo(m-w*.5,m+d*(h-a));c.lineTo(m-a,m+d*(h-a));c.closePath();c.fill()}
    return o;
  }
  return o;
}
/* ---------- enemy art ---------- */
// fitted, feminine plate for petite enemies: small layered pauldrons, a sleek open-face helm with a widow's peak,
// a laced corset-plate at the waist and a contoured breastplate trimmed with filigree
function femArmour(A,K,Ad,Al,Tr,e){const TrD=mix(Tr,'#000000',.2);
  const pl=(sx)=>{const X=x=>sx<0?200-x:x;const P=s=>s.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,(m,a,b)=>X(+a)+' '+b);
    return[{d:P('M54 112Q55 98 72 98L74 110Q63 112 54 112Z'),f:A},{d:P('M54 112Q64 114 74 110L74 117Q64 121 56 119Z'),f:A},
      {d:P('M54 112Q64 114 74 110'),s:Tr,w:1.4},{d:P('M56 119Q64 121 74 117'),s:Tr,w:1.1},{d:P('M58 103Q64 100 70 100'),s:Al,w:1.6},
      {d:P('M59 107Q62 105 65 107Q68 105 71 107'),s:TrD,w:.7},{d:C(X(70),104,1.1),f:K}]};
  return[
   [...pl(1),...pl(-1),{d:'M146 112Q145 98 128 98L126 110Q137 112 146 112Z',f:Ad}],
   [{d:'M82 50Q81 23 100 21Q119 23 118 50L114 50Q113 34 100 32Q87 34 86 50Z',f:A},{d:'M104 22Q119 25 118 50L114 50Q114 36 104 33Z',f:Ad},
    {d:'M95 32L100 41L105 32Z',f:A},{d:'M95 32L100 41L105 32',s:Tr,w:1},{d:'M86 50Q87 34 100 32Q113 34 114 50',s:Tr,w:1.6},{d:'M87 42Q88 30 97 25',s:Al,w:2},
    {d:'M100 21Q96 15 91 17M100 21Q104 15 109 17',s:Tr,w:1.2},{d:C(100,27,1.6),f:e.gem},
    {d:'M82 50L86 50L87 62L83 60Z',f:A},{d:'M118 50L114 50L113 62L117 60Z',f:A},{d:'M118 50L114 50L113 62L117 60Z',f:Ad}],
   [{d:'M73 136Q100 141 127 136L125 150Q100 155 75 150Z',f:A},{d:'M75 150Q100 155 125 150L124 160Q100 165 76 160Z',f:A},
    {d:'M112 139Q124 138 127 136L124 160Q118 162 112 163Z',f:Ad},{d:'M75 150Q100 155 125 150',s:K,w:1.4},{d:'M77 139Q90 142 98 141',s:Al,w:1.3},
    {d:'M97 138L103 141M103 138L97 141M97 143L103 146M103 143L97 146',s:Tr,w:.8},{d:'M76 160Q100 165 124 160',s:Tr,w:1.2},{d:'M73 136Q100 141 127 136',s:Tr,w:1.2}],
   [{d:'M70 104Q85 97 100 105Q115 97 130 104L127 137Q100 142 73 137Z',f:A},{d:'M100 105Q115 97 130 104L127 137Q114 140 100 141Z',f:Ad},
    {d:'M70 104Q85 97 100 105Q115 97 130 104',s:Tr,w:2.2},{d:'M76 107Q85 102 94 104',s:Al,w:1.8},{d:'M78 118Q86 122 94 120',s:Al,w:1},
    {d:'M86 110Q90 117 87 125Q85 129 88 133M114 110Q110 117 113 125Q115 129 112 133',s:Tr,w:.8},{d:'M100 112V134',s:Tr,w:.7},
    {d:'M73 137Q100 142 127 137',s:Tr,w:1.6},{d:C(100,110,2.2),f:Tr},{d:C(100,110,1.4),f:e.gem}]]}
const C=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const E=(x,y,rx,ry)=>`M${x-rx} ${y}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
const Rc=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}Z`;
function layers(e){
  const A=e.armour,K=mix(A,'#000000',.7),Ad='rgba(0,0,0,.24)',Al='rgba(255,255,255,.38)',Tr=e.trim,H=e.hair;
  // patchwork leather (Poor Jack): odd-coloured patches sewn over each armour piece with pale thread
  const patchwork=arm=>{
    if(e.shirtOver&&arm[2]){const W=e.top||'#e8e0d0',WD=mix(W,'#5a4a3a',.16),WL=mix(W,'#ffffff',.4);  // Harrow: piece 2 is his white shirt, worn over the leather; beat it to shreds to reach the armour
      arm[2]=[{d:'M62 100Q100 92 138 100L136 170L64 170Z',f:W},{d:'M112 98Q132 99 138 102L136 170L114 170Z',f:WD},
        {d:'M88 86L100 104L112 86Q100 90 88 86Z',f:sk},{d:'M82 84L90 85L99 101L87 96Z',f:W},{d:'M118 84L110 85L101 101L113 96Z',f:WD},{d:'M82 84L90 85L99 101',s:WD,w:.8},
        {d:'M100 104V170',s:WD,w:1},{d:C(102.5,114,1.1),f:WD},{d:C(102.5,126,1.1),f:WD},{d:C(102.5,138,1.1),f:WD},{d:C(102.5,150,1.1),f:WD},
        {d:'M76 118Q84 126 90 140M124 116Q118 128 116 142',s:mix(W,'#5a4a3a',.2),w:.9},{d:'M70 108Q80 104 92 106',s:WL,w:1.4}]}
    if(e.noHelm&&arm[1]){const Gd=mix(A,'#000000',.35);  // never a helm (August, Jamil): piece 1 is a steel gorget at the throat instead
      arm[1]=[{d:'M82 78Q100 88 118 78L124 97Q100 106 76 97Z',f:A},{d:'M100 86Q112 85 118 78L124 97Q112 103 100 104Z',f:Gd},{d:'M80 87Q100 96 120 87',s:K,w:1.2},
        {d:'M82 78Q100 88 118 78',s:Tr,w:1.6},{d:'M84 82Q92 86 98 87',s:Al,w:1.2},{d:'M76 97Q100 106 124 97',s:Tr,w:1.4},{d:C(100,96,1.8),f:Tr},{d:C(100,96,1.1),f:e.gem}]}
    if(e.circlet&&arm[1])arm[1]=[{d:'M82 41Q100 34 118 41L118 44.5Q100 37.5 82 44.5Z',f:A},{d:'M82 41Q100 34 118 41',s:Al,w:.9},{d:'M82 44.5Q100 37.5 118 44.5',s:K,w:.8},  // just a metal headband (Aisling, Jamil)
      {d:'M97.5 36.5L100 33L102.5 36.5L100 40Z',f:Tr},{d:C(100,36.6,1.1),f:e.gem}];if(e.noNasal&&arm[1])arm[1]=arm[1].filter(it=>!/^M(98 32|98\.4 33|100\.8 33)h/.test(it.d||''));  // an open helm (August): no nose-guard over his face
    if(e.bicorne&&arm[1]){const F0='#14100e',FL='#2c2533',G0=e.trim||'#c9a24a',Hh=e.hair||'#14100e',HL=mix(Hh,'#8a7a6a',.3);  // Oren (Jamil): a black felt bicorne worn side to side, gold trim, a crimson cockade, his curls under it
      arm[1]=[{d:'M80 44Q74 60 76 76Q80 70 84 54Z',f:Hh},{d:'M120 44Q126 60 124 76Q120 70 116 54Z',f:Hh},{d:'M78 52Q76 62 78 70',s:HL,w:1},
        {d:'M54 46Q70 40 82 34Q90 16 100 16Q110 16 118 34Q130 40 146 46Q132 52 118 47Q100 42 82 47Q68 52 54 46Z',f:F0},
        {d:'M82 34Q90 18 100 18Q106 18 112 26',s:FL,w:2},{d:'M54 46Q70 40 82 34Q90 16 100 16Q110 16 118 34Q130 40 146 46',s:G0,w:1.2},
        {d:'M54 46Q68 52 82 47Q100 42 118 47Q132 52 146 46',s:mix(G0,'#000000',.35),w:1.2},
        {d:C(100,34,3.2),f:'#9a2a2e'},{d:C(100,34,1.6),f:G0},{d:'M100 37L100 44',s:G0,w:1}]}
    if(e.hood&&arm[1]){const H0=e.cape,HD0=mix(H0,'#000000',.4),HL0=mix(H0,'#8fa6c8',.35);  // a cloth hood instead of a helm (August)
      arm[1]=[{d:'M76 62Q72 18 100 14Q128 18 124 62L117 64Q118 32 100 30Q82 32 83 64Z',f:H0},{d:'M104 15Q127 20 124 62L117 64Q118 36 104 30Z',f:HD0},
        {d:'M83 64Q82 32 100 30Q118 32 117 64',s:HD0,w:2.2},{d:'M80 42Q82 24 96 18',s:HL0,w:1.8},{d:'M100 14Q96 22 92 30',s:HD0,w:1},
        ...(e.faceless?[{d:'M83 50Q82 32 100 30Q118 32 117 50Q110 45 100 45Q90 45 83 50Z',f:mix(e.skin,'#120c18',.72)},{d:'M83 50Q90 45 100 45Q110 45 117 50L117 52Q110 48 100 48Q90 48 83 52Z',f:mix(e.skin,'#120c18',.5)},{d:'M110 48Q117 50 117 66Q113 73 108 76Q112 62 110 48Z',f:mix(e.skin,'#120c18',.45)}]:[])]}  // the grey men (Jamil): the face shows, only darkened by the cowl's shadow (deepest at the brow and the far side)
    if(e.noBuckle&&arm[2])arm[2]=arm[2].filter(it=>!/^M9(5 148h10|7\.5 150h5)/.test(it.d));  // Dask (Jamil): a plain midriff, no buckle
    if(e.tabard){  // August (Jamil): clean plate, no rivets or buckles, and a light tabard hung over the breastplate (falls with it)
      arm[3]=arm[3].filter(it=>!/^M(70|127) (108|128)h3/.test(it.d)&&!/^M76 108Q80/.test(it.d));
      arm[2]=arm[2].filter(it=>!(it.f===K&&/a1\.5 1\.5/.test(it.d))&&!/^M95 148h10/.test(it.d)&&!/^M97\.5 150h5/.test(it.d));
      const T0=e.tabard,TD=mix(T0,'#000000',.3),TL=mix(T0,'#ffffff',.35);
      arm[3].push({d:'M80 99Q100 104 120 99L122 170L78 170Z',f:T0},{d:'M104 103Q114 102 120 99L122 170L106 170Z',f:TD},
        {d:'M80 99Q100 104 120 99',s:Tr,w:1.4},{d:'M80 101L78 170M120 101L122 170',s:Tr,w:1.2},
        {d:'M88 112Q90 140 87 168M112 114Q110 140 113 168',s:TD,w:1},{d:'M84 104Q86 130 84 160',s:TL,w:1.2})}
    if(e.banditCap&&arm[1]){const L0=e.banditCap,LD=mix(L0,'#000000',.45),LL=mix(L0,'#c8a880',.3),St=mix(L0,'#e0c8a0',.45);  // Varro (Jamil): a dark leather cap with an eye and nose guard; a bandit's look that hides who he is
      const ring=(cx)=>`M${cx-9} 54Q${cx-9} 46 ${cx} 46Q${cx+9} 46 ${cx+9} 54Q${cx+9} 61 ${cx} 61Q${cx-9} 61 ${cx-9} 54ZM${cx-6} 54Q${cx-6} 50.5 ${cx} 50.5Q${cx+6} 50.5 ${cx+6} 54Q${cx+6} 57.5 ${cx} 57.5Q${cx-6} 57.5 ${cx-6} 54Z`;
      arm[1]=[{d:'M80 50Q78 20 100 19Q122 20 120 50L116 46Q112 34 100 34Q88 34 84 46Z',f:L0},{d:'M104 20Q121 23 120 50L116 46Q113 36 104 34Z',f:LD},
        {d:'M83 40Q100 34 117 40L118 46Q100 40 82 46Z',f:LD},{d:'M83 40Q100 34 117 40',s:LL,w:1},{d:'M86 34Q88 24 98 22',s:LL,w:1.6},{d:'M100 20V36',s:St,w:.7},
        {d:ring(93),f:L0,fr:'evenodd'},{d:ring(107),f:L0,fr:'evenodd'},{d:'M104 47Q108 45 115 49L116 55Q108 58 104 56Z',f:'rgba(0,0,0,.22)'},
        {d:'M97 44H103V66Q100 68 97 66Z',f:L0},{d:'M101 45H103V66Q102 67 101 66.6Z',f:LD},{d:'M98 46V64',s:LL,w:.7},
        {d:'M85 45Q92 43 99 45M101 45Q108 43 115 45',s:St,w:.6},{d:C(84,47,1),f:St},{d:C(116,47,1),f:St},
        {d:'M80 50L84 46L86 62L81 60Z',f:L0},{d:'M120 50L116 46L114 62L119 60Z',f:LD}]}
    if(e.bowler&&arm[1]){const F0=e.bowler,FD=mix(F0,'#000000',.45),FL=mix(F0,'#8fa6c8',.25),B0=e.bandana,BD=mix(B0,'#000000',.4),BL=mix(B0,'#c4d2e6',.3);  // Varro (Jamil, Dec 2026): a plain felt bowler and a bandana over his mouth; both fall together and bare his face
      arm[1]=[{d:'M81 60Q100 64 119 60L119 70Q117 82 100 90Q83 82 81 70Z',f:B0},{d:'M104 63Q119 62 119 60L119 70Q117 82 104 88Z',f:BD},  // the bandana, nose to chin
        {d:'M81 60Q100 64 119 60',s:BL,w:1},{d:'M85 69Q100 75 115 69M90 78Q100 83 110 78',s:BD,w:.9},{d:'M84 64Q91 67 98 67',s:BL,w:.8},
        {d:'M83 45Q81 21 100 19Q119 21 117 45Z',f:F0},{d:'M104 20Q119 23 117 45L104 45Z',f:FD},{d:'M87 36Q88 26 97 22',s:FL,w:1.5},  // crown
        {d:'M83 39Q100 36 117 39L117 45Q100 42 83 45Z',f:FD},  // plain band
        {d:'M70 47Q75 41 84 43Q100 41 116 43Q125 41 130 47Q125 51 116 49Q100 47 84 49Q75 51 70 47Z',f:F0},{d:'M100 41Q116 43 125 41Q130 44 130 47Q125 51 116 49Q100 47 100 47Z',f:FD},  // brim, curled at the sides
        {d:'M70 47Q75 41 84 43Q100 41 116 43',s:FL,w:.9}]}
    if(e.looseMail){const M=A,MD=mix(A,'#000000',.45),ML=mix(A,'#ffffff',.35),Ft='rgba(0,0,0,.28)';  // Varro (Jamil, Dec 2026): light, loose mail draped over his coat; no plates, no trim
      let R='',RL='';for(let y=14,r=0;y<172;y+=4.6,r++)for(let x=22+(r&1)*3;x<180;x+=6){R+=`M${x} ${y}q3 3.6 6 0`;RL+=`M${x+1} ${y-.6}q2 -1.6 4 0`}
      const mail=(d,folds)=>[{d,f:M},{d:R,s:MD,w:1,clip:d},{d:RL,s:ML,w:.6,clip:d},...folds.map(f=>({d:f,s:Ft,w:2.2,clip:d})),{d,s:MD,w:1}];
      const sh0=x=>`M${x(46)} 104Q${x(54)} 95 ${x(70)} 97L${x(75)} 102L${x(73)} 121Q${x(68)} 125 ${x(63)} 121Q${x(58)} 126 ${x(53)} 121Q${x(48)} 124 ${x(45)} 118Q${x(43)} 110 ${x(46)} 104Z`;
      arm[0]=[];  // no shoulder piece (Jamil): only the hat and the mail shirt
      const body='M64 100Q82 94 91 97L100 113L109 97Q118 94 136 100L138 143Q119 147 100 145Q81 147 62 143Z';
      arm[3]=[...mail(body,['M76 104Q80 124 75 143','M90 112Q92 128 88 145','M112 112Q108 128 112 145','M124 104Q120 124 125 143']),{d:'M100 113L109 97Q118 94 136 100L138 143Q119 147 100 145Z',f:Ad}];
      const hem='M63 139Q100 145 137 139L139 159Q131 164 123 160Q112 166 100 162Q88 166 77 160Q69 164 61 159Z';
      arm[3]=[...mail(hem,['M74 142Q76 152 74 162','M100 145V163','M126 142Q124 152 126 162']),{d:'M100 144Q119 145 137 139L139 159Q131 164 123 160Q112 166 100 162Z',f:Ad},...arm[3]];arm[2]=[]}  // the hem is part of the shirt
    if(e.woodCap&&arm[1]){const F0=e.woodCap,FD=mix(F0,'#000000',.4),FL=mix(F0,'#e0d0a0',.3),Q=mix(Tr,'#f0e0c0',.5),V='#d8ccb4',VD='#8a7a66';  // Isolde (Jamil): a simple woodsman's cap with a feather
      arm[1]=[{d:'M131 12Q126 26 114 38L116 39Q128 28 133 13Z',f:V},{d:'M131 12Q136 24 120 38L117 38Q130 26 131 12Z',f:VD},{d:'M132 12Q124 26 115 39',s:Q,w:.8},  // the feather, tucked in the band
        {d:'M83 42Q82 22 101 21Q118 22 118 40Z',f:F0},{d:'M104 22Q118 24 118 40L104 40Z',f:FD},{d:'M87 34Q89 26 98 24',s:FL,w:1.4},
        {d:'M80 43Q90 37 100 38Q112 37 121 41L120 46Q110 42 100 43Q90 42 81 47Z',f:F0},{d:'M100 38Q112 37 121 41L120 46Q110 42 100 43Z',f:FD},
        {d:'M80 43Q90 37 100 38Q112 37 121 41',s:FL,w:.9},{d:'M93 38L100 33L107 38',s:FD,w:.9}]}
    if(e.saxon){  // Lorcan (Jamil): light plate of Anglo-Saxon make: slim pauldrons, gilt interlace bands, a helm with its visor raised
      const knot=(x0,x1,y)=>{let d='',d2='';for(let x=x0;x<x1;x+=6){d+=`M${x} ${y}q3 -3 6 0`;d2+=`M${x} ${y}q3 3 6 0`}return[{d,s:Tr,w:.9},{d:d2,s:mix(Tr,'#000000',.3),w:.9}]};
      const sc=(it,cx,cy,k)=>({...it,m:[k,0,0,k,(1-k)*cx,(1-k)*cy]});arm[0]=arm[0].map((it,i)=>i<9?sc(it,52,112,.82):sc(it,148,112,.82));
      arm[3]=arm[3].filter(it=>!/^M(70|127) (108|128)h3/.test(it.d)&&!/^M76 108Q80/.test(it.d));arm[3].push(...knot(66,134,103),...knot(70,130,133));
      arm[2]=arm[2].filter((it,i)=>i<3||it.f===Tr||it.f===e.gem||/^M64 145\.5H/.test(it.d));
      arm[1]=[{d:'M80 52Q80 23 100 23Q120 23 120 52L115 52Q114 36 100 36Q86 36 85 52Z',f:A},{d:'M104 24Q120 27 120 52L115 52Q115 38 104 36Z',f:Ad},
        {d:'M80 52L85 52L87 68L81 65Z',f:A},{d:'M120 52L115 52L113 68L119 65Z',f:Ad},{d:'M85 52Q86 36 100 36Q114 36 115 52',s:Tr,w:1.6},  // skull and cheek-pieces
        {d:'M82 34Q83 12 100 8Q117 12 118 34Q100 28 82 34Z',f:A},{d:'M100 9Q117 13 118 34Q109 30 100 29Z',f:Ad},  // the visor, raised up over the brow
        {d:'M87 24Q93 22 98 24M102 24Q107 22 113 24',s:K,w:1.8},{d:'M90 30h2M95 30h2M103 30h2M108 30h2',s:K,w:1},{d:'M86 20Q90 12 98 10',s:Al,w:1.6},
        {d:'M100 8V30',s:Tr,w:1.6},{d:'M82 34Q100 28 118 34',s:Tr,w:1.2},{d:C(81,38,2),f:Tr},{d:C(119,38,2),f:Tr},{d:C(81,38,.9),f:K},{d:C(119,38,.9),f:K}]}
    if(e.cavalier){const H0='#14100e',HL0='#2c2533',BL=mix(A,'#000000',.45),BLL=mix(A,'#ffffff',.15),Br=Tr;  // Miguel (Jamil's reference): a wide black hat, a leather cuera with crossed belts, a broad belt
      arm[1]=[{d:E(100,41,36,6.5),f:H0},{d:'M64 41Q100 34 136 41',s:HL0,w:1.2},{d:'M80 41Q80 14 100 12Q120 14 120 41Q100 37 80 41Z',f:H0},{d:'M100 13Q120 15 120 41Q110 38 100 38Z',f:'#0a080c'},{d:'M88 14Q100 20 112 14',s:'#0a080c',w:1.2},
        {d:'M87 32Q88 22 97 19',s:HL0,w:1.6},{d:'M80 36Q100 32 120 36L120 40Q100 36 80 40Z',f:'#3a1418'},{d:'M66 44Q100 50 134 44',s:'#0a080c',w:1.4}];base.push(...arm[1]);arm[1]=[];  // his hat is part of him (no hat piece in his fight: it never comes off)
      arm[3]=arm[3].filter(it=>!/^M(70|127) (108|128)h3/.test(it.d)&&!/^M76 108Q80/.test(it.d)&&!(it.f===e.gem||/^M[0-9.]+ 118a3/.test(it.d)));
      arm[3].push({d:'M66 101L72 99L134 136L128 138Z',f:BL},{d:'M134 101L128 99L66 136L72 138Z',f:BL},{d:'M72 99L134 136',s:BLL,w:.8},{d:'M128 99L66 136',s:BLL,w:.8},  // crossed belts
        {d:Rc(97,115,6,6),f:Br},{d:Rc(98.5,116.5,3,3),f:BL},{d:'M100 96V136',s:K,w:1.2},{d:C(100,106,1),f:Br},{d:C(100,128,1),f:Br});
      arm[2]=arm[2].filter(it=>!/^M9(5 148h10|7\.5 150h5)/.test(it.d)).concat([{d:Rc(62,135,76,9),f:BL},{d:Rc(62,135,76,1.5),f:BLL},{d:Rc(93,134,14,11),f:Br},{d:Rc(96,137,8,5),f:BL}])}
    if(e.mail){let R='';for(let y=14,r=0;y<172;y+=3.6,r++)for(let x=24+(r&1)*2;x<178;x+=4)R+=`M${x} ${y}q2 2.6 4 0`;  // chain mail: rows of interlocked rings over every plate
      const mc=mix(A,'#000000',.55);arm.forEach((p,i)=>{if(p&&(!Array.isArray(e.mail)||e.mail.includes(i)))arm[i]=p.flatMap(it=>it.f===A||it.f===Ad?[it,{d:R,s:mc,w:1.1,clip:it.d,m:it.m}]:[it])})}
    if(!e.patch)return arm;const P1=mix(A,'#000000',.32),P2=mix(A,'#d8b080',.28),P3=mix(A,'#4a5a30',.45),th=mix(Tr,'#f0e0c0',.45);
    const sew=(x0,y0,x1,y1)=>{let d='';const n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/3));for(let i=0;i<n;i+=2){const a=i/n,b=Math.min(1,(i+1)/n);d+=`M${x0+(x1-x0)*a} ${y0+(y1-y0)*a}L${x0+(x1-x0)*b} ${y0+(y1-y0)*b}`}return{d,s:th,w:.7}};
    const patch=(x,y,w,h,f)=>[{d:`M${x} ${y+1}L${x+w-1} ${y}L${x+w} ${y+h-1}L${x+1} ${y+h}Z`,f},sew(x,y+1,x+w-1,y),sew(x+w-1,y,x+w,y+h-1),sew(x+w,y+h-1,x+1,y+h),sew(x+1,y+h,x,y+1)];
    arm[0].push(...patch(38,103,13,11,P2),...patch(146,101,12,12,P3),sew(34,120,60,126));
    {const sc=(it,cx,cy,k)=>({...it,m:[k,0,0,k,(1-k)*cx,(1-k)*cy]});arm[0]=arm[0].map((it,i)=>(i<9||(i>=18&&i<23)||i===28)?sc(it,46,110,1.32):sc(it,154,110,1.32))}  // Jack: big, sagging leather pauldrons over the whole shoulder
    arm[1]=[{d:'M77 60Q74 20 100 17Q126 20 123 60L116 62Q117 33 100 31Q83 33 84 62Z',f:A},{d:'M104 18Q125 22 123 60L116 62Q117 36 104 31Z',f:Ad},
      {d:'M84 62Q83 33 100 31Q117 33 116 62',s:K,w:2},{d:'M82 40Q84 26 96 21',s:Al,w:2},...patch(86,22,10,9,P1),...patch(108,36,8,12,P3),sew(100,17,100,31),sew(80,50,84,62)];  // a patched leather hood
    arm[2].push(...patch(72,139,16,12,P3),...patch(110,148,15,11,P2));
    arm[3].push(...patch(67,104,17,14,P1),...patch(107,117,19,13,P2),...patch(86,124,10,9,P3),sew(100,97,100,134),{d:Rc(62,128,76,4),f:mix(A,'#000000',.5)},{d:Rc(96,127,8,6),f:Tr});  // a cord belt
    return arm};
  const sk=e.skin,skL=mix(sk,'#fff4e0',.25),skS=mix(mix(sk,'#5a3050',.25),'#000000',.12),skD=mix(mix(sk,'#3a1a40',.35),'#000000',.2),HL=e.sheen?mix(H,e.sheen,.75):mix(H,'#e8d8c8',.3),HD=mix(H,'#000000',.45),HM=e.sheen?mix(H,e.sheen,.45):mix(H,'#ffffff',.12);
  const lip=mix(sk,e.fem?'#8a1a30':'#9a4a4a',e.fem?.6:.3),lipD=mix(lip,'#000000',.3),lipL=mix(lip,'#ffffff',.3),brow=mix(H,'#000000',.3);
  const cp=e.cape,cpD=mix(cp,'#000000',.45),cpL=mix(cp,'#8a7aa0',.25),ln=e.lining,lnL=mix(ln,'#ffffff',.2),lnD=mix(ln,'#000000',.35);
  const base=[],ZT='M58 100Q100 92 142 100Q146 118 137 136Q130 152 131 170L69 170Q70 152 63 136Q54 118 58 100Z';  // Zabulon: a V-shaped torso, broad chest to a narrow waist
  const zR=(a,y)=>{const c=Math.cos(a*Math.PI/180),n=Math.sin(a*Math.PI/180);return[c,n,-n,c,100,y]},zHalo=bk=>e.zab?[-15,15].flatMap(a=>[  // Zabulon (Jamil): two gold halo rings crossed diagonally, low round the brow like a crown
    {d:'M-22 0A22 5 0 0 '+(bk?1:0)+' 22 0',s:mix(Tr,'#000000',bk?.45:.15),w:2.2,m:zR(a,41)},{d:'M-22 0A22 5 0 0 '+(bk?1:0)+' 22 0',s:bk?mix(Tr,'#000000',.2):mix(Tr,'#fff2c4',.45),w:.8,m:zR(a,bk?40.4:41.6)}]):[];
  if(e.zab){const W='#141018',WD='#0a080c',WL='#2c2533',WH='#3d3445',fl=[1,0,0,1,0,0],fr=[-1,0,0,1,200,0];  // black wings, raised behind the shoulders
    for(const m of[fl,fr])base.push({d:'M72 104Q56 58 36 12Q22 16 8 38Q2 64 6 92L12 86L12 110L19 102L20 126L28 116L30 140L38 128L42 152L50 134L56 154L60 126Z',f:W,m},
      {d:'M36 12Q22 16 8 38Q2 64 6 92L12 86Q10 60 18 40Q26 24 36 12Z',f:WD,m},
      {d:'M66 96Q48 54 34 18M58 112Q40 80 22 46M54 128Q34 104 14 70M50 142Q34 124 18 100',s:WL,w:1.4,m},
      {d:'M34 18Q24 22 14 40M44 46Q30 52 20 66M48 72Q34 80 22 94',s:WH,w:1,m},{d:'M60 126L50 134M48 116L38 128M40 108L28 116',s:WD,w:1.2,m})}
  base.push(...zHalo(1));
  // cape behind the body, with high collar
  const capeAt=base.length;base.push({d:'M38 100Q18 140 12 170L188 170Q182 140 162 100Q130 92 100 96Q70 92 38 100Z',f:cp},
    {d:'M24 140Q16 156 12 170L36 170Q30 158 32 140Z',f:ln},{d:'M176 140Q184 156 188 170L164 170Q170 158 168 140Z',f:lnD},
    {d:'M30 120Q24 146 22 170M44 112Q38 142 40 170M156 112Q162 142 160 170M170 120Q176 146 178 170',s:cpD,w:2},{d:'M34 112Q28 136 26 160',s:cpL,w:1.2},
    {d:'M80 100Q60 78 62 40Q74 62 90 80Q91 90 92 100Z',f:cp},{d:'M120 100Q140 78 138 40Q126 62 110 80Q109 90 108 100Z',f:cpD},
    {d:'M82 98Q67 78 67 50Q77 68 90 82Z',f:ln},{d:'M118 98Q133 78 133 50Q123 68 110 82Z',f:lnD},
    {d:'M62 40Q60 70 80 100',s:Tr,w:1.4},{d:'M138 40Q140 70 120 100',s:mix(Tr,'#000000',.3),w:1.4});
  if(e.noCape)base.splice(capeAt,base.length-capeAt);  // no cloak at all (Harrow: a street boss in his shirtsleeves)
  else if(e.patch||e.petite||e.robe||e.noCollar||e.seaCollar)base.splice(capeAt+5,6);
  if(e.patch&&!e.noCape){  // Jack (Jamil): a patchwork beggar's cloak, torn: ragged edges, rips, mismatched sewn patches
    const CO='M38 100Q100 92 162 100L166 112L170 110L173 124L178 122L180 138L185 136L186 152L190 150L190 170L10 170L10 150L14 152L15 136L20 138L22 122L27 124L30 110L34 112Z';
    base[capeAt]={d:CO,f:cp};const q1=mix(cp,'#6a4a2a',.45),q2=mix(cp,'#3a4a2a',.5),q3=mix(cp,'#5a2a2a',.4),th=mix(Tr,'#f0e0c0',.4),rip='#0c0a10';
    const pt=(pts,f)=>{const d='M'+pts.map(p=>p.join(' ')).join('L')+'Z';let s='';for(let i=0;i<pts.length;i++){const[a,b]=pts[i],[c,g]=pts[(i+1)%pts.length],n=Math.max(2,Math.round(Math.hypot(c-a,g-b)/3));for(let k=0;k<n;k+=2)s+=`M${a+(c-a)*k/n} ${b+(g-b)*k/n}L${a+(c-a)*(k+1)/n} ${b+(g-b)*(k+1)/n}`}
      return[{d,f,clip:CO},{d:s,s:th,w:.7,clip:CO}]};
    base.splice(capeAt+5,0,...pt([[18,128],[34,126],[35,146],[16,148]],q1),...pt([[22,152],[40,150],[42,170],[20,170]],q2),...pt([[160,118],[176,120],[178,138],[161,136]],q3),
      ...pt([[164,146],[184,144],[186,164],[166,166]],q1),...pt([[40,104],[56,102],[55,114],[41,116]],q2),
      {d:'M26 158L30 146L33 160L31 170L28 170Z',f:rip},{d:'M170 152L173 141L176 154L174 162Z',f:rip},{d:'M44 130L47 122L49 133Z',f:rip},  // rips
      {d:'M28 146L30 140M32 146L35 141M171 141L169 136M174 142L177 137',s:cpD,w:.9})}  // frayed threads at the rips
  const PET=!!e.petite;if(PET)for(let i=capeAt;i<base.length;i++)base[i].m=[.8,0,0,1,20,0];  // slimmer cloak for a petite frame
  if(e.fur)base.push({d:'M56 104Q70 90 100 92Q130 90 144 104Q130 98 100 100Q70 98 56 104Z',f:e.fur},{d:'M60 101L63 97M68 98L70 93M78 96L79 91M122 96L121 91M132 98L130 93M140 101L137 97',s:mix(e.fur,'#ffffff',.3),w:1.2});
  const headAt=[];  // [from,to) ranges of head items (face, hair, ...), moved down together by e.headDy
  if(e.style==='wavy')base.push({d:'M80 40Q72 52 76 64Q70 72 76 80Q74 88 82 90Q88 88 90 84L110 84Q112 88 118 90Q126 88 124 80Q130 72 124 64Q128 52 120 40Z',f:HD},  // Zabulon (Jamil): medium-length wavy hair to the jaw
    {d:'M78 66Q74 74 78 80M122 66Q126 74 122 80',s:H,w:1.2});
  headAt.push([base.length]);if(e.style==='long')base.push({d:'M80 44Q68 84 64 124Q76 132 88 120Q84 90 86 56Z',f:H},{d:'M120 44Q132 84 136 124Q124 132 112 120Q116 90 114 56Z',f:HD},
    {d:'M76 66Q72 96 70 120M82 62Q78 92 78 116',s:HM,w:1.2},{d:'M124 66Q128 96 130 120M118 62Q122 92 122 116',s:H,w:1.2},{d:'M78 58Q74 84 72 104',s:HL,w:1});headAt[headAt.length-1].push(base.length);
  const rarm=[{d:'M140 100Q158 104 163 126L167 170L143 170L139 128Z',f:sk},{d:'M156 110Q163 120 163 130L167 170L158 170Q160 140 156 110Z',f:skS},{d:'M141 128Q143 150 145 170L149 170Q147 148 147 130Z',f:skS},
    {d:'M152 118Q156 132 158 150',s:skD,w:1}];
  if(PET)base.push({d:E(63,110,8,8),f:sk},{d:E(61,108,4,4),f:skL},{d:E(137,110,8,8),f:sk},{d:E(140,112,4,5),f:skS},
    {d:'M68 101Q100 95 132 101Q131 121 121 137Q118 146 124 154Q130 162 130 170L70 170Q70 162 76 154Q82 146 79 137Q69 121 68 101Z',f:sk});  // hourglass (Jamil): a narrower waist, fuller hips
  else if(e.tunic){const T=e.top;base.push({d:E(50,112,12,11),f:T},{d:E(46,110,6,6),f:mix(T,'#ffffff',.15)},{d:E(150,112,12,11),f:T},{d:E(155,114,6,7),f:mix(T,'#000000',.3)},  // Varro: sleeves of his tunic
    {d:'M60 100Q100 92 140 100L135 170L65 170Z',f:T})}
  else base.push({d:E(50,112,12,11),f:sk},{d:E(46,110,6,6),f:skL},{d:E(150,112,12,11),f:sk},{d:E(155,114,6,7),f:skS},
    {d:e.zab?ZT:'M60 100Q100 92 140 100L135 170L65 170Z',f:sk});
  const torsoAt=base.length;
  if(PET){const T=e.top,TD=mix(T,'#000000',.4),TL=mix(T,'#ffffff',.18);  // sleeveless gown, plunging neckline, waist belt
    base.push({d:'M70 103Q100 98 130 103Q129 122 120 137Q117 146 123 154Q128 162 128 170L72 170Q72 162 77 154Q83 146 80 137Q71 122 70 103Z',f:T},{d:'M112 101Q128 101 130 103Q129 122 120 137Q117 146 123 154Q128 162 128 170L112 170Z',f:'rgba(0,0,0,.25)'},
      // a modest feminine bust under the gown: two soft curves lit from the upper left, shadowed beneath
      ...(e.bust?[  // bust (Aisling): fuller curves under a white silk gown, a gold-trimmed neckline and a garnet pendant; only seen once her armour is off
        {d:E(86,120,15,12.5),f:mix(T,'#ffffff',.12)},{d:E(114,120,15,12.5),f:mix(T,'#000000',.06)},{d:E(119,124,8,7),f:'rgba(0,0,0,.2)'},
        {d:'M72 126Q85 138 98 129',s:TD,w:1.8},{d:'M102 129Q115 138 128 126',s:TD,w:1.8},
        // shredded (Jamil): the gown is torn away from her shoulders, collarbone and midriff; skin shows only there
        {d:'M70 103Q100 98 130 103L130 107L127 110L124 106L121 111L118 107L114 110L110 106L90 106L86 110L82 107L79 111L76 106L73 110L70 107Z',f:sk},
        {d:'M110 106L114 110L118 107L121 111L124 106L127 110L130 107L130 103Q122 101 112 101Z',f:skS},
        {d:'M80 104Q90 103 96 106M104 106Q110 103 120 104',s:skS,w:.9},                                                  // collarbones
        {d:'M80 133L83 134L87 128L91 133L95 129L99 134L103 129L107 133L111 128L115 134L119 129L120 133L119 146L81 146Z',f:sk},  // a bare midriff under the torn bodice
        {d:'M112 131L115 134L119 129L120 133L119 146L112 146Z',f:skS},{d:E(100,140,.9,1.3),f:skS},{d:'M86 136Q92 140 98 139',s:skS,w:.7},
        {d:'M80 133L83 134L87 128L91 133L95 129L99 134L103 129L107 133L111 128L115 134L119 129L120 133',s:TD,w:.9}]:[
      {d:E(87,119,12.5,10.5),f:typeof ART2!=='undefined'&&ART2&&!e.bust?'#3a2058':mix(T,'#ffffff',.1)},{d:E(113,119,12.5,10.5),f:mix(T,'#000000',.05)},{d:E(117,122,7,6),f:'rgba(0,0,0,.2)'},
      {d:'M75 124Q86 134 98 127',s:TD,w:1.8},{d:'M102 127Q114 134 125 124',s:TD,w:1.8}]),
      {d:'M77 114Q83 107 92 108',s:typeof ART2!=='undefined'&&ART2?'#5e3a8a':TL,w:1.3},{d:'M106 109Q112 107 118 110',s:TL,w:.8},
      {d:'M85 101Q93 104 100 133Q107 104 115 101Z',f:sk},{d:'M107 104Q103 112 100 133Q104 112 113 102Z',f:skS},
      {d:'M85 101Q94 105 100 133M115 101Q106 105 100 133',s:TD,w:1.3},{d:'M86 102Q94 106 99.6 130',s:Tr,w:.6},
      {d:'M92 108Q96 116 98.6 125',s:skS,w:.8},{d:'M74 112Q78 104 84 103',s:TL,w:1.2},
      {d:'M75 146Q100 151 125 146L125 151Q100 156 75 151Z',f:Tr},{d:C(100,152,2),f:e.gem},
      {d:'M86 157L83 170M100 157V170M114 157L117 170',s:TD,w:1},{d:'M92 158L91 170',s:TL,w:.8},
      ...(e.bust?[{d:'M85 101Q94 105 100 133M115 101Q106 105 100 133',s:Tr,w:1.1},{d:'M92 104Q100 110 108 104',s:Tr,w:.7},{d:C(100,112,1.8),f:Tr},{d:C(100,112,1.1),f:'#a8245a'}]:[]))}
  else if(e.top)base.push({d:'M64 102Q100 95 136 102L134 170L66 170Z',f:e.top},{d:'M112 101Q134 101 136 104L134 170L114 170Z',f:'rgba(0,0,0,.25)'},
    ...(e.shirt?[{d:'M78 142Q86 148 92 158M120 140Q114 150 112 162',s:mix(e.top,'#5a4a3a',.25),w:1},
      ...(e.shirtOver?[{d:'M66 160L72 150L76 162L82 149L88 163L94 151L100 164L106 150L112 163L118 149L124 162L128 151L134 161L134 170L66 170Z',f:mix(e.top,'#2a1a12',.55)}]:[])]:[  // a loose shirt shows no body under it, only a crease or two
    {d:'M86 101Q100 112 114 101L114 104Q100 116 86 104Z',f:mix(e.top,'#000000',.4)},{d:'M100 110V168',s:mix(e.top,'#000000',.3),w:1.2},
    {d:'M70 120Q76 140 72 168M128 120Q124 140 128 168',s:mix(e.top,'#000000',.3),w:1.2}]),{d:'M74 110Q86 105 96 106',s:'rgba(255,255,255,.14)',w:1.6},
    {d:'M88 104L90 108M94 106L95 110M105 106L104 110M111 104L109 108',s:Tr,w:.9});
  if(PET&&e.tattered){const T=e.top,TD=mix(T,'#000000',.45),TL=mix(T,'#ffffff',.25),G='M70 103Q100 98 130 103Q129 122 120 137Q117 146 123 154Q128 162 128 170L72 170Q72 162 77 154Q83 146 80 137Q71 122 70 103Z';
    base.push(  // Morwen (Jamil): her gown torn in the fight: slashes showing skin, a ragged shoulder, frayed edges, dust (no blood)
      {d:'M79 125L84 124L88 129L93 131L97 137L94 138L89 134L85 132L82 129L78 128Z',f:sk,clip:G},{d:'M84 124L88 129L93 131L97 137',s:TD,w:.8,clip:G},
      {d:'M118 132L121 130L124 136L122 141L125 146L121 147L119 141L117 137Z',f:sk,clip:G},{d:'M121 130L124 136L122 141L125 146',s:TD,w:.8,clip:G},
      {d:'M70 103L78 102L76 106L79 109L74 110L75 114L71 113Z',f:sk},{d:'M78 102L76 106L79 109L74 110L75 114',s:TD,w:.8},
      {d:'M72 170L74 163L77 168L80 160L83 167L85 170Z',f:sk,clip:G},{d:'M128 170L126 162L123 168L120 161L117 170Z',f:sk,clip:G},
      {d:'M108 158L110 166L112 158L114 165',s:TD,w:.8,clip:G},{d:'M88 158L86 164M92 160L91 166',s:TL,w:.6,clip:G},
      {d:E(110,124,5,3),f:'rgba(120,100,90,.25)',clip:G},{d:E(86,154,6,3),f:'rgba(120,100,90,.25)',clip:G},{d:'M96 112L99 110M83 140L86 141',s:TL,w:.6,clip:G})}
  if(e.shirt&&!PET){const W=e.top,WD=mix(W,'#5a4a3a',.35);  // a white button-down shirt open at the top (Harrow): an open collar showing the throat, a button line
    base.push({d:'M88 86L100 104L112 86Q100 90 88 86Z',f:sk},{d:'M100 104L98 101',s:skS,w:1},
      {d:'M82 84L90 85L99 101L87 96Z',f:W},{d:'M118 84L110 85L101 101L113 96Z',f:WD},{d:'M82 84L90 85L99 101',s:WD,w:.8},
      {d:C(100,116,1),f:WD},{d:C(100,124,1),f:WD});}
  else if(!PET&&!e.tunic)base.push({d:'M71 110Q86 126 99 115L99 121Q86 131 71 117Z',f:skS},  // pecs and abs: male bare torsos only (Jamil: not on Aisling)
    {d:'M101 115Q114 126 129 110L129 117Q114 131 101 121Z',f:skS},
    {d:'M100 121V152',s:skS,w:1.6},{d:'M89 134H98M102 134H111M90 144H98M102 144H110',s:skS,w:1.4},{d:C(100,154,1.4),f:skD},
    {d:'M76 103Q87 106 96 104M104 104Q113 106 124 103',s:skS,w:1.6},{d:'M128 103Q141 102 139 110L135 170L124 170Q130 140 128 103Z',f:'rgba(30,10,40,.22)'},
    {d:'M73 107Q84 103 94 107',s:skL,w:2},{d:'M80 120Q86 124 92 122',s:skL,w:1.2},{d:'M118 126Q122 140 120 156',s:skD,w:1});
  if(e.zab){for(let i=torsoAt;i<base.length;i++)if(!base[i].clip)base[i].clip=ZT}
  if(e.zab)base.push({d:'M70 112Q84 130 99 119M101 119Q116 130 130 112',s:skD,w:1.8},{d:'M74 128L80 132M73 136L80 139M126 128L120 132M127 136L120 139',s:skS,w:1.4},  // muscular: heavier pecs, serratus, obliques
    {d:'M80 150Q90 158 98 156M120 150Q110 158 102 156',s:skS,w:1.4},{d:'M88 130H98M102 130H112',s:skS,w:1.2},{d:'M64 104Q60 116 66 126M136 104Q140 116 134 126',s:skS,w:1.6});
  if(e.wraps&&!e.top){  // Poor Jack (Jamil): grubby linen bandages wound round his chest under the armour, so he is never bare
    const BL='#d8ccb4',BM='#a89880',BD='#6a5e4e';
    const TO='M59 99Q100 91 141 99L136 171L64 171Z';  // the bandages wrap the whole torso, edge to edge (Jamil: no bare skin at the sides)
    for(const[y,t]of[[99,-2],[108,2],[117,-1],[126,3],[135,-2],[144,1],[152,-1]]){
      base.push({d:`M56 ${y+t}L144 ${y-t}L144 ${y-t+9.5}L56 ${y+t+9.5}Z`,f:BL,clip:TO},{d:`M114 ${y-t*.3}L144 ${y-t}L144 ${y-t+9.5}L114 ${y-t*.3+9.5}Z`,f:BM,clip:TO},
        {d:`M120 ${y-t*.4}Q132 ${y-t+3} 144 ${y-t}L144 ${y-t+9.5}Q132 ${y-t+11} 120 ${y-t*.4+9.5}Z`,f:'rgba(40,20,30,.18)',clip:TO},
        {d:`M56 ${y+t+9.5}L144 ${y-t+9.5}`,s:BD,w:.9,clip:TO},{d:`M74 ${y+t*.7+2.5}L90 ${y+t*.4+3}`,s:'#f4ecdc',w:.8,clip:TO})}
    for(const[cx,s]of[[50,1],[150,-1]])for(const[dy,r]of[[-5,0],[1,1],[7,2]])  // the shoulders are wound too
      base.push({d:E(cx,112+dy,13-r*1.2,3.6),f:r===2?BM:BL,clip:E(cx,112,12.5,11.5)},{d:`M${cx-12} ${112+dy+3}Q${cx} ${112+dy+5} ${cx+12} ${112+dy+3}`,s:BD,w:.8,clip:E(cx,112,12.5,11.5)});
    base.push({d:'M74 100L132 158L125 162L67 104Z',f:BL,clip:TO},{d:'M100 126L132 158L125 162L96 130Z',f:BM,clip:TO},{d:'M67 104L125 162',s:BD,w:.9,clip:TO},  // a strap across the chest
      {d:'M128 150L136 156L133 160Z',f:BM},{d:'M66 122L60 127L65 129Z',f:BL})}  // loose ends
  if(!PET&&!e.zab)base.push({d:Rc(65,158,70,12),f:e.cloth},{d:Rc(65,158,70,3),f:'rgba(0,0,0,.3)'},...(e.noBuckle?[]:[{d:Rc(95,157,10,9),f:Tr},{d:Rc(97,159,6,4),f:e.cloth},{d:Rc(96,157.5,8,1),f:'rgba(255,255,255,.4)'}]));
  if(e.seaCollar){const C0=e.cape,CD=mix(C0,'#000000',.45),CL=mix(C0,'#8fa6c8',.3),Ln=e.lining;  // Oren (Jamil): a sea captain's greatcoat collar, broad and turned down
    base.push({d:'M66 96Q80 84 96 90L92 106Q78 102 64 102Z',f:C0},{d:'M134 96Q120 84 104 90L108 106Q122 102 136 102Z',f:CD},
      {d:'M66 96Q80 84 96 90',s:CL,w:1.4},{d:'M64 102Q78 102 92 106',s:Ln,w:1.6},{d:'M136 102Q122 102 108 106',s:Ln,w:1.6},
      {d:'M96 90L100 102L104 90',s:CD,w:1.2})}  // no tall cloak collar: a beggar's cloak (Jack), and Morwen (Jamil)
  // neck, chain clasp and brooch
  if(PET)base.push({d:'M93 72L93 99L107 99L107 72Z',f:sk},{d:'M93 90Q84 97 70 101L130 101Q116 97 107 90Z',f:sk},{d:'M103 74L107 74L107 98L103 98Z',f:skS},
    {d:'M95 94Q100 97 105 94',s:skS,w:1},{d:C(72,101,1.6),f:Tr},{d:C(128,101,1.6),f:Tr},
    // the amulet on a fine chain, resting at the neckline
    {d:'M93 93Q95 108 100 117Q105 108 107 93',s:Tr,w:.9},{d:E(100,121.5,3.4,4.4),f:Tr},{d:E(100,121.5,2.3,3.2),f:e.gem},{d:C(99.2,120.4,.8),f:mix(e.gem,'#ffffff',.7)},{d:'M98.6 126L100 129L101.4 126Z',f:Tr});
  else base.push({d:'M92 72L92 99L108 99L108 72Z',f:sk},{d:'M92 90Q80 97 62 100L138 100Q120 97 108 90Z',f:sk},{d:'M103 74L108 74L108 98L103 98Z',f:skS},
    {d:'M95 82L98 98M105 82L102 98',s:skS,w:1},{d:'M94 100Q100 103 106 100',s:skS,w:1.2},
    ...(e.zab||e.coat?[]:[{d:'M84 100Q92 107 100 106Q108 107 116 100',s:Tr,w:1.3},{d:'M85 101Q92 108 100 107',s:'rgba(255,255,255,.3)',w:.6},
    {d:C(100,106,4.2),f:Tr},{d:C(100,106,2.8),f:e.gem},{d:C(99,105,1),f:mix(e.gem,'#ffffff',.7)},{d:C(84,100,2),f:Tr},{d:C(116,100,2),f:Tr}]));
  if(e.coat){const T=e.top,W=e.coat,WD=mix(W,'#000000',.4),TD=mix(T,'#000000',.45),TL=mix(T,'#8fa6c8',.2);  // Varro (Jamil, Dec 2026): a plain wool sack coat over a waistcoat and a collarless shirt, no adornments
      base.push({d:'M88 92L100 100L112 92L114 99L100 108L86 99Z',f:'#d8ccb4'},{d:'M86 99L100 108L114 99L116 170L84 170Z',f:W},{d:'M100 108L114 99L116 170L100 170Z',f:WD},  // shirt band, waistcoat
        {d:'M100 108V170',s:WD,w:1},{d:C(102.5,118,1),f:WD},{d:C(102.5,128,1),f:WD},{d:C(102.5,138,1),f:WD},{d:C(102.5,148,1),f:WD},
        {d:'M82 95L86 99L92 140L84 170L80 170Z',f:T},{d:'M118 95L114 99L108 140L116 170L120 170Z',f:TD},{d:'M82 95L86 99L92 140',s:TL,w:.9},{d:'M118 95L114 99L108 140',s:TD,w:1},  // lapels
        {d:'M68 104Q72 130 70 168M132 104Q128 130 130 168',s:TD,w:1.2},{d:'M70 106Q78 102 82 100',s:TL,w:1.4})}
  // a woman's face (Morwen): widest at the cheekbones, a soft V jaw to a small rounded chin (manhwa-style references
  // from Jamil); men keep the broad, square jaw
  const face=e.fem?'M86 38L85.8 49Q85.4 56 87 61L91.6 68.2Q93.4 72.6 100 72.4Q106.6 72.6 108.4 68.2L113 61Q114.6 56 114.2 49L114 38Q100 31 86 38Z':'M82 49Q82 67 86 75Q91 82 100 82Q109 82 114 75Q118 67 118 49Q118 33 100 32Q82 33 82 49Z';
  // V2 art: an enemy with a hand-pixelled face (pxFace, see FACES in pixel.js) keeps only the face shape here
  const PX=!!(e.pxFace&&typeof ART2!=='undefined'&&ART2);
  if(!e.fem)base.push({d:E(83,57,3.5,5),f:sk},{d:E(117,57,3.5,5),f:skS},{d:E(83,57,1.4,2.5),f:skD},{d:E(117,57,1.4,2.5),f:skD});  // her hair covers her ears
  headAt.push([base.length]);base.push({d:face,f:sk});
  // long hair (women): two full locks falling from under the helm past the jaw, over the collarbones, in front of the cloak
  if(e.fem&&e.style==='long')base.push(
    {d:'M87 42Q79 62 81 84Q82 97 76 110Q87 107 91 93Q93 78 90 58Z',f:H},{d:'M113 42Q121 62 119 84Q118 97 124 110Q113 107 109 93Q107 78 110 58Z',f:HD},
    {d:'M85 52Q81 70 83 88Q83 98 80 104',s:HL,w:1.3},{d:'M88 62Q87 80 88 94',s:HM,w:.9},{d:'M116 54Q119 72 117 90',s:HM,w:1.1},{d:'M112 66Q113 82 112 96',s:H,w:.8});headAt[headAt.length-1].push(base.length);
  if(!PX)base.push({d:E(100,84,9,3),f:'rgba(20,0,20,.3)'},
    {d:'M108 35Q117 41 117 52Q117 70 108 79Q112 64 110 50Z',f:skS},{d:'M112 46Q116 58 112 72',s:skD,w:1},{d:'M84 46Q83 58 86 68',s:skL,w:1},
    {d:E(92,52.5,5,2.2),f:skS},{d:E(108,52.5,5,2.2),f:skS},{d:E(92,40,6,3),f:skL},{d:'M86 63Q90 67.5 94 66.5',s:skS,w:1.4},{d:'M106 66.5Q110 67.5 114 63',s:skS,w:1.4},
    {d:E(88,62,3,2),f:mix(sk,'#c05060',.15)},{d:'M92 79Q100 83 108 79',s:skL,w:1});
  if(e.stubble&&!PX)base.push({d:'M85 64Q86 76 93 80Q100 84 107 80Q114 76 115 64Q110 72 100 74Q90 72 85 64Z',f:mix(sk,H,.3)});
  if(e.goatee&&!PX)base.push({d:'M89 70Q94 67.5 100 69Q106 67.5 111 70Q108 72 106 71Q100 70.5 94 71Q92 72 89 70Z',f:H},{d:'M89 70Q87 73 88 76M111 70Q113 73 112 76',s:H,w:1.2},  // Miguel: moustache and a pointed goatee
    {d:'M95 77Q100 76 105 77Q104 84 100 88Q96 84 95 77Z',f:H},{d:'M100 77Q104 77 105 77Q104 84 100 88Z',f:HD},{d:'M97 79L98 84',s:HL,w:.7});
  if(e.beard&&!PX)base.push({d:'M84 61Q85 78 93 82Q100 86 107 82Q115 78 116 61Q114 71 108 75Q100 78 92 75Q86 71 84 61Z',f:H},{d:'M100 75Q106 80 108 82Q115 78 116 61Q114 71 108 75Z',f:HD},
    {d:'M92 71Q100 68.5 108 71Q104 72.5 100 72Q96 72.5 92 71Z',f:H},{d:'M88 72L89 78M93 76L94 81M100 77V83M107 76L106 81M112 72L111 78',s:HD,w:1},{d:'M86 66Q88 75 93 79M90 74Q92 79 95 81',s:HL,w:.9});
  if(e.expr==='weary'&&!PX)base.push({d:E(92,53.6,6,3.6),f:'rgba(50,15,40,.3)'},{d:E(108,53.6,6,3.6),f:'rgba(50,15,40,.34)'},
    {d:'M87.5 57.2Q92 59.6 96.5 57.4M103.5 57.4Q108 59.6 112.5 57.2',s:'rgba(60,20,45,.4)',w:1.3},{d:'M88.5 59Q92 60.6 95.5 59.2M104.5 59.2Q108 60.6 111.5 59',s:'rgba(60,20,45,.22)',w:1},
    {d:'M94 66Q91.4 71 93 76.4M106 66Q108.6 71 107 76.4',s:'rgba(60,20,45,.3)',w:1.1});
  if(e.scar&&!PX)base.push({d:'M109 40L113 58',s:mix(sk,'#7a2a2a',.5),w:1.6},{d:'M110.2 40L114.2 58',s:skL,w:.7});
  // a merchant's doublet with a chain of office (story NPCs: robe:1)
  if(e.robe){const D=e.cloth,DD=mix(D,'#000000',.35),DL=mix(D,'#ffffff',.15);base.push({d:'M58 100Q100 86 142 100L140 170L60 170Z',f:D},{d:'M100 92Q122 92 142 100L140 170L100 170Z',f:DD},
    {d:'M86 94L100 108L114 94',s:DL,w:2},{d:'M100 108V170',s:DD,w:1.4},{d:C(100,118,1.6),f:Tr},{d:C(100,130,1.6),f:Tr},{d:C(100,142,1.6),f:Tr},
    {d:'M74 100Q100 128 126 100',s:Tr,w:1.8},{d:C(100,120,4.5),f:Tr},{d:C(100,120,2.6),f:e.gem})}
  // a wooden crutch under the left arm (Poor Jack's bad leg): worn pole, padded top, hand grip
  if(e.crutch){const W='#a88a60',WL='#d8c49a',WD='#5a4024';base.push({d:'M8 170L13 170L41 116L37 114Z',f:W},{d:'M8 170L10 170L38 115L37 114Z',f:WL},{d:'M11 170L13 170L41 116L40 116Z',f:WD},
    {d:'M27 112Q39 106 51 111L50 116Q39 111 28 116Z',f:WD},{d:'M28 113Q39 108 50 112',s:'#7a6a58',w:1.8},{d:'M18 147L30 147L30 151L18 151Z',f:WD},{d:'M13 160L17 152',s:WD,w:1.2})}
  if(e.tattoo)base.push({d:'M86 44Q84 52 87 60M86 50L83 52M86 55L83 57',s:mix(sk,'#1a2a4a',.6),w:1.3});
  // hair: layered locks
  if(e.style==='short')base.push({d:'M82 50Q80 29 100 26Q120 29 118 50Q117 41 111 37Q105 40 99 37Q92 40 88 38Q84 42 82 50Z',f:H},
    {d:'M100 27Q118 29 118 50Q116 40 110 36Q106 34 100 27Z',f:HD},{d:'M86 38Q92 30 102 30M90 34Q96 29 106 28',s:HL,w:1.1},{d:'M84 46Q85 40 89 37M94 36Q96 33 100 32',s:HM,w:1},
    {d:'M110 30Q118 34 118 46',s:HD,w:1.4},{d:'M88 38L86 44M94 37L93 42M106 37L108 42M112 37L115 43',s:HD,w:1});
  headAt.push([base.length]);if(e.style==='long')base.push({d:'M82 54Q78 28 100 25Q122 28 118 54Q114 40 106 35Q98 38 92 37Q86 42 82 54Z',f:H},{d:'M100 26Q122 28 118 54Q114 40 106 35Z',f:HD},
    {d:'M86 40Q92 30 102 29',s:HL,w:1.3},{d:'M88 44Q92 36 98 34M104 30Q112 31 116 40',s:HM,w:1},{d:'M100 26Q96 33 92 37',s:HD,w:1},
    {d:'M86 34Q100 28 114 34',s:mix(Tr,'#ffffff',.2),w:1.3},{d:C(100,30.5,1.5),f:e.gem},
    {d:C(84,62,1.4),f:Tr},{d:Rc(83.4,63,1.2,3),f:Tr},{d:C(84,66.6,1),f:e.gem});headAt[headAt.length-1].push(base.length);
  if(e.style==='crop')base.push({d:'M83 46Q82 30 100 29Q118 30 117 46Q113 37 100 36Q87 37 83 46Z',f:H},{d:'M100 29Q118 30 117 46Q113 37 104 36Z',f:HD},{d:'M88 36Q96 31 106 32',s:HL,w:1},{d:'M86 40L87 36M92 36L93 33M98 35L99 31',s:HM,w:.8});
  if(e.style==='mohawk')base.push({d:'M95 16L105 16L106 40L94 40Z',f:H},{d:'M100 16L105 16L106 40L100 40Z',f:HD},{d:'M97.5 18V38',s:HL,w:.8},{d:'M96 20V36',s:HM,w:.8},
    {d:'M83 46Q84 38 92 37M117 46Q116 38 108 37',s:mix(sk,H,.35),w:2.2},{d:Rc(94,26,12,2),f:Tr},{d:Rc(94,33,12,2),f:Tr});
  if(e.style==='wavy')base.push({d:'M82 52Q78 32 100 26Q122 32 118 52Q116 44 111 42Q108 37 102 40Q98 36 93 41Q87 40 85 46Q83 48 82 52Z',f:H},{d:'M100 26Q122 32 118 52Q116 44 111 42Q108 37 102 40Z',f:HD},
    {d:'M83 46Q77 56 81 64Q77 72 82 80Q85 82 86 78Q83 72 86 66Q83 58 86 50Z',f:H},{d:'M117 46Q123 56 119 64Q123 72 118 80Q115 82 114 78Q117 72 114 66Q117 58 114 50Z',f:HD},
    {d:'M88 33Q95 28 104 29M84 44Q86 38 91 36M82 58Q80 64 83 68',s:HL,w:1},{d:'M96 34Q99 31 103 32M108 34Q112 36 114 40',s:HM,w:.8});
  base.push(...zHalo(0));
  const eye=(cx,wide)=>wide?[{d:E(cx,54,4.6,3.4),f:'#fbf7f2'},{d:C(cx,53.6,1.5),f:e.iris},{d:C(cx,53.6,.8),f:'#0d0806'},{d:Rc(cx-.9,52.4,.9,.9),f:'#fff'},{d:`M${cx-5} 51Q${cx} 49 ${cx+5} 51`,s:'#24160f',w:1}]
    :[{d:`M${cx-4} 54Q${cx} 51.4 ${cx+4} 54Q${cx} 55.8 ${cx-4} 54Z`,f:'#efe8e0'},{d:C(cx+.3,53.8,1.8),f:e.iris},{d:C(cx+.3,54.3,1.2),f:mix(e.iris,'#000000',.35)},{d:C(cx+.3,53.8,.85),f:'#0d0806'},{d:Rc(cx-.6,52.6,.9,.9),f:'#fff'},
      {d:`M${cx-4.6} 53.9Q${cx} 50.6 ${cx+4.6} 53.6`,s:'#1a0e0a',w:e.fem?1.9:1.4},{d:`M${cx-3} 55.6Q${cx} 56.6 ${cx+3} 55.6`,s:skS,w:.8},{d:`M${cx-4} 50.8Q${cx} 49 ${cx+4} 50.6`,s:skS,w:.8}];
  const lid=mix(sk,'#5a3050',.12);
  const tiredEye=cx=>[{d:`M${cx-4} 54.4Q${cx} 52.9 ${cx+4} 54.4Q${cx} 55.8 ${cx-4} 54.4Z`,f:'#e9e1d8'},{d:C(cx+.2,54.5,1.6),f:e.iris},{d:C(cx+.2,54.5,.8),f:'#0d0806'},
    {d:`M${cx-4.4} 54.2Q${cx} 51.6 ${cx+4.4} 54L${cx+4.4} 52.4Q${cx} 50 ${cx-4.4} 52.6Z`,f:lid},{d:`M${cx-4.5} 54.2Q${cx} 52.9 ${cx+4.5} 54.1`,s:'#1a0e0a',w:1.3},
    {d:Rc(cx-.5,53.8,.8,.7),f:'#f4efe6'},{d:`M${cx-3.6} 56Q${cx} 57 ${cx+3.6} 56`,s:skS,w:.9}];
  const nose=[{d:'M99.5 52L99.5 64',s:skL,w:1},{d:'M102 55Q103.6 62 102.6 66',s:skS,w:1.3},{d:'M97 67Q100 69 103 67',s:skD,w:1.1},{d:Rc(99,64.6,1.6,1),f:skL},{d:'M96.6 66.4L97.4 67.4M103.4 66.4L102.6 67.4',s:skD,w:.8}];
  const steel='#c9d0d8',weapon=[{d:'M120 122Q117 150 121 174L141 174Q144 150 140 122Z',f:sk},{d:'M133 126Q138 150 137 172L141 172Q143 150 140 124Z',f:skS},
    {d:Rc(118,166,25,22),f:A},{d:'M118 166H143',s:Tr,w:2},{d:'M118 188H143',s:Tr,w:2},{d:Rc(120,168,4,18),f:'rgba(255,255,255,.3)'},
    {d:E(130.5,194,10,8),f:sk},{d:'M123 192H138M123 196H138',s:skS,w:1.2},{d:C(130.5,184,4),f:Tr},{d:C(130.5,184,2),f:e.gem},
    {d:'M111 201Q130.5 196 150 201L150 207Q130.5 203 111 207Z',f:Tr},{d:'M111 201Q130.5 196 150 201',s:'rgba(255,255,255,.4)',w:1},
    {d:'M125 207L136 207L134.5 252L130.5 262L126.5 252Z',f:steel},{d:'M130.5 209V250',s:'#7d8792',w:1.6},{d:'M126.3 208L127.8 250',s:'#ffffff',w:1}];
  // Articulated arms (body coordinates, rest pose = hanging). Upper arm pivots at the shoulder,
  // forearm + fist (+ short sword on the right) pivot at the elbow.
  const lth=mix(e.cloth,'#5a3a24',.5),lthL=mix(lth,'#ffffff',.25),KK=mix(A,'#000000',.7);
  const bracer=x=>[{d:Rc(x,158,17,20),f:lth},{d:`M${x} 158H${x+17}`,s:Tr,w:2},{d:`M${x} 178H${x+17}`,s:Tr,w:2},{d:Rc(x+2,160,3,16),f:'rgba(255,255,255,.22)'},
    {d:`M${x+1} 166H${x+16}M${x+1} 171H${x+16}`,s:mix(lth,'#000000',.35),w:.9},{d:C(x+4,168.5,1),f:Tr},{d:C(x+13,168.5,1),f:Tr}];
  // a clenched fist (Jamil: the old ellipse read as a lump): back of the hand, four knuckles in a row with lit tops and
  // dark creases between the fingers, curled fingertips underneath, and the thumb wrapped across toward the body (s: side)
  const fist=(x,s=1)=>{const X=dx=>x+dx*s,F=[],hs=e.sleeve||sk,fd=mix(hs,'#4a2828',.55),fl=mix(hs,'#fbe6d2',.5);  // skin-ramp lines (skD/skL snapped to grey)
    F.push({d:`M${x-7.5} 176H${x+7.5}V188Q${x+7.5} 192 ${x+4} 192H${x-4}Q${x-7.5} 192 ${x-7.5} 188Z`,f:sk},  // one solid block: back of the hand over the curled fingers
      {d:`M${X(4.6)} 176V190.5Q${X(6.5)} 190 ${X(7.5)} 187.5V176Z`,f:mix(hs,'#7a4a3c',.45)},                                          // the outer side in shadow
      {d:`M${x-7} 182.6H${x+7}`,s:fl,w:1.3},                                                                          // a lit knuckle band
      {d:`M${x-3.75} 183.8V191.6M${x} 183.8V191.8M${x+3.75} 183.8V191.6`,s:fd,w:1.1},                               // three creases: four fingers
      {d:`M${x-7} 191.6Q${x} 193.4 ${x+7} 191.6`,s:fd,w:1.2},                                                         // the fingertips' dark underside
      {d:`M${X(-8.6)} 179.5L${X(-8.6)} 186Q${X(-6)} 188.4 ${X(.8)} 187.6L${X(1.4)} 184.6Q${X(-3)} 184.6 ${X(-5.5)} 179.5Z`,f:sk},  // the thumb, wrapped across
      {d:`M${X(-8.6)} 186Q${X(-6)} 188.4 ${X(.8)} 187.6L${X(1.4)} 184.6`,s:fd,w:1.1},{d:`M${X(-5.2)} 180.2Q${X(-3)} 184.4 ${X(1)} 184.8`,s:fl,w:.9});  // outlined below, lit along the top
    return F};
  // serrated short sword: small teeth along the back edge (Varro)
  const serr=()=>{let d='M154 197L161 197L161 200';for(let y=200;y<228;y+=4.5)d+=`L162.8 ${y+1.5}L161 ${y+3}`;return d+'L160.4 232L157.5 240L154.6 232Z'};
  // reverse-grip dagger: the blade runs back along the forearm, so it points down when she raises it to strike
  const dagger=[{d:Rc(168.6,176,4.6,15),f:'#3a2418'},{d:'M169.2 179H172.6M169.2 183H172.6M169.2 187H172.6',s:'#6a4a2a',w:.8},{d:C(170.9,193,2.4),f:Tr},
    {d:Rc(164.4,173,13,2.8),f:Tr},{d:'M167.8 173.2L174 173.2L173.2 141L170.9 132L168.6 141Z',f:steel},
    {d:'M170.9 171V140',s:'#7d8792',w:.9},{d:'M168.4 172L169.2 141',s:'#ffffff',w:.8},{d:C(170.9,174.4,1),f:e.gem}];
  // shamshir: a deeply curved blade sweeping out from a brass guard (Dask)
  const shamshir=[{d:'M147 194Q157.5 191 168 194L168 197.5Q157.5 195 147 197.5Z',f:Tr},{d:C(147.5,195.8,1.6),f:Tr},{d:C(167.5,195.8,1.6),f:Tr},
    {d:'M154.5 197.5L160.8 197.5Q163 220 170.5 238Q173 244 171.5 249Q166 238 160.5 228Q155.5 216 154.5 197.5Z',f:steel},
    {d:'M157.2 200Q158.6 218 165 234',s:'#7d8792',w:1.1},{d:'M160.3 199Q162.4 221 170.2 243',s:'#ffffff',w:.9}];
  // war pick: an ash haft through the fist, a steel spike and a hammer face at the far end (Lorcan)
  const scythe=[{d:Rc(155.6,178,3.8,26),f:'#2a1c0a'},{d:Rc(156.2,180,1.1,22),f:'#6b4e1e'},{d:Rc(155,186,5,2),f:Tr},{d:Rc(155,200,5,3),f:Tr},  // Zabulon (Jamil): a sickle, short haft, a deep hooked crescent blade
    {d:'M155 202Q150 232 172 239Q194 242 204 216Q194 230 178 230Q162 228 160 202Z',f:'#2c2533'},{d:'M155 203Q150 232 172 239Q194 242 204 216',s:'#c4d2e6',w:1.1},{d:'M160 205Q160 225 176 229',s:'#0a080c',w:.8},{d:C(157.5,203,1.2),f:e.gem}];
  const pick=[{d:Rc(155.6,172,3.8,66),f:'#4a3020'},{d:Rc(156.2,174,1.1,62),f:'#7a5634'},{d:Rc(155,170,5,4),f:'#5a6470'},{d:Rc(155,197,5,2.4),f:Tr},
    {d:Rc(153.5,233,8.5,9),f:'#5a6470'},{d:'M162 234.5L184 240L162 242Z',f:steel},{d:'M162 235.2L183 239.8',s:'#ffffff',w:.8},
    {d:Rc(146.5,234.5,7,7),f:steel},{d:Rc(146.5,234.5,1.4,7),f:'#ffffff'},{d:C(157.7,237.5,1.2),f:e.gem}];
  // cutlass: a broad, gently curved blade under a brass basket guard (Captain Oren)
  const saxSword=[{d:'M157.5 166Q154 168 154.6 171Q153 174 157.5 176Q162 174 160.4 171Q161 168 157.5 166Z',f:Tr},{d:'M157.5 167Q155.5 169 156 171',s:'rgba(255,255,255,.5)',w:.8},  // Lorcan (Jamil): an Anglo-Saxon sword: lobed gilt pommel,
    {d:Rc(155.4,176,4.2,18),f:'#3a2418'},{d:Rc(149,193,17,3.4),f:Tr},{d:'M149 193.6H166',s:'rgba(255,255,255,.45)',w:.7},                                          // a short straight guard,
    {d:'M152.6 196.4L162.4 196.4L162 252L157.5 258L153 252Z',f:steel},{d:'M157.5 199V250',s:'#5a6470',w:1.6},{d:'M154 198L154.2 250',s:'#ffffff',w:.8},          // a broad blade with a fuller
    {d:'M155 204L156.4 210M159 214L160.4 220M155 226L156.4 232M159 236L160.4 242',s:'#9aa4b0',w:.6}];                                                        // pattern-welded shimmer
  const cutlass=[{d:'M146 190Q157.5 184 169 190L168 198Q157.5 194 147 198Z',f:Tr},{d:'M146 190Q157.5 184 169 190',s:'rgba(255,255,255,.45)',w:.9},{d:'M168 192Q172 186 166 182',s:Tr,w:1.6},
    {d:'M153.5 198L162 198Q164.5 220 168 236Q169 244 164.5 248Q160.5 236 157 226Q153.5 214 153.5 198Z',f:steel},{d:'M155.5 200Q157 220 162 236',s:'#7d8792',w:1.1},{d:'M161.4 199Q163.6 220 167 240',s:'#ffffff',w:.9}];
  // a knife held normally: a short blade out of the bottom of the fist (Jack, Aisling; only Morwen holds hers reverse-grip)
  const knife=[{d:'M150 192Q157.5 190 165 192L165 195Q157.5 193.5 150 195Z',f:Tr},{d:C(157.5,193.6,1.2),f:e.gem},
    {d:'M155 195L160 195L159.6 214L157.5 220L155.4 214Z',f:steel},{d:'M157.5 196V214',s:'#7d8792',w:1},{d:'M155.4 196L155.8 213',s:'#ffffff',w:.8}];
  // a broken bottle by the neck, jagged end down (Harrow)
  const bottle=[{d:Rc(155.2,186,4.6,10),f:'#2f5e55'},{d:Rc(155.6,186,1.2,9),f:'#8cc0aa'},{d:Rc(154.4,184,6.2,2.2),f:'#4f8a7a'},
    {d:'M152 196L163 196L165 206L162 203L160.5 210L158.5 204L156.5 211L155 203L151.5 207Z',f:'#2f5e55'},{d:'M153 197L155 205M161 197L163 204',s:'#8cc0aa',w:.8}];
  // a wooden club with an iron-studded ball head (Kell)
  const club=[{d:Rc(155.4,172,4.2,56),f:'#4a3020'},{d:Rc(156,174,1.2,52),f:'#7a5634'},{d:C(157.5,236,8.5),f:'#3a3e4a'},{d:C(155.2,233.5,3.2),f:'#6e7684'},
    ...[[150,236],[165,236],[157.5,228.5],[157.5,243.5],[152.5,230.5],[162.5,241.5]].map(([x,y])=>({d:C(x,y,1.5),f:'#9aa2ae'}))];
  const rig={
    rU:[{d:'M139 101Q158 100 164 122L164 147Q157 153 149 150L145 146L140 126Z',f:sk},{d:'M157 110Q164 120 164 132L164 147L158 149Q161 128 157 110Z',f:skS},
      {d:'M146 112Q150 120 150 132',s:skL,w:1.2},{d:'M143 128Q145 138 147 147',s:skS,w:1.2},{d:'M150 147Q156 150 162 147',s:skD,w:1}],
    rF:[{d:'M148 144Q157 139 166 145L165 160L150 160Z',f:sk},{d:'M160 144Q166 147 165 160L160 160Z',f:skS},...bracer(148.5),...fist(157.5),
      ...(e.unarmed?[]:e.dagger?dagger:e.knife?knife:e.bottle?bottle:e.club?club:e.shamshir?shamshir:e.saxon?saxSword:e.pick?pick:e.scythe?scythe:e.cutlass?cutlass:[{d:'M146 193Q157.5 190 169 193L169 197Q157.5 194 146 197Z',f:Tr},{d:'M146 193Q157.5 190 169 193',s:'rgba(255,255,255,.45)',w:.9},{d:C(157.5,195,1.6),f:e.gem},
      {d:e.serrated?serr():'M154 197L161 197L160.4 232L157.5 240L154.6 232Z',f:e.eblade?'#b8a8e0':steel},{d:'M157.5 199V231',s:e.eblade?'#7a4ac0':'#7d8792',w:1.4},...(e.eblade?[{d:'M155.5 205L157.5 211L159.5 205M155.5 216L157.5 222L159.5 216',s:'#e8dcff',w:.8}]:[]),{d:'M154.7 198L155.3 231',s:'#ffffff',w:.9},{d:'M160.4 198L160 231',s:'#5a6470',w:.8}])],
    lU:[{d:'M61 101Q42 100 36 122L36 147Q43 153 51 150L55 146L60 126Z',f:sk},{d:'M43 110Q36 120 36 132L36 147L41 148Q39 128 43 110Z',f:skL},
      {d:'M57 128Q55 138 53 147',s:skS,w:1.2},{d:'M50 147Q44 150 38 147',s:skD,w:1}],
    lF:[{d:'M52 144Q43 139 34 145L35 160L50 160Z',f:sk},{d:'M40 144Q34 147 35 160L40 160Z',f:skL},...bracer(34.5),...fist(42.5,-1),...(e.buckler?[  // Miguel: a round wooden buckler on the left fist, iron rim and boss
      {d:C(42,164,14),f:'#5a4024'},{d:C(42,164,14),s:'#3a3a40',w:2},{d:'M30 160H54M30 168H54',s:'#3a2a18',w:.8},{d:'M33 156Q38 151 46 151',s:'#8a6a40',w:1.2},
      {d:C(42,164,4),f:'#5a6470'},{d:C(41,163,1.4),f:'#a9b2bc'},{d:C(31,164,.9),f:'#a9b2bc'},{d:C(53,164,.9),f:'#a9b2bc'},{d:C(42,153,.9),f:'#a9b2bc'},{d:C(42,175,.9),f:'#a9b2bc'}]:[])]};
  const fa=[...eye(92,false),...eye(108,false),{d:E(92,51.6,5.4,1.6),f:mix(sk,'#5a3050',.2)},{d:E(108,51.6,5.4,1.6),f:mix(sk,'#5a3050',.2)},
    {d:'M86.4 47.2Q92 48.2 97.8 51.8',s:brow,w:2.4},{d:'M102.2 51.8Q108 48.2 113.6 47.2',s:brow,w:2.4},{d:'M98.4 46.6L99.4 51.4M101.6 46.6L100.6 51.4',s:skD,w:1},...nose,
    {d:'M93 63Q91 69 93.6 75.4M107 63Q109 69 106.4 75.4',s:skD,w:1.2},
    {d:E(100,75.6,5.6,2.4),f:'#2a0a0e'},{d:Rc(95.2,74.6,9.6,1.9),f:'#e6dccb'},{d:'M97.6 74.6V76.5M100 74.6V76.5M102.4 74.6V76.5',s:'#9a8e80',w:.6},
    {d:'M94 74.4Q100 72.6 106 74.4',s:lipD,w:1.2},{d:'M94.6 77.4Q100 78.8 105.4 77.4',s:lip,w:1}];
  if((e.shirt||e.tunic)&&e.top){const W=e.top,WD=mix(W,'#5a4a3a',.35);for(const k of['rU','lU'])rig[k]=rig[k].map(it=>it.f===sk?{...it,f:W}:it.f===skS?{...it,f:WD}:it.f===skL?{...it,f:mix(W,'#ffffff',.3)}:it)}  // shirt sleeves rolled to the elbow (Harrow)
  if(e.sleeve)for(const k in rig)rig[k]=rig[k].map(it=>it.f===sk?{...it,f:e.sleeve}:it.f===skS?{...it,f:mix(e.sleeve,'#000000',.3)}:it.f===skL?{...it,f:mix(e.sleeve,'#ffffff',.18)}:it);  // sleeves and gloves (story NPCs)
  if(PET){  // slimmer arms on narrower shoulders: squeeze each arm about its own line, and move the joints to match
    for(const k of['rU','rF'])rig[k]=rig[k].map(it=>({...it,m:[.8,0,0,1,18,0]}));
    for(const k of['lU','lF'])rig[k]=rig[k].map(it=>({...it,m:[.8,0,0,1,22,0]}));
    rig.J={rS:[138,108],rE:[143.6,146],lS:[62,108],lE:[56.4,146]}}
  // every figure's arms are grown about the shoulder (Jamil: hands and arms looked comically small); Oren's own armS 1.3
  if(e.armS||ARM_S!==1){const k=e.armS||ARM_S,J=rig.J||{rS:[150,108],rE:[157,146],lS:[50,108],lE:[43,146]},sc=(it,[cx,cy])=>{const m=it.m||[1,0,0,1,0,0];
      return{...it,m:[m[0]*k,m[1]*k,m[2]*k,m[3]*k,m[4]*k+(1-k)*cx,m[5]*k+(1-k)*cy]}};  // bigger arms (Oren, Jamil): each arm grown about its shoulder
    for(const k2 of['rU','rF'])rig[k2]=rig[k2].map(it=>sc(it,J.rS));for(const k2 of['lU','lF'])rig[k2]=rig[k2].map(it=>sc(it,J.lS));
    const el=(s,e2)=>[s[0]+(e2[0]-s[0])*k,s[1]+(e2[1]-s[1])*k];rig.J={rS:J.rS,rE:el(J.rS,J.rE),lS:J.lS,lE:el(J.lS,J.lE)}}
  if(FORE_S!==1){const J=rig.J||{rS:[150,108],rE:[157,146],lS:[50,108],lE:[43,146]},k=FORE_S,sc=(it,[cx,cy])=>{const m=it.m||[1,0,0,1,0,0];
      return{...it,m:[m[0]*k,m[1]*k,m[2]*k,m[3]*k,m[4]*k+(1-k)*cx,m[5]*k+(1-k)*cy]}};  // bigger forearms and hands, grown about the elbow
    rig.rF=rig.rF.map(it=>sc(it,J.rE));rig.lF=rig.lF.map(it=>sc(it,J.lE))}
  if(PX){const arm=armourParts();
    if(e.headDy||e.headS){const k=e.headS||1,dy=e.headDy||0,m=[k,0,0,k,(1-k)*100,(1-k)*80+dy],  // headS: a bigger head, grown up from the chin (Jamil)
      sh=it=>({...it,m:it.m?[it.m[0]*k,it.m[1]*k,it.m[2]*k,it.m[3]*k,it.m[4]*k+(1-k)*100,it.m[5]*k+(1-k)*80+dy]:m});
      for(const[a,b]of headAt)for(let i=a;i<b;i++)base[i]=sh(base[i]);arm[1]=arm[1].map(sh)}  // the helm moves with the head
    // Morwen: the tall cloth collar of her cloak framing her head comes off with her helm (drawn behind the body by Comp)
    const back=null;  // (Morwen's collar used to come off with her helm here; she has none now)
    return{base,rarm,weapon,rig,fa:[],fn:[],ff:[],arm,back,px:1}}
  return{base,rarm,weapon,rig,fa,
    fn:e.zab?[...eye(92,false),...eye(108,false),{d:'M86.6 47.6Q92 48 97.6 51.4',s:brow,w:2.3},{d:'M102.4 51.4Q108 48 113.4 47.6',s:brow,w:2.3},{d:'M98.6 47.4L99.4 51.2M101.4 47.4L100.6 51.2',s:skD,w:.9},...nose,  // Zabulon (Jamil): never calm, only angry or furious
      {d:'M93.6 63Q92 69 94 74M106.4 63Q108 69 106 74',s:skS,w:1},{d:'M94.5 74.6Q100 72.8 105.5 74.6Q100 75.4 94.5 74.6Z',f:lipD},{d:'M95.5 75Q100 76.6 104.5 75Q100 75.6 95.5 75Z',f:lip}]:
      e.expr==='weary'?[...tiredEye(92),...tiredEye(108),{d:'M86.6 48.4Q92 47.6 97.2 50.8',s:brow,w:2.1},{d:'M102.8 50.8Q108 47.6 113.4 48.4',s:brow,w:2.1},{d:'M98.6 47.6L99.3 51.2M101.4 47.6L100.7 51.2',s:skS,w:.9},...nose,
      {d:'M94.6 75.6Q97 73.2 100 73.4Q103 73.2 105.4 75.6Q100 74.6 94.6 75.6Z',f:lipD},{d:'M95.8 76Q100 77.4 104.2 76Q100 75.6 95.8 76Z',f:lip},{d:'M94 75.4L93.3 76.6M106 75.4L106.7 76.6',s:skS,w:.9}]:
    [...eye(92,false),...eye(108,false),{d:'M87 49.5Q92 46.6 97 48.8',s:brow,w:e.fem?1.3:1.9},{d:'M103 48.8Q108 46.6 113 49.5',s:brow,w:e.fem?1.3:1.9},...nose,
      {d:'M94.5 73Q97 71.5 100 72.5Q103 71.5 105.5 73Q100 74 94.5 73Z',f:lipD},{d:'M95.5 73.6Q100 77.2 104.5 73.6Q100 74.6 95.5 73.6Z',f:lip},{d:Rc(98.8,74.8,2.2,.8),f:lipL},{d:'M94 73.2L93 74',s:skS,w:.8}],
    ff:[...eye(92,true),...eye(108,true),{d:'M87 47Q91 44 96.5 45.5',s:brow,w:e.fem?1.3:1.9},{d:'M103.5 45.5Q109 44 113 47',s:brow,w:e.fem?1.3:1.9},...nose,
      {d:E(100,74.5,4,3.2),f:'#3a0d12'},{d:Rc(97.2,71.6,5.6,1.3),f:'#efe8e0'},{d:'M95.5 74Q100 79 104.5 74',s:lip,w:1.2},
      {d:'M120 38q4 7 0 10q-4 -3 0 -10Z',f:'#9fd8ff'},{d:'M120.6 40.5q.6 2 0 3.5',s:'#ffffff',w:.7}],
    arm:armourParts()};
  function armourParts(){if(e.zab)return[[],[],[],[]];  // Zabulon (Jamil): wears no armour at all
    return patchwork(PET?femArmour(A,K,Ad,Al,Tr,e):[
     [{d:'M30 118Q32 94 62 96L64 122Q46 126 30 118Z',f:A},{d:'M30 118Q46 128 64 124L63 132Q46 136 32 128Z',f:A},{d:'M34 108Q48 102 62 106',s:K,w:2},{d:'M36 103Q46 98 58 99',s:Al,w:2.5},
      {d:'M30 118Q46 126 64 122',s:Tr,w:2},{d:'M32 128Q46 134 63 131',s:Tr,w:1.5},{d:C(40,112,1.8),f:K},{d:C(54,108,1.8),f:K},{d:'M38 106Q44 102 50 103M40 110L46 106',s:mix(Tr,'#000000',.2),w:.8},
      {d:'M170 118Q168 94 138 96L136 122Q154 126 170 118Z',f:A},{d:'M170 118Q154 128 136 124L137 132Q154 136 168 128Z',f:A},{d:'M150 98Q168 102 170 118Q160 124 150 123Z',f:Ad},{d:'M166 108Q152 102 138 106',s:K,w:2},
      {d:'M142 99Q152 98 160 102',s:Al,w:2},{d:'M170 118Q154 126 136 122',s:Tr,w:2},{d:'M168 128Q154 134 137 131',s:Tr,w:1.5},{d:C(160,112,1.8),f:K},{d:C(146,108,1.8),f:K}],
     [{d:'M80 52Q80 21 100 21Q120 21 120 52L115 52Q114 34 100 34Q86 34 85 52Z',f:A},{d:'M104 22Q120 25 120 52L115 52Q115 36 104 34Z',f:Ad},{d:'M86 42Q87 28 97 24',s:Al,w:2.5},
      {d:'M100 21V34',s:K,w:1.8},{d:'M98.8 22V33',s:Al,w:1},{d:'M85 52Q86 34 100 34Q114 34 115 52',s:Tr,w:2.2},{d:'M90 26Q95 23 100 23M100 23Q105 23 110 26',s:mix(Tr,'#000000',.15),w:.9},
      {d:C(83,46,1.5),f:K},{d:C(117,46,1.5),f:K},{d:C(90,28,1.5),f:K},{d:C(110,28,1.5),f:K},
      {d:Rc(98,32,4,22),f:A},{d:Rc(98.4,33,1.2,20),f:Al},{d:Rc(100.8,33,1.2,20),f:Ad},{d:'M80 52L85 52L87 66L82 64Z',f:A},{d:'M120 52L115 52L113 66L118 64Z',f:A},{d:'M120 52L115 52L113 66L118 64Z',f:Ad},{d:C(83,57,1.2),f:K},{d:C(117,57,1.2),f:K}],
     [{d:Rc(64,136,72,10),f:A},{d:Rc(64,145,72,10),f:A},{d:Rc(64,154,72,10),f:A},{d:'M64 145.5H136M64 154.5H136M64 164H136',s:K,w:2},{d:'M66 137.5H134M66 146.8H134M66 156H134',s:Al,w:1.5},
      {d:Rc(118,136,18,28),f:Ad},{d:Rc(96,136,8,28),f:mix(e.cloth,'#000000',.2)},{d:Rc(95,148,10,6),f:Tr},{d:Rc(97.5,150,5,2),f:e.gem},
      {d:C(68,141,1.5),f:K},{d:C(132,141,1.5),f:K},{d:C(68,150,1.5),f:K},{d:C(132,150,1.5),f:K},{d:C(68,159,1.5),f:K},{d:C(132,159,1.5),f:K}],
     [{d:'M60 100Q100 90 140 100L136 136L64 136Z',f:A},{d:'M100 94Q122 94 140 100L136 136L100 136Z',f:Ad},{d:'M100 95V136',s:K,w:2},{d:'M98.4 96V135',s:Al,w:1.5},
      {d:'M70 112Q84 120 98 114M102 114Q116 120 130 112',s:K,w:1.5},{d:'M70 106Q84 100 96 101',s:Al,w:2.5},{d:'M72 124Q84 130 96 126',s:Al,w:1.5},
      {d:'M76 108Q80 112 84 108Q88 112 92 108M108 108Q112 112 116 108Q120 112 124 108',s:mix(Tr,'#000000',.15),w:.9},
      {d:'M60 100Q100 90 140 100',s:Tr,w:3},{d:'M64 136H136',s:Tr,w:2},{d:Rc(70,108,3,3),f:K},{d:Rc(127,108,3,3),f:K},{d:Rc(70,128,3,3),f:K},{d:Rc(127,128,3,3),f:K},
      {d:C(100,118,3),f:Tr},{d:C(100,118,1.8),f:e.gem}]])}
}
// gothic castle wall behind the enemy: stone pattern, arched window, wall sconce
const BW=160,BH=90,SCX=22,SCY=40;let bgStatic=null,flameT=0;
function backdrop(e){
  const c=document.createElement('canvas');c.width=BW;c.height=BH;const x=c.getContext('2d'),S=e.scene;
  let seed=[...e.name].reduce((a,ch)=>a*31+ch.charCodeAt(0)>>>0,7);const rnd=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;
  const st=S.stone,mortar=mix(st,'#000000',.45);
  x.fillStyle=mortar;x.fillRect(0,0,BW,BH);
  for(let row=0;row*7<BH;row++){const off=row%2?-6:0;for(let col=-1;col*12<BW+12;col++){
    const bx=col*12+off,by=row*7,t=(rnd()-.5)*.16;x.fillStyle=t>0?mix(st,'#ffffff',t*.6):mix(st,'#000000',-t);x.fillRect(bx+1,by+1,11,6);
    x.fillStyle=mix(st,'#ffffff',.08);x.fillRect(bx+1,by+1,11,1);x.fillStyle=mix(st,'#000000',.25);x.fillRect(bx+1,by+6,11,1);
    if(rnd()<.18){x.fillStyle=mix(st,'#000000',.3);x.fillRect(bx+2+Math.floor(rnd()*8),by+2+Math.floor(rnd()*3),2,1)}}}
  // gothic arched window with tracery
  const wx=112,wy=8,ww=30,wh=58;x.fillStyle=mix(st,'#000000',.55);x.beginPath();x.moveTo(wx-3,wy+wh+3);x.lineTo(wx-3,wy+18);x.quadraticCurveTo(wx-3,wy-4,wx+ww/2,wy-7);x.quadraticCurveTo(wx+ww+3,wy-4,wx+ww+3,wy+18);x.lineTo(wx+ww+3,wy+wh+3);x.closePath();x.fill();
  const g=x.createLinearGradient(0,wy,0,wy+wh);g.addColorStop(0,S.win[0]);g.addColorStop(.6,S.win[1]);g.addColorStop(1,S.win[2]);x.fillStyle=g;
  x.beginPath();x.moveTo(wx,wy+wh);x.lineTo(wx,wy+18);x.quadraticCurveTo(wx,wy-1,wx+ww/2,wy-3);x.quadraticCurveTo(wx+ww,wy-1,wx+ww,wy+18);x.lineTo(wx+ww,wy+wh);x.closePath();x.fill();
  x.fillStyle=mix(S.win[2],'#ffffff',.5);x.beginPath();x.arc(wx+21,wy+14,4,0,7);x.fill();
  x.fillStyle='#0b080d';x.fillRect(wx+ww/2-1,wy-2,2,wh+2);x.fillRect(wx,wy+30,ww,2);
  x.strokeStyle='#0b080d';x.lineWidth=1.5;x.beginPath();x.arc(wx+ww/2,wy+16,6,0,7);x.stroke();
  x.fillStyle=mix(st,'#ffffff',.15);x.fillRect(wx-4,wy+wh+2,ww+8,3);
  // light shaft on the floor area
  x.fillStyle='rgba(255,255,255,.04)';x.beginPath();x.moveTo(wx,wy+wh);x.lineTo(wx+ww,wy+wh);x.lineTo(wx+ww-30,BH);x.lineTo(wx-40,BH);x.closePath();x.fill();
  // pillar on the far left edge
  x.fillStyle=mix(st,'#000000',.2);x.fillRect(0,0,8,BH);x.fillStyle=mix(st,'#ffffff',.12);x.fillRect(6,0,1,BH);
  // vignette
  const v=x.createRadialGradient(BW*.45,BH*.55,BH*.3,BW*.45,BH*.55,BW*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.65)');x.fillStyle=v;x.fillRect(0,0,BW,BH);
  // sconce bracket
  x.fillStyle='#1a1214';x.fillRect(SCX-1,SCY,3,12);x.fillRect(SCX-4,SCY+10,9,2);x.fillRect(SCX-3,SCY-2,7,3);
  x.fillStyle='#6a5030';x.fillRect(SCX-3,SCY-2,7,1);x.fillStyle='#4a3420';x.fillRect(SCX-2,SCY+1,5,1);
  return c;
}
let bgAcc=1;
// the torch flickers at a low frame rate (12 fps, 8 in low effects): cheap, and it suits the pixel art
function drawBackdrop(dt){
  const bg=$('bg');if(!bgStatic||!bg)return;flameT+=dt;bgAcc+=dt;if(bgAcc<(typeof lowFx!=='undefined'&&lowFx?1/8:1/12))return;bgAcc=0;const x=bg.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(bgStatic,0,0);
  const fl=.85+.15*Math.sin(flameT*11)+.08*Math.sin(flameT*23.7),R=34*fl;
  const gl=x.createRadialGradient(SCX,SCY-6,2,SCX,SCY-6,R);gl.addColorStop(0,'rgba(255,170,70,.55)');gl.addColorStop(.4,'rgba(255,110,40,.18)');gl.addColorStop(1,'rgba(255,80,30,0)');
  x.globalCompositeOperation='lighter';x.fillStyle=gl;x.fillRect(0,0,BW,BH);x.globalCompositeOperation='source-over';
  const h=7+Math.round(2*Math.sin(flameT*9)),sway=Math.round(Math.sin(flameT*6));
  x.fillStyle='#c83a10';x.fillRect(SCX-2,SCY-3-h+3,5,h-1);x.fillStyle='#ff8a20';x.fillRect(SCX-1+sway,SCY-3-h+2,3,h-2);
  x.fillStyle='#ffe28a';x.fillRect(SCX+sway*0,SCY-5-Math.floor(h/2),1,Math.ceil(h/2));x.fillRect(SCX-1+sway,SCY-3-h+1,1,1);
  if(Math.sin(flameT*17)>.6){x.fillStyle='#ffb040';x.fillRect(SCX+sway*2,SCY-h-6,1,1)}
}
const PS=.9,PW=180,PH=153;
function raster(items,shade,vb){vb=vb||{w:200,h:170,ox:0,oy:0};const PW=Math.round(vb.w*PS),PH=Math.round(vb.h*PS);
  const cnv=document.createElement('canvas');cnv.width=PW;cnv.height=PH;const x=cnv.getContext('2d');
  x.setTransform(PS,0,0,PS,vb.tr?-vb.ox*PS:0,vb.tr?-vb.oy*PS:0);x.lineCap='round';x.lineJoin='round';
  for(const it of items){const p=new Path2D(it.d),sv=it.m||it.clip;if(sv)x.save();if(it.m)x.transform(...it.m);if(it.clip)x.clip(new Path2D(it.clip));if(it.f){x.fillStyle=it.f;x.fill(p,it.fr||'nonzero')}else{x.strokeStyle=it.s;x.lineWidth=it.w;x.stroke(p)}if(sv)x.restore()}
  const im=x.getImageData(0,0,PW,PH),d=im.data,on=new Uint8Array(PW*PH);
  for(let i=0;i<PW*PH;i++){on[i]=d[i*4+3]>=110?1:0;d[i*4+3]=on[i]?255:0}
  if(shade){
    for(let y=0;y<PH;y++)for(let X=0;X<PW;X++){const i=y*PW+X;if(!on[i])continue;
      const up=y>0&&on[i-PW],lf=X>0&&on[i-1],dn=y<PH-1&&on[i+PW],dn2=y<PH-2&&on[i+2*PW],rt=X<PW-1&&on[i+1];
      let f=1;if(!up)f=1.3;else if(!lf)f=1.12;if(!dn)f=.6;else if(!dn2||!rt)f=.8;
      else if((X+y)%2===0&&y<PH-3&&!on[i+3*PW])f=.86;
      const wr=f>1?[255,232,190]:[46,26,70],k2=Math.min(1,Math.abs(f-1)*1.4);
      for(let k=0;k<3;k++)d[i*4+k]=Math.min(255,d[i*4+k]*(f>1?1:f)*(1-k2*.35)+wr[k]*k2*.35*(f>1?1:.6))}
    for(let i=0;i<PW*PH;i++){if(on[i])continue;const X=i%PW,y=(i-X)/PW;
      const nb=[X>0&&on[i-1]?i-1:-1,X<PW-1&&on[i+1]?i+1:-1,y>0&&on[i-PW]?i-PW:-1,y<PH-1&&on[i+PW]?i+PW:-1].filter(v=>v>=0);
      if(nb.length){const n=nb[0];d[i*4]=d[n*4]*.22+6;d[i*4+1]=d[n*4+1]*.16+3;d[i*4+2]=d[n*4+2]*.24+10;d[i*4+3]=255}}
  }
  // warm side light from the wall sconce (left), cool shadow on the far side
  for(let y=0;y<PH;y++)for(let X=0;X<PW;X++){const i=y*PW+X;if(!d[i*4+3])continue;const vx=X/PS+vb.ox,vy=y/PS+vb.oy,dist=Math.hypot(vx+70,vy-20);
    const L=Math.max(.5,Math.min(1.3,1.5-dist/250)),w=Math.max(0,Math.min(1,(L-.75)/.55)),cl=Math.max(0,(.82-L)/.32);
    d[i*4]=Math.min(255,d[i*4]*L+38*w);d[i*4+1]=Math.min(255,d[i*4+1]*L+14*w);d[i*4+2]=Math.min(255,d[i*4+2]*L*(1-.12*w)+22*cl)}
  if(shade)for(let y=0;y<PH;y++)for(let X=1;X<PW-1;X++){const i=y*PW+X;if(!on[i])continue;
    if(!on[i-1]&&X/PS+vb.ox<110){d[i*4]=Math.min(255,d[i*4]*.5+255*.5);d[i*4+1]=Math.min(255,d[i*4+1]*.5+170*.5);d[i*4+2]=d[i*4+2]*.5+80*.5}
    else if(!on[i+1]&&X/PS+vb.ox>90){d[i*4]=d[i*4]*.75+120*.25;d[i*4+1]=d[i*4+1]*.75+140*.25;d[i*4+2]=d[i*4+2]*.75+220*.25}}
  x.putImageData(im,0,0);return cnv;
}
// Silent, Morwen's familiar: a black cat with violet eyes and a ribbon collar, crouched to pounce
function catArt(){const B='#16121c',B2='#221a2a',hl='#3a2e48',eye='#c89aff';
  const it=[{d:'M80 100Q104 98 106 78Q108 64 98 62Q102 76 94 86Q86 94 78 92Z',f:B},{d:'M98 64Q104 70 102 80',s:hl,w:1.2},
    {d:E(66,90,24,18),f:B},{d:'M48 84Q60 76 82 78',s:hl,w:1.4},{d:E(58,96,12,12),f:B2},
    {d:E(50,62,17,15),f:B},{d:'M36 54L37 36L49 48Z',f:B},{d:'M54 46L63 31L67 50Z',f:B},{d:'M38.5 50L39 40L46 47Z',f:'#4a2a4a'},{d:'M57 46L62 36L64.5 48Z',f:'#4a2a4a'},
    {d:'M40 52Q48 48 58 50',s:hl,w:1.2},
    {d:E(44,61,3.6,2.8),f:eye},{d:E(56,61,3.6,2.8),f:eye},{d:Rc(43.5,58.8,1,4.4),f:'#1a0a2a'},{d:Rc(55.5,58.8,1,4.4),f:'#1a0a2a'},{d:Rc(42.6,59.6,.9,.9),f:'#ffffff'},{d:Rc(54.6,59.6,.9,.9),f:'#ffffff'},
    {d:'M48.6 67L51.4 67L50 68.8Z',f:'#8a4a6a'},{d:'M47 69L36 67M47 70L37 72M53 69L64 67M53 70L63 72',s:'#6a5a7a',w:.6},
    {d:'M38 74Q50 80 62 74',s:'#6a3aa0',w:2.4},{d:C(50,79,2.2),f:'#d4c27a'},{d:C(50,79,1.1),f:'#9a5ae0'},
    {d:E(52,107,6,3.4),f:B},{d:E(66,107,6,3.4),f:B},{d:E(82,106,6,3.2),f:B}];
  const c=raster(it,true,{w:120,h:120,ox:0,oy:0});return c}
// Gemini's Andressa (img/andressa.png, 115 px tall, tools/art/import_extras.py); ?classic = code-drawn
const ARCH_IMG=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/andressa.png?v=dev'});
function archerArt(){
  if(ARCH_IMG&&ARCH_IMG.complete&&ARCH_IMG.naturalWidth){const W=ARCH_IMG.naturalWidth/3,H=ARCH_IMG.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;
    c.frame=i=>{const x=c.getContext('2d');x.clearRect(0,0,W,H);x.drawImage(ARCH_IMG,i*W,0,W,H,0,0,W,H)};c.frame(0);c.tip=[.93,.48];return c}  // 3 bow frames: ready, full draw, loosed
  const sk='#e2b896',skS=mix(sk,'#5a3050',.25),hr='#8a3a1a',hrD=mix(hr,'#000000',.4),jk='#6a4426',jkD=mix(jk,'#000000',.4),jkL=mix(jk,'#ffffff',.18),bow='#4a2a12',str='#e8dcc0',K='#2a1a10';
  const it=[{d:'M40 120Q40 96 46 86L74 86Q80 96 80 120Z',f:'#3a2a1a'},
    {d:'M44 64Q40 76 42 92L48 92L50 66Z',f:sk},{d:'M76 64Q86 70 96 66L98 72Q86 78 74 72Z',f:sk},
    {d:'M46 60Q60 54 74 60L76 92Q60 98 44 92Z',f:jk},{d:'M60 58L60 94',s:jkD,w:1.2},{d:'M50 64Q60 60 70 64',s:jkL,w:1},{d:'M46 80H76',s:jkD,w:2},{d:Rc(57,78,6,4),f:'#b08a3a'},
    {d:'M52 62L56 70M68 62L64 70',s:jkD,w:1},{d:Rc(54,50,12,10),f:sk},{d:E(60,42,9,11),f:sk},{d:'M64 34Q69 40 69 46Q68 52 64 54Q66 44 64 34Z',f:skS},
    {d:'M51 42Q50 30 60 29Q70 30 69 42Q66 34 60 34Q54 34 51 42Z',f:hr},{d:'M68 36Q74 48 72 70Q70 76 68 70Q70 50 66 38Z',f:hr},{d:'M70 46Q72 58 70 68',s:hrD,w:1},
    {d:Rc(55,41,3,1.6),f:'#2a1a10'},{d:Rc(62,41,3,1.6),f:'#2a1a10'},{d:'M57 49Q60 50 63 49',s:'#8a3a3a',w:1},
    {d:'M98 30Q112 70 98 110',s:bow,w:3},{d:'M98 30Q110 70 98 110',s:mix(bow,'#ffffff',.25),w:1},{d:'M98 30L84 70L98 110',s:str,w:.8},
    {d:'M84 70L110 70',s:'#6a4a2a',w:1.3},{d:'M110 67L116 70L110 73Z',f:'#c9d0d8'},{d:'M84 67L80 66M84 73L80 74',s:'#c84a2a',w:1.5},
    {d:'M38 56L50 74',s:'#3a2414',w:4},{d:'M36 52L40 58M38 50L43 56',s:'#c84a2a',w:1.5}];
  return raster(it,true,{w:130,h:130,ox:-200,oy:0});
}

// Summon portraits (Jamil, Dec 2026): Jack and Andressa appear in one ornate frame that hangs under the summon bar, always the
// same size and place (#lackey.cameo in game.css), never over the foe's head; the portrait is a CAM_W x CAM_H window shown at half
// the foes' pixel size (2:1), cropped from each summon's art over a dark panel. Jack uses img/jack_portrait.png, his Lorcan figure
// at 5/8 (re-snapped to his own colours) so he matches Andressa's figure size. frame(i) redraws it (Andressa: ready, draw, loose).
const CAM_W=86,CAM_H=67,JACK_P=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/jack_portrait.png?v=dev'});
// GPT summon portraits (img/summons.png, tools/art/import_summons.py): one row per summon, 5 frames of 86x67 (idle, breath,
// wind-up, strike, follow-through). Jack keeps the Lorcan crop until his GPT portrait is redrawn to match his model.
const SUMMON_IMG=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/summons.png?v=dev'}),
  SUMMON_ROW={mutt:0,jack:1,archer:2,vial:3,archers:3,portal:4,hounds:5,soldiers:6,hell:7,stool:8};
function cameoArt(kind){if(SUMMON_IMG&&SUMMON_IMG.naturalWidth&&SUMMON_ROW[kind]!==undefined){const c=document.createElement('canvas');c.width=CAM_W;c.height=CAM_H;c.className='cameo-art';
    const x=c.getContext('2d'),R=SUMMON_ROW[kind];c.frame=i=>{x.clearRect(0,0,CAM_W,CAM_H);x.drawImage(SUMMON_IMG,i*CAM_W,R*CAM_H,CAM_W,CAM_H,0,0,CAM_W,CAM_H)};c.frame(0);return c}
const c=document.createElement('canvas');c.width=CAM_W;c.height=CAM_H;c.className='cameo-art';const x=c.getContext('2d');x.imageSmoothingEnabled=false;
  const bg=()=>{const g=x.createRadialGradient(CAM_W*.45,CAM_H*.4,4,CAM_W*.5,CAM_H*.5,CAM_W*.8);g.addColorStop(0,'#2c2533');g.addColorStop(1,'#0a080c');x.fillStyle=g;x.fillRect(0,0,CAM_W,CAM_H)};
  if(kind==='archer'&&ARCH_IMG&&ARCH_IMG.naturalWidth){const W=ARCH_IMG.naturalWidth/3;c.frame=i=>{bg();x.drawImage(ARCH_IMG,i*W+6,14,CAM_W,CAM_H,0,0,CAM_W,CAM_H)};c.frame(0);return c}
  if(kind==='jack'&&JACK_P&&JACK_P.naturalWidth){c.frame=()=>{bg();x.drawImage(JACK_P,0,0,CAM_W,CAM_H-3,0,3,CAM_W,CAM_H-3)};c.frame(0);return c}
  return kind==='archer'?archerArt():jackArt()}  // images not loaded yet: the old busts
// Jack Lorcan as Isolde's summon: his in-game Lorcan figure (painted base, armour, face, rig arm and war pick in his rest
// pose), captured once from Comp.c into img/jack_summon.png (square, so #lackey doesn't stretch it); ?classic = code-drawn below
const LORC_IMG=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/jack_summon.png?v=dev'});
function jackArt(){
  if(LORC_IMG&&LORC_IMG.complete&&LORC_IMG.naturalWidth){const c=document.createElement('canvas');c.width=LORC_IMG.naturalWidth;c.height=LORC_IMG.naturalHeight;
    const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(LORC_IMG,0,0);return c}
  const sk='#c8a088',skS=mix(sk,'#5a3050',.25),hr='#4a3a2a',st='#6a707c',stD=mix(st,'#000000',.4),stL=mix(st,'#ffffff',.25),lt='#2a2420',stb=mix(sk,'#4a3a2a',.45);
  const it=[{d:'M40 120Q40 96 46 86L74 86Q80 96 80 120Z',f:lt},
    {d:'M44 64Q40 76 42 92L48 92L50 66Z',f:lt},
    {d:'M46 60Q60 54 74 60L76 92Q60 98 44 92Z',f:st},{d:'M60 58L60 94',s:stD,w:1.2},{d:'M50 64Q60 60 70 64',s:stL,w:1},{d:'M46 80H76',s:stD,w:2},{d:Rc(57,78,6,4),f:'#8a7a5a'},
    {d:Rc(54,50,12,10),f:sk},{d:E(60,42,9,11),f:sk},{d:'M64 34Q69 40 69 46Q68 52 64 54Q66 44 64 34Z',f:skS},
    {d:'M53 46Q60 56 67 46L66 51Q60 57 54 51Z',f:stb},
    {d:'M51 40Q50 29 60 28Q70 29 69 40Q66 33 60 33Q54 33 51 40Z',f:hr},
    {d:'M54 38L58 39.4M66 38L62 39.4',s:'#2a1a10',w:1.2},{d:Rc(55,41,3,1.6),f:'#2a1a10'},{d:Rc(62,41,3,1.6),f:'#2a1a10'},{d:'M56 49H64',s:'#6a3a2a',w:1.1},
    {d:'M72 62L80 60L94 44L88 39Z',f:lt},{d:E(91,39,5,4.5),f:sk},{d:Rc(86.5,33.5,9,2.4),f:'#8a7a5a'},
    {d:'M89.4 33.5L92.6 33.5L91 15Z',f:'#c9d0d8'},{d:'M91 32V18',s:'#ffffff',w:.7}];
  return raster(it,true,{w:130,h:130,ox:-200,oy:0});
}
