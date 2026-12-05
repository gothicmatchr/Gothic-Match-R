// Audio: gothic lofi breakcore. Music streams (light on memory for 4GB phones);
// short effects are decoded once into Web Audio buffers.
// Everything starts after the first tap and stops when the game is hidden.
// The ♪ button opens a panel with Music and Effects volume sliders (remembered).
// Both sliders start at 100 (Jamil, 1 Dec 2026). 100 on BGM = 20% under the old 28% default he settled on; 100 on SFX = the old 80%.
const BGM_FULL=.224,SFX_FULL=.8;
// Music starts at 50 (Jamil 5 Dec); the key moved to vol3 so his saved 100 resets once (effects keep their saved level).
const Vol=(()=>{let bgm=.5,sfx=1;
  try{const v=JSON.parse(localStorage.getItem('gothicmatchr-vol3')||'null'),o=JSON.parse(localStorage.getItem('gothicmatchr-vol2')||'null');
    if(v){bgm=+v.bgm;sfx=+v.sfx}else if(o)sfx=+o.sfx;else if(localStorage.getItem('gothicmatchr-music')==='off'){bgm=0;sfx=0}}catch(e){}
  if(!(bgm>=0&&bgm<=1))bgm=.5;if(!(sfx>=0&&sfx<=1))sfx=1;  // a damaged save never gives a non-finite volume (chaos test 5 Dec)
  const save=()=>{try{localStorage.setItem('gothicmatchr-vol3',JSON.stringify({bgm,sfx}))}catch(e){}};
  return{get bgm(){return bgm},get sfx(){return sfx},set bgm(v){bgm=v;save()},set sfx(v){sfx=v;save()}};
})();
let audioUnlocked=false;

