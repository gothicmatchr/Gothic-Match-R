// Title screen (shown once on a fresh load, before the Gilt Anchor opening): pre-painted key art (img/title.png) of the
// cathedral of the twelfth across the bay under the moon, the Envoy at a balustrade, and an ornate gold title. Tap Begin.
const Title=(()=>{
  let el=null;
  // the key art (img/title.png, 360x640 art pixels, GPT key art with the lettering painted in) scaled to cover the screen,
  // centred, never smoothed
  const art=new Image();art.src='img/title.png?v=dev';
  function paint(cv){const dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(innerWidth*dpr),H=Math.round(innerHeight*dpr);cv.width=W;cv.height=H;
    const x=cv.getContext('2d');x.fillStyle='#0a080c';x.fillRect(0,0,W,H);if(!art.complete||!art.naturalWidth){art.onload=()=>paint(cv);return}
    const s=Math.max(W/art.naturalWidth,H/art.naturalHeight),dw=Math.round(art.naturalWidth*s),dh=Math.round(art.naturalHeight*s);  // exact cover (a whole-number scale cropped the lettering off the top on tall phones; at 2+ device px per art pixel the rounding doesn't show)
    x.imageSmoothingEnabled=false;x.drawImage(art,Math.round((W-dw)/2),Math.round(Math.min(0,(H-dh)*.15)),dw,dh)}  // any vertical crop comes off the bottom: the title stays
  // o.cont: a journey is in progress (Prog.at), so the title offers Continue (o.cont) and New journey (then, after a
  // second tap, since it wipes the journey); o.where names the fight you return to
  function show(then,o){o=o||{};
    const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    const btns=o.cont?`<button class="btn" type="button" id="beginBtn">Continue</button>${o.where?`<p class="where">${esc(o.where)}</p>`:''}<button class="btn alt" type="button" id="newBtn">New journey</button>`
      :'<button class="btn" type="button" id="beginBtn">Begin</button>';
    const nbtn=o.night?`<button class="btn alt" type="button" id="nightBtn">The Long Night</button>${o.night.best?`<p class="where">Longest night: ${o.night.best}</p>`:''}`:'';  // score mode, open once Zabulon is beaten
    el=document.createElement('div');el.id='title';el.innerHTML='<canvas aria-hidden="true"></canvas><div class="tbox"><p class="orn" aria-hidden="true"><i></i><b></b><i></i></p><h1>Gothic Match R</h1><p class="orn" aria-hidden="true"><i></i><b></b><i></i></p>'+btns+nbtn+'<p class="tap">Turn the sound up</p></div>';
    document.body.appendChild(el);paint(el.querySelector('canvas'));
    try{Music.setTrack(MUS_VIGIL)}catch(e){}
    // the opening scene is built under the title first (a slow phone takes a moment), then the title fades off it
    const go=fn=>{el.querySelectorAll('button').forEach(x=>x.disabled=true);fn&&fn();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('out');setTimeout(()=>{el.remove();el=null},600)}))};
    const b=el.querySelector('#beginBtn');b.addEventListener('click',()=>{if(b.disabled)return;go(o.cont||then)});
    const nb=el.querySelector('#newBtn');if(nb)nb.addEventListener('click',()=>{if(nb.disabled)return;
      if(!nb.dataset.sure){nb.dataset.sure=1;nb.textContent='Tap again: start over';return}go(then)});
    const ng=el.querySelector('#nightBtn');if(ng)ng.addEventListener('click',()=>{if(ng.disabled)return;  // it ends a journey in progress: a second tap
      if(o.cont&&!ng.dataset.sure){ng.dataset.sure=1;ng.textContent='Tap again: end this journey';return}go(o.night.go)});
    addEventListener('resize',()=>{if(el)paint(el.querySelector('canvas'))})}
  return{show,get on(){return !!el}};
})();
