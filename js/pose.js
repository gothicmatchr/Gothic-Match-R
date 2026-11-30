// Enemy body animation: articulated arms (shoulder + elbow joints) driven by a small pose
// animator. On the enemy's turn the enemy eases into a threatening guard with the short
// sword raised; strikes flow from wherever the arms currently are, then settle back.
const Pose=(()=>{
  const RIG={w:240,h:330,ox:-20,oy:-40,tr:1};               // canvas frame for rig parts (body coords)
  const J0={rS:[150,108],rE:[157,146],lS:[50,108],lE:[43,146]}; // joints (an enemy's rig may override with rig.J)
  const pct=(x,y)=>((x-RIG.ox)/RIG.w*100)+'% '+((y-RIG.oy)/RIG.h*100)+'%';
  const REST0={rU:0,rF:0,lU:0,lF:0,lean:0,ty:0,sc:1};let REST={...REST0};
  const THREAT={rU:-12,rF:-168,lU:30,lF:150,lean:-2,ty:-2,sc:1.03};
  let el={},cur={...REST},strike=null,queue=[],t=0,face=null,on=false,settled=false,tired=false,tk=0;
  // danger state (low HP): the figure sags and heaves for breath, the weapon arm droops and the free hand reaches down
  // to brace on the frame below. tk eases 0..1 so it settles in; breath() gives the phase for breath puffs.
  const TIRED={ty:12,lean:-3,lU:32,lF:-18};
  let limp=false;  // a bad leg (Poor Jack): every few seconds he shifts his weight off it with a lurching dip

  function build(fig,L){
    const box=(cls,origin)=>{const d=document.createElement('div');d.className='rig '+cls;d.style.transformOrigin=origin;return d};
    const cnv=items=>{const c=raster(items,true,RIG);c.className='rigc';return c};
    // left (off-hand) arm, then right (sword) arm on top
    const J=L.rig.J||J0;
    const lU=box('lU',pct(...J.lS)),lF=box('lF',pct(...J.lE));lU.appendChild(cnv(L.rig.lU));lF.appendChild(cnv(L.rig.lF));lU.appendChild(lF);
    const rU=box('rU',pct(...J.rS)),rF=box('rF',pct(...J.rE));rU.appendChild(cnv(L.rig.rU));rF.appendChild(cnv(L.rig.rF));rU.appendChild(rF);
    el={lU,lF,rU,rF,foe:document.getElementById('foe')};
    cur={...REST};strike=null;queue=[];settled=false;apply();
    return{lU,rU};
  }
  function setFace(fa){face=fa}
  const ease={lin:k=>k,in:k=>k*k*k,out:k=>1-Math.pow(1-k,3),io:k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2};
  // Strike keyframes, relative timing in seconds. 'from' = pose when the strike began.
  // Three strike styles (Jamil: not only overhead chops), picked at random per blow, never the same twice running.
  // wrap: the chop circles on round the shoulder as it recovers; the others swing back the way they came.
  const STRIKES={
    chop:{wrap:1,k:[
    {t:.20,e:'out',p:{rU:-110,rF:-50,lU:66,lF:126,lean:-4,ty:-4,sc:1.02}},   // wind-up: draw the blade further back
    {t:.29,e:'lin',p:{rU:-200,rF:105,lU:68,lF:80,lean:0,ty:2,sc:1.06}},           // over the top: the weapon held level above the head, not pointing up (Jamil: blades left the screen)
    {t:.36,e:'in', p:{rU:-296,rF:14,lU:70,lF:40,lean:4,ty:9,sc:1.12}, hit:1},    // the cut: overhead, then down across the body at the player
    {t:.52,e:'out',p:{rU:-306,rF:22,lU:74,lF:36,lean:5,ty:11,sc:1.13}},          // follow-through
  ]},
    slash:{k:[  // a sweeping side slash: blade held out back on its own side, then swept across the body
      {t:.22,e:'out',p:{rU:-100,rF:-35,lU:50,lF:90,lean:-6,ty:-2,sc:1.02}},
      {t:.36,e:'in', p:{rU:70,rF:25,lU:30,lF:40,lean:6,ty:6,sc:1.10}, hit:1},
      {t:.50,e:'out',p:{rU:84,rF:30,lU:28,lF:36,lean:7,ty:7,sc:1.10}}]},
    thrust:{k:[  // a lunge: drawn up and back, then driven forward and down at you (the zoom sells the reach)
      {t:.22,e:'out',p:{rU:-70,rF:-95,lU:40,lF:60,lean:-5,ty:-4,sc:.98}},
      {t:.32,e:'in', p:{rU:18,rF:-6,lU:30,lF:50,lean:8,ty:12,sc:1.2}, hit:1},
      {t:.46,e:'out',p:{rU:20,rF:-4,lU:30,lF:50,lean:8,ty:12,sc:1.2}}]}};
  // Aisling (behindBack): the knife comes out from behind her back to the side, held a beat so you see it coming, then the stab
  STRIKES.backstab={k:[
    {t:.24,e:'out',p:{rU:-55,rF:-95,lU:40,lF:70,lean:-6,ty:-3,sc:1.0}},
    {t:.62,e:'lin',p:{rU:-60,rF:-100,lU:42,lF:72,lean:-7,ty:-4,sc:1.01}},
    {t:.72,e:'in', p:{rU:18,rF:-6,lU:30,lF:50,lean:8,ty:12,sc:1.2}, hit:1},
    {t:.86,e:'out',p:{rU:20,rF:-4,lU:30,lF:50,lean:8,ty:12,sc:1.2}}]};
  // Character strikes (Jamil: each fighter swings in their own way). Same keys as above; hit:1 lands the blow.
  Object.assign(STRIKES,{
    weary:{k:[  // Morwen: a slow, heavy lift, a low tired cut, and she sags after it
      {t:.36,e:'io',p:{rU:-60,rF:-80,lU:10,lF:20,lean:-2,ty:1,sc:1}},
      {t:.50,e:'in',p:{rU:40,rF:10,lU:20,lF:30,lean:5,ty:8,sc:1.08},hit:1},
      {t:.76,e:'out',p:{rU:50,rF:22,lU:24,lF:34,lean:6,ty:12,sc:1.08}}]},
    drop:{k:[  // Morwen: the blade lifted point-down and let fall, more gravity than effort
      {t:.40,e:'io',p:{rU:-35,rF:-150,lU:8,lF:16,lean:-1,ty:-1,sc:1}},
      {t:.52,e:'in',p:{rU:14,rF:-12,lU:16,lF:26,lean:5,ty:10,sc:1.1},hit:1},
      {t:.74,e:'out',p:{rU:16,rF:-6,lU:18,lF:28,lean:6,ty:13,sc:1.1}}]},
    jab:{k:[  // Poor Jack: quick little pokes from a crouch, no reach to speak of
      {t:.10,e:'out',p:{rU:-30,rF:-90,lU:20,lF:30,lean:-2,ty:2,sc:1}},
      {t:.17,e:'in',p:{rU:10,rF:-20,lU:24,lF:40,lean:6,ty:7,sc:1.12},hit:1},
      {t:.27,e:'out',p:{rU:12,rF:-18,lU:24,lF:40,lean:6,ty:7,sc:1.12}}]},
    hook:{k:[  // brawler's haymaker (Harrow, the grey men, Miguel): wound right back, thrown round with the whole body
      {t:.18,e:'out',p:{rU:-130,rF:-40,lU:40,lF:60,lean:-8,ty:-2,sc:1}},
      {t:.28,e:'in',p:{rU:60,rF:-30,lU:20,lF:40,lean:9,ty:6,sc:1.12},hit:1},
      {t:.44,e:'out',p:{rU:75,rF:-20,lU:18,lF:36,lean:10,ty:7,sc:1.12}}]},
    flail:{k:[  // Varro: too big, too wild, and he stumbles after it
      {t:.26,e:'out',p:{rU:-150,rF:-80,lU:60,lF:90,lean:-9,ty:-5,sc:1}},
      {t:.36,e:'in',p:{rU:80,rF:40,lU:30,lF:40,lean:10,ty:10,sc:1.12},hit:1},
      {t:.58,e:'out',p:{rU:95,rF:50,lU:26,lF:36,lean:12,ty:14,sc:1.12}}]},
    flick:{k:[  // August: barely trying, a lazy flick of the wrist
      {t:.14,e:'out',p:{rU:-50,rF:-60,lU:10,lF:20,lean:-1,ty:0,sc:1}},
      {t:.21,e:'in',p:{rU:30,rF:-10,lU:12,lF:24,lean:3,ty:4,sc:1.07},hit:1},
      {t:.34,e:'out',p:{rU:32,rF:-8,lU:12,lF:24,lean:3,ty:4,sc:1.07}}]},
    hack:{k:[  // Oren, Lorcan: no wasted motion, short and flat
      {t:.12,e:'out',p:{rU:-80,rF:-60,lU:20,lF:30,lean:-2,ty:0,sc:1}},
      {t:.20,e:'in',p:{rU:25,rF:0,lU:20,lF:34,lean:4,ty:6,sc:1.1},hit:1},
      {t:.30,e:'out',p:{rU:26,rF:2,lU:20,lF:34,lean:4,ty:6,sc:1.1}}]},
    lunge:{k:[  // Isolde, Dask: a precise straight lunge, fast and far
      {t:.16,e:'out',p:{rU:-40,rF:-120,lU:30,lF:50,lean:-3,ty:-1,sc:.99}},
      {t:.26,e:'in',p:{rU:12,rF:-4,lU:30,lF:50,lean:9,ty:13,sc:1.22},hit:1},
      {t:.40,e:'out',p:{rU:14,rF:-2,lU:30,lF:50,lean:9,ty:13,sc:1.22}}]},
    salute:{k:[  // Dask: the blade raised upright in salute, a beat, then the cut
      {t:.30,e:'io',p:{rU:-150,rF:-30,lU:10,lF:20,lean:-2,ty:-3,sc:1}},
      {t:.42,e:'in',p:{rU:20,rF:10,lU:20,lF:30,lean:6,ty:8,sc:1.12},hit:1},
      {t:.56,e:'out',p:{rU:24,rF:14,lU:20,lF:30,lean:6,ty:8,sc:1.12}}]},
    arc:{k:[  // a slow graceful arc (Aisling's open strikes)
      {t:.32,e:'io',p:{rU:-120,rF:-30,lU:30,lF:50,lean:-4,ty:-1,sc:1}},
      {t:.46,e:'in',p:{rU:60,rF:30,lU:20,lF:40,lean:5,ty:6,sc:1.08},hit:1},
      {t:.66,e:'out',p:{rU:70,rF:40,lU:20,lF:40,lean:4,ty:5,sc:1.08}}]},
    reap:{wrap:1,k:[  // Zabulon: the sickle wound up high and brought round in a full furious circle
      {t:.24,e:'out',p:{rU:-150,rF:-60,lU:60,lF:90,lean:-6,ty:-6,sc:1.03}},
      {t:.36,e:'lin',p:{rU:-240,rF:40,lU:60,lF:80,lean:0,ty:2,sc:1.06}},
      {t:.44,e:'in',p:{rU:-330,rF:20,lU:60,lF:60,lean:8,ty:12,sc:1.16},hit:1},
      {t:.60,e:'out',p:{rU:-338,rF:26,lU:60,lF:60,lean:9,ty:13,sc:1.16}}]}});
  // Rest stances (Jamil): elbow by the body, never swung out ("a handbag"); fighters hold the forearm at 12 o'clock,
  // the unskilled (Morwen, Poor Jack's act) let it hang at about 7 o'clock.
  // Each fighter's own resting stance, idle motion (hz; sway sizes in deg/px; jit = a fast tremble) and strike set.
  const PERSONA={
    Jack:{rest:{rU:4,rF:22,ty:3,lean:1},idle:{hz:.8,ty:.8,rF:3},styles:['jab']},
    Harrow:{rest:{rU:-4,rF:-176,lean:-2},idle:{hz:.9,ty:1.2,rU:2,lean:1},styles:['hook','chop']},
    Varro:{rest:{rU:-4,rF:-176},idle:{hz:1.6,ty:1,rF:5,lean:.6},styles:['flail','slash']},
    August:{rest:{rU:-2,rF:-180,lean:2},idle:{hz:.5,ty:1,rF:4,lean:1},styles:['flick','slash']},
    August2:{rest:{rU:-2,rF:-180,lU:4,lF:176},idle:{hz:.5,ty:1,rF:3,lean:1},styles:['flick','slash','thrust']},
    August3:{rest:{rU:-2,rF:-180,lean:1},idle:{hz:.9,ty:1,rF:4,lean:.6},styles:['slash','chop','flick']},
    Morwen:{rest:{rU:2,rF:18,ty:4,lean:2},idle:{hz:.35,ty:2.5,rF:3,lean:1},styles:['weary','drop']},
    Oren:{rest:{rU:-3,rF:-177},idle:{hz:.3,ty:.5},styles:['hack']},
    Dask:{rest:{rU:-5,rF:-175,lean:-1},idle:{hz:.6,ty:.6,rF:2},styles:['salute','lunge']},
    Lorcan:{rest:{rU:-4,rF:-176},idle:{hz:.5,ty:.6,rF:2},styles:['chop','thrust','hack']},
    Isolde:{rest:{rU:-6,rF:-172,lean:2},idle:{hz:1.2,ty:.6,rF:3},styles:['lunge','slash']},
    Aisling:{idle:{hz:.4,ty:1,lean:1}},
    Gang:{rest:{rU:-4,rF:-176,ty:3,lean:2},idle:{hz:1,ty:1.5,rF:4},styles:['hook','hack']},
    Miguel:{rest:{rU:-8,rF:-170,lean:3},idle:{hz:1.1,ty:1,rF:5,lean:.8},styles:['hook','flail','thrust']},
    Zabulon:{rest:{rU:-5,rF:-175},idle:{hz:.7,ty:1,rF:2,jit:1.2},styles:['reap','chop']}};
  let PER={};
  function setFoe(key){PER=PERSONA[key]||{};if(PER.rest){REST={...REST,...PER.rest};cur={...REST};settled=false;if(el.rU)apply()}}
  // the off hand moves far less than the sword arm (Jamil: the waving distracted from the strike): its swing is scaled down
  const OFF=.35;for(const st of Object.values(STRIKES))for(const k of st.k){k.p.lU*=OFF;k.p.lF*=OFF}THREAT.lU*=OFF;THREAT.lF*=OFF;
  let STRIKE=STRIKES.chop.k,style='chop';
  function pickStyle(){if(typeof foe!=='undefined'&&foe&&foe.behindBack){style='backstab';STRIKE=STRIKES.backstab.k;return}const all=PER.styles||['chop','slash','thrust'],ks=all.length>1?all.filter(k=>k!==style):all;style=ks[Math.floor(Math.random()*ks.length)];STRIKE=STRIKES[style].k}

  const RECOVER=.45;
  const keys=['rU','rF','lU','lF','lean','ty','sc'];
  function startStrike(cb){pickStyle();strike={t:0,from:{...cur},cb,fired:false,wrap:!!STRIKES[style].wrap}}
  function doStrike(cb){if(strike)queue.push(cb);else startStrike(cb)}
  function base(threat){return threat?THREAT:REST}
  function tick(dt,threat){
    t+=dt;on=threat;
    if(!el.rU)return;
    if(strike){strike.t+=dt;const s=strike,T=s.t;let prevT=0,prev=s.from,done=true;
      for(const k of STRIKE){if(T<k.t){const kk=ease[k.e]((T-prevT)/(k.t-prevT));for(const q of keys)cur[q]=prev[q]+(k.p[q]-prev[q])*kk;done=false;break}
        if(k.hit&&!s.fired){s.fired=true;try{s.cb&&s.cb()}catch(e){}}prevT=k.t;prev=k.p}
      if(done){const last=STRIKE[STRIKE.length-1],k=Math.min(1,(T-last.t)/RECOVER),kk=ease.io(k),b=live(threat);
        if(s.wrap)b.rU-=360;  // the chop keeps circling the same way: down and back up the sword side, never back across the face
        for(const q of keys)cur[q]=last.p[q]+(b[q]-last.p[q])*kk;
        if(k>=1){if(s.wrap)cur.rU+=360;strike=null;if(queue.length)startStrike(queue.shift())}}
      settled=false;apply();return}
    if(queue.length){startStrike(queue.shift());return}
    tk+=((tired&&!threat?1:0)-tk)*(1-Math.exp(-dt*2.5));
    const b=live(threat);let moving=false;const a=1-Math.exp(-dt*7);
    for(const q of keys){const d=b[q]-cur[q];if(Math.abs(d)>.02){cur[q]+=d*a;moving=true}else cur[q]=b[q]}
    if(moving||threat||tk>.01||limp||PER.idle||!settled){apply();settled=!moving&&!threat&&tk<=.01&&!limp&&!PER.idle}
  }
  function live(threat){const b={...base(threat)};
    if(threat){b.rU+=Math.sin(t*2.6)*3;b.rF+=Math.sin(t*2.6+1)*4;b.lF+=Math.sin(t*3.1)*1;b.ty+=Math.sin(t*2.2)*1.2}  // menacing sway, blade trembling
    const I=PER.idle;if(I&&!threat){const w=t*I.hz*2*Math.PI;b.ty+=Math.sin(w)*(I.ty||0);b.rU+=Math.sin(w+.7)*(I.rU||0);b.rF+=Math.sin(w+1.3)*(I.rF||0);b.lean+=Math.sin(w*.5)*(I.lean||0);
      if(I.jit){b.rF+=Math.sin(t*23)*I.jit;b.rU+=Math.sin(t*17+1)*I.jit*.6}}  // each fighter's own idle: breath, sway, a tremble of fury
    if(limp&&!threat){const ph=(t%2.6)/2.6,dip=ph<.18?Math.sin(ph/.18*Math.PI):0;b.ty+=2+dip*4;b.lean+=-1.2+dip*-2.2}  // a hunch, and the lurch
    if(tk>.01){const k=tk,br=Math.sin(t*2*Math.PI*1.3);  // heavy, quick breathing
      b.ty+=k*(TIRED.ty+br*2.4);b.lean+=k*TIRED.lean;b.lU+=k*(TIRED.lU-b.lU);b.lF+=k*(TIRED.lF-b.lF);b.rU*=1-.5*k;b.rF*=1-.4*k}
    return b}
  function apply(){
    if(typeof ART2!=='undefined'&&ART2){  // V2 art: the compositor draws the arms; the figure only moves in whole art pixels
      const ap=1.6,dx=Math.round(cur.lean*1.5)*ap,dy=Math.round((cur.ty+(cur.sc-1)*40)/ap)*ap;
      el.foe.style.transform=(dx||dy)?`translate(${dx}px,${dy}px)`:'';el.foe.classList.toggle('threat',on||!!strike);return}
    el.rU.style.transform=`rotate(${cur.rU.toFixed(2)}deg)`;el.rF.style.transform=`rotate(${cur.rF.toFixed(2)}deg)`;
    el.lU.style.transform=`rotate(${cur.lU.toFixed(2)}deg)`;el.lF.style.transform=`rotate(${cur.lF.toFixed(2)}deg)`;
    el.foe.style.transform=(cur.lean||cur.ty||cur.sc!==1)?`translateY(${cur.ty.toFixed(2)}px) rotate(${cur.lean.toFixed(2)}deg) scale(${cur.sc.toFixed(3)})`:'';
    el.foe.classList.toggle('threat',on||!!strike)}
  // per-enemy idle stance (e.g. Varro keeps his sword raised in a guard so it's always in view)
  function setRest(p){REST={...REST0,...(p||{})};cur={...REST};settled=false;if(el.rU)apply()}
  function setTired(v){tired=!!v}
  function setLimp(v){limp=!!v}
  function breath(){return tk>.5?Math.sin(t*2*Math.PI*1.3):0}
  function reset(){strike=null;queue=[];cur={...REST};if(el.rU)apply()}
  return{build,setFace,setFoe,tick,strike:doStrike,reset,setRest,setTired,setLimp,breath,get tired(){return tk},get busy(){return !!strike||queue.length>0},get style(){return style},get cur(){return cur}};
})();