const Music=(()=>{
  // Battle themes: [calm, rage] pairs of the same length, synced bar for bar. A battle starts on the enemy's own
  // theme (or a random one); when a track ends the next one plays, cycling through the list.
  // 0: original theme, 1: Varro's theme, 2: Sister Morwen's theme. The Next button cycles through every track (all 21).
  // ?v=<build> makes phones fetch new audio after each deploy instead of reusing cached files
  const AV='?v='+((document.querySelector('meta[name=build]')||{}).content||'dev');
  // 3-16: battle themes from tools/music/make_suite.py (Oren, Dask, Silent, Andressa, Lorcan, Isolde, Aisling, Harrow, August, August finale, Miguel, Zabulon, Grey Men, Keller). 17-20: moment themes with no rage
  // version (prelude, merchant, victory, defeat), which loop on their own and are left out of the battle playlist.
  const TRACKS=[['audio/battle_theme.ogg','audio/battle_theme_rage.ogg'],['audio/battle_theme2.ogg','audio/battle_theme2_rage.ogg'],
    ['audio/battle_theme3.ogg','audio/battle_theme3_rage.ogg'],
    ...['oren','dask','vesper','andressa','lorcan','isolde','aisling','ruck','august','august3','miguel','zabulon','grey','kell'].map(k=>['audio/theme_'+k+'.ogg','audio/theme_'+k+'_rage.ogg']),
    ...['vigil','pedlar','victory','defeat'].map(k=>['audio/theme_'+k+'.ogg','audio/theme_'+k+'.ogg'])].map(p=>p.map(u=>u+AV));
  const BATTLE=17;  // tracks 0..16 are battle themes (16 Keller's Rust and Rope; 7 Two Faces: both Jacks, 8 Isolde, 9 Aisling's Vigil remix, 10 Harrow's Last Orders, 11 August, 12 August's finale, 13 Miguel, 14 Zabulon, 15 the Grey Men)
  let ti=Math.floor(Math.random()*BATTLE);
  const mk=src=>{const a=new Audio(src);a.preload='auto';a.volume=0;a.loop=true;return a};  // every theme loops (Jamil, Dec 2026: each foe keeps their own); calm and rage are the same length, so they stay in step
  const calm=mk(TRACKS[ti][0]),rageEl=mk(TRACKS[ti][1]);
  const VOL=.42,FADE=2.5;
  let cur=calm,mixT=0,fading=null,raging=false;  // mixT: 0 = calm, 1 = rage
  const on=()=>Vol.bgm>0&&audioUnlocked&&!document.hidden;
  let duck=1,duckT=null;  // the killing blow cuts the music, then it comes back (hush)
  function hush(hold,back){clearInterval(duckT);duck=0;apply();const t0=performance.now()+hold*1000;duckT=setInterval(()=>{const k=(performance.now()-t0)/(back*1000);if(k<0)return;duck=Math.min(1,k);apply();if(k>=1){clearInterval(duckT);duckT=null}},60)}
  // the quiet beat between fights (Jamil 5 Dec): the music fades right down and stays down until quiet(false) brings it back
  function quiet(q,sec){clearInterval(duckT);const d0=duck,d1=q?0:1,t0=performance.now(),T=(sec||(q?2.5:1.5))*1000;
    duckT=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/T);duck=d0+(d1-d0)*k;apply();if(k>=1){clearInterval(duckT);duckT=null}},60)}
  // the music thinks with you (Jamil 5 Dec): after a long pause on your turn the theme closes down to its low end (a low-pass in
  // Web Audio, no visual filter), and opens again the moment you move. game.js calls muffle(true/false).
  let lp=null,muffled=false;
  function route(){if(lp||!Sfx.ctx)return!!lp;try{const c=Sfx.ctx;lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;lp.Q.value=.5;lp.connect(c.destination);
    c.createMediaElementSource(calm).connect(lp);c.createMediaElementSource(rageEl).connect(lp)}catch(e){lp=null}return!!lp}
  function muffle(m){if(m===muffled||!route())return;muffled=m;const c=Sfx.ctx;if(c.state==='suspended')c.resume();
    lp.frequency.cancelScheduledValues(c.currentTime);lp.frequency.setValueAtTime(lp.frequency.value,c.currentTime);
    lp.frequency.exponentialRampToValueAtTime(m?650:20000,c.currentTime+(m?2.4:.35))}
  function apply(){const v=VOL*Vol.bgm*BGM_FULL*duck;calm.volume=v*(1-mixT);rageEl.volume=v*mixT}
  function play(){if(!on()){if(Vol.bgm<=0)stop();return}if(lp&&Sfx.ctx.state==='suspended')Sfx.ctx.resume();
    for(const a of (mixT>0&&mixT<1)?[calm,rageEl]:[cur]){const p=a.play();if(p&&p.catch)p.catch(()=>{})}apply()}
  function stop(){calm.pause();rageEl.pause()}
  function setRage(r){if(r===raging)return;raging=r;
    const from=r?calm:rageEl,to=r?rageEl:calm;
    // Same song, same length: start the other version at the same moment, then crossfade.
    try{to.currentTime=from.currentTime}catch(e){}
    cur=to;if(!on()){mixT=r?1:0;return}
    const p=to.play();if(p&&p.then)p.then(()=>{try{if(Math.abs(to.currentTime-from.currentTime)>.08)to.currentTime=from.currentTime}catch(e){}}).catch(()=>{});
    const start=performance.now(),m0=mixT,m1=r?1:0;clearInterval(fading);
    fading=setInterval(()=>{const k=Math.min(1,(performance.now()-start)/(FADE*1000));mixT=m0+(m1-m0)*k;apply();
      if(k>=1){clearInterval(fading);fading=null;from.pause()}},50)}
  // Follow the game's rage flag (declared in game.js, shared global scope).
  setInterval(()=>{let r=false;try{r=!!rage&&state!=='over'}catch(e){}setRage(r)},300);
  // switch theme (at battle start): both versions change together and start from the top, calm
  // switch theme: both versions change together and start from the top. keepRage: stay on the rage version
  function setTrack(i,keepRage){if(i===ti&&!keepRage)return;ti=i;const was=on()&&(!cur.paused||keepRage);clearInterval(fading);fading=null;stop();
    calm.src=TRACKS[i][0];rageEl.src=TRACKS[i][1];if(!keepRage)raging=false;mixT=raging?1:0;cur=raging?rageEl:calm;apply();if(was)play()}
  const NAMES=['Requiem',"Kostya's theme","Morwen's theme",'Garrison Bell (Oren)','The Counting House (Dask)',"Silent's Prowl","Andressa's Quarrel",'Two Faces (Jack)','Steel and Shadow (Isolde)','Vigil, Aisling remix','Last Orders (Harrow)',"The General's Oath (August)",'Oath Unbroken (August, finale)','The Island Fort (Miguel)','Sunday Mass (Zabulon)','The Grey Men','Rust and Rope (Keller)',
    'Vigil (prelude)',"The Pedlar's Lantern",'Candles Gutter (victory)','Ashen Requiem (defeat)'];
  function next(){setTrack((ti+1)%TRACKS.length,true);document.dispatchEvent(new Event('trackchange'))}
  return{hush,quiet,muffle,play,stop,apply,setRage,setTrack,next,get el(){return cur},get count(){return BATTLE},get all(){return TRACKS.length},get track(){return ti},get name(){return NAMES[ti]||''},get playing(){return !cur.paused},get time(){return cur.currentTime},get rage(){return raging},get mix(){return mixT}};
})();

