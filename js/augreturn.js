// August's return (Jamil 5 Dec): the finale's twist inside the Zabulon fight, by August's altar in the drowned chapel.
// light(): after Zabulon's first full heal, the stage goes dark and a shaft of light falls on August where he fell;
//          he stirs: "...I hear You." (God's sign; the player only learns what it meant later).
// smite(): Zabulon is beaten and rises whole a second time; August stands up in the light, halo and wings back,
//          his bone sword burning white-gold, and smites him for SMITE_PART of his HP. He says sorry to Raphon; the
//          player finishes the rest. Drawn from August3's own painted frames (bare column) on a canvas laid exactly
//          over the foe's (comp space, one pixel size); the blade is recoloured to light here, no new art.
const SMITE_PART=.8;
const AugReturn=(()=>{
  const C=!/[?&]classic/.test(location.search),img={};
  const load=(k,src)=>{if(!C)return;const i=new Image();i.src=src;img[k]=i};
  load('fr','img/bodies/August3_frames.png?v=dev');load('halo','img/bodies/August3_halo.png?v=dev');load('wings','img/bodies/August3_wings.png?v=dev');
  const AM=()=>(typeof ART_IMPORTED!=='undefined'&&ART_IMPORTED.August3)||{};
  const W=216,H=297,FX=18,FY=30;  // the comp canvas (pixel.js RIGW x RIGH) and where a whole frame sits in it
  let cv,x,dim,cap,raf=0,st=null;
  // one pose, bare (the last column); lit: the bone blade turned to light (frame 1: the raised sword, top-left of the cell)
  function frame(r,lit){const c=document.createElement('canvas');c.width=180;c.height=159;const g=c.getContext('2d');
    if(img.fr&&img.fr.naturalWidth)g.drawImage(img.fr,4*180,r*159,180,159,0,0,180,159);
    if(lit&&r===1){const d=g.getImageData(0,0,180,159),p=d.data,G=RAMPS.gold,hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
      const ramp=[G[3],G[4],G[5],G[6]].map(hex),mask=new Uint8Array(180*159);
      for(let y=25;y<69;y++)for(let X=20;X<76;X++){const i=(y*180+X)*4;if(!p[i+3])continue;const l=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255;const k=ramp[Math.min(3,Math.floor(l*4.4))];p[i]=k[0];p[i+1]=k[1];p[i+2]=k[2];mask[y*180+X]=1}
      const glow=hex(G[6]);for(let y=24;y<70;y++)for(let X=19;X<77;X++){const j=y*180+X;if(mask[j]||p[j*4+3])continue;if(mask[j-1]||mask[j+1]||mask[j-180]||mask[j+180]){p[j*4]=glow[0];p[j*4+1]=glow[1];p[j*4+2]=glow[2];p[j*4+3]=150}}  // a one-pixel aura round the blade
      g.putImageData(d,0,0)}
    return c}
  function mount(){const st0=$('stage'),comp=$('foe').querySelector('canvas.comp');if(!st0||!comp)return false;const s=st0.getBoundingClientRect(),r=comp.getBoundingClientRect();
    dim=document.createElement('div');dim.id='augDim';st0.appendChild(dim);
    cv=document.createElement('canvas');cv.id='augCv';cv.width=W;cv.height=H;Object.assign(cv.style,{left:(r.left-s.left)+'px',top:(r.top-s.top)+'px',width:r.width+'px',height:r.height+'px'});st0.appendChild(cv);x=cv.getContext('2d');
    cap=document.createElement('div');cap.id='augCap';st0.appendChild(cap);
    requestAnimationFrame(()=>{dim.classList.add('on');$('stage').classList.add('augcut')});return true}
  function unmount(then){if(dim)dim.classList.remove('on');$('stage').classList.remove('augcut');if(cv)cv.classList.add('out');cap&&cap.classList.remove('on');
    setTimeout(()=>{cancelAnimationFrame(raf);raf=0;[dim,cv,cap].forEach(e=>e&&e.remove());dim=cv=cap=null;st=null;then&&then()},600)}
  // the shaft: three stepped bands of pale gold light from the top of the stage down onto him, flickering slowly, motes sinking through it
  const motes=[...Array(14)].map(()=>({x:Math.random(),y:Math.random(),v:.04+Math.random()*.06}));
  function draw(now){if(!x)return;x.clearRect(0,0,W,H);const t=now/1000,s=st;if(!s)return;const a=Math.min(1,(now-s.t0)/900)*s.light;
    if(a>0){const cx=FX+92,G=RAMPS.gold;[[34,.10],[22,.13],[11,.16]].forEach(([hw,al],k)=>{x.fillStyle=G[k===2?6:5];x.globalAlpha=a*al*(.85+.15*Math.sin(t*1.3+k));
        for(let y=0;y<FY+159;y+=3){const w=Math.round(hw*(.55+.45*y/(FY+159)))+((y/3)%2&&k===0?1:0);x.fillRect(cx-w,y,w*2,3)}});
      x.fillStyle='#fff8e0';for(const m of motes){m.y=(m.y+m.v*(1/60))%1;x.globalAlpha=a*.7*(1-m.y);x.fillRect(Math.round(cx-30+m.x*60),Math.round(m.y*(FY+150)),1,1)}x.globalAlpha=1}
    const am=AM(),fi=s.f;
    if(s.blessed){const wi=img.wings,wo=(am.wings||[])[fi]||[0,0];if(wi&&wi.naturalWidth){x.globalAlpha=s.blessed;x.drawImage(wi,wo[0],wo[1]);x.globalAlpha=1}
      const hi=img.halo,hp=(am.halo||[])[fi];if(hi&&hi.naturalWidth&&hp){x.globalAlpha=s.blessed;x.drawImage(hi,hp[0]-(hi.width>>1),hp[1]-(hi.height>>1));x.globalAlpha=1}}
    x.globalAlpha=s.fig;x.drawImage(s.c,FX,FY+s.dy);x.globalAlpha=1;
    if(s.flash>0){x.fillStyle='#fff8e0';x.globalAlpha=s.flash;x.fillRect(0,0,W,H);x.globalAlpha=1;s.flash=Math.max(0,s.flash-.04)}
    raf=requestAnimationFrame(draw)}
  // a caption at the stage's foot: who speaks, then the line; a tap moves it on
  function line(who,t,then){if(!cap){then();return}cap.innerHTML=`<b>${who}</b><span>${t}</span>`;cap.classList.remove('on');void cap.offsetWidth;cap.classList.add('on');
    let gone=false;const go=()=>{if(gone)return;gone=true;clearTimeout(tm);cap.removeEventListener('click',go);dim&&dim.removeEventListener('click',go);then()};
    const tm=setTimeout(go,Math.max(2400,t.length*62));setTimeout(()=>{if(!gone){cap.addEventListener('click',go);dim&&dim.addEventListener('click',go)}},500)}
  const seq=steps=>{const next=()=>{const s=steps.shift();if(s)s(next)};next()};
  const wait=ms=>n=>setTimeout(n,ms);
  const name=()=>foe&&foe.key==='Zabulon'?'Augustine':'August';
  function light(then){if(!C||!mount())return then();Music.quiet(true,2);
    st={t0:performance.now(),light:1,f:4,c:frame(4),fig:0,dy:4,blessed:0,flash:0};raf=requestAnimationFrame(draw);
    const fade=()=>{const k=Math.min(1,(performance.now()-st.t0-600)/900);if(st)st.fig=Math.max(0,k);if(k<1&&st)requestAnimationFrame(fade)};fade();
    seq([wait(1800),n=>{Sfx.bell&&Sfx.bell();n()},wait(900),n=>{if(st){st.dy=2}line(name(),"...",n)},n=>line(name(),"...I hear You.",n),wait(300),
      n=>unmount(()=>{Music.quiet(false,1.5);then()})])}
  function smite(hit,then){if(!C||!mount()){hit();return then()}Music.quiet(true,1.2);
    st={t0:performance.now(),light:1,f:4,c:frame(4),fig:1,dy:4,blessed:0,flash:0};raf=requestAnimationFrame(draw);
    const bless=()=>{if(!st)return;st.blessed=Math.min(1,st.blessed+.03);if(st.blessed<1)requestAnimationFrame(bless)};
    seq([wait(900),n=>line(name(),"Enough.",n),n=>{st.f=0;st.c=frame(0);st.dy=0;st.flash=.5;Sfx.bell&&Sfx.bell();bless();n()},wait(1300),
      n=>line(name(),"Not one more hour. Not in my name.",n),
      n=>{st.f=1;st.c=frame(1,true);Sfx.fx&&Sfx.fx('summon');n()},wait(1100),
      n=>{st.f=2;st.c=frame(2);st.flash=1;Sfx.boom(4);Sfx.anvil();buzz([120,60,300]);n()},wait(380),
      n=>unmount(n),
      n=>{hit();n()},wait(2200),
      n=>{mount();st={t0:performance.now(),light:.6,f:0,c:frame(0),fig:1,dy:0,blessed:1,flash:0};raf=requestAnimationFrame(draw);n()},wait(700),
      n=>line(name(),"Raphon. I'm sorry. For all of it.",n),
      n=>line(name(),"He showed me what I'd done. Every hour of it.",n),
      n=>line(name(),"Finish it. It's yours to finish.",n),
      n=>line('Raphon',"Rest, Augustine. We'll talk after. We have time.",n),
      n=>unmount(()=>{Music.quiet(false,1.5);then()})])}
  return{light,smite}})();
