// Title screen (shown once on a fresh load, before the Gilt Anchor opening): pre-painted key art (img/title.png) of the
// cathedral of the twelfth across the bay under the moon, the Envoy at a balustrade, and an ornate gold title. Tap Begin.
const Title=(()=>{
  let el=null;
  // the key art (img/title.png, 360x640 art pixels, GPT key art with the lettering painted in) scaled to cover the screen,
  // centred, never smoothed
  const art=new Image();art.src='img/title.png?v=dev';
  function paint(cv){const dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(innerWidth*dpr),H=Math.round(innerHeight*dpr);cv.width=W;cv.height=H;
    const x=cv.getContext('2d');x.fillStyle='#0a080c';x.fillRect(0,0,W,H);if(!art.complete||!art.naturalWidth){art.onload=()=>paint(cv);return}
    const pr=document.createElement('div');pr.style.cssText='position:fixed;height:var(--sat);width:1px;visibility:hidden';document.body.appendChild(pr);const T=Math.round(pr.offsetHeight*dpr);pr.remove();  // the status bar/camera: the art starts below it
    const s=Math.max(W/art.naturalWidth,(H-T)/art.naturalHeight),dw=Math.round(art.naturalWidth*s),dh=Math.round(art.naturalHeight*s);  // exact cover (a whole-number scale cropped the lettering off the top on tall phones; at 2+ device px per art pixel the rounding doesn't show)
    const ox=Math.round((W-dw)/2),oy=T+Math.round(Math.min(0,(H-T-dh)*.15));LP={ox,oy,dw,dh,W,H};
    x.imageSmoothingEnabled=false;x.drawImage(art,ox,oy,dw,dh)}
  // Living light (Jamil 5 Dec: "might be neat if it wasn't static"): a translucent layer over the key art, worked out at the
  // art's own pixel size and scaled up unsmoothed: town windows flicker, the island beacon burns, the sea-cave breathes green,
  // the moon glows, stars twinkle, glints run on the bay and a slow shine crosses the gold lettering every few seconds.
  // Spots are found from the art's own colours (warm windows below the lettering, gold lettering above, the green cave).
  // Bands fit title v2 (6 Dec, tools/art/import_title2.py): lettering above row .32h, the bay .33-.4h, the moon pale and left of x 78.
  let LP=null,LS=null,raf=0;
  function lightSetup(){if(LS)return LS;const w=art.naturalWidth,h=art.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;
    const cx=c.getContext('2d');cx.drawImage(art,0,0);let d;try{d=cx.getImageData(0,0,w,h).data}catch(e){return LS=false}
    const TY=Math.round(h*.32),seen=new Uint8Array(w*h),gold=document.createElement('canvas');gold.width=w;gold.height=TY;const gx=gold.getContext('2d'),gi=gx.createImageData(w,TY);
    const warm=i=>{const r=d[i*4],g=d[i*4+1],b=d[i*4+2];return r>170&&g>90&&b<100&&r-b>90},green=i=>{const r=d[i*4],g=d[i*4+1];return g>140&&r<120&&g-r>60};
    const win=[],cave=[],stars=[],water=[];let moon=null;
    const blob=(i0,test)=>{const st=[i0],px=[];seen[i0]=1;while(st.length){const i=st.pop();px.push(i);const x=i%w,y=(i/w)|0;
      for(const j of[x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<w*h&&!seen[j]&&test(j)){seen[j]=1;st.push(j)}}
      let sx=0,sy=0;for(const i of px){sx+=i%w;sy+=(i/w)|0}return{px:px.map(i=>[i%w,(i/w)|0]),x:sx/px.length,y:sy/px.length,ph:Math.random()*50,sp:.7+Math.random()*.8}};
    for(let i=0;i<w*h;i++){const y=(i/w)|0,x=i%w,r=d[i*4],g=d[i*4+1],b=d[i*4+2],L=r+g+b;
      if(y<TY&&warm(i)){gi.data.set([255,255,255,255],(y*w+x)*4);continue}
      if(seen[i])continue;
      if(warm(i)){win.push(blob(i,warm));continue}
      if(green(i)){cave.push(blob(i,green));continue}
      if(y<h*.4&&L>330&&Math.max(r,g,b)-Math.min(r,g,b)<70&&!(x>=78&&x<=318&&y<=TY)){const B=blob(i,j=>d[j*4]+d[j*4+1]+d[j*4+2]>330);if(B.px.length>40)moon=moon||B;else if(B.px.length<10)stars.push(B)}
      else if(y>h*.33&&y<h*.4&&b>110&&b-r>40&&(i%3===0))water.push([x,y])}
    gx.putImageData(gi,0,0);const L=document.createElement('canvas');L.width=w;L.height=h;const T=document.createElement('canvas');T.width=w;T.height=TY;
    return LS={w,h,gold,L,T,win:win.filter(b=>b.px.length>2),cave:cave.filter(b=>b.px.length>8),stars,moon,water,glints:[],sweep:3}}
  const halo=(x,cx,cy,r,rgb,a)=>{if(a<=0)return;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
  function lightTick(cv){if(!el){raf=0;return}raf=requestAnimationFrame(()=>lightTick(cv));const now=performance.now(),slow=typeof lowFx!=='undefined'&&lowFx;
    if(now-(cv._t||0)<(slow?100:50))return;const dt=Math.min(.2,(now-(cv._t||now))/1000);cv._t=now;
    const S=lightSetup();if(!S||!LP)return;const t=now/1000,x=S.L.getContext('2d');x.clearRect(0,0,S.w,S.h);x.globalCompositeOperation='lighter';
    const fl=(b,k)=>{const q=t*b.sp*k+b.ph;return .62+.2*Math.sin(q*3.1)+.12*Math.sin(q*7.3+1)+.06*Math.sin(q*13.7)};
    for(const b of S.win){const big=b.px.length>25&&b.y<S.h*.38,f=fl(b,big?2.2:1);  // the island beacon burns faster and wider than the windows
      halo(x,b.x+.5,b.y+.5,big?16:6,big?'255,140,50':'255,180,90',(big?.34:.2)*f);x.fillStyle=`rgba(255,226,150,${(big?.42:.3)*f})`;for(const[px,py]of b.px)x.fillRect(px,py,1,1);
      if(big&&Math.sin(t*9+b.ph)>.6){const top=b.px.reduce((m,p)=>p[1]<m[1]?p:m);x.fillStyle=`rgba(255,200,110,${.5*f})`;x.fillRect(top[0],top[1]-1,1,1)}}
    for(const b of S.cave){const k=.75+.25*Math.sin(t*.9+b.ph);halo(x,b.x+.5,b.y+.5,22,'90,255,150',.16*k);x.fillStyle=`rgba(150,255,190,${.16*k})`;for(const[px,py]of b.px)x.fillRect(px,py,1,1)}
    if(S.moon)halo(x,S.moon.x+.5,S.moon.y+.5,24,'210,220,255',.1+.03*Math.sin(t*.6));
    for(const b of S.stars){const k=Math.pow(Math.max(0,Math.sin(t*b.sp*1.3+b.ph)),3);if(k<.02)continue;x.fillStyle=`rgba(255,255,255,${.65*k})`;for(const[px,py]of b.px)x.fillRect(px,py,1,1);
      if(k>.8){x.fillStyle=`rgba(255,255,255,${.25*k})`;const[px,py]=b.px[0];x.fillRect(px-1,py,1,1);x.fillRect(px+b.px.length,py,1,1)}}
    if(S.water.length){if(S.glints.length<(slow?3:6)&&Math.random()<dt*4){const[gx,gy]=S.water[(Math.random()*S.water.length)|0];S.glints.push({x:gx,y:gy,a:0,n:1+((Math.random()*3)|0)})}
      for(const g of S.glints){g.a+=dt/.9;const k=Math.sin(Math.min(1,g.a)*Math.PI);x.fillStyle=`rgba(225,235,255,${.45*k})`;x.fillRect(g.x,g.y,g.n,1)}S.glints=S.glints.filter(g=>g.a<1)}
    S.sweep-=dt;if(S.sweep<1.8){const k=1-Math.max(0,S.sweep)/1.8,bx=-80+k*(S.w+160),tx=S.T.getContext('2d');tx.globalCompositeOperation='source-over';tx.clearRect(0,0,S.w,S.T.height);
      const g=tx.createLinearGradient(bx-30,0,bx+30,S.T.height*.5);g.addColorStop(0,'rgba(255,240,190,0)');g.addColorStop(.5,'rgba(255,244,200,.55)');g.addColorStop(1,'rgba(255,240,190,0)');
      tx.fillStyle=g;tx.fillRect(0,0,S.w,S.T.height);tx.globalCompositeOperation='destination-in';tx.drawImage(S.gold,0,0);x.drawImage(S.T,0,0);if(S.sweep<=0)S.sweep=6+Math.random()*3}
    x.globalCompositeOperation='source-over';
    if(cv.width!==LP.W||cv.height!==LP.H){cv.width=LP.W;cv.height=LP.H}const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);c.imageSmoothingEnabled=false;c.drawImage(S.L,LP.ox,LP.oy,LP.dw,LP.dh)}  // any vertical crop comes off the bottom: the title stays
  // o.cont: a journey is in progress (Prog.at), so the title offers Continue (o.cont) and New journey (then, after a
  // second tap, since it wipes the journey); o.where names the fight you return to
  // the Continue/Begin plaque (Jamil 2 Dec, mock A): code-drawn pixel art at the key art's own pixel size, coffin-pointed ends,
  // obsidian face, bevelled gold rim; palette ramps only
  function plaque(cv,label){const k=Math.max(innerWidth/360,innerHeight/640),W=Math.round(204/k)|0,H=Math.round(44/k)|0,mid=(H-1)/2,G=RAMPS.gold,O=RAMPS.obsidian;
    cv.width=W;cv.height=H;cv.style.width=W*k+'px';cv.style.height=H*k+'px';const x=cv.getContext('2d'),P=(X,Y,c)=>{x.fillStyle=c;x.fillRect(X,Y,1,1)};
    const ins=y=>Math.round(Math.abs(y-mid)*.75);  // the pointed ends
    for(let y=0;y<H;y++){const a=ins(y),b=W-1-a;for(let X=a;X<=b;X++){const e=X-a,f=b-X,top=y<=mid;
        const c=e===0||f===0||y===0||y===H-1?O[0]:e===1||f===1||y===1||y===H-2?(top?G[4]:G[2]):y===2?O[3]:O[1];P(X,y,c)}}
    for(let y=1;y<H-1;y++){const a=ins(y);if(Math.abs(y-mid)<1){P(a+1,y,G[5]);P(W-2-a,y,G[5])}}  // a glint at each point
    const lz=(cx,cy)=>{P(cx,cy-1,G[4]);P(cx-1,cy,G[3]);P(cx,cy,G[5]);P(cx+1,cy,G[3]);P(cx,cy+1,G[2])};lz(Math.round(H*.75)+3,Math.round(mid));lz(W-1-Math.round(H*.75)-3,Math.round(mid))}
  // the build shown small in the corner (Jamil 5 Dec): the commit the Pages build stamps into <meta name=build>; the store version goes here at 1.0
  function ver(){const m=document.querySelector('meta[name=build]'),v=m&&m.content||'dev';return v===GAME_VERSION?'v'+v:'v'+GAME_VERSION+'  build '+v.replace(/[^\w.-]/g,'')}  // the app build stamps the version itself
  function show(then,o){o=o||{};
    const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    // mock A (Jamil 2 Dec): one plaque and a row of small-caps links on the path below the heroes; locked modes greyed, a tap says
    // how to open them (no spoilers); confirmations and hints use the line under the plaque. Lifted by the phone's bottom bar (--sab).
    const N=o.night||{},Gl=o.gallery||{},rest=o.cont?esc(o.where||''):N.open&&N.best?'Longest night: '+N.best:'Turn the sound up',
      row=[o.cont?'<button type="button" id="newBtn">New journey</button>':'',`<button type="button" id="nightBtn"${N.open?'':' class="locked"'}>The Long Night</button>`,
        `<button type="button" id="galleryBtn"${Gl.open?'':' class="locked"'}>Gallery</button>`].filter(Boolean).join('<i aria-hidden="true">◆</i>');
    el=document.createElement('div');el.id='title';el.innerHTML='<canvas aria-hidden="true"></canvas><canvas class="tlight" aria-hidden="true"></canvas><div class="tshade" aria-hidden="true"></div><div class="tbox"><p class="orn" aria-hidden="true"><i></i><b></b><i></i></p><h1>Gothic Match R: I Remember Your Name</h1><p class="orn" aria-hidden="true"><i></i><b></b><i></i></p></div>'+
      `<div class="tmenu"><button type="button" id="beginBtn" class="tplq"><canvas aria-hidden="true"></canvas><span>${o.cont?'Continue':'Begin'}</span></button><p class="where" id="modeNote">${rest}</p><div class="trow">${row}</div></div><p class="tver">${ver()}</p>`;
    document.body.appendChild(el);paint(el.querySelector('canvas'));plaque(el.querySelector('.tplq canvas'));if(!raf)lightTick(el.querySelector('.tlight'));
    try{Music.setTrack(MUS_VIGIL)}catch(e){}
    // the opening scene is built under the title first (a slow phone takes a moment), then the title fades off it
    const go=fn=>{el.querySelectorAll('button').forEach(x=>x.disabled=true);fn&&fn();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('out');setTimeout(()=>{el.remove();el=null},600)}))};
    let noteT;const note=t=>{const p=el.querySelector('#modeNote');p.textContent=t;p.classList.remove('nudge');void p.offsetWidth;p.classList.add('nudge');
      clearTimeout(noteT);noteT=setTimeout(()=>{if(el)p.innerHTML=rest},3200)};
    const b=el.querySelector('#beginBtn');b.addEventListener('click',()=>{if(b.disabled)return;go(o.cont||then)});
    const nb=el.querySelector('#newBtn');if(nb)nb.addEventListener('click',()=>{if(nb.disabled)return;
      if(!nb.dataset.sure){nb.dataset.sure=1;note('Tap New journey again to start over.');setTimeout(()=>delete nb.dataset.sure,3200);return}go(then)});
    const ng=el.querySelector('#nightBtn');ng.addEventListener('click',()=>{if(ng.disabled)return;
      if(!N.open){note('Finish the story to open the Long Night.');return}
      if(o.cont&&!ng.dataset.sure){ng.dataset.sure=1;note('Tap again: this ends your journey.');setTimeout(()=>delete ng.dataset.sure,3200);return}go(N.go)});  // it ends a journey in progress: a second tap
    const gb=el.querySelector('#galleryBtn');gb.addEventListener('click',()=>{if(!Gl.open){note('Beat a foe soundly to open the Gallery.');return}
      Gallery.show()});  // cards + backstory pages over the title (js/gallery.js)
    addEventListener('resize',()=>{if(el){paint(el.querySelector('canvas'));plaque(el.querySelector('.tplq canvas'))}})}
  return{show,get on(){return !!el}};
})();
