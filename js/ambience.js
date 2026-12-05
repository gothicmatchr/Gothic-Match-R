// Each place has a sound (Jamil 5 Dec, "put your sound ideas in"): very quiet room tone under the music, synthesised in Web Audio
// (no files): surf on the coast, wind on the heights, rain drops ticking with the weather (hd2d.js weather()), fire crackle by hearths and
// braziers, and a cave drip each time a painted drop lands (hd2d calls Amb.drip). Rides the Effects volume. hd2d.js build() calls
// Amb.set(key, wx) for each stage; '' fades everything out.
const Amb=(()=>{
  const SURF={Oren:1,August:.55,August2:.85,Lorcan:.45,Gang:.75,Miguel:.9,Varro:.6,Isolde:.35},
    WIND={August:.8,Morwen:.55,Miguel:.6,Gang:.45,Lorcan:.35,Varro:.3},FIRE={Harrow:1,Miguel:.7},
    LV={surf:.05,wind:.03,rain:.028,fire:.06,drip:.09};
  let ctx=null,out=null,L={},fireT=null,fireK=0,rainT=null,echo=null,want=['',null];
  function noise(brown){const n=ctx.sampleRate*4,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let v=0;
    for(let i=0;i<n;i++){const w=Math.random()*2-1;if(brown){v=(v+.02*w)/1.02;d[i]=v*3.5}else d[i]=w}return b}
  function loop(buf){const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.start(ctx.currentTime+Math.random()*.1,Math.random()*3.9);return s}
  function lfo(hz,depth,param){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=hz;g.gain.value=depth;o.connect(g);g.connect(param);o.start()}
  function build(){const AC=Sfx.ctx;if(!AC)return false;ctx=AC;out=ctx.createGain();out.connect(ctx.destination);vol();
    const brown=noise(true),white=noise(false);
    {const s=loop(brown),f=ctx.createBiquadFilter(),g=ctx.createGain(),sw=ctx.createGain();f.type='lowpass';f.frequency.value=420;  // surf: slow swells
      sw.gain.value=.6;lfo(.11,.4,sw.gain);s.connect(f);f.connect(sw);sw.connect(g);g.gain.value=0;g.connect(out);L.surf=g}
    {const s=loop(white),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='bandpass';f.Q.value=1.4;f.frequency.value=480;lfo(.07,220,f.frequency);  // wind: a moving whistle in the noise
      s.connect(f);f.connect(g);g.gain.value=0;g.connect(out);L.wind=g}
    echo=ctx.createDelay(1);echo.delayTime.value=.27;const fb=ctx.createGain();fb.gain.value=.38;echo.connect(fb);fb.connect(echo);echo.connect(out);  // the cave's echo for drips
    return true}
  const vol=()=>{if(out)out.gain.setTargetAtTime(document.hidden?0:Vol.sfx,ctx.currentTime,.3)};
  function ramp(g,v){g.gain.setTargetAtTime(v,ctx.currentTime,1.2)}
  function crackle(){if(!ctx||!fireK||Vol.sfx<=0||document.hidden)return;const n=Math.random()<.35?2:1;  // a few short pops, now and then a double
    for(let i=0;i<n;i++){const t=ctx.currentTime+i*.035+Math.random()*.02,len=.006+Math.random()*.012,s=ctx.createBufferSource(),b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*len),ctx.sampleRate),d=b.getChannelData(0);
      for(let j=0;j<d.length;j++)d[j]=(Math.random()*2-1)*(1-j/d.length);s.buffer=b;const f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='bandpass';f.frequency.value=1800+Math.random()*2400;
      g.gain.value=LV.fire*fireK*(.4+Math.random()*.6);s.connect(f);f.connect(g);g.connect(out);s.start(t)}}
  // rain (Jamil 5 Dec: the hiss read as hiss): no wash at all, only scattered drops ticking on slate and glass, high and tiny
  function tink(){if(!ctx||Vol.sfx<=0||document.hidden)return;const t=ctx.currentTime+Math.random()*.05,o=ctx.createOscillator(),g=ctx.createGain(),f0=2600+Math.random()*2600;
    o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.8,t+.03);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(LV.rain*(.3+Math.random()*.7),t+.002);
    g.gain.exponentialRampToValueAtTime(.0001,t+.035+Math.random()*.03);o.connect(g);g.connect(out);o.start(t);o.stop(t+.08)}
  function set(k,wx){want=[k,wx];if(!ctx&&!build())return;
    ramp(L.surf,(SURF[k]||0)*LV.surf);ramp(L.wind,(WIND[k]||0)*LV.wind);
    clearInterval(rainT);const rk=wx==='rain'?1:wx==='drizzle'?.4:0;if(rk)rainT=setInterval(()=>{if(Math.random()<rk*.55)tink()},90);
    fireK=FIRE[k]||0;clearInterval(fireT);if(fireK)fireT=setInterval(()=>{if(Math.random()<.4)crackle()},140)}
  function drip(){if(!ctx||Vol.sfx<=0||document.hidden)return;const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain(),f0=900+Math.random()*700;  // a drop: a quick falling tone
    o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.45,t+.07);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(LV.drip,t+.004);
    g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g);g.connect(out);g.connect(echo);o.start(t);o.stop(t+.15)}
  document.addEventListener('visibilitychange',vol);
  setInterval(()=>{if(!ctx&&want[0]&&Sfx.ctx)set(...want);else vol()},1000);  // audio unlocks on the first tap: catch up then; follow the Effects slider
  return{set,drip}
})();
