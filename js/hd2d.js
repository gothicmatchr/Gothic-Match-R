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
  // weather and time (Jamil 4 Dec): rain on the coast road, now and then elsewhere outdoors (decided once per stop per journey,
  // kept in Prog.run.wx so a resumed fight has the same sky), drips in the sea-caves, the floor fog thickening day by day
  // toward Sunday (baked, free). Rain = short 1-px streaks on the fx canvas; weak phones get fewer. ?wx=rain|drizzle|drip|none
  const OUT={Jack:.25,Varro:1,August:.3,Oren:.3,August2:.3,Lorcan:.35,Gang:.3,Miguel:.4},CAVE={Isolde:1,Aisling:1,August3:1};
  function dayOf(k){const i=typeof ROUTE==='undefined'?-1:ROUTE.findIndex(r=>r===k||(r&&(r.opts&&r.opts.includes(k)||r.extra===k)));return i>=0&&typeof ROUTE_DAY!=='undefined'?ROUTE_DAY[i]:6}
  function weather(k){const q=/[?&]wx=(\w+)/.exec(location.search);if(q)return q[1]==='none'?null:q[1];if(CAVE[k])return 'drip';if(!OUT[k])return null;
    const R=typeof Prog!=='undefined'&&Prog.run;if(R){R.wx=R.wx||{};if(!(k in R.wx)){R.wx[k]=Math.random()<OUT[k]?(Math.random()<.5?'rain':'drizzle'):0;try{Prog.save()}catch(e){}}return R.wx[k]||null}
    return Math.random()<OUT[k]?'rain':null}
  let wx=null,drops=[],splash=[],dripT=0;
  function wxBuild(){wx=weather(fk());if(typeof Amb!=='undefined')Amb.set(fk(),wx);drops=[];splash=[];const n=wx==='rain'?(low()?30:64):wx==='drizzle'?(low()?14:28):0;
    for(let i=0;i<n;i++)drops.push({x:Math.random()*W*1.2,y:Math.random()*H,v:(wx==='rain'?190:120)+Math.random()*70,l:wx==='rain'?6+(Math.random()*4|0):4,c:Math.random()<.3})}
  function wxTick(x,dt){if(!wx)return;const M=RAMPS.moon,floor=H*.8;
    for(const d of drops){d.y+=d.v*dt;d.x-=d.v*dt*.22;if(d.y>floor+Math.random()*H*.18){if(splash.length<12&&Math.random()<.5)splash.push({x:Math.round(d.x),y:Math.round(d.y),t:0});d.y=-6-Math.random()*20;d.x=Math.random()*W*1.2}
      x.globalAlpha=wx==='rain'?.55:.4;x.fillStyle=d.c?M[3]:M[2];for(let j=0;j<d.l;j++)x.fillRect(Math.round(d.x+j*.22),Math.round(d.y-j),1,1)}  // a streak slanting with the wind, one art px wide
    if(wx==='drip'){dripT-=dt;if(dripT<=0&&drops.length<3){dripT=.9+Math.random()*2.2;drops.push({x:Math.round(W*.12+Math.random()*W*.76),y:HUD_Y+4,v:0,l:1,d:1})}
      for(const d of drops){d.v+=260*dt;d.y+=d.v*dt;x.globalAlpha=.75;x.fillStyle=M[2];x.fillRect(d.x,Math.round(d.y),1,2)}
      drops=drops.filter(d=>{if(d.y<floor+6)return true;splash.push({x:d.x,y:Math.round(floor+6),t:0,r:1});if(typeof Amb!=='undefined')Amb.drip();return false})}
    splash=splash.filter(p=>(p.t+=dt)<(p.r?.7:.18));x.fillStyle=M[2];
    for(const p of splash){const k=p.t/(p.r?.7:.18);x.globalAlpha=(1-k)*.6;
      if(p.r){const w=1+Math.round(k*5);x.fillRect(p.x-w,p.y,1,1);x.fillRect(p.x+w,p.y,1,1)}else{x.fillRect(p.x-1,p.y-1,1,1);x.fillRect(p.x+1,p.y-1,1,1)}}
    x.globalAlpha=1}
  // rare events (Jamil 4 Dec: only if they look good): never announced. A shooting star over an outdoor night sky, rolled once
  // per stop; it only flies where the shown backdrop really is night sky (blue, dark), at the stage's sides, clear of the foe.
  // (A cat crossing Jack's alley was tried and cut: at one pixel size it read as a speck.) ?rare=star forces one.
  const STAR={Jack:.1,August:.12,Oren:.12,August2:.12,Lorcan:.12,Gang:.1};
  let rare=null;
  function skyPath(){const bg=$('bg');let d;try{d=bg.getContext('2d').getImageData(0,0,W,H).data}catch(e){return null}
    const sky=(X,Y)=>{X=Math.round(X);Y=Math.round(Y);if(X<0||Y<0||X>=W||Y>=H)return false;const i=(Y*W+X)*4,r=d[i],g=d[i+1],b=d[i+2];return b>=r+6&&b>=g&&r+g+b<300};
    let best=null;for(let n=0;n<60;n++){const dir=Math.random()<.5?1:-1,len=40,x0=dir>0?W*(.03+Math.random()*.2):W*(.97-Math.random()*.2),y0=HUD_Y+4+Math.random()*H*.25;
      if(dir>0?x0+len>W*.42:x0-len<W*.58)continue;let ok=0;for(let k=0;k<=len;k+=2)if(sky(x0+dir*k,y0+k*.45)&&sky(x0+dir*k,y0+k*.45-3))ok++;
      const sc=ok/(len/2+1);if(sc>.92&&(!best||sc>best.sc))best={x0,y0,dir,len,sc}}return best}
  function rareRoll(){rare=null;const k=fk(),q=/[?&]rare=(\w+)/.exec(location.search);
    if(q?q[1]==='star':STAR[k]&&Math.random()<STAR[k]&&wx!=='rain'&&wx!=='drizzle')rare={kind:'star',t:-(q?2.5:8+Math.random()*30)}}
  function rareTick(x,dt){if(!rare)return;const R=rare;R.t+=dt;if(R.t<0)return;
    if(!R.p){R.p=skyPath();if(!R.p){rare=null;return}}  // no clear sky on this stage (or crop): no star
    const{x0,y0,dir,len}=R.p,T=.7,k=Math.min(1,R.t/T),fade=R.t<T?1:Math.max(0,1-(R.t-T)/.35);
    for(let j=0;j<14;j++){const kk=k-j*.022;if(kk<0)break;const a=(1-j/14)*fade;if(a<=0)continue;
      x.globalAlpha=a;x.fillStyle=j<2?RAMPS.bone[3]:RAMPS.moon[j<6?3:2];x.fillRect(Math.round(x0+dir*len*kk),Math.round(y0+len*.45*kk),1,1)}
    if(R.t<T){const hx=Math.round(x0+dir*len*k),hy=Math.round(y0+len*.45*k);x.globalAlpha=.7;x.fillStyle=RAMPS.moon[3];  // a tiny cross of light at the head
      x.fillRect(hx,hy-1,1,1);x.fillRect(hx,hy+1,1,1);x.fillRect(hx-1,hy,1,1);x.fillRect(hx+1,hy,1,1)}
    x.globalAlpha=1;if(R.t>T+.4)rare=null}
  let layer=null,glow=null,fl=null,flames=null,flTry=0,fx=null,key='',motes=[],shaft=0,shaftCv=null,W=0,H=0,S={};
  function build(){const bg=$('bg');if(!bg||!bg.width)return;W=bg.width;H=bg.height;key=fk()+'|'+W+'x'+H+'|'+(typeof bgStatic!=='undefined'&&bgStatic&&bgStatic.sy||0);S=SCENE[fk()]||{};const sy=typeof bgStatic!=='undefined'&&bgStatic&&bgStatic.sy||0;if(sy){const m=a=>a&&a.map(q=>{const r=q.slice();r[1]-=sy;return r});S=Object.assign({},S,{light:S.light&&[S.light[0],S.light[1]-sy,S.light[2]],glows:m(S.glows),candles:m(S.candles),fires:m(S.fires),rays:S.rays&&Object.assign({},S.rays,{y:S.rays.y-sy})})}  // the backdrop was cropped from the top by sy
    if(!layer){layer=document.createElement('canvas');layer.id='hdLayer';glow=document.createElement('canvas');glow.id='hdGlow';bg.after(layer);layer.after(glow);
      fl=document.createElement('canvas');fl.id='hdFlame';glow.after(fl);fx=document.createElement('canvas');fx.id='hdFx';$('stage').appendChild(fx)}
    flames=null;flTry=0;fl.getContext('2d').clearRect(0,0,W,H);
    for(const c of[layer,glow,fl,fx]){c.width=W;c.height=H}layer.style.display='none';
    const x=layer.getContext('2d'),M=RAMPS.moon,Gd=RAMPS.gold;
    paint(x,W,H,(X,Y)=>{const ex=Math.min(X,W-1-X)/W,v=(Math.max(0,.3-ex)*2.2+Math.max(0,Y/H-.66)*1.4)*1.3;return v>.08?[RAMPS.obsidian[0],Math.min(1.1,v)]:null});
    if(S.rays){const col=TONE[S.light[2]]();for(const[ang,wid,str]of S.rays.beams)paint(x,W,H,(X,Y)=>{const d=Y-S.rays.y;if(d<0||Y>H*.86)return null;const cx=S.rays.x+Math.tan(ang)*d,w=wid+d*.12,e=1-Math.abs(X-cx)/w;return e>0?[col,str*e*Math.max(0,1-d/(H*.95))*1.2]:null})}
    for(const[cx,cy,r,ramp,str]of S.glows||[]){const R=RAMPS[ramp],col=R[Math.min(R.length-1,4)];paint(x,W,H,(X,Y)=>{const d=Math.hypot(X-cx,Y-cy)/r;return d<1?[col,(1-d)*(str||.5)*1.6]:null})}
    const fogK=1+.55*Math.max(0,(dayOf(fk())-1)/11);wxBuild();  // the fog thickens day by day toward Sunday
    paint(x,W,H,(X,Y)=>{const v=(Y/H-.72+.04*fogK)*1.4*fogK*(.7+.3*Math.sin(X*.05+Y*.11));return v>0?[RAMPS.midnight[3],Math.min(.85,v)]:null});
    if(wx==='rain'||wx==='drizzle'){x.globalAlpha=wx==='rain'?.16:.09;x.fillStyle=RAMPS.midnight[1];x.fillRect(0,0,W,H);x.globalAlpha=1}
    // candles and fires on their own layer, which flickers
    const g=glow.getContext('2d');g.clearRect(0,0,W,H);
    for(const[cx,cy,cr]of S.candles||[]){const r=cr||CANDLE_R;paint(g,W,H,(X,Y)=>{const d=Math.hypot((X-cx)/1.25,(Y-cy)*1.1)/r;return d<1?[d<.3?Gd[6]:d<.6?Gd[5]:Gd[4],(1-d)**1.3*1.1]:null})}  // Jamil 2 Dec: the lights must read on the painted backdrops (was r 10, too faint)
    for(const[cx,cy,r0]of S.fires||[]){const r=r0*1.7;paint(g,W,H,(X,Y)=>{const d=Math.hypot((X-cx)/1.3,(Y-cy)*1.1)/r;return d<1?[d<.3?Gd[6]:d<.6?Gd[5]:RAMPS.oxblood[5],(1-d)**1.2*1.15]:null})}
    glow.style.display=(S.candles||S.fires)?'':'none';
    // the moment shaft: from the scene's light, pulled toward the foe, starting below the HUD
    shaftCv=document.createElement('canvas');shaftCv.width=W;shaftCv.height=H;const sx=shaftCv.getContext('2d');
    const lx=S.light?S.light[0]:W/2,x0=W/2+(lx-W/2)*.35,x1=W/2,y1=H*.8;
    paint(sx,W,H,(X,Y)=>{if(Y<HUD_Y||Y>y1)return null;const t=(Y-HUD_Y)/(y1-HUD_Y),cx=x0+(x1-x0)*t,w=16+t*38,e=1-Math.abs(X-cx)/w;return e>0?[Gd[5],e*.6*(1-t*.6)*Math.min(1,(Y-HUD_Y)/12)]:null});
    const src=S.rays||{x:S.light?S.light[0]:W/2,y:S.light?S.light[1]:30};motes=[];if(!low())for(let i=0;i<22;i++)motes.push({x:src.x+(Math.random()-.5)*W*.5,y:src.y+Math.random()*H*.7,v:2+Math.random()*3,p:Math.random()*6});if(wx==='rain'||wx==='drizzle')motes=[];  // no dust hanging in the light while it rains
    rimBuilt=null;rareRoll()}
  // rim light: edges of the foe that face the scene's light catch its colour
  let rim=null,rimAt=0,rimBuilt=null;
  function rimTick(now){if(low()||!S.light){if(rim){rim.remove();rim=null}return}  /* lowFx can switch on mid-fight: a frozen rim left a ghost outline of an old pose (Jamil 3 Dec) */const comp=document.querySelector('#foe .comp');if(!comp)return;
    if(!rim||rim.parentNode!==comp.parentNode){if(rim)rim.remove();rim=document.createElement('canvas');rim.className='comp hdrim';comp.after(rim)}
    if(rim.width!==comp.width||rim.height!==comp.height){rim.width=comp.width;rim.height=comp.height}
    rim.classList.toggle('twin',comp.classList.contains('twin'));
    const smr=typeof Pose!=='undefined'&&Pose.smear&&typeof smearOf==='function'&&now-Pose.smear.t0<smearOf().ms;const fc=document.getElementById('foe').classList,dn=fc.contains('down')||fc.contains('stagger');rim.style.visibility=smr||dn?'hidden':'';if(smr||dn)return;  // no moonlit rim on a beaten foe (Jamil 4 Dec: light specks round the defeated Grey Men)  // no rim round the red afterimages of a strike
    if(now-rimAt<140&&!(window.compFrameAt>rimAt))return;rimAt=now;  // a new painted frame: rebuild now, not up to 140 ms later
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
    rimTick(t);
    if(!shaft&&!motes.length&&!drawn&&!wx&&!rare)return;  // nothing moving: leave the fx canvas alone
    const x=fx.getContext('2d');x.clearRect(0,0,W,H);drawn=shaft>0||!!rare;
    if(shaft>0){shaft=Math.max(0,shaft-dt/1.6);x.globalAlpha=Math.min(1,shaft*1.6);x.drawImage(shaftCv,0,0);x.globalAlpha=1}
    for(const m of motes){m.y+=m.v*dt;m.p+=dt;if(m.y>H*.82){m.y=H*.08;m.x=W*.25+Math.random()*W*.5}
      const tw=.5+.5*Math.sin(m.p*1.7);x.globalAlpha=tw>.66?.9:tw>.33?.5:.2;x.fillStyle=m.v>4?RAMPS.gold[5]:RAMPS.moon[3];x.fillRect(Math.round(m.x+Math.sin(m.p)*2),Math.round(m.y),1,1)}x.globalAlpha=1;wxTick(x,dt);rareTick(x,dt)}
  if(on){document.documentElement.classList.add('hd2d');requestAnimationFrame(tick)}
  // board: shadowed slab corners, pools of light under special gems, a sweep on fives
  const pools={};let sweep=0,corner=null;
  function pool(t,cell,rf,au){const k=t+'|'+cell+'|'+rf+(au?'|au':'');if(pools[k])return pools[k];const u=Math.max(1,Math.round(cell/30)),n=Math.ceil(cell*2/u),c=document.createElement('canvas');c.width=c.height=n;
    const col=au?RAMPS.gold[Math.min(RAMPS.gold.length-1,5)]:t===SP?RAMPS.sapphire[4]:t===CR?RAMPS.gold[4]:RAMPS.verdigris[4];paint(c.getContext('2d'),n,n,(X,Y)=>{const d=Math.hypot(X-n/2,Y-n/2)/(n/2);const e=d/rf;return e<1?[col,(1-e)*(au?.95:.7)]:null});return pools[k]=c}
  // the pools breathe (Jamil): slow swell and fade, each special out of step with the others; crush slow and heavy, sling quicker.
  // Size moves in 3 baked steps (keeps the pixel blocks whole); a ~2-3 s cycle, never a flash.
  const BREATH={[SP]:2.4,[CR]:3.2,[SL]:1.8},RF=[.8,.9,1];
  function under(ctx,cell,size,grid){if(!on||!grid)return;
    if(!corner||corner.width!==Math.round(size/4)){const n=Math.round(size/4);corner=document.createElement('canvas');corner.width=corner.height=n;
      paint(corner.getContext('2d'),n,n,(X,Y)=>{const dx=Math.abs(X-n/2)/(n/2),dy=Math.abs(Y-n/2)/(n/2),v=Math.max(0,Math.max(dx,dy)-.72)*1.6+Math.max(0,Math.hypot(dx,dy)-.95)*.8;return v>0?[RAMPS.obsidian[0],v]:null})}
    ctx.imageSmoothingEnabled=false;ctx.drawImage(corner,0,0,size,size);
    const now=performance.now()/1000;
    for(const row of grid)for(const g of row)if(g&&(g.t===SP||g.t===CR||g.t===SL)&&!g.pop){const w=.5+.5*Math.sin((now/BREATH[g.t]+(g.x*.37+g.y*.61))*Math.PI*2);
      const p=pool(g.t,cell,RF[Math.min(2,Math.floor(w*3))],g.x2);  // a Cross cleave glows gold (Jamil 4 Dec: no side arrows)
      const age=g.t===SP&&g.born!==undefined&&typeof myTurnN!=='undefined'?Math.max(.15,1-(myTurnN-g.born)/CLEAVE_LIFE):1;  // a cleave's light dims each turn it waits (Jamil 4 Dec)
      ctx.globalAlpha=(.6+.4*w)*age;ctx.drawImage(p,(g.x+.5)*cell-cell,(g.y+.5)*cell-cell,cell*2,cell*2)}ctx.globalAlpha=1}
  function over(ctx,size,dt){if(!on||sweep<=0)return;sweep=Math.max(0,sweep-dt/0.7);const X=(1-sweep)*size*1.6-size*.3,w=size*.18;
    ctx.fillStyle=RAMPS.gold[5];for(let i=0;i<3;i++){ctx.globalAlpha=[.12,.24,.12][i];ctx.fillRect(X+i*w/3,0,w/3,size)}ctx.globalAlpha=1}
  // bake: drawBackdrop draws the static light layer into #bg (one stage layer fewer; #hdLayer itself stays hidden)
  function bake(x){if(on&&layer&&layer.width===x.canvas.width&&layer.height===x.canvas.height)x.drawImage(layer,0,0)}
  return{get on(){return on},get rare(){return rare},bake,moment(){if(on)shaft=1},five(){if(on){shaft=Math.max(shaft,.7);sweep=1}},under,over}
})();