const Sfx=(()=>{
  const FILES={match:.45,pop:.5,forge:.5,gold:.6,gold_perfect:.7,fizzle:.45,sling:.5,bucket:.65,clunk:.55,snap:.5,spill:.35,hit:.8,crush:.9,anvil:.8,hiss:.5,bark:.6,vial:.6,poison:.6,drain:.6,boom:.55}; // name: volume
  // D harmonic minor, in semitones from D: each gem in a match chain rings one step higher, up to a fifth
  const SCALE=[0,2,3,5,7];  // tops out a fifth up (Jamil: higher notes got too shrill)
  // The Remix set (audio/sfx_gpt, tools/music/foundry_sfx.py: real foley, one material per gem, shared stone room) replaces the recorded set, and the
  // extra GPT-only effects (fx()) sound; without it they stay silent and the game is unchanged. Two-take sounds pick one at random.
  let GPT=true;  // 1 Dec 2026 (Jamil): Remix is the only set; the old foley set and the Original/Remix switch are gone
  const BASE=Object.assign({},FILES),TAKES={match:3,clunk:2,hit:6,ward_block:3,gold:4,footstep:2,pop0:3,pop1:3,pop2:4,swing:3,ward:2,freeze:2,summon:3,heal:6,forge:3,book:2,door:2,pop3:3,pop4:3,pop5:3,nudge:4};  // Jamil 5 Dec: audition picks (rounds 1-3) added as extra takes; hit_d, ward_block_b, nudge_d = his audition picks, added as extra takes
  // levels evened 5 Dec (Jamil): each sound's loudness measured (ebur128 / 50 ms RMS) against its peers; buttons sit under the board's gem clacks
  const EXTRA={bell:.7,armour_drop:.6,blade_draw:.45,footstep:.6,pop0:.55,pop1:.55,pop2:.55,pop3:.55,pop4:.55,pop5:.55,nudge:.3,ward:.5,ward_block:.6,heal:.42,foe_heal:.34,eldritch:.6,freeze:.5,power_full:.4,summon:.5,feathers:.4,star:.45,portal:.38,wind:.5,tap:.78,tap_soft:.19,swing:.6,slinghit:.6,rubble:.6,book:.31,belt:.5,door:.45,blast:.5,final:.7,kill:.45,start:.4};  // tap/tap_soft: button sounds (Jamil 5 Dec, audio/try picks)
  if(GPT)Object.assign(FILES,EXTRA);
  let ctx=null,master=null;let buf={};const last={};let voices=0;
  function load(name){if(GPT&&TAKES[name]){for(let i=0;i<TAKES[name];i++)get(name,name+'_'+'abcdefgh'[i]);return}get(name,name)}
  function get(name,file){const B=buf,x=new XMLHttpRequest();x.open('GET','audio/'+(GPT&&!/^(caw|bark|hiss|poison)$/.test(name)?'sfx_gpt/':'sfx/')+file+'.ogg'+((document.querySelector('meta[name=build]')||{}).content?'?v='+document.querySelector('meta[name=build]').content:''));x.responseType='arraybuffer';
    x.onload=()=>{if(x.response)ctx.decodeAudioData(x.response,b=>(B[name]=B[name]||[]).push(b),()=>{})};x.send()}
  function init(){if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    ctx=new AC();master=ctx.createGain();master.gain.value=Vol.sfx*SFX_FULL;master.connect(ctx.destination);Object.keys(FILES).forEach(load)}
  // Options > Sounds: Original (recorded foley) or Remix (GPT suite + extra cues); swaps live and is remembered
  function setSet(remix){GPT=!!remix;try{localStorage.setItem('gothicmatchr-sfxset',GPT?'remix':'original')}catch(e){}
    for(const k in FILES)delete FILES[k];Object.assign(FILES,BASE,GPT?EXTRA:{});buf={};if(ctx)Object.keys(FILES).forEach(load)}
  function setVol(v){if(master)master.gain.value=v*SFX_FULL}
  function play(name,rate=1,vol=1,gap=0){
    if(Vol.sfx<=0||!ctx||document.hidden||!buf[name])return;
    const now=performance.now();if(gap&&last[name]&&now-last[name]<gap)return;if(voices>=12)return;last[name]=now;
    if(ctx.state==='suspended')ctx.resume();
    const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf[name][Math.floor(Math.random()*buf[name].length)];s.playbackRate.value=rate;g.gain.value=FILES[name]*vol;
    s.connect(g);g.connect(master);voices++;s.onended=()=>{voices--;g.disconnect()};s.start()}
  const st=i=>Math.pow(2,SCALE[Math.min(i,SCALE.length-1)]/12)  // Remix (real foley, tools/music/foundry_sfx.py): no melody, a cascade only leans up a little and never repeats exactly
  const step=i=>GPT?(1+.035*Math.min(i,5))*(.98+Math.random()*.04):st(i);
  return{init,setVol,setSet,get remix(){return GPT},play,get ctx(){return ctx},get loaded(){return Object.keys(buf).length},
    fx(name,rate=1,vol=1){if(!GPT||!buf[name])return false;play(name,rate,vol,150);return true},  // GPT-only effect; false = caller plays its usual sound
    bell(){if(GPT&&buf.bell){play('bell');return}if(Vol.sfx<=0||!ctx||document.hidden)return;if(ctx.state==='suspended')ctx.resume();const t=ctx.currentTime,f0=73.4;  // the killing blow's toll (synth: a church bell, low D)
      [[.5,.5,7],[1,.9,5.5],[1.19,.35,4],[1.5,.3,3.5],[2,.45,3],[2.74,.18,2],[3,.15,1.8],[4.07,.08,1.2]].forEach(([r,a,d])=>{const o=ctx.createOscillator(),g=ctx.createGain();
        o.frequency.value=f0*r;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*.22,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.05)})},
    match:i=>play('match',step(i),1,0),  // struck crystal (recorded foley): each gem in a chain one step up D harmonic minor, up to an octave
    pop:(t,low)=>GPT&&buf['pop'+t%6]?play('pop'+t%6,(low?.88:1)*(.96+Math.random()*.08),.9,22):play('pop',(low?.5:1)*Math.pow(2,[0,3,7,0,7,3][t%6]/12),.9,22),  // a glass tick on a D minor chord tone per gem kind
    forge:()=>play('forge'),
    gold:(perfect,link)=>play(perfect?'gold_perfect':'gold',step(Math.min(link||0,4))),
    land:(t,v)=>{const now=performance.now();if(now-(last.land||0)<32)return;last.land=now;  // a falling gem lands: it clacks in its own material, harder the faster it fell
      play(t<6&&buf['pop'+t]?'pop'+t:'nudge',.78+Math.random()*.1,Math.min(.6,.12+v*.035))},
    fizzle:()=>play('fizzle'),
    nudge:()=>play('nudge',.94+Math.random()*.12,1,45),  // Remix only: a dragged gem shoves its neighbour
    sling:()=>play('sling'),
    bucket:()=>play('bucket',1,1,120),
    clunk:low=>play('clunk',low?.8:1,1,90),  // "not yet": lower for the locked board
    snap:()=>play('snap',1,1,120),
    hit:big=>play('hit',big?.82:1+Math.random()*.06,big?1.15:.9,60),
    crush:perfect=>play('crush',perfect?.92:1.08,perfect?1.1:.8),
    anvil:()=>play('anvil'),
    boom:n=>play('boom',[1,1,.94,.89,.84][n||0],.75+.1*(n||0),90),
    hiss:()=>play('hiss'),caw:()=>play('caw',.95+Math.random()*.1,1,250),bark:()=>play('bark',.95+Math.random()*.1,1,200),vial:()=>play('vial'),poison:()=>GPT&&buf.vial?play('vial',.8+Math.random()*.08,.8):play('poison'),drain:()=>play('drain'),
    spill:()=>play('spill',.95+Math.random()*.1,1,70),
    tap:soft=>play(soft?'tap_soft':'tap',.97+Math.random()*.06,1,60),
    suspend(){if(ctx&&ctx.state==='running')ctx.suspend()},resume(){if(ctx)ctx.resume()}};
})();
// Every button taps (Jamil 5 Dec): story replies, roads, title and journal buttons a firm click; options, closes and small controls a soft one
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||b.disabled)return;
  Sfx.tap(!!b.closest('#volPanel,#logView')||/vclose|jclose|vnext|cloth|merch|mus/.test(b.className)||b.getAttribute('aria-label')==='Close')},true);

