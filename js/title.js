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
    x.imageSmoothingEnabled=false;x.drawImage(art,Math.round((W-dw)/2),T+Math.round(Math.min(0,(H-T-dh)*.15)),dw,dh)}  // any vertical crop comes off the bottom: the title stays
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
  function show(then,o){o=o||{};
    const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    // mock A (Jamil 2 Dec): one plaque and a row of small-caps links on the path below the heroes; locked modes greyed, a tap says
    // how to open them (no spoilers); confirmations and hints use the line under the plaque. Lifted by the phone's bottom bar (--sab).
    const N=o.night||{},Gl=o.gallery||{},rest=o.cont?esc(o.where||''):N.open&&N.best?'Longest night: '+N.best:'Turn the sound up',
      row=[o.cont?'<button type="button" id="newBtn">New journey</button>':'',`<button type="button" id="nightBtn"${N.open?'':' class="locked"'}>The Long Night</button>`,
        `<button type="button" id="galleryBtn"${Gl.open?'':' class="locked"'}>Gallery</button>`].filter(Boolean).join('<i aria-hidden="true">◆</i>');
    el=document.createElement('div');el.id='title';el.innerHTML='<canvas aria-hidden="true"></canvas><div class="tshade" aria-hidden="true"></div><div class="tbox"><p class="orn" aria-hidden="true"><i></i><b></b><i></i></p><h1>Gothic Match R</h1><p class="orn" aria-hidden="true"><i></i><b></b><i></i></p></div>'+
      `<div class="tmenu"><button type="button" id="beginBtn" class="tplq"><canvas aria-hidden="true"></canvas><span>${o.cont?'Continue':'Begin'}</span></button><p class="where" id="modeNote">${rest}</p><div class="trow">${row}</div></div>`;
    document.body.appendChild(el);paint(el.querySelector('canvas'));plaque(el.querySelector('.tplq canvas'));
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
    const gb=el.querySelector('#galleryBtn');gb.addEventListener('click',()=>{if(!Gl.open){note('Survive the Long Night to open the Gallery.');return}
      note('The Gallery is still being painted.')});  // not built yet (docs/NOTES.md "Score mode": cards + backstory pages)
    addEventListener('resize',()=>{if(el){paint(el.querySelector('canvas'));plaque(el.querySelector('.tplq canvas'))}})}
  return{show,get on(){return !!el}};
})();
