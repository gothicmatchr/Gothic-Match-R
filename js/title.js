// Title screen (shown once on a fresh load, before the Gilt Anchor opening): a moonlit bay at night, the cathedral of the
// twelfth across the water with its rose window lit, the Envoy seen from behind on the cliff, and the title over it.
// Painted in whole art pixels (one integer pixel size, palette colours only), no CSS scaling. Tap Begin to start.
const Title=(()=>{
  let el=null;
  function paint(cv){const dpr=Math.min(2,window.devicePixelRatio||1),W=Math.round(innerWidth*dpr),H=Math.round(innerHeight*dpr);cv.width=W;cv.height=H;
    const x=cv.getContext('2d'),PX=Math.max(2,Math.floor(W/190)),GW=Math.ceil(W/PX),GH=Math.ceil(H/PX),R=RAMPS,B=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    const P=(gx,gy,c)=>{x.fillStyle=c;x.fillRect(gx*PX,gy*PX,PX,PX)};
    const hz=Math.round(GH*.58);  // the horizon: sky above, the bay below
    for(let y=0;y<GH;y++)for(let gx=0;gx<GW;gx++){const t=B[y&3][gx&3]/16;
      if(y<hz){const k=y/hz;P(gx,y,k<.35?R.obsidian[0]:k<.7?(t<(k-.35)*2.8?R.midnight[0]:R.obsidian[0]):(t<(k-.7)*3.3?R.midnight[1]:R.midnight[0]))}
      else{const k=(y-hz)/(GH-hz);P(gx,y,t<k*.9?R.obsidian[0]:R.midnight[0])}}
    let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<GW*hz/60;i++){const gx=Math.floor(rnd()*GW),gy=Math.floor(rnd()*hz*.8);P(gx,gy,rnd()<.2?R.moon[3]:R.moon[0])}  // stars
    const mx=Math.round(GW*.3),my=Math.round(GH*.36),mr=Math.round(GW*.11);  // the moon
    for(let y=-mr;y<=mr;y++)for(let gx=-mr;gx<=mr;gx++){const d=Math.hypot(gx,y);if(d>mr)continue;const t=B[(y+64)&3][(gx+64)&3]/16,lit=(gx+y)/(mr*2);
      P(mx+gx,my+y,d>mr-1?R.moon[1]:lit>.25&&t<lit?R.moon[1]:R.moon[2])}
    for(const[a,b,r]of[[-.3,-.2,.18],[.2,.25,.12],[.35,-.35,.09]])for(let y=-3;y<=3;y++)for(let gx=-3;gx<=3;gx++)if(Math.hypot(gx,y)<=r*mr)P(mx+Math.round(a*mr)+gx,my+Math.round(b*mr)+y,R.moon[1]);  // craters
    // the cathedral across the bay: a nave, two spired towers, a lit rose window
    const cx=Math.round(GW*.66),cb=hz,O=R.obsidian[1],O2=R.obsidian[2];
    const rect=(x0,y0,w,h,c)=>{for(let y=y0;y<y0+h;y++)for(let gx=x0;gx<x0+w;gx++)P(gx,y,c)};
    rect(cx-22,cb-18,44,18,O);for(let i=0;i<22;i++){rect(cx-22+i,cb-18-Math.round(i*.45),1,1,O);rect(cx+21-i,cb-18-Math.round(i*.45),1,1,O)}
    for(let i=0;i<=10;i++)rect(cx-i,cb-28+i,2*i+1,1,O);
    for(const tx of[cx-30,cx+22]){rect(tx,cb-40,9,40,O);rect(tx+1,cb-40,1,40,O2);for(let i=0;i<16;i++)rect(tx+4-Math.floor((16-i)/4),cb-56+i,2*Math.floor((16-i)/4)+1,1,O);rect(tx+4,cb-60,1,4,O2)}
    for(let y=-4;y<=4;y++)for(let gx=-4;gx<=4;gx++){const d=Math.hypot(gx,y);if(d>4.3)continue;P(cx+gx,cb-21+y,d<1.2?R.gold[5]:(gx*y)%2===0&&d<3.5?R.oxblood[4]:R.gold[3])}  // the rose window
    for(const wx of[-15,-9,9,15])rect(cx+wx,cb-10,2,5,R.gold[2]);
    for(let gx=0;gx<GW;gx++){if(gx%5<3)P(gx,hz,R.midnight[1])}  // the far shore line
    for(let y=hz+1;y<GH;y++){const w=Math.round(2+(y-hz)*.35);for(let gx=mx-w;gx<=mx+w;gx++)if(((gx+y*3)%9)<1)P(gx,y,(y+gx)%3?R.midnight[3]:R.moon[0])}  // the moon's path on the water
    for(let y=hz+1;y<hz+8;y++)for(let gx=cx-6;gx<=cx+6;gx++)if(((gx*3+y)%5)===0)P(gx,y,R.gold[2]);  // the window's glow on the water
    // the cliff the Envoy stands on, bottom left
    const cw=Math.round(GW*.46);for(let gx=0;gx<cw+6;gx++){const top=Math.round(GH*.82-Math.sin(gx/cw*2.2)*GH*.025+(gx>cw?(gx-cw)*(gx-cw)*.9:0));for(let y=top;y<GH;y++)P(gx,y,y===top?R.obsidian[3]:(gx*3+y)%11===0?R.obsidian[2]:R.obsidian[1])}  // a rocky ledge with a steep drop
    const E=Envoy.art(),es=Math.max(1,Math.floor(PX/2));x.imageSmoothingEnabled=false;x.drawImage(E,Math.round(GW*.06)*PX,Math.round(GH*.82)*PX-E.height*es+PX*4,E.width*es,E.height*es)}  // the Envoy, from behind, looking out at it
  function show(then){
    el=document.createElement('div');el.id='title';el.innerHTML='<canvas aria-hidden="true"></canvas><div class="tbox"><h1>Gothic Match R</h1><p class="sub">The Twelfth of August, 18xx</p><button class="btn" type="button" id="beginBtn">Begin</button><p class="tap">Turn the sound up</p></div>';
    document.body.appendChild(el);paint(el.querySelector('canvas'));
    try{Music.setTrack(MUS_VIGIL)}catch(e){}
    el.querySelector('#beginBtn').addEventListener('click',()=>{el.classList.add('out');setTimeout(()=>{el.remove();el=null;then&&then()},600)});
    addEventListener('resize',()=>{if(el)paint(el.querySelector('canvas'))})}
  return{show,get on(){return !!el}};
})();