(()=>{
  const btn=document.getElementById('musicBtn'),opt=document.getElementById('optBtn'),panel=document.getElementById('volPanel');
  const bgmIn=document.getElementById('volBgm'),sfxIn=document.getElementById('volSfx');
  function show(){if(!btn)return;btn.classList.toggle('off',Vol.bgm<=0&&Vol.sfx<=0);
    for(const [i,v] of [[bgmIn,Vol.bgm],[sfxIn,Vol.sfx]])if(i){i.value=Math.round(v*100);i.nextElementSibling.textContent=i.value;i.style.setProperty('--v',i.value+'%')}}  // --v = the slider groove's gold fill
  // Phones only allow sound after a completed tap (touch end / click), not on touch start,
  // so try on every kind of tap until playback has actually started.
  const EV=['pointerdown','pointerup','touchend','click','keydown'];
  function unlock(){audioUnlocked=true;Sfx.init();Sfx.resume();Music.play();
    setTimeout(()=>{const ok=(Vol.bgm<=0||Music.playing)&&(!Sfx.ctx||Sfx.ctx.state==='running');if(ok)EV.forEach(t=>document.removeEventListener(t,unlock,true))},150)}
  EV.forEach(t=>document.addEventListener(t,unlock,true));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){Music.stop();Sfx.suspend()}else{Music.play();Sfx.resume()}});
  window.addEventListener('pagehide',()=>{Music.stop();Sfx.suspend()});
  const open=o=>{if(!panel)return;panel.hidden=!o;for(const b of[btn,opt])if(b)b.setAttribute('aria-expanded',o?'true':'false')};
  for(const b of[btn,opt])if(b)b.addEventListener('click',e=>{e.stopPropagation();unlock();open(panel.hidden)});  // ♪ (V1) and the crimson cloth on the stage's top rim (V2)
  document.addEventListener('pointerdown',e=>{if(panel&&!panel.hidden&&!panel.contains(e.target)&&e.target!==btn&&e.target!==opt)open(false)});
  const close=document.getElementById('volClose');if(close)close.addEventListener('click',()=>open(false));
  if(bgmIn)bgmIn.addEventListener('input',()=>{Vol.bgm=bgmIn.value/100;Music.apply();Music.play();show()});
  // skip to the next theme (the playlist then carries on cycling from there; stays on the rage version while raging)
  const nt=document.getElementById('nextTrack'),tn=document.getElementById('trackName'),showTrack=()=>{if(tn)tn.textContent=Music.name};
  if(nt)nt.addEventListener('click',()=>{Music.next();showTrack()});document.addEventListener('trackchange',showTrack);showTrack();
  setInterval(showTrack,1000);  // battle starts change the track too
  if(sfxIn){sfxIn.addEventListener('input',()=>{Vol.sfx=sfxIn.value/100;Sfx.setVol(Vol.sfx);show()});
    sfxIn.addEventListener('change',()=>Sfx.match(4))}  // preview the effects level when the slider is let go
  const sb=document.getElementById('storyBtn'),sbn=document.getElementById('storyName'),showStory=()=>{if(sbn)sbn.textContent=STORYMODE?'Story':'Normal'};
  if(sb)sb.addEventListener('click',()=>{STORYMODE=!STORYMODE;try{localStorage.setItem('gothicmatchr-story',STORYMODE?'1':'0')}catch(e){}showStory()});showStory();
  show();
})();
