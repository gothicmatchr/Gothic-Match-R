// Battle rules, board, effects, input and UI.
// {hour} and {mins}: the phone's local hour in words and minutes played this session (only ever shown, never sent)
const T0=performance.now(),HOURS=['midnight','one','two','three','four','five','six','seven','eight','nine','ten','eleven','noon'];
function fourthText(t){if(!/\{(hour|mins)\}/.test(t))return t;const d=new Date(),h=d.getHours(),w=h===0?'Past midnight':h===12?'Past noon':'Past '+HOURS[h%12]+(h<5?' in the morning':h<12?' in the morning':h<18?' in the afternoon':' at night'),m=Math.max(1,Math.round((performance.now()-T0)/60000));
  return t.replace('{hour}',w).replace('{mins} minutes',m===1?'A minute':m+' minutes').replace('{mins}',String(m))}
let sayT=0,sayHide,lowSaid=false,dreadN=0,finaleHit=false,finaleShown=false,zabSaved=false,augLit=false;  // Zabulon: August's light shown, August's smite done (augreturn.js)
function say(kind,force){const L=foe.lines;if(!L||!L[kind])return;const now=performance.now();
  if(!force&&now-sayT<2600)return;sayT=now;const b=$('speech');b.firstChild.textContent=fourthText(L[kind][Math.floor(Math.random()*L[kind].length)]);placeSpeech(b);
  b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(sayHide);sayHide=setTimeout(()=>b.classList.remove('on'),3400)}
const cv=document.getElementById('c'),ctx=cv.getContext('2d',{willReadFrequently:false}),$=id=>document.getElementById(id);
let size=300,cell=size/N,dpr=1,sprites=[],icons=[];
let grid,score=0,best=0,battleScore=0,state='idle',combo=0,popT=0,drag=null,floats=[],lastMoved=null;
let summoned=false,summonN=0,twinNow=false,ward=0,lackeyQ=false,roundMax=MAXHP,money=0,replay=null,firstStep=false,chainN=0,chainBase=0,locked=false,preview=null,charge=null,fz=0,parts=[],flT,em=null,noGauge=false,fi=0,foe,foeHp,hp,turns,cursed,curseNow,gauge,power,pendingTurn,phase,rage,rageQueued,armDur,toastT,hl=null,rq=null;
try{best=+localStorage.getItem('gothicmatchr-best')||0}catch(e){}
try{money=+localStorage.getItem('gothicmatchr-gold')||0}catch(e){}

/* ---------- performance ----------
   Board canvas DPR is capped (pixel art needs no more), the fx overlay runs at a lower DPR, glows are
   pre-rendered sprites instead of live shadowBlur, the board is only redrawn while something moves, and
   lowFx switches on by itself when frames run slow (fewer particles, no glow rims, slower torch). */
let lowFx=false,boardDirty=true,lastFull=0,slowT=0,slowN=0,darkSprites=[],glowSprites={},halos={};
const BOARD_DPR=()=>lowFx?1.5:2,FX_DPR=()=>lowFx?1:1.5,PCAP=()=>lowFx?160:420;
function resize(){
  const r=cv.getBoundingClientRect();if(r.width<2)return;  // the board is hidden (story scene): keep the old size until it returns
  size=r.width;dpr=Math.min(window.devicePixelRatio||1,BOARD_DPR());
  cv.width=Math.round(size*dpr);cv.height=Math.round(size*dpr);cell=size/N;
  sprites=[0,1,2,3,4,5,6,7,8].map(t=>gemCanvas(t,Math.round(cell*dpr)));sprites[9]=window.CLEAVE_P?gemCanvas(9,Math.round(cell*dpr)):sprites[SP];
  darkSprites=sprites.map(im=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.filter='brightness(.3) grayscale(.7)';x.drawImage(im,0,0);return c});
  glowSprites={};halos={};boardDirty=true;
}
// soft glow behind a sprite, rendered once (replaces per-frame shadowBlur)
function glowSprite(t,col,blur){const k=t+col+blur;let c=glowSprites[k];if(c)return c;const im=sprites[t],pad=Math.ceil(blur*2*dpr);
  c=glowSprites[k]=document.createElement('canvas');c.width=c.height=im.width+pad*2;const x=c.getContext('2d');
  x.shadowColor=col;x.shadowBlur=blur*dpr;x.drawImage(im,pad,pad);x.drawImage(im,pad,pad);c.pad=pad/dpr;return c}
// round radial halo in a colour, rendered once per colour/size
function halo(col){let c=halos[col];if(c)return c;const z=Math.max(8,Math.round(cell*1.2*dpr)),h=z/2;c=halos[col]=document.createElement('canvas');c.width=c.height=z;
  const x=c.getContext('2d'),rg=x.createRadialGradient(h,h,h*.13,h,h,h);rg.addColorStop(0,glowA(col,1));rg.addColorStop(.5,glowA(col,.5));rg.addColorStop(1,glowA(col,0));x.fillStyle=rg;x.fillRect(0,0,z,z);return c}
// glowing stroke without shadowBlur: wide faint passes under a sharp one
function glowStroke(c,col,w,path,a){c.strokeStyle=col;const ga=c.globalAlpha;if(!lowFx){c.globalAlpha=ga*(a||.25);c.lineWidth=w*3.2;path();c.stroke();c.globalAlpha=ga*(a||.25)*1.6;c.lineWidth=w*2;path();c.stroke()}c.globalAlpha=ga;c.lineWidth=w;path();c.stroke()}
function setLowFx(){if(lowFx)return;lowFx=true;document.body.classList.add('lowfx');resize();sizeFx();dust.length=Math.min(dust.length,PCAP())}
function perfWatch(dt,busy){if(lowFx||!busy||dt>.2)return;slowT+=dt;slowN++;if(slowN>=30){if(slowT/slowN>.032)setLowFx();slowT=0;slowN=0}}  // 30 busy frames averaging over 32 ms → low effects
function capPush(a,o){if(a.length<PCAP())a.push(o)}

function buildFoe(e){
  const L=layers(e),fig=document.createElement('div');fig.className='fig';fig.setAttribute('role','img');fig.setAttribute('aria-label',e.name);
  const add=(c,cls)=>{if(cls)c.className=cls;fig.appendChild(c)};
  const baseC=raster(L.base,true);add(baseC,'basec');add(raster(L.fn,false),'fn');add(raster(L.ff,false),'ff');add(raster(L.fa,false),'fa');
  const armC=[];for(const i of[2,3,1]){const c=raster(L.arm[i],true);c.dataset.p=i;add(c,'arm');armC[i]=c}
  const rig=Pose.build(fig,L);Pose.setRest(e.rest);Pose.setFoe&&Pose.setFoe(e.key);Pose.setLimp(!!e.limp);fig.appendChild(rig.lU);fig.appendChild(rig.rU);
  {const c=raster(L.arm[0],true);c.dataset.p=0;add(c,'arm');armC[0]=c}
  if(L.back&&L.back[1]){const c=raster(L.back[1],true);c.dataset.p=1;add(c,'armback')}  // V2 Morwen: her cloth collar goes with the helm
  Scars.attach(baseC,armC,rig);
  const f=$('foe');f.innerHTML='';f.classList.remove('stagger');f.appendChild(fig);
  const bg=$('bg');bgStatic=backdrop(e);bg.width=BW;bg.height=BH;drawBackdrop(0);
}
const TH=[.75,.5,.25],PIECES_STD=['Shoulders','Helmet','Lower chest','Upper chest'];
// piece names can differ per enemy (Harrow: his shirt over his leather; August: a gorget)
const PIECES=new Proxy(PIECES_STD,{get:(t,k)=>typeof foe!=='undefined'&&foe&&foe.pieceNames&&foe.pieceNames[k]!==undefined&&/^\d$/.test(k)?foe.pieceNames[k]:t[k]});
const piece=()=>{const i=armDur.findIndex(d=>d>0);return i<0||(foe&&foe.unbreak&&i>=1)?4:i};  // August: only his pauldrons can come off; past them his armour is unyielding
function chips(){const p=piece(),a=foe.arm[p];
  const sg=$('segs');if(sg.children.length!==4||chips.f!==foe){sg.innerHTML='<i><b></b></i>'.repeat(4);chips.f=foe;chips.d=armDur.slice();
    const hid=i=>!!foe.armHide&&!(foe.arm[i]&&foe.arm[i][2]);[...sg.children].forEach((e,i)=>{e.classList.toggle('none',hid(i));const ic=window.armIcon&&foe.armIcons&&foe.armIcons[i];  // board2's armIcon exists only in V2 art
    e.classList.toggle('k',!!ic);if(ic)e.style.setProperty('--ai',armIcon(ic[0],ic[1]))});  // armIcons: each foe's own pieces (Jamil 4 Dec)
    sg.style.setProperty('--sn',[0,1,2,3].filter(i=>!hid(i)).length)}  // armHide: unworn slots leave the armour row (Miguel, Jamil 4 Dec)  // updated in place, so a dropping piece can shake (Jamil 4 Dec)
  armDur.forEach((d,i)=>{const e=sg.children[i];e.classList.toggle('cur',i===p);e.firstChild.style.width=(d/(foe.arm[i][2]||1)*100)+'%';
    if(d<chips.d[i]){e.classList.remove('hit');void e.offsetWidth;e.classList.add('hit')}});chips.d=armDur.slice();
  $('chips').innerHTML=foe.unbreak&&p>=4&&armDur.some(d=>d>0)?'Unyielding armour':a?PIECES[p]+' · weak <img src="'+icons[a[0]]+'" alt="'+GEMS[a[0]].n+'"> resists <img src="'+icons[a[1]]+'" alt="'+GEMS[a[1]].n+'">':'No armour'}
let pierce=false,boardSettled=true,qDmg=0,dmgNums=[],lastDur=[],strikeQ=[],holdT=0,quietT=0,smashT=-1,strikeFrom=null,killPending=false,killAt=0,heldQ=[],foeDue=false;const pendingSmash=new Set();
/* An armour piece that breaks is smashed off: it bursts into chunks of its own pixels that tumble away (debris), with a
   crash, a flash of steel sparks and a shake. Hooked in renderFoe, so every way of breaking armour gets it. */
let debris=[],blades=[],holy=[];const HOLY_T=.6;
// holy light (Jamil 4 Dec): Raphon's one visible holiness is the cleave: a pale gold shaft down the cleaved column (and its row
// for a Cross cleave), stepped bands, one fade in and out, under the spectral blade; a perfect cleave burns a little brighter
function drawHoly(){for(const h of holy){const a=Math.sin(Math.min(1,h.t/HOLY_T)*Math.PI)*(h.gold?.55:.45);if(a<=0)continue;fctx.save();
  for(const [fr,f,c] of [[1,.22,'#c9a24a'],[.62,.45,'#ffd166'],[.26,.85,'#fff2c4']]){fctx.globalAlpha=a*f;fctx.fillStyle=c;const w=Math.round(h.w*fr);
    fctx.fillRect(Math.round(h.x-w/2),Math.round(h.top),w,Math.round(h.bot-h.top));if(h.ry!==undefined)fctx.fillRect(Math.round(h.l),Math.round(h.ry-w/2),Math.round(h.r-h.l),w)}
  fctx.restore()}}
function drawBlades(){for(const b of blades){const k=Math.min(1,b.t/.24),y=b.top+(b.bot-b.top)*k*k;fctx.save();fctx.globalAlpha=b.t>.3?Math.max(0,1-(b.t-.3)/.15):1;
  stk(fctx,b.gold?3:2,Math.floor(b.t*16)%4,b.x,y,24,46);fctx.restore()}}
function smash(el,p,also){if(p===1&&!also){const bk=$('foe').querySelector('canvas.armback');if(bk)smash(bk,1,true)}const r=el.getBoundingClientRect(),W=el.width,H=el.height,sx=r.width/W,sy=r.height/H,d=el.getContext('2d').getImageData(0,0,W,H).data;
  let x0=W,y0=H,x1=0,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<x0)return;const cx=r.left+(x0+x1)/2*sx,cy=r.top+(y0+y1)/2*sy,cols=p===0?6:4,rows=p===0?2:3,cw=(x1-x0+1)/cols,ch=(y1-y0+1)/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const ax=Math.floor(x0+i*cw),ay=Math.floor(y0+j*ch),aw=Math.ceil(cw),ah=Math.ceil(ch);
    let any=false;for(let y=ay;y<ay+ah&&!any;y+=2)for(let x=ax;x<ax+aw;x+=2)if(d[(y*W+x)*4+3]){any=true;break}if(!any)continue;
    const c=document.createElement('canvas');c.width=aw;c.height=ah;c.getContext('2d').drawImage(el,ax,ay,aw,ah,0,0,aw,ah);
    const px=r.left+(ax+aw/2)*sx,py=r.top+(ay+ah/2)*sy,dx=px-cx,dy=py-cy,L=Math.hypot(dx,dy)||1,v=cell*(3+Math.random()*3);
    if(debris.length<60)debris.push({c,x:px,y:py,w:aw*sx,h:ah*sy,vx:dx/L*v*.8+(Math.random()-.5)*cell*2,vy:dy/L*v*.5-cell*(4+Math.random()*3),r:0,vr:(Math.random()-.5)*10,t:0})}
  burstFx(cx,cy,['#eceef2','#c4cad2','#9aa2ae','#e8d08a','#ffffff'],22,cell*5);rings.push({x:cx,y:cy,t:0});
  Sfx.crush(true);shake();buzz([60,30,140]);hitStop=Math.max(hitStop,.06)}
function debrisTick(dt){for(const b of debris){b.t+=dt;b.vy+=cell*22*(b.g||1)*dt;if(b.drag)b.vx*=Math.max(0,1-b.drag*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.vr*dt}debris=debris.filter(b=>b.t<1.1&&b.y<innerHeight+80)}
function drawDebris(){const px=typeof ART2!=='undefined'&&ART2;fctx.imageSmoothingEnabled=false;
  for(const b of debris){fctx.save();fctx.globalAlpha=Math.min(1,(1.1-b.t)*3);
    if(px){fctx.drawImage(b.c,Math.round(b.x-b.w/2),Math.round(b.y-b.h/2),b.w,b.h)}  // pixel art never rotates: chunks tumble without spinning
    else{fctx.translate(b.x,b.y);fctx.rotate(b.r);fctx.drawImage(b.c,-b.w/2,-b.h/2,b.w,b.h)}
    fctx.restore()}}
function renderFoe(){if(foe&&!rage&&state!=='over'&&rageDue())rageQueued=true;
  $('foeName').textContent=foe.name+(rage?' · Rage':'');$('pwLabel').textContent=foe.noSummon?'???':foe.lackey||foe.familiar||foe.mutt||foe.jackSummon||foe.volley||foe.portal||foe.diaFly?'Summon':'Power';
  const held=strikeQ.length>0;  // the bars wait for the held blows: they drop when the cuts land (erupt calls renderFoe)
  if(!held){const v=Math.max(0,foeHp-pendHeal.foe),pct=v/foe.hp*100;$('foeBar').style.height=pct+'%';ghostLater('foeGhost',pct);barPulse('vbFoe',Math.round(v),'lf');
  $('foeHp').textContent=Math.max(0,Math.ceil(foeHp))+' / '+foe.hp}
  power=Math.min(power,capOf()*(foe.noSummon?.96:1));  // August's '???' bar never quite fills
  if(!held)$('pwBar').style.width=Math.min(100,power/capOf()*100)+'%';$('pwBar').parentNode.classList.toggle('full',power>=capOf());$('pwBar').parentNode.classList.toggle('warn',power>=foe.cap*SUMMON_WARN&&power<foe.cap);
  {const w=!foe.noSummon&&power>=capOf()*SUMMON_WARN;if(w&&!renderFoe.w)Sfx.fx('power_full');renderFoe.w=w}  // warning shimmer as the Summon bar nears full
  const tb=$('turns');tb.innerHTML=foeDue?'Moves <b>now</b>':'Moves in <b>'+turns+'</b>';tb.classList.toggle('frozen',!foeDue&&turns>(foeEvery()));tb.classList.toggle('now',foeDue);
  $('foe').querySelectorAll('.arm').forEach(g=>{const p=+g.dataset.p,off=armDur[p]<=0;
    if(off&&!g.classList.contains('off')&&lastDur[p]>0&&Prog.on('glove')){addMoney(12);floats.push({s:'+12 gold',x:N/2,y:1,life:1.5,col:'#e8d08a'})}  // Cutpurse Glove
    if(off&&!g.classList.contains('off')&&lastDur[p]>0&&!pendingSmash.has(p)){if(strikeQ.length)pendingSmash.add(p);else smash(g,p)}  // held blows: it breaks after the last one
    g.classList.toggle('off',off&&!pendingSmash.has(p))});
  {const cp=state==='over'?4:piece();$('foe').querySelectorAll('.arm').forEach(a=>a.classList.toggle('cur',+a.dataset.p===cp&&armDur[cp]>0))}  // Comp rims the current piece in gold
  lastDur=armDur.slice();if(!held)chips();
}
// the pale ghost behind a bar holds while blows keep coming, so a whole chain reads as one block of loss, then drains
let ghostT={};function ghostLater(id,pct){const g=$(id),cur=parseFloat(g.style.height);clearTimeout(ghostT[id]);
  if(!(cur>pct)){g.style.height=pct+'%';return}ghostT[id]=setTimeout(()=>{g.style.height=pct+'%'},GHOST_HOLD*1000)}
const lastV={};
function barPulse(id,v,key){if(lastV[key]===undefined||lastV[key]===v){lastV[key]=v;return}const el=$(id),cls=v<lastV[key]?'dmg':'heal';lastV[key]=v;
  if(cls==='heal'){const r=el.getBoundingClientRect();fxAnim('heal',r.left+r.width/2,r.top+r.height/2)}
  el.classList.remove('dmg','heal');void el.offsetWidth;el.classList.add(cls)}
// Heals from green matches fill the HP bar only as their green dust lands in it (pendHeal: amount still on the way)
const pendHeal={me:0,foe:0};let healWait={me:0,foe:0};
function renderMe(){$('vbMe').classList.toggle('warded',!!ward);$('wardTag').hidden=!ward;{const pt=$('poisonTag');pt.hidden=!poison;pt.dataset.n=poison}$('vbMe').classList.toggle('poisoned',poison>0);
  const hs=Math.min(MAXHP,hp+heldQ.reduce((a,h)=>a+h.d,0));  // a foe's blow shows on my bar when it lands (slashLand), not when the match is found
  {const v=Math.max(0,hs-pendHeal.me),pct=v/MAXHP*100;$('meBar').style.height=pct+'%';ghostLater('meGhost',pct);barPulse('vbMe',Math.round(v),'lm')}$('meHp').textContent=hs+' / '+MAXHP;
  const f=hs/MAXHP;[...$('pips').children].forEach((p,i)=>p.classList.toggle('off',f<=TH[i]));
}
// gauge[] is the bucket's true total (set when a match scores); shown[] is what the bar shows and fills only
// as gem dust lands in the bucket. A bucket can be fired once its bar is visibly full.
let shown=Array(TYPES).fill(0),gaugeWait=Array(TYPES).fill(0),gq=[[],[],[],[],[],[]];// gq: value of each scored gem still to burst, per type
const ready=t=>shown[t]>=GEMS[t].cap;
// a full chalice left untapped for 2 of your turns bounces harder (Jamil, after the sim: a player who never taps them dies fast)
let myTurnN=0,fullAt={};
function renderGauges(){for(const t of ATK){if(shown[t]>gauge[t])shown[t]=gauge[t];if(!ready(t))delete fullAt[t];else if(fullAt[t]===undefined)fullAt[t]=myTurnN}
  $('gauges').querySelectorAll('.g').forEach((b,j)=>{const t=ATK[j];b.querySelector('i').style.width=(shown[t]/GEMS[t].cap*100)+'%';b.style.setProperty('--f',Math.min(1,shown[t]/GEMS[t].cap));b.classList.toggle('full',ready(t));b.classList.toggle('chained',!powerOn(t)||arriving.has(t));const cc=b.querySelector('canvas.ch');if(cc){const a=chestArt(t,Math.min(1,shown[t]/GEMS[t].cap),ready(t));if(cc._a!==a){cc._a=a;cc.width=a.width;cc.height=a.height;cc.getContext('2d').drawImage(a,0,0)}}b.classList.toggle('nudge',ready(t)&&myTurnN-fullAt[t]>=2)})}
function wardFx(){Sfx.fx('ward_block');const v=$('vbMe'),r=v.getBoundingClientRect();fxAnim('block',r.left+r.width/2,r.top+r.height/2);if(ART2){v.classList.remove('shed');void v.offsetWidth;v.classList.add('shed');setTimeout(()=>v.classList.remove('shed'),550)}}
function addMoney(d){money=Math.max(0,money+d);hud();try{localStorage.setItem('gothicmatchr-gold',money)}catch(e){}}
function hud(){$('money').textContent=money}
// Every enemy action also goes to the toast, queued so quick ones (gold stolen + heal + strike) each stay readable.
let toastQ=[],toastQT=0;
function foeToast(s){if(toastQ.some(e=>e.s===s))return;toastQ.push({s,mv:moveN,foe:phase==='enemy'||['enemy','enemyAnim','enemyWait','lackey'].includes(state)});if(toastQ.length>4)toastQ.splice(0,toastQ.length-4);if(!toastQT)toastPump()}
// lines wait while my move plays out (Jamil: read them in the plan phase); the foe's turn runs live
const boardBusy=()=>phase==='player'&&(['falling','popping','replay','replayWait','charging','crushAim'].includes(state)||strikeQ.length>0||!!talFly);
function toastPump(){if(!toastQ.length){toastQT=0;return}if(boardBusy()){toastQT=setTimeout(toastPump,150);return}const e=toastQ.shift();
  if(!e.foe&&(e.mv!==moveN||phase==='enemy'||['enemy','enemyAnim'].includes(state))){toastPump();return}  // a line from my move the moment has passed for: dropped
  const t=e.s;toast(t);toastQT=setTimeout(toastPump,Math.max(TOAST_MIN,Math.min(TOAST_MAX,600+TOAST_CH*String(t).replace(/<[^>]*>/g,'').length)))}  // long enough to read (~60 ms a letter)
/* ---------- full battle log (Options > Battle log, for debugging) ----------
   Every log line, toast, turn change and burst of damage, with the time and both HPs and the armour left. Copy puts it
   on the clipboard so it can be pasted into a bug report. Kept across battles (last 1000 lines). */
const LOG=[],LOG_T0=performance.now();
function logIt(side,text){if(!text)return;const L=LOG[LOG.length-1];if(L&&L.x===text&&performance.now()-L.ms<1500)return;
  LOG.push({s:side,x:text,ms:performance.now(),t:((performance.now()-LOG_T0)/1000).toFixed(1),hp:hp,f:foeHp,a:armDur?armDur.map(v=>Math.max(0,Math.round(v))).join('/'):''});
  if(LOG.length>1000)LOG.shift();if(!$('logView').hidden)renderLogView()}
const logLine=e=>e.s==='turn'?e.x:`${e.t}s  ${e.s==='foe'?'ENEMY':e.s==='me'?'YOU  ':'     '}  ${e.x}   [HP ${e.hp} | foe ${e.f} | armour ${e.a}]`;
let logMode='report';  // Options > Battle log: 'report' (Stat, per action and totals) or 'raw' (every line)
const logText=()=>(logMode==='report'?Stat.full():LOG.map(logLine).join('\n'))+ErrLog.text();  // + crashes kept on the device (errlog.js)
function renderLogView(){const L=$('logList');L.innerHTML='';const f=document.createDocumentFragment();$('logMode').textContent=logMode==='report'?'Raw':'Report';$('logTitle').textContent=logMode==='report'?'Battle report':'Battle log';
  if(logMode==='report'){const d=document.createElement('div');d.className='l rep';d.textContent=logText();f.appendChild(d);L.appendChild(f);L.scrollTop=L.scrollHeight;return}
  for(const e of LOG){const d=document.createElement('div');d.className='l '+e.s;d.textContent=logLine(e);f.appendChild(d)}{const t=ErrLog.text();if(t){const d=document.createElement('div');d.className='l rep';d.textContent=t;f.appendChild(d)}}L.appendChild(f);L.scrollTop=L.scrollHeight}
$('journalBtn').addEventListener('click',()=>{$('volPanel').hidden=true;Journal.open()});
// Options > Gems: Switch cycles Gothic (default), Classic (always free) and any secret skins found
if(/[?&]strip\b/.test(location.search))document.body.classList.add('strip');  // the message strip is hidden unless ?strip (Jamil 5 Dec)
function gemRow(){const b=$('gemBtn');$('gemName').textContent=Skins.on?GEMSKINS[Skins.on].n:'Gothic';b.disabled=false;b.textContent='Switch'}  // Gothic, Classic (free), then secrets once found
$('gemBtn').addEventListener('click',()=>{const o=['',...Skins.list().filter(Skins.own)];Skins.use(o[(o.indexOf(Skins.on)+1)%o.length]);gemRow()});gemRow();
$('logBtn').addEventListener('click',()=>{$('volPanel').hidden=true;$('logView').hidden=false;renderLogView()});
$('logClose').addEventListener('click',()=>{$('logView').hidden=true});
$('logMode').addEventListener('click',()=>{logMode=logMode==='report'?'raw':'report';renderLogView()});
$('logCopy').addEventListener('click',()=>{const t=logText(),b=$('logCopy');
  const done=()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy',1200)};
  try{navigator.clipboard.writeText(t).then(done,()=>{})}catch(e){}});
// Jamil: the strip under the stage says what happened (moves and actions, both sides); the stage feeds show only the
// numbers (damage, heals, gold, armour %), in the action's colour, fading after FEED_LIFE s. Board banners repeat in neither.
function pop(html,side){side=side||'me';logIt(side,html.replace(/<small>/,' — ').replace(/<[^>]+>/g,''));
  const one=html.split('<small>')[0],txt=one.replace(/<[^>]+>/g,'').trim();if(BANNER_RX.test(txt))return;
  const nm=txt.match(NUM_RX),tail=nm&&/^[\s!.)]*$/.test(txt.slice(nm.index+nm[0].length));  // a number mid-sentence stays in the action
  const act=(tail?txt.replace(nm[0],''):txt).replace(/\s+[-—·:]?\s*$/,'').replace(/\s{2,}/g,' ').trim();
  if(act&&stripOk(act))foeToast(act);if(!nm)return;if(side==='foe'&&TALLY)return;  // the foe feed is gone (Jamil 1 Dec): its damage already shows on my bar, the red -d float and the red tally
  const col=(one.match(/color:\s*(#[0-9a-fA-F]{3,6})/)||[])[1];
  const fd=$('feed-'+side);while(fd.children.length>=FEED_MAX)fd.lastChild.remove();const d=document.createElement('div');d.className='pop';
  d.textContent=(/steal|snatch/i.test(txt)&&!/^[+-]/.test(nm[0])?'-':'')+nm[0].trim()+(!tail&&/gold/.test(txt)&&!/gold/.test(nm[0])?' gold':'');if(col)d.style.color=col;fd.prepend(d);
  setTimeout(()=>d.classList.add('gone'),FEED_LIFE*1000);setTimeout(()=>d.remove(),FEED_LIFE*1000+600)}
// the message strip on the board's top edge sits on the sparks' path, so it only carries what words alone can say (Jamil 1 Dec:
// "I can't help reading the centre box"): lines that narrate what you already see stay in the log, and any line shows at most
// STRIP_REPEAT times a fight
const STRIP_QUIET=/(strikes?!|broken\.?|cracks?|^Matched five\.|^Free\.|^Good\.)$/,STRIP_REPEAT=2;let stripSeen={k:'',n:{}};
function stripOk(t){const k=foe?foe.key+'|'+fi:'';if(stripSeen.k!==k)stripSeen={k,n:{}};if(STRIP_QUIET.test(t))return false;
  const n=stripSeen.n[t]=(stripSeen.n[t]||0)+1;return n<=STRIP_REPEAT}
const FEED_MAX=3,FEED_LIFE=3,BANNER_RX=/^(Multi-strike x\d|Once\.|Twice\.|Thrice\.|Four times\.|Brutal blow|Chain x\d)/,
  NUM_RX=/(?<![x\d])[+-]?\d+%?(?:\s*(?:gold|HP|armour))?(?!.*\d)/;
function clearLog(){roundMax=MAXHP;$('feed-me').innerHTML='';$('feed-foe').innerHTML=''}
// small shake on an element: "not yet"
function flash(el,c){el.classList.remove(c);void el.offsetWidth;el.classList.add(c);const k='_fl'+c;if(el[k])el.removeEventListener('animationend',el[k]);  // one listener per element+class: rapid re-flashes stacked hundreds (chaos test 5 Dec)
  el.addEventListener('animationend',el[k]=function f(e){if(e.target!==el)return;el.classList.remove(c);el.removeEventListener('animationend',f);el[k]=null})}
function nudge(el){flash(el,'nope')}
// icons arc from one element to another (compositor-only transform animation); done() runs when the last one lands
// The enemy's coin matches steal your gold: the counter jolts red, a "-N" drops off it, coins fly out of your purse
// into the enemy and a low, sour clink plays.
function robbed(st){Stat.note('stole '+st+' gold');const c=$('money').parentNode,box=c.closest('.score')||c;box.classList.remove('robbed');void box.offsetWidth;box.classList.add('robbed');
  const m=document.createElement('span');m.className='robnum';m.textContent='-'+st;box.appendChild(m);setTimeout(()=>m.remove(),1300);
  flyIcon(c,$('foe'),icons[COIN],Math.min(6,Math.max(2,Math.round(st/2))));Sfx.play('gold',.62);setTimeout(()=>Sfx.clunk(true),260);buzz([20,30,20])}
function flyIcon(from,to,src,n,done){const a=from.getBoundingClientRect(),z=22;let left=n;
  for(let i=0;i<n;i++){const im=document.createElement('img');im.src=src;im.className='flyi';im.alt='';
    const sx=a.left+a.width/2-z/2+(n>1?(i-(n-1)/2)*8:0),sy=a.top+a.height*.3-z/2;im.style.left=sx+'px';im.style.top=sy+'px';document.body.appendChild(im);
    const r=to.getBoundingClientRect(),dx=r.left+r.width/2-z/2-sx,dy=r.top+Math.min(r.height/2,40)-z/2-sy,lift=-Math.max(50,Math.abs(dx)*.25);
    const an=im.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx*.45}px,${dy*.45+lift}px) scale(1.35)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(.7)`}],
      {duration:620,delay:i*70,easing:'cubic-bezier(.4,0,.6,1)',fill:'backwards'});
    an.onfinish=()=>{im.remove();flash(to,'bump');if(--left===0&&done)done()}}}
// the strip is a ticker (Jamil): each line slides in from the right and pushes the last one out to the left
function toast(s){logIt('sys',s);const T=$('toast');{const b=cv.parentNode.getBoundingClientRect();T.style.top=(b.top-4)+'px'}
  const out=()=>{const c=T.querySelector('.tk:not(.out)');if(c){c.classList.add('out');setTimeout(()=>c.remove(),380)}};out();
  const sp=document.createElement('span');sp.className='tk';sp.textContent=s;T.appendChild(sp);clearTimeout(toastT);toastT=setTimeout(out,3500)}
function buzz(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
const _ga={};function glowA(h,a){let c=_ga[h];if(!c){const n=parseInt(h.slice(1),16);c=_ga[h]=[n>>16&255,n>>8&255,n&255]}return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a.toFixed(3)+')'}
// Local shakes: the enemy's stage and your board shake separately, so a hit is felt where it lands. shake() with no
// target follows the phase: your blows shake the enemy's stage, theirs shake your board. heavy = the bigger slam.
function shake(where,heavy){const el=where==='board'||(!where&&phase==='enemy')?$('c').parentNode:where==='all'?$('main'):$('stage');
  el.classList.remove('shk','shk2');void el.offsetWidth;el.classList.add(heavy?'shk2':'shk')}
// gem physics: an impulse at (x,y) in board cells pushes nearby gems outward on springs (jx/jy), fading with distance
function bump(x,y,f,rad){rad=rad||2.2;for(const row of grid)for(const g of row){if(!g||g.pop)continue;const dx=g.x+.5-x,dy=g.y+.5-y,d=Math.hypot(dx,dy);if(d>rad)continue;
  const k=f*(1-d/rad),u=d>.01?dx/d:0,v=d>.01?dy/d:-1;g.jvx=(g.jvx||0)+u*k;g.jv=(g.jv||0)+v*k}boardDirty=true}

/* ---------- combat ---------- */
let fireBoost=1;  // a buffed slingshot's bolt (SLING_BUFF per merged L/T)
function fire(t,src,only){Sfx.bucket();L8(COLORS[t][0],.2,1.02,.7,.7,.5);
  let p=piece();
  if(only!==undefined&&only>p&&armDur[only]>0){const G=GEMS[t],pc=foe.arm[only],m=pc[0]===t?SLING_WEAK:pc[1]===t?.5:1,dmg=Math.round(G.dmg*m*fireBoost),d=Math.min(dmg,armDur[only]-1);
    armDur[only]-=d;Scars.armour(only,m>1);pop('<span style="color:'+DMG_TINT[t]+'">'+G.atk+' '+d+'</span><small>'+(m>1?'Weak. ':'')+PIECES[only]+(armDur[only]<=1?' is hanging by a thread':' weakened')+'</small>');
    const f=$('foe');f.classList.remove('hit');void f.offsetWidth;f.classList.add('hit');wince();buzz(25);renderFoe();return true}
  if(p>=4){const G=GEMS[t],dmg=Math.round(G.dmg*.4*takeOf());foeHp=Math.max(0,foeHp-dmg);strikeFx(dmg,undefined,1);logIt('me',(src||G.atk)+' on bare flesh: '+dmg+' damage');Scars.skin(2);
    pop('<span style="color:'+DMG_TINT[t]+'">'+(src||G.atk)+' '+dmg+'</span><small>No armour left. My blow lands, softened.</small>');
    const f=$('foe');f.classList.remove('hit');void f.offsetWidth;f.classList.add('hit');wince(dmg>=40);
    if(!src){const b=$('gauges').children[ATK.indexOf(t)];b.classList.remove('fire');void b.offsetWidth;b.classList.add('fire')}
    buzz(25);renderFoe();return true}
  const G=GEMS[t],pc=foe.arm[p],m=pc[0]===t?SLING_WEAK:pc[1]===t?.5:1;
  let dmg=Math.round(G.dmg*m*fireBoost);const broke=[];Scars.armour(p,m>1);if(m>1)Scars.armour(p,false);armHit(p,dmg,broke);
  pop('<span style="color:'+DMG_TINT[t]+'">'+G.atk+' '+dmg+(t===3?' (3 hits)':'')+'</span><small>'+(m>1?'Weak. ':m<1?'Resisted ':'')+(broke.length?broke.join(' and ')+' broken.':'')+'</small>');
  if(broke.length){armourSay();Sfx.fx('armour_drop')}else if(Math.random()<.4)say('hurt');
  const f=$('foe');f.classList.remove('hit');void f.offsetWidth;f.classList.add('hit');wince(dmg>=40||broke.length>0);
  const b=$('gauges').children[ATK.indexOf(t)];b.classList.remove('fire');void b.offsetWidth;b.classList.add('fire');
  buzz(broke.length?70:25);if(broke.length)shake();
  if(!rage&&rageDue())rageQueued=true
  renderFoe();return true;
}
let slashes=[];
let swingT;
// Zabulon's blows bring dread (Jamil 1 Dec): the cathedral's light sinks while he swings at you, back once the blow has landed
let zDreadN=0,zDreadT=null;function zDread(on){const st=$('stage');zDreadN=Math.max(0,zDreadN+(on?1:-1));st.classList.toggle('dread',zDreadN>0);clearTimeout(zDreadT);if(zDreadN>0)zDreadT=setTimeout(()=>{zDreadN=0;st.classList.remove('dread')},4000)}
function enemyStrikeFx(d,col){const z=foe&&foe.key==='Zabulon';if(z)zDread(true);let got=0;
  const st=$('stage');st.classList.add('swing');clearTimeout(swingT);swingT=setTimeout(()=>st.classList.remove('swing'),2500);  // the gold box fades while the foe swings: it hid the weapon arm
  Pose.strike((f,last,j)=>{if(last===undefined){f=1;last=true}Sfx.fx('swing',.95+Math.random()*.1,.8);const s=last?d-got:Math.round(d*f);got+=s;slashLand(d,s,j,col);if(last){clearTimeout(swingT);swingT=setTimeout(()=>st.classList.remove('swing'),450)}if(z&&last)setTimeout(()=>zDread(false),650)})}  // a two-hit strike lands its blow in two shares
// the blow lands: impact sound, a red damage number by your HP bar, a heavier slam and a short hit-stop for big hits
let hitStop=0,triumphSaid=false,flares=[];const FLARE=.42;
// the enemy taunts now and then if you sit idle on your turn
let lastAct=performance.now(),tauntAt=IDLE_TAUNT[0]+Math.random()*IDLE_TAUNT[1];
addEventListener('pointerdown',()=>{lastAct=performance.now()},true);
function idleTaunt(now){if(state!=='idle'||locked||phase==='enemy'){lastAct=now;return}
  if(now-lastAct>tauntAt*1000){lastAct=now;tauntAt=IDLE_TAUNT[0]+Math.random()*IDLE_TAUNT[1];if(Math.random()<.7)say('taunt',true)}}
function slashLand(d0,part,hitI,col){const d=part===undefined?d0:part;{const i=heldQ.findIndex(h=>h.d0===d0);if(i>=0){const h=heldQ[i];if(h.d<=d)heldQ.splice(i,1);else h.d-=d;renderMe()}}const big=d>=BIG_HIT;Sfx.hit(big);L8("#c24a44",.5,.15,.9,.45,big?.5:.3);
  if(d>0)floats.push({s:'-'+d,x:.75,y:N*.55,life:1.4,col:col||'#ff5a6a',big});
  if(big){hitStop=.09;shake('board',true);bump(N/2,N/2,1.2,5);buzz([90,40,180]);if(!triumphSaid){triumphSaid=true;say('triumph',true)}}else shake();
  const fl=$('hurtflash');fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');
  const vb=document.querySelector('.vbar.me');vb.classList.remove('hurt');void vb.offsetWidth;vb.classList.add('hurt');
  const br=cv.getBoundingClientRect();const n=big?5:3;
  const st0=Pose.style||'chop',st=st0==='wcut'||st0==='wdouble'||st0==='wthrust'?'thrust':st0,ang=st==='slash'?-.12:st==='thrust'?-1.35:-.9,ln=st==='thrust'?.55:1;  // painted-frame stabs tear like thrusts
  if(st==='rend'){  // Zabulon's rend: the hack bites in short and steep; the rip drags a long tear trail down the board
    const rip=hitI>0,cx=br.left+br.width*(.4+.2*Math.random());
    for(let i=0;i<(rip?3:2);i++)slashes.push({x:cx+(i-1)*br.width*.06,y:br.top+br.height*(rip?.5:.22),a:-1.5+Math.random()*.08,len:br.height*(rip?.85:.3),t:-i*.05,w:rip?11:7});
    return}  // the tears follow the blow: diagonal chop, flat slash, short steep thrust
  for(let i=0;i<n;i++)slashes.push({x:br.left+br.width*(.2+.6*Math.random()),y:br.top+br.height*(.15+.5*Math.random()),a:ang+Math.random()*.4-(st==='chop'?0:.2),len:br.width*(big?.7:.45)*ln,t:-i*.06,w:big?9:6});
}
// the eldritch edge (Isolde, August2): its tear is violet with green-lit edges; a ward breaks it into a harmless violet fizzle
function eldTear(){const br=cv.getBoundingClientRect();if(spOk()){for(let i=0;i<2;i++)spellAnim(7,br.left+br.width*(.3+.4*Math.random()),br.top+br.height*(.25+.4*Math.random()),.45+i*.08);return}for(let i=0;i<2;i++)slashes.push({x:br.left+br.width*(.25+.5*Math.random()),y:br.top+br.height*(.2+.45*Math.random()),a:-.9+Math.random()*.5,len:br.width*.5,t:-.45-i*.08,w:6,v:1})}
function eldFizzle(){const r=$('vbMe').getBoundingClientRect();burstFx(r.left+r.width/2,r.top+r.height/2,['#9a72c4','#cdb4ec','#8cc0aa'],lowFx?8:16,cell*2.5);
  pop('<span style="color:#c89aff">Darkness fizzles.</span><small>My ward broke it</small>','foe');Stat.note('ward broke the darkness')}
let killBy=null,crossing=false;
// hits that bring their own impact (a summon's knife, an arrow, the wind...) land as they hit: no foe swing, no held bar
// damage numbers wear their source's colour (Jamil 1 Dec): my matches in the gem's colour (armour numbers a greyer shade of it),
// the slingshot teal, the crush bronze; the foe's blows red, each summon/spell its own (arrows wood, knives steel, stones fire...)
const DMG_TINT=['#ff6a5a','#8cbcff','#7fe39a','#f0cc66','#c8a0ff','#ff86b8'],SLING_COL='#7ff5e1',CRUSH_COL='#e0a050',ARM_COL='#aeb6c2';
const HIT_COL=[[/Diamonds burn/,'#ff6a5a'],[/Darkness/,'#c89aff'],[/Flaming stone/,'#ff8a3a'],[/Black powder/,'#ffb050'],[/Cold wind/,'#bfe8ff'],[/Arrow/,'#d8c090'],[/Black tendrils/,'#9a6ad0'],
  [/Punish/,'#e8d08a'],[/chains/,'#aeb6c2'],[/Riposte/,'#d8dde4'],[/Jack stabs/,'#ff8a6a'],[/Thrown stool/,'#c8a070']];
const hitCol=l=>{for(const[r,c]of HIT_COL)if(r.test(l||''))return c;return '#ff5a6a'};  // the foe's own blows: red
const OWN_IMPACT=/^(His men strike|Arrow barrage|Black tendrils|Thrown stool|Arrow, Andressa|Jack stabs|Darkness knife|Flaming stone|Black powder|Cold wind|Punish)/;
const foeD=d=>{d=storyD(Math.round(d*FOE_DMG));return curseNow?Math.round(d/2):d};  // bites/Silent: same x1.3, story and curse as hurtMe (Jamil 4 Dec)
function hurtMe(d,label,backlash){
  if(ward&&!backlash){Stat.note('ward blocked a hit');ward=0;renderMe();wardFx();pop('<span style="color:#8fc8ff">Blocked.</span><small>'+label+', stopped by my ward</small>','foe');const vb=$('vbMe');vb.classList.remove('heal');void vb.offsetWidth;vb.classList.add('heal');buzz(30);if(!backlash)enemyStrikeFx(0);return}
  if(!backlash&&phase==='enemy')d=Math.round(d*FOE_DMG);if(!backlash)d=storyD(d);
  if(curseNow)d=Math.round(d/2);if(!backlash){d=Math.max(0,Math.min(d,TURN_CAP-turnDmg));turnDmg+=d;if(!d)return}hp=Math.max(0,hp-d);if(!backlash&&phase==='enemy')talAdd(0,d,undefined,undefined,true);const own=OWN_IMPACT.test(label);if(!backlash&&!own){const h={d,d0:d};heldQ.push(h);setTimeout(()=>{const i=heldQ.indexOf(h);if(i>=0){heldQ.splice(i,1);renderMe()}},5000)}renderMe();
  if(hp<=0&&!killBy)killBy={label,chain:!backlash&&phase==='enemy'&&combo>=2?combo:0,cross:crossing};  // what landed the deciding blow (howClose)
  if(backlash){buzz(90);shake('board');const fl=$('hurtflash');fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on')}else if(own)slashLand(d,undefined,undefined,hitCol(label));else enemyStrikeFx(d,hitCol(label));
  pop('<span style="color:'+hitCol(label)+'">'+label+' -'+d+'</span>','foe');
  if(foe.mockHeal&&hp>0&&hp<=MAXHP*.25&&mockN<MOCK_MAX&&Math.random()<MOCK_CHANCE){mockN++;setTimeout(()=>{if(state==='over'||hp<=0)return;  // August2 (Jamil): he hands you back some life and mocks you
    const h=Math.min(MAXHP-hp,Math.round(MAXHP*MOCK_HEAL));hp+=h;renderMe();const vb=$('vbMe');vb.classList.remove('heal');void vb.offsetWidth;vb.classList.add('heal');
    say('mock',true);pop('<span style="color:#9a72c4">August hands it back.</span><small>+'+h+' HP. August wants me standing</small>','foe');Stat.note('August2 mock heal '+h);Sfx.fx('heal',.9)||Sfx.drain()},1300)}
}
let mockN=0;
// One armour piece breaks per strike (Jamil): only a multi-strike's extra strikes break more in a turn; the rest leaves the next piece hanging by a thread
let brkN=0,brkCap=1;
function armHit(p,left,broke){while(left>0&&p<4){if(armDur[p]<=0){p++;continue}let d=Math.min(left,armDur[p]);if(d>=armDur[p]&&brkN>=brkCap)d=armDur[p]-1;armDur[p]-=d;left-=d;if(armDur[p]<=0){broke.push(PIECES[p]);brkN++;p++}else return 0}return left}
function resolve(gs,bonus,x,y,isMatch,mult,healGreens,onArmour){mult=mult||1;strikeFrom=strikeFromRow||(x!==undefined?{x,y}:null);if(isMatch)Stat.kinds(gs);
  if(isMatch&&phase==='enemy'){  // Diamonds in the foe's cascades hit no one: only its own move's Diamonds land (Jamil 2 Dec)
    let hits=0,reds=0,greens=0,coins=0;for(const g of gs){if(g.t>=SP||(g.t===RED&&combo>=2))continue;if(g.t===GREEN)greens++;else if(g.t===COIN)coins++;else{hits++;if(g.t===RED)reds++}}
    if(coins&&learnLv()>0&&!foe.noSteal){const st=Math.min(money,Math.round(coins*STEAL_PER_COIN*mult*(foe.greed||1)));if(st>0){addMoney(-st);robbed(st);pop('<span style="color:#d4af37">'+fn()+' steals '+st+' of my gold.</span>','foe')}}
    if(greens&&!(foe.healOnce&&foeHealed)){foeHealed=true;const h=Math.round(Math.min(greens*3*mult,foe.hp-foeHp));foeHp+=h;pendHeal.foe+=h;if(h){pop('<span style="color:#5fdc7a">'+fn()+' '+fv('heals')+' +'+h+'</span>','foe');Sfx.fx('foe_heal',.84)}}
    const cm=Math.min(FOE_CHAIN_MAX,Math.max(1,combo));if(hits){const w0=ward,dm=hits*foe.hit*mult*cm;hurtMe(dm,fn()+' '+fv('strikes')+'!');if((foe.eblade||foe.eblade2)&&!w0){hurtMe(dm,'Darkness edge');floats.push({s:'+darkness',x:N*.8,y:N*.55,life:1.2,col:'#c89aff'});eldTear()}else if((foe.eblade||foe.eblade2)&&w0)eldFizzle()}
    renderFoe();return}
  if(rageHeal&&isMatch){  // the board settling after her rage is hers: its Plus gems heal her, its diamonds still burn you, nothing else lands
    let g2=0,r2=0,c2=0;for(const g of gs){if(g.t===GREEN||(foe.rageGem!==undefined&&g.t===foe.rageGem))g2++;else if(g.t===RED)r2++;else if(g.t===COIN)c2++}
    if(c2&&foe.rageCoins){const gold=c2*RAGE_COIN_GOLD*mult;addMoney(gold);flyIcon(cv,$('money').parentNode,icons[COIN],Math.min(6,c2),hud);pop('<span style="color:#d4af37">'+fn()+' showers me with gold +'+gold+'</span><small>She wants me to take it.</small>','foe')}  // her rage coins are a temptation: they pay you
    if(g2){const h=Math.min(g2*3*mult,foe.hp-foeHp,rageLeft);rageLeft-=h;foeHp+=h;pendHeal.foe+=h;if(h)pop('<span style="color:#5fdc7a">'+fn()+' '+fv('recovers')+' +'+h+'</span>','foe')}
    if(r2)hurtMe(burnOf(r2),'Diamonds burn me',true);
    renderFoe();return}
  let pts=bonus,reds=0,greens=0,coins=0;const add=Array(TYPES).fill(0);
  for(const g of gs){const t=g.t;if(t>=SP)continue;
    if(t===RED){reds++;if(!isMatch)pts+=GEMS[RED].pts;continue}
    pts+=GEMS[t].pts;if(t===GREEN)greens++;else add[t]+=GEMS[t].pts;if(t===COIN)coins++}
  pts*=Math.max(1,combo)*mult;
  const healer=rageHeal;let hits=0;for(const g of gs){if(g.t===COIN){hits+=COIN_HIT;continue}if(g.t!==RED&&g.t<SP&&!(g.t===GREEN&&isMatch&&healer))hits++}  // a Coin hits for COIN_HIT of a gem (Jamil 5 Dec: coin-only moves were dead turns)
  if(coins){const gg=Math.round(coins*COIN_GOLD*mult);addMoney(gg);floats.push({s:'+'+gg+' gold',x,y:y+.45,life:1.3})}
  const cm=isMatch?Math.max(1,combo):1;  // cascade chains multiply damage and bucket fill
  let ad=0,spill=0,ap=piece();if(isMatch&&ap<4&&!pierce){  // matches also hammer the current armour piece (weakness x2, resisted x0.5)
    for(const g of gs){if(!ATK.includes(g.t))continue;const pc=foe.arm[ap],m=pc[0]===g.t?ARMOUR_WEAK:pc[1]===g.t?ARMOUR_RESIST:1;ad+=DMG*ARMOUR_HIT*mult*cm*m}
    if(onArmour)ad+=hits*DMG*mult*cm;  // your extra multi-strikes land on the armour; only what is left once it is all gone reaches HP
    ad=Math.round(ad);const broke=[],left=armHit(ap,ad,broke);
    if(onArmour){ad-=left;spill=left}
    if(ad>=10)Scars.armour(ap,ad>=24);
    if(broke.length){pop('<span style="color:#d8dde4">'+broke.join(' and ')+' broken.</span>');armourSay();Sfx.fx('armour_drop')}
    if(!rage&&rageDue())rageQueued=true}
  const kt=(()=>{const c={};for(const g of gs)if(g.t<TYPES)c[g.t]=(c[g.t]||0)+1;let b,bn=0;for(const k in c)if(c[k]>bn){bn=c[k];b=+k}return b})();railKind=kt;  // the match's gem kind
  if(onArmour&&ap<4){const sp=spill&&foeHp>0?spill:0;if(sp){foeHp=Math.max(0,foeHp-sp);strikeFx(sp+ad,ap)}else if(ad)strikeFx(ad,ap);talAdd(ad,sp,x,y,false,kt)}
  else{if(ad&&!(hits&&foeHp>0))strikeFx(ad,ap);
  talAdd(ad,hits&&foeHp>0?Math.round(hits*DMG*mult*cm*takeOf()):0,x,y,false,kt);
  if(hits&&foeHp>0){const dm=hits*DMG*mult*cm*takeOf();foeHp=Math.max(0,foeHp-Math.round(dm));strikeFx(dm+ad,ad?ap:undefined);if(dm>=15)Scars.skin(dm>=27?2:1)}}  // he reacts when the held blows go off (erupt)
  if(pts)score+=pts;
  if((isMatch||healGreens)&&greens){
    if(healer){const h=Math.min(greens*3*mult,foe.hp-foeHp);foeHp+=h;pendHeal.foe+=h;if(h)pop('<span style="color:#5fdc7a">'+fn()+' '+fv('recovers')+' +'+h+'</span>','foe')}
    else{const h=Math.min(Math.round(greens*3*mult),MAXHP-hp);  // Jamil 3 Dec: 3 HP per Plus gem (was 2)
     hp+=h;pendHeal.me+=h;renderMe();if(h)Sfx.fx('heal')}
  }
  if(isMatch&&reds&&slideHit){  // Diamonds that cascade in and match burn no one: only a slide's own match hurts (Jamil 2 Dec)
    hurtMe(burnOf(reds,1),'Diamonds burn me',true);
  }
  if(!noGauge){const ck=1;for(const t of ATK)if(powerOn(t))gauge[t]=Math.min(GEMS[t].cap,gauge[t]+add[t]*mult*cm*ck);for(const g of gs)if(ATK.includes(g.t)&&powerOn(g.t)&&gq[g.t].length<60)gq[g.t].push(GEMS[g.t].pts*mult*cm*ck)}
  renderGauges();renderFoe();hud();
}
let rageHeal=false,rageLeft=0,rageMove=false,rageSig=false;
// each plain rager's rage turn ends in its own move, after its normal blow (Jamil 4 Dec); Harrow, Oren, Aisling, Zabulon rage their own way already
const RAGE_ACT={Jack:()=>runMutt(),Gang:()=>runMutt(),Varro:()=>runLackey(),Morwen:()=>runFamiliar(),Dask:()=>runVolley(),Lorcan:()=>{crackDone=true;return crackColumn()},Isolde:()=>runJack(),Miguel:()=>runHenchmen(),Kell:()=>{smashDone=true;return clubSmash()}};  // rageLeft: what her rage can still heal her (RAGE_HEAL of her max HP)  // true while the board settles after her rage: green matches then heal her
function afterTurn(){rageHeal=false;
  if(foe.flees&&foeHp<foe.hp*DANGER)return driveOff();  // August withdraws rather than fall
  if((foeHp<=0&&(killPending||strikeQ.length||performance.now()-killAt<KILL_HOLD*1000))||(hp<=0&&heldQ.length)){state='replayWait';return setTimeout(afterTurn,100)}  // the finisher lands before the win (or the last blow before the loss)
  if(foeHp<=0&&foe.revive&&!augRisen)return augustRises();
  if(foeHp<=0&&foe.zab&&!zabSaved)return zabRises();  // Zabulon will not die: he rises whole again, and August steps in (Jamil 5 Dec)
  if(foeHp<=0)return win();
  if(!lowSaid&&foeHp<foe.hp*.25){lowSaid=true;say('low',true)}
  if(hp<=0)return lose();  // (the enemy no longer straps a broken armour piece back on)
  if(foe.zab&&rage&&!augLit&&!replay){augLit=true;state='spell';return AugReturn.light(()=>{if(state==='spell'){state='idle';afterTurn()}})}  // after his first full heal: the light falls on August
  if(rageMove&&!replay){rageMove=false;foeDue=true;state='enemyWait';renderFoe();setTimeout(()=>{if(state==='enemyWait')enemyMove()},ENEMY_PAUSE*1000);return}  // rage precedes the foe's turn (Jamil 4 Dec): once its board settles, the foe still moves
  if(spellQ){spellQ=false;return eldritch()}
  if(vialQ){vialQ=false;return throwVial()}
  if(crushQ){const q=crushQ;crushQ=null;return dropCrush(q)}
  if(punishQ&&phase==='player'){punishQ=false;return punish()}
  if(lackeyQ){lackeyQ=false;return runLackey()}
  if(replay){const r=replay;replay=null;state='replay';
    const mine=r.ph==='player';
    if(r.n===2){strikeBanner(ORD_HIT[1],5,true,mine&&kindRow?1.1:undefined);r.onceAt=performance.now()}  // a multi-strike counts from "Once." (Jamil 1 Dec): shown while the first blows land, so it costs no time; it stays until "Twice." replaces it (a long cascade outlasted a short life)
    const go=()=>{if(state!=='replay')return;const prev=phase;if(mine)brkN=0;phase=r.ph;combo=1;
      Stat.multi(r.n);if(mine&&NIGHT_ON)nightF.multi+=({2:25,3:35,4:60})[r.n]||0;const ord=ORD_HIT[r.n];strikeBanner(ord,1.6,true,mine&&kindRow?1.1:undefined);shake();buzz([40,30,80]);
      r.gs.forEach(g=>{if(g.t<TYPES)burstCell(g.x,g.y,g.t,true)});
      if(mine&&kindRow){kindRow.fire=performance.now();kindRow.n=r.n;strikeFromRow={x:N/2,y:KROW_Y}}
      surge=mine?r.n:1;pierce=mine&&r.n>=4;resolve(r.gs,r.bonus,r.x,r.y,true,pierce?FINAL_MULT:1,false,false);surge=1;pierce=false;strikeFromRow=null;if(mine&&kindRow){railOnErupt=true;if(!strikeQ.length){railOnErupt=false;railStep()}}if(mine){quietT=STRIKE_DELAY-.45;Sfx.boom(Math.min(4,r.n))}  // your extra strikes escalate and burst on their own, a beat after the banner
      if(r.n===3&&r.ph==='enemy'&&foe.eldritch)spellQ=true;  // her Third strike: the eldritch blast follows
      if(r.n===3&&r.ph==='enemy'&&foe.vial&&learnLv()>0)vialQ=true;  // Jack's Third strike: a vial of gutter-water
      if(r.left>1)replay={...r,left:r.left-1,n:r.n+1};
      phase=prev;combo=0;state='replayWait';setTimeout(()=>{if(state==='replayWait'){state='idle';afterTurn()}},mine?100:700)};  // mine (Jamil 4 Dec): the next strike leaves the rail as the last one lands
    const wait=()=>{if(state!=='replay')return;if(strikeQ.length||!mine&&strikes.length)return setTimeout(wait,30);setTimeout(go,Math.max(mine?0:900,r.onceAt?600-(performance.now()-r.onceAt):0))};wait();return}  // the last strike's blows land before the next banner
  if(phase==='enemy'&&rageSig){rageSig=false;const f=RAGE_ACT[foe.key];if(f){if(!foe.noSummon&&power>=capOf()){power-=capOf();summoned=true;renderFoe()}return f()}}  // a full summon bar goes into the signature (Jamil 4 Dec): no summon on top  // the rage turn ends in the foe's own signature (RAGE_ACT)
  if(phase==='enemy'&&foe.crack&&!crackDone){crackDone=true;if(Math.random()<assisted(CRACK_CHANCE))return crackColumn()}  // Jack Lorcan: the war pick cracks a column to rubble
  if(phase==='enemy'&&foe.smash&&!smashDone){smashDone=true;const r=Math.random();if(r<assisted(SMASH_CHANCE))return clubSmash();if(foe.shove&&r<SMASH_CHANCE+SHOVE_CHANCE&&boardShove())return}  // Keller: now and then the club comes down on the board, or he shoves a row away (one or the other)  // Kell: now and then the club comes down on the board
  if(phase==='enemy'&&foe.bomb&&!bombDone){bombDone=true;if(Math.random()<assisted(BOMB_CHANCE))return throwBomb()}  // Oren: now and then a black powder bomb
  if(phase==='enemy'&&foe.tideEvery&&!tideDone){tideDone=true;if(++zabN%foe.tideEvery===0&&!tide)return runUndertow()}  // Zabulon (Jamil): every few of his turns the sea pulls sideways
  if(phase==='enemy'&&foe.cross&&!crossDone){crossDone=true;if(Math.random()<assisted(CROSS_CHANCE))return crossSlash()}  // August: Cross Slash, often
  if(phase==='enemy'&&!foe.noSummon&&power>=capOf()&&!summoned){summoned=true;power-=capOf();renderFoe();Sfx.fx('summon');HD.moment();if(foe.henchmen)return runHenchmen();if(foe.lackey)return runLackey();if(foe.familiar)return runFamiliar();if(foe.mutt)return runMutt();if(foe.jackSummon)return foe.andressa&&(summonN++)%2?runLackey():runJack();if(foe.wristKnife)return runWristKnife();if(foe.portal||foe.stones)return runPortal();if(foe.wind)return runWind();if(foe.undertow)return runUndertow();if(foe.fourth)return (fourthN++%2?bindChains():holdStill());if(foe.volley)return runVolley();if(foe.diaFly&&runDiamonds())return;hurtMe(foe.big,'Power attack!')}
  if(phase==='enemy'&&foe.twin&&!twinNow&&hp>0&&foeHp>0&&state!=='over'){twinNow=true;state='enemyWait';foeToast('The second man steps in…');const L=foe.lines.twin;if(L)sayText(L[Math.floor(Math.random()*L.length)]);setTimeout(()=>{if(state==='enemyWait')enemyMove()},READ*1000);return}  // the grey men: two attack in turn
  if(phase==='enemy'){twinNow=false;phase='player';foeDue=false;assistStep();brkN=0;brkCap=1;curseNow=false;summoned=false;logIt('turn','—— Your turn ——');frozen=-1;mirrorTurn=false;if(foe.freeze&&Math.random()<assisted(FREEZE_CHANCE))eldritchFreeze();if(foe.mirror&&Math.random()<assisted(MIRROR_CHANCE))mirrorHands();Stat.turn('foe')}
  else{const used=pendingTurn;pendingTurn=false;if(used){if(freeMove){Stat.note('free move');Stat.turn('you');const tb=$('turns');tb.classList.remove('bump');void tb.offsetWidth;tb.classList.add('bump')}else{turns--;quiet++;myTurnN++;tideStep();renderGauges();crackCleaves();Stat.turn('you');if(frozen>=0){frozen=-1;boardDirty=true}mirrorTurn=false;if(lanternCd>0){lanternCd--;renderRelics()}if(poison>0){poisonTick();if(hp<=0)return lose()}}}freeMove=false;if(delayQ){turns=Math.max(turns,Math.min(foe.every||MAX_TURNS,turns+delayQ));delayQ=0;const tb=$('turns');tb.classList.remove('bump');void tb.offsetWidth;tb.classList.add('bump')}
    if(crackedNow){crackedNow=false;setPopOrder(N/2,N/2);state='popping';popT=0;return}
    if(foe.cleaveArcher&&archerTurn!==myTurnN&&savedCleaves().length>=4){archerTurn=myTurnN;return runLackey(cleaveShot())}  // Varro: four cleaves and Andressa shoots one  // shattered cleaves: gems fall in, cascades resolve, then afterTurn again
    if(turns<=0||quiet>=QUIET_MAX){turns=foeEvery();quiet=0;foeDue=true;state='enemyWait';renderFoe();const due=()=>{if(state!=='enemyWait')return;if(tal||talFly||strikeQ.length)return setTimeout(due,100);setTimeout(()=>{if(state!=='enemyWait')return;if(rageQueued){rageQueued=false;rageMove=true;rageSig=true;return startRage()}const ct=cleaveCounter();if(!ct)cleaveTaunt();if(ct)setTimeout(()=>{if(state==='enemyWait')enemyMove()},1400);else enemyMove()},ENEMY_PAUSE*1000)};due();return}}  // a breath before the enemy acts
  renderFoe();
  if(!hasMove(frozen)){floats.push({s:'Shuffle.',x:N/2,y:N/2,life:1.2});
    const slots=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const t=grid[r][c].t;if(t<SP)slots.push([r,c])}const pool=slots.map(([r,c])=>grid[r][c]);
    let tries=0;do{pool.sort(()=>Math.random()-.5);slots.forEach(([r,c],i)=>grid[r][c]=pool[i]);if(++tries>60)pool.forEach(g=>g.t=rnd())}while((matchesIn(types(),'all').hit.size||!hasMove(frozen))&&tries<400);state='falling'}
}
/* ---------- cleave gems: cracking, and each enemy's counter (Jamil: chains are the fun, counters the challenge) ----------
   savedCleaves(): unused cleave gems on the board. crackCleaves(): after each of your turns, any older than CLEAVE_LIFE shatters away and the gems above fall.
   vanishCleave(g)/dropCleave(g): a broken cleave gem shatters away and the gems above fall. iceCleave(g): it can't be used until
   after your next turn. foe.counter picks the enemy's counter (run at the start of its turn, or inside its own attack). */
const savedCleaves=()=>{const L=[];if(grid)for(const row of grid)for(const g of row)if(g&&g.t===SP&&!g.pop&&g.dying===undefined)L.push(g);return L};
// a broken cleave gem shatters away (Jamil): it pops with the blast it is caught in (vanishCleave), or, when an enemy counter
// breaks it on its own, its column drops straight away (dropCleave; any match this makes resolves with your next move)
function vanishCleave(g,quiet){g.born=undefined;g.iced=-1;g.pop=true;g.burst=true;boardDirty=true;
  pixels(g.x+.5,g.y+.5,['#eceef2','#9aa2ae','#c9a24a'],lowFx?6:12,1.2);bump(g.x+.5,g.y+.5,.5,1.4);if(!quiet){Sfx.clunk(true);buzz(30)}}
function dropCleave(g){let R=-1,C=-1;for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(grid[r][c]===g){R=r;C=c}if(R<0)return;vanishCleave(g);
  packLine(grav?R:C,rnd)}
// a fully cracked cleave shatters away (Jamil): the gems above fall into its place (afterTurn pops it, then collapse)
let crackedNow=false;
function crackCleaves(){let n=0;for(const g of savedCleaves()){if(g.born===undefined)g.born=myTurnN;if(myTurnN-g.born>=CLEAVE_LIFE){
    vanishCleave(g,true);crackedNow=true;n++}}
  if(n){Sfx.clunk(true);pop('<span style="color:#c4cad2">'+(n>1?n+' cleave gems shatter':'A cleave gem shatters')+'</span><small>Held too long</small>');Stat.note(n+' cleave gem(s) shattered, held too long')}}
const iceCleave=g=>{g.iced=myTurnN+1;g.icedAt=performance.now();g.iceKind=foe&&foe.counter;fxBusyUntil=g.icedAt+600;boardDirty=true};
// the enemy's counter at the start of its turn: certain with 3+ cleaves saved, likelier the more you hoard
const COUNTER_TXT={smash:'smashes a bottle on my cleave gem',snatch:'Silent snatches a cleave gem',dig:'Mutt digs up a cleave gem',
  cut:'cuts a cleave gem in two',still:'forbids my cleave gems',freeze:'freezes my cleave gems'};
function cleaveCounter(){const C=foe.counter,L=savedCleaves();if(!C||!COUNTER_TXT[C]||!L.length)return false;
  if(C==='cut'&&!rage)return false;if(Math.random()>(L.length>=3?1:L.length===2?.5:.2))return false;
  const g=L[Math.floor(Math.random()*L.length)];Stat.act('foe','counter: '+C);
  {const br=cv.getBoundingClientRect(),x=br.left+(g.x+.5)*cell,y=br.top+(g.y+.5)*cell,FX={smash:[0,BFX2],snatch:[1,BFX2],dig:[2,BFX2],cut:[0,BFX]}[C];  // each counter shows what it does
    if(FX)bfxPlay(FX[0],x,y,0,C==='snatch'?11:14,FX[1])}
  if(C==='still'||C==='freeze'){for(const h of L)iceCleave(h);Sfx.fx('freeze',.9)||Sfx.drain()}else dropCleave(g);
  if(C==='snatch'&&typeof Crow!=='undefined'&&Crow.fluster)Crow.fluster();if(C==='dig')Sfx.bark&&Sfx.bark();shake('board');
  const lines=foe.lines.counter;if(lines)sayText(lines[Math.floor(Math.random()*lines.length)]);
  pop('<span style="color:#c4cad2">'+foe.name+' '+COUNTER_TXT[C].replace(/^Silent|^Mutt/,m=>m)+'.</span><small>'+(C==='still'||C==='freeze'?'Useless to me until after my next turn':'It turns ordinary')+'</small>','foe');return true}
// taunts as the fight gets intense: once a fight when you hoard 3+ cleave gems, and at each cleave chain of 3 or more
let hoardSaid=false;
function cleaveTaunt(){if(hoardSaid||savedCleaves().length<3)return;const L=foe.lines.hoard;if(!L)return;hoardSaid=true;sayText(L[Math.floor(Math.random()*L.length)])}
// the Diamond's core (Jamil): breathes softly (a slow 2.4 s breath, each gem out of step; never flashes). Classic: its red heart
// at the centre. Gothic/Cathedral (5 Dec, a drop of black water): the drop's painted shine brightens and dims (DROP_GLINT, art px).
const DROP_GLINT=[[11,9],[10,10],[11,10],[10,11],[9,12],[10,12],[9,13],[9,14]];
function diamondCore(g){const red=Skins.on&&GEMSKINS[Skins.on].core==='red',u=cell/28,cx=(g.x+(g.jx||0)+.5)*cell,cy=(g.y+(g.jy||0)+.5)*cell,
  k=.5+.5*Math.sin(performance.now()/2400*Math.PI*2+(g.x*1.7+g.y*2.3)),q=v=>Math.round(v/u)*u,lit=g.unlit?0:g.litAt?Math.min(1,(performance.now()-g.litAt)/LIT_MS):1;if(!lit)return;
  if(!red){const dx=(Skins.on&&GEMSKINS[Skins.on].glint)||0,x0=cx-14*u,y0=cy-14*u;ctx.fillStyle='#eef2f8';ctx.globalAlpha=lit*.45*k;
    for(const[a,b]of DROP_GLINT)ctx.fillRect(q(x0+(a+dx)*u),q(y0+b*u),q(u),q(u));ctx.globalAlpha=1;return}
  ctx.globalAlpha=lit*(.25+.3*k);ctx.fillStyle='#9a2a2e';ctx.fillRect(q(cx-3*u),q(cy-2*u),q(6*u),q(4*u));ctx.fillRect(q(cx-2*u),q(cy-3*u),q(4*u),q(6*u));
  ctx.globalAlpha=lit*(.45+.35*k);ctx.fillStyle='#c24a44';ctx.fillRect(q(cx-2*u),q(cy-2*u),q(4*u),q(4*u));
  ctx.globalAlpha=lit*(.6+.4*k);ctx.fillStyle='#e07a60';ctx.fillRect(q(cx-u),q(cy-u),q(2*u),q(2*u));
  ctx.globalAlpha=lit*.5*k;ctx.fillStyle='#ffd0b0';ctx.fillRect(q(cx-u),q(cy-u),q(u),q(u));ctx.globalAlpha=1}
// a cleave gem's wear: frost while a counter has it frozen (whole art pixels). Its age shows in its light pool (hd2d.js, dims each turn)
// and, on its last turn, a guttering shiver (cleaveShiver; Jamil 4 Dec: the hairline cracks looked janky)
// Cross cleave mark: gold arrowheads on its left and right edges (it cleaves sideways too); no text (signposting rule)
// buffed slingshot: one teal pip per merged L/T (up to SLING_BUFF_MAX) along its bottom edge, like the cleave chain pips
function slingPips(g){const u=Math.max(1,Math.round(cell/30)),n=g.lv,X=Math.round((g.x+(g.jx||0)+.5)*cell),Y=Math.round((g.y+(g.jy||0)+1)*cell)-u*5,w=u*3,gap=u*2,x0=X-Math.round((n*w+(n-1)*gap)/2);
  for(let i=0;i<n;i++){const x=x0+i*(w+gap);ctx.fillStyle='#0e2a2a';ctx.fillRect(x-u,Y-u,w+2*u,w+2*u);ctx.fillStyle='#3fd6c0';ctx.fillRect(x,Y,w,w);ctx.fillStyle='#bffff4';ctx.fillRect(x,Y,u,u)}}
/* Five in a line (Jamil): no extra power, so the balance holds. A beat of stillness, a bell and the light sweep
   (Jamil 4 Dec: no board words, no gilded corners). Counted per fight (win screen,
   battle report) and for life (Prog.p.fives); ten lifetime fives gild the board's edge for good. */
// story name for the strip (Jamil 4 Dec: Kostya, Keller; never the code key)
const SHORT={Jack:'Jack',Lorcan:'Lorcan',Varro:'Kostya',Kell:'Keller',Gang:'The Grey Men',Miguel:'Miguel',Dask:'Dask',Morwen:'Morwen',Oren:'Oren'};
const fn=()=>SHORT[foe.key]||foe.name||foe.key,fv=v=>foe.key!=='Gang'?v:({goes:'go',reaches:'reach',lines:'line'}[v]||v.replace(/s$/,''));
let moveN=0;  // move counter (strip lines from a move that has passed are dropped)
let fightFives=0;const GILD_BOARD=10;
function fiveMoment(k){fightFives++;if(NIGHT_ON)nightF.five+=50;HD.five();Stat.note('five in a line');Prog.five();
  hitStop=Math.max(hitStop||0,.14);Sfx.fx('bell',1.35,.55);buzz([20,30,50]);pop('<span style="color:#e8d08a">Matched five.</span>');if(Prog.p.fives===GILD_BOARD)setTimeout(()=>toast('Ten fives. My board is gilded.'),1600)}
function gildBoard(){if((Prog.p.fives||0)<GILD_BOARD)return;const u=Math.max(1,Math.round(cell/30));
  ctx.fillStyle='#a07a32';ctx.fillRect(0,0,size,u);ctx.fillRect(0,size-u,size,u);ctx.fillRect(0,0,u,size);ctx.fillRect(size-u,0,u,size);
  ctx.fillStyle='#e8d08a';for(const[x,y]of[[0,0],[size-4*u,0],[0,size-u],[size-4*u,size-u]])ctx.fillRect(x,y,4*u,u);for(const[x,y]of[[0,0],[size-u,0],[0,size-4*u],[size-u,size-4*u]])ctx.fillRect(x,y,u,4*u)}
function cleaveWear(g){const u=Math.max(1,Math.round(cell/30)),X=Math.round((g.x+(g.jx||0))*cell),Y=Math.round((g.y+(g.jy||0))*cell);
  if(g.iced>=myTurnN&&(bfx2Ok()||spOk())){const f=Math.min(5,Math.floor((performance.now()-(g.icedAt||0))/85)),w=BFT*cell/30;  // August3: a gold seal; Aisling: frost
    if(g.iceKind==='still'&&bfx2Ok())bfx(ctx,3,f,X+cell/2-w/2,Y+cell/2-w/2,false,BFX2);else if(spOk())spr(ctx,17,f,X+cell/2,Y+cell/2)}
  else if(g.iced>=myTurnN){ctx.fillStyle='rgba(154,114,196,.38)';ctx.fillRect(X+u*4,Y+u*4,cell-u*8,cell-u*8);ctx.fillStyle='#cdb4ec';
    for(const[a,b]of[[5,5],[6,5],[5,6],[24,5],[23,5],[24,6],[5,24],[5,23],[6,24],[24,24],[23,24],[24,23]])ctx.fillRect(X+a*u,Y+b*u,u,u)}
}
function enemyMove(){if(foe.potions&&potN<foe.potions&&foeHp>0&&foeHp<foe.hp*FOE_POT_AT)drinkPotion();  // Keller: a weak potion, then he still moves
  wardAtTurn=ward;crossDone=false;bombDone=false;smashDone=false;tideDone=false;crackDone=false;Stat.act('foe','move');logIt('turn','—— '+foe.name+'\'s turn ——');  // a ward raised when her move began also smothers an eldritch blast

  if(!twinNow)turnDmg=0;foeHealed=false;triumphSaid=false;state='enemy';curseNow=false;cursed=false;renderFoe();foeToast(fn()+' '+fv('makes')+' a move…');shake();buzz(40);
  // the band shows at once where the foe will strike (timing pass): the eye goes to that line while the foe winds up
  const m0=bestEnemyMove();if(m0){const[lo,hi]=span(lineOf(grid,m0.axis,m0.i),m0.o,m0.axis);drag={axis:m0.axis,i:m0.i,o:m0.o,d:0,lo,hi,g:m0.axis==='h'?grid[m0.i][m0.o]:grid[m0.o][m0.i],enemy:true,t0:performance.now()}}
  setTimeout(()=>{
    if(state!=='enemy')return;
    const m=m0;phase='enemy';
    if(m)say(healMode&&m.greens?'heal':'attack',true);
    if(m)Stat.note(healMode&&m.greens?'went for a heal':m.four?'4 of a kind':m.dbl?'double':'plain');
    if(m)foeToast(fn()+' '+(healMode&&m.greens?fv('reaches')+' for a heal':m.four?fv('lines')+' up four of a kind':m.dbl?fv('goes')+' for a double hit':fv('attacks')));
    if(m){const[lo,hi]=span(lineOf(grid,m.axis,m.i),m.o,m.axis);
      drag={axis:m.axis,i:m.i,o:m.o,d:0,lo,hi,g:m.axis==='h'?grid[m.i][m.o]:grid[m.o][m.i],enemy:true,t0:drag&&drag.t0};em={...m,time:0,done:false,pre:!!(drag&&drag.t0)};state='enemyAnim'}
    else{hurtMe(foe.hit*2,fn()+' '+fv('lunges')+'!');state='idle';afterTurn()}
  },900);
}
let mv=null,spellQ=false,wardAtTurn=0,healMode=false,quiet=0,turnDmg=0,crushQ=null,crushFall=null,hammer=null,freeMove=false,aim=null,strikes=[];
const CLEVER=new Set(['Dask','Lorcan','Aisling','August','August2','August3']),LOOSE_HEAL=.6;  // foes who keep their heads in rage (Jamil)
function bestEnemyMove(){
  const loose=rage&&!CLEVER.has(foe.key);  // in rage the unclever stop reading the board: they snatch heals or swing at anything (Jamil)
  healMode=foe.healFirst?foeHp<foe.hp:loose?foeHp<foe.hp&&Math.random()<LOOSE_HEAL:foeHp<foe.hp*HEAL_BELOW&&Math.random()<HEAL_CHANCE;  // Miguel always goes for heals first
  const T0=types(),cands=[];let best=null,bs=0;
  for(const axis of['h','v'])for(let i=0;i<N;i++){const L0=lineOf(T0,axis,i);
    for(let o=0;o<N;o++){if(L0[o]>=SP)continue;const[lo,hi]=span(L0,o,axis);
      for(let t=lo;t<=hi;t++){if(t===o)continue;const T=T0.map(r=>r.slice());setLine(T,axis,i,slide(L0,o,t));
        const cnt={};let n=0;matchesIn(T,'all').hit.forEach(k=>{const v=T[Math.floor(k/N)][k%N];cnt[v]=(cnt[v]||0)+1;n++});
        if(!n)continue;const greens=cnt[GREEN]||0,four=Object.values(cnt).some(v=>v>=4),dbl=Object.keys(cnt).length>=2;
        const sc=(healMode&&greens?1e6+greens*1e3:0)+(loose?n+Math.random()*20:(four?1e4:0)+(dbl?1e3:0)+n+Math.random()*.5);
        if(sc>bs){bs=sc;best={axis,i,o,t,greens,four,dbl}}if(assist)cands.push({sc,m:{axis,i,o,t,greens,four,dbl}})}}}
  if(assist&&cands.length>1&&Math.random()<assist*ASSIST_MISJUDGE){cands.sort((a,b)=>b.sc-a.sc);const k=1+Math.floor(Math.random()*Math.min(2,cands.length-1));
    best=cands[k].m;logIt('turn','assist: enemy takes its '+(k===1?'2nd':'3rd')+' best move')}  // the secret assist: now and then the foe misjudges
  return best;
}
/* ---------- secret assist (help only; Jamil, Nov 2026) ----------
   When you fall well behind, the game quietly helps through things players read as luck, never through visible
   numbers: fewer Diamonds and more of the current piece's weak gem in refills, the foe now and then taking its 2nd or
   3rd best move, and chance specials (Oren's keg, August's Cross Slash, Lorcan's rubble, Aisling's freeze and mirror)
   firing less often. `assist` (0..ASSIST_MAX) eases toward its target at the start of each of your turns, so it never
   switches on or off at once. Off in the finale (you can't lose it) and with ?noassist, which the balance, stress
   and perf tools pass so their numbers stay honest. Changes show in the Raw battle log. */
let assist=0,battleRetry=false;
const ASSIST_OFF=/[?&]noassist/.test(location.search);  // the balance, stress and perf tools load with ?noassist
function assistTarget(){if(ASSIST_OFF||NIGHT_ON||!foe||foe.key==='August3')return 0;
  const tot=foe.arm.reduce((a,x)=>a+x[2],0),armF=tot?armDur.reduce((a,d)=>a+Math.max(0,d),0)/tot:0,
    foeF=foeHp/foe.hp*.6+armF*.4,myF=hp/MAXHP;
  let t=Math.max(0,(foeF-myF-ASSIST_GAP)/.5);  // how far you are behind the foe, past a fair gap
  if(turnDmg>=ASSIST_HEAVY)t+=.25;if(battleRetry)t+=.2;  // a heavy enemy turn just landed; a fight retried after cheating death
  return Math.min(ASSIST_MAX,t)}
function assistStep(){const was=assist;assist+=(assistTarget()-assist)*ASSIST_EASE;if(assist<.02)assist=0;
  if(Math.abs(assist-was)>=.05)logIt('turn','assist '+Math.round(assist*100)+'%')}
const assisted=p=>p*(1-assist*.5);  // a chance special's odds, cut by up to 30% at full assist
let diaN=0;  // Diamonds on the board during a refill (DIAMOND_CAP)
function refillGem(){let t=rnd();if(t===RED&&diaN>=diaCap())t=1+Math.floor(Math.random()*(TYPES-1));if(t===RED)diaN++;if(!assist)return t;
  if(t===RED&&Math.random()<assist*.5){const n=1+Math.floor(Math.random()*(TYPES-1));if(n!==frozen)t=n}
  else if(Math.random()<assist*.12){const p=piece();if(p<4&&foe.arm[p]&&foe.arm[p][0]!==frozen)t=foe.arm[p][0]}
  return t}
function enemyTick(dt){
  em.time+=dt;const LIFT=em.pre?.12:.4,SLIDE=.55,HOLD=.25;  // the band already showed during the wind-up  // was .7/1.1/.5 (Jamil: shorter enemy turns)
  if(em.time<LIFT)drag.d=0;
  else if(em.time<LIFT+SLIDE){const p=(em.time-LIFT)/SLIDE,e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;drag.d=(em.t-em.o)*cell*e}
  else if(!em.done){em.done=true;drag=null;firstStep=true;mvSlide=true;setLine(grid,em.axis,em.i,slide(lineOf(grid,em.axis,em.i),em.o,em.t));hl={axis:em.axis,i:em.i,life:1.2};shake();buzz(60)}
  else if(em.time>=LIFT+SLIDE+HOLD){em=null;state='falling'}
}
// Varro's lackey, Andressa: targets a special gem (bursting a radius-2 area around it); with none on the board she shoots a bottom-row gem.
const LACKEY={name:'Andressa',radius:2,
  aim:["I see it. Hold still.","That one, then.","Steady... steady.","Breathe out. Loose."],
  special:["Pretty bauble. Mine now.","That glitter won't save you.","Trinket. Gone."],
  none:["No baubles to break. This'll do, then.","Nothing worth the arrow. Still."],
  sorry:["Sorry. He needs me.","Forgive me. Hold still.","Not personal. Sorry."],
  // for Isolde (Jamil 4 Dec): Andressa is in Jack and Isolde's hired crew; Kostya is kept safe in the chapel cellar
  cult:{special:["For Isolde. Sorry.","Hold still. I'll make it clean.","Kostya's safe. You're not."],
    none:["Don't make me do this twice.","Kostya would laugh at the pair of us."]}};
/* ---------- Morwen's eldritch blast ----------
   When one of her moves reaches a Third strike, the screen darkens and she screams the spell: a bolt of violet wisps
   streams into your HP bar, every Plus (health) gem on the board withers away, and you lose a third of your base HP
   (not limited by TURN_CAP). A Ward that was up when her move began absorbs the damage (and is spent), even if it already blocked one of her strikes; the gems still go, and she curses it.
   The empty cells refill in place with gems that make no match, so the spell never hands her a cascade. */
// speech bubbles (Jamil 4 Dec): parked beside the foe's head, never over a face. Whole-frame foes share one eye line and face
// size (ONE DISTANCE), so the face ends ~.64 of the figure's width and its top sits ~.2 down; the bubble starts right of that,
// below the HUD's weak/resists row, and long lines grow it downward (.long: a size smaller)
function placeSpeech(b){const t=b.firstChild.textContent||'';b.classList.toggle('long',t.length>90);
  const st=$('stage'),f=document.querySelector('#foe .fig');if(!st||!f||!document.querySelector('.art2'))return;
  const S=st.getBoundingClientRect(),F=f.getBoundingClientRect();if(!F.width)return;const fl=F.left-S.left,ft=F.top-S.top,top=Math.max(82,ft+F.height*.2);
  if(b.id==='speech'){const R=S.width-6,L=Math.min(fl+F.width*.69,R-104);Object.assign(b.style,{left:L+'px',right:'auto',width:(R-L)+'px',top:top+'px'});return}
  if(document.querySelector('#lackey.cameo.on')){b.style.left=b.style.width=b.style.top='';return}
  Object.assign(b.style,{left:'8px',width:Math.max(96,Math.min(S.width*.42,fl+F.width*.33-20))+'px',top:top+'px'})}
function sayText(t){const b=$('speech');b.firstChild.textContent=t;placeSpeech(b);sayT=performance.now();b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(sayHide);sayHide=setTimeout(()=>b.classList.remove('on'),3000)}
function eldritch(){Stat.act('foe','spell: darkness blast');state='spell';L8('#9a72c4',.5,.4,1,1.6,.45);const dark=$('eldritch');dark.classList.add('on');{const f=$('foe').getBoundingClientRect();spellAnim(0,f.left+f.width/2,f.top+f.height*.42,0,9)}sayText(foe.lines.spell[Math.random()*foe.lines.spell.length|0]);Sfx.fx('eldritch')||Sfx.drain();buzz([60,40,60]);
  pop('<span style="color:#c89aff">Darkness blast.</span>','foe');
  setTimeout(()=>{if(state!=='spell')return;Sfx.boom(4);shake();
    const a=$('vbMe').getBoundingClientRect(),f=$('foe').getBoundingClientRect(),n=lowFx?10:22;
    for(let i=0;i<n;i++)wisps.push({sx:f.left+f.width*(.4+.2*Math.random()),sy:f.top+f.height*.4,tx:a.left+a.width/2,ty:a.top+a.height*(.25+.5*Math.random()),t:-i*.025,dur:.6,w:(Math.random()-.5)*140});
    for(let r=0;r<N;r++)for(let c=0;c<N;c++){const g=grid[r][c];if(g&&g.t===GREEN){g.dying=0;g.spell=1;pixels(c+.5,r+.5,['#c89aff','#5e3a8a','#f4e8ff'],8,.7)}}
    setTimeout(()=>{if(state!=='spell')return;const blocked=!!(ward||wardAtTurn);
      if(blocked){ward=0;wardAtTurn=0;renderMe();flash($('vbMe'),'heal');Sfx.clunk();wardFx();pop('<span style="color:#8fc8ff">Blocked.</span><small>My ward swallows the blast</small>','foe');
        setTimeout(()=>{if(state==='spell')sayText(foe.lines.nuisance[0])},500)}
      else{const d=storyD(Math.round(MAXHP/3));hp=Math.max(0,hp-d);renderMe();enemyStrikeFx(d);{const v=$('vbMe').getBoundingClientRect();spellAnim(1,v.left+v.width/2,v.top+v.height/2)}Sfx.hit(true);hitStop=.1;
        const fl=$('hurtflash');fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');pop('<span style="color:#c89aff">Darkness blast -'+d+'</span>','foe')}
      setTimeout(()=>{if(state!=='spell')return;dark.classList.remove('on');
        for(let r=0;r<N;r++)for(let c=0;c<N;c++){const g=grid[r][c];if(!g||!g.spell)continue;  // refill in place, never making a match
          const ok=[1,3,4,5,0].sort(()=>Math.random()-.5).find(t=>{grid[r][c]={t};const m=matchesIn(types(),'all').hit.size;return m===0})??1;
          const ng=gem(ok,c,r);ng.grow=0;grid[r][c]=ng}
        boardDirty=true;setTimeout(()=>{if(state!=='spell')return;state='idle';afterTurn()},500)},blocked?1700:1300)},700)},800)}
function sayL(t){const b=$('lspeech');b.firstChild.textContent=t;placeSpeech(b);b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(b._h);b._h=setTimeout(()=>b.classList.remove('on'),3000)}
// Varro (Jamil): four saved cleave gems on the board and he panics: Andressa shoots one. She can miss (ARCHER_MISS) and hit the gem beside it.
let archerTurn=-1;
function cleaveShot(){const L=savedCleaves(),g=L[Math.floor(Math.random()*L.length)];let r=-1,c=-1;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(grid[y][x]===g){r=y;c=x}
  if(Math.random()<ARCHER_MISS){const nb=[[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>y>=0&&x>=0&&y<N&&x<N&&grid[y][x].t<TYPES);if(nb.length){const[y,x]=nb[Math.floor(Math.random()*nb.length)];return{r:y,c:x,cleaveShot:true,miss:true}}}
  return{r,c,cleaveShot:true,miss:false}}
/* Cameo (Jamil, Dec 2026): THE summon frame. Every summon except Silent appears in this one frame, always the same size and place
   (#lackey.cameo in game.css: left 12px, top 66px under the summon bar, 23.89% of the stage width, an 86x67 portrait window at
   half the foes' pixel size; never over a foe's head). Portraits face right; spells start inside it and fly out of its right
   edge to the board (Cameo.origin). show(canvas,who) swaps the portrait and fades the frame in; hide() fades it out. */
const Cameo={idleT:null,
  show(c,who){const L=$('lackey');L.classList.add('cameo');if(L.dataset.who!==who||!L.firstChild){L.innerHTML='';L.appendChild(c);L.dataset.who=who}
    L.classList.remove('on','pounce','shoot');void L.offsetWidth;L.classList.add('on');const C=L.firstChild;clearInterval(this.idleT);
    if(C&&C.frame){let n=0;C.frame(0);this.idleT=setInterval(()=>{if(L.classList.contains('on'))C.frame((++n)%2)},650)}return C},  // idle and breath, while it waits
  act(i){clearInterval(this.idleT);const C=$('lackey').firstChild;if(C&&C.frame)C.frame(i)},  // 2 wind-up, 3 strike, 4 follow-through
  jolt(){const L=$('lackey');L.classList.remove('pounce');void L.offsetWidth;L.classList.add('pounce')},
  hide(){clearInterval(this.idleT);$('lackey').classList.remove('on','pounce','shoot')},
  origin(){const r=$('lackey').getBoundingClientRect();return{x:r.right-9,y:r.top+r.height/2,rect:r}}};  // where a spell leaves the frame
function runLackey(forced){Stat.act('foe','summon: Andressa'+(forced?' (cleave shot)':''));const cult=foe.key!=='Varro',LL=cult?LACKEY.cult:LACKEY;
  state='lackey';if(forced)say('worry',true);else say(cult&&foe.lines.lackey2?'lackey2':'lackey',true);const L=$('lackey');
  Cameo.show(cameoArt('archer'),'archer');setTimeout(()=>{if(state==='lackey')Cameo.act(2)},1300);  // she waits (idle), draws (1.3 s), and looses with the shot
  pop('<span style="color:#c8a070">'+(forced?'Kostya panics: '+LACKEY.name+'.</span><small>Four cleave gems. He fears what comes':cult?foe.name+' calls '+LACKEY.name+'.</span><small>Kostya\'s archer, shooting for his life':'Kostya calls '+LACKEY.name+'.</span><small>His archer')+'</small>','foe');
  const specials=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const t=grid[r][c].t;if(t>=SP)specials.push({r,c})}
  let tgt=forced;
  if(tgt){}else if(specials.length){tgt={...specials[Math.floor(Math.random()*specials.length)],special:true}}
  else{const row=[];for(let c=0;c<N;c++){const t=grid[N-1][c].t;if(t<SP)row.push(c)}tgt={r:N-1,c:row.length?row[Math.floor(Math.random()*row.length)]:0,special:false}}
  setTimeout(()=>{if(state!=='lackey')return;const Q=tgt.cleaveShot?LACKEY.aim:tgt.special?LL.special:LL.none;sayL(Q[Math.floor(Math.random()*Q.length)])},900);
  setTimeout(()=>{if(state!=='lackey')return;Cameo.act(3);Sfx.snap();  // she looses: no arrow flies (Jamil), the gem just takes the strike
    const br=cv.getBoundingClientRect(),tx=br.left+(tgt.c+.5)*cell,ty=br.top+(tgt.r+.5)*cell;
    setTimeout(()=>{if(state==='lackey')archerHit({tx,ty,tgt,again:!forced&&!cult&&foeHp<foe.hp*ARCHER_AGAIN_AT})},160)},1900);
}
let arrow=null;
// Varro under ARCHER_AGAIN_AT of his HP (Jamil 4 Dec): he begs a second arrow and Andressa, sorry, aims it at my HP bar
function archerAgain(){const L=foe.lines.again;setTimeout(()=>{if(L)sayText(L[Math.floor(Math.random()*L.length)]);Cameo.act(2)},500);
  setTimeout(()=>{sayL(LACKEY.sorry[Math.floor(Math.random()*LACKEY.sorry.length)])},1100);
  setTimeout(()=>{Cameo.act(3);Sfx.snap();hurtMe(ARCHER_DMG,'Arrow, Andressa');setTimeout(()=>Cameo.act(4),250);setTimeout(()=>Cameo.hide(),700)},2000)}
function archerHit(A){fxAnim('strike',A.tx,A.ty);Sfx.hit(false);
  setTimeout(()=>Cameo.act(4),250);if(A.again)archerAgain();else setTimeout(()=>Cameo.hide(),700);const T=A.tgt,cells=[[T.r,T.c]];  // follow-through, then she fades out
  if(T.cleaveShot){const g=grid[T.r][T.c];rings.push({x:A.tx,y:A.ty,t:0});shake('board');buzz([40,30,100]);
    if(!T.miss&&g.t===SP){vanishCleave(g,true);burstFx(A.tx,A.ty,['#ffffff','#eceef2','#c9a24a','#7a5a3a'],40,cell*7);Sfx.clunk(true);
      pop('<span style="color:#c8a070">'+LACKEY.name+' shatters a cleave gem.</span>','foe');setTimeout(()=>say('relief',true),500)}
    else{g.pop=true;g.burst=true;if(g.t<TYPES)burstCell(T.c,T.r,g.t,false,true);burstFx(A.tx,A.ty,['#ffffff','#7a5a3a'],16,cell*4);
      pop('<span style="color:#c8a070">'+LACKEY.name+' misses.</span><small>Her arrow takes the gem beside it</small>','foe');setTimeout(()=>say('missed',true),500)}
    popExtra=0;state='popping';popT=0;return}
  if(T.special){for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(r===T.r&&c===T.c)continue;const t=grid[r][c].t;if(t>=SP)continue;if((r-T.r)**2+(c-T.c)**2<=LACKEY.radius*LACKEY.radius+.01)cells.push([r,c])}
    rings.push({x:A.tx,y:A.ty,t:0});burstFx(A.tx,A.ty,['#ffffff','#ffd166','#c9a24a','#7a5a3a'],50,cell*8);shake('board');bump(T.c+.5,T.r+.5,2.6,2.8);buzz([40,30,100]);
    pop('<span style="color:#c8a070">'+LACKEY.name+' shatters my '+(grid[T.r][T.c].t===SP?'cleave':grid[T.r][T.c].t===CR?'crush':'slingshot')+' gem.</span>','foe')}
  else{burstFx(A.tx,A.ty,['#ffffff','#7a5a3a'],16,cell*4);buzz(40);pop('<span style="color:#c8a070">'+LACKEY.name+'\'s arrow</span><small>Nothing worth aiming at. She takes the bottom row</small>','foe')}
  for(const[r,c]of cells){const g=grid[r][c];g.pop=true;g.burst=true;if(g.t<TYPES)burstCell(c,r,g.t,false,true)}
  popExtra=0;state='popping';popT=0}
/* Morwen's familiar: Silent slides in, hisses, pounces at your HP bar and carries your life back to her as violet wisps.
   Steals foe.steal HP (the ward blocks it; counts toward the per-turn cap) and heals Morwen by what was taken. */
let wisps=[],famT=null;
/* ---------- Poor Jack: Mutt, the vial and poison ----------
   Mutt (his summon) runs in along the bottom of the stage, leaps at your HP bar and bites for foe.bite (16); a ward
   blocks it; it counts toward TURN_CAP; Jack gains nothing from it. On Jack's Third strike he throws a vial of gutter-water
   (throwVial): it tumbles to your HP bar and shatters; you are poisoned for POISON_TURNS (3) of your turns, and no ward
   stops it. Poison (poisonTick) hits for POISON_HIT (10%) of max HP at the end of each of your turns (not free moves). */
let vialQ=false,poison=0;
// Dask's barrage: a flight of arrows rains onto the board (each smashes a gem, no gain for you), and the last of them find
// Dask (Jamil 4 Dec): breaks a cult vial, black tendrils lash my HP bar once (foe.vialDmg), then poison for VIAL_POISON of my turns
let volley=null;
function runVolley(){Stat.act('foe','summon: cult vial');state='lackey';say('lackey',true);buzz(40);
  pop('<span style="color:#b48ae0">'+fn()+' breaks a cult vial.</span>','foe');
  volley={t:0,hurt:false,a:[]};
  Cameo.show(cameoArt('vial'),'vial');setTimeout(()=>{if(volley)Cameo.act(2)},READ*1000-500);setTimeout(()=>{if(volley){Cameo.act(3);Sfx.vial()}},READ*1000-150);setTimeout(()=>{if(volley)Cameo.act(4)},READ*1000+500)}
function volleyTick(dt){const V=volley;V.t+=dt;
  if(!V.hurt&&V.t>=READ+.2){V.hurt=true;hurtMe(foe.vialDmg||8,'Black tendrils');flash($('vbMe'),'hurt');shake();Sfx.hit(false);buzz([30,20,60]);
    const r=$('vbMe').getBoundingClientRect();burstFx(r.left+r.width/2,r.top+r.height/2,['#16101c','#3a2450','#9a6ad0'],lowFx?8:16,r.width*.05);
    poison=Math.max(poison,VIAL_POISON);setTimeout(()=>Sfx.poison(),350);renderMe();pop('<span style="color:#9ab060">Poisoned.</span><small>'+poison+' turns</small>','foe')}
  if(V.hurt&&V.t>READ+1){volley=null;Cameo.hide();popExtra=0;state='popping';popT=0}}
function drawVolley(){for(const a of volley.a){if(a.hit||a.t<0)continue;const k=a.t/VOLLEY_FALL,u=Math.max(2,Math.round(cell/20)),x=Math.round((a.c+.5)*cell+(1-k)*cell*.8),y=Math.round((a.r+.5)*cell-(1-k)*cell*4),L=Math.round(cell*.9);
    if(spOk()){spr(ctx,13,Math.floor(a.t*12)%4,x,y-L/2);continue}
    ctx.fillStyle='#0a080c';ctx.fillRect(x-u*2,y-L-u,u*4,L+u*4);                                     // dark outline so it reads over any gem
    ctx.fillStyle='#7a5634';ctx.fillRect(x-u/2,y-L,u,L);                                                // shaft
    ctx.fillStyle='#e8e0d0';ctx.fillRect(x-u*2,y-L,u,u*3);ctx.fillRect(x+u,y-L,u,u*3);                  // fletching
    ctx.fillStyle='#eceef2';ctx.fillRect(x-u,y,u*2,u*2);ctx.fillRect(x-u/2,y+u*2,u,u)}}                 // head
// Isolde's summon: Jack Lorcan slides in beside her and stabs you, again and again (JACK_STABS blows of foe.stab; a ward stops one)
function runJack(){Stat.act('foe','summon: Jack');state='lackey';say('lackey',true);
  const L=$('lackey');Cameo.show(cameoArt('jack'),'jack');
  pop('<span style="color:#c8a070">'+fn()+' calls Jack.</span><small>A dagger, coming for me</small>','foe');
  setTimeout(()=>{if(state==='lackey')sayL(JACK_LINES[Math.floor(Math.random()*JACK_LINES.length)])},700);
  let n=0;const stab=()=>{if(state!=='lackey')return;L.classList.remove('pounce');void L.offsetWidth;L.classList.add('pounce');
    setTimeout(()=>{if(state!=='lackey')return;hurtMe(foe.stab||7,'Jack stabs!');Sfx.hit(n===JACK_STABS-1);shake();buzz([30,20,60]);
      const r=$('vbMe').getBoundingClientRect();burstFx(r.left+r.width*(.3+.4*Math.random()),r.top+r.height/2,['#ffffff','#c9d0d8'],10,r.width*.04);
      if(++n<JACK_STABS)setTimeout(stab,320);else setTimeout(()=>{L.classList.remove('on','pounce');if(state==='lackey'){state='idle';afterTurn()}},650)},230)};
  setTimeout(stab,Math.max(1400,READ*1000))}
// Aisling's summon: a hellish portal tears open over your board and KNIVES eldritch knives fly from it at your HP bar
// (KNIFE_DMG each; a ward stops one).
let knives=null;
function runPortal(){Stat.act('foe','summon: darkness knives');state='lackey';say('lackey',true);Sfx.fx('portal');buzz(40);
  pop(foe.stones?'<span style="color:#e8a04a">A door to Hell opens</span><small>flaming stones</small>':'<span style="color:#c89aff">'+fn()+' opens a door to somewhere worse</span>','foe');
  knives={t:0,stone:!!foe.stones,a:Array.from({length:foe.stones?STONES:KNIVES},(_,i)=>({t:-READ-i*.16,hit:false,dx:(Math.random()-.5)*1.6}))};
  Cameo.show(cameoArt(foe.stones?'hell':'portal'),'portal');Cameo.act(0);setTimeout(()=>{if(knives)Cameo.act(1)},READ*400);setTimeout(()=>{if(knives)Cameo.act(2)},READ*750);setTimeout(()=>{if(knives)Cameo.act(3)},READ*1000)}  // the door opens in the frame; what comes through flies out of its edge
function knivesTick(dt){const K=knives;K.t+=dt;let one=0;
  for(const a of K.a){a.t+=dt;if(!a.hit&&a.t>=.42){a.hit=true;hurtMe(K.stone?STONE_DMG:KNIFE_DMG,K.stone?'Flaming stone':'Darkness knife');if(!one++)Sfx.hit(false);buzz(20);
    const r=$('vbMe').getBoundingClientRect();if(one===1)spellAnim(K.stone?12:1,r.left+r.width/2,r.top+r.height/2);burstFx(r.left+r.width/2,r.top+r.height*(.3+.4*Math.random()),K.stone?['#e8d08a','#e07a60','#3d3445']:['#cdb4ec','#9a72c4','#ffffff'],8,r.width*.04)}}
  if(K.a.every(a=>a.hit)&&K.t>K.a.length*.16+.4&&!K.closing){K.closing=1;Cameo.act(4);setTimeout(()=>Cameo.hide(),500)}
  if(K.a.every(a=>a.hit)&&K.t>K.a.length*.16+1.3){knives=null;state='idle';afterTurn()}}
// knives / flaming stones fly from the summon frame's edge (the portal is in the frame) to my HP bar, on the fx canvas
function drawKnives(){const K=knives,o=Cameo.origin(),v=$('vbMe').getBoundingClientRect(),tx=v.left+v.width/2,ty=v.top+v.height*.4,u=Math.max(2,Math.round(cell/20));
  for(const a of K.a){if(a.hit||a.t<0)continue;const k=a.t/.42,x=o.x+(tx-o.x)*k+a.dx*cell*.4*Math.sin(k*Math.PI),y=o.y+(ty-o.y)*k-Math.sin(k*Math.PI)*cell*.5;
    if(spOk()){spr(fctx,K.stone?11:10,Math.floor(a.t*16)%6,x,y);continue}
    fctx.fillStyle=K.stone?'#1f1a24':'#0a080c';fctx.fillRect(Math.round(x-u*2),Math.round(y-u*2),u*6,u*4);fctx.fillStyle=K.stone?'#e07a60':'#cdb4ec';fctx.fillRect(Math.round(x-u),Math.round(y-u),u*4,u*2)}}
// Aisling's eldritch freeze: "Be still." One gem kind (never diamonds) can't be picked up this turn; frosted violet on the board.
let frozen=-1,frozenAt=0;
function eldritchFreeze(){const kinds=[1,2,3,4,5].filter(t=>grid.some(row=>row.some(g=>g&&g.t===t))&&hasMove(t));if(!kinds.length)return;frozen=kinds[Math.floor(Math.random()*kinds.length)];frozenAt=performance.now();  // never a kind that would leave you no move
  Stat.note('freeze: '+GEMS[frozen].n);sayText(foe.lines.freeze?foe.lines.freeze[Math.floor(Math.random()*foe.lines.freeze.length)]:'Be still.');Sfx.fx('freeze')||Sfx.drain();buzz([20,30,20]);
  pop('<span style="color:#c89aff">Be still.</span><small>'+GEMS[frozen].n+' gems won\'t answer me this turn</small>','foe');boardDirty=true;
  setTimeout(()=>{if(state==='idle'&&phase==='player')bindBoard()},READ*1000)}
function drawFrozen(){const u=Math.max(1,Math.round(cell/30)),sp=spOk(),f=Math.min(5,Math.floor((performance.now()-frozenAt)/80));for(const row of grid)for(const g of row){if(!g||g.t!==frozen||g.pop)continue;const X=Math.round(g.x*cell),Y=Math.round(g.y*cell);
  if(sp){spr(ctx,17,f,X+cell/2,Y+cell/2);continue}
  ctx.fillStyle='rgba(154,114,196,.32)';ctx.fillRect(X+u*3,Y+u*3,cell-u*6,cell-u*6);ctx.fillStyle='#cdb4ec';  // frost: a violet veil and rime at the corners
  for(const[a,b]of[[3,3],[cell/u-5,3],[3,cell/u-5],[cell/u-5,cell/u-5]]){ctx.fillRect(X+a*u,Y+b*u,u*2,u);ctx.fillRect(X+a*u,Y+b*u,u,u*2)}}}
/* August's finale: he reaches through the screen at the person holding the phone (Jamil). Nothing leaves the phone.
   Motion comes from the device's own sensor (devicemotion: no permission on Android); with no sensor, touches stand in. */
let motion=0,shakeT=0;
let gPrev=null,motionSeen=false;
addEventListener('devicemotion',e=>{  // shake strength: linear acceleration where the phone reports it, else the jolt in gravity-included acceleration
  const a=e.acceleration,g=e.accelerationIncludingGravity;let m=0;
  if(a&&a.x!=null)m=Math.hypot(a.x||0,a.y||0,a.z||0);
  if(g&&g.x!=null){if(gPrev)m=Math.max(m,Math.hypot(g.x-gPrev.x,(g.y||0)-gPrev.y,(g.z||0)-gPrev.z));gPrev={x:g.x,y:g.y||0,z:g.z||0}}
  if(a&&a.x!=null||g&&g.x!=null)motionSeen=true;
  motion=Math.max(motion*.9,m);if(bind&&m>SHAKE_MS2&&performance.now()-shakeT>200){shakeT=performance.now();bindShake(1)}
  if(foe&&foe.fourth&&m>SHAKE_MS2&&performance.now()-shakeT>260&&phase==='player'&&state==='idle'){shakeT=performance.now();const g2=grid.flat().find(q=>q&&q.chained);if(g2)breakChain(g2)}});
// no motion sensor reporting (blocked in the browser's site settings, or none): say how to break free by tapping instead
function noSensorHint(how){setTimeout(()=>{if(!motionSeen)pop('<span style="color:#c4cad2">No motion sensor</span><small>'+how+'</small>','foe')},1200)}

// "Your hands are mine": your swipes are mirrored for one turn; a teal ripple on the board's edges shows it
let mirrorTurn=false,augRisen=false,fourthN=0;
function mirrorHands(){mirrorTurn=true;sayText(foe.lines.mirror[Math.floor(Math.random()*foe.lines.mirror.length)]);pop('<span style="color:#7ff5e1">Your hands are mine</span><small>Every swipe of mine goes the other way this turn</small>','foe');Sfx.drain();buzz([30,60,30])}
function drawMirror(){if(bfx4Ok()){const z=cell/30,w=BFT*z,f=Math.floor(performance.now()/125)%6;  // the edge turns to silvered glass, a glint sliding round
    const T=7,S=(r,sx,sy,sw,sh,dx,dy)=>ctx.drawImage(BFX4,f*BFT+sx,r*BFT+sy,sw,sh,Math.round(dx),Math.round(dy),Math.round(sw*z),Math.round(sh*z));ctx.imageSmoothingEnabled=false;  // Jamil 4 Dec: only the band's outer 7 rows, so the glass hugs the edge and leaves the gems clear
    for(let x=0;x<size;x+=w){S(0,0,16,BFT,T,x,0);S(0,0,33-T,BFT,T,x,size-T*z)}
    for(let y=0;y<size;y+=w){S(1,16,0,T,BFT,0,y);S(1,32-T,0,T,BFT,size-T*z,y)}return}
  const k=.5+.5*Math.sin(performance.now()/260),u=Math.max(2,Math.round(cell/16));ctx.fillStyle=`rgba(127,245,225,${(.25+.3*k).toFixed(2)})`;
  ctx.fillRect(0,0,size,u);ctx.fillRect(0,size-u,size,u);ctx.fillRect(0,0,u,size);ctx.fillRect(size-u,0,u,size)}
// Chains: CHAINS gems bound in iron; shake the phone to snap them one by one (each shake buzzes harder), or tap one three times
function bindChains(){Stat.act('foe','fourth wall: chains');state='lackey';const ks=grid.flat().filter(g=>g&&g.t<TYPES&&!g.chained);
  for(let i=ks.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ks[i],ks[j]]=[ks[j],ks[i]]}ks.slice(0,CHAINS).forEach((g,i)=>{g.chained=1;g.taps=0;g.chainAt=performance.now()+i*140});
  sayText(foe.lines.chains[Math.floor(Math.random()*foe.lines.chains.length)]);pop('<span style="color:#c4cad2">Chains.</span><small>Shake the phone to break them</small>','foe');noSensorHint('Tap a chained gem three times to break it');
  Sfx.anvil();shake('board',true);buzz([60,40,60]);boardDirty=true;setTimeout(()=>{if(state==='lackey'){state='idle';afterTurn()}},1200)}
let chainsBroken=0;
function breakChain(g){g.chained=0;chainsBroken++;const br=cv.getBoundingClientRect();burstFx(br.left+(g.x+.5)*cell,br.top+(g.y+.5)*cell,['#c4cad2','#6e7684','#ffffff'],12,cell*3);
  bump(g.x+.5,g.y+.5,1.4,2);Sfx.crush(false);buzz(Array.from({length:Math.min(5,chainsBroken%6+1)},()=>40));boardDirty=true}
function drawRubble(){if(!grid)return;const u=Math.max(1,Math.round(cell/30)),k=Math.round(cell/u);for(const row of grid)for(const g of row){if(!g||!g.rubble||g.pop)continue;
  const X=Math.round((g.x+(g.jx||0))*cell),Y=Math.round((g.y+(g.jy||0))*cell),R=(c,a,b,w,h)=>{ctx.fillStyle=c;ctx.fillRect(X+a*u,Y+b*u,w*u,h*u)};
  R('#0a080c',2,2,k-4,k-4);R('#2e3240',3,3,k-6,k-6);R('#4a505e',4,4,k-9,k-9);R('#6e7684',4,4,k-9,2);R('#6e7684',4,4,2,k-9);   // a slab of broken stone over the gem
  R('#1c1e26',Math.round(k*.3),5,2,Math.round(k*.35));R('#1c1e26',Math.round(k*.3),Math.round(k*.35)+4,Math.round(k*.3),2);R('#1c1e26',Math.round(k*.6),Math.round(k*.38)+4,2,Math.round(k*.4)-4);
  R('#9aa2ae',Math.round(k*.62),6,3,2);R('#1c1e26',k-9,k-9,4,4)}}
function drawChains(){if(!grid)return;const u=Math.max(1,Math.round(cell/30));for(const row of grid)for(const g of row){if(!g||!g.chained||g.pop)continue;const X=Math.round((g.x+(g.jx||0))*cell),Y=Math.round((g.y+(g.jy||0))*cell);
  const age=performance.now()-(g.chainAt||0);if(age<0)continue;
  if(bfxOk()&&age<6*75){const w=BFT*cell/30;bfx(ctx,5,Math.floor(age/75),X+cell/2-w/2,Y+cell/2-w/2);continue}  // the chain lashes in (board_fx row 5), then settles
  if(spOk()){spr(ctx,18,Math.min(5,Math.floor((age-(bfxOk()?450:0))/90)),X+cell/2,Y+cell/2);continue}
  for(const[a,b,dx,dy]of[[2,2,1,1],[cell/u-7,2,-1,1]])for(let k=0;k<cell/u-7;k+=5){const lx=X+(a+dx*k)*u,ly=Y+(b+dy*k)*u;ctx.fillStyle='#0a080c';ctx.fillRect(lx-u,ly-u,u*7,u*7);  // heavy iron links, outlined
    ctx.fillStyle=k%10?'#6e7684':'#c4cad2';ctx.fillRect(lx,ly,u*5,u*5);ctx.fillStyle='#1c1e26';ctx.fillRect(lx+u*2,ly+u*2,u,u);ctx.fillStyle='#eceef2';ctx.fillRect(lx,ly,u*2,u)}}}
// "Don't move." A countdown: if the phone moves (or you touch the screen), he lands a heavy blow; stay still and he overreaches
let stillT=null;
function drawStill(){if(!stillT||!bfx4Ok())return;const S=stillT,w=BFT*cell/30,T=S.t+READ,f=T<.45?Math.min(2,Math.floor(T/.15)):3+Math.floor(T*2.5)%3;
  bfx(ctx,2,f,size/2-w/2,size/2-w/2,false,BFX4)}  // a gold eye opens over the board and watches
function holdStill(){Stat.act('foe','fourth wall: hold still');state='lackey';motion=0;stillT={t:-READ,moved:false};sayText(foe.lines.still[Math.floor(Math.random()*foe.lines.still.length)]);
  pop('<span style="color:#ff9ad5">Be still.</span><small>Hold the phone still</small>','foe');Sfx.drain();buzz(200)}
addEventListener('pointerdown',()=>{if(stillT)stillT.moved=true},true);
function stillTick(dt){const S=stillT,L=STILL_SECS;S.t+=dt;if(S.t<0){motion=0;return}  // reading time first
  if(S.t>.35&&motion>STILL_MS2)S.moved=true;motion*=Math.exp(-dt*4);  // a short grace as the countdown appears
  const n=Math.ceil(L-S.t);if(n!==S.n&&n>0){S.n=n;strikeBanner(String(n),.9);Sfx.clunk(true);buzz(30)}
  if(S.moved||S.t>=L){stillT=null;if(S.moved){hurtMe(foe.big,'You moved');shake('board',true);sayText('I told you.')}
    else{const d=STILL_COUNTER;foeHp=Math.max(1,foeHp-d);strikeFx(d,undefined,1);renderFoe();pop('<span style="color:#7ff5e1">'+foe.name+' overreaches.</span><small>My stillness opens a gap −'+d+'</small>');sayText('...Clever.')}
    setTimeout(()=>{if(state==='lackey'){state='idle';afterTurn()}},700)}}
// his twist: the first time he falls, he gets up (he has died before; nothing changed)
function augustRises(){augRisen=true;finaleHit=finaleShown=false;lastHeld=false;state='spell';Stat.note('August rises');hitStop=0;
  sayText(foe.lines.rise[0]);pop('<span style="color:#7ff5e1">'+foe.name+' rises.</span><small>'+foe.name+' has died before. Nothing changed.</small>','foe');
  sparks(3);Sfx.boom(4);Sfx.drain();shake('foe',true);buzz([100,60,100,60,300]);
  setTimeout(()=>{foeHp=Math.round(foe.hp*RISE_HP);renderFoe();flinch();setTimeout(()=>{if(state==='spell'){state='idle';afterTurn()}},900)},1400)}
// Zabulon beaten (Jamil 5 Dec): he rises whole a second time, then August, repentant, smites him for SMITE_PART of it (augreturn.js)
function zabRises(){zabSaved=true;finaleHit=finaleShown=false;lastHeld=false;state='spell';Stat.note('Zabulon draws from the black again, '+Math.round(ZAB_RISE*100)+'% HP');hitStop=0;
  const L=foe.lines.rise;if(L)sayText(L[0]);pop('<span style="color:#ff4d5e">'+foe.name+' draws from the black.</span><small>Again.</small>','foe');
  sparks(3);shake('foe',true);buzz([100,60,300]);
  setTimeout(()=>{foeHp=Math.round(foe.hp*ZAB_RISE);Sfx.boom(3);renderFoe();flinch();const b=cv.getBoundingClientRect();spellAnim(9,b.left+b.width/2,b.top+b.height/2,0,10);
    setTimeout(()=>{const go=()=>AugReturn.smite(smiteHit,()=>{if(state==='spell'){state='idle';afterTurn()}});if(augLit)go();else{augLit=true;AugReturn.light(go)}},1800)},1400)}
function smiteHit(){const d=Math.min(foeHp-1,Math.round(foe.hp*SMITE_PART));foeHp-=d;Stat.note('August smites: -'+d);finalBlow();sparks(3);HD.moment();
  floats.push({s:'-'+d,x:N/2,y:N*.25,life:2,col:'#ffe9a8'});renderFoe();flinch();
  pop('<span style="color:#ffe9a8">Augustine smites '+foe.name+'.</span>','foe');setTimeout(()=>{const l=foe.lines.smitten;if(l)sayText(l[0])},900)}
// Aisling's "Be still" also wraps the whole board in chains (Jamil): shake the phone BIND_SHAKES times within BIND_SECS
// (taps on the board count half, for phones without a motion sensor). Fail and they tighten, then snap off into your HP.
let bind=null;
function bindBoard(){Stat.act('foe','Be still: chains');bind={t:-READ,n:0,fail:0,done:0};state='bind';motion=0;Sfx.anvil();shake('board',true);buzz([80,40,80]);
  pop('<span style="color:#c4cad2">Bound.</span><small>Shake the phone to break free</small>','foe');noSensorHint('Tap the board fast to break free')}
function bindShake(k){const B=bind;if(!B||B.fail||B.done)return;B.n+=k;Sfx.crush(false);bump(Math.random()*N,Math.random()*N,1.2,3);buzz(Array.from({length:Math.ceil(B.n)},()=>35));
  if(B.n>=BIND_SHAKES){B.done=B.t;const br=cv.getBoundingClientRect();burstFx(br.left+br.width/2,br.top+br.height/2,['#c4cad2','#6e7684','#ffffff'],40,cell*8);Sfx.boom(2);pop('<span style="color:#7ff5e1">Free.</span>')}}
function bindTick(dt){const B=bind;B.t+=dt;const n=Math.ceil(BIND_SECS-B.t);
  if(!B.done&&!B.fail){if(n!==B.c&&n>0){B.c=n;strikeBanner(String(n),.9);Sfx.clunk(true)}if(B.t>=BIND_SECS){B.fail=B.t;Sfx.anvil();shake('board',true);buzz([60,30,60,30,200])}}  // they tighten
  if(B.done&&B.t-B.done>.5){bind=null;state='idle'}
  if(B.fail&&B.t-B.fail>.7){const br=cv.getBoundingClientRect();burstFx(br.left+br.width/2,br.top+br.height/2,['#c4cad2','#6e7684','#ffffff'],40,cell*8);
    bind=null;state='idle';hurtMe(BIND_DMG,'The chains snap tight',true);shake('board',true)}}  // they snap off into you
// real chain: alternating links along a diagonal, one seen face-on (an oval ring with its hole), the next edge-on (a
// short thick bar), in whole pixels with a dark drop shadow; four chains criss-cross the board (Jamil)
const RING=['.##....','#..#...','#...#..','.#...#.','..#...#','...#..#','....##.'],BAR=['##...','.##..','..##.','...##'];
function chainLine(x0,y0,dir,len,u){  // dir 1: down-right, -1: down-left
  const put=(pat,x,y,col)=>{for(let r=0;r<pat.length;r++)for(let c=0;c<pat[r].length;c++)if(pat[r][c]==='#'){ctx.fillStyle=col(r,c);ctx.fillRect(Math.round(x+(dir>0?c:-c)*u),Math.round(y+r*u),u,u)}};
  for(let k=0,t=0;t<len;k++){const x=x0+dir*t,y=y0+t,ring=k%2===0,pat=ring?RING:BAR;
    put(pat,x+u,y+u,()=>'#0a080c');put(pat,x,y,(r,c)=>r+c<4?'#c4cad2':r+c>8?'#4a505e':'#8a929e');t+=(ring?5:3)*u}}
function drawBind(){const B=bind;if(B.done)return;const u=Math.max(2,Math.round(cell/10)),tight=B.fail?Math.min(1,(B.t-B.fail)/.6):0,o=size*.26*(1-tight*.6);
  if(bfx2Ok()){const w=BFT*cell/30,T=B.t+READ,f=T<.3?Math.floor(T/.1):3+Math.floor(T*4)%3;fxBusyUntil=performance.now()+100;  // painted chains whip in, snap taut, rattle
    for(const off of[-o,o])for(let i=0;i*w<size+Math.abs(off);i++){bfx(ctx,6,f,off+i*w,i*w,true,BFX2);bfx(ctx,6,f,size+off-(i+1)*w,i*w,false,BFX2)}}
  else for(const off of[-o,o]){chainLine(off,0,1,size-Math.abs(off)*0,u);chainLine(size+off,0,-1,size,u)}  // four chains, two each way, drawn inward as they tighten
  const cracks=Math.floor(B.n);ctx.fillStyle='#eceef2';for(let i=0;i<cracks;i++){const cx=size*(.3+.2*i),cy=size*.5;ctx.fillRect(cx-u,cy-u*3,u*2,u*6)}}
// Captain Oren's black powder (Jamil): a bomb lands on the board, its fuse fizzes, and it blows out the 3x3 around it and
// hurts you (BOMB_DMG; a ward stops the hurt, not the blast)
let diaFly=null,clubS=null,smashDone=false;
// Kell's summon (Jamil 2 Dec): every Diamond on the board tears loose and flies at my HP bar, DIA_FLY_DMG each (no Diamonds: a plain power blow)
function runDiamonds(){const gs=grid.flat().filter(g=>g&&g.t===0&&!g.pop);if(!gs.length)return false;
  Stat.act('foe','summon: diamonds fly');state='lackey';say('lackey',true);Sfx.fx('portal')||Sfx.drain();buzz(40);
  pop('<span style="color:#cdb4ec">The Diamonds tear loose</span><small>and fly at me</small>','foe');
  for(let i=gs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[gs[i],gs[j]]=[gs[j],gs[i]]}
  diaFly={t:-READ,a:gs.map((g,i)=>({g,d:i*.09,x0:g.x,y0:g.y,dx:Math.random()-.5,hit:false}))};boardDirty=true;return true}
function diaTick(dt){const D=diaFly;D.t+=dt;let one=0;
  for(const a of D.a){const k=D.t-a.d;if(k>0&&!a.g.pop){a.g.pop=true;a.g.burst=true;boardDirty=true}  // it lifts off: the cell empties for the refill
    if(!a.hit&&k>=DIA_FLY_T){a.hit=true;hurtMe(DIA_FLY_DMG,'Diamond');if(!one++)Sfx.hit(false);buzz(12);const r=$('vbMe').getBoundingClientRect();burstFx(r.left+r.width/2,r.top+r.height*(.3+.4*Math.random()),['#ffffff','#cdb4ec','#9a72c4'],6,r.width*.04)}}
  if(D.a.every(a=>a.hit)&&D.t>D.a[D.a.length-1].d+DIA_FLY_T+.35){diaFly=null;popExtra=0;state='popping';popT=0}}
function drawDiaFly(){const D=diaFly,br=cv.getBoundingClientRect(),v=$('vbMe').getBoundingClientRect(),tx=v.left+v.width/2,ty=v.top+v.height*.4,s=Math.round(cell*.72),img=sprites[0];if(!img)return;
  for(const a of D.a){const k=(D.t-a.d)/DIA_FLY_T;if(a.hit||k<=0)continue;const x0=br.left+(a.x0+.5)*cell,y0=br.top+(a.y0+.5)*cell,e=k*k,
    x=x0+(tx-x0)*e+a.dx*cell*Math.sin(k*Math.PI),y=y0+(ty-y0)*e-Math.sin(k*Math.PI)*cell*.9;fctx.drawImage(img,Math.round(x-s/2),Math.round(y-s/2),s,s)}}
// Kell's club: now and then it comes down on a 3x3 of the board; the gems are simply gone, no damage, no gain for either side
function clubSmash(){Stat.act('foe','club smash');state='spell';const L=foe.lines.smash;if(L)sayText(L[Math.floor(Math.random()*L.length)]);
  clubS={r:1+Math.floor(Math.random()*(N-2)),c:1+Math.floor(Math.random()*(N-2)),t:-READ*.8};pop('<span style="color:#c8a070">'+foe.name+' raises his club.</span>','foe');boardDirty=true}
// Keller's "go away" (Jamil 4 Dec): he doesn't want to fight; he shoves one row a cell sideways (the end gem wraps in from the
// other edge). Never into a match, so it does no damage and gives no one anything: it only scrambles the row you were reading.
function boardShove(){const opts=[];for(let i=0;i<N;i++)for(const d of[1,-1]){const row=grid[i].slice();if(row.some(g=>!g))continue;
    const nr=d>0?[row[N-1],...row.slice(0,N-1)]:[...row.slice(1),row[0]],T=types();T[i]=nr.map(g=>g.rubble?50:g.t);if(!matchesIn(T,'all').hit.size)opts.push({i,d,nr})}
  if(!opts.length)return false;const o=opts[Math.floor(Math.random()*opts.length)];Stat.act('foe','shove');state='spell';
  const L=foe.lines.shove;if(L)sayText(L[Math.floor(Math.random()*L.length)]);pop('<span style="color:#c8a070">'+foe.name+' shoves the board.</span>','foe');
  setTimeout(()=>{if(state!=='spell')return;grid[o.i]=o.nr;const w=o.d>0?o.nr[0]:o.nr[N-1];w.x=o.d>0?-1:N;  // the wrapped gem slides in from the far edge
    Pose.strike&&Pose.strike();Sfx.nudge&&Sfx.nudge();Sfx.clunk(true);shake('board');buzz([40,20,40]);boardDirty=true;
    setTimeout(()=>{if(state!=='spell')return;state='idle';afterTurn()},550)},READ*700);return true}
function smashTick(dt){const S=clubS;S.t+=dt;fxBusyUntil=performance.now()+100;
  if(!S.boom&&S.t>=0){S.boom=true;const br=cv.getBoundingClientRect(),x=br.left+(S.c+.5)*cell,y=br.top+(S.r+.5)*cell;
    for(let r=S.r-1;r<=S.r+1;r++)for(let c=S.c-1;c<=S.c+1;c++){const g=grid[r][c];if(g&&g.t===SP){vanishCleave(g,true);continue}if(!g||g.t>=SP)continue;g.pop=true;g.burst=true;if(g.t<TYPES)burstCell(c,r,g.t,false,true)}
    Pose.strike&&Pose.strike();rings.push({x,y,t:0});burstFx(x,y,['#c8a070','#6e4a30','#4a4e58','#e8d8b0'],36,cell*5);Sfx.boom(3);shake('board',true);bump(S.c+.5,S.r+.5,3,3);buzz([70,30,110])}
  if(S.boom&&S.t>.3){clubS=null;popExtra=0;state='popping';popT=0}}
function drawSmash(){const S=clubS;if(S.boom)return;const u=Math.max(2,Math.round(cell/14));ctx.globalAlpha=.4+.25*Math.sin((S.t+3)*9);ctx.strokeStyle='#c8a070';ctx.lineWidth=u;ctx.setLineDash([u*2,u*2]);
  ctx.strokeRect((S.c-1+.06)*cell,(S.r-1+.06)*cell,cell*2.88,cell*2.88);ctx.setLineDash([]);ctx.globalAlpha=1}
let bomb=null,bombDone=false,crackDone=false,tideDone=false,zabN=0;
// Jack Lorcan (Jamil): his war pick comes down on the board and CRACK_N gems in one column turn to rubble: they can't be picked
// up or matched, and crumble when a gem beside them is cleared (or a blast catches them)
function crackColumn(){Stat.act('foe','war pick: rubble');state='spell';const L=foe.lines.crack;if(L)sayText(L[Math.floor(Math.random()*L.length)]);
  pop('<span style="color:#c4cad2">'+foe.name+' swings the war pick.</span><small>Rubble. It crumbles when a gem beside it goes</small>','foe');
  setTimeout(()=>{if(state!=='spell')return;const cols=[...Array(N).keys()].sort(()=>Math.random()-.5);
    for(const c of cols){const r0=N-CRACK_N-Math.floor(Math.random()*3),run=[];for(let r=r0;r<r0+CRACK_N;r++)if(grid[r][c]&&grid[r][c].t<TYPES&&!grid[r][c].rubble)run.push(grid[r][c]);
      if(run.length<CRACK_N-1)continue;for(const g of run){g.rubble=true;g.wig=0}const br=cv.getBoundingClientRect();run.forEach((g,i)=>bfxPlay(5,br.left+(g.x+.5)*cell,br.top+(g.y+.5)*cell,i*.08,14,BFX2));
      burstFx(br.left+(c+.5)*cell,br.top+(r0+CRACK_N/2)*cell,['#9aa2ae','#6e7684','#4a505e','#ffffff'],30,cell*6);break}
    Sfx.crush(true);Sfx.fx('rubble');shake('board',true);buzz([60,30,120]);boardDirty=true;setTimeout(()=>{if(state==='spell'){state='idle';afterTurn()}},700)},READ*1000)}
function throwBomb(){Stat.act('foe','black powder bomb');state='spell';const L=foe.lines.bomb;if(L)sayText(L[Math.floor(Math.random()*L.length)]);
  const S=savedCleaves(),tg=S.length?S[Math.floor(Math.random()*S.length)]:null,cl=v=>Math.max(1,Math.min(N-2,v));  // aims at a saved cleave gem
  const r=tg?cl(tg.y):1+Math.floor(Math.random()*(N-2)),c=tg?cl(tg.x):1+Math.floor(Math.random()*(N-2));setTimeout(()=>{if(state==='spell')bomb={r,c,t:0}},READ*1000);pop('<span style="color:#e8a040">'+fn()+' throws black powder.</span>','foe');Sfx.snap()}
function bombTick(dt){const B=bomb;B.t+=dt;
  if(!B.boom&&B.t>=BOMB_FALL+BOMB_FUSE){B.boom=true;const br=cv.getBoundingClientRect(),cells=[];
    for(let r=B.r-1;r<=B.r+1;r++)for(let c=B.c-1;c<=B.c+1;c++){const g=grid[r][c];if(g&&g.t===SP){vanishCleave(g,true);continue}if(!g||g.t>=SP)continue;g.pop=true;g.burst=true;if(g.t<TYPES)burstCell(c,r,g.t,false,true);cells.push(g)}
    rings.push({x:br.left+(B.c+.5)*cell,y:br.top+(B.r+.5)*cell,t:0});burstFx(br.left+(B.c+.5)*cell,br.top+(B.r+.5)*cell,['#ffffff','#ffd166','#e8a040','#4a4e58'],50,cell*8);
    {const x=br.left+(B.c+.5)*cell,y=br.top+(B.r+.5)*cell;bfxPlay(4,x,y,0,12,BFX2);if(!lowFx)for(const[dx,dy,d]of[[-1,-1,.05],[1,1,.08],[1,-1,.11],[-1,1,.14]])bfxPlay(4,x+dx*cell*.8,y+dy*cell*.8,d,13,BFX2)}  // fireball, then smaller blooms round it
    Sfx.boom(4);shake('board',true);bump(B.c+.5,B.r+.5,3,3.5);buzz([80,40,160]);hurtMe(BOMB_DMG,'Black powder')}
  if(B.boom&&B.t>BOMB_FALL+BOMB_FUSE+.25){bomb=null;popExtra=0;state='popping';popT=0}}
function drawBomb(){const B=bomb;if(B.boom)return;const u=Math.max(2,Math.round(cell/14)),k=Math.min(1,B.t/BOMB_FALL),cx=Math.round((B.c+.5)*cell),cy=Math.round((B.r+.5)*cell-(1-k*k)*cell*3),x=Math.round(cx/u)*u,y=Math.round(cy/u)*u;
  // A falling iron powder keg: pixel-stepped silhouette, brass hoops, rivets and a little skull stamp.
  ctx.fillStyle='rgba(5,7,12,.58)';ctx.fillRect((B.c+.22)*cell,(B.r+.42)*cell,cell*.56,u*2);
  if(k>.18){ctx.globalAlpha=.35+.2*Math.sin(B.t*5);ctx.strokeStyle='#c9a24a';ctx.lineWidth=u;ctx.setLineDash([u*2,u*2]);ctx.strokeRect((B.c+.1)*cell,(B.r+.1)*cell,cell*.8,cell*.8);ctx.setLineDash([]);ctx.globalAlpha=1}
  ctx.fillStyle='#09090e';for(let row=0;row<6;row++){const a=row===0||row===5?-4:row===1||row===4?-5:-6,w=-2*a;ctx.fillRect(x+a*u,y+(row-3)*u,w*u,u)}  // stepped outer shell
  ctx.fillStyle='#30313a';ctx.fillRect(x-4*u,y-2*u,8*u,4*u);ctx.fillRect(x-5*u,y-u,10*u,2*u);ctx.fillStyle='#5a5360';ctx.fillRect(x-3*u,y-2*u,6*u,u);ctx.fillRect(x-4*u,y-u,2*u,u);
  ctx.fillStyle='#9b7537';ctx.fillRect(x-5*u,y-3*u,10*u,u);ctx.fillRect(x-6*u,y+2*u,12*u,u);ctx.fillStyle='#e8d08a';ctx.fillRect(x-4*u,y-3*u,2*u,u);ctx.fillRect(x+2*u,y+2*u,3*u,u);
  ctx.fillStyle='#17151d';ctx.fillRect(x-3*u,y-u,6*u,3*u);ctx.fillStyle='#d4c6a0';ctx.fillRect(x-2*u,y-u,4*u,u);ctx.fillRect(x-3*u,y,2*u,u);ctx.fillRect(x+u,y,2*u,u);ctx.fillRect(x-u,y+u,2*u,u);ctx.fillRect(x-2*u,y+2*u,4*u,u);ctx.fillStyle='#0a080c';ctx.fillRect(x-2*u,y, u,u);ctx.fillRect(x+u,y,u,u);  // skull-and-crossbones maker's mark
  ctx.fillStyle='#6b4e1e';ctx.fillRect(x+3*u,y-5*u,2*u,3*u);ctx.fillStyle='#9aa2ae';ctx.fillRect(x+2*u,y-6*u,3*u,u);ctx.fillStyle='#e8d08a';ctx.fillRect(x+4*u,y-6*u,u,u);
  if(k>=1){const spark=.5+.5*Math.sin(B.t*5);ctx.fillStyle=spark>.5?'#fff2c4':'#e8a040';ctx.fillRect(x+2*u,y-8*u,2*u,2*u);ctx.fillStyle='#e8a040';ctx.fillRect(x+5*u,y-7*u,u,u);if(spark>.72){ctx.fillStyle='rgba(232,160,64,.35)';ctx.fillRect(x+u,y-10*u,4*u,2*u)}}}
// Oren's summon, the cold wind off the sea (Jamil): WIND_N random gems are blown off the board sideways, and it hurts you
let wind=null;
// Miguel's henchmen (Jamil 3 Dec): his men are his damage, since his own matches go for heals; HENCH_HITS blows of HENCH_DMG from the frame
function runHenchmen(){Stat.act('foe','summon: henchmen');state='lackey';say('lackey',true);buzz([30,40,30]);Cameo.show(cameoArt('soldiers'),'soldiers');
  pop('<span style="color:#c8a070">His men fall on me</span><small>Cultists from the fort</small>','foe');
  setTimeout(()=>{if(state!=='lackey')return;Cameo.act(2);
    for(let i=0;i<HENCH_HITS;i++)setTimeout(()=>{if(state!=='lackey')return;Cameo.act(3);Cameo.jolt();hurtMe(HENCH_DMG,'His men strike');Sfx.hit(false);buzz([20,30])},300+i*320);
    setTimeout(()=>{Cameo.act(4);setTimeout(()=>Cameo.hide(),450);setTimeout(()=>{if(state!=='lackey')return;state='idle';afterTurn()},700)},300+HENCH_HITS*320+200)},READ*1000-300)}
// Miguel's riposte: each chalice you fire, his rapier answers (Jamil)
function riposte(){if(!foe||!foe.riposte||foeHp<=0)return;setTimeout(()=>{if(state==='over')return;const L=foe.lines.riposte;if(L)sayText(L[Math.floor(Math.random()*L.length)]);hurtMe(RIPOSTE_DMG,'Riposte',true);Pose.strike&&Pose.strike();Sfx.hit(false);buzz([20,20,40])},350)}
function runWind(){Stat.act('foe','summon: cold wind');state='lackey';say('lackey',true);Sfx.fx('wind')||Sfx.hiss();buzz([30,30,30,30,60]);
  pop('<span style="color:#b0d0f8">A cold wind off the sea</span>','foe');const ks=grid.flat().filter(g=>g&&g.t<SP);
  for(let i=ks.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ks[i],ks[j]]=[ks[j],ks[i]]}
  wind={t:-READ,g:ks.slice(0,WIND_N).map((g,i)=>({g,d:.15+i*.07})),hurt:false}}
// the painted gust (board_fx row 3): bands of seamless tiles scrolling left to right at two speeds for depth, fading in
// before the gems go and out as the last one leaves; each gem tears loose in a spray burst (row 4)
function drawWindArt(){const W=wind,w=BFT*cell/30,a=Math.min(1,(W.t+READ)/.5)*(W.g.every(o=>o.g.pop)?Math.max(0,1-(W.t-1)/.4):1);if(a<=0)return;
  const B=lowFx?[[.22,5.5],[.68,4]]:[[.14,6],[.42,4.2],[.7,6.5],[.92,4.6]];ctx.globalAlpha=a*.9;
  B.forEach(([fy,sp],i)=>{const y=Math.round(size*fy-w/2+Math.sin(W.t*2+i)*cell*.12),off=((W.t+READ)*sp*cell+i*w*.37)%w,f=Math.floor((W.t+READ)*10+i*2)%6;
    for(let x=-w+off;x<size;x+=w)bfx(ctx,3,f,x,y)});ctx.globalAlpha=1}
function windTick(dt){const W=wind;W.t+=dt;for(const o of W.g){const k=W.t-o.d;
    if(k>0&&!o.spray&&!o.g.pop){o.spray=1;const br=cv.getBoundingClientRect();bfxPlay(4,br.left+(o.g.x+.9)*cell,br.top+(o.g.y+.5)*cell,0,16)}
    if(k>0&&!o.g.pop){o.g.jx=k*k*14;o.g.jy=-k*1.2;if(o.g.jx>N){o.g.pop=true;o.g.burst=true;o.g.jx=0;o.g.jy=0}}}
  if(!W.hurt&&W.t>.6){W.hurt=true;hurtMe(foe.windDmg||WIND_DMG,'Cold wind');flash($('vbMe'),'hurt')}
  if(W.g.every(o=>o.g.pop)&&W.t>1.4){wind=null;popExtra=0;state='popping';popT=0}}
function drawWind(){if(bfxOk())return drawWindArt();const W=wind,u=Math.max(2,Math.round(cell/16)),bands=lowFx?3:5;
  // Layered, curling sea gusts: deep slate shadows under pale salt spray, sweeping across the gems.
  for(let i=0;i<bands;i++){const base=size*(.12+i*.17)+Math.sin(W.t*2+i)*cell*.18,shift=((W.t*cell*1.8+i*cell*.72)%(size+cell*2))-cell;
    for(let layer=0;layer<2;layer++){ctx.beginPath();for(let p=0;p<=6;p++){const x=-cell+size*p/6+shift*.18,y=base+Math.sin(p*1.45+W.t*2.7+i*.8+layer*.3)*cell*(.28+layer*.08)+(layer?u*2:0);if(!p)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
      ctx.globalAlpha=layer?.62:.78;ctx.strokeStyle=layer?'#d8e8df':'#263b50';ctx.lineWidth=layer?u:cell*.13;ctx.lineCap='square';ctx.stroke()}}
  ctx.globalAlpha=1;ctx.lineCap='butt';
  const flecks=lowFx?4:9;for(let i=0;i<flecks;i++){const x=((W.t*cell*3+i*cell*1.31)%(size+cell))-cell*.5,y=((i*47+Math.sin(W.t*3+i)*cell*.4)%size),s=(i%3+1)*u;ctx.fillStyle=i%3?'#b9d6dc':'#e8d08a';ctx.globalAlpha=.45+(i%2)*.2;ctx.fillRect(Math.round(x),Math.round(y),s,u);ctx.fillRect(Math.round(x+s),Math.round(y-u),u,s)}ctx.globalAlpha=1}
// Harrow's summon (Jamil 4 Dec): he hurls a tavern stool (Cameo 'stool'), one hit of STOOL_DMG at my HP bar
function runWristKnife(){Stat.act('foe','summon: thrown stool');state='lackey';say('lackey',true);buzz(40);
  pop('<span style="color:#c8a070">'+fn()+' grabs a stool.</span>','foe');Cameo.show(cameoArt('stool'),'stool');
  setTimeout(()=>{if(state==='lackey')Cameo.act(1)},READ*500);setTimeout(()=>{if(state==='lackey')Cameo.act(2)},READ*1000-150);
  setTimeout(()=>{if(state!=='lackey')return;Cameo.act(3);hurtMe(STOOL_DMG,'Thrown stool');Sfx.hit(true);shake();buzz([30,20,60]);
    const r=$('vbMe').getBoundingClientRect();burstFx(r.left+r.width/2,r.top+r.height/2,['#c8a070','#7a5634','#4a3020'],lowFx?8:14,r.width*.05);
    setTimeout(()=>Cameo.act(4),250);setTimeout(()=>{Cameo.hide();if(state==='lackey'){state='idle';afterTurn()}},800)},READ*1000+150)}
function runMutt(){Stat.act('foe','summon: Mutt');state='lackey';say('lackey',true);Sfx.bark();pop('<span style="color:#c8a070">'+(foe.dogs?'The dogs are loosed.':fn()+' sets Mutt on me.')+'</span>','foe');
  const bite=()=>{if(state!=='lackey')return;Sfx.bark();buzz([30,20,60]);shake();
      if(ward){ward=0;renderMe();wardFx();pop('<span style="color:#8fc8ff">Blocked.</span><small>'+(foe.dogs?'The dogs\' teeth find only my ward':'Mutt\'s teeth find only my ward')+'</small>','foe');flash($('vbMe'),'heal');Sfx.clunk();return}
      const d=Math.max(0,Math.min(foeD(foe.bite||16),TURN_CAP-turnDmg,hp));turnDmg+=d;hp-=d;renderMe();flash($('vbMe'),'hurt');Sfx.hit(d>=BIG_HIT);
      if(d){floats.push({s:'-'+d,x:.75,y:N*.4,life:1.4,col:'#ff8a6a'});pop('<span style="color:#ff8a6a">'+(foe.dogs?'The dogs bite -':'Mutt bites -')+d+'</span>','foe')}};
  // the grey men's dogs (Jamil): a pack that bites three times
  Cameo.show(cameoArt(foe.dogs?'hounds':'mutt'),foe.dogs?'hounds':'mutt');  // in the summon frame now (Jamil), lunging at my HP bar
  const n=foe.dogs?3:1;setTimeout(()=>{if(state!=='lackey')return;Cameo.act(2);
    for(let i=0;i<n;i++)setTimeout(()=>{if(state!=='lackey')return;Cameo.act(3);Cameo.jolt();bite()},300+i*320);
    setTimeout(()=>{Cameo.act(4);setTimeout(()=>Cameo.hide(),450);setTimeout(()=>{if(state!=='lackey')return;state='idle';afterTurn()},700)},300+n*320+200)},READ*1000-300)}
function throwVial(){Stat.act('foe','vial (poison)');state='spell';const L=foe.lines.vial;if(L)sayText(L[Math.floor(Math.random()*L.length)]);pop('<span style="color:#9ab060">'+fn()+' throws a vial.</span>','foe');
  const f=$('foe').getBoundingClientRect(),hb=$('vbMe').getBoundingClientRect();
  setTimeout(()=>Vial.toss([f.left+f.width*.3,f.top+f.height*.55],[hb.left+hb.width/2,hb.top+hb.height*.3],()=>{if(state!=='spell')return;
    const x=hb.left+hb.width/2,y=hb.top+hb.height*.3;Sfx.vial();spellAnim(16,x,y);shake();buzz([40,30,90]);
    burstFx(x,y,['#eceef2','#c4cad2','#9aa2ae'],lowFx?8:14,cell*5);burstFx(x,y,['#4f8a7a','#2f5e55','#6e4a30','#8cc0aa'],lowFx?14:28,cell*6);  // glass, then the murky splash
    poison=poisonTurns();renderMe();pop('<span style="color:#9ab060">Poisoned.</span><small>'+poison+' turns</small>','foe');
    setTimeout(()=>{if(state!=='spell')return;state='idle';afterTurn()},700)}),READ*1000)}
function poisonTick(){Stat.act('foe','poison tick');const d=Math.min(hp,storyD(Math.round(MAXHP*poisonHit())));hp-=d;poison--;renderMe();flash($('vbMe'),'hurt');Sfx.poison();
  const hb=$('vbMe').getBoundingClientRect();fxAnim('rot',hb.left+hb.width/2,hb.top+hb.height/2);burstFx(hb.left+hb.width/2,hb.top+hb.height*(.3+.4*Math.random()),['#4f8a7a','#2f5e55','#8cc0aa'],lowFx?6:12,cell*2.5);
  floats.push({s:'-'+d,x:.75,y:N*.5,life:1.4,col:'#8cc0aa'});pop('<span style="color:#9ab060">Poison -'+d+'</span><small>'+(poison?poison+' more':'it wears off')+'</small>')}
// Keller (Jamil 6 Dec): the cult supplied him a few weak potions; under FOE_POT_AT HP he drinks one at the start of his turn
// (+FOE_POT_HEAL of max HP, foe.potions a fight) and still moves.
let potN=0,foeHealed=false,stripped=false,newSkin='';  // newSkin: a gem skin this win unlocked (told once in the win overlay)  // stripped: kept for old saves (the spare breastplate is gone)
function drinkPotion(){potN++;Stat.act('foe','weak potion');const L=(potN>=foe.potions&&foe.lines.potionLast)||foe.lines.potion;if(L)sayText(L[Math.floor(Math.random()*L.length)]);
  const h=Math.round(Math.min(foe.hp*FOE_POT_HEAL,foe.hp-foeHp));foeHp+=h;pendHeal.foe+=h;logIt('foe',foe.name+' drinks a weak potion: +'+h+' HP');
  pop('<span style="color:#5fdc7a">'+fn()+' '+fv('drinks')+' a weak potion +'+h+'</span>','foe');Sfx.fx('foe_heal',.84);
  const fr=$('foe').getBoundingClientRect();burstFx(fr.left+fr.width/2,fr.top+fr.height*.55,['#5fdc7a','#2f8a4a','#c8f0c0'],lowFx?6:14,cell*2.5)}
/* ---------- active relics (js/progress.js RELICS with act) ----------
   Shown as buttons beside the Ward badge on your turn. Lantern: lights your best move (cooldown in your turns);
   Medicine Chest, Smelling Salts, Transmuting Salt, Powder Horn: once per fight. Free actions. */
let relicUses={},lanternCd=0,hint=null;
let startPiece=0;const rageDue=()=>!foe.unbreak&&!zabSaved&&foeHp>0&&foeHp<=foe.hp*RAGE_AT;  // rage once at RAGE_AT of HP, as the foe's whole next turn (Jamil 4 Dec; was: every armour piece off, Zabulon 30%)
const burnOf=(n,self)=>Math.max(1,Math.round(n*foe.hit*(self?SELF_BURN:1)*(Prog.on('skin')?.5:1)));  // Leather Jerkin halves diamond burns; diamonds you burst yourself burn less (SELF_BURN) than the enemy's
function renderRelics(){const L=document.querySelector('.hudL');if(!L)return;let bar=$('relicBar');if(!bar){bar=document.createElement('span');bar.id='relicBar';L.prepend(bar);
    bar.addEventListener('click',e=>{if(e.target.closest('[data-u]')){pop('<span style="color:#e8e0ff">Undying</span><small>'+(Prog.run.revived?'Spent. Death will not be cheated twice.':'Once each journey, I rise again from death.')+'</small>');return}
      const b=e.target.closest('button[data-r]');if(b)useRelic(b.dataset.r,b)})}
  bar.innerHTML=Prog.p.equipped.filter(id=>RELICS[id].act).map(id=>{const r=RELICS[id],left=r.act.cd?(lanternCd?lanternCd:''):relicUses[id],spent=r.act.cd?lanternCd>0:!relicUses[id];
    return`<button type="button" class="relicbtn${spent?' spent':''}" data-r="${id}" style="--c:${r.col}" aria-label="${r.n}" data-n="${left||''}"></button>`}).join('')}
function bestPlayerMove(){const T0=types();let best=null,bs=0;
  for(const axis of['h','v'])for(let i=0;i<N;i++){const L0=lineOf(T0,axis,i);for(let o=0;o<N;o++){if(L0[o]>=SP)continue;
    for(let t=0;t<N;t++){if(t===o)continue;const T=T0.map(r=>r.slice());setLine(T,axis,i,slide(L0,o,t));const m=matchesIn(T,'p');if(!m.hit.size)continue;
      const kinds=new Set();let n=0,reds=0;m.hit.forEach(k=>{const v=T[Math.floor(k/N)][k%N];kinds.add(v);n++;if(v===RED)reds++});
      let bg=0;for(const B of m.big||[])bg+=B.shape==='LT'||B.length>=5?8:5;  // an L/T or a 5-line is worth more than an extra kind (Jamil: it skipped an L)
      const sc=n-reds*1.5+(kinds.size-1)*4+bg+Math.random()*.3;if(sc>bs){bs=sc;best={axis,i,o,t}}}}}
  return best}
function useRelic(id,el){const r=RELICS[id];if(state!=='idle'||locked||drag||phase!=='player'){nudge(el);Sfx.clunk(locked);return}
  Stat.act('you','relic: '+r.n);
  if(r.act.cd){if(lanternCd>0){nudge(el);Sfx.clunk();return}const m=bestPlayerMove();if(!m){nudge(el);Sfx.clunk();return}
    hint={...m,life:6};lanternCd=r.act.cd;Sfx.forge();boardDirty=true}
  else{if(!relicUses[id]){nudge(el);Sfx.clunk();return}
    if(id==='steward'){turns+=1;renderFoe();flash($('turns'),'bump');Sfx.bucket();  // balance pass (Jamil): the turn's delay only, no heal
      pop('<span style="color:#e8d08a">Medicine chest</span><small>I tend my wounds · the enemy waits a turn</small>')}
    else if(id==='salt'){const cells=[];for(let r2=0;r2<N;r2++)for(let c=0;c<N;c++)if(grid[r2][c]&&grid[r2][c].t===RED)cells.push([r2,c]);if(!cells.length){nudge(el);Sfx.clunk();return}
      for(const[r2,c]of cells){const ok=[1,2,3,4,5].sort(()=>Math.random()-.5).find(t=>{grid[r2][c].t=t;return!matchesIn(types(),'all').hit.size})??1;grid[r2][c].t=ok;pixels(c+.5,r2+.5,['#eceef2','#c4cad2','#ffffff'],8,.7)}
      boardDirty=true;Sfx.gold(true,2);pop('<span style="color:#c4cad2">Transmuting Salt</span><small>'+cells.length+' diamonds turn to other gems</small>')}
    else if(id==='salts'){if(!poison&&hp>=MAXHP){nudge(el);Sfx.clunk();return}poison=0;hp=Math.min(MAXHP,hp+25);flyIcon(el,$('vbMe'),icons[GREEN],3,renderMe);Sfx.match(4);pop('<span style="color:#f08ab0">Smelling salts</span><small>My head clears</small>')}
    else if(id==='shuffle'){const slots=[];for(let r2=0;r2<N;r2++)for(let c=0;c<N;c++)if(grid[r2][c].t<SP)slots.push([r2,c]);const pool=slots.map(([r2,c])=>grid[r2][c].t);let tries=0;
      do{pool.sort(()=>Math.random()-.5);slots.forEach(([r2,c],k)=>grid[r2][c].t=pool[k]);if(++tries>60)slots.forEach(([r2,c])=>grid[r2][c].t=rnd())}while((matchesIn(types(),'all').hit.size||!hasMove())&&tries<400);
      for(const[r2,c]of slots){grid[r2][c].jv=-1.5;pixels(c+.5,r2+.5,['#c24a44','#e07a60'],2,.5)}boardDirty=true;shake();Sfx.boom(1);pop('<span style="color:#e07a60">Powder Horn</span><small>The board is blasted up anew</small>')}
    relicUses[id]--}
  renderRelics();buzz(20)}
function runFamiliar(){Stat.act('foe','summon: Silent');state='lackey';say('lackey',true);
  pop('<span style="color:#c89aff">'+fn()+' sends Silent.</span>','foe');
  setTimeout(()=>Crow.swoop(()=>{if(state!=='lackey')return;buzz(30);
      if(ward){ward=0;renderMe();wardFx();pop('<span style="color:#8fc8ff">Blocked.</span><small>Silent\'s talons find only my ward</small>','foe');flash($('vbMe'),'heal');Sfx.clunk();return}
      const d=Math.max(0,Math.min(foeD(foe.steal*(foeHp<foe.hp*DANGER?DANGER_STEAL:1)),TURN_CAP-turnDmg,hp));turnDmg+=d;hp-=d;famD=d;renderMe();flash($('vbMe'),'hurt');Sfx.drain();buzz([40,30,80]);  // her danger state: Silent takes more
      if(d)floats.push({s:'-'+d,x:.75,y:N*.55,life:1.4,col:'#c89aff'});
      const a=$('vbMe').getBoundingClientRect(),f=$('foe').getBoundingClientRect(),n=lowFx?8:16;
      for(let i=0;i<n;i++)wisps.push({sx:a.left+a.width/2,sy:a.top+a.height*(.3+.5*Math.random()),tx:f.left+f.width*(.4+.2*Math.random()),ty:f.top+f.height*.45,t:-i*.04,dur:.75,w:(Math.random()-.5)*120})},
    ()=>{if(state!=='lackey')return;const h=Math.min(famD,foe.hp-foeHp);famD=0;foeHp+=h;renderFoe();
      if(h)pop('<span style="color:#c89aff">Morwen drinks my life +'+h+'</span>','foe');endFamiliar(300)}),READ*1000)}
let famD=0;
function endFamiliar(ms){famT=setTimeout(()=>{$('lackey').classList.remove('on','pounce');if(state!=='lackey')return;state='idle';afterTurn()},ms)}
function armourSay(){say(!foe.unbreak&&piece()>=4&&foe.lines.bare?'bare':'armour',true)}  // the last piece off: a reaction in the foe's own voice (BARE_LINES)
function foeEvery(){return rage&&foe.rageEvery||foe.every||EVERY}  // Zabulon (Jamil 4 Dec): acts every 2 once raged, a second phase
function startRage(){Stat.act('foe','rage');rage=true;turns=Math.min(turns,foeEvery());$('stage').classList.add('rage');renderFoe();
  state='rage';say('rage',true);pop('<span style="color:#ff4d5e">Rage.</span><small>'+(foe.noArmour?foe.name+' draws from the black and reaps across the board':foe.name+' tears up the board')+'</small>','foe');
  if(foe.noArmour){foeHp=Math.max(foeHp,Math.round(foe.hp*ZAB_RISE));Stat.note('rage: draws from the black, '+Math.round(ZAB_RISE*100)+'% HP');renderFoe()}buzz(150);shake();  // Zabulon (Jamil): all his HP back
  const cells=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(grid[r][c].t<SP)cells.push([r,c]);
  cells.sort(()=>Math.random()-.5);rq={list:foe.rageAll?cells:cells.slice(0,Math.round(N*N*.3)),i:0,t:-RAGE_READ};
  if(foe.noArmour)reapStart(cells);  // a pause to read the rage line first (Jamil)  // rageAll: Harrow clears the whole board first
}
function rageTick(dt){
  rq.t+=dt;
  while(rq.i<rq.list.length&&rq.t>=(rq.at?rq.at[rq.i]:rq.i*.11)){const[r,c]=rq.list[rq.i++];if(grid[r][c]){grid[r][c].dying=0;Sfx.pop(grid[r][c].t,true)}buzz(10)}
  let busy=false;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const g=grid[r][c];if(g&&g.dying!==undefined){g.dying+=dt;busy=true;if(g.dying>=.15)grid[r][c]=null}}
  if(rq.i>=rq.list.length&&!busy&&rq.t>(rq.at?REAP_T:rq.list.length*.11)+.45){
    let nd=grid.flat().filter(g=>g&&g.t===RED).length;  // the rage refill keeps to the foe's Diamond cap (Jamil 3 Dec: Harrow's left 13 on a cap of 7)
    for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!grid[r][c]){let t=foe.rageMix?foe.rageMix[Math.floor(Math.random()*foe.rageMix.length)]:foe.rageCoins?COIN:foe.rageGem!==undefined?foe.rageGem:GREEN;
      if(t===RED&&nd>=diaCap()){const alt=(foe.rageMix||[]).filter(k=>k!==RED);t=alt.length?alt[Math.floor(Math.random()*alt.length)]:GREEN}if(t===RED)nd++;const g=gem(t,c,r);g.grow=0;grid[r][c]=g}  // Aisling conjures coins, a bribe, instead of healing Plus gems
    rq=null;phase="player";foeDue=false;curseNow=false;noGauge=true;rageHeal=true;rageLeft=foe.noArmour?0:Math.round(foe.hp*RAGE_HEAL);mv=null;state="falling";  // the Plus gems she conjures heal her, not you, as they cascade
  }
}
function overlay(html){const o=$('over');o.innerHTML=html;o.classList.add('on');uiArm()}
// a fresh screen's buttons ignore taps for a moment, so a double-tap never presses the next screen's button too
// (chaos test 2 Dec: Continue -> Next battle -> a road on the route map, all from one double-tap)
let uiArmAt=0,uiArmT;function uiArm(ms){ms=ms||350;uiArmAt=performance.now()+ms;document.body.classList.add('uiarm');clearTimeout(uiArmT);uiArmT=setTimeout(()=>document.body.classList.remove('uiarm'),ms)}  // dimmed and untouchable while armed, so a press never looks taken and then does nothing (Jamil)
document.addEventListener('click',e=>{if(performance.now()<uiArmAt&&e.target.closest&&e.target.closest('#over button,#routemap button,#sceneBox .replies button,#finaleBtn,#jpage button')){e.stopPropagation();e.preventDefault()}},true);
function saveBest(){if(score>best){best=score;try{localStorage.setItem('gothicmatchr-best',best)}catch(e){}}hud()}
const MUS_VIGIL=17,MUS_PEDLAR=18,MUS_VICTORY=19,MUS_DEFEAT=20;let battleTrack=0;  // moment themes (audio.js TRACKS)
// story scenes (js/story.js): the opening in the city before the first fight of a new game, and a talk with each beaten foe
let winTalked=false,auraK=0;
const L8=(col,x,y,r,dur,a)=>{if(window.bgLight&&!lowFx)window.bgLight(col,x,y,r,dur,a)};  // a flare of light on the backdrop (pixel.js)
// August's Cross Slash: two blade-strokes cut an X corner to corner across the board; every ordinary gem on both diagonals
// shatters and counts as his (strikes on you at half weight, Plus heals him, coins are stolen, his ??? bar fills).
let crossDone=false,xslash=null,punishQ=false;
// Punish (Jamil): August's opening blow in the finale if you soundly beat Aisling. One diagonal three times, then the
// other once; each cut bumps the gems along it and stings a little (not that powerful).
function punish(){Stat.act('foe','punish');state='spell';const L=foe.lines.punish;if(L)sayText(L[Math.floor(Math.random()*L.length)]);
  pop('<span style="color:#8cc0d8">Punish</span><small>One diagonal three times, then the other</small>','foe');
  [0,0,0,1].forEach((d,i)=>setTimeout(()=>{if(state!=='spell')return;xslash={t:0,d};Sfx.snap();setTimeout(()=>Sfx.crush(false),120);buzz([30,30,60]);shake('board');
    for(let k=0;k<N;k++){const c=d?N-1-k:k;bump(c+.5,k+.5,.5,1.2)}hurtMe(i<3?PUNISH_DMG:PUNISH_DMG*2,'Punish');
    if(i===3)setTimeout(()=>{if(state==='spell'){state='idle';afterTurn()}},700)},READ*1000+i*550))}
function crossSlash(){Stat.act('foe','cross slash');state='spell';const L=foe.lines.cross;if(L)sayText(L[Math.floor(Math.random()*L.length)]);pop('<span style="color:#8cc0d8">'+foe.name+' cuts a Cross Slash.</span>','foe');
  setTimeout(()=>{if(state!=='spell')return;xslash={t:0};Sfx.snap();L8('#8cc0d8',.5,.55,.9,.6,.45);setTimeout(()=>Sfx.crush(false),160);buzz([30,40,60])},READ*1000-420);
  setTimeout(()=>{if(state!=='spell')return;shake();const cells=[];
    for(let i=0;i<N;i++)for(const c of[i,N-1-i]){const g=grid[i][c];if(g&&g.t===SP){vanishCleave(g,true);Stat.note('cross slash cut a cleave gem')}if(g&&g.t<SP&&!cells.includes(g))cells.push(g)}
    for(const g of cells){g.pop=true;burstFx(cv.getBoundingClientRect().left+(g.x+.5)*cell,cv.getBoundingClientRect().top+(g.y+.5)*cell,['#eaf6ff','#8cc0d8','#9a72c4'],lowFx?2:4,cell*3)}
    phase='enemy';combo=1;crossing=true;resolve(cells,0,N/2,N/2,true,foe.crossMult||CROSS_MULT);crossing=false;combo=0;setPopOrder(N/2-.5,N/2-.5);state='popping';popT=0},READ*1000)}
// August is driven off, never defeated: at his danger state he says his piece (a story scene) and leaves. No Spare/Kill.
function driveOff(skipScene){if(state==='over'||state==='scene')return;$('speech').classList.remove('on');const S=STORY.after[foe.key];if(!(Prog.pend()||{}).talked){pendWin('off');Prog.beat(foe.key);pendTalked()}
  const leave=()=>{state='over';Stat.end('DRIVEN OFF');if(TEST_FOE<0)Prog.at(nextFi());$('foe').classList.add('leaving');saveBest();Music.setTrack(MUS_VICTORY);
    overlay(`<h3>August withdraws</h3><p>August sheathes the blade and steps back into the dark, untouched where it counts.</p>${NIGHT_ON?nightTally(armDur.every(d=>d<=0)):'<p class="q">“Go home.”</p>'}<div class="btns"><button class="btn alt" data-act="merchant">Merchant</button><button class="btn" data-act="next">Next battle</button></div>`)};
  const SL=S&&(NIGHT_ON?condense(S.lines):S.lines);
  if(S&&!skipScene&&!/noprelude/.test(location.search)&&SL.length){state='scene';Stat.act('sys','scene');Music.setTrack(MUS_VIGIL);Story.play(SL,'August',leave,NIGHT_ON?null:{key:foe.key,h:S.h,t:S.t})}else leave()}
const VANE_IMG=new Image();if(!/[?&]classic/.test(location.search))VANE_IMG.src='img/bodies/Vane_scene.png?v=dev';  // preloaded under the title screen
function opening(){const real=foe;foe=VANE;state='scene';buildFoe(VANE);$('foe').querySelectorAll('.arm').forEach(a=>a.classList.add('off'));
  if(!/[?&]classic/.test(location.search)&&ART2){const fig0=$('foe').querySelector('.fig');if(fig0)fig0.style.visibility='hidden';  // GPT's Vane bust (tools/art/import_vane.py): the code-drawn Vane never shows
    const put=()=>{const fig=$('foe').querySelector('.fig'),cc=fig&&fig.querySelector('canvas.comp');if(!cc||foe!==VANE)return;
      const c=document.createElement('canvas');c.className='comp';c.width=cc.width;c.height=cc.height;c.getContext('2d').drawImage(VANE_IMG,0,0);cc.style.visibility='hidden';fig.appendChild(c);fig.style.visibility=''};
    if(VANE_IMG.complete&&VANE_IMG.naturalWidth)requestAnimationFrame(put);else{VANE_IMG.addEventListener('load',put,{once:true});VANE_IMG.addEventListener('error',()=>{const f=$('foe').querySelector('.fig');if(f)f.style.visibility=''},{once:true})}}
  Story.play(STORY.opening.lines,VANE.name,()=>returnPage(()=>basicsPage(()=>{foe=real;buildFoe(real);renderFoe();state='intro';if(pre)preludePage()})),  // retype the prelude page: it ran unseen behind the scene
   {key:'Vane',h:STORY.opening.h,t:STORY.opening.t})}
// after Vane hires me (Jamil 4 Dec): a journal entry, then one picture page of the basics (a match, an L, a T, hold the cleave)
const RETURN_ENTRY={key:'Return',h:'The old art',t:"I'm to fight again. Long have I laid my tools to rest but the art does not leave me. I shall recall the basics in due course."};
function returnPage(then){const e={...RETURN_ENTRY,c:[],d:journalDate('Vane')};Prog.log(e);JPage.show(e,then)}
function basicsPage(then){const el=document.createElement('div');el.id='jpage';el.className='basics';el.setAttribute('role','dialog');el.setAttribute('aria-label','The basics');
  // pictures only (Jamil 4 Dec): a match lights a rail segment, an L and a T forge a cleave, hold the cleave and let go: the gems beyond split (Cross cleave row dropped, Jamil 4 Dec)
  const rows=['m3','L','T','hold'];
  el.innerHTML='<div class="leaf">'+rows.map(k=>`<div class="brow"><canvas data-k="${k}"></canvas></div>`).join('')+
    '<p class="orn" aria-hidden="true"><i></i><b></b><i></i></p><button type="button" class="btn" aria-label="Continue">&#10148;</button></div>';
  document.body.appendChild(el);const C=30,W=C*7,H=C*3,R=window.devicePixelRatio||1,G=RAMPS.gold,O=RAMPS.obsidian,GOLD=G[3],ON={m3:[[0,1],[1,1],[2,1]],L:[[0,0],[0,1],[0,2],[1,2],[2,2]],T:[[0,0],[1,0],[2,0],[1,1],[1,2]]},KIND={m3:1,L:3,T:4};
  const cvs=[...el.querySelectorAll('canvas')];cvs.forEach(c=>{c.width=W*R;c.height=H*R;c.style.width=W+'px';c.style.height=H+'px'});
  const gemAt=(x,t,col,row)=>x.drawImage(sprites[t],col*C+1,row*C+1,C-2,C-2);
  const arrow=(x,cx,cy)=>{cy=cy===undefined?H/2:cy;x.fillStyle=GOLD;x.fillRect(cx-8,cy-1,14,2);for(let i=0;i<4;i++){x.fillRect(cx+i*2,cy-6+i*2,2,2);x.fillRect(cx+i*2,cy+4-i*2,2,2)}};
  const plus=(x,cx)=>{x.fillStyle=GOLD;x.fillRect(cx-5,H/2-1,10,2);x.fillRect(cx-1,H/2-5,2,10)};
  // a rail segment between two gold lozenge studs, as on the board's top rail; lit = warm gold core and glow
  const seg=(x,x0,w,lit,br)=>{const y=H/2-5;if(lit){x.save();x.globalAlpha=.3+.25*br;x.fillStyle=G[4];x.fillRect(x0+3,y-8,w-6,26);x.globalAlpha=.5+.3*br;x.fillRect(x0+4,y-4,w-8,18);x.restore()}
    x.fillStyle=O[0]||'#0a080c';x.fillRect(x0,y,w,10);x.fillStyle=lit?G[3]:O[2];x.fillRect(x0+1,y+1,w-2,8);if(lit){x.fillStyle=G[5];x.fillRect(x0+4,y+3,w-8,4)}
    for(const sx of[x0,x0+w]){x.fillStyle=G[1];for(let k=0;k<6;k++){x.fillRect(sx-k,y+5-k-1,2*k+1,1);x.fillRect(sx-k,y+5+k,2*k+1,1)}x.fillStyle=G[4];x.fillRect(sx-1,y+3,3,4)}};
  const blow=(x,cx,f)=>{x.save();x.globalAlpha=f;x.strokeStyle=G[2];x.lineWidth=4;x.beginPath();x.moveTo(cx-14,H/2+14);x.lineTo(cx+14,H/2-14);x.stroke();x.restore()};
  let raf=0;const t0=performance.now();
  const draw=now=>{const ph=((now-t0)/1600)%1,br=.5+.5*Math.sin(ph*Math.PI*2);for(const c of cvs){const x=c.getContext('2d'),k=c.dataset.k;x.setTransform(R,0,0,R,0,0);x.imageSmoothingEnabled=false;x.clearRect(0,0,W,H);
    if(k==='hold'){const f=Math.min(1,ph/.6),cx=C*1.5+6,cy=H/2,r=C*.68,a0=-Math.PI/2,a1=a0+f*Math.PI*1.75;
      x.drawImage(sprites[SP],cx-C/2+1,cy-C/2+1,C-2,C-2);arrow(x,10,cy);  // the arrow points at the cleave
      x.strokeStyle=GOLD;x.lineWidth=2;x.beginPath();x.arc(cx,cy,r,a0,a1);x.stroke();  // the hold: a line running round it, its arrowhead leading
      const hx=cx+Math.cos(a1)*r,hy=cy+Math.sin(a1)*r,tx=-Math.sin(a1),ty=Math.cos(a1);x.fillStyle=GOLD;x.beginPath();x.moveTo(hx+tx*6,hy+ty*6);x.lineTo(hx-tx*1+Math.cos(a1)*5,hy-ty*1+Math.sin(a1)*5);x.lineTo(hx-tx*1-Math.cos(a1)*5,hy-ty*1-Math.sin(a1)*5);x.fill();
      arrow(x,C*3.3);const sp=ph<.6?0:Math.min(1,(ph-.6)/.25),fd=ph<.85?1:1-(ph-.85)/.15;  // let go: the blade sweeps the row, three gems split top from bottom
      [1,3,4].forEach((t,i)=>{const s0=sprites[t],sw=s0.width,sh=s0.height,gx=C*(4.05+i*.98)+1,gy=H/2-C/2+1,g=C-2,d=sp*7;
        if(!sp){x.drawImage(s0,gx,gy,g,g);return}x.save();x.globalAlpha=fd;x.drawImage(s0,0,0,sw,sh/2,gx-d*.4,gy-d,g,g/2);x.drawImage(s0,0,sh/2,sw,sh/2,gx+d*.4,gy+g/2+d,g,g/2);x.restore()});
      if(ph>.6&&ph<.8){x.save();x.globalAlpha=1-(ph-.6)/.2;x.fillStyle=G[4];x.fillRect(C*3.95,H/2-1,C*3,2);x.restore()}continue}
    if(k==='cross'){gemAt(x,SP,0,1);plus(x,C*1.5);gemAt(x,SP,1.95,1);arrow(x,C*3.6);const cx=C*5.6,cy=H/2;
      x.save();x.globalAlpha=.55+.35*br;x.fillStyle=G[3];x.fillRect(cx-C*1.3,cy-2,C*2.6,4);x.fillRect(cx-2,cy-C*1.3,4,C*2.6);x.restore();  // the Cross cleave: its row and its column
      x.drawImage(sprites[SP],cx-C/2+1,cy-C/2+1,C-2,C-2);continue}
    for(const[col,row]of ON[k])gemAt(x,KIND[k],col,row);arrow(x,C*3.6);
    if(k==='m3'){seg(x,C*4.25,C*.9,false,0);seg(x,C*5.7,C*.9,true,br)}else gemAt(x,SP,5.1,1)}
    raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);
  let gone=false;const btn=el.querySelector('.btn');btn.addEventListener('click',()=>{if(gone)return;gone=true;cancelAnimationFrame(raf);el.classList.add('out');then&&then();setTimeout(()=>el.remove(),380)});
  requestAnimationFrame(()=>{el.classList.add('on','done');if(window.uiArm)uiArm()})}
// the killing blow: time slows, sparks fly off the foe, a heavy boom
// the killing blow (Jamil): the music cuts and the stage goes dark but for the foe; one white-gold stroke across them; a bell
// tolls; the board ripples; then the weapon arm goes slack with a clang and the foe staggers; a few white feathers drift
// down while they speak (the one tell of what the Envoy is). Real-time timers: the hit-stop slows the game clock.
let ko=null,foePool=1;
function killBlow(){killAt=performance.now();hitStop=Math.max(hitStop,1.1);HD.moment();Sfx.boom(4);Sfx.anvil();buzz([120,60,240]);shake('foe',true);sparks(2);
  try{if(!(foe.zab&&!zabSaved))Music.hush(1.4,2)}catch(e){}$('stage').classList.add('ko');bump(N/2,N/2,2.4,8);
  const r=$('foe').getBoundingClientRect(),now=performance.now(),rises=foe.revive&&!augRisen;
  ko={t0:now,x:r.left+r.width*.5,y:r.top+r.height*.55,L:Math.min(innerWidth,r.width)*.75,feathers:[]};
  setTimeout(()=>{Sfx.bell();Sfx.fx('kill')},350);
  setTimeout(()=>{$('stage').classList.remove('ko');if(rises||!ko)return;try{Pose.setRest({});Pose.setDown(true)}catch(e){}$('foe').classList.add('stagger');Sfx.fx('footstep',.9)||Sfx.play('clunk',.7,1)},1200);
  for(let i=0;i<3;i++)setTimeout(()=>{if(!ko)return;if(!i)Sfx.fx('feathers');const s=$('stage').getBoundingClientRect();ko.feathers.push({t0:performance.now(),x:s.left+s.width*(.25+Math.random()*.5),y:s.top+s.height*.22,ph:Math.random()*6})},1300+i*700);
  const me=ko;setTimeout(()=>{if(ko===me)ko=null},7500)}
function drawKO(c){if(!ko)return;const t=(performance.now()-ko.t0)/1000,P=Math.max(2,Math.round(cell/14));
  if(t<1.6){const w=t<.12?t/.12:1,a=t<.9?1:Math.max(0,1-(t-.9)/.7),L=ko.L*(.3+.7*Math.min(1,t/.12)),ang=-.62,ux=Math.cos(ang),uy=Math.sin(ang);
    c.save();c.globalAlpha=a;for(let s=-L/2;s<L/2;s+=P){const k=1-Math.abs(s)/(L/2),hw=Math.max(1,Math.round(k*3*w))*P,x=Math.round((ko.x+ux*s)/P)*P,y=Math.round((ko.y+uy*s)/P)*P;
      c.fillStyle='#c9a24a';c.fillRect(x-P,y-hw,P*2,hw*2);c.fillStyle='#fff2c4';c.fillRect(x-P,y-hw+P,P*2,Math.max(P,hw*2-P*2))}c.restore()}
  for(const f of ko.feathers){const ft=(performance.now()-f.t0)/1000,a=Math.min(1,ft*2)*Math.max(0,1-Math.max(0,ft-4)/1.5);if(a<=0)continue;
    const x=Math.round((f.x+Math.sin(ft*1.6+f.ph)*cell*.6)/P)*P,y=Math.round((f.y+ft*cell*.55)/P)*P,tilt=Math.sin(ft*1.6+f.ph)>0?1:-1;c.save();c.globalAlpha=a*.9;
    for(let i=0;i<6;i++){c.fillStyle=i===0?'#8a847a':'#e8e4dc';c.fillRect(x+tilt*i*P*.5,y+i*P,(i>0&&i<5?3:1)*P,P)}c.fillStyle='#b8b2a6';c.fillRect(x+tilt*P,y+P,P,4*P);c.restore()}}
function sparks(k){const r=$('foe').getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height*.45;
  for(let i=0;i<k;i++)fxAnim('strike',x+(Math.random()-.5)*r.width*.4,y+(Math.random()-.5)*r.height*.3,i*.16);
  for(let i=0;i<k;i++)setTimeout(()=>burstFx(x+(Math.random()-.5)*r.width*.4,y+(Math.random()-.5)*r.height*.3,['#ffffff','#ffd166','#e8a040','#c9a24a'],22,r.width*.05),i*160)}
// the journal keeps your history (Jamil 4 Dec): a line or two in Raphon's hand on how the fight went, written into that
// stop's journal entry (Story.end reads fightNote). Cold and plain (VOICES.md, Raphon): the most telling fact first.
let fightFalls=0,fightNote=null;const NUMW=['no','one','two','three','four','five','six','seven','eight','nine','ten'];
function historyNote(sound,driven){const nw=n=>NUMW[n]||String(n),B=Stat.live,low=B?B.minHp:hp,un=B&&B.minHp>=B.hp0,a=[];
  if(hp<=5)a.push('One more blow and it would have been me.');else if(hp<=20||low<=10)a.push('I finished it with little left in me.');
  if(fightFalls)a.push(fightFalls===1?'I fell once before it was done.':'I fell '+nw(fightFalls)+' times before it was done.');
  if(!a.length&&un)a.push('Nothing landed on me.');
  if(a.length<2&&myTurnN&&myTurnN<=7)a.push('Done in '+nw(myTurnN)+' moves.');else if(a.length<2&&myTurnN>=26)a.push('A long fight: '+myTurnN+' moves.');
  if(a.length<2&&fightFives)a.push(fightFives===1?'A five in a line.':nw(fightFives)[0].toUpperCase()+nw(fightFives).slice(1)+' fives in a line.');
  if(a.length<2)a.push(driven?'August walked away.':sound?'Every piece of armour came off.':'Some of the armour stayed on.');
  fightNote={k:foe.key,s:a.slice(0,2).join(' ')}}
// beaten: the foe reacts (a different line if soundly beaten), and the player taps Continue for the scene
function finale(){state='finale';$('foe').classList.remove('flinch','threat');$('stage').classList.remove('rage');sparks(2);
  say(stripped||armDur.every(d=>d<=0)?'broken':'beaten',true);clearTimeout(sayHide);
  let b=$('finaleBtn');if(!b){b=document.createElement('button');b.id='finaleBtn';b.type='button';b.className='btn';b.textContent='Continue';document.body.appendChild(b);
    b.addEventListener('click',()=>{if(state!=='finale')return;b.classList.remove('on');$('speech').classList.remove('on');win()})}
  setTimeout(()=>{if(state==='finale'){b.classList.add('on');uiArm()}},900)}
function win(){fightClear();Stat.mark('WIN, '+(stripped?4:armDur.filter(d=>d<=0).length)+'/4 armour destroyed (after-battle scene still open)');  // a log copied during the scene says who won
  if(!finaleShown){finaleShown=true;pendWin('won');return finale()}
  if(!winTalked){winTalked=true;const extra=[],sound=stripped||armDur.every(d=>d<=0);  // soundly beaten (all armour off): the full scene, secrets, recruits; its talk offers one item, a keepsake or a potion (Jamil)
    if(!pendTalked()){Prog.beat(foe.key);if(!NIGHT_ON&&!(fightNote&&fightNote.k===foe.key))historyNote(sound);if(sound){Prog.apply({flag:'sound_'+foe.key});Gallery.earn(foe.key)}if(sound)for(const k in GEMSKINS)if(GEMSKINS[k].from===foe.key&&Skins.unlock(k)){newSkin=k;gemRow()}  // a sound beating earns the foe's Gallery card (Jamil 4 Dec)
    if(fi===Prog.order().length-1)Prog.finishedRun()}  // relics persist, so each finished run makes the next one tougher (runScale)
    const A=STORY.after[foe.key],S=A&&!sound&&A.plain?A.plain:A;  // a plain win: a grudging line, a little loot and directions
    if(!NIGHT_ON&&foe.key==='Zabulon')Night.open();  // the story's end opens the Long Night on the title
    const SL=S&&(NIGHT_ON?condense([...S.lines,...extra]):[...S.lines,...extra]);  // the Long Night: no scenes, only the choices (keepsake or potion, the boat)
    if(S&&!/noprelude/.test(location.search)&&SL.length){state='scene';$('speech').classList.remove('on');$('foe').classList.remove('flinch','threat');
      Stat.act('sys','after-battle scene');Music.setTrack(MUS_VIGIL);Story.play(SL,foe.name,()=>win(),NIGHT_ON?null:{key:foe.key,h:S.h,t:S.t});return}
    for(const e of extra)Prog.apply(e.fx)}
  winTalked=false;Stat.end('WIN, '+(stripped?4:armDur.filter(d=>d<=0).length)+'/4 armour destroyed');
  $('speech').classList.remove('on');Music.setTrack(MUS_VICTORY);
  const n=stripped?4:armDur.filter(d=>d<=0).length,bonus=n*300+(n===4?1000:0);score+=bonus;
  state='over';$('foe').classList.add('down');$('stage').classList.remove('rage');saveBest();if(TEST_FOE<0)Prog.at(nextFi());  // a reload continues at the next stop
  talEnd();const rec=TALLY?Prog.record(fightBest,fightBestChain):0;  // once, at the end of the fight: my heaviest move yet
  if(NIGHT_ON){const tl=nightTally(n===4),last=fi===Prog.order().length-1;overlay(`<h3>${foe.name} is beaten</h3>${tl}`+(last?`<p class="q">Dawn comes up over the bay. The Long Night is over.</p>${nightEnd(true)}<div class="btns"><button class="btn" data-act="nightend">Back to the title</button></div>`:`<div class="btns"><button class="btn alt" data-act="merchant">Merchant</button><button class="btn alt" data-act="pedlar">The Pale Pedlar</button><button class="btn" data-act="next">Next battle</button></div>`));return}
  const skinNote=newSkin?`<p class="record">A secret: the ${GEMSKINS[newSkin].n} gems. Options, Gems.</p>`:'';newSkin='';
  overlay(`<h3>${foe.name} is beaten</h3><p>Armour destroyed ${n}/4 · +${bonus}${n===4?' (soundly beaten!)':''}</p>${skinNote}${rec?`<p class="record">My heaviest blow yet. ${fightBest}${fightBestChain>=2?', a ×'+fightBestChain+' chain':''}.</p>`:''}${fightFives?`<p class="record">${fightFives===1?'A five in a line.':fightFives+' fives in a line.'} ${Prog.p.fives||0} in all.</p>`:''}<div class="btns"><button class="btn alt" data-act="merchant">Merchant</button><button class="btn" data-act="next">Next battle</button></div>`);
}
// the finale, with the one cheat of death spent: Heaven will not let its lieutenant fall. The only all-caps line in the game.
let riseN=0;  // August breaks the fourth wall each time you rise (his `risen` lines, in order)
function riseAgain(){const el=document.createElement('div');el.id='rise';el.innerHTML='<p>RISE AGAIN MY CHILD</p>';document.body.appendChild(el);
  Music.setTrack(MUS_VIGIL);Sfx.boom(2);buzz([200,120,400]);requestAnimationFrame(()=>el.classList.add('on'));let gone=false;
  const go=()=>{if(gone)return;gone=true;score=battleScore;battle({retry:1});const L=foe.lines.risen;if(L)setTimeout(()=>sayText(L[(riseN++)%L.length]),1300);el.classList.remove('on');setTimeout(()=>el.remove(),900)};
  setTimeout(()=>el.addEventListener('click',go),1800);setTimeout(go,5200)}
function lose(){fightClear();
  if(NIGHT_ON){state='over';Stat.end('LOSS, the Long Night ends');Music.setTrack(MUS_DEFEAT);say('fall',true);const R=Night.run()||{total:0,stops:0};  // the first fall ends the night
    overlay(`<h3>The night takes you</h3><p>${foe.name} stands over you.</p><p>Fights won: ${R.stops}</p><p class="ntot">Score <b>${R.total}</b></p>${nightEnd(false)}<div class="btns"><button class="btn" data-act="nightend">Back to the title</button></div>`);return}
  if(foe.key==='August3'&&Prog.run.revived){state='over';Stat.end('LOSS, risen');riseAgain();return}  // the finale (Jamil): endless lives, never signposted
  state='over';Stat.end('LOSS');Music.setTrack(MUS_DEFEAT);saveBest();say('fall',true);  // the foe's line as I go down
  const near=howClose(),canRise=!Prog.run.revived;
  if(canRise){Prog.revive();if(TEST_FOE<0)Prog.pend({at:fi,key:foe.key,kind:'fall'})}  // spent as I fall (Jamil 5 Dec): closing the app here only brings back Rise again
  if(canRise)overlay(`<h3>You fall…</h3><p>${foe.name} stands over you. But something in you will not stay down. Not yet.</p>${near}<p class="q">Once each journey, you may cheat death.</p><div class="btns"><button class="btn" data-act="retry">Rise again</button></div>`);
  else{Prog.at(0);Prog.pend(null);overlay(`<h3>You were defeated</h3><p>${foe.name} stands over you. Death is not cheated twice. Score ${score}</p>${near}<p class="q">Your journey ends. Gold, satchel and keepsakes are lost.</p><div class="btns"><button class="btn" data-act="anew">Begin anew</button></div>`)}
}
// the defeat screen shows how close you came (the foe's HP bar and armour left) and, when chance landed the deciding
// blow (an enemy cascade, Oren's powder keg, August's Cross Slash), says so: a loss to luck reads as "again", not "I can't"
function howClose(){const pct=Math.max(1,Math.min(100,Math.ceil(foeHp/foe.hp*100))),arm=armDur.filter(d=>d>0).length,k=foe.key;
  let luck='';if(killBy){if(killBy.cross)luck=`Bad luck: ${k}'s Cross Slash landed the last blow.`;
    else if(killBy.label==='Black powder')luck='Bad luck: a stray powder keg landed the last blow.';
    else if(killBy.chain>=2)luck=`Bad luck: the gems fell ${k}'s way, a ×${killBy.chain} cascade.`}
  return `<div class="near" role="img" aria-label="${k} had ${pct}% of their HP left"><i style="width:${pct}%"></i></div>`+
    `<p class="nearT">${k}: ${Math.ceil(foeHp)} of ${foe.hp} HP left${arm?' · '+arm+' armour piece'+(arm>1?'s':'')+' left':''}</p>${luck?`<p class="luck">${luck}</p>`:''}`}
$('over').addEventListener('click',e=>{
  if(state==='intro'){preludeTap(!!e.target.closest('[data-act="fight"]'));return}
  const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
  if(act==='next'){$('over').classList.remove('shopping');const was=foe&&foe.key;fi=nextFi();if(fi===0)freshRun();Prog.at(fi);  // skip an extra stop not earned (the island); saved so a reload can continue here
    const go=()=>{const fo=Prog.forkOpts(fi);if(fo&&fo.length>1&&TEST_FOE<0)RouteMap.show(fi,fo,()=>battle());else battle()};
    if(fi!==0&&Interlude.has(was)){$('over').style.visibility='hidden';Interlude.show(was,()=>{$('over').style.visibility='';go()})}else go()}  // the quiet beat: a paper found here, or one line (papers.js)
  else if(act==='pedlar')pedlar();
  else if(act==='mend'){const R=Night.run(),p=mendPrice();if(!R||money<p||R.hp>=MAXHP){nudge(a);Sfx.clunk();return}addMoney(-p);R.hp=Math.min(MAXHP,R.hp+MEND_HP);R.mend=(R.mend||0)+1;Night.put(R);hp=R.hp;renderMe();Sfx.gold(true,2);Stat.note('Long Night: mended to '+R.hp+' HP');pedlar()}
  else if(act==='merchant')shop(false);
  else if(act==='buy')buy(a.dataset.k,a);
  else if(act==='close'){$('over').classList.remove('on','shopping')}
  else if(act==='retry'){Prog.revive();Prog.pend(null);score=battleScore;battle({retry:1})}  // the one cheat of death (the HUD token dims)
  else if(act==='nightend'){location.href=location.pathname}  // back to a fresh title
  else if(act==='anew'){freshRun();score=0;fi=0;battle();if(!/noprelude/.test(location.search))opening()}
});

/* ---------- items: satchel + merchant ---------- */
let satchel=[];try{satchel=JSON.parse(localStorage.getItem('gothicmatchr-satchel')||'[]').filter((k,i,a)=>ITEMS[k]&&a.indexOf(k)===i).slice(0,SATCHEL)}catch(e){}
const itemIcons={};for(const k in ITEMS)itemIcons[k]=itemArt(k).toDataURL();
if(!/[?&]classic/.test(location.search))for(const k of['draught','glass','holy','hammer'])itemIcons[k]='img/ui/item_'+k+'.png?v=dev';  // imported item icons (test)
// the next route stop after this fight (skips an extra stop not earned); 0 = the journey is over
function nextFi(){const n0=Prog.order().length;let n=(fi+1)%n0;while(Prog.order()[n]<0)n=(n+1)%n0;return n}
// a new journey: nothing carries over (New journey on the title, a game over, or after the finale)
function freshRun(){fightClear();Night.stop();Prog.newRun();money=0;satchel=[];saveSatchel();if($('satchel'))renderSatchel();try{localStorage.setItem('gothicmatchr-gold',0)}catch(e){}}
function saveSatchel(){try{localStorage.setItem('gothicmatchr-satchel',JSON.stringify(satchel))}catch(e){}}
function renderSatchel(){const el=$('satchel');let h='';
  for(let i=0;i<SATCHEL;i++){const k=satchel[i];h+=k?`<button class="slot" data-i="${i}" aria-label="${ITEMS[k].n}"><img src="${itemIcons[k]}" alt=""></button>`:'<span class="slot empty" aria-label="Empty slot"><img src="'+itemIcons.draught+'" alt=""></span>'}
  el.innerHTML=h}  // no buying mid-fight (Jamil): items come from the merchant between fights
// the merchant (between battles, normal price) or the satchel shop (mid-battle, EMERGENCY_MULT x)
const credit=p=>Prog.on('credit')?Math.round(p*.8/5)*5:p;  // Harrow's marker: the merchant and the Pedlar take 20% less
function shop(inBattle){if(!inBattle)Music.setTrack(MUS_PEDLAR);const m=inBattle?EMERGENCY_MULT:1;let rows='';
  for(const k in ITEMS){if(ITEMS[k].special)continue;const it=ITEMS[k],p=inBattle?it.p*m:credit(it.p),can=money>=p&&satchel.length<SATCHEL&&!satchel.includes(k);
    rows+=`<div class="item"><img src="${itemIcons[k]}" alt=""><div><b>${it.n}</b><small>${it.d}</small></div><button class="btn buy" data-act="buy" data-k="${k}" data-p="${p}" ${can?'':'disabled'}>${p}</button></div>`}
  overlay(`<h3>The merchant</h3><p class="purse"><span class="coin">Gold <b>${money}</b></span> · ${satchel.length}/${SATCHEL} carried</p><div class="shop">${rows}</div><div class="btns">${inBattle?'<button class="btn alt" data-act="close">Back to the fight</button>':(NIGHT_ON?'<button class="btn alt" data-act="pedlar">The Pale Pedlar</button>':'')+'<button class="btn" data-act="next">Next battle</button>'}</div>`);
  $('over').classList.add('shopping');$('over').dataset.battle=inBattle?1:''}
// the Pale Pedlar: the Long Night only (Jamil 4 Dec), after each win; he mends HP for gold, dearer each time that night (MEND_*)
const mendPrice=()=>credit(MEND_P+MEND_STEP*((Night.run()||{}).mend||0));
function pedlar(){const R=Night.run()||{hp:hp},p=mendPrice(),can=money>=p&&R.hp<MAXHP;
  const rows=`<div class="item"><img src="${icons[GREEN]}" alt=""><div><b>Mending</b><small>+${MEND_HP} HP before the next fight (now ${R.hp}/${MAXHP}). Dearer each time tonight.</small></div><button class="btn buy" data-act="mend" ${can?'':'disabled'}>${p}</button></div>`;
  overlay(`<h3>The Pale Pedlar</h3><p class="purse">"A long night. I have sat through longer."<br><span class="coin">Gold <b>${money}</b></span></p><div class="shop">${rows}</div><div class="btns"><button class="btn alt" data-act="merchant">The merchant</button><button class="btn" data-act="next">Next battle</button></div>`);
  $('over').classList.add('shopping');$('over').dataset.battle=''}
function buy(k,btn){const p=+btn.dataset.p;if(money<p||satchel.length>=SATCHEL||satchel.includes(k)){nudge(btn);Sfx.clunk();return}
  addMoney(-p);satchel.push(k);saveSatchel();Sfx.gold(false);const slotEl=$('satchel');
  flyIcon(btn,slotEl,itemIcons[k],1,renderSatchel);if(PEDLAR_ITEMS[k])pedlar();else shop(!!$('over').dataset.battle)}
function useItem(i,el){const k=satchel[i];if(!k)return;
  if(state!=='idle'||locked||drag){nudge(el);Sfx.clunk(locked);return}
  Stat.act('you','item: '+ITEMS[k].n);Sfx.fx('belt');
  let ok=true;
  if(k==='draught'){if(hp>=MAXHP)ok=false;else{hp=Math.min(MAXHP,hp+DRAUGHT_HP);flyIcon(el,$('vbMe'),icons[GREEN],3,()=>{renderMe();healBloom()});Sfx.fx('heal')||Sfx.match(4)}}
  else if(k==='glass'){turns=Math.min(EVERY+1,turns+1);quiet=Math.max(0,quiet-1);renderFoe();flash($('turns'),'bump');Sfx.forge();{const r=$('turns').getBoundingClientRect();bfxPlay(3,r.left-cell*.6,r.top+r.height/2+cell*.3,0,8,BFX3)}}
  else if(k==='holy'){const cells=new Set();for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(grid[r][c].t===RED)cells.add(r*N+c);
    if(!cells.size)ok=false;else{Sfx.gold(true,2);cells.forEach(q=>{pixels(q%N+.5,Math.floor(q/N)+.5,['#e8f2ff','#8fd3ff','#ffffff'],8,.7);bfxPlay(1,...atCell(q%N,Math.floor(q/N)),Math.random()*.25,12,BFX3)});clearLog();finishBlast(cells,0,N/2,N/2,true,false,true)}}
  else if(k==='hammer'){const spots=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(grid[r][c].t<SP)spots.push([r,c]);
    if(!spots.length)ok=false;else{const[r,c]=spots[Math.floor(Math.random()*spots.length)];dropCrush({r,c})}}
  else if(k==='salt'){if(!poison&&hp>=MAXHP)ok=false;else{poison=0;hp=Math.min(MAXHP,hp+20);flyIcon(el,$('vbMe'),icons[GREEN],3,renderMe);Sfx.match(4)}}
  else if(k==='bell'){turns=Math.min(EVERY+2,turns+2);quiet=0;renderFoe();flash($('turns'),'bump');Sfx.forge()}
  else if(k==='bcandle'){if(power<=0)ok=false;else{power=0;renderFoe();flash($('pwBar').parentNode,'bump');Sfx.drain()}}
  if(!ok){nudge(el);Sfx.clunk();return}
  satchel.splice(i,1);saveSatchel();renderSatchel();buzz(20)}
$('merchBtn').addEventListener('click',()=>{$('volPanel').hidden=true;Journal.open('relics')});  // the pouch: keepsake loadout (the merchant is gone)
$('satchel').addEventListener('click',e=>{const s=e.target.closest('.slot[data-i]');if(s)return useItem(+s.dataset.i,s);
  if(e.target.closest('#shopBtn')){if(state!=='idle'||locked){nudge($('shopBtn'));Sfx.clunk(locked);return}shop(true)}});
renderSatchel();

/* ---------- board ---------- */
const rnd=()=>Math.floor(Math.random()*TYPES);
const gem=(t,x,y)=>({t,x,y,pop:false});
const types=()=>grid.map(r=>r.map(g=>g?(g.rubble?50:g.t):-1));  // rubble never matches
function matchesIn(T,mode){
  const hit=new Set(),runs=[];
  const ok=v=>v>=0&&v<SP&&(mode==='all'||v!==RED);
  for(let r=0;r<N;r++)for(let c=0;c<N;){let e=c;const v=T[r][c];if(ok(v)){while(e+1<N&&T[r][e+1]===v)e++;if(e-c>=2){const a=[];for(let k=c;k<=e;k++)a.push(r*N+k);runs.push({a,v})}}c=e+1}
  for(let c=0;c<N;c++)for(let r=0;r<N;){let e=r;const v=T[r][c];if(ok(v)){while(e+1<N&&T[e+1][c]===v)e++;if(e-r>=2){const a=[];for(let k=r;k<=e;k++)a.push(k*N+c);runs.push({a,v})}}r=e+1}
  // merge crossing runs of the same colour into shapes (L, T, +)
  const groups=[];
  for(const run of runs){run.a.forEach(k=>hit.add(k));
    const g=groups.filter(g=>g.v===run.v&&run.a.some(k=>g.cells.has(k)));
    const m=g.length?g[0]:{v:run.v,cells:new Set(),count:new Map()};if(!g.length)groups.push(m);
    for(const o of g.slice(1)){o.cells.forEach(k=>m.cells.add(k));o.count.forEach((n,k)=>m.count.set(k,(m.count.get(k)||0)+n));groups.splice(groups.indexOf(o),1)}
    run.a.forEach(k=>{m.cells.add(k);m.count.set(k,(m.count.get(k)||0)+1)})}
  const big=[];let bonus=0;
  for(const g of groups){const n=g.cells.size;if(n>=4&&g.v!==RED){const cells=[...g.cells],corner=cells.find(k=>g.count.get(k)>1);
    const arr=corner!==undefined?[corner,...cells.filter(k=>k!==corner)]:cells;arr.shape=corner!==undefined?'LT':'line';big.push(arr);bonus+=n>=5?50:20}}
  return{hit,bonus,big};
}
const isSp=v=>v===SP||(v&&v.t===SP);
function span(line,o,axis){return[0,N-1]}  // force gems no longer block: other gems slide through them like regular gems
const lineOf=(T,axis,i)=>axis==='h'?T[i]:T.map(r=>r[i]);
// A failed slide (Jamil 4 Dec, craft pass): the gem doesn't just ease home, it lands: squashed flat against the way it came back,
// a small overshoot on its spring, and the gem it bumps into gives a little.
let snapT=-1e9;  // a failed slide snaps home at nearly twice the usual speed (Jamil 5 Dec: the bounce back was a tad slow)
function failedLand(g){const R=g.ret;delete g.ret;if(R.ax==='h'){g.sqx=.2;g.jvx=(g.jvx||0)+R.dir*1.6}else{g.sq=.2;g.jv=(g.jv||0)+R.dir*1.6}
  const X=Math.round(g.x)+(R.ax==='h'?R.dir:0),Y=Math.round(g.y)+(R.ax==='v'?R.dir:0),n=X>=0&&Y>=0&&X<N&&Y<N&&grid[Y][X];
  if(n&&!n.pop){if(R.ax==='h')n.jvx=(n.jvx||0)+R.dir*.9;else n.jv=(n.jv||0)+R.dir*.9}boardDirty=true}
function setLine(T,axis,i,arr){if(axis==='h')T[i]=arr;else arr.forEach((v,r)=>T[r][i]=v)}
function slide(arr,o,t){const a=arr.slice(),[g]=a.splice(o,1);a.splice(t,0,g);return a}
function hasMove(skip=-1){  // skip: a gem kind you can't pick up (Aisling's freeze)
  const T0=types();if(T0.some(r=>r.includes(SP)||r.includes(SL)))return true;
  for(const axis of['h','v'])for(let i=0;i<N;i++)for(let o=0;o<N;o++)for(let t=0;t<N;t++){
    if(t===o||lineOf(T0,axis,i)[o]===skip||(axis==='h'?grid[i][o]:grid[o][i])?.chained)continue;const T=T0.map(r=>r.slice());setLine(T,axis,i,slide(lineOf(T,axis,i),o,t));
    if(matchesIn(T,'p').hit.size)return true;
  }
  return false;
}
function fill(){
  do{grid=[];let nd=0;for(let r=0;r<N;r++){grid.push([]);for(let c=0;c<N;c++){let t;do{t=rnd()}while((c>1&&grid[r][c-1].t===t&&grid[r][c-2].t===t)||(r>1&&grid[r-1][c].t===t&&grid[r-2][c].t===t)||(t===RED&&nd>=START_DIAMONDS));if(t===RED)nd++;grid[r].push(gem(t,c,r-N-1))}}}while(!hasMove()&&Math.random()<.999);
  if(new URLSearchParams(location.search).has('five'))[[1,2,3,5,1,2,3],[5,3,1,2,5,3,1],[0,0,5,0,0,1,2],[4,4,2,4,4,5,3],[0,0,4,0,0,2,5],[3,1,2,5,3,1,2],[2,5,3,1,2,5,3]].forEach((row,r)=>row.forEach((t,c)=>grid[r][c]=gem(t,c,r-N-1)));  // test (?five): slide the Square in column 3 up one for a five in a line with 8 Diamonds beside it
}
/* ---------- prelude ----------
   Before each new fight (not on a retry) the board is hidden and the enemy speaks on parchment: who they are, then
   their summon or power attack (its Summon bar pulses, and Andressa or Silent is shown). Tap to finish a line or go on.
   Then the board drops in like a slab of stone: it falls, slams down (shake, dust, a deep thud) and the gems rain in. */
let pre=null;
function prelude(){const box=cv.parentNode;state='intro';box.classList.add('intro');if(pre)clearInterval(pre.timer);pre={i:0,n:0,timer:null};preludePage()}
const EXPECT={Miguel:'a Spaniard on an island fort',Morwen:'the witch in the ruined chapel',Oren:'the captain in the smugglers\' cove',Dask:'the warlord',Varro:'the highwayman on the coast road'};
// August3 adds a page if you soundly beat Aisling (Jamil: he is upset; a hint of romance between them)
const preLines=()=>foe.lines.prelude.concat(foe.key==='August3'&&Prog.flag('sound_Aisling')&&foe.lines.aislingPre||[]);
function preludePage(){const nx=FOES[Prog.order().slice(fi+1).find(n=>n>=0)],L=preLines().map(t=>fourthText(t.replace('{next}',nx&&EXPECT[nx.key]||'someone else'))),i=pre.i,last=i===L.length-1,summon=i===1;
  overlay(`<div class="prelude"><div class="who">${foe.name}</div><p class="line"></p><div class="next">${last?'<button class="btn" data-act="fight">To battle</button>':'<span class="more" aria-label="Tap to continue">▼</span>'}</div></div>`);
  $('over').classList.add('prelude-on');
  $('pwBar').parentNode.classList.toggle('warn',summon);
  const el=$('over').querySelector('.line'),txt=L[i];pre.n=0;pre.txt=txt;clearInterval(pre.timer);preFit(el,txt);
  const P=pre;P.timer=setInterval(()=>{if(pre!==P){clearInterval(P.timer);return}P.n=Math.min(txt.length,P.n+2);el.textContent=txt.slice(0,P.n);if(P.n>=txt.length){clearInterval(P.timer);P.timer=null;$('over').classList.add('typed')}},38);  // a prelude restarted or left mid-typing stops its old typist
  $('over').classList.remove('typed')}
// small phones (Jamil 4 Dec: text ran past the parchment at 360-375 wide): the whole page is measured first, its text steps down until it fits
function preFit(el,txt){const o=$('over');el.style.fontSize='';el.textContent=txt;for(let f=18;o.scrollHeight>o.clientHeight+1&&f>=13;f--)el.style.fontSize=f+'px';el.textContent=''}
function preludeTap(btn){if(!pre)return;if(pre.timer){clearInterval(pre.timer);pre.timer=null;pre.n=pre.txt.length;$('over').querySelector('.line').textContent=pre.txt;$('over').classList.add('typed');return}
  if(pre.i<preLines().length-1){pre.i++;preludePage();buzz(8);return}
  if(!btn)return;pre=null;  // the last page only goes on with its 'To battle' button
  if(foe.key==='August3'&&STORY.declare){$('over').classList.remove('on','prelude-on','typed');$('over').innerHTML='';state='scene';Stat.act('sys','scene');  // the finale: the Envoy declares (story.js)
    Story.play(STORY.declare.lines,foe.name,()=>{if(foe.realName){foe.name=foe.realName;renderFoe()}state='intro';dropBoard()});return}  // Jamil 4 Dec: Augustine only from the reveal on
  dropBoard()}
function dropBoard(){Music.setTrack(battleTrack);const box=cv.parentNode,o=$('over');o.classList.remove('on','prelude-on','typed');o.innerHTML='';box.classList.remove('intro');renderFoe();
  for(const row of grid)for(const g of row)if(g){g.y-=N+1.5;g.vy=0}  // gems wait above until the slab lands
  state='introDrop';box.classList.add('drop');buzz(20);
  const land=()=>{cv.removeEventListener('animationend',land);box.classList.remove('drop');
    shake('board',true);bump(N/2,0,1.6,7);Sfx.anvil();Sfx.boom(4);Sfx.fx('start');buzz([90,40,180]);hitStop=.08;
    const r=box.getBoundingClientRect(),cols=['#3d3445','#2c2533','#544a5c','#a89880','#6a5e4e'];
    for(let k=0;k<=6;k++){burstFx(r.left+r.width*k/6,r.bottom-4,cols,6,cell*3.5);burstFx(r.left+r.width*k/6,r.top+4,cols,3,cell*2.2)}
    rings.push({x:r.left+r.width/2,y:r.bottom,t:0});state='falling';boardDirty=true};
  cv.addEventListener('animationend',land)}
window.__skipIntro=()=>{if(state!=='intro')return;clearInterval(pre&&pre.timer);pre=null;dropBoard()};
function battle(opt){chainDue=true;summonN=0;killBy=null;crossing=false;battleRetry=!!(opt&&opt.retry);fightFalls=battleRetry?fightFalls+1:0;fightNote=null;assist=battleRetry?.1:0;mockN=0;archerTurn=-1;punishQ=!(opt&&opt.retry)&&FOES[ORD()].key==='August3'&&Prog.flag('sound_Aisling');hoardSaid=false;myTurnN=0;fullAt={};
  battleTrack=FOES[ORD()].theme!==undefined?FOES[ORD()].theme:Math.floor(Math.random()*Music.count);
  if(!(!(opt&&opt.retry)&&!noScenes()&&FOES[ORD()].lines&&FOES[ORD()].lines.prelude))Music.setTrack(battleTrack);
  if(fi===0&&!(opt&&opt.retry)){money=0;addMoney(0)}  // a new game starts with an empty purse; gold carries between fights
  {const F=FOES[ORD()],k=runScale();if(F.realName&&!(opt&&opt.retry))F.name='August';foe=k>1?{...F,hp:Math.round(F.hp*k)}:F}foeHp=foe.hp;arriving=new Set(ATK.filter(t=>POWER_AT[t]===learnLv()));hp=NIGHT_ON&&fi>0&&!(opt&&opt.retry)?Math.max(1,Math.min(MAXHP,(Night.run()||{}).hp||MAXHP)):MAXHP;nightF={link:0,dia:0,five:0,multi:0};Sfx.fx('blade_draw');renderFoe.w=false;logIt('turn','════ '+foe.name+(opt&&opt.resume?' (resumed)':opt&&opt.retry?' (retry)':'')+' ════');turns=foe.every||EVERY;quiet=0;cursed=false;curseNow=false;gauge=Array(TYPES).fill(0);shown=Array(TYPES).fill(0);gq=[[],[],[],[],[],[]];gaugeWait=Array(TYPES).fill(0);power=0;pendingTurn=false;battleScore=score;
  mv=null;volley=null;knives=null;diaFly=null;clubS=null;smashDone=false;frozen=-1;bind=null;bomb=null;wind=null;wash=null;grav=0;tide=0;undertowN=0;zabN=0;zabSaved=false;augLit=false;bombDone=false;mirrorTurn=false;augRisen=false;fourthN=0;stillT=null;qDmg=0;poison=0;vialQ=false;potN=0;stripped=false;pendHeal.me=0;pendHeal.foe=0;dmgNums=[];tal=null;talFly=null;multN=0;fightBest=0;fightFives=0;fightBestChain=0;spellQ=false;$('eldritch').classList.remove('on');freeMove=false;aim=null;strikes=[];debris=[];lastDur=[];strikeQ=[];holdT=0;quietT=0;smashT=-1;pendingSmash.clear();$('choose').classList.remove('on');flares=[];crushQ=null;crushFall=null;hammer=null;phase='player';forges=[];popExtra=0;delayQ=0;ward=0;lackeyQ=false;arrow=null;wisps=[];clearTimeout(famT);em=null;slashes=[];fxp=[];rings=[];preview=null;$('lackey').classList.remove('on','shoot');$('speech').classList.remove('on');sayT=0;noGauge=false;rage=false;rageMove=false;rageSig=false;charge=null;proj=null;chainN=0;replay=null;boxParts=[];dust=[];parts=[];rageQueued=false;brkN=0;brkCap=1;armDur=foe.arm.map(a=>a[2]);startPiece=piece();rq=null;hl=null;combo=0;drag=null;floats=[];lastMoved=null;twinNow=false;summoned=false;turnDmg=0;ko=null;  // a durability of 0 = that piece isn't worn (Harrow: chest leather only)
  $('foe').className='';buildFoe(foe);clearLog();lowSaid=false;dreadN=0;zDreadN=0;$('stage').classList.remove('dread');finaleHit=finaleShown=false;lastHeld=false;const pre=!(opt&&opt.retry)&&!noScenes()&&foe.lines.prelude&&foe.lines.prelude.length;if(!pre&&!(opt&&opt.won))setTimeout(()=>{const n=NIGHT_ON&&!(opt&&opt.retry)&&nightLine();if(n)sayText(n);else say('intro',true)},700);$('stage').classList.remove('rage');  // ?noprelude: test tools
  $('over').classList.remove('on');fill();if(TEST_SLINGS)[[6,1],[6,3],[6,5]].forEach(([r,c])=>grid[r][c].t=SL);state='falling';renderFoe();renderMe();renderGauges();hud();
  // relics (permanent) and one-fight edges won or lost in story scenes
  const edges=[];  // logged after Stat.begin, so start-of-fight changes aren't counted as my damage
  if(Prog.on('oil')){armDur=armDur.map(d=>Math.round(d*.85));edges.push('Vitriol: armour 80%')}
  if(foe.noArmour)armDur=[0,0,0,0];  // Zabulon (Jamil): no armour, every blow goes to HP
  if(Prog.on('coif'))ward=1;
  if(Prog.on('flask')){for(const t of ATK)if(powerOn(t)){gauge[t]=shown[t]=GEMS[t].cap/3}renderGauges()}
  relicUses={};for(const id of Prog.p.equipped){const a=RELICS[id].act;if(a)relicUses[id]=a.uses||0}lanternCd=0;hint=null;renderRelics();
  if(!(opt&&opt.retry))for(const b of Prog.takeNext()){
    if(b==='ward')ward=1;else if(b==='chalice'){for(const t of ATK)if(powerOn(t)){gauge[t]=shown[t]=GEMS[t].cap*.5}renderGauges()}
    else if(b==='foeHurt')foeHp=Math.round(foe.hp*.9);else if(b==='foeSummon')power=capOf()*.5;else if(b==='foeQuick')turns=1;
    logIt(BOONS[b].good?'me':'foe',BOONS[b].n);edges.push(BOONS[b].n)}
  foePool=Math.max(1,foeHp+armDur.reduce((t,d)=>t+Math.max(0,d),0));  // what the summon bar measures damage against
  Stat.begin(opt&&opt.retry);edges.forEach(e=>Stat.edge(e));
  Stat.tick();
  renderMe();renderFoe();
  if(pre){Music.setTrack(MUS_VIGIL);prelude()}
}
// live cascade multiplier badge on the board: grows with each link; red when it's the enemy's chain
// the multi-strike banners share one spot mid-board: each new one replaces the last instead of piling on top of it
// the build-up (Multi-strike xN) is smaller and pink; the strikes themselves (Second/Third/Fourth strike) bigger and pale gold
const ORD_HIT=['','Once.','Twice.','Thrice.','Final blow.'];  // multi-strike, one word on a banner, no pop (Jamil)
function strikeBanner(s,life,hit,y){floats=floats.filter(f=>!f.strike);floats.push({s,x:N/2,y:y===undefined?N/2:y,life,strike:1,title:true,col:hit?'#fff3c4':'#ff9ad5',tsz:hit?.37:.29})}  // multi-strike callout smaller (Jamil 3 Dec: was .46/.36; 2 Dec .58)
function showMult(n,foeSide){Stat.chain(n);multN=n;multFoe=foeSide;plate(true)}
function hideMult(){multN=0;plate()}
/* Damage tally (Jamil): each match shows its own small number where it bursts (pale gold on flesh, steel grey on armour),
   and one running total per move counts up inside the ×N plate, through cascades and multi-strikes. When the move is
   over it flies to the foe and lands as the -N there. The enemy's chains tally in the red plate and simply fade.
   ?tally=0 turns it off (the old corner badge and -N per volley). */
const TALLY=!/[?&]tally=0/.test(location.search),TAL_IDLE=.9,TAL_FLY=.45,TAL_RISE=.4;
let multN=0,multFoe=false,tal=null,talFly=null,fightBest=0,fightBestChain=0,plateTxt='';
function plate(){}  // the tally box is gone (Jamil 4 Dec): the total rises from the board centre once the move settles (talFly)
function talAdd(arm,flesh,x,y,foeSide,kt){if(!TALLY||foeSide)return;  // the foe's red tally is gone (Jamil 1 Dec): its blows show on my bar and the -d floats
  const v=(arm||0)+(flesh||0);if(v<=0)return;
  if(tal&&tal.foe!==!!foeSide)talEnd();
  if(!tal)tal={v:0,show:0,foe:!!foeSide,lv:1,t:0};tal.v+=v;tal.fl=(tal.fl||0)+(flesh||0);tal.t=performance.now();tal.kinds=tal.kinds||new Set();tal.kinds.add(kt===undefined?-1:kt);tal.lv=Math.max(tal.lv,combo||1);
  if(x!==undefined){const two=arm>=1&&flesh>=1;  // one small number per match, where it bursts
    if(flesh>=1)floats.push({s:String(Math.round(flesh)),x:x-(two?.3:0),y:y-.15,life:TAL_FLOAT,col:kt!==undefined&&kt>=0?DMG_TINT[kt]:'#e8d08a',tal:1});
    if(arm>=1)floats.push({s:String(Math.round(arm)),x:x+(two?.3:0),y:y-.15,life:TAL_FLOAT,col:ARM_COL,tal:1})}  // armour numbers always grey (Jamil 4 Dec)
  plate()}
function talEnd(){const T=tal;tal=null;if(!T)return;plate();
  if(T.foe)return;const v=Math.round(T.v);if(v>fightBest)fightBest=v;fightBestChain=Math.max(fightBestChain,T.lv);
  const a=cv.getBoundingClientRect(),r=$('foe').getBoundingClientRect(),st=$('stage').getBoundingClientRect();
  talFly={t:-TAL_RISE,v,x0:a.left+a.width/2,y0:a.top+a.height/2,x1:r.left+r.width*.5,y1:st.bottom-6,big:v>=40,col:(T.fl||0)<1?ARM_COL:T.kinds&&T.kinds.size===1&&[...T.kinds][0]>=0?DMG_TINT[[...T.kinds][0]]:null}}  // one kind's move: its colour; mixed: gold  // rests on the stage's lower bar, never up on the foe (Jamil 2 Dec)
function talTick(dt){if(talFly&&(talFly.t+=dt)>=TAL_FLY){const f=talFly;talFly=null;dmgNums.push({x:f.x1,y:f.y1,t:0,s:'-'+f.v,big:f.big,low:1,col:f.col})}
  if(!tal)return;tal.show=Math.min(tal.v,tal.show+Math.max(60*dt,(tal.v-tal.show)*dt*9));plate();  // counts up, never jumps
  const idle=((performance.now()-tal.t)/1000>TAL_IDLE||state==='enemyWait')&&!replay&&!strikeQ.length&&!['replay','replayWait','popping','falling'].includes(state);
  if(tal.show>=tal.v&&(idle||!tal.foe&&phase==='enemy'))talEnd()}
function step(){
  const{hit,bonus,big}=matchesIn(types(),'all');
  if(!hit.size){hideMult();combo=0;noGauge=false;firstStep=false;state='idle';
    if(mv&&phase==='player'&&mv.kinds.size>=2){const hits=Math.min(4,mv.kinds.size);  // your multi-strike: every kind matched in the move, cascades included
      shake();buzz([30,40,60]);
      replay={left:hits-1,n:2,ph:'player',gs:mv.gs,bonus:mv.bonus,x:mv.x,y:mv.y,delay:0};if(mv.own>=FREE_KINDS)freeMove=true}  // free move: kinds in your own slide only
    if(kindRow){if(replay&&replay.ph==='player')railStep();else kindRow.end=performance.now()}
    releaseCharge();mv=null;afterTurn();return}
  combo++;const made=new Set(),byCol={};
  if(combo>=2&&phase==='player'){  // match chain: a cascade from your own move (it no longer drains the summon bar: damage fills it now)
    renderFoe();
    pop('<span style="color:#ffd166">Chain x'+combo+'</span>');buzz(20)}
  if(combo>=2)showMult(combo,phase==='enemy');
  hit.forEach(k=>{const r=Math.floor(k/N),c=k%N,t=grid[r][c].t;if(t===SP)return;(byCol[t]=byCol[t]||{n:0,x:0,y:0}).n++;byCol[t].x+=c;byCol[t].y+=r});
  const mk=new Map(),gild=new Set();if(phase!=='enemy')for(const a of big){if(a.some(k=>made.has(k)))continue;let k=a.find(k=>grid[Math.floor(k/N)][k%N]===lastMoved);if(k===undefined)k=a[0];
    if(a.shape==='LT'&&slingOn()&&(slingOnBoard()||[...mk.values()].includes(SL))){slingBuff(k);continue}  // only one slingshot at a time (Jamil): buff it instead
    made.add(k);const lt=a.shape==='LT'&&slingOn();mk.set(k,lt?SL:SP);firstForge(lt?SL:SP);if(!lt&&a.length>=5){gild.add(k);fiveMoment(k)}}
  const shat=new Set();if(phase==='player')for(const a of big)if(a.shape!=='LT'&&a.length>=5)for(const k of a){const r=Math.floor(k/N),c=k%N;  // a five in a line shatters the Diamonds beside it, no burn (Jamil 1 Dec)
    for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const r2=r+dr,c2=c+dc,q=r2*N+c2;if(r2<0||c2<0||r2>=N||c2>=N||hit.has(q))continue;const g=grid[r2][c2];if(g&&g.t===RED&&!g.pop&&g.dying===undefined)shat.add(q)}}
  if(NIGHT_ON&&shat.size)nightF.dia+=5*shat.size;
  for(const a of big){if(a.shape!=='LT')continue;const k=a.find(q=>made.has(q));let cx,cy;if(k!==undefined){cx=k%N+.5;cy=Math.floor(k/N)+.5}else{cx=a.reduce((v,q)=>v+q%N,0)/a.length+.5;cy=a.reduce((v,q)=>v+Math.floor(q/N),0)/a.length+.5}
    const bl={x:cx,y:cy};for(const q of a){const g=grid[Math.floor(q/N)][q%N];if(g)g.blast=bl}}
  let ox=null,oy=null;if(lastMoved){ox=lastMoved.x;oy=lastMoved.y}
  lastMoved=null;let sx=0,sy=0;const gs=[];
  hit.forEach(k=>{const g=grid[Math.floor(k/N)][k%N];sx+=k%N;sy+=Math.floor(k/N);if(made.has(k)){gs.push({t:g.t});g.t=mk.get(k);g.forge=0;if(g.t===SP){g.born=myTurnN;g.iced=-1;if(!TAUGHT.cleave&&teach&&teach.step>=2&&stripOk('Hold the cleave. Let go on the azure.'))foeToast('Hold the cleave. Let go on the azure.')}const grp=big.find(a=>a.includes(k))||[k];Sfx.forge();forges.push({x:k%N,y:Math.floor(k/N),t:0,sl:g.t===SL,src:grp.filter(q=>q!==k).map(q=>({x:q%N,y:Math.floor(q/N),col:COLORS[gs[0]?.t??0]}))})}else{g.pop=true;gs.push(g)}});
  shat.forEach(k=>{grid[Math.floor(k/N)][k%N].pop=true;bfxPlay(0,...atCell(k%N,Math.floor(k/N)),.05,16,BFX3)});if(shat.size)Stat.note('five shattered '+shat.size+' diamonds');
  const kinds=Object.keys(byCol).filter(t=>phase==='enemy'||+t!==RED).length,dbl=phase==='enemy'&&firstStep&&kinds>=2;
  const ord=gs.filter(g=>g.t<TYPES&&g.t!==RED).map(g=>({t:g.t,x:g.x,y:g.y}));  // what an extra strike replays: ordinary gems only
  if(phase==='player'&&mv&&!mv.gs.length&&ord.length)mv.gs=ord;  // a Goblet/crush opening has none: the first ordinary match of its cascade
  if(phase==='player'){if(firstStep)mv={kinds:new Set(),own:mvSlide?kinds:0,gs:ord,bonus,x:sx/hit.size+.5,y:sy/hit.size+.5};  // the move's opening match
    if(mv){const n0=mv.kinds.size;Object.keys(byCol).forEach(t=>{if(+t!==RED)mv.kinds.add(+t)});
      const n=Math.min(4,mv.kinds.size);if(n>=2&&n>Math.min(4,n0)){Sfx.forge();buzz(20)}kindRowSync()}}  // live: counts up as cascades add kinds (Jamil)
  slideHit=phase==='player'&&firstStep&&mvSlide;firstStep=false;  // only the slide's own match burns you (Jamil 2 Dec)
  if(dbl&&phase==='enemy'&&foe.beer){const h=Math.min(foe.beer,foe.hp-foeHp);if(h>0){foeHp+=h;renderFoe();pop('<span style="color:#d4af37">'+fn()+' swigs his beer +'+h+'</span>','foe')}}  // Harrow: every multi-strike of his, a swig of beer
  if(dbl){const hits=Math.min(4,kinds);shake();buzz([30,40,60]);
    replay={left:hits-1,n:2,ph:phase,gs:gs.map(g=>({t:g.t,x:g.x,y:g.y})),bonus,x:sx/hit.size+.5,y:sy/hit.size+.5,delay:0}}  // the enemy's multi-strike: kinds in its own move only (yours is decided in step's end, cascades included)
  // (no "A cleave gem." / "A slingshot." label: Jamil 1 Dec, we watch it form)
  resolve(gs,bonus,sx/hit.size+.5,sy/hit.size+.5,true,1);slideHit=false;buzz(combo>1?30:15);
  if(big.length||combo>1||hit.size>=5){flash(cv.parentNode,'boom');Sfx.boom(Math.min(4,combo+big.length));const k0=[...hit][0],t0=grid[Math.floor(k0/N)][k0%N];L8(t0&&COLORS[t0.t]?COLORS[t0.t][0]:'#e8d08a',.5,1.02,.75,.6,.35+.1*Math.min(4,combo))}
  if(ox===null){ox=sx/hit.size;oy=sy/hit.size}setPopOrder(ox,oy);lastGemHold();
  state='popping';popT=0;
}
let forges=[],delayQ=0;
let popExtra=0,sfxN=0;const BURST_GAP=.045,BURST_SPREAD_MAX=.28;
function setPopOrder(ox,oy){const list=[];for(const row of grid)for(const g of row)if(g&&g.pop&&g.dying===undefined)list.push(g);
  list.sort((a,b)=>Math.hypot(a.x-ox,a.y-oy)-Math.hypot(b.x-ox,b.y-oy));const gap=list.length>1?Math.min(BURST_GAP,BURST_SPREAD_MAX/(list.length-1)):0;
  list.forEach((g,i)=>g.bAt=i*gap);popExtra=list.length?(list.length-1)*gap:0;sfxN=0}
const lt=g=>popT-(g.bAt||0);
const popDur=()=>phase==='enemy'?.65:POP;
// Match timeline: gems light up one by one (chain), short hold, then swell and burst one by one in the same order.
const pk=()=>phase==='enemy'?1.3:1;
const burstT=g=>popExtra+(LIGHT_HOLD+SWELL)*pk()+(g.bAt||0);
const popEnd=()=>popExtra*2+(LIGHT_HOLD+SWELL+POST)*pk()+popHold;
// The last gem before the killing blow (Jamil 4 Dec, craft pass): in the match that takes the foe's last HP, the farthest gem stays
// lit and trembles for a beat (LAST_HOLD) after the others burst, then goes. Once per fight, my moves only.
let popHold=0,lastHeld=false;const LAST_HOLD=.42;
function lastGemHold(){popHold=0;if(lastHeld||phase!=='player'||!(foeHp<=0)||foe.flees)return;let L=null;
  for(const row of grid)for(const g of row)if(g&&g.pop&&g.dying===undefined&&(!L||(g.bAt||0)>(L.bAt||0)))L=g;if(!L)return;
  lastHeld=true;L.bAt=(L.bAt||0)+LAST_HOLD;L.hold=LAST_HOLD;popHold=LAST_HOLD}
let boxParts=[];
let dust=[];
// Gem dust (Jamil 4 Dec: the first-iteration squares read as confetti): one art pixel size, the gem's own jewel ramp (light/mid tones),
// mostly 1-px specks and 2-px chips, a few four-point glints that twinkle once; fast specks leave a 1-px trail early on. ?classic keeps the old look.
const DUST_GR=['','sapphire','emerald','gold','amethyst','garnet'];  // board2.js GR (inside its own closure)
const DUST_RAMP=t=>t===0?[RAMPS.silver[3],RAMPS.silver[4],RAMPS.moon[1],RAMPS.moon[2],RAMPS.silver[6]]:(r=>[r[3],r[4],r[4],r[5],r[6]])(RAMPS[DUST_GR[t]]);
function dustLook(t,col){if(!ART2||t<0||t>5)return {s:Math.max(2,cell*(.06+Math.random()*.06)),col:Math.random()<.2?'#ffffff':col[Math.floor(Math.random()*3)]};
  const R=DUST_RAMP(t),q=Math.random(),k=q<.07?'g':q<.32?'c':'p';
  return {k,col:k==='g'?R[4]:R[Math.floor(Math.random()*4)],hi:R[4],o:Math.random()<.5?1:0,age:0}}
function burstCell(gx,gy,t,big,noBucket,blast){
  const br=cv.getBoundingClientRect(),sx=br.left+(gx+.5)*cell,sy=br.top+(gy+.5)*cell,col=COLORS[t],n=Math.round((blast?38:big?30:24)*DUST_N*(lowFx?.5:1)),gv=!noBucket&&phase!=='enemy'&&gq[t]&&gq[t].length?gq[t].shift():0;
  let tx,ty,bucket=null;
  let bar=null;
  if(!noBucket&&phase!=='enemy'&&ATK.includes(t)&&powerOn(t)){bucket=$('gauges').children[ATK.indexOf(t)];const r=bucket.getBoundingClientRect();tx=r.left+r.width/2;ty=r.top+r.height*.55}
  else if(!noBucket&&t===GREEN){const sk=Math.round(gy)*N+Math.round(gx);bar=phase==='enemy'||rageHeal?'foe':'me';const r=$(bar==='me'?'vbMe':'vbFoe').getBoundingClientRect();tx=r.left+r.width/2;ty=Math.min(r.bottom-6,sy+cell*1.2)}  // green dust heals: it flows into that side's HP bar
  else{tx=sx;ty=br.bottom-6}
  for(let i=0;i<n;i++){const a=-Math.PI*(.15+.7*Math.random()),v=cell*(2+Math.random()*4);
    if(dust.length>=PCAP())break;dust.push({x:sx+(Math.random()-.5)*cell*.4,y:sy+(Math.random()-.5)*cell*.4,vx:Math.cos(a)*v*(Math.random()<.5?-1:1),vy:Math.sin(a)*v,
      ...dustLook(t,col),tx:tx+(Math.random()-.5)*(bucket?cell*.8:bar?2:cell*.9),ty,bucket,bar,bt:bucket?t:-1,v:gv/n,
      delay:Math.random()*.12,life:3,settled:false});
    if(blast){const p=dust[dust.length-1],bx=br.left+blast.x*cell,by=br.top+blast.y*cell;let dx=sx-bx,dy=sy-by;const L=Math.hypot(dx,dy)||1;
      const a=Math.atan2(dy/L,dx/L)+(Math.random()-.5)*(L<2?6.28:1.3),v=cell*(7+Math.random()*8);p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v-cell*2;p.delay=Math.random()*.04;p.free=.3+Math.random()*.15;p.life=3.4}}
}
function dustTick(dt){
  const g=cell*DUST_G,fly=Array(TYPES).fill(0),hfly={me:0,foe:0};let gd=false,hd=false;for(const p of dust){if(p.bucket&&p.life>0)fly[p.bt]++;if(p.bar&&p.life>0)hfly[p.bar]++}
  for(const p of dust){if(p.delay>0){p.delay-=dt;continue}p.life-=dt;if(p.age!==undefined)p.age+=dt;if(p.settled){continue}
    if(p.free>0){p.free-=dt;p.vy+=g*.3*dt;const dr=Math.exp(-dt*3);p.vx*=dr;p.vy*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;continue}
    p.vy+=g*dt;p.vx+=((p.tx-p.x)*10-p.vx*3)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.y>=p.ty&&p.bar){p.life=0;const k=p.bar;if(pendHeal[k]>0){pendHeal[k]-=pendHeal[k]/Math.max(1,hfly[k]);if(pendHeal[k]<.5)pendHeal[k]=0;hd=true}hfly[k]--;continue}
    if(p.y>=p.ty){if(p.bucket){p.life=0;const t=p.bt;if(shown[t]>=GEMS[t].cap){const bk=p.bucket,nw=performance.now();if(!bk._sp||nw-bk._sp>60){bk._sp=nw;burstFx(p.x,p.ty-cell*.15,['#fff3c4','#ffd166','#ffffff'],lowFx?3:5,cell*3.2);Sfx.spill()}}
      else if(shown[t]<gauge[t]){shown[t]+=p.v||(gauge[t]-shown[t])/Math.max(1,fly[t]);gd=true}fly[t]--;if(!p.bucket._sip||performance.now()-p.bucket._sip>120){p.bucket._sip=performance.now();p.bucket.classList.remove('sip');void p.bucket.offsetWidth;p.bucket.classList.add('sip')}}
      else{p.y=p.ty-Math.random()*cell*.15;p.vy=0;p.vx=0;p.settled=true;p.life=Math.min(p.life,.7)}}}
  dust=dust.filter(p=>p.life>0);
  // safety net: if a bucket's total is ahead of its bar with no dust on the way for 1.5 s, catch up
  for(const t of ATK){if(shown[t]<gauge[t]&&!fly[t]){gaugeWait[t]+=dt;if(gaugeWait[t]>1.5){shown[t]=gauge[t];gd=true}}else gaugeWait[t]=0}
  if(gd)renderGauges();
  for(const k of['me','foe']){if(pendHeal[k]>0&&!hfly[k]){healWait[k]+=dt;if(healWait[k]>1.5){pendHeal[k]=0;hd=true}}else healWait[k]=0}  // no dust coming: catch up
  if(hd){const nw=performance.now();if(!dustTick.hr||nw-dustTick.hr>70||(!pendHeal.me&&!pendHeal.foe)){dustTick.hr=nw;renderMe();renderFoe()}}
}
function boxTick(dt){for(const p of boxParts){p.life-=dt;if(p.settled)continue;p.vy+=14*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.x<p.x0+p.s/2){p.x=p.x0+p.s/2;p.vx=-p.vx*.45}if(p.x>p.x1-p.s/2){p.x=p.x1-p.s/2;p.vx=-p.vx*.45}
    if(p.y>p.floor-p.s/2){p.y=p.floor-p.s/2;if(Math.abs(p.vy)>2.5){p.vy=-p.vy*.3;p.vx*=.6}else{p.vy=0;p.settled=true}}}
  boxParts=boxParts.filter(p=>p.life>0)}
function collapse(){popHold=0;
  {const near=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const g=grid[r][c];if(!g||!g.pop||g.rubble)continue;for(const[y,x]of[[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(y>=0&&x>=0&&y<N&&x<N&&grid[y][x]&&grid[y][x].rubble&&!grid[y][x].pop)near.push(grid[y][x])}
   for(const h of near){h.pop=true;pixels(h.x+.5,h.y+.5,['#6e7684','#4a505e','#2e3240','#9aa2ae'],lowFx?4:8,1.1)}if(near.length){Sfx.clunk(true);buzz(20)}}  // Lorcan's rubble crumbles when a gem beside it goes
  diaN=0;for(const row of grid)for(const g of row)if(g&&g.t===RED&&!g.pop)diaN++;
  for(let k=0;k<N;k++)packLine(k,refillGem);
  state='falling';
}
/* ---------- gravity (Zabulon's Undertow, Jamil) ----------
   grav 0: gems fall down (refills from the top); -1: they fall to the left wall, +1: to the right (refills slide in from the
   far side). The board never rotates: only the fall direction changes. Specials stay put; slingshots sink to the wall. */
let grav=0,tide=0,undertowN=0,wash=null;
const lineCells=k=>[...Array(N)].map((_,i)=>grav<0?[k,i]:grav>0?[k,N-1-i]:[N-1-i,k]);  // line k, from the wall outwards
function packLine(k,mk){const P=lineCells(k),fixed=new Set(),keep=[],sl=[];
  P.forEach(([r,c],i)=>{const g=grid[r][c];if(g.pop)return;if(g.t===SL)sl.push(g);else if(g.t>=SP)fixed.add(i);else keep.push(g)});keep.unshift(...sl);
  let s=0,ki=0;P.forEach(([r,c],i)=>{if(fixed.has(i))return;const o=s;grid[r][c]=keep[ki++]||(s++,grav<0?gem(mk(),N+o,k):grav>0?gem(mk(),-1-o,k):gem(mk(),k,-1-o))})}
// Undertow (his summon): the sea stands up on one side, takes the gems beside it, and for TIDE_MOVES of your moves gems fall
// that way. The slide and its cascades are his move (they count for him).
function runUndertow(){Stat.act('foe','summon: undertow');state='lackey';say('lackey',true);Sfx.fx('wind')||Sfx.hiss();buzz([40,30,40,30,90]);
  const d=undertowN++%2?1:-1;pop('<span style="color:#8cc0aa">The sea stands up</span><small>Gems fall '+(d<0?'left':'right')+' for '+TIDE_MOVES+' moves</small>','foe');
  const col=d<0?0:N-1,gs=[];for(let r=0;r<N;r++){const g=grid[r][col];if(g&&g.t<SP)gs.push({g,d:.1+r*.06})}
  wash={t:-READ,dir:d,g:gs,set:false}}
function washTick(dt){const W=wash;W.t+=dt;
  if(!W.set&&W.t>=0){W.set=true;grav=W.dir;tide=TIDE_MOVES;shake('board',true);boardDirty=true}
  for(const o of W.g){const k=W.t-o.d;if(k>0&&!o.g.pop){o.g.jx=W.dir*k*k*10;if(Math.abs(o.g.jx)>1.2){o.g.pop=true;o.g.burst=true;o.g.jx=0}}}
  if(W.g.every(o=>o.g.pop)&&W.t>.9){wash=null;popExtra=0;state='popping';popT=0}}
// after each of your moves in the tide: below half HP the pull swaps sides; after the last, the sea falls
function tideStep(){if(!tide)return;if(--tide<=0){grav=0;pop('<span style="color:#8cc0aa">The sea falls</span><small>Gems fall down again</small>','foe');boardDirty=true;return}
  if(foeHp<foe.hp/2){grav=-grav;floats.push({s:grav<0?'← The pull turns':'The pull turns →',x:N/2,y:N/2,life:1.3,title:true,col:'#8cc0aa'});Sfx.fx('wind')}}
function drawWash(){const W=wash;if(!spOk()||W.t<0||W.t>.9)return;const k=W.t/.9,f=Math.min(5,Math.floor(k*6)),x=W.dir>0?size*k:size*(1-k);  // GPT's black-water crest rolls across, the way the gems are pushed
  for(let i=0;i<4;i++)spr(ctx,19,f,x,cell*(1+i*1.7),W.dir<0)}
function drawTide(){if(bfx4Ok()){const w=BFT*cell/30,t=performance.now()/1000,f=Math.floor(t*9)%6,dir=grav<0?-1:1,off=((t*cell*2.2)%w+w)%w;  // the current streams the way the gems are pulled
    ctx.globalAlpha=.38;for(let y=-w*.1;y<size;y+=w*1.15)for(let x=-w+(dir>0?off:w-off);x<size;x+=w)bfx(ctx,3,f,x,y,dir<0,BFX4);ctx.globalAlpha=1;
    const R=RAMPS.verdigris,u=Math.max(2,Math.round(cell/16));ctx.fillStyle=R[4];for(let i=0;i<tide;i++)ctx.fillRect(grav<0?u*2+i*u*3:size-u*4-i*u*3,u,u*2,u*2);return}  // one pip per move left
  const u=Math.max(2,Math.round(cell/16)),t=performance.now()/1000,R=RAMPS.verdigris,w=u*3,x0=grav<0?0:size-w;
  for(let y=0;y<size;y+=u){const k=Math.floor((y/u+t*8)%6);ctx.fillStyle=R[k<2?4:k<4?3:2];ctx.fillRect(x0+(grav<0?0:w-u),y,u,u);
    if(k%3===0){ctx.fillStyle=R[2];ctx.fillRect(x0+(grav<0?u:u),y,u,u)}}
  ctx.fillStyle=R[4];for(let i=0;i<tide;i++)ctx.fillRect(grav<0?w+u+i*u*3:size-w-u*3-i*u*3,u,u*2,u*2)}  // one pip per move left
// Star bucket power: tap a gem, then up to 5 random gems of that kind shatter at 1.25x value (free action).
let selMode=STAR;  // which chalice power is choosing a gem: STAR (Goblet) or 4 (Square: Granite)
function startSelect(t){selMode=t||STAR;state='select';const ch=$('choose');ch.textContent=selMode===4?'Choose a block':'Choose a gem';ch.classList.add('on');Sfx.fx('star')||Sfx.forge();
  pop(selMode===4?'<span style="color:#c8c0d8">Grow.</span><small>Tap a gem: the block around it becomes that kind</small>':'<span style="color:#ff9ad5">'+GEMS[STAR].n+' power.</span>')}
// Square power, Granite (Jamil): the 3x3 block around the tapped gem is re-cut into that gem's kind and crashes into one big
// match (free action; specials in the block stay as they are)
function masonPick(r0,c0){const k=grid[r0][c0].t;Stat.act('you','Grow ('+GEMS[k].n+')');$('choose').classList.remove('on');
  const cells=new Set();for(let r=Math.max(0,r0-1);r<=Math.min(N-1,r0+1);r++)for(let c=Math.max(0,c0-1);c<=Math.min(N-1,c0+1);c++){const g=grid[r][c];if(!g||g.t>=SP)continue;
    g.t=k;g.sq=.22;cells.add(r*N+c);pixels(c+.5,r+.5,['#9aa0aa','#6a6470','#d8d0c0'],4,.5);bfxPlay(4,...atCell(c,r),(Math.abs(r-r0)+Math.abs(c-c0))*.06,14,BFX3)}
  bump(c0+.5,r0+.5,1.8,2.8);shake('board');Sfx.anvil();buzz([40,30,80]);floats.push({s:'Grow.',x:c0+.5,y:r0-.4,life:1.4,title:true,col:'#d8d0e8'});
  clearLog();phase='player';firstStep=false;boardDirty=true;finishBlast(cells,0,c0+.5,r0+.5,true,false,true,1,true)}
// Goblet power (Jamil): no choosing now; GOBLET_N random diamonds shatter (it won't fire with fewer on the board) at 1.25x (Varro's pistols, a keepsake, add 3 more)
function gobletBlast(){const ds=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const g=grid[r][c];if(g&&g.t===RED&&!g.pop&&g.dying===undefined)ds.push([r,c])}
  if(!ds.length){pop('<span style="color:#ff9ad5">'+GEMS[STAR].n+' power</span><small>No diamonds to shatter</small>');Sfx.bucket();return}
  const[r,c]=ds[Math.floor(Math.random()*ds.length)];starPick(RED,r,c)}
function starPick(t,r0,c0){Stat.act('you','Goblet power ('+GEMS[t].n+')');const all=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const g=grid[r][c];if(g&&g.t===t&&!g.pop&&g.dying===undefined)all.push(r*N+c)}
  for(let i=all.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[all[i],all[j]]=[all[j],all[i]]}
  const pick=all.slice(0,GOBLET_N);if(!pick.includes(r0*N+c0)&&pick.length===GOBLET_N&&all.includes(r0*N+c0))pick[GOBLET_N-1]=r0*N+c0;
  let vx=0;if(Prog.on('pistols')){const ds=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){const g=grid[r][c],k=r*N+c;if(g&&g.t===RED&&!g.pop&&g.dying===undefined&&!pick.includes(k))ds.push(k)}  // Varro's pistols: 3 more Diamonds
    for(let i=0;i<3&&ds.length;i++){pick.push(ds.splice(Math.floor(Math.random()*ds.length),1)[0]);vx++}}
  clearLog();Sfx.bucket();floats.push({s:'×1.25',x:c0+.5,y:r0-.2,life:1.4});
  pop('<span style="color:#ff9ad5">'+(pick.length-vx)+' '+GEMS[t].n+(pick.length-vx===1?'':'s')+' shattered</span><small>Worth 1.25x'+(vx?' · My revolver shoots '+vx+' Diamond'+(vx>1?'s':''):'')+'</small>');
  state='idle';$('choose').classList.remove('on');const gs=finishBlast(pick,0,c0+.5,r0+.5,true,true,true,1.25);
  if(t===RED){for(let i=gs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[gs[i],gs[j]]=[gs[j],gs[i]]}gs.forEach((g,i)=>{g.bAt=i*GOBLET_GAP;bfxPlay(0,...atCell(g.x,g.y),g.bAt,14,BFX3)});popExtra=0}}  // the Goblet's diamonds go one by one, in random order, so you can watch
// Goblet, crush, cleave and slingshot blasts start a move of their own: their cascades count towards multi-strike (Jamil),
// but only a slide's own kinds can earn a free move (mvSlide)
let mvSlide=false,slideHit=false;  // slideHit: true only while the slide's own opening match resolves
function finishBlast(cells,bonus,x,y,keepSL,healGreens,free,mult,asMatch){firstStep=true;mvSlide=false;
  const gs=[];cells.forEach(k=>{const g=grid[Math.floor(k/N)][k%N];if(keepSL&&g.t===SL)return;g.pop=true;gs.push(g)});
  combo=1;resolve(gs,bonus,x,y,!!asMatch,mult||1,healGreens,!!asMatch);combo=0;
  phase='player';if(!free)pendingTurn=true;setPopOrder(x-.5,y-.5);state='popping';popT=0;return gs;
}
const burstSize=f=>Math.min(7,1+Math.floor(f/.12));
function startCharge(){charge={r:drag.r,c:drag.c,g:drag.g,f:0,T:.7+Math.random()*.1,lv:1,crush:!!drag.crush};state='charging';buzz(15)}
/* ---------- Crush gem ----------
   Every 2nd perfect force hit in a row earns one. Once that burst settles it drops from the top of the column
   and smashes into the second force gem's spot. Held like a force gem (ring already at chain-stage speed);
   a warhammer then crushes the current armour piece. */
function dropCrush(q){state='crushDrop';crushFall={c:q.c,r:q.r,y:-1.4,vy:0};buzz(20)}
function crushDropTick(dt){const f=crushFall;f.vy=Math.min(26,f.vy+60*dt);f.y+=f.vy*dt;
  if(f.y>=f.r){const old=grid[f.r][f.c];if(old&&old.t<TYPES)burstCell(f.c,f.r,old.t,false,true);
    grid[f.r][f.c]=gem(CR,f.c,f.r);grid[f.r][f.c].sq=.25;crushFall=null;Sfx.anvil();buzz([60,30,120]);shake('board',true);bump(f.c+.5,f.r+.5,2.4,2.6);
    pixels(f.c+.5,f.r+.9,['#9aa0aa','#4a4e58','#6e7684','#ffffff'],24,.9);{const b=cv.getBoundingClientRect();fxAnim('impact',b.left+(f.c+.5)*cell,b.top+(f.r+1)*cell)}boardDirty=true;state='idle';afterTurn()}}
// where an armour piece actually is on screen: the centre of its opaque pixels (left pauldron for the shoulders)
function armourSpot(el){const r=el.getBoundingClientRect();if(!el._a)el._a=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
  const W=el.width,H=el.height,half=el.dataset.p==='0';let sx=0,sy=0,n=0;
  for(let y=0;y<H;y+=2)for(let x=0;x<(half?W/2:W);x+=2)if(el._a[(y*W+x)*4+3]>0){sx+=x;sy+=y;n++}
  return n?{x:r.left+sx/n/W*r.width,y:r.top+sy/n/H*r.height}:{x:r.left+r.width/2,y:r.top+r.height*.45}}
function crushAt(ch,kind){Stat.act('you','crush ('+kind+')');const cut=CRUSH_CUT[kind],tgt=target();clearLog();
  const sp=tgt?armourSpot(tgt):(()=>{const r=$('foe').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height*.5}})();
  hammer={x:sp.x,y:sp.y,t:0,hit:false,kind,cut,ch};state='hammer';buzz(30)}
function hammerTick(dt){const h=hammer;h.t+=dt;
  if(!h.hit&&h.t>=.28){h.hit=true;const p=piece();Sfx.crush(h.kind==='perfect');hitStop=.1;shake('foe',true);buzz([90,40,200]);
    burstFx(h.x,h.y,['#d8dde4','#9aa0aa','#4a4e58','#ffffff','#6e7684'],h.kind==='perfect'?50:24,cell*8);if(!stkAnim(1,6,h.x,h.y,24,28,14)){fxAnim('strike',h.x,h.y);fxAnim('puff',h.x,h.y+cell*.8,.1)}else fxAnim('strike',h.x,h.y);rings.push({x:h.x,y:h.y,t:0});
    if(p>=4){const d=Math.round(foe.arm[foe.unbreak?0:3][2]*h.cut*CRUSH_BARE*takeOf());  // August: his unyielding plates (999) aren't a measure; his pauldrons are
    foeHp=Math.max(0,foeHp-d);strikeFx(d,undefined,1);logIt('me','Crush on bare flesh: '+d+' damage');Scars.skin(2);floats.push({s:'-'+d,x:N/2,y:.6,life:1.4,col:CRUSH_COL,big:h.kind==='perfect'})}
    else{let d=Math.min(armDur[p],Math.round(foe.arm[p][2]*h.cut));if(d>=armDur[p]&&brkN>=brkCap)d=armDur[p]-1;armDur[p]-=d;if(armDur[p]<=0)brkN++;Scars.armour(p,true);if(h.kind==='perfect')Scars.armour(p,false);
      const el=$('foe').querySelector('.arm[data-p="'+p+'"]');if(el){flash(el,'struck')}
      floats.push({s:(h.kind==='perfect'?'Crushed. ':'')+'-'+d,x:N/2,y:.6,life:1.5,col:ARM_COL,big:h.kind==='perfect'});
      pop('<span style="color:#d8dde4">'+(h.kind==='perfect'?'Crushed.':'Crush')+'</span><small>'+PIECES[p]+(armDur[p]<=0?' broken.':' -'+d)+'</small>');
      if(armDur[p]<=0)armourSay();if(!rage&&rageDue())rageQueued=true}
    flinch();const f=$('foe');f.classList.remove('hit');void f.offsetWidth;f.classList.add('hit');renderFoe()}
  if(h.t>=.62){hammer=null;const ch=h.ch;finishBlast(new Set([ch.r*N+ch.c]),0,ch.c+.5,ch.r+.5,true)}}
// the warhammer: haft and an iron head with a spike, swung down onto the armour piece
function drawHammer(){const h=hammer;if(!h)return;if(stkOk()){const t=h.t,f=t<.1?0:t<.2?1:t<.28?2:t<.36?3:t<.44?4:5;fctx.save();fctx.globalAlpha=t>.5?Math.max(0,1-(t-.5)/.12):1;stk(fctx,0,f,h.x,h.y,20,40);fctx.restore();return}  // GPT's painted swing, head landing on the armour
  const k=Math.min(1,h.t/.28),e=k*k*k,L=cell*2.4,a=.6+(-Math.PI/2-.6)*e,fade=h.t>.45?Math.max(0,1-(h.t-.45)/.17):1;
  // pivot to the right of the target, so the head arcs over the top and lands squarely on the armour
  fctx.save();fctx.globalAlpha=fade;fctx.translate(h.x+L,h.y);fctx.rotate(a);
  fctx.fillStyle='#1a0d08';fctx.fillRect(-cell*.13,-L-2,cell*.26,L+4);fctx.fillStyle='#5a3418';fctx.fillRect(-cell*.09,-L,cell*.18,L);
  fctx.fillStyle='#c9a23a';fctx.fillRect(-cell*.11,-cell*.5,cell*.22,cell*.12);fctx.fillRect(-cell*.11,-L*.55,cell*.22,cell*.1);
  const hx=-cell*.75,hy=-L-cell*.45;fctx.fillStyle='#1a0d08';fctx.fillRect(hx-2,hy-2,cell*1.5+4,cell*.9+4);
  fctx.fillStyle='#8a909a';fctx.fillRect(hx,hy,cell*1.5,cell*.9);fctx.fillStyle='#d8dde4';fctx.fillRect(hx,hy,cell*1.5,cell*.2);fctx.fillStyle='#4a4e58';fctx.fillRect(hx,hy+cell*.7,cell*1.5,cell*.2);
  fctx.fillStyle='#8a909a';fctx.beginPath();fctx.moveTo(hx+cell*1.5,hy+cell*.2);fctx.lineTo(hx+cell*1.95,hy+cell*.45);fctx.lineTo(hx+cell*1.5,hy+cell*.7);fctx.fill();
  if(k<1){fctx.globalAlpha=fade*.25;fctx.fillStyle='#d8dde4';fctx.fillRect(hx,hy-cell*.3,cell*1.5,cell*.25)}
  fctx.restore()}
// Cleave slid onto another cleave (Jamil): the dragged one is spent, the one it lands on becomes a Cross cleave that also clears its row.
// The player trades a cleave (and its chain link) for reach. Free, like a cleave.
function crossMerge(D,T){Stat.act('you','cross cleave');T.x2=1;T.sq=.3;freeMove=true;Sfx.forge();Sfx.fx('star');buzz([30,30,60]);
  forges.push({x:t0(T).x,y:t0(T).y,t:0,sl:false,src:[{x:D.o,y:D.r}]});floats.push({s:'Cross cleave.',x:T.x+.5,y:T.y-.1,life:1.6,col:'#ffd166'});
  finishBlast(new Set([D.r*N+D.o]),0,D.o+.5,D.r+.5,true,false,true)}
const t0=g=>({x:g.x,y:g.y});
function burstAt(r0,c0,rad,ok,perfect){Stat.act('you',ok==='tap'?'cleave (tap)':ok===false?'cleave (fizzle)':perfect?'cleave (perfect, link '+(chainN+1)+')':'cleave');
  clearLog();if(ok!==false){Sfx.gold(!!perfect,perfect?chainN:0);const b=cv.getBoundingClientRect();fxAnim('cleave',b.left+(c0+.5)*cell,b.top+(r0+.5)*cell)}  // each chain link rings higher
  if(!perfect)chainN=0;
  const cells=new Set([r0*N+c0]);
  for(let r=Math.max(0,r0-rad);r<=Math.min(N-1,r0+rad);r++){const t=grid[r][c0].t;if(r!==r0&&(t>=SP))continue;cells.add(r*N+c0)}
  if(grid[r0][c0].x2)for(let c=Math.max(0,c0-rad);c<=Math.min(N-1,c0+rad);c++){if(c!==c0&&grid[r0][c].t>=SP)continue;cells.add(r0*N+c)}  // Cross cleave: its row too
  const n=1;freeMove=true;let earned=0;for(let i=0;i<n;i++)earned+=3+Math.floor(Math.random()*3);money+=earned;hud();{const b=cv.getBoundingClientRect();fxAnim('coin',b.left+(c0+.5)*cell,b.top+(r0+.5)*cell)}floats.push({s:'+'+earned+' gold',x:c0+.5,y:r0+.9,life:1.6});
  try{localStorage.setItem('gothicmatchr-gold',money)}catch(e){}
  // the cleave shatters every ordinary gem in its own column within reach (specials are skipped). Diamonds it shatters
  // burn you, as matching them does: the tradeoff (Jamil); a perfect release cuts them clean. (Perfect releases no longer snipe random diamonds elsewhere.)
  const burnt=[...cells].filter(k=>grid[Math.floor(k/N)][k%N].t===RED).length;if(NIGHT_ON&&perfect){nightF.link+=10*(chainN+1);nightF.dia+=5*burnt}  // Long Night: chain links, Diamonds cut clean
  const gs=finishBlast(cells,20*rad+30*(n-1),c0+.5,r0+.5,true);
  if(burnt&&!perfect)hurtMe(burnOf(burnt,1),'Diamonds burn me',true);  // a perfect cleave cuts Diamonds clean, no burn (Jamil 1 Dec: chains are the way through a crowded board)
  for(const g of gs)if(g.t<TYPES)g.cut=perfect?2:1;
  if(ok&&ok!=='tap'){const b=cv.getBoundingClientRect();holy.push({x:b.left+(c0+.5)*cell,top:b.top,bot:b.bottom,w:cell*.92,l:b.left,r:b.right,ry:grid[r0][c0].x2?b.top+(r0+.5)*cell:undefined,t:0,gold:!!perfect})}
  if(ok&&ok!=='tap'&&stkOk()){const b=cv.getBoundingClientRect();blades.push({x:b.left+(c0+.5)*cell,top:b.top-cell*1.5,bot:b.bottom,t:0,gold:!!perfect})}  // the spectral greatsword drops down the column  // cleaved gems split along the cut when they burst (splitGem), instead of popping
  if(ok==='tap'){pixels(c0+.5,r0+.5,[GOLD_R[5],GOLD_R[4]],10,.6);buzz(40)}
  else if(ok){
    pixels(c0+.5,r0+.5,perfect?[GOLD_R[6],GOLD_R[5],GOLD_R[4],GOLD_R[3]]:[SILV_R[6],SILV_R[5],SILV_R[4],GOLD_R[4]],24,1);  // palette sparks, fewer (Jamil: on brand)
    if(!(perfect&&chainN+1>=CHAIN_MAX))floats.push({s:(perfect?'Perfect cleave.':'Cleave.')+(n>1?' Chain x'+n:''),x:c0+.5,y:r0-.3,life:1.6});flinch();buzz(perfect?[60,40,120]:90);shake();bump(c0+.5,r0+.5,perfect?2.2:1.4,2.6);
    if(perfect){
      chainN=chainN+1;if(chainN===1)chainBase=FORCE_CUT[0]+Math.random()*(FORCE_CUT[1]-FORCE_CUT[0]);if(chainN===3)crushQ={r:r0,c:c0};  /* one crush, on the 3rd link only (Jamil 4 Dec; was every 2nd) */const pct=chainBase+4*(chainN-1)+(Prog.on('gauche')?5:0);
      let tot=0;const broke=[],ap=piece();if(ap<4){let left=Math.round(foe.arm[ap][2]*pct/100),i=ap;Scars.armour(ap,false);  // only the current piece is cut (Jamil); what's left over carries to the next
        while(left>0&&i<4&&!(foe.unbreak&&i>=1)){if(armDur[i]<=0){i++;continue}let d=Math.min(left,armDur[i]);if(d>=armDur[i]&&brkN>=brkCap)d=armDur[i]-1;armDur[i]-=d;left-=d;tot+=d;if(armDur[i]<=0){broke.push(PIECES[i]);brkN++;i++}else break}}
      let maxed=false;if(chainN>=CHAIN_MAX){maxed=true;  // BRUTAL BLOW (the 5th perfect cleave in a row): a show, not a reward (Jamil): no extra armour or gold
        floats.push({s:'Brutal blow.',x:N/2,y:N*.3,life:2.4,title:true,col:'#ffd166'});say('flinch',true);sparks(4);
        hitStop=.22;shake('foe',true);bump(N/2,N/2,1.4,4);Sfx.boom(4);Sfx.anvil();L8('#ffd166',.5,.5,1.1,1.1,.6);buzz([80,40,80,40,200]);
        const br=cv.getBoundingClientRect();rings.push({x:br.left+br.width/2,y:br.top+br.height*.4,t:0});setTimeout(()=>rings.push({x:br.left+br.width/2,y:br.top+br.height*.4,t:0}),140);
        burstFx(br.left+br.width/2,br.top+br.height*.4,['#fff2c4','#ffd166','#c9a24a','#ffffff'],lowFx?30:60,cell*9)}
      if(!rage&&rageDue())rageQueued=true
      boardDirty=true;
      const f=$('foe');f.classList.remove('hit');void f.offsetWidth;f.classList.add('hit');renderFoe();
      if(chainN>=3&&foe.lines.chain)sayText(foe.lines.chain[Math.floor(Math.random()*foe.lines.chain.length)]);pop('<span style="color:#ffd166">'+(maxed?'Brutal blow.':chainN>1?'Cleave chain x'+chainN:'Perfect cleave.')+'</span><small>'+(ap<4?PIECES[ap].toLowerCase()+' -'+Math.round(pct)+'% ('+tot+')':'no armour left')+(broke.length?' · '+broke.join(' and ')+' broken.':'')+'</small>');if(chainN>=CHAIN_MAX)chainN=0}
  }else floats.push({s:'Missed.',x:c0+.5,y:r0-.3,life:1.2});
}
const GOLD_R=RAMPS.gold,SILV_R=RAMPS.silver;
// a cleaved gem splits down the blade's line: its two halves slide apart and fall (debris layer, never rotated), a pale
// sliver of light along the cut (gold on a perfect cleave)
// Jamil 3 Dec ("explosions more impressive"): a popped gem breaks into chunks of its own pixels that burst out and fall
// (debris layer, never rotated), with a ring of art pixels in its colour; deeper cascades hit harder. ?pops=old = the old pop.
const POPS_OLD=/[?&]pops=old/.test(location.search),SHARD_CACHE=new Map();
function gemShards(g){if(POPS_OLD||g.t>=TYPES)return;const im=sprites[g.t];if(!im)return;const br=cv.getBoundingClientRect(),cx=br.left+(g.x+.5)*cell,cy=br.top+(g.y+.5)*cell;
  const pw=COLORS[g.t]?COLORS[g.t][0]:'#ffffff';if(rings.length<24)rings.push({x:cx,y:cy,t:0,px:1,col:pw,big:combo>1});
  if(lowFx||debris.length>48)return;let Q=SHARD_CACHE.get(im);
  if(!Q){Q=[];const W=im.width,H=im.height,hw=Math.floor(W/2),hh=Math.floor(H/2);for(const[qx,qy]of[[0,0],[1,0],[0,1],[1,1]]){const c=document.createElement('canvas');c.width=hw;c.height=hh;
    c.getContext('2d').drawImage(im,qx*hw,qy*hh,hw,hh,0,0,hw,hh);c.qx=qx;c.qy=qy;Q.push(c)}SHARD_CACHE.set(im,Q)}
  const f=1+Math.min(3,Math.max(0,combo-1))*.22;  // a deeper cascade throws harder
  for(const c of Q){const dx=c.qx?1:-1,dy=c.qy?1:-1;
    debris.push({c,x:cx+dx*cell*.22,y:cy+dy*cell*.22,w:cell*.5,h:cell*.5,vx:dx*cell*(2.2+Math.random()*2.2)*f,vy:(dy<0?-1:-.35)*cell*(3+Math.random()*2.5)*f,g:1.1,drag:.6,r:0,vr:0,t:.5})}}
function splitGem(g){const im=sprites[g.t];if(!im||debris.length>56){burstCell(g.x,g.y,g.t,false);return}const br=cv.getBoundingClientRect(),W=im.width,H=im.height,h2=Math.floor(W/2);
  const kick=.75+Math.random()*.5,lean=(Math.random()-.5)*.6;  // each gem its own blow, and its cut a touch off-centre: one half flies a little further
  for(const sd of[-1,1]){const c=document.createElement('canvas');c.width=h2;c.height=H;c.getContext('2d').drawImage(im,sd<0?0:W-h2,0,h2,H,0,0,h2,H);
    debris.push({c,x:br.left+(g.x+.5+sd*.25)*cell,y:br.top+(g.y+.5)*cell,w:cell/2,h:cell,vx:sd*cell*kick*(1+sd*lean)*(1+Math.random()*.5),vy:-cell*kick*(1.2+Math.random()*1.4),g:.85+Math.random()*.3,drag:Math.random()*1.5,r:0,vr:0,t:.25})}
  if(stkAnim(g.cut>1?5:4,5,br.left+(g.x+.5)*cell,br.top+(g.y+.5)*cell,24,24,16))return;
  const col=g.cut>1?[GOLD_R[6],GOLD_R[5]]:[SILV_R[6],SILV_R[5]];for(let i=0;i<3;i++)capPush(parts,{x:g.x+.5,y:g.y+.2+i*.3,vx:0,vy:0,life:.25,s:.06,col:col[i&1]})}
function pixels(x,y,cols,n,sp){
  for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(1.5+Math.random()*5)*sp;
    capPush(parts,{x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2*sp,life:.6+Math.random()*.6,s:.07+Math.random()*.09,col:cols[Math.floor(Math.random()*cols.length)]})}
}
// a breath puff from the enemy's mouth on each heavy exhale (danger state): a few pale pixels drifting out and up
function breathPuff(){if(lowFx)return;const f=document.querySelector('#foe .fig');if(!f)return;const r=f.getBoundingClientRect(),s=r.width/180;
  const mx=r.left+r.width*.5,my=r.top+r.height*((78+(foe.headDy||0)+7)/170);
  for(let i=0;i<5;i++){if(fxp.length>=PCAP())break;fxp.push({x:mx+(Math.random()-.5)*s*3,y:my,vx:-s*(4+Math.random()*8),vy:-s*(6+Math.random()*6),life:.55+Math.random()*.35,s:Math.round(s*(1+Math.random())),col:'rgba(232,226,240,.55)',puff:1})}}
function flinch(big){if(Math.random()<.6)say('flinch');Crow.fluster();wince(big)}
// every blow that lands on the foe: the wince face and a shove; a big blow (big) makes them reel back further and longer (Jamil 1 Dec)
function wince(big){const f=$('foe');if(f.classList.contains('down'))return;f.classList.remove('flinch','reel');void f.offsetWidth;f.classList.add('flinch');if(big)f.classList.add('reel');clearTimeout(flT);flT=setTimeout(()=>f.classList.remove('flinch','reel'),big?1500:1100)}
/* ---------- slingshot ---------- */
const fx=document.getElementById('fx'),fctx=fx.getContext('2d');let proj=null,fxp=[],rings=[],fxDrawn=true;
function sizeFx(){const d=Math.min(window.devicePixelRatio||1,FX_DPR());fxDrawn=true;fx.width=innerWidth*d;fx.height=innerHeight*d;fx.style.width=innerWidth+'px';fx.style.height=innerHeight+'px';fctx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',sizeFx);
const target=()=>piece()>=4?$('foe').querySelector('.fig .basec')||$('foe').querySelector('.fig canvas:not([class])'):$('foe').querySelector('.arm[data-p="'+piece()+'"]');
function setTarget(on){$('foe').querySelectorAll('.arm').forEach(a=>a.classList.remove('target'));if(!on)return;
  if(piece()<4){$('foe').querySelectorAll('.arm').forEach(a=>{if(armDur[a.dataset.p]>0)a.classList.add('target')});return}
  const t=target();if(t)t.classList.add('target')}
function pixHit(el,x,y){if(!el||el.classList.contains('off'))return false;const r=el.getBoundingClientRect();
  if(x<r.left||x>r.right||y<r.top||y>r.bottom)return false;
  if(!el._a)el._a=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
  const px=Math.floor((x-r.left)/r.width*el.width),py=Math.floor((y-r.top)/r.height*el.height);return el._a[(py*el.width+px)*4+3]>0}
// the slingshot stone stops at the first thing on the figure it reaches (Jamil 1 Dec audit: it used to fly through every piece
// but the current one, so shots missed, landed on the first piece, or carried on up to the hat): any intact armour piece,
// front-most first, is hit where it is; the face inside an intact helmet's outline is the helmet; anything else on the body
// (skin, cloth, hair) is a body hit. The rig's arms aren't solid.
function slingHit(x,y){const f=$('foe');for(const p of(foe&&foe.shirtOver?[0,1,2,3]:[0,1,3,2])){if(armDur[p]<=0)continue;const el=f.querySelector('.arm[data-p="'+p+'"]');if(pixHit(el,x,y))return el}
  const b=f.querySelector('.fig .basec');if(!b||!pixHit(b,x,y))return null;
  const h=f.querySelector('.arm[data-p="1"]');if(armDur[1]>0&&h&&!h.classList.contains('off')&&inBox(h,x,y))return h;
  if(piece()<4)b.dataset.skin=1;return b}
// is (x,y) inside the bounding box of el's opaque pixels, stretched down to take in the chin? (cached per canvas)
function inBox(el,x,y){if(!el)return false;if(!el._a)el._a=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
  if(!el._bb){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let j=0;j<el.height;j++)for(let i=0;i<el.width;i++)if(el._a[(j*el.width+i)*4+3]>0){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j}el._bb=[x0,y0,x1,y1+Math.round((y1-y0)*.4)]}  // reaches 40% lower: the chin and neck under a hood or helm
  const r=el.getBoundingClientRect(),px=(x-r.left)/r.width*el.width,py=(y-r.top)/r.height*el.height,B=el._bb;return px>=B[0]&&px<=B[2]&&py>=B[1]&&py<=B[3]}
// only skin counts (Jamil: Jack's bandage wraps and cloaks said "bare skin"): the body pixel's nearest palette colour is in the skin ramp
const skinMemo={},JACK_FACE_END=Math.ceil(85*PS);  // Jack's face starts at base-canvas y=29 and runs to y=85 (FACES is private to pixel.js)
function isSkin(el,x,y){const r=el.getBoundingClientRect(),W=el.width,px=Math.floor((x-r.left)/r.width*W),py=Math.floor((y-r.top)/r.height*el.height),i=(py*W+px)*4,a=el._a,k=a[i]<<16|a[i+1]<<8|a[i+2];
  // Jack's imported wraps were snapped to warm skin colours; only his face is exposed on the base layer.
  if(foe&&foe.key==='Jack'&&py>=JACK_FACE_END)return false;
  if(k in skinMemo)return skinMemo[k];let best=1e9,fam='';
  for(const f in RAMPS)for(const h of RAMPS[f]){const v=parseInt(h.slice(1),16),d=((v>>16)-a[i])**2+(((v>>8)&255)-a[i+1])**2+((v&255)-a[i+2])**2;if(d<best){best=d;fam=f}}
  return skinMemo[k]=fam==='skin'}
// where the stone will land (Jamil 1 Dec): the angle sets the direction, the pull how far up the stage it flies (a weak pull drops
// it just above the board, a full pull reaches the top); the aim shows a crosshair there and the stone hits what is under it
function slingLand(D){const br=cv.getBoundingClientRect(),st=$('stage').getBoundingClientRect(),L=Math.hypot(D.px,D.py)||1,ux=-D.px/L,uy=-D.py/L,
    ox=br.left+(D.c+.5)*cell,oy=br.top+(D.r+.5)*cell,p0=SLING_MIN_PULL/2.2,pl=Math.min(1,L/(cell*2.2)),f=.05+.75*Math.max(0,(pl-p0)/(1-p0)),
    y=br.top-f*(br.top-st.top),t=(oy-y)/Math.max(.05,-uy);
  return {x:Math.max(st.left+2,Math.min(st.right-2,ox+ux*t)),y}}
const slingOk=D=>D.py>cell*SLING_MIN_DOWN&&Math.hypot(D.px,D.py)>cell*SLING_MIN_PULL;
function fireSling(D){Stat.act('you','slingshot');
  const br=cv.getBoundingClientRect(),L=Math.hypot(D.px,D.py),sp=8.5*cell;
  const land=slingLand(D),ox0=br.left+(D.c+.5)*cell,oy0=br.top+(D.r+.5)*cell,LL=Math.hypot(land.x-ox0,land.y-oy0)||1;
  proj={tx:land.x,ty:land.y,x:ox0,y:oy0,vx:(land.x-ox0)/LL*sp,vy:(land.y-oy0)/LL*sp,cells:new Set([D.r*N+D.c]),pushed:new Set(),trail:[],spin:0,lv:D.g.lv||0};
  if(foe&&foe.familiar)Crow.dodge(land.x,land.y,LL/sp*1000-180);  // Silent hops out of the stone's way (Jamil 2 Dec)
  D.g.dying=0;state='sling';buzz(30);Sfx.sling();
}
function endSling(hit){
  const p=proj;proj=null;
  const boost=1+SLING_BUFF*(p.lv||0);fireBoost=boost;
  if(hit&&p.skin){const d=Math.round(SLING_SKIN*boost*takeOf());foeHp=Math.max(0,foeHp-d);renderFoe();flash($('pwBar').parentNode,'bump');
    strikeFx(d,undefined,1);Scars.skin(1);floats.push({s:'-'+d,x:N/2,y:.6,life:1.4,col:SLING_COL});logIt('me','Slingshot on bare skin: '+d+' damage');
    pop('<span style="color:#7ff5e1">Body hit.</span><small>−'+d+'</small>');Stat.note('sling body');flinch();shake('foe',true);Sfx.drain();Sfx.fx('slinghit');buzz([40,30,90])}
  else if(hit&&foe.unbreak&&p.hitP>=1&&p.hitP<4&&armDur[p.hitP]>0){pop('<span style="color:#7ff5e1">Unyielding.</span><small>The stone rings off '+PIECES[p.hitP]+'</small>');Sfx.clunk();shake('foe');buzz(20)}  // August's plates past the pauldrons don't give
  else if(hit&&piece()>=4){turns=Math.min((foeEvery())+1,turns+1);renderFoe();flash($('turns'),'bump');  // a bare enemy is staggered (Jamil): their turn one later (the summon bar is untouched: damage fills it)
    pop('<span style="color:#7ff5e1">Staggered.</span><small>'+fn()+' '+fv('reels')+': turn delayed</small>');floats.push({s:'Staggered.',x:N/2,y:N*.3,life:1.8,title:true,col:'#7ff5e1'});
    Stat.note('sling stagger');say('flinch',true);flinch();shake('foe',true);sparks(2);Sfx.drain();Sfx.fx('slinghit');buzz([40,30,90])}
  else if(hit&&p.hitP!==undefined&&p.hitP<4&&p.hitP>piece()){const q=p.hitP,w=foe.arm[q][0];pop('<span style="color:#7ff5e1">Direct hit.</span><small>'+PIECES[q]+' takes a '+GEMS[w].n+' blast</small>');fire(w,undefined,q);flinch();shake();buzz([40,30,90])}
  else if(hit){const w=foe.arm[piece()][0];pop('<span style="color:#7ff5e1">Direct hit.</span><small>'+PIECES[piece()]+' takes a '+GEMS[w].n+' blast</small>');fire(w);flinch();shake();buzz([40,30,90])}
  else floats.push({s:'Missed.',x:N/2,y:.6,life:1.2});
  fireBoost=1;finishBlast(p.cells,20*p.cells.size+(hit?100:0),N/2,N/2,false,true,true);
}
// a weak pull: the band goes slack and wobbles back to rest
let slacks=[];
function slack(D){Sfx.snap();buzz(10);slacks.push({c:D.c,r:D.r,px:D.px,py:D.py,t:0})}
/* GPT's effects atlas (img/fx.png, tools/art/import_fx.py): one effect per row, frames left to right, 54x39 art px per
   cell, drawn at the board's art pixel size (artPx). fxAnim plays a row once; burstFx throws a few grit/shard sprites. */
const FXS=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/fx.png?v=dev'}),FXW=54,FXH=39,
  FXR={grit:0,shard:1,strike:2,impact:3,cleave:4,plate:5,coin:6,heal:7,rot:8,block:9,puff:10},FXN=[6,6,5,6,6,5,6,6,6,5,4],
  FXGROUND={impact:1,puff:1},FXMETAL=/eceef2|c4cad2|9aa2ae|d8dde4|9aa0aa/i,FXEARTH=/6e4a30|4a3020|7a5a3a|c8a070|a89880|c4945e/i;
let anims=[];
/* GPT's spell atlas (img/spells.png, tools/art/import_spells.py): 20 rows x 6 frames, 56x52 art px per cell, drawn at the
   board's art pixel size. Rows: 0 blast charge, 1 blast impact, 2 wisp, 3/4 eldritch portal open/loop, 5/6 hell portal open/loop,
   7 eldritch tear, 8 ward raise, 9 fist smash, 10 knife, 11 flaming stone, 12 hellfire impact, 13 arrow (4), 14 sling stone (4),
   15 vial, 16 vial shatter, 17 frost, 18 chains, 19 undertow wave. ?classic keeps the code-drawn spells. */
const SPS=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/spells.png?v=dev'}),SPW=56,SPH=52;
const spOk=()=>SPS&&SPS.naturalWidth&&typeof ART2!=='undefined'&&ART2;
function spr(c,row,f,x,y,flip){const z=cell/30,w=Math.round(SPW*z),h=Math.round(SPH*z),X=Math.round(x),Y=Math.round(y-h/2);
  if(!flip)return c.drawImage(SPS,f*SPW,row*SPH,SPW,SPH,X-Math.round(w/2),Y,w,h);c.save();c.translate(X,0);c.scale(-1,1);c.drawImage(SPS,f*SPW,row*SPH,SPW,SPH,-Math.round(w/2),Y,w,h);c.restore()}
/* GPT's board effects (img/board_fx.png, tools/art/import_board_fx.py): 6 rows x 6 frames of 48 art px, drawn at the board's
   art pixel (cell/30), never rotated or scaled further. Rows: 0 sword cut tile (bottom-left to top-right, tiles corner to corner),
   1 cut tip, 2 cut scar, 3 sea gust tile (left to right, seamless loop), 4 spray burst, 5 chain lash. ?classic keeps the code-drawn ones. */
const BFX=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/board_fx.png?v=dev'}),BFT=48;
const bfxOk=()=>BFX&&BFX.naturalWidth&&typeof ART2!=='undefined'&&ART2;
/* second sheet (img/board_fx2.png, board_fx2_gpt_prompt.txt, import_board_fx.py board_fx2): 0 bottle smash (Harrow), 1 crow snatch
   (Morwen; the stone wears my HP green), 2 dog dig (Lorcan), 3 gold seal (August3 forbids), 4 powder blast (Oren), 5 rock burst (war pick), 6 chain tile */
const BFX2=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/board_fx2.png?v=dev'});
const bfx2Ok=()=>BFX2&&BFX2.naturalWidth&&typeof ART2!=='undefined'&&ART2;
/* third sheet, the player's side (img/board_fx3.png, board_fx3_gpt_prompt.txt, import_board_fx.py board_fx3): 0 diamond shatter
   (Goblet power, fives), 1 holy splash (holy water), 2 heal bloom (draught, on my HP bar), 3 hourglass (on the Moves counter), 4 grow spread */
const BFX3=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/board_fx3.png?v=dev'});
/* fourth sheet, the curses (img/board_fx4.png, board_fx4_gpt_prompt.txt, import_board_fx.py board_fx4): 0 mirror edge, horizontal
   (strip at art rows 16-32), 1 mirror edge, vertical (strip at art cols 16-31), 2 stillness eye, 3 undertow current (flows left to right) */
const BFX4=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/board_fx4.png?v=dev'});
const bfx4Ok=()=>BFX4&&BFX4.naturalWidth&&typeof ART2!=='undefined'&&ART2;
const atCell=(c,r)=>{const br=cv.getBoundingClientRect();return[br.left+(c+.5)*cell,br.top+(r+.5)*cell]};
function healBloom(){const v=$('vbMe').getBoundingClientRect(),y=v.bottom-v.height*hp/MAXHP;for(let i=0;i<3;i++)bfxPlay(2,v.left+cell*.55,y+i*cell*.7,i*.12,11,BFX3)}  // on the bar's inner side, clear of the screen edge
let fxBusyUntil=0;  // keeps the board redrawing while a board_fx animation drawn on it (seal, bind) runs
function bfx(c,row,f,x,y,flip,img){img=img||BFX;const w=Math.round(BFT*cell/30),X=Math.round(x),Y=Math.round(y);c.imageSmoothingEnabled=false;
  if(!flip)return c.drawImage(img,f*BFT,row*BFT,BFT,BFT,X,Y,w,w);c.save();c.translate(X+w,Y);c.scale(-1,1);c.drawImage(img,f*BFT,row*BFT,BFT,BFT,0,0,w,w);c.restore()}
let bfxA=[];  // one-shot board effects on the fx canvas: {row,x,y (screen centre),t,fps}
function bfxPlay(row,x,y,delay,fps,img){img=img||BFX;if(!(img&&img.naturalWidth&&typeof ART2!=='undefined'&&ART2)||bfxA.length>(lowFx?8:20))return false;bfxA.push({row,x,y,t:-(delay||0),fps:fps||14,img});return true}
function drawBfxA(){if(!bfxA.length)return;const w=BFT*cell/30;for(const a of bfxA){if(a.t<0)continue;const f=Math.floor(a.t*a.fps);if(f<6)bfx(fctx,a.row,f,a.x-w/2,a.y-w/2,false,a.img)}}
// Cross Slash with the painted cut: each stroke's tip races along a board diagonal (tiles laid corner to corner), the wake
// blooms and thins behind it, then a scar lingers. "/" strokes use the art as painted (rising left to right); "\" strokes mirror it.
const XS_SWEEP=.18;
// Zabulon's rage (Jamil 6 Dec: was a fist smash): the scythe reaps one wide arc across the board. The arc's centre sits above
// the board (where Zabulon stands), its radius varies; the gems in a band about the arc die as the blade passes them.
const REAP_T=.5,REAP_BAND=.95;let reap=null;
function reapStart(cells){const cy=-3,R=5.6+Math.random()*1.8,dir=Math.random()<.5?1:-1,list=[],ang=[];
  for(const[r,c]of cells){const dx=c+.5-N/2,dy=r+.5-cy;if(Math.abs(Math.hypot(dx,dy)-R)<REAP_BAND){list.push([r,c]);ang.push(Math.atan2(dy,dx))}}
  const a0=Math.acos(Math.min(1,(N/2+.5)/R)),A0=dir>0?Math.PI-a0:a0,A1=dir>0?a0:Math.PI-a0;  // sweep across the board's width
  const k=list.map((_,i)=>i).sort((i,j)=>dir*(ang[j]-ang[i]));
  rq.list=k.map(i=>list[i]);rq.at=k.map(i=>Math.max(0,Math.min(1,(ang[i]-A0)/(A1-A0)))*REAP_T);
  reap={t:-RAGE_READ,cy,R,A0,A1}}
function reapTick(dt){if(!reap)return;const t0=reap.t;reap.t+=dt;if(t0<0&&reap.t>=0){Sfx.snap();setTimeout(()=>Sfx.crush(true),140);buzz([40,30,90]);shake('board')}
  if(reap.t>REAP_T+.6)reap=null}
function drawReap(){if(!reap||reap.t<0)return;const br=cv.getBoundingClientRect(),P=Math.max(2,Math.round(cell/15)),t=reap.t,
    head=Math.min(1,t/REAP_T),Ah=reap.A0+(reap.A1-reap.A0)*head,cx=br.left+br.width/2,cy=br.top+reap.cy*cell,R=reap.R*cell,
    S=RAMPS.silver,V=RAMPS.violet,fade=t>REAP_T?1-(t-REAP_T)/.6:1;
  fctx.save();fctx.beginPath();fctx.rect(br.left,br.top,br.width,br.height);fctx.clip();
  for(let y=Math.floor(br.top/P)*P;y<br.bottom;y+=P)for(let x=Math.floor(br.left/P)*P;x<br.right;x+=P){
    const dx=x+P/2-cx,dy=y+P/2-cy,dr=(Math.hypot(dx,dy)-R)/P;if(dr<-7||dr>3)continue;
    const a=Math.atan2(dy,dx),f=(a-reap.A0)/(reap.A1-reap.A0);if(f<-.02||f>head)continue;
    const age=(head-f)*REAP_T+Math.max(0,t-REAP_T);let col=null,al=1;
    if(age<.07){col=dr>=0&&dr<1?S[6]:dr>=-1&&dr<0?S[6]:dr>=1&&dr<2?S[4]:dr>=-4&&dr<-1?S[5]:dr>=-7&&dr<-4?V[4]:null}  // the blade: bright edge, steel back, dark trail
    else if(age<.3){al=1-(age-.07)/.23;col=dr>=-1&&dr<1?S[5]:dr>=-4&&dr<-1?V[3]:null}  // the wake
    else{al=.9*fade;col=dr>=0&&dr<1?V[4]:dr>=-1&&dr<0?V[2]:null}  // the scar lingers, then fades
    if(!col||al<=0)continue;fctx.globalAlpha=al;fctx.fillStyle=col;fctx.fillRect(x,y,P,P)}
  fctx.globalAlpha=1;fctx.restore()}
function drawXslashArt(){const br=cv.getBoundingClientRect(),t=xslash.t,w=BFT*cell/30,D=br.width,n=Math.ceil(D/w);fctx.save();fctx.beginPath();fctx.rect(br.left,br.top,br.width,br.height);fctx.clip();  // the last tile overshoots the corner: keep the cut on the board

  const strokes=xslash.d===0?[[0,0]]:xslash.d===1?[[1,0]]:[[0,0],[1,.14]];
  for(const[dir,delay]of strokes){const T=t-delay;if(T<0)continue;const head=Math.min(1,T/XS_SWEEP)*D;
    for(let i=0;i<n;i++){const s0=i*w;if(s0>head)break;  // tile i spans s0..s0+w along the diagonal, from the stroke's start corner
      const X=dir?br.left+s0:br.right-s0-w,Y=br.bottom-s0-w,flip=!dir;  // both strokes rise from the bottom corners
      const passed=(s0+w)/D*XS_SWEEP,age=T-passed;
      if(age<0){bfx(fctx,1,Math.min(2,Math.floor(T/XS_SWEEP*3)),X,Y,flip);continue}  // the tip
      const f=1+Math.floor(age/.07);if(f<=5)bfx(fctx,0,f,X,Y,flip);
      const sf=Math.floor((age-.28)/.11);if(age>.28&&sf<6)bfx(fctx,2,sf,X,Y,flip)}}fctx.restore()}
function wardIco(){if(!spOk())return icons[1];if(!wardIco.u){const c=document.createElement('canvas');c.width=c.height=38;c.getContext("2d").drawImage(SPS,4*SPW+11,8*SPH+7,34,38,2,0,34,38);  // the ward badge and its flying icon: GPT's ward shield (spell row 8)
  try{wardIco.u=c.toDataURL()}catch(e){return icons[1]}}return wardIco.u}
/* GPT's strikes sheet (img/strikes.png, tools/art/import_strikes.py): 6 x 6 cells of 48 art px, drawn at 2x the board's
   art pixel (cell/15). Rows: 0 hammer swing (head strikes at art px 20,40), 1 crush impact, 2/3 greatsword silver/gold
   (4 frames, point down), 4/5 cut flash silver/gold (5 frames). */
const STK=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/strikes.png?v=dev'}),STC=48;
const stkOk=()=>STK&&STK.naturalWidth&&typeof ART2!=='undefined'&&ART2;
function stk(c,row,f,x,y,ax,ay,sc){const z=cell/(sc||15),w=Math.round(STC*z);c.drawImage(STK,f*STC,row*STC,STC,STC,Math.round(x-ax*z),Math.round(y-ay*z),w,w)}
/* Final blow (Jamil 4 Dec): the fourth strike of a Flurry ends in one huge blow to the centre of the chest. GPT's sheet
   img/final_blow.png (tools/art/final_blow_gpt_prompt.txt -> import_final_blow.py): 4 x 3 cells of 77 x 103 art px, 12 frames,
   anchor = art px (38,76), the impact point. Until it exists: the gold greatsword and the crush impact from strikes.png, twice their size. */
const FBI=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/final_blow.png?v=dev'}),FBW=77,FBH=103,FBN=12;
function finalBlow(){const base=$('foe').querySelector('.basec');if(!base)return;const r=base.getBoundingClientRect(),B=figBox(base,r),x=B[0]+B[2]*.5,y=B[1]+B[3]*.55;
  Stat.note('final blow');const art=FBI&&FBI.naturalWidth;
  const stg=$('stage');stg.classList.add('slash');setTimeout(()=>stg.classList.remove('slash'),(art?FBN/16:.8)*1000+250);  // dim the stage while the slash runs
  if(art)anims.push({fb:1,k:1,n:FBN,fps:16,x,y:y+B[3]*.08,t:0});  // the painted blow sits a little lower (Jamil 4 Dec)
  else if(stkOk()){anims.push({k:1,r:3,n:4,fps:18,x,y,ax:24,ay:46,sc:10,t:0});anims.push({k:1,r:1,n:6,fps:14,x,y:y+cell*.3,ax:24,ay:44,sc:10,t:-.12})}
  setTimeout(()=>{hitStop=Math.max(hitStop,.22);shake('all',true);shake('foe',true);Sfx.boom(4);Sfx.fx('final')||Sfx.crush(true);buzz([140,40,240]);HD.moment();  // the thud lands with the sword (frame 4)
    L8('#fff2c4',.7,.5,.4,.5,.95);burstFx(x,y,['#ffffff','#fff3c4','#e8d08a','#c9a24a'],lowFx?20:56,cell*11)},art?3000/16:0)}
function stkAnim(row,n,x,y,ax,ay,fps,delay){if(!stkOk()||anims.length>=(lowFx?6:14))return false;anims.push({k:1,r:row,n,fps:fps||14,x,y,ax,ay,t:-(delay||0)});return true}
function spellAnim(row,x,y,delay,fps){if(!spOk()||anims.length>=(lowFx?6:14))return false;anims.push({s:1,r:row,n:6,fps:fps||12,x,y,t:-(delay||0)});return true}
const fxOk=()=>FXS&&FXS.naturalWidth&&typeof ART2!=='undefined'&&ART2;
function fxAnim(k,x,y,delay){if(!fxOk()||anims.length>=(lowFx?6:14))return;anims.push({r:FXR[k],g:!!FXGROUND[k],x,y,t:-(delay||0)})}
function drawAnims(){const z=cell/30,w=Math.round(FXW*z),h=Math.round(FXH*z);
  for(const a of anims){if(a.fb){const f=Math.floor(a.t*a.fps);if(f>=0&&f<a.n){const z=cell/15;fctx.drawImage(FBI,(f%4)*FBW,Math.floor(f/4)*FBH,FBW,FBH,Math.round(a.x-38*z),Math.round(a.y-76*z),Math.round(FBW*z),Math.round(FBH*z))}continue}
    if(a.k){const f=Math.floor(a.t*a.fps);if(f>=0&&f<a.n)stk(fctx,a.r,f,a.x,a.y,a.ax,a.ay,a.sc);continue}if(a.s){const f=Math.floor(a.t*a.fps);if(f>=0&&f<a.n)spr(fctx,a.r,f,a.x,a.y);continue}const f=Math.floor(a.t*14);if(f<0||f>=FXN[a.r])continue;
    fctx.drawImage(FXS,f*FXW,a.r*FXH,FXW,FXH,Math.round(a.x-w/2),Math.round(a.g?a.y-h:a.y-h/2),w,h)}}
function burstFx(x,y,cols,n,spd){if(lowFx)n=Math.ceil(n/2);const cs=cols.join(),chunk=fxOk()?FXMETAL.test(cs)?1:FXEARTH.test(cs)?0:-1:-1;let nc=0;
  for(let i=0;i<n;i++){if(fxp.length>=PCAP())break;const a=Math.random()*Math.PI*2,v=(.3+Math.random())*spd;fxp.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-spd*.3,life:.5+Math.random()*.6,s:2+Math.random()*3.5,col:cols[Math.floor(Math.random()*cols.length)]});
    if(chunk>=0&&i%5===0&&nc++<(lowFx?2:4))fxp[fxp.length-1].spr=chunk*6+Math.floor(Math.random()*6)}}
function slingTick(dt){
  if(proj.hit){proj.hold-=dt;if(proj.hold<=0)endSling(true);return}
  const br=cv.getBoundingClientRect(),st=$('stage').getBoundingClientRect(),n=Math.ceil(Math.hypot(proj.vx,proj.vy)*dt/(cell*.2));
  proj.spin+=dt*14;
  for(let i=0;i<n;i++){
    proj.x+=proj.vx*dt/n;proj.y+=proj.vy*dt/n;proj.trail.push([proj.x,proj.y]);if(proj.trail.length>14)proj.trail.shift();
    const bx=(proj.x-br.left)/cell,by=(proj.y-br.top)/cell;
    if(by>=0&&by<N){if(bx<0||bx>=N)return endSling(false);
      const c=Math.floor(bx),r=Math.floor(by),k=r*N+c,g=grid[r][c];
      if(g&&(g.t===SP||g.t===CR)&&!proj.pushed.has(g)&&Math.hypot(bx-c-.5,by-r-.5)<.55){let bk=-1,bd=99;
        proj.cells.forEach(q=>{const qr=Math.floor(q/N),qc=q%N,dd=Math.hypot(qr-r,qc-c);if(dd<bd){bd=dd;bk=q}});
        if(bk>=0){const qr=Math.floor(bk/N),qc=bk%N,hole=grid[qr][qc];grid[qr][qc]=g;grid[r][c]=hole;proj.cells.delete(bk);proj.cells.add(k);proj.pushed.add(g);floats.push({s:'Pushed back.',x:qc+.5,y:qr+.3,life:1});buzz(12)}}
      if(g&&g.t<SP&&!proj.cells.has(k)&&Math.hypot(bx-c-.5,by-r-.5)<.55){proj.cells.add(k);g.dying=0;g.burst=true;Sfx.pop(g.t);if(g.t<TYPES)burstCell(c,r,g.t,false);buzz(8)}}
    else if(by<0&&proj.y<=proj.ty){proj.x=proj.tx;proj.y=proj.ty;const hel=slingHit(proj.x,proj.y);if(!hel)return endSling(false);if(hel){proj.hit=true;proj.hold=.35;const el=hel;proj.hitP=el.dataset.p===undefined?4:+el.dataset.p;if(el.dataset.skin){delete el.dataset.skin;proj.skin=true}
        el.classList.remove('struck');void el.offsetWidth;el.classList.add('struck');setTimeout(()=>el.classList.remove('struck'),550);
        burstFx(proj.x,proj.y,['#ffffff','#7ff5e1','#3fd6c0',foe.armour,'#ffd166'],46,cell*9);rings.push({x:proj.x,y:proj.y,t:0});buzz(60);return}
      if(proj.y<st.top){burstFx(proj.x,st.top+4,['#7ff5e1','#ffffff'],12,cell*4);return endSling(false)}
      if(proj.x<st.left||proj.x>st.right)return endSling(false)}
    else if(proj.vy>=0||proj.y>innerHeight)return endSling(false);
  }
}
function fxTick(dt){reapTick(dt);for(const b of blades)b.t+=dt;blades=blades.filter(b=>b.t<.45);for(const h of holy)h.t+=dt;holy=holy.filter(h=>h.t<HOLY_T);for(const w of wisps)w.t+=dt;wisps=wisps.filter(w=>w.t<w.dur);for(const v of slivers){v.vy+=500*dt;v.x+=v.vx*dt;v.y+=v.vy*dt;v.r+=v.vr*dt;v.life-=dt}slivers=slivers.filter(v=>v.life>0);for(const k of slacks)k.t+=dt;slacks=slacks.filter(k=>k.t<.45);for(const sl of slashes)sl.t+=dt;slashes=slashes.filter(sl=>sl.t<.6);if(xslash){xslash.t+=dt;if(xslash.t>(bfxOk()?1.2:.9))xslash=null}for(const a of bfxA)a.t+=dt;if(bfxA.length)bfxA=bfxA.filter(a=>a.t*a.fps<6);for(const a of anims)a.t+=dt;anims=anims.filter(a=>a.s||a.k?a.t*a.fps<a.n:a.t*14<FXN[a.r]);for(const p of fxp){if(!p.puff)p.vy+=cell*14*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}fxp=fxp.filter(p=>p.life>0);for(const r of rings)r.t+=dt;rings=rings.filter(r=>r.t<(r.px?.3:.5));if(strikes.length||strikeQ.length||smashT>=0)strikeTick(dt);for(const d of dmgNums)d.t+=dt;dmgNums=dmgNums.filter(d=>d.t<1.3);talTick(dt);if(debris.length)debrisTick(dt)}
/* enemy blows tear the screen: 2-3 parallel jagged rips (dark inside, dark purple torn edges, tapered ends; Jamil: no crimson)
   that open along the cut, shedding slivers as they go */
let slivers=[];
function shredShape(sl){if(sl.j)return;sl.n=lowFx?2:sl.w>7?3:2;sl.j=[];for(let i=0;i<sl.n;i++){const a=[];for(let q=0;q<=16;q++)a.push(Math.random());sl.j.push({e:a,o:(i-(sl.n-1)/2)*sl.w*1.9+(Math.random()-.5)*3,l:.75+Math.random()*.25,d:i*.03})}}
function drawShred(sl){if(sl.t<0)return;shredShape(sl);const ux=Math.cos(sl.a),uy=Math.sin(sl.a),nx=-uy,ny=ux,fade=Math.max(0,1-(sl.t-.14)/.4);
  for(const tr of sl.j){const k=Math.min(1,Math.max(0,(sl.t-tr.d)/.12));if(k<=0)continue;const L=sl.len*tr.l,sx=sl.x-ux*L/2+nx*tr.o,sy=sl.y-uy*L/2+ny*tr.o,M=16,top=[],bot=[];
    for(let q=0;q<=M;q++){const u=q/M;if(u>k)break;const hw=sl.w*.85*Math.pow(Math.sin(Math.PI*u),.6)*(.55+.9*tr.e[q]),px=sx+ux*L*u,py=sy+uy*L*u,saw=q%2?.45:1;
      top.push([px+nx*hw*saw,py+ny*hw*saw]);bot.push([px-nx*hw*(1.45-saw),py-ny*hw*(1.45-saw)])}
    if(top.length<2)continue;fctx.save();fctx.globalAlpha=fade;fctx.beginPath();fctx.moveTo(top[0][0],top[0][1]);for(const p of top)fctx.lineTo(p[0],p[1]);for(let i=bot.length-1;i>=0;i--)fctx.lineTo(bot[i][0],bot[i][1]);fctx.closePath();
    fctx.fillStyle=sl.v?'#140a20':'#140a20';fctx.fill();fctx.lineJoin='miter';fctx.strokeStyle=sl.v?'#9a72c4':'#5e3a8a';fctx.lineWidth=1.6;fctx.stroke();
    if(sl.t<.2){fctx.globalAlpha=fade*(1-sl.t/.2);fctx.strokeStyle=sl.v?'#8cc0aa':'#ffd0d0';fctx.lineWidth=1;fctx.beginPath();fctx.moveTo(sx,sy);const e=Math.min(k,1);fctx.lineTo(sx+ux*L*e,sy+uy*L*e);fctx.stroke()}
    fctx.restore();
    if(!tr.shed&&k>=1){tr.shed=1;if(!lowFx)for(let i=0;i<5&&slivers.length<60;i++){const u=.15+.7*Math.random(),side=Math.random()<.5?1:-1,v=60+Math.random()*120;
      slivers.push({x:sx+ux*L*u,y:sy+uy*L*u,vx:nx*side*v+ux*(Math.random()-.5)*60,vy:ny*side*v-40,r:sl.a,vr:(Math.random()-.5)*14,l:4+Math.random()*7,h:1+Math.random()*1.5,c:Math.random()<.5?'#5e3a8a':'#1e1030',life:.6+Math.random()*.3})}}}}
function drawFx(){
  const any=holy.length||ko||xslash||reap||bfxA.length||talFly||knives||diaFly||dmgNums.length||aim||debris.length||strikeQ.length||strikes.length||wisps.length||hammer||slivers.length||slacks.length||(drag&&drag.sling)||proj||slashes.length||dust.length||arrow||rings.length||fxp.length||anims.length||blades.length;
  if(!any&&!fxDrawn)return;fxDrawn=!!any;fx.style.visibility=any?'':'hidden';  // an empty full-screen layer is not composited
  fctx.clearRect(0,0,innerWidth,innerHeight);if(!any)return;fctx.imageSmoothingEnabled=false;
  const br=cv.getBoundingClientRect(),im=sprites[SL];if(!im)return;
  if(drag&&drag.sling){const ox=br.left+(drag.c+.5)*cell,oy=br.top+(drag.r+.5)*cell,gx=ox+drag.px,gy=oy+drag.py,L=Math.hypot(drag.px,drag.py),ok=slingOk(drag);
    if(ok){const T=slingLand(drag),h=slingHit(T.x,T.y),col=!h?'rgba(190,190,200,.7)':h.dataset.p!==undefined?'#7ff5e1':'#ffb070';if(h&&h.dataset.skin)delete h.dataset.skin;
      fctx.save();fctx.setLineDash([4,7]);fctx.lineWidth=3;fctx.strokeStyle='rgba(127,245,225,.55)';fctx.beginPath();fctx.moveTo(ox,oy);fctx.lineTo(T.x,T.y);fctx.stroke();fctx.restore();
      const u=Math.max(2,Math.round(cell/16)),X=Math.round(T.x),Y=Math.round(T.y),R=u*4;  // the crosshair: teal on armour, amber on the body, grey on nothing
      fctx.fillStyle='#0a080c';fctx.fillRect(X-R-u,Y-u,2*R+2*u+u,3*u);fctx.fillRect(X-u,Y-R-u,3*u,2*R+3*u);
      fctx.fillStyle=col;fctx.fillRect(X-R,Y,R-u,u);fctx.fillRect(X+2*u,Y,R-u,u);fctx.fillRect(X,Y-R,u,R-u);fctx.fillRect(X,Y+2*u,u,R-u)}
    const pl=Math.min(1,L/(cell*2.2)),ang=L>2?Math.atan2(-drag.py,-drag.px):-Math.PI/2;crossbow(fctx,ox,oy-cell*.15,ang,pl,gx,gy,1,1);
    fctx.drawImage(im,gx-cell/2,gy-cell/2,cell,cell)}
  for(const k of slacks){const ox=br.left+(k.c+.5)*cell,oy=br.top+(k.r+.5)*cell,e=Math.exp(-k.t*9)*Math.cos(k.t*34),gx=ox+k.px*e,gy=oy+k.py*e;
    const L=Math.hypot(k.px,k.py),ang=L>2?Math.atan2(-k.py,-k.px):-Math.PI/2;crossbow(fctx,ox,oy-cell*.15,ang,Math.min(1,L/(cell*2.2))*Math.abs(e),gx,gy,1,Math.min(1,(.45-k.t)*6))}
  if(proj&&spOk()){const fx=proj.vx<0,fy=proj.vy<0,z=cell/15,w=Math.round(SPW*z),h=Math.round(SPH*z);  // GPT's slingshot stone at 2x (Jamil: keep the new stone), its own streak as the trail, mirrored to its flight (never rotated)
    fctx.save();fctx.translate(Math.round(proj.x),Math.round(proj.y));fctx.scale(fx?-1:1,fy?-1:1);fctx.drawImage(SPS,(Math.floor(proj.spin/1.6)%4)*SPW,14*SPH,SPW,SPH,-Math.round(w*.6),-Math.round(h/2),w,h);fctx.restore()}
  else if(proj){fctx.save();proj.trail.forEach(([x,y],i)=>{const f=i/proj.trail.length;fctx.globalAlpha=f*.8;fctx.fillStyle=i%2?'#ffffff':'#7ff5e1';const z=cell*.42*f;fctx.fillRect(x-z/2,y-z/2,z,z)});fctx.restore();
    const z=cell*1.3*(proj.hit?1+Math.sin(proj.hold*40)*.12:1);
    fctx.save();fctx.translate(Math.round(proj.x),Math.round(proj.y));  // the launched slingshot gem itself, never rotated (pixel art)
    if(lowFx)fctx.drawImage(im,-z/2,-z/2,z,z);else{const gs=glowSprite(SL,'#7ff5e1',12),gz=z*(1+2*gs.pad/cell);fctx.drawImage(gs,-gz/2,-gz/2,gz,gz)}fctx.restore();
    if(proj.hit){fctx.save();fctx.globalAlpha=Math.min(1,proj.hold*4);fctx.fillStyle='#fff';fctx.beginPath();fctx.arc(proj.x,proj.y,cell*.9,0,Math.PI*2);fctx.fill();fctx.restore()}}
  drawHammer();drawHoly();drawBlades();
  for(const w of wisps){if(w.t<0)continue;const k=w.t/w.dur,e=k*k*(3-2*k),x=w.sx+(w.tx-w.sx)*e+Math.sin(k*Math.PI)*w.w*.3,y=w.sy+(w.ty-w.sy)*e-Math.sin(k*Math.PI)*60;
    if(spOk()){spr(fctx,2,Math.floor(w.t*14)%6,x,y);continue}fctx.globalAlpha=Math.min(1,(1-k)*3)*.9;const z=cell*.5;fctx.drawImage(halo('#c89aff'),x-z/2,y-z/2,z,z);fctx.fillStyle='#f4e8ff';fctx.fillRect(Math.round(x-1.5),Math.round(y-1.5),3,3);fctx.globalAlpha=1}
  for(const sl of slashes)drawShred(sl);
  for(const s of strikeQ)drawMark(s);
  for(const s of strikes)drawStrike(s);
  if(debris.length)drawDebris();
  if(aim)drawAim();
  if(knives)drawKnives();
  if(diaFly)drawDiaFly();
  if(talFly){const f=talFly,r=f.t<0?1+f.t/TAL_RISE:1,k=Math.max(0,f.t)/TAL_FLY,e=k*k*(3-2*k),x=f.x0+(f.x1-f.x0)*e,y=f.y0+(f.y1-f.y0)*e-Math.sin(k*Math.PI)*16+(1-r)*14;  // the total rises at the board centre, then flies to the stage
    fctx.globalAlpha=Math.min(1,r*2);fctx.font='400 '+Math.round((22+8*k)*(.8+.2*r))+'px Marcellus,serif';fctx.textAlign='center';fctx.lineWidth=5;fctx.strokeStyle='#0a080c';fctx.strokeText(f.v,x,y);fctx.fillStyle=f.col||'#e8d08a';fctx.fillText(f.v,x,y);fctx.globalAlpha=1}
  for(const d of dmgNums){const k=d.t/1.3,pop=d.t<.12?1+(1-d.t/.12)*.5:1,z=Math.round((d.big?34:26)*pop);fctx.globalAlpha=Math.min(1,(1-k)*3);
    fctx.font='400 '+z+'px Marcellus,serif';fctx.textAlign='center';fctx.lineWidth=5;fctx.strokeStyle='#0a080c';const y=d.y-k*(d.low?8:30);
    fctx.strokeText(d.s,d.x,y);fctx.fillStyle=d.col||(d.big?'#fff2c4':'#e8d08a');fctx.fillText(d.s,d.x,y)}fctx.globalAlpha=1;
  for(const v of slivers){fctx.save();fctx.globalAlpha=Math.min(1,v.life*3);fctx.translate(v.x,v.y);fctx.rotate(v.r);fctx.fillStyle=v.c;fctx.beginPath();fctx.moveTo(-v.l/2,0);fctx.lineTo(v.l/2,-v.h);fctx.lineTo(v.l/3,v.h);fctx.closePath();fctx.fill();fctx.restore()}
  {const u=cell/30,sn=v=>Math.round(v/u)*u,B=(x,y,w,h)=>fctx.fillRect(x,y,Math.ceil(w*u),Math.ceil(h*u));
  for(const p of dust){if(p.delay>0)continue;const a=Math.min(1,p.life*2);fctx.globalAlpha=a;
    if(!p.k){fctx.fillStyle=p.col;fctx.fillRect(Math.round(p.x-p.s/2),Math.round(p.y-p.s/2),Math.round(p.s),Math.round(p.s));continue}
    const X=sn(p.x)-u,Y=sn(p.y)-u;fctx.fillStyle=p.col;
    if(p.age<.22&&!p.settled&&Math.hypot(p.vx,p.vy)>cell*3){fctx.globalAlpha=a*.4;B(sn(p.x-p.vx*.02)-u*.5,sn(p.y-p.vy*.02)-u*.5,1,1);fctx.globalAlpha=a}  // 1-px trail
    if(p.k==='p')B(X,Y,2,2);                                                       // a 2x2 speck
    else if(p.k==='c'){B(X,Y,2,2);B(p.o?X+2*u:X,p.o?Y:Y+2*u,1,1);fctx.fillStyle=p.hi;B(X,Y,1,1)}  // a chip: 2x2 + a corner, lit top-left
    else{const tw=Math.sin(Math.min(1,p.age/.5)*Math.PI),L=tw>.7?2:tw>.3?1:0;fctx.fillStyle=p.hi;const x=X+u,y=Y+u;B(x,y,1,1);  // glint: a 1-px four-point star that grows and shrinks once
      if(L){fctx.globalAlpha=a*.85;B(x-L*u,y,L,1);B(x+u,y,L,1);B(x,y-L*u,1,L);B(x,y+u,1,L)}}}
  fctx.globalAlpha=1}
  if(arrow){const ang=Math.atan2(arrow.ty-arrow.sy,arrow.tx-arrow.sx);fctx.save();fctx.translate(arrow.x,arrow.y);fctx.rotate(ang);
    fctx.fillStyle='#6a4a2a';fctx.fillRect(-cell*.9,-1.5,cell*.9,3);fctx.fillStyle='#c9d0d8';fctx.beginPath();fctx.moveTo(4,0);fctx.lineTo(-4,-4);fctx.lineTo(-4,4);fctx.closePath();fctx.fill();
    fctx.fillStyle='#c84a2a';fctx.fillRect(-cell*.9,-4,6,3);fctx.fillRect(-cell*.9,1,6,3);fctx.restore();
    fctx.save();fctx.globalAlpha=.35;fctx.strokeStyle='#ffe8b0';fctx.lineWidth=2;fctx.beginPath();fctx.moveTo(arrow.sx,arrow.sy);fctx.lineTo(arrow.x,arrow.y);fctx.stroke();fctx.restore()}
  for(const r of rings)if(r.px){const k=Math.min(1,r.t/.3),u=Math.max(2,Math.round(cell/16)),R=cell*(.3+(r.big?.75:.55)*Math.sqrt(k)),n=Math.max(8,Math.round(R*2*Math.PI/(u*2.2)));  // gem pop: a ring of art pixels
    fctx.globalAlpha=(1-k)*.9;fctx.fillStyle=k<.35?'#ffffff':r.col;for(let i=0;i<n;i++){const a=i/n*Math.PI*2;fctx.fillRect(Math.round((r.x+Math.cos(a)*R)/u)*u-u/2,Math.round((r.y+Math.sin(a)*R)/u)*u-u/2,u,u)}fctx.globalAlpha=1}
  for(const r of rings){if(r.px)continue;const k=r.t/.5;fctx.save();fctx.globalAlpha=1-k;fctx.strokeStyle='#ffffff';fctx.lineWidth=6*(1-k)+1;fctx.beginPath();fctx.arc(r.x,r.y,cell*(.4+k*2.4),0,Math.PI*2);fctx.stroke();fctx.restore()}
  if(reap)drawReap();
  if(xslash&&bfxOk())drawXslashArt();else if(xslash){const br=cv.getBoundingClientRect(),t=xslash.t,a=t<.4?1:Math.max(0,1-(t-.4)/.5);
    for(const[k,x0,y0,x1,y1]of(xslash.d===0?[[Math.min(1,t/.16),br.left,br.top,br.right,br.bottom]]:xslash.d===1?[[Math.min(1,t/.16),br.right,br.top,br.left,br.bottom]]:[[Math.min(1,t/.16),br.left,br.top,br.right,br.bottom],[Math.min(1,Math.max(0,(t-.12)/.16)),br.right,br.top,br.left,br.bottom]])){if(k<=0)continue;
      const ex=x0+(x1-x0)*k,ey=y0+(y1-y0)*k;fctx.globalAlpha=a;fctx.lineCap='square';
      fctx.strokeStyle='#5e3a8a';fctx.lineWidth=cell*.34;fctx.beginPath();fctx.moveTo(x0,y0);fctx.lineTo(ex,ey);fctx.stroke();
      fctx.strokeStyle='#8cc0d8';fctx.lineWidth=cell*.18;fctx.stroke();fctx.strokeStyle='#ffffff';fctx.lineWidth=cell*.06;fctx.stroke()}fctx.globalAlpha=1}
  drawAnims();drawBfxA();const fz=cell/30*.8;for(const p of fxp){fctx.globalAlpha=Math.min(1,p.life*2);if(p.spr!==undefined){const w=Math.round(FXW*fz),h=Math.round(FXH*fz);fctx.drawImage(FXS,(p.spr%6)*FXW,Math.floor(p.spr/6)*FXH,FXW,FXH,Math.round(p.x-w/2),Math.round(p.y-h/2),w,h);continue}fctx.fillStyle=p.col;fctx.fillRect(Math.round(p.x-p.s/2),Math.round(p.y-p.s/2),Math.round(p.s),Math.round(p.s))}fctx.globalAlpha=1
  drawKO(fctx);
}
/* Crush aim, golf style: hold the Crush gem and a meter appears across the board with a marker sweeping back and
   forth while you hold. Let go to stop it: inside the azure zone = perfect blow, beside it = weak, anywhere else = a glancing
   blow. Then the warhammer swings as before (crushAt). The zone moves each time. */
function startAim(D){aim={r:D.r,c:D.c,g:D.g,x:0,dir:1,pass:0,inz:false,z:.22+Math.random()*.56,stop:-1,t:0};state='crushAim';buzz(15);Sfx.snap();boardDirty=true}
function aimKind(a){if(a.timeout)return'fizzle';const d=Math.abs(a.stop-a.z);return d<=CRUSH_ZONE/2?'perfect':d<=CRUSH_ZONE/2+CRUSH_NEAR?'weak':'fizzle'}
function stopAim(){if(!aim||aim.stop>=0)return;aim.stop=aim.x;aim.t=0;const k=aimKind(aim);buzz(k==='perfect'?[30,20,60]:25);
  if(k==='perfect')Sfx.gold(true,2);else if(k==='fizzle'){aim.g.dark=true;Sfx.fizzle()}else Sfx.clunk()}
function aimTick(dt){const a=aim;if(!a)return;
  if(a.stop>=0){a.t+=dt;if(a.t>=.45){aim=null;if(a.g)a.g.dark=false;crushAt({r:a.r,c:a.c},aimKind(a))}return}
  a.x+=a.dir*dt/CRUSH_SWEEP;if(a.x>=1){a.x=2-a.x;a.dir=-1}else if(a.x<=0){a.x=-a.x;a.dir=1}
  const inz=Math.abs(a.x-a.z)<=CRUSH_ZONE/2;if(a.inz&&!inz&&++a.pass>=3){a.timeout=1;drag=null;stopAim()}a.inz=inz}  // no waiting forever (Jamil 4 Dec): the third pass through the zone fails it
// the meter: a dark plaque across the board above (or below) the Crush gem, gold zone, weak bands, iron marker
// Drawn on the screen-wide fx layer, always just above the held gem (the thumb comes from below, so above is always
// in view); for the top rows it rises above the board over the enemy panel.
function drawAim(){const a=aim;if(!a)return;const br=cv.getBoundingClientRect(),u=cell/30,W=cell*6,H=cell*.62,x0=br.left+(size-W)/2,y0=br.top+(a.r-1.15)*cell,S=(x,y,w,h,c)=>{fctx.fillStyle=c;fctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
  S(x0-3*u,y0-3*u,W+6*u,H+6*u,'#0a080c');S(x0-2*u,y0-2*u,W+4*u,H+4*u,'#a07a32');S(x0-u,y0-u,W+2*u,H+2*u,'#0a080c');S(x0,y0,W,H,'#1f1a24');
  const bx=x0+4*u,bw=W-8*u,by=y0+H*.3,bh=H*.4,zw=bw*CRUSH_ZONE,nw=bw*CRUSH_NEAR,zx=bx+bw*a.z-zw/2;
  S(bx-u,by-u,bw+2*u,bh+2*u,'#0a080c');S(bx,by,bw,bh,'#141018');
  S(zx-nw,by,nw,bh,'#1c3a55');S(zx+zw,by,nw,bh,'#1c3a55');S(zx,by,zw,bh,'#d7edfa');  // the cleave's azure (Jamil 4 Dec): one timing colour for both games
  S(zx+u,by+u,Math.max(u,zw-2*u),Math.max(u,bh-2*u),'#8fc8ff');S(zx+u,by+u,Math.max(u,zw-2*u),u,'#e6f6ff');
  if(!lowFx){const br=.5+.5*Math.sin(performance.now()/420);fctx.globalCompositeOperation='lighter';  // the zone glows and breathes like the cleave's band
    for(const[e,al]of[[5,.07],[3,.1],[1.5,.14]]){fctx.globalAlpha=al*(.6+.4*br);S(zx-e*u,by-e*u,zw+2*e*u,bh+2*e*u,'#5fb4ff')}fctx.globalAlpha=1;fctx.globalCompositeOperation='source-over'}
  for(let i=1;i<8;i++){const tx=bx+bw*i/8;if(tx>zx-nw-u&&tx<zx+zw+nw+u)continue;S(tx-u/2,by+2*u,u,Math.max(u,bh-4*u),'#3d3445')}
  const done=a.stop>=0,mx=bx+bw*(done?a.stop:a.x),k=done?aimKind(a):'';
  if(done&&Math.floor(a.t*12)%2===0){S(zx,by,zw,bh,k==='perfect'?'#ffffff':k==='weak'?'#d8f2ff':'#8fc8ff')}
  // marker: a bright iron needle with a distinct pointer and hammer-head cap
  const pin=Math.round(mx/u)*u,metal=done?(k==='perfect'?'#ffffff':k==='weak'?'#d8f2ff':'#c24a44'):'#eceef2';
  S(pin-u,y0-4*u,2*u,H+5*u,'#0a080c');S(pin-u*.5,y0-3*u,u,H+3*u,metal);
  S(pin-3*u,y0-5*u,6*u,3*u,'#0a080c');S(pin-2*u,y0-4*u,4*u,2*u,'#9aa2ae');S(pin-u,y0-4*u,2*u,u,'#eceef2');
  S(pin-2*u,y0+H+u,4*u,u,'#0a080c')}
/* Damage to the enemy's HP lands as strikes on his body and armour (STRIKE_HP per strike), staggered into a flurry.
   No blood: steel sparks where armour is hit, pale dust on the body. */
function strikeFx(d,p,now){if(d>0&&!foe.noSummon){power=Math.min(capOf(),power+d/(foePool*(foe.sumFill||SUMMON_FILL))*capOf())}if(!now)qDmg+=d||0;else if(phase!=='enemy')talAdd(0,d);if(foeHp<=0&&!finaleHit&&!foe.flees){finaleHit=true;if(now)killBlow();else killPending=true}if(d>=Math.max(40,foe.hp*.08)&&dreadN<2&&performance.now()-sayT>2600){dreadN++;say('dread',true)}  // they sense what the Envoy is
const base=$('foe').querySelector('.basec');if(!base||!d){if(killPending&&!strikeQ.length){killPending=false;killBlow()}return}const n=Math.max(1,Math.min(STRIKE_MAX+2*(surge-1),Math.round(d/STRIKE_HP*(1+.4*(surge-1))))),r=base.getBoundingClientRect();
  const arms=[...$('foe').querySelectorAll('.arm')].filter(el=>!el.classList.contains('off'));
  // sparks spread over the whole figure, most round the chest and stomach (Jamil 4 Dec; was one tight cluster per match on the piece it cut)
  const B=figBox(base,r),gs=()=>(Math.random()+Math.random()+Math.random()-1.5)/1.5,onFig=(x,y)=>pixHit(base,x,y)||arms.some(el=>pixHit(el,x,y));
  for(let i=0;i<n;i++){let x=B[0]+B[2]*.5,y=B[1]+B[3]*.58;
    for(let k=0;k<30;k++){const tx=B[0]+B[2]*(.5+gs()*.42),ty=B[1]+B[3]*(.58+gs()*.4);if(onFig(tx,ty)){x=tx;y=ty;break}}
    const arm=arms.some(el=>pixHit(el,x,y)),dir=Math.random()<.5?-1:1;
    const s={x,y,a:dir*(.55+Math.random()*.5),t:-i*STRIKE_GAP,arm,len:cell*(.65+Math.random()*.45)*(1+.22*(surge-1)),sg:surge};
    if(now)strikes.push(s);else{if(strikeFrom&&phase!=='enemy'){const b=cv.getBoundingClientRect();s.ox=b.left+strikeFrom.x*b.width/N;s.oy=b.top+strikeFrom.y*b.height/N;s.mark=-(WISP_LAG+WISP_FLY)-(strikeQ.length%10)*.03}else s.mark=-(strikeQ.length%10)*.05;
      if(mv&&phase==='player'){const b=cv.getBoundingClientRect(),i=kindRow?kindRow.k.indexOf(railKind):-1;s.held=1;s.rx=b.left+(i>=0?(i+.5)*N/4:N/2)*b.width/N;s.ry=b.top+KROW_Y*b.height/N}  // charge (Jamil 4 Dec): during my move the sparks fly into the rail, not the foe
      if(strikeQ.length<24)strikeQ.push(s)}}
  if(!now){quietT=0;if(strikeQ.length===n)holdT=0}}
// the held blows go off: all at once in a rapid burst, then he reels; armour they broke smashes off after the last one
// the move is over: the charged sparks leave the rail for the foe together, with "Once." on a multi-strike (Jamil 4 Dec)
let railKind;function releaseCharge(){const H=strikeQ.filter(s=>s.held),g=Math.min(.035,.5/Math.max(1,H.length));H.forEach((s,i)=>{s.held=0;s.ox=s.rx;s.oy=s.ry;s.mark=-WISP_FLY-i*g});if(H.length){holdT=0;quietT=STRIKE_DELAY}}
let surge=1;  // which extra strike is landing (2 Twice .. 4 Four times): the impact grows each time (Jamil 4 Dec)
function erupt(){const lv=Math.max(1,...strikeQ.map(s=>s.sg||1)),q=strikeQ.sort(()=>Math.random()-.5).slice(0,STRIKE_MAX+4+4*(lv-1));strikeQ=[];holdT=0;wince(qDmg>=Math.max(40,foe.hp*.06)||q.length>=6);
  if(qDmg>0){const r=$('foe').getBoundingClientRect();if(!TALLY)dmgNums.push({x:r.left+r.width*(.42+Math.random()*.16),y:r.top+r.height*.28,t:0,s:'-'+Math.round(qDmg),big:qDmg>=40});logIt('me','Blows land: '+Math.round(qDmg)+' damage')}qDmg=0;
  q.forEach((s,i)=>{s.t=-i*STRIKE_GAP;strikes.push(s)});
  L8('#fff2c4',.5,.4,.36,.4,.3+.35*Math.min(1,q.length/6)+.12*(lv-1));
  const f=$('foe');f.classList.remove('hit');void f.offsetWidth;f.classList.add('hit');if(q.length>=5){Sfx.boom(1);shake()}buzz(q.length>=5?[20,20,20,20,60]:30);
  smashT=pendingSmash.size?(q.length-1)*STRIKE_GAP+.1:-1;renderFoe();if(railOnErupt){railOnErupt=false;railStep()}if(lv>=4&&phase!=='enemy')finalBlow();if(lv>1){shake('foe',true);if(lv>=3)shake('all',lv>=4);hitStop=Math.max(hitStop,.03*lv);buzz([25*lv,20,50*lv])}if(killPending){killPending=false;killBlow()}}
function strikeTick(dt){
  if(strikeQ.length){holdT+=dt;quietT+=dt;for(const s of strikeQ)s.mark+=dt;if(!strikeQ.some(s=>s.held)&&(quietT>=STRIKE_DELAY&&strikeQ.every(s=>s.mark>=MARK_BEAT)||holdT>=STRIKE_WAIT_MAX)&&!(state==='falling'&&!boardSettled&&holdT<STRIKE_WAIT_MAX+.3))erupt()}  // not while the board refills (Jamil: watch the fill), but never held past ~1.5 s (Jamil 3 Dec: sparkles lingered up to 2.8 s)
  if(smashT>=0){smashT-=dt;if(smashT<0){for(const p of pendingSmash){const el=$('foe').querySelector('.arm[data-p="'+p+'"]');if(el&&armDur[p]<=0){smash(el,p);el.classList.add('off')}}pendingSmash.clear()}}
  for(const s of strikes){s.t+=dt;if(s.t>=0&&!s.fired){s.fired=1;
    const g=s.sg||1;burstFx(s.x,s.y,s.arm?['#eceef2','#c4cad2','#e8d08a','#ffffff']:['#f4ecdc','#d8ccb4','#a89880'],Math.round((s.arm?6:4)*(1+.5*(g-1))),cell*3*(1+.2*(g-1)));fxAnim('strike',s.x,s.y);
    if(s.arm)Sfx.play('anvil',1.6-.1*(g-1)+Math.random()*.15,.14+.03*(g-1),30);else Sfx.play('hit',1.45-.1*(g-1)+Math.random()*.15,.16+.03*(g-1),30)}}  // each extra strike lands heavier (Jamil 4 Dec): more, longer, lower cuts
  strikes=strikes.filter(s=>s.t<.28)}
// a mark where a held blow will land: a small pixel glint that pops in and throbs while he stands still
function drawMark(s){if(s.held){if(s.ox!==undefined&&s.mark<0&&s.mark>=-WISP_FLY)drawWisp(s,s.rx,s.ry);return}  // charging: into the rail, then gone
  if(s.mark<0){if(s.ox!==undefined&&s.mark>=-WISP_FLY)drawWisp(s);return}const u=Math.max(1,Math.round(cell/30)),X=Math.round(s.x/u)*u,Y=Math.round(s.y/u)*u,k=Math.min(1,s.mark/.08),L=Math.round(1+3*k)*u,pul=.88+.12*Math.sin(s.mark*5);
  fctx.globalAlpha=pul;fctx.fillStyle='#0a080c';fctx.fillRect(X-L-u,Y-u,2*L+3*u,3*u);fctx.fillRect(X-u,Y-L-u,3*u,2*L+3*u);  // dark outline so it reads on bright armour
  fctx.fillStyle=s.arm?'#e8d08a':'#f4ecdc';fctx.fillRect(X-L,Y,2*L+u,u);fctx.fillRect(X,Y-L,u,2*L+u);
  fctx.fillStyle='#fff6e0';fctx.fillRect(X-u,Y-u,3*u,3*u);fctx.fillStyle='#ffffff';fctx.fillRect(X,Y,u,u);fctx.globalAlpha=1}
// the figure's opaque box on screen (scanned once per foe and size), so chest hits land on the chest whatever the canvas padding
let figBoxC={};function figBox(el,r){const k=(foe&&foe.key)+'|'+Math.round(r.width)+'x'+Math.round(r.height);  // the box is kept as fractions of r: the figure sways, its shape doesn't
  if(figBoxC.k!==k){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let j=0;j<40;j++)for(let i=0;i<40;i++){const fx=(i+.5)/40,fy=(j+.5)/40;if(pixHit(el,r.left+r.width*fx,r.top+r.height*fy)){x0=Math.min(x0,fx);x1=Math.max(x1,fx);y0=Math.min(y0,fy);y1=Math.max(y1,fy)}}
    figBoxC={k,f:x1>x0?[x0,y0,x1-x0,y1-y0]:[0,0,1,1]}}
  const f=figBoxC.f;return[r.left+r.width*f[0],r.top+r.height*f[1],r.width*f[2],r.height*f[3]]}
// multi-strike counter (Jamil 1 Dec: "I don't realise a double or triple has made an event happen"): each kind matched in the
// move lights a segment of the board's top rail, where the sparks pass; with two or more lit, the extra strikes fire from it
let kindRow=null,strikeFromRow=null;const kGem={};
// lit segments = strikes still to land (Jamil): one steps down (right to left) as my move ends, then one as each Twice./Thrice. hit lands
let railOnErupt=false;
function railStep(){const R=kindRow;if(!R)return;R.off=R.off||[];const now=performance.now();
  for(let i=R.k.length-1;i>=0;i--)if(!R.off[i]){R.off[i]=now;break}if(R.k.every((_,i)=>R.off[i]))R.end=now+450}
function kindRowSync(){if(!mv||phase!=='player')return;if(!kindRow||kindRow.end)kindRow={k:[],at:[],fire:0,n:0,end:0};
  for(const t of mv.kinds)if(t!==RED&&!kindRow.k.includes(t)&&kindRow.k.length<4){kindRow.k.push(t);kindRow.at.push(performance.now())}}
// the board's top rail is the counter (Jamil): 4 segments split by gold lozenge studs; a segment warms for each kind matched,
// filling left to right, then breathes very slowly; on the extra strikes the lit ones brighten. Drawn 1 art px per CSS px.
let railC=null;const RAIL_UP=14,RAIL_GLOW=.5,RAIL_CORE=.45;  // lit rail at rest: glow and white core dimmed (Jamil 2 Dec)
let RAIL_SPILL=40;
function drawKindRow(){const R=kindRow,box=cv.parentNode;
  if(!railC){railC=document.createElement('canvas');railC.id='rail';box.appendChild(railC)}
  RAIL_SPILL=Math.round(cell*.55);/* Jamil: the glow reached too far into the gems; halved */if(railC._sz!==size||!railC._bw){railC._sz=size;railC._bw=box.clientWidth}  /* re-measure while 0: the board is hidden during the pre-fight scene */const W=railC._bw+8,H=RAIL_UP+9+RAIL_SPILL;if(railC.width!==W||railC.height!==H){railC.width=W;railC.height=H;railC.style.width=W+'px';railC.style.height=H+'px';railC.style.top=(-4-RAIL_UP)+'px';railC._k=''}
  const x=railC.getContext('2d'),now=performance.now(),L=9,Wd=W-2*L,seg=Wd/4,G=RAMPS.gold,O=RAIL_UP;
  if(R&&!R.end&&!mv&&!replay&&!railOnErupt&&!strikeQ.length&&!['replay','replayWait','falling','popping'].includes(state))R.end=now;  // safety: the move is over
  let al=1;if(R&&R.end&&now>R.end){al=1-(now-R.end)/500;if(al<=0)kindRow=null}
  const lit=R&&kindRow?R.k.length:0;let key='idle';
  if(lit){const moving=al<1||(R.fire&&now-R.fire<800)||R.at.some(t=>now-t<850)||(R.off||[]).some(t=>t&&now-t<450);key=moving?'':'lit'+lit+'|'+(R.off||[]).filter(Boolean).length}
  if(key&&railC._k===key)return;railC._k=key;  // steady: nothing to redraw (each redraw re-uploads the canvas)
  x.clearRect(0,0,W,H);const p=(X,Y,c,a)=>{if(a<=0)return;x.globalAlpha=Math.min(1,a);x.fillStyle=c;x.fillRect(X,Y+O,1,1)};
  // one light for the whole lit span (Jamil: the segments' lights must merge): above the rail and a shaft into the top row, soft ends
  const sa=i=>R.off&&R.off[i]?Math.max(0,1-(now-R.off[i])/450):1;
  if(lit){let ex=0,gl=1;for(let i=0;i<lit;i++){if(!sa(i))continue;const x0=Math.round(L+i*seg)+3,x1=Math.round(L+(i+1)*seg)-3,age=(now-R.at[i])/1000,
      fired=R.fire&&i<R.n?(now-R.fire)/1000:9,boost=fired<.8?1-fired/.8:0,burst=age>=.35&&age<.85?1-(age-.35)/.5:0;
      ex=Math.max(ex,x0-6+(x1-x0+6)*Math.min(1,age/.35)*sa(i));gl=Math.max(gl,1+.3*Math.max(burst,boost))}
    const sx=L-2,w=Math.max(1,ex+4-sx),c=G[5];
    // rounded ends (Jamil 2 Dec: the glow looked squared off at the sides): each row's span pulls in and its fade widens with distance from the rail
    const row=(Y,t,a)=>{const In=Math.min(w*.45,22*t*t),F=Math.min(.5,(10+26*t)/Math.max(1,w-2*In)),X=sx+In,Ww=w-2*In;if(Ww<=1||a<=0)return;
      const gr=x.createLinearGradient(X,0,X+Ww,0);gr.addColorStop(0,glowA(c,0));gr.addColorStop(F,glowA(c,1));gr.addColorStop(1-F,glowA(c,1));gr.addColorStop(1,glowA(c,0));
      x.fillStyle=gr;x.globalAlpha=Math.min(1,a);x.fillRect(X,Y,Ww,1)};
    for(let k=1;k<=RAIL_UP;k++){const t=k/RAIL_UP;row(O+1-k,t,al*gl*RAIL_GLOW*.75*(1-t)**1.3)}
    for(let k=0;k<RAIL_SPILL;k++){const t=k/RAIL_SPILL;row(O+9+k,t,al*gl*RAIL_GLOW*.58*(1-t)**1.2)}}
  for(let i=0;i<4;i++){const x0=Math.round(L+i*seg)+3,x1=Math.round(L+(i+1)*seg)-3;if(i>=lit)continue;
    const age=(now-R.at[i])/1000,fill=Math.min(1,age/.35),fired=R.fire&&i<R.n?(now-R.fire)/1000:9,boost=fired<.8?1-fired/.8:0,
      burst=age>=.35&&age<.85?1-(age-.35)/.5:0,br=al*sa(i),xe=x0+(x1-x0)*fill;if(br<=0)continue;
    for(let X=x0;X<xe;X++){const hot=boost>.2||burst>.2,c=br*(hot?1:RAIL_CORE),e=br*(hot?1:.8);  // calm once lit: the white core only flares as it lights or fires (Jamil: it pulled the eye)
      p(X,0,G[6],e);p(X,1,G[6],e);p(X,2,G[5],e);p(X,3,'#fff6e0',c);p(X,4,'#ffffff',c);p(X,5,'#fff6e0',c);p(X,6,G[5],e);p(X,7,G[6],e*.9);p(X,8,G[5],e*.7)}
    // the flare that runs along the segment as it lights, then the head bursts at the end
    if(age<.85||boost>0){const hx=age<.35?xe:(x0+x1)/2,hz=age<.35?64:30+(x1-x0)*1.2*(boost>0?boost:burst),ha=age<.35?1:Math.max(burst,boost);
      x.globalAlpha=al*ha;x.drawImage(halo('#fff2c4'),Math.round(hx-hz/2),Math.round(O+4-hz/2),Math.round(hz),Math.round(hz));
      if(age<.35){x.globalAlpha=al;x.fillStyle='#ffffff';x.fillRect(Math.round(hx)-2,O+2,4,5)}}}
  // studs between the segments, with a hairline cut either side
  for(let i=1;i<4;i++){const X=Math.round(L+i*seg),on=i<=lit&&lit>0&&sa(i-1)>.5,A=1;
    for(const d of[-3,3])for(let Y=3;Y<=5;Y++)p(X+d,Y,G[1],A);
    p(X,2,G[5],A);p(X-1,3,G[3],A);p(X,3,on?G[6]:G[5],A);p(X+1,3,G[3],A);
    p(X-2,4,G[2],A);p(X-1,4,G[5],A);p(X,4,on?'#ffffff':G[6],A);p(X+1,4,G[5],A);p(X+2,4,G[2],A);
    p(X-1,5,G[3],A);p(X,5,G[5],A);p(X+1,5,G[3],A);p(X,6,G[3],A)}
  x.globalAlpha=1}
// a gold spark flies from the match up to the spot on the foe it will cut: the eye follows it from the board to the foe
function drawWisp(s,tx=s.x,ty=s.y){const k=1+s.mark/WISP_FLY,e=k*k*(3-2*k),u=Math.max(1,Math.round(cell/30)),dx=tx-s.ox,bow=Math.min(cell*1.2,Math.abs(dx)*.3+cell*.4)*(s.a>0?1:-1);
  for(let j=3;j>=0;j--){const kk=Math.max(0,e-j*.06),x=s.ox+dx*kk+Math.sin(kk*Math.PI)*bow,y=s.oy+(ty-s.oy)*kk,X=Math.round(x/u)*u,Y=Math.round(y/u)*u,z=(j?4-j:5)*u;
    if(!j){const hz=cell*.9;fctx.globalAlpha=.8;fctx.drawImage(halo('#e8d08a'),X-hz/2,Y-hz/2,hz,hz)}
    fctx.globalAlpha=j?.7-j*.15:1;fctx.fillStyle=j?'#e8d08a':'#fff6e0';fctx.fillRect(X-z/2,Y-z/2,z,z);if(!j){fctx.fillStyle='#ffffff';fctx.fillRect(X-u/2,Y-u/2,u,u)}}
  fctx.globalAlpha=1}
// a strike: a quick diagonal cut drawn in whole pixels, white-hot core with a steel or pale edge, opening then fading
function drawStrike(s){if(s.t<0)return;const k=s.t/.28,ext=Math.min(1,s.t/.06),fade=1-Math.max(0,(k-.35)/.65),u=Math.max(1,Math.round(cell/30)),ux=Math.cos(s.a),uy=Math.sin(s.a),L=s.len*ext;
  fctx.globalAlpha=fade;const steps=Math.ceil(L/u);
  for(let i=0;i<=steps;i++){const q=i/steps-.5,px=Math.round((s.x+ux*(q*L))/u)*u,py=Math.round((s.y+uy*(q*L))/u)*u,w=Math.abs(q)<.3?2:1;
    fctx.fillStyle=s.arm?'#9aa2ae':'#a89880';fctx.fillRect(px-u,py-u,(w+1)*u,(w+1)*u);fctx.fillStyle='#fff6e0';fctx.fillRect(px,py,w*u,w*u)}
  fctx.globalAlpha=1}
function chargeTick(dt){
  if(drag&&drag.crush&&!drag.axis&&!drag.cancel&&state==='idle'){drag.hold=(drag.hold||0)+dt;if(drag.hold>=HOLD)startAim(drag)}  // hold the Crush gem: the meter starts
  if(drag&&drag.special&&!drag.crush&&!drag.axis&&!drag.cancel&&state==='idle'&&!charge){drag.hold=(drag.hold||0)+dt;if(drag.hold>=HOLD)startCharge()}
  if(state==='charging'){charge.f+=dt/(CHARGE*(1-CHAIN_SPEEDUP*(charge.crush?CRUSH_STAGE:chainN)));const lv=burstSize(charge.f);if(lv!==charge.lv){charge.lv=lv;buzz(12)}
    if(charge.f>=charge.T){drag=null;state='fizzle';fz=0;charge.g.dark=true;buzz(120);Sfx.fizzle()}}
  else if(state==='fizzle'){fz+=dt;charge.g.shrink=1-.45*Math.min(1,fz/.45);if(fz>=.55){const ch=charge;charge=null;if(ch.crush)crushAt(ch,'fizzle');else burstAt(ch.r,ch.c,1,false)}}
  for(const p of parts){p.vy+=9*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}parts=parts.filter(p=>p.life>0);
}
function targets(){
  const tg=grid.map((row,r)=>row.map((g,c)=>[c,r]));
  if(drag&&drag.axis){const{axis,o,i,d}=drag,t=Math.max(0,Math.min(N-1,Math.round(o+d/cell)));
    for(let k=0;k<N;k++){let p=k;if(k===o)p=o+d/cell;else if(o<k&&k<=t)p=k-1;else if(t<=k&&k<o)p=k+1;if(axis==='h')tg[i][k]=[p,i];else tg[k][i]=[i,p]}}
  return tg;
}
let last=performance.now();
function frame(now){
  let dt=Math.min(.05,(now-last)/1000);last=now;if(hitStop>0){hitStop-=dt;dt*=.08}
  idleTaunt(now);teachTick(now);Stat.tick();Crow.tick(dt);if(hint){hint.life-=dt;if(hint.life<=0||drag||state!=='idle')hint=null}
  auraK=foe&&foe.noSummon&&state!=='over'&&!Story.on?power/capOf():0;  // August's aura motes are drawn by drawBackdrop (12 fps), not the fx layer
  if(auraK>.5&&Math.random()<dt*.4*auraK){const fo=$('foe');fo.classList.add('glint');clearTimeout(frame.gt);frame.gt=setTimeout(()=>fo.classList.remove('glint'),450)}Mutt.tick(dt);Vial.tick(dt);
  {const tr=!!foe&&!foe.flees&&(foeHp>0&&foeHp<foe.hp*DANGER&&state!=='over'||state==='scene'&&foeHp<=0);  // beaten foes pant through their scene
   if(tr!==frame.tr){frame.tr=tr;Pose.setTired(tr);$('foe').classList.toggle('tired',tr)}
    if(tr){const b=Pose.breath();if(b<-.6&&frame.bp>=-.6)breathPuff();frame.bp=b}}{const ft=(phase==='enemy'||state==='enemy'||state==='enemyAnim'||state==='lackey'||state==='spell')&&state!=='over';if(ft!==frame.ft){frame.ft=ft;cv.parentNode.classList.toggle('foeturn',ft)}}const tg=targets(),kk=1-Math.exp(-dt*(performance.now()-snapT<400?30:16));let settled=true;
  const holdGems=state==='intro'||state==='introDrop';
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){
    const g=grid[r][c];if(!g||holdGems)continue;const[tx,ty]=tg[r][c];
    if(drag&&drag.g===g&&drag.axis){g.x=tx;g.y=ty;continue}
    if(state==='falling'&&(ty-g.y>.002||g.vy)){g.vy=Math.min(FALL_MAX,(g.vy||0)+FALL_G*dt);g.y+=g.vy*dt;
      if(g.y>=ty){g.y=ty;const v=g.vy;if(v>2.2){Sfx.land(g.t,v);g.vy=-v*FALL_BOUNCE;g.sq=Math.min(.22,v*.018);const b=r+1<N&&grid[r+1][c];if(b){b.jv=(b.jv||0)+v*.06}}else{g.vy=0}}
      settled=false}
    else if(state!=='falling'||g.y>ty)g.y+=(ty-g.y)*kk;
    if(g.t===RED){if(state==='falling'&&(ty-g.y>.002||g.vy))g.unlit=1;else if(g.unlit){g.unlit=0;g.litAt=performance.now()}}  // a Diamond falls in dark; its core lights once it settles (Jamil 2 Dec)
    let side=false;if(grav&&state==='falling'&&((tx-g.x)*grav>.002||g.gx)){side=true;g.gx=Math.min(FALL_MAX,(g.gx||0)+FALL_G*dt);g.x+=grav*g.gx*dt;  // Undertow: gems fall sideways
      if((tx-g.x)*grav<=0){g.x=tx;if(g.gx>2.2)g.sq=Math.min(.22,g.gx*.018);g.gx=0}settled=false}
    if(g.jv||g.jy){g.jv=(g.jv||0)+(-220*(g.jy||0)-14*g.jv)*dt;g.jy=(g.jy||0)+g.jv*dt;if(Math.abs(g.jy)<.003&&Math.abs(g.jv)<.05){g.jy=0;g.jv=0}else settled=false}
    if(g.jvx||g.jx){g.jvx=(g.jvx||0)+(-220*(g.jx||0)-14*g.jvx)*dt;g.jx=(g.jx||0)+g.jvx*dt;if(Math.abs(g.jx)<.003&&Math.abs(g.jvx)<.05){g.jx=0;g.jvx=0}else settled=false}  // sideways spring from bump()
    if(g.sq){g.sq=Math.max(0,g.sq-dt*1.6);if(g.sq)settled=false}if(g.sqx){g.sqx=Math.max(0,g.sqx-dt*1.6);if(g.sqx)settled=false}
    if(!side)g.x+=(tx-g.x)*kk;if(g.ret&&Math.abs(tx-g.x)+Math.abs(ty-g.y)<.08)failedLand(g);if(Math.abs(tx-g.x)>.01||Math.abs(ty-g.y)>.01)settled=false;else{g.x=tx;g.y=ty}
    if(g.wig!==undefined){g.wig+=dt;settled=false;if(g.wig>.35)delete g.wig}
    if(g.grow!==undefined||g.forge!==undefined||g.dying!==undefined||g.shrink!==undefined)settled=false;
    if(g.grow!==undefined){g.grow+=dt;if(g.grow>.3)delete g.grow}
    if(g.forge!==undefined){g.forge+=dt;if(g.forge>.9)delete g.forge}
    if(g.dying!==undefined&&state!=='rage')g.dying+=dt;
  }
  if(hl&&(hl.life-=dt)<=0)hl=null;
  chargeTick(dt);Pose.tick(dt,(locked||state==='rage'||state==='enemy'||state==='enemyAnim')&&state!=='over');
  const lk=state==='enemy'||state==='enemyAnim'||state==='enemyWait'||state==='lackey'||(phase==='enemy'&&state!=='over');if(lk!==locked){locked=lk;cv.parentNode.classList.toggle('locked',lk)}
  if(state==='popping'){let one=0;for(const row of grid)for(const g of row)if(g&&g.pop&&!g._lit&&g.dying===undefined&&popT>=(g.bAt||0)){g._lit=1;if(!one++)Sfx.match(sfxN);sfxN++}}  // one note per frame: a blast lighting many gems at once was deafening
  if(state==='popping')for(const row of grid)for(const g of row)if(g&&g.pop&&!g.burst&&g.dying===undefined&&popT>=burstT(g)){g.burst=true;buzz(6);Sfx.pop(g.t);bump(g.x+.5,g.y+.5,.45,1.6);if(!g.cut)flares.push({x:g.x+.5,y:g.y+.5,t:0,c:g.t<TYPES?COLORS[g.t][0]:'#fff6d5',big:!!g.blast||combo>1});if(g.blast&&!g.blast.fx){g.blast.fx=1;const br=cv.getBoundingClientRect();rings.push({x:br.left+g.blast.x*cell,y:br.top+g.blast.y*cell,t:0});shake('board');bump(g.blast.x,g.blast.y,2,3);buzz([30,20,60])}if(g.cut)splitGem(g);else{burstCell(g.x,g.y,g.t<TYPES?g.t:0,false,false,g.blast);gemShards(g)}}
  for(const f of flares)f.t+=dt;flares=flares.filter(f=>f.t<FLARE);
  boxTick(dt);dustTick(dt);for(const f of forges){if(!f.pulled){f.pulled=1;bump(f.x+.5,f.y+.5,-.7,2)}const was=f.t<.32;f.t+=dt;if(was&&f.t>=.32)bump(f.x+.5,f.y+.5,1,2)}forges=forges.filter(f=>f.t<.95);  // neighbours lean in, then snap out as the special forms
  if(state==='crushDrop')crushDropTick(dt);else if(state==='crushAim')aimTick(dt);else if(state==='rage')rageTick(dt);
  else if(state==='enemyAnim')enemyTick(dt);
  else if(state==='lackey'&&volley)volleyTick(dt);
  else if(state==='lackey'&&knives)knivesTick(dt);
  else if(state==='lackey'&&stillT)stillTick(dt);
  else if(state==='bind'&&bind)bindTick(dt);
  else if(state==='spell'&&bomb)bombTick(dt);
  else if(state==='spell'&&clubS)smashTick(dt);
  else if(state==='lackey'&&diaFly)diaTick(dt);
  else if(state==='lackey'&&wind)windTick(dt);
  else if(state==='lackey'&&wash)washTick(dt);
  else if(state==='sling'&&proj)slingTick(dt);
  else if(state==='hammer'&&hammer)hammerTick(dt);
  else if(state==='popping'){popT+=dt;if(popT>=popEnd())collapse()}else if(state==='falling'&&settled)step();boardSettled=settled;
  fxTick(dt);
  shineTick(dt);idleTick(dt,now);
  const busy=state==='intro'?false:boardDirty||!!idleAct||now<fxBusyUntil||cleaveHint()||grid&&grid.some(r=>r.some(lastTurnCleave))||(now-lastFull>66&&grid&&grid.some(r=>r.some(g=>g&&g.t===RED)))||shines.length||volley||knives||frozen>=0||mirrorTurn||grav||wash||stillT||bind||bomb||wind||grid&&grid.some(r=>r.some(g=>g&&g.chained))||!settled||flares.length||(slingOnBoard()&&slingTugging())||state!=='idle'||drag||charge||hl||floats.length||parts.length||boxParts.length||forges.length||now-lastFull>500;
  if(busy){boardDirty=false;if(now-lastFull>500)lastFull=now;draw()}
  drawKindRow();drawFx();drawBackdrop(dt);floats=floats.filter(f=>(f.life-=dt)>0);
  perfWatch(dt,busy&&(state!=='idle'||dust.length>0||fxp.length>0||anims.length>0));requestAnimationFrame(frame);
}
/* slingshot "PULL" cue: a small tag on the gem's own top edge (sits in the gap between gems)
   and a tug every few seconds, where the orb dips on two bands and springs back inside its cell */
const TUG_EVERY=3.2,TUG_LEN=.75;
function slingBuff(k){let s=null;for(const row of grid)for(const g of row)if(g&&g.t===SL&&!g.pop)s=g;if(!s)return;const b=cv.getBoundingClientRect();
  if((s.lv||0)>=SLING_BUFF_MAX){floats.push({s:'My slingshot is at full strength.',x:s.x+.5,y:s.y-.1,life:1.4,col:'#7ff5e1'});return}
  s.lv=(s.lv||0)+1;s.sq=.25;Sfx.forge();bump(s.x+.5,s.y+.5,.8,1.6);pixels(s.x+.5,s.y+.5,['#bffff4','#3fd6c0'],12,.7);
  forges.push({x:s.x,y:s.y,t:0,sl:true,src:[{x:k%N,y:Math.floor(k/N)}]});floats.push({s:'My slingshot +'+Math.round(SLING_BUFF*100*s.lv)+'%',x:s.x+.5,y:s.y-.1,life:1.6,col:'#7ff5e1'})}
const slingOnBoard=()=>grid&&grid.some(row=>row.some(g=>g&&g.t===SL));
function tugK(){if(state!=='idle'||locked)return 0;const t=(performance.now()/1000)%TUG_EVERY;if(t>TUG_LEN)return 0;
  const d=.22;return t<d?Math.sin(t/d*Math.PI/2):Math.exp(-(t-d)*7)*Math.cos((t-d)*14)}
const slingTugging=()=>tugK()!==0||(performance.now()/1000)%TUG_EVERY<TUG_LEN+.05;
/* crossbow (name kept; Jamil 6 Dec: a slingshot, not a bow): a forked wooden Y, its handle trailing behind the shot,
   two leather bands from the prong tips to a pouch at (nx,ny), where the gem is drawn back. ang = direction the stone flies. */
function crossbow(c,ox,oy,ang,pull,nx,ny,sc,alpha){const fx=Math.cos(ang),fy=Math.sin(ang),sx=-fy,sy=fx,W=cell*.4*sc,T=cell*.46*sc;
  const P=(a,b)=>[ox+sx*a+fx*b,oy+sy*a+fy*b],cr=P(0,-cell*.08*sc),tl=P(-W,T),tr=P(W,T),hb=P(0,-cell*.62*sc);
  c.save();c.globalAlpha*=alpha;c.lineCap='round';c.lineJoin='round';
  const wood=path=>{for(const [col,w] of[['#1a0d08',.2],['#6b3e1e',.13]]){c.strokeStyle=col;c.lineWidth=Math.max(w>.1?4:2.5,cell*w*sc);path();c.stroke()}
    c.strokeStyle='#b07a44';c.lineWidth=1;path();c.stroke()};
  // bands, thinner as they stretch, and the pouch across the pull point
  const bw=Math.max(1.5,cell*(.07-.03*pull)*sc);c.strokeStyle='#0a080c';c.lineWidth=bw+1;c.beginPath();c.moveTo(...tl);c.lineTo(nx,ny);c.lineTo(...tr);c.stroke();
  c.strokeStyle='#3a3036';c.lineWidth=bw;c.stroke();
  const pw=cell*.2*sc;c.strokeStyle='#1a0d08';c.lineWidth=Math.max(4,cell*.14*sc);c.beginPath();c.moveTo(nx-sx*pw,ny-sy*pw);c.lineTo(nx+sx*pw,ny+sy*pw);c.stroke();
  c.strokeStyle='#4a2a14';c.lineWidth=Math.max(2.5,cell*.09*sc);c.stroke();
  // handle, with a leather grip wrap
  wood(()=>{c.beginPath();c.moveTo(...cr);c.lineTo(...hb)});
  c.strokeStyle='#2a1a10';c.lineWidth=Math.max(2,cell*.11*sc);for(const k of[.4,.6,.8]){const q=P(0,-cell*.62*sc*k);c.beginPath();c.moveTo(q[0]-sx*cell*.06*sc,q[1]-sy*cell*.06*sc);c.lineTo(q[0]+sx*cell*.06*sc,q[1]+sy*cell*.06*sc);c.stroke()}
  // the fork: two prongs curving out and forward
  const mid=sg=>P(sg*W*.55,T*.3);
  wood(()=>{c.beginPath();c.moveTo(...tl);c.lineTo(...mid(-1));c.lineTo(...cr);c.lineTo(...mid(1));c.lineTo(...tr)});
  // band knots at the prong tips
  c.fillStyle='#c9a23a';for(const t of[tl,tr])c.fillRect(Math.round(t[0]-2),Math.round(t[1]-2),4,4);c.restore()}
// idle nudge: every few seconds a small slingshot fades in over the slingshot gem, draws it down and lets go
function slingBow(g,k){if(k===0)return;const cx=(g.x+.5)*cell,y0=(g.y+(g.jy||0))*cell,a=Math.min(1,Math.abs(k)*2.2),p=Math.max(0,k);
  crossbow(ctx,cx,y0+cell*.14,-Math.PI/2,p,cx,y0+cell*(.5+.09*k),.8,a)}
// cleave-chain progress: 4 notches and then a jewel along the bottom of each cleave gem, lit for each perfect link in a
// row. The 5th is the BRUTAL BLOW: a garnet jewel set in gold, dark until reached; when the next perfect release
// would max the chain (4 lit) it pulses gold to show what's coming.
function chainPips(g){const x0=g.x*cell,y=(g.y+(g.jy||0))*cell+cell*.86,w=cell*.09,gap=cell*.04,j=cell*.15,tot=4*w+3*gap+gap*1.4+j,sx=x0+(cell-tot)/2,hgt=Math.max(2,Math.round(cell*.05));
  for(let i=0;i<4;i++){ctx.fillStyle=i<chainN?'#ffd166':'rgba(20,10,18,.75)';ctx.fillRect(Math.round(sx+i*(w+gap)),Math.round(y),Math.round(w),hgt)}
  const cx=Math.round(sx+4*(w+gap)+gap*.4+j/2),cy=Math.round(y+hgt/2),r=Math.round(j/2),next=chainN===CHAIN_MAX-1,pl=next?.5+.5*Math.sin(performance.now()/140):0;
  const dia=(rr,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(cx,cy-rr);ctx.lineTo(cx+rr,cy);ctx.lineTo(cx,cy+rr);ctx.lineTo(cx-rr,cy);ctx.closePath();ctx.fill()};
  dia(r+1,'#140a10');dia(r,next?(pl>.5?'#fff2c4':'#e8d08a'):'#6b4e1e');dia(Math.max(1,r-2),next?(pl>.5?'#f08ab0':'#d84a80'):'#3a0a1e');
  if(next){ctx.fillStyle='#ffffff';ctx.fillRect(cx-1,cy-Math.max(1,r-2),1,1);boardDirty=true}}  // keep redrawing while it pulses
// now and then a gem catches the light (never diamonds): a pixel glint on its upper-left facet
// press hint: every CLEAVE_HINT s one cleave gem on the board (taking turns) sinks its pommel like a pushed button,
// (the gold charge ring that swept round it was removed, Jamil 4 Dec)
const CLEAVE_HINT=4;
const lastTurnCleave=g=>g&&g.t===SP&&!g.pop&&g.born!==undefined&&myTurnN-g.born>=CLEAVE_LIFE-1;
// a cleave on its last turn gutters like a candle: a slow pulse of 1-art-px trembling, .5 s in every 1.6 s (motion only, no flashing)
function cleaveShiver(g){if(!lastTurnCleave(g))return 0;const t=performance.now()/1000+g.x*.3,p=t%1.6;if(p>.5)return 0;return Math.round(Math.sin(t*38)*1.4)*cell/30}

function cleaveHint(){if(state!=='idle'||phase!=='player'||!grid||drag||charge)return null;const L=[];
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const g=grid[r][c];if(g&&g.t===SP&&!g.pop&&!g.dark)L.push(g)}
  if(!L.length)return null;const T=performance.now()/1000/CLEAVE_HINT,p=(T%1)*CLEAVE_HINT;return p<1.3?{g:L[Math.floor(T)%L.length],p}:null}
// First lesson (Jamil): Raphon has not fought in an age and thinks it through on the board against Poor Jack: the armour
// chip glows and the weak gems glint, a thought when the first piece breaks, one for holding a cleave. Once per phone
// (gothicmatchr-taught); ?teach shows it again.
const TAUGHT=(()=>{try{if(/[?&]teach/.test(location.search))localStorage.removeItem('gothicmatchr-taught');return JSON.parse(localStorage.getItem('gothicmatchr-taught'))||{}}catch(e){return {}}})();
function learnt(k){TAUGHT[k]=1;try{localStorage.setItem('gothicmatchr-taught',JSON.stringify(TAUGHT))}catch(e){}}
let teach=null;
// Learning stops (Jamil 2 Dec): the road up to August's first fight teaches; after it the player fights on their own merit.
// Each system arrives in its own fight and is shown, not told: powers not yet earned sit CHAINED on their trunks (no fill,
// a tap rattles), and in the fight a power arrives its chain falls off once the board is in play. Slingshot shapes make a
// cleave until the third stop. Jack (stop 0) holds back his vial and the gold steal. Keyed by foe so test links behave.
const LEARN_AT={Jack:0,Harrow:1,Kell:2,Varro:2.5,Morwen:2.5,August:3},POWER_AT={1:1,3:0,4:2,5:2.5},SLING_AT=3;  // one per stop (Jamil 5 Dec): Gold Jack, Ward Harrow, Grow Keller, Shatter Kostya/Morwen, slingshot August; was: Grow: stop 3, Shatter: August
const learnLv=()=>foe&&LEARN_AT[foe.key]!==undefined?LEARN_AT[foe.key]:9,powerOn=t=>learnLv()>=(POWER_AT[t]||0),slingOn=()=>learnLv()>=SLING_AT;
let chainDue=false,arriving=new Set();
function chainDrop(){const G=$('gauges');for(const t of arriving){const b=G.children[ATK.indexOf(t)];if(!b)continue;b.classList.add('unchain');
    const r=b.getBoundingClientRect();burstFx(r.left+r.width/2,r.top+r.height*.6,['#e8d08a','#c9a24a','#8a8a96'],10,cell*1.6);setTimeout(()=>b.classList.remove('unchain'),900)}
  if(arriving.size){Sfx.fx('armour_drop');buzz(30)}arriving=new Set();renderGauges()}
// the first time ever a special forms, the board holds a breath under the light shaft (once per phone, like the first lesson)
function firstForge(t){const k=t===SL?'formSling':'formCleave';if(TAUGHT[k])return;learnt(k);HD.moment();hitStop=Math.max(hitStop,.45)}
const plural=n=>n==='Plus'?'Pluses':n+'s';
function teachTick(now){if(state!=='idle'||phase!=='player'||!foe)return;
  if(chainDue){chainDue=false;setTimeout(chainDrop,500)}
  if(!teach||teach.key!==foe.key)teach={key:foe.key,at:now,step:foe.key==='Jack'&&!TAUGHT.armour?0:3,said:0};const T=teach;
  if(T.step===0&&now-T.at>700){toast('An age since I last fought. Slowly, then.');T.step=1;T.at=now}
  else if(T.step===1&&now-T.at>2900){const p=piece();if(p<4){const w=foe.arm[p][0];toast('His leather first. I can see its flaws and strength.');
      const c=$('chips');c.classList.remove('teach');void c.offsetWidth;c.classList.add('teach');
      for(const row of grid)for(const g of row)if(g&&g.t===w&&!g.pop&&!shines.some(s=>s.g===g))shines.push({g,t:0})}
    T.step=2}
  else if(T.step===2&&armDur[0]<=0){toast('One piece gone. The rest fall in turn, then him.');learnt('armour');T.step=3;T.at=now}
  if(!TAUGHT.cleave&&!T.said&&T.step>=2&&now-T.at>900&&grid.some(r=>r.some(g=>g&&g.t===SP&&!g.pop))){T.said=1;if(stripOk('Hold the cleave. Let go on the azure.'))foeToast('Hold the cleave. Let go on the azure.')}}
/* Idle board life (Jamil 4 Dec, craft pass): while I think (my turn, board still, nothing held) a gem now and then does a small
   thing of its own, one at a time, drawn at the gems' art pixel size over the sprite: the wine in a Goblet catches a slow light along
   its surface, a Coin turns a glint across its face, the other jewels let a band of light run across their facets. Never during a
   move, never twice in a row on one gem. */
// (Jamil 5 Dec: the thinking muffle, Music.muffle after 6 s idle, is off: it read as the music turning down)
let idleAct=null,idleSince=0,idleNext=0;const IDLE_AFTER=1.6,IDLE_GAP=[2.4,4.2],IDLE_T=.75,idleArt={};
function idleOk(){return state==='idle'&&phase==='player'&&!drag&&!locked&&boardSettled&&!replay&&!strikeQ.length&&!talFly&&!tal&&!charge&&ART2}
function idleTick(dt,now){if(!grid||!idleOk()){idleAct=null;idleSince=now;return}
  if(idleAct){idleAct.t+=dt;if(idleAct.t>=IDLE_T){idleAct=null;idleNext=now+1000*(IDLE_GAP[0]+Math.random()*(IDLE_GAP[1]-IDLE_GAP[0]))}return}
  if(now-idleSince<IDLE_AFTER*1000||now<idleNext)return;
  const L=[];for(const row of grid)for(const g of row)if(g&&g.t<TYPES&&!g.pop&&!g.chained&&!g.rubble&&g.t!==frozen&&g!==idleTick.last)L.push(g);if(!L.length)return;
  const g=L[Math.floor(Math.random()*L.length)];idleTick.last=g;idleAct={g,t:0}}
// the overlay for kind t at step k (0..IDLE_STEPS-1), built once from the gem's own 28 px art and cached
const IDLE_STEPS=10;
function idleOverlay(t,k){const key=t+'|'+k;if(idleArt[key]!==undefined)return idleArt[key];
  const a=typeof gemArt==='function'&&gemArt(t);if(!a||!a.width)return idleArt[key]=null;const S=a.width,src=a.getContext('2d').getImageData(0,0,S,S).data;
  const o=document.createElement('canvas');o.width=o.height=S;const x=o.getContext('2d'),im=x.createImageData(S,S),d=im.data,hv=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const R=t===0?RAMPS.silver:RAMPS[DUST_GR[t]],hi=hv(R[R.length-1]),mid=hv(R[R.length-2]),on=i=>i>=0&&i<S*S&&src[i*4+3]>0,
    inner=i=>{const X=i%S;return on(i)&&(X>0&&on(i-1))&&(X<S-1&&on(i+1))&&on(i-S)&&on(i+S)},lum=i=>.3*src[i*4]+.59*src[i*4+1]+.11*src[i*4+2],
    put=(i,c,al)=>{d[i*4]=c[0];d[i*4+1]=c[1];d[i*4+2]=c[2];d[i*4+3]=al};
  const f=k/(IDLE_STEPS-1);
  if(t===5){  // Goblet: a slow light slides along the wine's surface (its top red rows), left to right
    let top=-1;for(let Y=0;Y<S&&top<0;Y++)for(let X=0;X<S;X++){const i=Y*S+X;if(inner(i)&&src[i*4]>src[i*4+1]+60&&src[i*4]>src[i*4+2]+20&&src[i*4+1]<100){top=Y;break}}
    if(top<0)return idleArt[key]=null;const cx=Math.round(-2+f*(S+4));
    for(let Y=top;Y<=top+1;Y++)for(let X=cx-2;X<=cx+2;X++){const i=Y*S+X;if(X<0||X>=S||!inner(i)||!(src[i*4]>src[i*4+1]+40))continue;put(i,Math.abs(X-cx)<=1&&Y===top?hi:mid,Math.abs(X-cx)<=1?235:150)}}
  else{  // a band of light runs across the facets, top-left to bottom-right; the Coin's narrower and brighter
    const pos=-4+f*(2*S+4),wB=t===3?1:2;
    for(let i=0;i<S*S;i++){if(!inner(i))continue;const X=i%S,Y=(i-X)/S,dd=Math.abs(X+Y-pos);if(dd>wB)continue;if(lum(i)<40)continue;  // dark facet lines stay dark
      put(i,dd<1?hi:mid,dd<1?230:140)}}
  x.putImageData(im,0,0);return idleArt[key]=o}
function drawIdleAct(X,Y,w,h){const A=idleAct,k=Math.min(IDLE_STEPS-1,Math.floor(A.t/IDLE_T*IDLE_STEPS)),o=idleOverlay(A.g.t,k);if(!o)return;
  const px=w,g=Math.round(px*(A.g.t===0?-.02:.015)),ww=px-2*g;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(o,X+g,Y+g*(h/w),ww,ww*(h/w));ctx.restore()}
let shines=[];const SHINE_T=.6,SHINE_RATE=.33;  // glints per second across the board
function shineTick(dt){for(const s of shines)s.t+=dt;if(shines.length)shines=shines.filter(s=>s.t<SHINE_T&&!s.g.pop);
  if(grid&&state!=='intro'&&shines.length<3&&Math.random()<dt*SHINE_RATE){const g=grid[Math.floor(Math.random()*N)][Math.floor(Math.random()*N)];
    if(g&&g.t!==RED&&g.t<TYPES&&!g.pop&&g.dying===undefined&&!shines.some(s=>s.g===g))shines.push({g,t:0})}}
function draw(){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;ctx.clearRect(0,0,size,size);
  if(window.boardTile)ctx.drawImage(boardTile(),0,0,size,size);else for(let r=0;r<N;r++)for(let c=0;c<N;c++){ctx.fillStyle=(r+c)%2?'#1a141d':'#221a26';ctx.fillRect(c*cell,r*cell,cell+.5,cell+.5)}gildBoard();HD.under(ctx,cell,size,grid);
  if(drag&&drag.axis){ctx.fillStyle=drag.enemy?'rgba(255,77,94,'+(drag.t0?Math.min(.3,.06+.4*(performance.now()-drag.t0)/1000):em&&em.time<.4?.08+.55*em.time:.3).toFixed(2)+')':'rgba(255,95,162,.16)';drag.axis==='h'?ctx.fillRect(drag.lo*cell,drag.i*cell,(drag.hi-drag.lo+1)*cell,cell):ctx.fillRect(drag.i*cell,drag.lo*cell,cell,(drag.hi-drag.lo+1)*cell)}
  if(hl){ctx.fillStyle='rgba(255,77,94,'+Math.min(.35,hl.life*.5)+')';hl.axis==='h'?ctx.fillRect(0,hl.i*cell,size,cell):ctx.fillRect(hl.i*cell,0,cell,size)}
  if(charge&&state==='charging'&&!charge.crush){const rad=burstSize(charge.f);ctx.fillStyle='rgba(255,209,102,.2)';
    for(let r=Math.max(0,charge.r-rad);r<=Math.min(N-1,charge.r+rad);r++)ctx.fillRect(charge.c*cell+1,r*cell+1,cell-2,cell-2)}
  // picked-up gem highlight
  if(drag&&!drag.enemy&&!drag.cancel&&!drag.sling&&state==='idle'){const g=drag.g;ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(drag.c*cell,drag.r*cell,cell,cell);
    ctx.save();glowStroke(ctx,'#fff',2.5,()=>{ctx.beginPath();ctx.rect(g.x*cell+2,g.y*cell+2,cell-4,cell-4)});ctx.restore()}
  // live match preview while dragging
  preview=null;
  if(drag&&drag.axis&&!drag.enemy){const t=Math.max(drag.lo,Math.min(drag.hi,Math.round(drag.o+drag.d/cell)));
    if(t!==drag.o){const T=types();setLine(T,drag.axis,drag.i,slide(lineOf(T,drag.axis,drag.i),drag.o,t));const m=matchesIn(T,'p');
      if(m.hit.size){const gold=new Set();m.big.forEach(a=>a.forEach(k=>gold.add(k)));preview={hit:m.hit,gold};
        ctx.save();m.hit.forEach(k=>{const r=Math.floor(k/N),c=k%N,gd=gold.has(k);ctx.fillStyle=gd?'rgba(255,209,102,.35)':'rgba(255,255,255,.22)';ctx.fillRect(c*cell+1,r*cell+1,cell-2,cell-2);
          glowStroke(ctx,gd?'#ffd166':'#fff',2.5,()=>{ctx.beginPath();ctx.rect(c*cell+3,r*cell+3,cell-6,cell-6)},.18)});ctx.restore()}}}
  for(const p of boxParts){ctx.globalAlpha=Math.min(1,p.life*2);ctx.fillStyle=p.col;const z=Math.max(2,Math.round(p.s*cell));ctx.fillRect(Math.round(p.x*cell-z/2),Math.round(p.y*cell-z/2),z,z)}ctx.globalAlpha=1;
  let top=null;const tug=tugK(),ch=cleaveHint();
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const g=grid[r][c];if(!g)continue;if(drag&&drag.g===g&&drag.axis){top=g;continue}if(drag&&drag.sling&&drag.g===g)continue;
    if(g.pop&&state==='popping'&&!g.burst&&lt(g)>=0){const l=lt(g),fl=Math.max(0,1-l/.12),a=.55+.45*fl,cx=(g.x+.5)*cell,cy=(g.y+.5)*cell;ctx.save();
      // soft round halo in the gem's colour, fading to nothing (no hard edges)
      const gc=g.t<TYPES?COLORS[g.t][0]:'#fff6d5';
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,a);const hz=cell*(1.25+.35*fl);ctx.drawImage(halo(gc),cx-hz/2,cy-hz/2,hz,hz);
      // a light rim that follows the gem's own outline
      const im=sprites[g.t];if(im&&!lowFx){const z=cell*(1.1+.06*fl);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.4+.45*fl;ctx.drawImage(im,cx-z/2,cy-z/2,z,z)}
      ctx.restore()}
    if(state==='select'&&g.t<TYPES&&!g.pop){const cx=(g.x+.5)*cell,cy=(g.y+.5)*cell,k=.5+.5*Math.sin(performance.now()/180+(g.x+g.y)*.6);ctx.save();ctx.globalCompositeOperation='lighter';
      ctx.globalAlpha=.3+.2*k;ctx.drawImage(halo('#ff9ad5'),cx-cell*.55,cy-cell*.55,cell*1.1,cell*1.1);ctx.restore()}
    let s=1;if(g.dying!==undefined)s=Math.max(0,1-g.dying/.15);else if(g.pop&&state==='popping')s=g.burst?0:lt(g)<0?1:1.06+.4*Math.max(0,Math.min(1,(popT-burstT(g)+SWELL*pk())/(SWELL*pk())));else if(g.forge!==undefined){const k=(g.forge-.32)/.38;s=k<0?0:k<1?(1-Math.pow(1-k,3))*1.25-.25*Math.max(0,k-.6)/.4*1:1}else if(g.grow!==undefined)s=1+Math.sin(g.grow/.3*Math.PI)*.35;
    if(drag&&!drag.enemy&&drag.g===g&&!drag.axis&&state==='idle')s*=1.18;
    if(g.shrink!==undefined)s*=g.shrink;else if(charge&&charge.g===g&&state==='charging')s*=1+Math.sin(charge.f*40)*.05+charge.f*.15;
    if(g.t===SL&&s===1&&!g.dark)slingBow(g,tug);
    if(s>0){const q=(g.sq||0)-(g.sqx||0)*.6,w=cell*s*(1+q*.6-(g.sqx||0)*.4),h=cell*s*(1-q),yy=(g.y+(g.jy||0)+(g.t===SL&&s===1?tug*.09:0))*cell;const wx=(g.wig!==undefined?Math.sin(g.wig*50)*(1-g.wig/.35)*cell*.07:0)+cleaveShiver(g)+(g.hold&&state==='popping'&&burstT(g)-popT>0&&burstT(g)-popT<g.hold?Math.sin(popT*95)*cell*.035*(1-(burstT(g)-popT)/g.hold):0);ctx.drawImage((g.dark?darkSprites:sprites)[ch&&ch.g===g&&ch.p<.35?9:g.t],(g.x+(g.jx||0))*cell+(cell-w)/2+wx,yy+cell-h-(cell-cell*s)/2,w,h);if(g.t===SP&&g.born!==undefined&&!g.dark&&s===1&&myTurnN>g.born){ctx.globalAlpha=Math.min(.6,(myTurnN-g.born)/CLEAVE_LIFE*.8);ctx.drawImage(darkSprites[SP],(g.x+(g.jx||0))*cell+(cell-w)/2+wx,yy+cell-h-(cell-cell*s)/2,w,h);ctx.globalAlpha=1}  // a waiting cleave dims each turn, like a guttering light (Jamil 4 Dec)
if(idleAct&&idleAct.g===g&&s===1&&!g.dark&&!g.pop)drawIdleAct((g.x+(g.jx||0))*cell+(cell-w)/2+wx,yy+cell-h-(cell-cell*s)/2,w,h);if(g.t===SP&&chainN>0&&s===1)chainPips(g);if(g.t===SP&&s===1)cleaveWear(g);if(g.t===SL&&g.lv&&s===1)slingPips(g);if(g.t===RED&&s===1&&!g.pop)diamondCore(g)}}
  HD.over(ctx,size,1/60);
  if(charge){const R1=VR*cell,m=.8*R1+6,u=cell/28;
    const cx=Math.min(size-m,Math.max(m,(charge.c+.5)*cell)),cy=Math.min(size-m,Math.max(m,(charge.r+.5)*cell));
    const inZone=state==='charging'&&charge.f>=charge.T-PB(),outer=charge.T*R1,inner=Math.max(0,(charge.T-PB())*R1),mid=(outer+inner)/2;
    ctx.save();ctx.lineCap='butt';
    // Reliquary Seal: restore the broad, continuous blue timing zone; keep its brass work inside the old compass reach.
    ctx.globalAlpha=.9;ctx.strokeStyle='#10131b';ctx.lineWidth=Math.max(7*u,outer-inner+4*u);ctx.beginPath();ctx.arc(cx,cy,mid,0,Math.PI*2);ctx.stroke();
    ctx.globalAlpha=1;ctx.strokeStyle='#8fc8ff';ctx.lineWidth=Math.max(3*u,outer-inner);ctx.beginPath();ctx.arc(cx,cy,mid,0,Math.PI*2);ctx.stroke();
    if(!lowFx){const br=.5+.5*Math.sin(performance.now()/420),bw=Math.max(3*u,outer-inner);ctx.globalCompositeOperation='lighter';  // the azure band glows and breathes (Jamil 4 Dec): stacked soft strokes, no blur
      for(const[k,a]of[[3.2,.07],[2.2,.1],[1.4,.14]]){ctx.globalAlpha=a*(.6+.4*br)*(inZone?1.6:1);ctx.strokeStyle=inZone?'#d8f2ff':'#5fb4ff';ctx.lineWidth=bw*k;ctx.beginPath();ctx.arc(cx,cy,mid,0,Math.PI*2);ctx.stroke()}
      ctx.globalAlpha=.35+.3*br;ctx.strokeStyle='#e6f6ff';ctx.lineWidth=Math.max(u,bw*.3);ctx.beginPath();ctx.arc(cx,cy,mid,0,Math.PI*2);ctx.stroke();ctx.globalCompositeOperation='source-over'}
    ctx.strokeStyle='#d7edfa';ctx.globalAlpha=.85;ctx.lineWidth=u;for(const rr of[outer,inner]){ctx.beginPath();ctx.arc(cx,cy,rr,0,Math.PI*2);ctx.stroke()}
    ctx.fillStyle='#10131b';ctx.beginPath();ctx.moveTo(cx,cy-5*u);ctx.lineTo(cx+5*u,cy);ctx.lineTo(cx,cy+5*u);ctx.lineTo(cx-5*u,cy);ctx.closePath();ctx.fill();
    ctx.fillStyle='#c9a24a';ctx.beginPath();ctx.moveTo(cx,cy-4*u);ctx.lineTo(cx+4*u,cy);ctx.lineTo(cx,cy+4*u);ctx.lineTo(cx-4*u,cy);ctx.closePath();ctx.fill();
    ctx.fillStyle='#8fc8ff';ctx.beginPath();ctx.moveTo(cx,cy-2*u);ctx.lineTo(cx+2*u,cy);ctx.lineTo(cx,cy+2*u);ctx.lineTo(cx-2*u,cy);ctx.closePath();ctx.fill();
    if(state==='charging'){const rr=Math.max(4,charge.f*R1),rp=()=>{ctx.beginPath();ctx.arc(cx,cy,rr,0,Math.PI*2)};
      if(!lowFx){ctx.globalAlpha=inZone?.24:.16;ctx.strokeStyle=inZone?'#d8f2ff':'#8fc9f0';ctx.lineWidth=8*u;rp();ctx.stroke()}
      ctx.globalAlpha=1;ctx.lineWidth=inZone?4*u:3*u;ctx.strokeStyle=inZone?'#fff2c4':'#d8edff';rp();ctx.stroke();
      if(inZone){const px=Math.round((cx+rr)/u)*u,py=Math.round(cy/u)*u;ctx.globalAlpha=1;ctx.fillStyle='#10131b';ctx.beginPath();ctx.moveTo(px,py-4*u);ctx.lineTo(px+4*u,py);ctx.lineTo(px,py+4*u);ctx.lineTo(px-4*u,py);ctx.closePath();ctx.fill();ctx.fillStyle='#fff2c4';ctx.beginPath();ctx.moveTo(px,py-2*u);ctx.lineTo(px+2*u,py);ctx.lineTo(px,py+2*u);ctx.lineTo(px-2*u,py);ctx.closePath();ctx.fill()}}
    ctx.restore()}
  for(const f of forges){const cx=(f.x+.5)*cell,cy=(f.y+.5)*cell,col=f.sl?['#bffff4','#3fd6c0']:['#fff3c4','#ffd166'];ctx.save();
    if(f.t<.32){const k=f.t/.32,e=k*k;for(const p of f.src){const px=((p.x+.5)+(f.x-p.x)*e)*cell,py=((p.y+.5)+(f.y-p.y)*e)*cell;
        if(!lowFx){ctx.globalAlpha=.6;ctx.drawImage(halo(col[1]),px-cell*.4,py-cell*.4,cell*.8,cell*.8)}ctx.globalAlpha=1;ctx.fillStyle=col[1];ctx.beginPath();ctx.arc(px,py,cell*(.22-.1*k),0,7);ctx.fill();
        ctx.strokeStyle=col[0];ctx.lineWidth=2;ctx.globalAlpha=.6;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(((p.x+.5)+(f.x-p.x)*Math.max(0,e-.25))*cell,((p.y+.5)+(f.y-p.y)*Math.max(0,e-.25))*cell);ctx.stroke()}}
    else{const k=(f.t-.32)/.63;ctx.globalAlpha=Math.max(0,1-k);if(!lowFx){const hz=cell*(1.2*(1-k)+.5);ctx.drawImage(halo(col[1]),cx-hz/2,cy-hz/2,hz,hz)}
      ctx.fillStyle=col[0];ctx.beginPath();ctx.arc(cx,cy,cell*(.55*(1-k)+.1),0,7);ctx.fill();
      ctx.strokeStyle=col[1];ctx.lineWidth=4*(1-k)+1;ctx.beginPath();ctx.arc(cx,cy,cell*(.3+k*1.3),0,7);ctx.stroke();
      ctx.translate(cx,cy);ctx.rotate(k*1.2);ctx.fillStyle=col[0];for(let i=0;i<8;i++){ctx.rotate(Math.PI/4);ctx.fillRect(cell*(.35+k*.5),-1.5,cell*.35*(1-k),3)}}
    ctx.restore()}
  if(crushFall){const z=cell*1.1,x=(crushFall.c+.5)*cell-z/2,y=(crushFall.y+.5)*cell-z/2;ctx.globalAlpha=.25;ctx.drawImage(sprites[CR],x,y-cell*.5,z,z);ctx.globalAlpha=1;ctx.drawImage(sprites[CR],x,y,z,z)}
  if(volley)drawVolley();if(frozen>=0)drawFrozen();drawChains();drawRubble();if(mirrorTurn)drawMirror();if(bind)drawBind();if(stillT)drawStill();if(bomb)drawBomb();if(clubS)drawSmash();if(wind)drawWind();if(grav)drawTide();if(wash)drawWash();
  for(const s of shines){const k=s.t/SHINE_T,a=Math.sin(Math.PI*k),g=s.g;if(window.pxGlint&&a>.05)pxGlint(ctx,(g.x+.32)*cell,(g.y+.3)*cell,cell*.42*a,a,cell)}
  // match bursts: white-hot core, expanding coloured halo and a spinning four-point glint
  if(flares.length){ctx.save();ctx.globalCompositeOperation='lighter';
    for(const f of flares){const k=f.t/FLARE,cx=f.x*cell,cy=f.y*cell,S=f.big?1.35:1;
      ctx.globalAlpha=Math.max(0,1-k)*.9;let z=cell*(.9+1.6*k)*S;ctx.drawImage(halo(f.c),cx-z/2,cy-z/2,z,z);
      if(k<.45){ctx.globalAlpha=1-k/.45;z=cell*(.7+.6*k)*S;ctx.drawImage(halo('#ffffff'),cx-z/2,cy-z/2,z,z)}
      if(!lowFx&&k<.7){const a=1-k/.7,L=cell*(.95-.5*k)*S,w=Math.max(1.5,cell*.06*a);if(window.pxGlint)pxGlint(ctx,cx,cy,L,a,cell);else{ctx.globalAlpha=a;ctx.fillStyle='#ffffff';ctx.translate(cx,cy);ctx.rotate(k*1.6+.3);
        ctx.fillRect(-L,-w/2,L*2,w);ctx.fillRect(-w/2,-L,w,L*2);ctx.setTransform(dpr,0,0,dpr,0,0)}}}
    ctx.restore()}
  if(top){const s=1.15;ctx.drawImage(sprites[top.t],top.x*cell-cell*(s-1)/2,top.y*cell-cell*(s-1)/2,cell*s,cell*s)}
  for(const p of parts){ctx.globalAlpha=Math.min(1,p.life*2);ctx.fillStyle=p.col;const z=p.s*cell;ctx.fillRect(Math.round(p.x*cell-z/2),Math.round(p.y*cell-z/2),Math.round(z),Math.round(z))}ctx.globalAlpha=1;
  if(hint&&hint.life>0){const H=hint,pl=.5+.5*Math.sin(performance.now()/160),cellAt=k=>H.axis==='h'?[k,H.i]:[H.i,k],[sx,sy]=cellAt(H.o),[tx,ty]=cellAt(H.t);  // Dark Lantern
    ctx.save();ctx.globalAlpha=.55+.45*pl;ctx.strokeStyle='#fff2c4';ctx.lineWidth=Math.max(2,cell*.07);ctx.strokeRect(sx*cell+3,sy*cell+3,cell-6,cell-6);
    ctx.setLineDash([cell*.12,cell*.1]);ctx.strokeStyle='#e8d08a';ctx.strokeRect(tx*cell+5,ty*cell+5,cell-10,cell-10);ctx.setLineDash([]);
    ctx.beginPath();ctx.moveTo((sx+.5)*cell,(sy+.5)*cell);ctx.lineTo((tx+.5)*cell,(ty+.5)*cell);ctx.lineWidth=Math.max(2,cell*.05);ctx.stroke();ctx.restore();boardDirty=true}
  if(drag&&drag.enemy&&drag.axis&&drag.t0){const k=Math.min(1,(performance.now()-drag.t0)/350),pl=.75+.25*Math.sin(performance.now()/1000*5),lw=Math.max(2,Math.round(cell*.06));  // the foe's target line, outlined over the gems
    ctx.save();ctx.globalAlpha=k*pl;ctx.strokeStyle='#ff5a6a';ctx.lineWidth=lw;const a=drag.lo*cell+lw/2,L=(drag.hi-drag.lo+1)*cell-lw;
    drag.axis==='h'?ctx.strokeRect(a,drag.i*cell+lw/2,L,cell-lw):ctx.strokeRect(drag.i*cell+lw/2,a,cell-lw,L);ctx.restore()}
  ctx.textAlign='center';ctx.font='400 '+Math.round(cell*.36)+'px Marcellus,system-ui,sans-serif';
  for(const f of floats){if(f.big||f.title)ctx.font='400 '+Math.round(cell*(f.title?f.tsz||.44:.62))+'px Marcellus,system-ui,sans-serif';if(f.l0===undefined){f.l0=Math.max(1,f.life);f.dy=0;const w=ctx.measureText(f.s).width/cell+.2,h=(f.big||f.title?.62:.42)+.06;
    for(let k=0;k<6;k++){const hit=floats.some(o=>o!==f&&o._b&&Math.abs(o._b[0]-f.x)<(o._b[2]+w)/2&&Math.abs(o._b[1]-(f.y+f.dy))<(o._b[3]+h)/2);if(!hit)break;f.dy-=h}
    f._b=[f.x,f.y+f.dy,w,h]}  // no two lines of board text overlap (Jamil: two cleave gems' labels did)
  if(f._b)f._b[1]=f.y+f.dy-(f.l0-f.life)*.8;const y=Math.max(cell*.4,(f.y+f.dy-(f.l0-f.life)*.8)*cell),hw=ctx.measureText(f.s).width/2+4,fx=Math.min(size-hw,Math.max(hw,f.x*cell));ctx.globalAlpha=Math.min(1,f.life*2);ctx.lineWidth=5;ctx.strokeStyle='#2a0d22';ctx.strokeText(f.s,fx,y);ctx.fillStyle=f.col||'#ffd166';ctx.fillText(f.s,fx,y);ctx.globalAlpha=1;if(f.big||f.title)ctx.font='400 '+Math.round(cell*.36)+'px Marcellus,system-ui,sans-serif'}
}

/* ---------- input ---------- */
function pos(e){const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
cv.addEventListener('pointerdown',e=>{
  if(state==='bind'){bindShake(.5);return}
  if(locked){Sfx.clunk(true);nudge(cv.parentNode);buzz(20);return}
  if(state==='select'){const[x,y]=pos(e),c=Math.floor(x/cell),r=Math.floor(y/cell);if(c<0||r<0||c>=N||r>=N)return;const g=grid[r][c];if(!g||g.t>=TYPES){if(g)g.wig=0;Sfx.clunk();buzz(15);return}if(selMode===4){if(g.t===RED){g.wig=0;Sfx.clunk();buzz(15);return}masonPick(r,c)}else starPick(g.t,r,c);return}  // Granite won't build a block of diamonds (they would burn you)
  if(state!=='idle'||drag)return;const[x,y]=pos(e),c=Math.floor(x/cell),r=Math.floor(y/cell);if(c<0||r<0||c>=N||r>=N)return;
  if(grid[r][c]&&grid[r][c].t===SP&&grid[r][c].iced>=myTurnN){grid[r][c].wig=0;Sfx.clunk();buzz(15);return}  // frozen by a counter
  if(grid[r][c]&&grid[r][c].t===frozen){grid[r][c].wig=0;Sfx.clunk();buzz(15);return}
  if(grid[r][c]&&grid[r][c].rubble){grid[r][c].wig=0;Sfx.clunk();buzz(15);return}  // rubble: clear a gem beside it
  if(grid[r][c]&&grid[r][c].chained){const g=grid[r][c];g.wig=0;g.taps=(g.taps||0)+1;if(g.taps>=3)breakChain(g);else{Sfx.clunk();buzz(15)}return}  // August's chains: shake the phone (or tap thrice)  // Aisling's freeze: that kind won't come up
  drag={r,c,sx:x,sy:y,axis:null,d:0,g:grid[r][c],id:e.pointerId,special:grid[r][c].t===SP||grid[r][c].t===CR,crush:grid[r][c].t===CR,sling:grid[r][c].t===SL,px:0,py:0};if(drag.sling)setTarget(true);cv.setPointerCapture(e.pointerId);buzz(8);
});
cv.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id||drag.cancel||charge||state==='crushAim')return;const[x,y]=pos(e),dx=x-drag.sx,dy=y-drag.sy;
  if(drag.sling){const L=Math.hypot(dx,dy),m=cell*2.2,k=L>m?m/L:1;drag.px=dx*k;drag.py=dy*k;return}
  if(!drag.axis){if(Math.hypot(dx,dy)<8)return;drag.axis=Math.abs(dx)>Math.abs(dy)?'h':'v';drag.o=drag.axis==='h'?drag.c:drag.r;drag.i=drag.axis==='h'?drag.r:drag.c;if(drag.special&&drag.axis==='v'){drag.cancel=true;drag.axis=null;return}[drag.lo,drag.hi]=span(lineOf(grid,drag.axis,drag.i),drag.o,drag.axis)}
  const d=(drag.axis==='h'?dx:dy)*(mirrorTurn?-1:1);drag.d=Math.max((drag.lo-drag.o)*cell,Math.min((drag.hi-drag.o)*cell,d));
  const at=Math.round(drag.o+drag.d/cell);if(drag.at!==undefined&&at!==drag.at)Sfx.nudge();drag.at=at;  // each cell the gem pushes into: a soft shove
});
function release(e){
  if(state==='crushAim'&&aim&&aim.stop<0){if(drag&&e.pointerId!==drag.id)return;drag=null;stopAim();return}  // let go to stop the Crush marker
  if(state==='charging'&&charge){drag=null;const ch=charge;charge=null;if(ch.crush)crushAt(ch,ch.f>=ch.T-PB()?'perfect':'weak');else{if(ch.f>=ch.T-PB())learnt('cleave');burstAt(ch.r,ch.c,burstSize(ch.f),true,ch.f>=ch.T-PB())}return}
  if(!drag||e.pointerId!==drag.id)return;const D=drag;drag=null;
  if(D.sling){setTarget(false);if(slingOk(D)&&state==='idle')fireSling(D);else slack(D);return}
  if(D.special&&!D.axis){const[x,y]=pos(e);if(!D.cancel&&(D.hold||0)<HOLD&&Math.hypot(x-D.sx,y-D.sy)<cell*.6&&state==='idle'){if(D.crush){D.g.wig=0;buzz(10)}else burstAt(D.r,D.c,1,'tap')}return}
  if(!D.axis)return;const t=Math.max(0,Math.min(N-1,Math.round(D.o+D.d/cell)));if(t===D.o)return;
  if(D.special&&!D.crush&&D.axis==='h'&&state==='idle'){const T=grid[D.r][t];if(T.t===SP&&!T.x2&&!D.g.x2){crossMerge(D,T);return}}  // cleave onto cleave: a Cross cleave
  setLine(grid,D.axis,D.i,slide(lineOf(grid,D.axis,D.i),D.o,t));
  if(matchesIn(types(),'p').hit.size){Stat.act('you','slide');clearLog();chainN=0;firstStep=true;mvSlide=true;lastMoved=D.g;pendingTurn=true;phase='player';combo=0;state='falling';moveN++}
  else{setLine(grid,D.axis,D.i,slide(lineOf(grid,D.axis,D.i),t,D.o));buzz(8);Sfx.clunk(true);D.g.ret={ax:D.axis,dir:Math.sign(D.o-t)};snapT=performance.now()}  // it slides home and lands with a squash (failedLand)
}
cv.addEventListener('pointerup',release);cv.addEventListener('pointercancel',e=>{if(drag&&drag.sling&&e.pointerId===drag.id&&!slingOk(drag)){setTarget(false);slack(drag);drag=null;return}release(e)});cv.addEventListener('lostpointercapture',e=>{if(drag&&e.pointerId===drag.id)release(e)});

icons=[0,1,2,3,4,5].map(t=>{try{return gemCanvas(t,64).toDataURL()}catch(e){return ''}});  // (an imported gem sheet opened from file:// taints the canvas)
$('pwIcon').src=icons[RED];
$('wardTag').style.setProperty('--ico','url('+wardIco()+')');if(SPS&&!SPS.naturalWidth)SPS.addEventListener('load',()=>$('wardTag').style.setProperty('--ico','url('+wardIco()+')'));$('poisonTag').style.setProperty('--ico','url('+JackArt.icon()+')');  // V2 shows these tags as gem badges
if(ART2){  // V2 has no top bar: HP lives on the board's side bars; keepsake buttons and Ward/Poison sit in the stage's bottom-left,
  // gold + pouch bottom-right (Jamil: a row under the board stole the stage's height); the ward is the HP bar's frame, not a badge
  const st=$('stage'),L=document.createElement('div'),R=document.createElement('div');L.className='hudL';R.className='hudR';
  L.append($('wardTag'),$('poisonTag'));R.append(document.querySelector('.top .score'));st.append(L,R)}
$('gauges').innerHTML=ATK.map(t=>ART2&&window.chestArt?`<button class="g chest" aria-label="${GEMS[t].n} chest"><canvas class="ch"></canvas><canvas class="chain"></canvas><div class="bar"><i></i></div></button>`:`<button class="g" aria-label="${GEMS[t].n} gauge"><img src="${icons[t]}" alt=""><span class="fill"><img src="${icons[t]}" alt=""></span><div class="bar"><i></i></div></button>`).join('');
if(window.chainArt)$('gauges').querySelectorAll('canvas.chain').forEach(c=>{const a=chainArt();c.width=a.width;c.height=a.height;c.getContext('2d').drawImage(a,0,0)});
$('gauges').querySelectorAll('.g').forEach((b,j)=>b.addEventListener('click',()=>{const t=ATK[j],G=GEMS[t];
    if(t===4&&state==='select'&&selMode===t){gauge[t]=shown[t]=G.cap;state='idle';$('choose').classList.remove('on');renderGauges();return}
    if(!(ready(t)&&state==='idle'&&!locked)){nudge(b);Sfx.clunk(locked);buzz(15);return}  // not yet: the bucket shakes and clunks
    if(t===STAR){let n=0;for(const row of grid)for(const g of row)if(g&&g.t===RED&&!g.pop&&g.dying===undefined)n++;  // the Goblet needs GOBLET_N diamonds to shatter; until then it stays full
      if(n<GOBLET_N){nudge(b);Sfx.clunk();buzz(15);pop('<span style="color:#ff9ad5">'+GEMS[STAR].n+' power</span><small>Needs '+GOBLET_N+' diamonds on the board</small>');return}}
    Stat.act('you','chalice ('+(t===STAR?'Goblet':GEMS[t].n)+')');gauge[t]=shown[t]=0;gq[t]=[];riposte();if(t===4)startSelect(t);else if(t===STAR)gobletBlast();else{Sfx.bucket();flash(b,'fire')}  // buckets no longer damage the enemy
    // bucket bonuses fly to where they land instead of being described
    if(t===1){ward=1;Sfx.fx('ward');if(ART2){const w=$('vbMe');w.classList.add('wwait');renderMe();flyIcon(b,w,wardIco(),1,()=>{w.classList.remove('wwait');Sfx.clunk()})}else{const w=$('wardTag');renderMe();w.classList.add('due');flyIcon(b,w,wardIco(),1,()=>{w.classList.remove('due');const r=w.getBoundingClientRect();spellAnim(8,r.left+r.width/2,r.top+r.height/2)})}}
    if(t===3){money+=15;try{localStorage.setItem('gothicmatchr-gold',money)}catch(e){}flyIcon(b,$('money').parentNode,icons[3],5,hud)}
    const hl=Math.min(Math.round(roundMax*BUCKET_HEAL),MAXHP-hp);if(hl>0){hp+=hl;flyIcon(b,$('vbMe'),icons[GREEN],3,renderMe)}
    renderGauges();if(foeHp<=0)win()}));
// quick-test URL options: ?fight=N starts at fight N (1 = first; past Jack it skips Vane's opening), ?gold=N sets your gold,
// ?relics=all owns and fills every slot with relics (actives first), ?hp=N starts you at N HP. Combine with &, e.g.
// ...?art=v2&fight=4&gold=500&relics=all
// a load continues a journey in progress (Prog.at: the stop after your last win) when it opens on the title screen;
// test options (?fight, ?notitle, ?noprelude) always start fresh, as before
/* ---------- The Long Night (score mode; design in docs/NOTES.md "Score mode", built 2 Dec) ----------
   One pass of the story road with no scenes (only the choices), HP carried between fights with a small heal, the first fall ends it.
   Scored after each win on a tally (no live counter); a local top 10. Run in gothicmatchr-night, records in gothicmatchr-nightbest. */
const NIGHT_KEY='gothicmatchr-night',NIGHT_BEST='gothicmatchr-nightbest';
let nightF={link:0,dia:0,five:0,multi:0};  // this fight's scored moments (kept by the fight save)
const noScenes=()=>NIGHT_ON||/noprelude/.test(location.search);
// the Long Night remembers (Jamil 4 Dec): every foe has met you before, so the opening bark is a rematch line; a foe whose own
// keepsake you have equipped notices it first (once a night). Voices per docs/VOICES.md; barks under ~55 characters.
const NIGHT_AGAIN={Jack:["You again. ...I've nothin' left to take.","Back for more? I only just stood up."],
  Lorcan:["Again, then. I've had time to think.","Andi said you'd come back. She's never wrong."],
  Harrow:["You! My face still hurts from last time.","Back, are you? Right. Round two."],
  Kell:["You again. I still have orders.","I'm sorry. Again. They never let me go."],
  Varro:["Ha! I let you win last time. Obviously.","You again? Kostya fears no one. ...Mostly."],
  Morwen:["Back? Good. I kept your pain warm.","The night is long. So am I."],
  August:["Again? You're stubborn. I like it.","Back so soon? Didn't learn?"],
  August2:["Round two, envoy. Or is it three?","You again. I'd hoped you'd gone home."],
  August3:["You again. ...Be quick about it.","Again, envoy. The water won't wait for us."],
  Oren:["Ye again.","Thought the sea had ye."],
  Dask:["You return. Perhaps now you'll hear my offer.","Welcome back. Your page in the ledger stayed open."],
  Miguel:["Again! My rock. Mine!","You! Again! Nobody comes twice!"],
  Gang:["Again. Same job.","We were told you'd come back."],
  Isolde:["You again. Make it quick. Jack's waiting.","I got out alive once. Twice, then."],
  Aisling:["Back again? Did you miss me?","Angel. Why do you keep coming back?"],
  Zabulon:["You again. The tide returns too. Tedious.","Again. Even the sea tires of you."]};
const NIGHT_KEEP={Jack:"That's my lantern. ...Keep it lit, then.",Lorcan:"That's my flask. Andi gave me that.",Harrow:"Is that my mark? Oi. That's mine.",
  Kell:"That's my candle. I'm glad someone has it.",knuckles:"My knuckles. Use them on the grey men.",Varro:"My revolver! Careful. It pulls left.",Morwen:"My vitriol. Does it burn you yet?",
  Oren:"That's my chest. Ye'll want the brown bottle.",Dask:"My gifts suit you. I did say we'd get along.",Miguel:"My powder horn! Thief!",
  Isolde:"That's my jerkin. Jack bought me that.",Aisling:"My salt, angel. What will you change?"};
function nightLine(){const k=foe.key,R=Night.run()||{},kept=R.kept||[];
  const mine=Prog.p.equipped.some(id=>{const f=RELICS[id]&&RELICS[id].from;return f&&(f===k||FOES.some(F=>F.key===k&&F.name===f))});
  if(mine&&NIGHT_KEEP[k]&&!kept.includes(k)){R.kept=[...kept,k];Night.put(R);return Prog.p.equipped.includes('knuckles')&&k==='Kell'&&!Prog.p.equipped.includes('hush')?NIGHT_KEEP.knuckles:NIGHT_KEEP[k]}
  const L=NIGHT_AGAIN[k];return L?L[Math.random()*L.length|0]:null}
const Night={
  run(){try{return JSON.parse(localStorage.getItem(NIGHT_KEY)||'null')}catch(e){return null}},
  put(o){try{localStorage.setItem(NIGHT_KEY,JSON.stringify(o))}catch(e){}},
  best(){let b=null;try{b=JSON.parse(localStorage.getItem(NIGHT_BEST)||'null')}catch(e){}return b||{open:false,top:[]}},
  putBest(b){try{localStorage.setItem(NIGHT_BEST,JSON.stringify(b))}catch(e){}},
  open(){const b=Night.best();if(!b.open){b.open=true;Night.putBest(b)}},
  start(){NIGHT_ON=true;Night.put({on:1,total:0,stops:0,hp:MAXHP})},
  stop(){NIGHT_ON=false;try{localStorage.removeItem(NIGHT_KEY)}catch(e){}}};
// a story scene cut to its choices: replies carry what they give (keepsake, potion, gold, boon); flags and gold lines stay
function condense(nodes){const tag=fx=>{if(!fx)return '';const t=[];if(fx.relic&&RELICS[fx.relic])t.push(RELICS[fx.relic].n);if(fx.item&&ITEMS[fx.item])t.push(ITEMS[fx.item].n);
    if(fx.gold)t.push((fx.gold>0?'+':'')+fx.gold+' gold');if(fx.next&&BOONS[fx.next])t.push(BOONS[fx.next].n);return t.length?' · '+t.join(', '):''};
  return nodes.flatMap(n=>n.ask?[{ask:n.ask.map(o=>({...o,l:o.l+tag(o.fx),quiet:1,then:condense(o.then||[])}))}]:n.if?[{...n,then:condense(n.then||[]),else:condense(n.else||[])}]:n.fx?[n]:[])}
// the win's tally, line by line; adds to the night's total and carries HP (healed) to the next fight
function nightTally(sound){const R=Night.run()||{on:1,total:0,stops:0,hp:MAXHP},stop=fi+1,secret=foe.key==='Miguel'||foe.key==='Lorcan',w=Math.round(100*stop*(secret?NIGHT_SECRET:1)),
    par=NIGHT_PAR[fi]||16,L=[['Victory'+(secret?', a hidden road':''),w],['Soundly beaten',sound?Math.round(w*.5):0],['Swift: '+myTurnN+(myTurnN===1?' turn':' turns')+', par '+par,Math.max(0,par-myTurnN)*20],
    ['Health left',2*Math.max(0,Math.round(hp))],['Cleave chains',nightF.link],['Diamonds cut clean',nightF.dia],['Fives in a line',nightF.five],['Twice, thrice…',nightF.multi]].filter(l=>l[1]>0),
    sum=L.reduce((t,l)=>t+l[1],0);
  R.total+=sum;R.stops++;R.hp=Math.min(MAXHP,Math.round(hp+MAXHP*NIGHT_HEAL));Night.put(R);Stat.note('Long Night: +'+sum+' (total '+R.total+')');
  return '<div class="ntally">'+L.map(l=>`<p><span>${l[0]}</span><b>+${l[1]}</b></p>`).join('')+`<p class="ntot"><span>The night so far</span><b>${R.total}</b></p></div>`}
// the night is over (dawn or a fall): the score goes into the top 10, shown with this run lit
function nightEnd(won){const R=Night.run()||{total:0},b=Night.best(),e={s:R.total,key:foe.key,won:!!won,d:new Date().toISOString().slice(0,10)};
  b.top=(b.top||[]).concat(e).sort((x,y)=>y.s-x.s).slice(0,10);b.open=true;if(won)b.cleared=(b.cleared||0)+1;Night.putBest(b);Night.stop();Prog.at(0);
  return '<p class="nhead">The longest nights</p><ol class="ntop">'+b.top.map(t=>`<li${t===e?' class="me"':''}><b>${t.s}</b><span>${t.won?'Saw the dawn':'Fell to '+((FOES.find(f=>f.key===t.key)||{}).name||t.key)}</span><i>${t.d}</i></li>`).join('')+'</ol>'}
/* ---------- fight save (Jamil 2 Dec): Android may close the app in the background; Continue brings the fight back at the start of my last turn ---------- */
// saved whenever the board rests on my turn (and as the app goes to the background); gold and potions roll back with it (no reload gold farm)
const FSAVE_KEY='gothicmatchr-fight',FSAVE_V=1;
const FSAVE=['hp','foeHp','armDur','gauge','power','turns','quiet','ward','poison','vialQ','fireBoost','relicUses','lanternCd','myTurnN','fullAt',
  'summonN','mockN','archerTurn','zabN','zabSaved','augLit','undertowN','tide','grav','fourthN','augRisen','rage','rageLeft','rageHeal','rageQueued','rageMove','rageSig','frozen','mirrorTurn',
  'potN','stripped','punishQ','assist','battleRetry','foePool','score','battleScore','fightBest','fightBestChain','fightFives','money','satchel','brkN','brkCap',
  'cursed','curseNow','delayQ','freeMove','hoardSaid','lowSaid','triumphSaid','chainsBroken','foeHealed','startPiece','chainDue','bombDone','crackDone',
  'tideDone','crossDone','twinNow','summoned','nightF'];
const FGET=FSAVE.map(k=>Function('return '+k)),FSET=FSAVE.map(k=>Function('v',k+'=v'));
const GEM_ANIM=new Set(['x','y','pop','dying','burst','jx','jy','jv','jvx','vy','wig','born','sq','hold','gx','grow','bAt','shrink','px','py','icedAt','forge','cut','dark','spell','axis']);
let fsaveLast='';
function fightStable(){return TEST_FOE<0&&foe&&state==='idle'&&phase==='player'&&!locked&&!drag&&!charge&&boardSettled&&!pendingTurn&&!replay&&!strikeQ.length&&!tal&&!talFly&&hp>0&&foeHp>0&&!$('over').classList.contains('on')}
function fightSave(){if(!fightStable())return;
  if(fi>0&&Prog.at()!==fi)Prog.at(fi);  // Continue opens on this stop
  const o={v:FSAVE_V,at:fi,key:foe.key,order:Prog.order().join(','),arriving:[...arriving],vars:{}};FSAVE.forEach((k,i)=>o.vars[k]=FGET[i]());
  o.grid=grid.map(row=>row.map(g=>{const c={};for(const k in g)if(!GEM_ANIM.has(k)&&typeof g[k]!=='object')c[k]=g[k];return c}));
  const s=JSON.stringify(o);if(s===fsaveLast)return;fsaveLast=s;try{localStorage.setItem(FSAVE_KEY,s)}catch(e){}}
function fightClear(){fsaveLast='';try{localStorage.removeItem(FSAVE_KEY)}catch(e){}}
// a result already decided (Prog.pend, Jamil 5 Dec): the kill is saved at once, so a closed app resumes in the finale/scene, never the fight
function pendWin(kind){fightClear();if(!NIGHT_ON)historyNote(stripped||armDur.every(d=>d<=0),kind==='off');if(TEST_FOE>=0)return;Prog.pend({note:fightNote,at:fi,key:foe.key,kind,arm:armDur.slice(),stripped,score,hp,turnN:myTurnN,nightF:{...nightF},real:foe.name===foe.realName})}
function pendTalked(){const p=Prog.pend();if(p&&p.talked)return true;if(p&&p.at===fi&&p.key===foe.key){p.talked=1;p.note=fightNote;Prog.save()}return false}
function pendLoad(){const p=Prog.pend();return p&&p.at===fi&&FOES[ORD()]&&FOES[ORD()].key===p.key?p:null}
function pendResume(p){if(pre){clearInterval(pre.timer);pre=null}cv.parentNode.classList.remove('intro','drop');const ov=$('over');ov.classList.remove('on','prelude-on','typed','shopping');ov.innerHTML='';
  if(p.kind==='fall'){Prog.pend(null);battle({retry:1});Stat.note('resumed: closed on the fall screen, the cheat of death already spent');return}
  battle({retry:1,resume:1,won:1});fightFalls=0;if(p.real&&foe.realName)foe.name=foe.realName;armDur=p.arm.slice();stripped=!!p.stripped;foeHp=0;score=p.score||0;hp=p.hp||MAXHP;myTurnN=p.turnN||0;
  if(p.nightF)nightF=p.nightF;fightNote=p.note||null;finaleShown=true;state='finale';$('foe').classList.add('down');renderFoe();renderMe();hud();Stat.note('resumed after the win: the app was closed');
  const skip=!!p.took;  // a reward already paid: no scene again; its journal page is written if the scene never got that far
  if(skip&&!p.logged&&!NIGHT_ON){const A=STORY.after[foe.key],S=A&&!(p.stripped||p.arm.every(d=>d<=0))&&A.plain?A.plain:A;if(S&&S.t)Prog.log({key:foe.key,h:S.h,t:S.t,c:[],d:journalDate(foe.key),...(fightNote&&fightNote.k===foe.key?{n:fightNote.s}:{})})}
  setTimeout(()=>{if(p.kind==='off'){state='spell';driveOff(skip)}else{winTalked=skip;win()}},500)}
function fightLoad(){try{const o=JSON.parse(localStorage.getItem(FSAVE_KEY)||'null');
  if(o&&o.v===FSAVE_V&&o.at===fi&&o.order===Prog.order().join(',')&&FOES[ORD()]&&FOES[ORD()].key===o.key&&o.grid&&o.grid.length===N)return o}catch(e){}return null}
function fightResume(o){if(pre){clearInterval(pre.timer);pre=null}cv.parentNode.classList.remove('intro','drop');const ov=$('over');ov.classList.remove('on','prelude-on','typed','shopping');ov.innerHTML='';
  battle({retry:1,resume:1});if(foe.realName)foe.name=foe.realName;FSAVE.forEach((k,i)=>{if(k in o.vars)FSET[i](o.vars[k])});arriving=new Set(o.arriving||[]);
  grid=o.grid.map((row,r)=>row.map((c,x)=>({...c,x,y:r,pop:false})));shown=gauge.slice();gq=[[],[],[],[],[],[]];
  try{localStorage.setItem('gothicmatchr-gold',money)}catch(e){}saveSatchel();renderSatchel();$('stage').classList.toggle('rage',!!rage);
  Stat.note('resumed: the app was closed');state='idle';phase='player';boardDirty=true;renderFoe();renderMe();renderGauges();renderRelics();hud();fightSave()}
setInterval(fightSave,1000);document.addEventListener('visibilitychange',()=>{if(document.hidden)fightSave()});addEventListener('pagehide',fightSave);
const QS=new URLSearchParams(location.search);
const testQ=QS.has('fight')||QS.has('from')||QS.has('notitle')||/noprelude/.test(location.search);
const resumeAt=(()=>{if(testQ)return 0;const a=Prog.at(),o=Prog.order();return a>0&&a<o.length&&o[a]>=0?a:0})();
fi=resumeAt;const wsave=testQ?null:pendLoad(),fsave=testQ||wsave?null:fightLoad();  // a fight left mid-way (even the first, Jack's) is offered on the title's Continue
if(!resumeAt&&!fsave)freshRun();
// playtest build (gone with ?release and in the app: tools/release/build.js adds <meta name=release>): Skip beside Battle log in Options drops the foe to 1 HP (armour stays) for testing later fights (Jamil 5 Dec: moved off the stage)
if(!QS.has('release')&&!document.querySelector('meta[name=release]')){{const cell=$('logBtn').previousElementSibling;cell.style.cssText='text-align:right;overflow:visible';cell.innerHTML='<button type="button" class="vnext" id="testKill">Skip</button>'}
  $('testKill').addEventListener('click',()=>{if(!foe||foeHp<=1||state==='over'||state==='scene')return;foeHp=1;renderFoe();Stat.note('test: foe to 1 HP');$('volClose').click()})}
if(QS.get('relics')==='all'){for(const id in RELICS)Prog.grant(id);Prog.p.wins.Varro=Prog.p.wins.Varro||1;Prog.p.wins.Dask=Prog.p.wins.Dask||1;
  Prog.p.equipped=Object.keys(RELICS).filter(id=>RELICS[id].act).slice(0,3)}
const ro=new ResizeObserver(resize);ro.observe(cv);resize();sizeFx();
if(QS.get('fight'))fi=0;  // ?fight=N: Prog.order() is just FOES[N-1]
else if(QS.get('from')){const k=(FOES[+QS.get('from')-1]||{}).key,i=ROUTE.findIndex(s=>s===k||s.extra===k||(s.opts&&s.opts.includes(k)));  // ?from=N: a fresh journey that starts at FOES[N-1]'s route stop and carries on (Jamil)
  if(i>=0){freshRun();if(typeof ROUTE[i]!=='string'){if(ROUTE[i].extra)Prog.apply({flag:ROUTE[i].flag});else Prog.choose(i,k)}fi=i}}  // from= an extra stop (the island) grants its flag, or its stop has no foe
battle();if(QS.get('gold')){money=Math.min(1e6,+QS.get('gold')||0);addMoney(0)}if(QS.get('hp')){hp=Math.max(1,Math.min(MAXHP,+QS.get('hp')||MAXHP));renderMe()}
if((Prog.p.wins&&Prog.p.wins.Zabulon)||QS.has('night'))Night.open();  // ?night: opens the Long Night on the title (testing)
const nightOpt=()=>{const b=Night.best();return{open:!!b.open,best:b.top&&b.top[0]?b.top[0].s:0,go:()=>{freshRun();Night.start();score=0;fi=0;battle()}}};
const galleryOpt=()=>({open:Gallery.open()});  // the Gallery opens with the first card earned (a foe soundly beaten; js/gallery.js)
if(resumeAt||fsave||wsave){const fo=Prog.forkOpts(fi),unpicked=!fsave&&!wsave&&fo&&fo.length>1&&!(Prog.run.picks&&Prog.run.picks[fi]);  // closed on the route map: show it again
  Title.show(()=>{freshRun();score=0;fi=0;battle();opening()},
    {cont:()=>{if(wsave)pendResume(wsave);else if(fsave)fightResume(fsave);else if(unpicked)RouteMap.show(fi,fo,()=>battle())},where:(NIGHT_ON?'The Long Night · ':'')+(unpicked?'':FOES[ORD()].name+' · ')+(NIGHT_ON?'score '+((Night.run()||{}).total||0):journalDateFor(fi)),night:nightOpt(),gallery:galleryOpt()})}
else if(fi===0&&!/noprelude/.test(location.search)&&!(+QS.get('fight')>1)&&!QS.get('from')){if(!QS.has('notitle')&&!QS.has('fight'))Title.show(opening,{night:nightOpt(),gallery:galleryOpt()});else opening()}requestAnimationFrame(frame);  // a fresh load opens on the title screen
