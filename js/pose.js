// Enemy body animation: articulated arms (shoulder + elbow joints) driven by a small pose
// animator. On the enemy's turn the enemy eases into a threatening guard with the short
// sword raised; strikes flow from wherever the arms currently are, then settle back.
const Pose=(()=>{
  const RIG={w:240,h:330,ox:-20,oy:-40,tr:1};               // canvas frame for rig parts (body coords)
  const J0={rS:[150,108],rE:[157,146],lS:[50,108],lE:[43,146]}; // joints (an enemy's rig may override with rig.J)
  const pct=(x,y)=>((x-RIG.ox)/RIG.w*100)+'% '+((y-RIG.oy)/RIG.h*100)+'%';
  const REST0={rU:0,rF:0,lU:0,lF:0,lean:0,ty:0,sc:1};let REST={...REST0};
  const THREAT={rU:-35,rF:-155,lU:30,lF:150,lean:-2,ty:-2,sc:1.03};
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
  // the off hand moves far less than the sword arm (Jamil: the waving distracted from the strike): its swing is scaled down
  const OFF=.35;for(const st of Object.values(STRIKES))for(const k of st.k){k.p.lU*=OFF;k.p.lF*=OFF}THREAT.lU*=OFF;THREAT.lF*=OFF;
  let STRIKE=STRIKES.chop.k,style='chop';
  function pickStyle(){if(typeof foe!=='undefined'&&foe&&foe.behindBack){style='backstab';STRIKE=STRIKES.backstab.k;return}const ks=['chop','slash','thrust'].filter(k=>k!==style);style=ks[Math.floor(Math.random()*ks.length)];STRIKE=STRIKES[style].k}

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
    if(moving||threat||tk>.01||limp||!settled){apply();settled=!moving&&!threat&&tk<=.01&&!limp}
  }
  function live(threat){const b={...base(threat)};
    if(threat){b.rU+=Math.sin(t*2.6)*3;b.rF+=Math.sin(t*2.6+1)*4;b.lF+=Math.sin(t*3.1)*1;b.ty+=Math.sin(t*2.2)*1.2}  // menacing sway, blade trembling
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
  return{build,setFace,tick,strike:doStrike,reset,setRest,setTired,setLimp,breath,get tired(){return tk},get busy(){return !!strike||queue.length>0},get style(){return style},get cur(){return cur}};
})();
