/* ---------- HD-2D light (Jamil, 1 Dec 2026: translucent light approved, "all the additions") ----------
   Borrowed from HD-2D: light you can see, not 3D or blur. On for every V2 stage; ?v3=0 turns it all off (remembered).
   Stage, behind the foe: shadowed sides + floor, a cool floor fog, each scene's own light (window/moon rays, glows) and its
   candles and fires on a separate layer that flickers (CSS opacity only, no redraw).
   On the foe: a rim of the scene's light along the edges that face it (rebuilt a few times a second from the comp canvas).
   Over the foe: dust motes, and the moment shaft (killing blow, fives, summons) falling from the scene's light onto the foe,
   starting below the HUD. Board: shadowed slab corners, a pool of colour under special gems, a light sweep on fives.
   Light is drawn in a few stepped alpha bands at the backdrop's pixel size (256x300). Prebuilt canvases + drawImage only:
   no filters, no shadowBlur. Weak phones (lowFx): no motes, no rim, slower flicker. */
const HD=(()=>{
  const fk=()=>typeof foe!=='undefined'&&foe?foe.key:'',low=()=>typeof lowFx!=='undefined'&&lowFx;
  let on=ART2;try{const q=new URLSearchParams(location.search).get('v3');if(q!==null)localStorage.setItem('gothicmatchr-v3',q==='0'?'0':'1');if(localStorage.getItem('gothicmatchr-v3')==='0')on=false}catch(e){}
  const band=v=>v<.08?0:v<.2?.12:v<.34?.24:v<.5?.36:.5;
  function paint(x,W,H,fn){for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const r=fn(X,Y);if(!r)continue;const a=band(r[1]);if(!a)continue;x.globalAlpha=a;x.fillStyle=r[0];x.fillRect(X,Y,1,1)}x.globalAlpha=1}
  // Each scene: its main light (x,y in backdrop px; tone), rays fanning down from a source (angle from vertical, width, strength),
  // candles (flickering pools), fires (big flickering pools) and glows (steady pools: moon halos, portals, a lit window).
  const SCENE={
    Jack:{light:[221,91,'warm'],candles:[[221,91,28],[188,278,10]],glows:[[22,68,14,'gold',.5]]},
    Kell:{light:[35,59,'warm'],candles:[[35,59,22]],glows:[[232,58,18,'moon',.35],[245,44,6,'moon',.4]]},  // ropewalk: wall lantern left, moonlit windows right
    Harrow:{light:[45,181,'warm'],fires:[[45,181,22]],candles:[[205,88,24]],glows:[[55,85,12,'moon',.35]]},
    Varro:{light:[200,125,'warm'],glows:[[200,125,50,'gold',.35]],candles:[[64,130],[38,137,14]]},
    August:{light:[224,65,'cool'],rays:{x:224,y:65,beams:[[-.38,7,.13],[-.62,5,.09]]},glows:[[224,65,20,'moon',.4]]},
    Morwen:{light:[29,99,'cool'],rays:{x:29,y:99,beams:[[.35,7,.14]]},glows:[[235,100,14,'moon',.4]],candles:[[81,113],[61,145],[21,152],[65,170],[179,99],[178,152],[198,181],[247,197]]},
    Oren:{light:[78,18,'cool'],rays:{x:78,y:18,beams:[[.35,7,.13],[.6,5,.09]]},glows:[[78,18,16,'moon',.45]],candles:[[24,119,20],[247,143,16]]},
    Dask:{light:[188,95,'warm'],glows:[[45,54,10,'moon',.35]],candles:[[69,37,22],[188,95,22],[14,157,22]]},
    August2:{light:[220,146,'cool'],glows:[[220,146,20,'verdigris',.45],[60,15,14,'moon',.35],[95,116,26,'gold',.25]],candles:[[70,116,8],[100,115,8],[125,117,8]]},
    Lorcan:{light:[217,22,'cool'],rays:{x:217,y:22,beams:[[-.4,7,.13],[-.6,4,.09]]},glows:[[217,22,16,'moon',.4],[68,130,22,'gold',.3]],candles:[[25,170,12],[68,106,7],[21,126,7],[115,139,7],[74,140,8],[101,145,7],[52,151,7]]},
    Isolde:{light:[235,121,'green'],glows:[[235,124,26,'verdigris',.45],[24,30,14,'moon',.3]],candles:[[78,71,22],[15,183,14]]},
    Aisling:{light:[45,120,'green'],glows:[[45,120,18,'verdigris',.45],[233,133,14,'verdigris',.35]],candles:[[14,112],[24,154],[85,159],[83,206],[197,226],[249,187],[216,201]]},
    August3:{light:[70,138,'green'],glows:[[70,138,22,'verdigris',.45],[242,142,12,'verdigris',.3]],candles:[[19,121],[17,187],[127,199],[68,229],[26,293],[125,288],[233,281]]},
    Gang:{light:[215,12,'cool'],glows:[[215,12,20,'moon',.3]]},
    Miguel:{light:[59,18,'cool'],fires:[[97,160,14],[205,125,9]]},
    Zabulon:{light:[128,34,'cool'],rays:{x:128,y:34,beams:[[.22,9,.3],[.42,6,.22],[.05,5,.16],[-.16,7,.13]]},candles:[[18,162],[238,162],[88,154],[168,154]]}};
  const CANDLE_R=18;
  const TONE={warm:()=>RAMPS.gold[5],cool:()=>RAMPS.moon[3],rose:()=>RAMPS.rose[3],green:()=>RAMPS.verdigris[4]};
  const HUD_Y=44;  // the shaft starts below the name, summon bar and armour row
  let layer=null,glow=null,fl=null,flames=null,flTry=0,fx=null,key='',motes=[],shaft=0,shaftCv=null,W=0,H=0,S={};
  function build(){const bg=$('bg');if(!bg||!bg.width)return;W=bg.width;H=bg.height;key=fk()+'|'+W+'x'+H+'|'+(typeof bgStatic!=='undefined'&&bgStatic&&bgStatic.sy||0);S=SCENE[fk()]||{};const sy=typeof bgStatic!=='undefined'&&bgStatic&&bgStatic.sy||0;if(sy){const m=a=>a&&a.map(q=>{const r=q.slice();r[1]-=sy;return r});S=Object.assign({},S,{light:S.light&&[S.light[0],S.light[1]-sy,S.light[2]],glows:m(S.glows),candles:m(S.candles),fires:m(S.fires),rays:S.rays&&Object.assign({},S.rays,{y:S.rays.y-sy})})}  // the backdrop was cropped from the top by sy
    if(!layer){layer=document.createElement('canvas');layer.id='hdLayer';glow=document.createElement('canvas');glow.id='hdGlow';bg.after(layer);layer.after(glow);
      fl=document.createElement('canvas');fl.id='hdFlame';glow.after(fl);relCv=document.createElement('canvas');relCv.id='hdRelit';fl.after(relCv);relCv.style.opacity=0;fx=document.createElement('canvas');fx.id='hdFx';$('stage').appendChild(fx)}
    flames=null;flTry=0;litCache={};fl.getContext('2d').clearRect(0,0,W,H);
    for(const c of[layer,glow,fl,fx]){c.width=W;c.height=H}layer.style.display='none';
    const x=layer.getContext('2d'),M=RAMPS.moon,Gd=RAMPS.gold;
    paint(x,W,H,(X,Y)=>{const ex=Math.min(X,W-1-X)/W,v=(Math.max(0,.3-ex)*2.2+Math.max(0,Y/H-.66)*1.4)*1.3;return v>.08?[RAMPS.obsidian[0],Math.min(1.1,v)]:null});
    if(S.rays){const col=TONE[S.light[2]]();for(const[ang,wid,str]of S.rays.beams)paint(x,W,H,(X,Y)=>{const d=Y-S.rays.y;if(d<0||Y>H*.86)return null;const cx=S.rays.x+Math.tan(ang)*d,w=wid+d*.12,e=1-Math.abs(X-cx)/w;return e>0?[col,str*e*Math.max(0,1-d/(H*.95))*1.2]:null})}
    for(const[cx,cy,r,ramp,str]of S.glows||[]){const R=RAMPS[ramp],col=R[Math.min(R.length-1,4)];paint(x,W,H,(X,Y)=>{const d=Math.hypot(X-cx,Y-cy)/r;return d<1?[col,(1-d)*(str||.5)*1.6]:null})}
    paint(x,W,H,(X,Y)=>{const v=(Y/H-.7)*1.4*(.7+.3*Math.sin(X*.05+Y*.11));return v>0?[RAMPS.midnight[3],v]:null});
    // candles and fires on their own layer, which flickers
    const g=glow.getContext('2d');g.clearRect(0,0,W,H);
    for(const[cx,cy,cr]of S.candles||[]){const r=cr||CANDLE_R;paint(g,W,H,(X,Y)=>{const d=Math.hypot((X-cx)/1.25,(Y-cy)*1.1)/r;return d<1?[d<.3?Gd[6]:d<.6?Gd[5]:Gd[4],(1-d)**1.3*1.1]:null})}  // Jamil 2 Dec: the lights must read on the painted backdrops (was r 10, too faint)
    for(const[cx,cy,r0]of S.fires||[]){const r=r0*1.7;paint(g,W,H,(X,Y)=>{const d=Math.hypot((X-cx)/1.3,(Y-cy)*1.1)/r;return d<1?[d<.3?Gd[6]:d<.6?Gd[5]:RAMPS.oxblood[5],(1-d)**1.2*1.15]:null})}
    glow.style.display=(S.candles||S.fires)?'':'none';
    // the moment shaft: from the scene's light, pulled toward the foe, starting below the HUD
    shaftCv=document.createElement('canvas');shaftCv.width=W;shaftCv.height=H;const sx=shaftCv.getContext('2d');
    const lx=S.light?S.light[0]:W/2,x0=W/2+(lx-W/2)*.35,x1=W/2,y1=H*.8;
    paint(sx,W,H,(X,Y)=>{if(Y<HUD_Y||Y>y1)return null;const t=(Y-HUD_Y)/(y1-HUD_Y),cx=x0+(x1-x0)*t,w=16+t*38,e=1-Math.abs(X-cx)/w;return e>0?[Gd[5],e*.6*(1-t*.6)*Math.min(1,(Y-HUD_Y)/12)]:null});
    const src=S.rays||{x:S.light?S.light[0]:W/2,y:S.light?S.light[1]:30};motes=[];if(!low())for(let i=0;i<22;i++)motes.push({x:src.x+(Math.random()-.5)*W*.5,y:src.y+Math.random()*H*.7,v:2+Math.random()*3,p:Math.random()*6});
    rimBuilt=null}
  // rim light: edges of the foe that face the scene's light catch its colour
  let rim=null,rimAt=0,rimBuilt=null;
  function rimTick(now){if(low()||!S.light){if(rim){rim.remove();rim=null}return}  /* lowFx can switch on mid-fight: a frozen rim left a ghost outline of an old pose (Jamil 3 Dec) */const comp=document.querySelector('#foe .comp');if(!comp)return;
    if(!rim||rim.parentNode!==comp.parentNode){if(rim)rim.remove();rim=document.createElement('canvas');rim.className='comp hdrim';comp.after(rim)}
    if(rim.width!==comp.width||rim.height!==comp.height){rim.width=comp.width;rim.height=comp.height}
    rim.classList.toggle('twin',comp.classList.contains('twin'));
    if(now-rimAt<140)return;rimAt=now;
    const w=comp.width,h=comp.height,a=comp.getContext('2d').getImageData(0,0,w,h).data,r=rim.getContext('2d');r.clearRect(0,0,w,h);
    const side=S.light[0]<W*.42?-1:S.light[0]>W*.58?1:0,up=S.light[1]<H*.6,col=TONE[S.light[2]]();r.fillStyle=col;r.globalAlpha=.5;
    const A=(X,Y)=>X<0||Y<0||X>=w||Y>=h?0:a[(Y*w+X)*4+3];
    for(let Y=0;Y<h*.72;Y++)for(let X=0;X<w;X++){if(A(X,Y)<200)continue;if((up&&A(X,Y-1)<40)||(side&&A(X+side,Y)<40))r.fillRect(X,Y,1,1)}
    r.globalAlpha=1}
  // living flames (Jamil 2 Dec: "the lamps don't move"): the painted flame pixels of every candle/fire shimmer through the gold ramp
  // and their tips flick up a pixel or two; one small canvas, redrawn only on the flicker beat (palette cycling, no scaling)
  function flameFind(){const bg=$('bg');if(!bg||!S)return;let d;try{d=bg.getContext('2d').getImageData(0,0,W,H).data}catch(e){flames=[];return}
    const src=[...(S.candles||[]).map(c=>[c[0],c[1],Math.max(4,(c[2]||CANDLE_R)*.35)]),...(S.fires||[]).map(f=>[f[0],f[1],f[2]*.8])];flames=[];
    for(const[cx,cy,r]of src){const px=[],top={};for(let Y=Math.round(cy-r*1.3);Y<=cy+r*.6;Y++)for(let X=Math.round(cx-r);X<=cx+r;X++){if(X<0||Y<0||X>=W||Y>=H)continue;
        const i=(Y*W+X)*4,R=d[i],G=d[i+1],B=d[i+2];if(R>170&&G>95&&R-B>60){px.push([X,Y,R+G]);if(top[X]===undefined||Y<top[X])top[X]=Y}}
      if(px.length)flames.push({px,top:Object.entries(top).map(([X,Y])=>[+X,Y])})}
    if(!flames.length&&++flTry<20)flames=null}  // the painted backdrop may not have loaded yet: look again on the next beats
  function flameTick(){if(!fl)return;if(!flames)flameFind();const x=fl.getContext('2d');x.clearRect(0,0,W,H);if(!flames||!flames.length)return;const Gd=RAMPS.gold;
    for(const f of flames){const k=Math.random();if(f.ph===undefined){f.ph=Math.random();let y0=1e9,y1=-1;for(const q of f.px){y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}f.y0=y0;f.h=Math.max(1,y1-y0+1)}
      f.ph=(f.ph+.09+Math.random()*.08)%1;  // a lick of brighter light rising through the flame (Jamil 2 Dec: random dark pixels "danced"; only brighten, never darken)
      for(const[X,Y,v]of f.px){const u=((Y-f.y0)/f.h+f.ph)%1;if(u<.3){x.fillStyle=v>380?Gd[6]:Gd[5];x.fillRect(X,Y,1,1)}}
      for(const[X,Y]of f.top){const r=Math.random();if(r<.3+k*.2){x.fillStyle=Gd[5];x.fillRect(X,Y-1,1,1);if(r<.1){x.fillStyle=Gd[4];x.fillRect(X,Y-2,1,1)}}}}}
  let last=0,drawn=false,flickT=0;
  function tick(t){requestAnimationFrame(tick);if(!on||typeof $!=='function')return;/* game.js (which defines $) may not have run yet on a slow phone */const dt=Math.min(.05,(t-last)/1000||0);last=t;
    if(!layer||key!==fk()+'|'+$('bg').width+'x'+$('bg').height+'|'+(typeof bgStatic!=='undefined'&&bgStatic&&bgStatic.sy||0)){build();if(!layer)return}
    flickT+=dt;if(glow.style.display!=='none'&&flickT>(low()?.25:.08)){flickT=0;glow.style.opacity=(.62+.24*Math.sin(t/170)+.14*Math.sin(t/53)).toFixed(2);flameTick()}
    rimTick(t);relTick(t);
    if(!shaft&&!motes.length&&!drawn)return;  // nothing moving: leave the fx canvas alone
    const x=fx.getContext('2d');x.clearRect(0,0,W,H);drawn=shaft>0;
    if(shaft>0){shaft=Math.max(0,shaft-dt/1.6);x.globalAlpha=Math.min(1,shaft*1.6);x.drawImage(shaftCv,0,0);x.globalAlpha=1}
    for(const m of motes){m.y+=m.v*dt;m.p+=dt;if(m.y>H*.82){m.y=H*.08;m.x=W*.25+Math.random()*W*.5}
      const tw=.5+.5*Math.sin(m.p*1.7);x.globalAlpha=tw>.66?.9:tw>.33?.5:.2;x.fillStyle=m.v>4?RAMPS.gold[5]:RAMPS.moon[3];x.fillRect(Math.round(m.x+Math.sin(m.p)*2),Math.round(m.y),1,1)}x.globalAlpha=1}
  if(on){document.documentElement.classList.add('hd2d');requestAnimationFrame(tick)}
  // board: shadowed slab corners, pools of light under special gems, a sweep on fives
  const pools={};let sweep=0,corner=null;
  function pool(t,cell,rf){const k=t+'|'+cell+'|'+rf;if(pools[k])return pools[k];const u=Math.max(1,Math.round(cell/30)),n=Math.ceil(cell*2/u),c=document.createElement('canvas');c.width=c.height=n;
    const col=t===SP?RAMPS.sapphire[4]:t===CR?RAMPS.gold[4]:RAMPS.verdigris[4];paint(c.getContext('2d'),n,n,(X,Y)=>{const d=Math.hypot(X-n/2,Y-n/2)/(n/2);const e=d/rf;return e<1?[col,(1-e)*.7]:null});return pools[k]=c}
  // the pools breathe (Jamil): slow swell and fade, each special out of step with the others; crush slow and heavy, sling quicker.
  // Size moves in 3 baked steps (keeps the pixel blocks whole); a ~2-3 s cycle, never a flash.
  const BREATH={[SP]:2.4,[CR]:3.2,[SL]:1.8},RF=[.8,.9,1];
  function under(ctx,cell,size,grid){if(!on||!grid)return;
    if(!corner||corner.width!==Math.round(size/4)){const n=Math.round(size/4);corner=document.createElement('canvas');corner.width=corner.height=n;
      paint(corner.getContext('2d'),n,n,(X,Y)=>{const dx=Math.abs(X-n/2)/(n/2),dy=Math.abs(Y-n/2)/(n/2),v=Math.max(0,Math.max(dx,dy)-.72)*1.6+Math.max(0,Math.hypot(dx,dy)-.95)*.8;return v>0?[RAMPS.obsidian[0],v]:null})}
    ctx.imageSmoothingEnabled=false;ctx.drawImage(corner,0,0,size,size);
    const now=performance.now()/1000;
    for(const row of grid)for(const g of row)if(g&&(g.t===SP||g.t===CR||g.t===SL)&&!g.pop){const w=.5+.5*Math.sin((now/BREATH[g.t]+(g.x*.37+g.y*.61))*Math.PI*2);
      const p=pool(g.t,cell,RF[Math.min(2,Math.floor(w*3))]);ctx.globalAlpha=.6+.4*w;ctx.drawImage(p,(g.x+.5)*cell-cell,(g.y+.5)*cell-cell,cell*2,cell*2)}ctx.globalAlpha=1}
  function over(ctx,size,dt){if(on&&RL)drawBoard(ctx,size/N);if(!on||sweep<=0)return;sweep=Math.max(0,sweep-dt/0.7);const X=(1-sweep)*size*1.6-size*.3,w=size*.18;
    ctx.fillStyle=RAMPS.gold[5];for(let i=0;i<3;i++){ctx.globalAlpha=[.12,.24,.12][i];ctx.fillRect(X+i*w/3,0,w/3,size)}ctx.globalAlpha=1}
  // bake: drawBackdrop draws the static light layer into #bg (one stage layer fewer; #hdLayer itself stays hidden)
  function bake(x){if(on&&layer&&layer.width===x.canvas.width&&layer.height===x.canvas.height)x.drawImage(layer,0,0)}
  /* Re-light (Jamil 3 Dec, from Octopath II's spells; ?relight): a big moment floods the backdrop with its colour. Per backdrop and
     ramp, one baked copy: each pixel's brightness mapped onto the ramp (palette-only), edges brighter than a neighbour lifted two
     steps (the lit rims of pipes and stones). Shown on #hdRelit by CSS opacity alone: a swell in, a hold, a slow fade; never a strobe.
     Board side: a stepped bloom under each popped gem, and a star of pixel rays where a special gem is forged. */
  const RL=/[?&]relight/.test(location.search),KR={0:'violet',1:'sapphire',2:'emerald',3:'gold',4:'amethyst',5:'garnet',6:'sapphire',7:'verdigris',8:'gold'};
  let relCv=null,litCache={},rel=null,blooms=[],stars=[],lights=[];const bloomC={};
  function lit(rp){if(litCache[rp])return litCache[rp];const bg=$('bg');let d;try{d=bg.getContext('2d').getImageData(0,0,W,H)}catch(e){return null}
    const R=RAMPS[rp].map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]),n=R.length,a=d.data,L=new Float32Array(W*H);
    for(let i=0;i<W*H;i++)L[i]=(a[i*4]*.3+a[i*4+1]*.59+a[i*4+2]*.11)/255;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,l=L[i],nb=Math.min(x?L[i-1]:l,x<W-1?L[i+1]:l,y?L[i-W]:l,y<H-1?L[i+W]:l);
      const edge=l-nb>.06;let k=Math.round(Math.pow(l,.6)*(n-1)*1.25)+(edge?2:0);k=Math.max(0,Math.min(n-1,k));const c=R[k];a[i*4]=c[0];a[i*4+1]=c[1];a[i*4+2]=c[2];a[i*4+3]=edge?255:Math.max(0,Math.min(255,(l-.1)*900))}  /* dark stays the scene's own; lit surfaces and edges take the light */
    const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').putImageData(d,0,0);return litCache[rp]=c}
  function relight(t,peak,hold){if(!on||!RL||!layer)return;const rp=KR[t]||'gold';if(rel&&rel.v>peak*.8&&performance.now()<rel.t0+rel.hold*1000)return;  // a stronger light already up
    const c=lit(rp);if(!c)return;if(!rel||rel.rp!==rp){const x=relCv.getContext('2d');if(relCv.width!==W||relCv.height!==H){relCv.width=W;relCv.height=H}x.clearRect(0,0,W,H);x.drawImage(c,0,0)}
    rel={rp,peak,hold:hold||.25,t0:performance.now(),v:rel?rel.v:0};if(peak>=.6){lights.push({all:1,t0:performance.now()});busy(2600)}}
  function relTick(now){if(!rel)return;const T=(now-rel.t0)/1000,up=.16,dn=1.1;
    let v=T<up?rel.v+(rel.peak-rel.v)*T/up:T<up+rel.hold?rel.peak:rel.peak*Math.max(0,1-(T-up-rel.hold)/dn);
    relCv.style.opacity=(Math.round(v*20)/20).toFixed(2);if(T>up+rel.hold+dn){rel=null;relCv.style.opacity=0}else rel.vNow=v}
  function busy(ms){if(typeof fxBusyUntil!=='undefined')fxBusyUntil=Math.max(fxBusyUntil,performance.now()+ms)}
  function bloomPool(rp){if(bloomC[rp])return bloomC[rp];const n=24,c=document.createElement('canvas');c.width=c.height=n;const R=RAMPS[rp],m=R.length-1;
    paint(c.getContext('2d'),n,n,(X,Y)=>{const d=Math.hypot(X+.5-n/2,Y+.5-n/2)/(n/2);return d<1?[R[d<.3?m:d<.6?m-1:m-2],(1-d)*1.1]:null});return bloomC[rp]=c}
  function bloom(x,y,t,big){if(!on||!RL||blooms.length>40)return;blooms.push({x,y,rp:KR[t]||'gold',t0:performance.now(),big:big?1:0});if(lights.length<40)lights.push({x,y,r:big?3:2.2,t0:performance.now()});busy(1800)}
  function forge(x,y,t){if(!on||!RL)return;stars.push({x,y,rp:KR[t]||'gold',t0:performance.now()});lights.push({x,y,r:3.5,t0:performance.now()});busy(2000);relight(t,.65,.2)}
  function drawBoard(ctx,cell){const now=performance.now();if(!blooms.length&&!stars.length)return;ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation='lighter';
    for(const b of blooms){const k=(now-b.t0)/350;if(k>=1)continue;const s=cell*(1.3+b.big*.5)*(.7+.3*Math.sqrt(k)),a=k<.2?1:1-(k-.2)/.8;ctx.globalAlpha=a>.66?.9:a>.33?.55:.25;
      ctx.drawImage(bloomPool(b.rp),(b.x+.5)*cell-s/2,(b.y+.5)*cell-s/2,s,s)}
    const u=Math.max(2,Math.round(cell/16));
    for(const st of stars){const k=(now-st.t0)/650;if(k>=1)continue;const R=RAMPS[st.rp],cx=(st.x+.5)*cell,cy=(st.y+.5)*cell,grow=1-Math.pow(1-Math.min(1,k*2.2),3),fade=k<.35?1:1-(k-.35)/.65;
      ctx.globalAlpha=fade>.66?.9:fade>.33?.55:.25;const bs=cell*2.2*(.6+.4*grow);ctx.drawImage(bloomPool(st.rp),cx-bs/2,cy-bs/2,bs,bs);
      for(let i=0;i<8;i++){const ang=i*Math.PI/4+.12,len=cell*(i%2?1.1:2.3)*grow,dx=Math.cos(ang),dy=Math.sin(ang);
        for(let r=cell*.35;r<len;r+=u){const e=r/len;ctx.globalAlpha=(fade>.5?.9:.5)*(e<.5?1:e<.8?.55:.25);ctx.fillStyle=R[e<.5?R.length-1:R.length-2];
          ctx.fillRect(Math.round((cx+dx*r)/u)*u-u/2,Math.round((cy+dy*r)/u)*u-u/2,u,u)}}}
    ctx.restore();blooms=blooms.filter(b=>now-b.t0<350);stars=stars.filter(s=>now-s.t0<650);lights=lights.filter(l=>now-l.t0<2600)}
  /* Glass gems (Jamil's friend, 3 Dec: light on solid gems reads as paint; gems need to show light passing through). Shield first.
     When a burst goes off nearby, the light reaches the gem (later the further it is): the facets on the side facing it brighten,
     a band of light crosses the gem along the light's path, and a spark leaves the far edge, as if the light came out the other side.
     All clipped to the gem's own art pixels, in its own ramp. A power sends the light up through every Shield, row by row. */
  const GLASS={1:'sapphire'},GSLOW=2.4,gInfo=new Map(),scr=document.createElement('canvas');
  function info(im){let I=gInfo.get(im);if(I)return I;const P=im.width,gg=Math.round(P*.015),un=(P-2*gg)/28;let d;try{d=im.getContext('2d').getImageData(0,0,P,P).data}catch(e){return null}
    const op=new Uint8Array(784);for(let j=0;j<28;j++)for(let i=0;i<28;i++){const X=Math.floor(gg+(i+.5)*un),Y=Math.floor(gg+(j+.5)*un);op[j*28+i]=d[(Y*P+X)*4+3]>200?1:0}
    I={P,gg,un,op,half:[],far:[]};gInfo.set(im,I);return I}
  const DIRS=[...Array(8)].map((_,k)=>[Math.cos(k*Math.PI/4),Math.sin(k*Math.PI/4)]);
  function half(im,I,k){if(I.half[k])return I.half[k];const c=document.createElement('canvas');c.width=c.height=I.P;const x=c.getContext('2d');x.drawImage(im,0,0);x.globalCompositeOperation='destination-in';
    const[dx,dy]=DIRS[k];for(let j=0;j<28;j++)for(let i=0;i<28;i++){const v=((i-13.5)*dx+(j-13.5)*dy)/14;if(v<.1)continue;x.globalAlpha=v>.45?1:.5;x.fillRect(I.gg+i*I.un,I.gg+j*I.un,I.un+.5,I.un+.5)}
    return I.half[k]=c}
  function far(I,k){if(I.far[k])return I.far[k];const[dx,dy]=DIRS[k];let best=null,bv=-9;for(let j=0;j<28;j++)for(let i=0;i<28;i++)if(I.op[j*28+i]){const v=(i-13.5)*dx+(j-13.5)*dy-Math.abs((i-13.5)*dy-(j-13.5)*dx)*.6;if(v>bv){bv=v;best=[i,j]}}return I.far[k]=best}
  function gemLight(ctx,g,X,Y,w,h){if(!on||!RL||!GLASS[g.t]||!lights.length)return;const im=typeof sprites!=='undefined'&&sprites[g.t];if(!im)return;const I=info(im);if(!I)return;
    const now=performance.now();let L=null,T=0,tx=0,ty=-1,bd=1e9;
    for(const l of lights){if(l.all){const t=(now-l.t0)/1000/GSLOW-(6-g.y)*.05;if(t>=0&&t<.6&&bd>99){bd=99;L=l;T=t;tx=0;ty=-1}continue}
      const dx=g.x-l.x,dy=g.y-l.y,d=Math.hypot(dx,dy);if(!d||d>l.r||d>=bd)continue;const t=(now-l.t0)/1000/GSLOW-d*.06;if(t<0||t>.6)continue;bd=d;L=l;T=t;tx=dx/d;ty=dy/d}
    if(!L)return;const kT=Math.round(Math.atan2(ty,tx)/(Math.PI/4)+8)%8,kS=(kT+4)%8,R=RAMPS[GLASS[g.t]],m=R.length-1,sx=w/I.P,sy=h/I.P;
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation='lighter';
    // 1) the near facets catch the light
    const a1=T<.1?T/.1:Math.max(0,1-(T-.1)/.3);if(a1>0){ctx.globalAlpha=a1>.66?.6:a1>.33?.4:.2;ctx.drawImage(half(im,I,kS),X,Y,w,h)}
    // 2) a band of light crosses the gem along the light's path
    if(T>.06&&T<.42){const p=-1.1+(T-.06)/.36*2.2,[dx,dy]=DIRS[kT];if(scr.width!==I.P){scr.width=scr.height=I.P}const x=scr.getContext('2d');x.globalCompositeOperation='source-over';x.clearRect(0,0,I.P,I.P);
      for(let j=0;j<28;j++)for(let i=0;i<28;i++){if(!I.op[j*28+i])continue;const v=Math.abs(((i-13.5)*dx+(j-13.5)*dy)/14-p);if(v>.22)continue;x.fillStyle=R[v<.09?m:m-1];x.globalAlpha=v<.09?1:.6;x.fillRect(I.gg+i*I.un,I.gg+j*I.un,I.un+.5,I.un+.5)}
      x.globalAlpha=1;ctx.globalAlpha=.85;ctx.drawImage(scr,X,Y,w,h)}
    // 3) the light leaves by the far edge: a small pixel spark
    if(T>.3&&T<.56){const f=far(I,kT);if(f){const a=1-Math.abs(T-.4)/.16,u=I.un*sx,cx=X+(I.gg+(f[0]+.5)*I.un)*sx,cy=Y+(I.gg+(f[1]+.5)*I.un)*sy,arm=a>.5?2:1;ctx.globalAlpha=a>.5?.95:.55;ctx.fillStyle=R[m];
      ctx.fillRect(cx-u/2,cy-u/2,u,u);ctx.fillStyle=R[m-1];for(let q=1;q<=arm;q++){ctx.fillRect(cx-u/2+q*u,cy-u/2,u,u);ctx.fillRect(cx-u/2-q*u,cy-u/2,u,u);ctx.fillRect(cx-u/2,cy-u/2+q*u,u,u);ctx.fillRect(cx-u/2,cy-u/2-q*u,u,u)}}}
    ctx.restore()}
  return{get on(){return on},get relight(){return RL},gemLight,bake,moment(){if(on)shaft=1},five(t){if(on){shaft=Math.max(shaft,.7);sweep=1;if(t!==undefined)relight(t,.85,.35)}},under,over,lightUp:relight,bloom,forge,drawBoard}
})();
