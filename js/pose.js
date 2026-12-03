// Enemy body animation: articulated arms (shoulder + elbow joints) driven by a small pose
// animator. On the enemy's turn the enemy eases into a threatening guard with the short
// sword raised; strikes flow from wherever the arms currently are, then settle back.
const Pose=(()=>{
  const RIG={w:240,h:330,ox:-20,oy:-40,tr:1};               // canvas frame for rig parts (body coords)
  const J0={rS:[150,108],rE:[157,146],lS:[50,108],lE:[43,146]}; // joints (an enemy's rig may override with rig.J)
  const pct=(x,y)=>((x-RIG.ox)/RIG.w*100)+'% '+((y-RIG.oy)/RIG.h*100)+'%';
  // wrist (Jamil, 1 Dec, from a reference photo): the blade sits square across the fist in the arm sheets; the wrist (wr, deg,
  // the hand turned about the top of the fist; pixel.js WRIST) cocks it up toward the forearm line at rest and in the wind-up,
  // bends the fist down through the blow, then comes back. Negative = cocked up.
  const W_UP=-45,W_DOWN=15;
  const REST0={rU:0,rF:0,lU:0,lF:0,lean:0,ty:0,sc:1,wr:0};let REST={...REST0};  // idle: the fist sits square, blade flat (Jamil 1 Dec: the cocked wrist is for wind-ups and blows; a blade may leave the stage)
  const THREAT={rU:-12,rF:-168,lU:0,lF:0,lean:-2,ty:-2,sc:1.03,wr:W_UP};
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
  // Strike keyframes, relative timing in seconds; hit:1 lands the blow. Angles: 0 = hanging, -180 = up, -270 = across the
  // body; any equivalent (+-360) may be used, recovery takes the short way back. ELBOW RULE (Jamil, 1 Dec: "broken arm"):
  // the right elbow only bends one way: rF normalised to -180..180 must be >= 0 (0 = straight); a negative value bends it backwards. The right shoulder is only ~45 px from the
  // stage edge, so wind-ups go UP (overhead, or the forearm folded up), never out to the side, and blows come down across
  // the body (Jamil: weapons left the screen). Each fighter's own set is in PERSONA below.
  const K=(t,e,p,hit)=>({t,e,p:{lU:20,lF:30,lean:0,ty:0,sc:1,wr:0,...p},...(hit?{hit:1}:{})});
  const STRIKES={
    chop:{k:[K(.20,'out',{rU:-30,rF:-200,lU:66,lF:126,lean:-4,ty:-4,sc:1.02}),    // wind-up: blade cocked up behind the shoulder
      K(.29,'lin',{rU:20,rF:-250,lU:68,lF:80,ty:2,sc:1.06}),                       // over the top, the elbow coming up and in
      K(.36,'in',{rU:64,rF:-350,lU:70,lF:40,lean:4,ty:9,sc:1.12},1),               // the cut, down across the body at the player
      K(.52,'out',{rU:70,rF:-348,lU:74,lF:36,lean:5,ty:11,sc:1.13})]},
    slash:{k:[K(.22,'out',{rU:190,rF:0,lU:50,lF:90,lean:-6,ty:-2,sc:1.02}),      // arm raised straight overhead, the blade cocked back (Jamil 1 Dec: any elbow bend up here pops the elbow out)
      K(.36,'in',{rU:62,rF:12,lean:8,ty:8,sc:1.1},1),K(.50,'out',{rU:70,rF:16,lean:9,ty:9,sc:1.1})]},   // brought over and down across the body at the board, the whole arm (Jamil 1 Dec: the smear crosses the body)
    thrust:{k:[K(.22,'out',{rU:-30,rF:-190,lU:40,lF:60,lean:-5,ty:-4,sc:.98}),    // drawn up and back by the shoulder
      K(.32,'in',{rU:5,rF:-345,lU:30,lF:50,lean:8,ty:12,sc:1.2},1),K(.46,'out',{rU:6,rF:-344,lU:30,lF:50,lean:8,ty:12,sc:1.2})]},
    backstab:{k:[K(.24,'out',{rU:4,rF:166,lU:0,lF:0,lean:-6,ty:-3}),               // Aisling: the knife out from behind her, raised with the
      K(.62,'lin',{rU:3,rF:164,lU:0,lF:0,lean:-7,ty:-4,sc:1.01}),                      // elbow tucked under her sleeve, held a beat; the free arm still
      K(.72,'in',{rU:5,rF:15,lU:0,lF:0,lean:8,ty:12,sc:1.2},1),K(.86,'out',{rU:6,rF:16,lU:0,lF:0,lean:8,ty:12,sc:1.2})]},
    weary:{k:[K(.36,'io',{rU:15,rF:185,lU:10,lF:20,lean:-2,ty:1}),                // Morwen: lifted slowly up across her body
      K(.50,'in',{rU:30,rF:40,lean:5,ty:8,sc:1.08},1),K(.76,'out',{rU:34,rF:46,lean:6,ty:12,sc:1.08})]},   // a low tired cut, then she sags
    drop:{k:[K(.40,'io',{rU:10,rF:178,lU:8,lF:16,lean:-1,ty:-1}),                  // Morwen: raised point-down and let fall
      K(.52,'in',{rU:20,rF:10,lean:5,ty:10,sc:1.1},1),K(.74,'out',{rU:22,rF:16,lean:6,ty:13,sc:1.1})]},
    jab:{k:[K(.10,'out',{rU:20,rF:150,ty:2,lean:-2}),                               // Poor Jack: fist drawn up to the chest
      K(.17,'in',{rU:10,rF:4,lU:24,lF:40,lean:6,ty:7,sc:1.12},1),K(.27,'out',{rU:12,rF:6,lU:24,lF:40,lean:6,ty:7,sc:1.12})]},
    hook:{k:[K(.18,'out',{rU:-45,rF:-170,lU:40,lF:60,lean:-8,ty:-2}),               // haymaker: cocked high by the ear
      K(.28,'in',{rU:40,rF:-300,lean:9,ty:6,sc:1.12},1),K(.44,'out',{rU:50,rF:-305,lU:18,lF:36,lean:10,ty:7,sc:1.12})]},   // thrown flat across
    flail:{k:[K(.26,'out',{rU:-50,rF:-170,lU:60,lF:90,lean:-9,ty:-5}),              // Varro: too big a wind-up
      K(.36,'in',{rU:60,rF:-330,lean:10,ty:10,sc:1.12},1),K(.58,'out',{rU:75,rF:-335,lU:26,lF:36,lean:12,ty:14,sc:1.12})]},   // and he stumbles after it
    flick:{k:[K(.16,'out',{rU:-50,rF:150,lU:10,lF:20,lean:-2,ty:-2}),                 // August: lazy, the fist drawn back across the ribs, elbow out
      K(.24,'in',{rU:15,rF:20,lU:12,lF:24,lean:5,ty:7,sc:1.07},1),K(.36,'out',{rU:20,rF:24,lU:12,lF:24,lean:5,ty:7,sc:1.07})]},   // flicked down and out at the board (Jamil 1 Dec: blows aim at the board's centre, may leave the stage)
    hack:{k:[K(.12,'out',{rU:-20,rF:175,lean:-2,ty:-2}),                                // Oren, Lorcan, the grey men: fist up by the shoulder
      K(.20,'in',{rU:25,rF:10,lU:20,lF:34,lean:6,ty:8,sc:1.1},1),K(.30,'out',{rU:30,rF:12,lU:20,lF:34,lean:6,ty:8,sc:1.1})]},   // shoulder and elbow drive it down at the board together (the old elbow-only cut 'sawed')
    lunge:{k:[K(.16,'out',{rU:-30,rF:-190,lU:30,lF:50,lean:-3,ty:-1,sc:.99}),       // Isolde, Dask: fast and far
      K(.26,'in',{rU:5,rF:-345,lU:30,lF:50,lean:9,ty:13,sc:1.22},1),K(.40,'out',{rU:6,rF:-344,lU:30,lF:50,lean:9,ty:13,sc:1.22})]},
    salute:{k:[K(.30,'io',{rU:-20,rF:-185,lU:10,lF:20,lean:-2,ty:-4}),              // Dask: the blade raised upright, a beat
      K(.42,'in',{rU:15,rF:8,lean:7,ty:10,sc:1.12},1),K(.56,'out',{rU:20,rF:10,lean:7,ty:10,sc:1.12})]},   // then dropped straight down at the board, arm and shoulder together
    arc:{k:[K(.32,'io',{rU:-40,rF:-200,lU:30,lF:50,lean:-4,ty:-1}),                  // a slow graceful arc
      K(.46,'in',{rU:50,rF:-320,lean:5,ty:6,sc:1.08},1),K(.66,'out',{rU:60,rF:-315,lean:4,ty:5,sc:1.08})]},
    stab:{k:[K(.10,'out',{rU:-8,rF:-196,lean:-2,ty:-3}),                              // Aisling: fist up, point down, then short frantic stabs
      K(.17,'in',{rU:20,rF:-285,lean:5,ty:7,sc:1.1},1),K(.26,'out',{rU:-6,rF:-196,lean:1,ty:0,sc:1.04}),   // driven down in front of her chest
      K(.33,'in',{rU:22,rF:-290,lean:6,ty:8,sc:1.12}),K(.42,'out',{rU:-6,rF:-196,lean:1,ty:0,sc:1.04}),
      K(.49,'in',{rU:24,rF:-295,lean:7,ty:9,sc:1.14}),K(.62,'out',{rU:22,rF:-290,lean:6,ty:8,sc:1.12})]},
    rend:{k:[K(.30,'out',{rU:190,rF:0,lU:60,lF:90,lean:-6,ty:-6,sc:1.03}),       // Zabulon (Jamil 1 Dec): the arm raised straight up, sickle high
      K(.40,'in',{rU:120,rF:20,lU:60,lF:80,lean:3,ty:3,sc:1.07},1),                // hacked in, halfway down: the first hit
      K(.95,'in',{rU:62,rF:12,lU:60,lF:60,lean:10,ty:12,sc:1.16},1),              // held a beat, hooked in... then ripped down the rest: the second hit, a tear trail
      K(1.12,'out',{rU:70,rF:16,lU:60,lF:60,lean:11,ty:13,sc:1.16})]},
    // pose frames (Jamil 2 Dec): painted key frames swapped whole, no rotation. p.f = frame (0 rest, 1 guard, 2 pulled back, 3 stab)
    pstab:{k:[K(.24,'out',{lean:-3,ty:-1,sc:.99,f:2}),K(.34,'in',{lean:7,ty:4,sc:1.1,f:3},1),K(.56,'out',{lean:7,ty:4,sc:1.1,f:3})]},
    // the double stab (Jamil 2 Dec: a second strike): a quick first thrust, snapped back to the coil, then the real one; two hits
    pfeint:{k:[K(.20,'out',{lean:-3,ty:-1,sc:.99,f:2}),K(.28,'in',{lean:4,ty:2,sc:1.05,f:3},1),K(.42,'out',{lean:-4,ty:-1,sc:.99,f:2}),
      K(.52,'in',{lean:8,ty:4,sc:1.11,f:3},1),K(.74,'out',{lean:8,ty:4,sc:1.11,f:3})]},
    // second sheet (frames 4-7): the cross cut out to the side and the backhand return to the far shoulder (two hits);
    // the rising thrust from a low coil at the hip
    pcross:{k:[K(.22,'out',{lean:-4,ty:-1,sc:.99,f:4}),K(.32,'in',{lean:6,ty:2,sc:1.06,f:5},1),K(.46,'out',{lean:6,ty:2,sc:1.06,f:5}),
      K(.54,'in',{lean:-3,ty:1,sc:1.05,f:4},1),K(.72,'out',{lean:-3,ty:1,sc:1.05,f:4})]},
    prise:{k:[K(.24,'out',{lean:-2,ty:1,sc:.99,f:6}),K(.36,'in',{lean:8,ty:2,sc:1.1,f:7},1),K(.58,'out',{lean:8,ty:2,sc:1.1,f:7})]},
    // still bust (Jamil 2 Dec: "show portraits idling, speaking and attacking" without moving arms): the painted figure stays whole,
    // the blow is staged: she rises and trembles (knife glint) = the tell, then snaps down at the board in whole pixels, red ghosts behind
    blunge:{k:[K(.06,'out',{lean:-1,ty:-3,sc:.99,f:0,tg:1}),K(.42,'in',{lean:3,ty:9,sc:1.08,f:0},1),K(.66,'out',{lean:3,ty:9,sc:1.08,f:0})]},
    bdouble:{k:[K(.06,'out',{lean:-1,ty:-3,sc:.99,f:0,tg:1}),K(.34,'in',{lean:-3,ty:6,sc:1.05,f:0},1),K(.46,'out',{lean:0,ty:-2,sc:.99,f:0}),
      K(.54,'in',{lean:4,ty:10,sc:1.09,f:0},1),K(.78,'out',{lean:4,ty:10,sc:1.09,f:0})]},
    // whole painted frames (Jamil 3 Dec): f 0 idle, 1 wind-up, 2 strike, 3 hurt; the whole figure swaps, nothing rotates
    wcut:{k:[K(.06,'out',{lean:-1,ty:-1,sc:1,f:1}),K(.40,'in',{lean:2,ty:2,sc:1.03,f:2},1),K(.72,'out',{lean:2,ty:2,sc:1.03,f:2})]},
    wthrust:{k:[K(.06,'out',{lean:-1,ty:-1,sc:1,f:1}),K(.40,'in',{lean:1,ty:3,sc:1.05,f:5},1),K(.72,'out',{lean:1,ty:3,sc:1.05,f:5})]},  // stab at the viewer (frame 5; whole sheets from import_whole.py)
    wdouble:{k:[K(.06,'out',{lean:-1,ty:-1,sc:1,f:1}),K(.32,'in',{lean:2,ty:2,sc:1.02,f:2},1),K(.46,'out',{lean:-1,ty:-1,sc:1,f:1}),
      K(.56,'in',{lean:3,ty:3,sc:1.04,f:2},1),K(.84,'out',{lean:3,ty:3,sc:1.04,f:2})]},
    reap:{k:[K(.24,'out',{rU:-30,rF:-205,lU:60,lF:90,lean:-6,ty:-6,sc:1.03}),     // Zabulon: wound up high behind the shoulder
      K(.36,'lin',{rU:30,rF:-270,lU:60,lF:80,ty:2,sc:1.06}),                         // brought over in a wide furious arc
      K(.44,'in',{rU:70,rF:-352,lU:60,lF:60,lean:8,ty:12,sc:1.16},1),K(.60,'out',{rU:76,rF:-352,lU:60,lF:60,lean:9,ty:13,sc:1.16})]}};
  // Rest stances (Jamil): elbow by the body, never swung out ("a handbag"); fighters hold the forearm at 12 o'clock,
  // the unskilled (Morwen, Poor Jack's act) let it hang at about 7 o'clock.
  // Each fighter's own resting stance, idle motion (hz; sway sizes in deg/px; jit = a fast tremble) and strike set.
  // slash for everyone but Aisling (Jamil 1 Dec, after the rebuilt overhead slash)
  // rest (Jamil 2 Dec): the weapon arm lowered across the chest, not held upright by the shoulder; long blades low (fist at the lower chest) so they point to the far shoulder, clear of the face
  const PERSONA={
    Jack:{rest:{rU:4,rF:22,ty:3,lean:1},idle:{hz:.8,ty:.8,rF:3},styles:['jab','slash']},
    Harrow:{rest:{rU:18,rF:108,lean:-2},idle:{hz:.9,ty:1.2,rU:2,lean:1},styles:['hook','chop','slash']},
    Kell:{rest:{rU:18,rF:108,lean:-2},idle:{hz:.8,ty:1,rU:2,lean:1},styles:['chop','chop','hook']},  // a clerk with a club: clumsy overhead chops
    Varro:{rest:{rU:5,rF:80},idle:{hz:1.6,ty:1,rF:5,lean:.6},styles:['flail','slash']},
    August:{rest:{rU:5,rF:80,lean:2},idle:{hz:.5,ty:1,rF:4,lean:1},styles:['flick','slash']},
    August2:{rest:{rU:5,rF:80,lU:4,lF:176},idle:{hz:.5,ty:1,rF:3,lean:1},styles:['flick','slash','thrust']},
    August3:{rest:{rU:5,rF:80,lean:1},idle:{hz:.9,ty:1,rF:4,lean:.6},styles:['slash','chop','flick']},
    Morwen:{rest:{rU:2,rF:18,ty:4,lean:2},idle:{hz:.35,ty:2.5,rF:3,lean:1},styles:['weary','drop','slash']},
    Oren:{rest:{rU:5,rF:80},idle:{hz:.45,ty:1.4,rF:3,lean:.6},styles:['hack','slash']},
    Dask:{/* arms folded over his mail cape (Jamil 2 Dec: low, they poked out from under his cloak) */rest:{rU:20,rF:95,wr:15,lU:-10,lF:-100,lean:-1},idle:{hz:.28,ty:2.2,lean:1.4},styles:['salute','lunge','slash']},
    Lorcan:{rest:{rU:5,rF:80},idle:{hz:.6,ty:1.3,rF:4,lean:.8},styles:['chop','thrust','hack','slash']},
    Isolde:{rest:{rU:5,rF:80,lean:2},idle:{hz:.5,ty:1.4,rF:3,lean:.6},styles:['lunge','slash']},
    Aisling:{rest:{rU:-4,rF:-186,wr:0},threat:{lU:0,lF:0,wr:0},offStill:1,idle:{hz:.4,ty:1,lean:1},styles:['stab']},   // no trained fighter: repeated short stabs, knife point down (Jamil); free arm still
    Gang:{rest:{rU:5,rF:80,ty:3,lean:2},idle:{hz:1,ty:1.5,rF:4},styles:['hook','hack','slash']},
    Miguel:{rest:{rU:5,rF:80,lean:3},idle:{hz:1.1,ty:1,rF:5,lean:.8},styles:['hook','flail','thrust','slash']},
    Zabulon:{rest:{rU:5,rF:80},idle:{hz:.7,ty:1,rF:2,jit:1.2},styles:['reap','chop','rend']}};  // Zabulon: a sickle only hooks and chops down (Jamil 1 Dec: no slash)
  let PER={};
  const NOBARE2=true;  // Isolde's second sheet has no pauldrons-broken row from GPT yet (row 1 = the armoured arms): its strikes wait for it
  let FRM=false;  // the foe is drawn from painted pose frames (Comp.frames): its strikes are pstab / pfeint
  const BUSTK={},BUSTOFF=/[?&]bust=0/.test(location.search);let BUST=false,fkey='';  // still-bust foes (&bust=0: the painted pose frames)
  function useFrames(v,n){FRM=!!v;BUST=FRM&&!BUSTOFF&&!!BUSTK[fkey];if(FRM)PER={...PER,styles:BUST?['blunge','bdouble']:n>=8?['pstab','pfeint','pcross','prise']:['pstab','pfeint']}}  // 8 frames: the second sheet's cross cut and rising thrust
  let WH=false,DOWN=false;function setDown(v){DOWN=!!v}function useWhole(){FRM=true;WH=true;PER={...PER,styles:['wcut','wdouble','wthrust']}}
  function frame(){if(WH&&DOWN&&Comp.whole&&Comp.whole[4])return 4;if(WH)return strike&&snapI>=0?STRIKE[snapI].p.f||0:0;if(BUST)return 0;if(strike){const k=snapI>=0?STRIKE[snapI]:STRIKE[0];return k.p.f==null?2:k.p.f}return on?1:0}
  function setFoe(key){FRM=false;BUST=false;WH=false;DOWN=false;fkey=key;PER=PERSONA[key]||{};if(PER.rest){REST={...REST,...PER.rest};cur={...REST};settled=false;if(el.rU)apply()}}
  // the off hand moves far less than the sword arm (Jamil: the waving distracted from the strike): its swing is scaled down
  for(const[nm,st]of Object.entries(STRIKES)){const h=st.k.findIndex(k=>k.hit);st.k.forEach((k,j)=>{k.p.wr=nm==='stab'||nm==='backstab'?0:j<h?W_UP:j===h?W_DOWN:W_DOWN*.5})}  // wrist per key: cocked, snapped down on the blow, easing back
  const OFF=.2;for(const st of Object.values(STRIKES))for(const k of st.k){k.p.lU*=OFF;k.p.lF*=OFF}THREAT.lU*=OFF;THREAT.lF*=OFF;
  let STRIKE=STRIKES.chop.k,style='chop';
  const FORCE=(location.search.match(/[?&]style=(\w+)/)||[])[1];  // ?style=sweep forces one strike style (render checks)
  function pickStyle(){if(FORCE&&STRIKES[FORCE]){style=FORCE;STRIKE=STRIKES[FORCE].k;return}if(typeof foe!=='undefined'&&foe&&foe.behindBack){style='backstab';STRIKE=STRIKES.backstab.k;return}const all=(PER.styles||['chop','slash','thrust']).filter(k=>!(NOBARE2&&(k==='pcross'||k==='prise')&&typeof armDur!=='undefined'&&armDur[0]<=0)),ks=all.length>1?all.filter(k=>k!==style):all;style=ks[Math.floor(Math.random()*ks.length)];STRIKE=STRIKES[style].k}

  const RECOVER=.45;
  const keys=['rU','rF','lU','lF','lean','ty','sc','wr'];
  function startStrike(cb){pickStyle();strike={t:0,from:{...cur},cb,fired:false}}
  function doStrike(cb){if(strike)queue.push(cb);else startStrike(cb)}
  function base(threat){return threat?(PER.threat?{...THREAT,...PER.threat}:THREAT):REST}  // a fighter may keep their own guard
  // Living portraits (Jamil, 1 Dec 2026; every foe, ?tween = the old swing): no in-between swing. A strike is held key poses that snap:
  // wind-up (held), the blow (snaps in exactly on the hit), follow-through, then straight back to rest. The motion is sold
  // by the snap, the hit-stop, shake and slash effects, the way match-3 RPGs do it, instead of a tweened arm.
  const SNAP=!/[?&]tween/.test(location.search),HOLD_END=.3;let smear=null,snapI=-1;  // snapped poses for every foe (Jamil 1 Dec; ?tween = the old swing)
  function snapTick(dt,threat){const s=strike;s.t+=dt;const T=s.t,K=STRIKE;let i=-1;
    for(let j=0;j<K.length;j++)if(T>=(j===0?.06:K[j].t))i=j;
    if(i!==snapI){if(i>0&&K[i].hit){const a=offs(K[i-1].p),b=offs(K[i].p);smear={fU:K[i-1].p.rU,fF:K[i-1].p.rF,tU:K[i].p.rU,tF:K[i].p.rF,gf:K[i-1].p.f,gx:a[0]-b[0],gy:a[1]-b[1],t0:performance.now()}};snapI=i}  // the blow snaps in: the arm leaves a red smear along its path (Comp.draw)
    {const H=K.filter(k=>k.hit);s.hn=s.hn||0;while(s.hn<H.length&&T>=H[s.hn].t){const j=s.hn++;s.fired=true;try{s.cb&&s.cb(H.length>1?1/H.length:1,s.hn===H.length,j)}catch(e){}}}  // a strike may land more than once (Zabulon's rend): the callback gets its share of the blow, whether it is the last hit, and which hit
    if(T>=K[K.length-1].t+HOLD_END){strike=null;snapI=-1;cur={...live(threat)};if(queue.length)startStrike(queue.shift())}
    else if(i>=0)for(const q of keys)cur[q]=K[i].p[q];
    settled=false;apply()}
  function tick(dt,threat){
    t+=dt;on=threat;
    if(!el.rU)return;
    if(strike&&SNAP){snapTick(dt,threat);return}
    if(strike){strike.t+=dt;const s=strike,T=s.t;let prevT=0,prev=s.from,done=true;
      for(const k of STRIKE){if(T<k.t){const kk=ease[k.e]((T-prevT)/(k.t-prevT));for(const q of keys)cur[q]=prev[q]+(k.p[q]-prev[q])*kk;done=false;break}
        if(k.hit&&!s.fired){s.fired=true;try{s.cb&&s.cb()}catch(e){}}prevT=k.t;prev=k.p}
      if(done){const last=STRIKE[STRIKE.length-1],k=Math.min(1,(T-last.t)/RECOVER),kk=ease.io(k),b=live(threat);
        for(const q of ['rU','lU'])b[q]+=360*Math.round((last.p[q]-b[q])/360);  // recover the short way round
        for(const[U,F,out]of[['rU','rF',-90],['lU','lF',90]]){  // and bring the forearm back up the inside, never sweeping out past the stage edge
          const a0=last.p[U]+last.p[F],c=[-1,0,1].map(n=>b[F]+360*(Math.round((last.p[F]-b[F])/360)+n)),
            crosses=f=>{const a1=b[U]+f,lo=Math.min(a0,a1),hi=Math.max(a0,a1);return Math.ceil((lo-out)/360)<=Math.floor((hi-out)/360)};
          c.sort((x,y)=>(crosses(x)-crosses(y))||Math.abs(x-last.p[F])-Math.abs(y-last.p[F]));b[F]=c[0]}
        for(const q of keys)cur[q]=last.p[q]+(b[q]-last.p[q])*kk;
        if(k>=1){const b2=live(threat);for(const q of ['rU','rF','lU','lF'])cur[q]-=360*Math.round((cur[q]-b2[q])/360);strike=null;if(queue.length)startStrike(queue.shift())}}
      if(PER.offStill){cur.lU=REST.lU;cur.lF=REST.lF}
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
      b.ty+=k*(TIRED.ty+br*2.4);b.lean+=k*TIRED.lean;b.lU+=k*(TIRED.lU-b.lU);b.lF+=k*(TIRED.lF-b.lF);const tF=b.rF<-90?-345:15;b.rU+=k*(6-b.rU)*.6;b.rF+=k*(tF-b.rF)*.7}  // the weapon arm sags down the inside (scaling it swung the fist out past the stage edge)
    return b}
  function offs(p){return[Math.round(p.lean*1.5),Math.round((p.ty+(p.sc-1)*40)/1.6)]}  // the figure's offset in whole art pixels
  function tele(){return !!(strike&&snapI>=0&&STRIKE[snapI].p.tg)}  // a still bust's tell: rising, trembling
  function apply(){
    if(typeof ART2!=='undefined'&&ART2){  // V2 art: the compositor draws the arms; the figure only moves in whole art pixels
      const ap=1.6,o=offs(cur),dx=(o[0]+(tele()?(Math.floor(t*26)&1?1:-1):0))*ap,dy=o[1]*ap;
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
  return{build,setFace,setFoe,tick,strike:doStrike,reset,setRest,setTired,setLimp,breath,get tired(){return tk},useFrames,useWhole,setDown,get frame(){return frame()},get frames(){return FRM},get whole(){return WH},get bust(){return BUST},get tele(){return tele()},get busy(){return !!strike||queue.length>0},get style(){return style},get cur(){return cur},get smear(){return smear}};
})();
