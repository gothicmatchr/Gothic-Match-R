// Title screen (shown once on a fresh load, before the Gilt Anchor opening): pre-painted key art (img/title.png) of the
// cathedral of the twelfth across the bay under the moon, the Envoy at a balustrade, and an ornate gold title. Tap Begin.
const Title=(()=>{
  let el=null;
  // the key art (img/title.png, 360x640 art pixels, painted by tools/art/title_art.py) drawn at a whole-number scale that
  // covers the screen, centred, never smoothed
  const art=new Image();art.src='img/title.png?v=dev';
  function paint(cv){const dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(innerWidth*dpr),H=Math.round(innerHeight*dpr);cv.width=W;cv.height=H;
    const x=cv.getContext('2d');x.fillStyle='#0a080c';x.fillRect(0,0,W,H);if(!art.complete||!art.naturalWidth){art.onload=()=>paint(cv);return}
    const s=Math.max(1,Math.ceil(Math.max(W/art.naturalWidth,H/art.naturalHeight))),dw=art.naturalWidth*s,dh=art.naturalHeight*s;
    x.imageSmoothingEnabled=false;x.drawImage(art,Math.round((W-dw)/2),Math.round((H-dh)*.6),dw,dh)}
  function show(then){
    el=document.createElement('div');el.id='title';el.innerHTML='<canvas aria-hidden="true"></canvas><div class="tbox"><p class="orn" aria-hidden="true"><i></i><b></b><i></i></p><h1>Gothic Match R</h1><p class="orn" aria-hidden="true"><i></i><b></b><i></i></p><p class="sub">The Twelfth of August, 18xx</p><button class="btn" type="button" id="beginBtn">Begin</button><p class="tap">Turn the sound up</p></div>';
    document.body.appendChild(el);paint(el.querySelector('canvas'));
    try{Music.setTrack(MUS_VIGIL)}catch(e){}
    // the opening scene is built under the title first (a slow phone takes a moment), then the title fades off it
    const b=el.querySelector('#beginBtn');b.addEventListener('click',()=>{if(b.disabled)return;b.disabled=true;then&&then();
      requestAnimationFrame(()=>requestAnimationFrame(()=>{el.classList.add('out');setTimeout(()=>{el.remove();el=null},600)}))});
    addEventListener('resize',()=>{if(el)paint(el.querySelector('canvas'))})}
  return{show,get on(){return !!el}};
})();
