/* ---------- HD-2D light (Jamil, 1 Dec 2026) ----------
   Every V2 stage: shadowed sides + floor behind the foe, and the moment shaft (killing blow, fives, summons).
   The rest is the v3 trial, only with ?v3 (remembered; ?v3=0 turns it off): window rays, candles, floor fog, motes, board light. Borrowed from HD-2D: light you can see, not 3D or blur.
   Stage: a static light layer just above the backdrop (shadowed sides and floor, a cool floor fog, per-scene window rays
   and candle pools), drifting dust motes, and a "moment" shaft of warm light on the foe (killing blow, fives, summons).
   Board: special gems throw a pool of their colour onto the stone, the slab's corners sit in shadow, and a five sweeps
   light across the board. Light is drawn in a few stepped alpha bands at the backdrop's own pixel size (dithering read
   as noise on painted art). Prebuilt canvases + plain drawImage: no filters, no shadowBlur. */
const HD=(()=>{
  const fk=()=>typeof foe!=='undefined'&&foe?foe.key:'';
  let on=false;const base=ART2;try{const q=new URLSearchParams(location.search).get('v3');if(q!==null)localStorage.setItem('gothicmatchr-v3',q==='0'?'0':'1');on=ART2&&localStorage.getItem('gothicmatchr-v3')==='1'}catch(e){}
  const band=v=>v<.08?0:v<.2?.12:v<.34?.24:v<.5?.36:.5;
  function paint(x,W,H,fn){for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const r=fn(X,Y);if(!r)continue;const a=band(r[1]);if(!a)continue;x.globalAlpha=a;x.fillStyle=r[0];x.fillRect(X,Y,1,1)}x.globalAlpha=1}
  // per-scene light (backdrop pixels, 256x300 stage): window rays and candle pools; every scene gets shadow + fog
  const SCENE={Zabulon:{rays:{x:128,y:34,beams:[[.22,9,.3],[.42,6,.22],[.05,5,.16],[-.16,7,.13]]},candles:[[18,162],[238,162],[88,154],[168,154]]},
    August3:{rays:{x:128,y:40,beams:[[.2,8,.24],[-.2,8,.2]]}},Aisling:{rays:{x:128,y:40,beams:[[.2,8,.24],[-.2,8,.2]]}},Morwen:{candles:[[40,220],[216,220]]}};
  let layer=null,fx=null,key='',motes=[],shaft=0,shaftCv=null,W=0,H=0;
  function build(){const bg=$('bg');if(!bg||!bg.width)return;W=bg.width;H=bg.height;key=fk()+'|'+W+'x'+H;
    if(!layer){layer=document.createElement('canvas');layer.id='hdLayer';bg.after(layer);fx=document.createElement('canvas');fx.id='hdFx';$('stage').appendChild(fx)}
    layer.width=fx.width=W;layer.height=fx.height=H;const x=layer.getContext('2d'),S=on?SCENE[fk()]||{}:{},M=RAMPS.moon,Gd=RAMPS.gold;
    paint(x,W,H,(X,Y)=>{const ex=Math.min(X,W-1-X)/W,v=(Math.max(0,.3-ex)*2.2+Math.max(0,Y/H-.66)*1.4)*1.3;return v>.08?[RAMPS.obsidian[0],Math.min(1.1,v)]:null});
    if(S.rays)for(const[ang,wid,str]of S.rays.beams)paint(x,W,H,(X,Y)=>{const d=Y-S.rays.y;if(d<0||Y>H*.86)return null;const cx=S.rays.x+Math.tan(ang)*d,w=wid+d*.12,e=1-Math.abs(X-cx)/w;return e>0?[M[2],str*e*Math.max(0,1-d/(H*.95))*1.2]:null});
    for(const[cx,cy]of S.candles||[]){paint(x,W,H,(X,Y)=>{const d=Math.hypot((X-cx)/1.5,Y-cy)/13;return d<1?[Gd[4],(1-d)*.8]:null});
      for(const[dy,c]of[[-3,Gd[6]],[-2,Gd[5]],[-1,Gd[4]]]){x.fillStyle=c;x.fillRect(cx,cy+dy,1,1)}}
    if(on)paint(x,W,H,(X,Y)=>{const v=(Y/H-.7)*1.4*(.7+.3*Math.sin(X*.05+Y*.11));return v>0?[RAMPS.midnight[3],v]:null});
    // the moment shaft, prebuilt once per size
    shaftCv=document.createElement('canvas');shaftCv.width=W;shaftCv.height=H;const sx=shaftCv.getContext('2d'),c0=W*.5;
    paint(sx,W,H,(X,Y)=>{if(Y>H*.8)return null;const w=18+Y*.22,e=1-Math.abs(X-c0)/w;return e>0?[Gd[5],e*.6*(1-Y/H)]:null});
    const src=S.rays||{x:W/2,y:30};motes=[];if(on)for(let i=0;i<26;i++)motes.push({x:src.x+(Math.random()-.5)*W*.5,y:src.y+Math.random()*H*.7,v:2+Math.random()*3,p:Math.random()*6})}
  let last=0,drawn=false;
  function tick(t){requestAnimationFrame(tick);const dt=Math.min(.05,(t-last)/1000||0);last=t;
    if(!layer||key!==fk()+'|'+$('bg').width+'x'+$('bg').height){build();if(!layer)return}
    if(!shaft&&!motes.length&&!drawn)return;  // nothing moving: leave the fx canvas alone (weak phones)
    const x=fx.getContext('2d');x.clearRect(0,0,W,H);drawn=shaft>0;
    if(shaft>0){shaft=Math.max(0,shaft-dt/1.6);x.globalAlpha=Math.min(1,shaft*1.6);x.drawImage(shaftCv,0,0);x.globalAlpha=1}
    for(const m of motes){m.y+=m.v*dt;m.p+=dt;if(m.y>H*.82){m.y=H*.08;m.x=W*.25+Math.random()*W*.5}
      const tw=.5+.5*Math.sin(m.p*1.7);x.globalAlpha=tw>.66?.9:tw>.33?.5:.2;x.fillStyle=m.v>4?RAMPS.gold[5]:RAMPS.moon[3];x.fillRect(Math.round(m.x+Math.sin(m.p)*2),Math.round(m.y),1,1)}x.globalAlpha=1}
  if(on)document.documentElement.classList.add('v3');if(base)requestAnimationFrame(tick);
  // board: pools of light under special gems, shadowed slab corners, a sweep on fives
  const pools={};let sweep=0,corner=null;
  function pool(t,cell){const k=t+'|'+cell;if(pools[k])return pools[k];const u=Math.max(1,Math.round(cell/30)),n=Math.ceil(cell*2/u),c=document.createElement('canvas');c.width=c.height=n;
    const col=t===SP?RAMPS.sapphire[4]:t===CR?RAMPS.gold[4]:RAMPS.verdigris[4];paint(c.getContext('2d'),n,n,(X,Y)=>{const d=Math.hypot(X-n/2,Y-n/2)/(n/2);return d<1?[col,(1-d)*.7]:null});return pools[k]=c}
  function under(ctx,cell,size,grid){if(!on||!grid)return;
    if(!corner||corner.width!==Math.round(size/4)){const n=Math.round(size/4);corner=document.createElement('canvas');corner.width=corner.height=n;
      paint(corner.getContext('2d'),n,n,(X,Y)=>{const dx=Math.abs(X-n/2)/(n/2),dy=Math.abs(Y-n/2)/(n/2),v=Math.max(0,Math.max(dx,dy)-.72)*1.6+Math.max(0,Math.hypot(dx,dy)-.95)*.8;return v>0?[RAMPS.obsidian[0],v]:null})}
    ctx.imageSmoothingEnabled=false;ctx.drawImage(corner,0,0,size,size);
    for(const row of grid)for(const g of row)if(g&&(g.t===SP||g.t===CR||g.t===SL)&&!g.pop){const p=pool(g.t,cell);ctx.drawImage(p,(g.x+.5)*cell-cell,(g.y+.5)*cell-cell,cell*2,cell*2)}}
  function over(ctx,size,dt){if(!on||sweep<=0)return;sweep=Math.max(0,sweep-dt/0.7);const X=(1-sweep)*size*1.6-size*.3,w=size*.18;
    ctx.globalAlpha=.24;ctx.fillStyle=RAMPS.gold[5];for(let i=0;i<3;i++){ctx.globalAlpha=[.12,.24,.12][i];ctx.fillRect(X+i*w/3,0,w/3,size)}ctx.globalAlpha=1}
  return{get on(){return on},moment(){if(base)shaft=1},five(){if(base)shaft=Math.max(shaft,.7);if(on)sweep=1},under,over}
})();
