// Silent, Sister Morwen's familiar: a crow. Pixel art drawn here (palette colours, outlined, moonlit on the right),
// shown on a fixed canvas that follows Morwen's shoulder. It perches and idles there (blinks, glances about, ruffles),
// flaps in a fluster whenever Morwen is struck, and when her Summon bar fills it flies down to your HP bar, rakes it,
// and carries the stolen life back to her shoulder. game.js calls Crow.tick(dt) every frame, Crow.fluster() from
// flinch(), and Crow.swoop(onStrike, onHome) from runFamiliar().
const Crow=(()=>{
  const K=1.5,W=40,H=34,FEET=[20,32];        // drawn on a 24x20 design grid scaled by K into a 36x30 art-pixel frame (about head-sized); FEET: where it stands
  const SHOULDER=[64,101],WHOLE_SH=[129,88];                    // Morwen's right shoulder (viewer's left), in body units (fig box is 200x170)
  const O=['#0a080c','#141018','#1f1a24','#2c2533','#3d3445','#544a5c'],M=['#0e1424','#1a2540','#2c3d63','#4a6290'];
  const EYE=RAMPS.violet[5],BEAK=['#2c2533','#544a5c','#6e7684'],INK=O[0];
  const cache={};
  // polygon / ellipse helpers on a small pixel grid
  const inPoly=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
  const inEll=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
  let red=false;  // Morwen in her danger state: Silent's eyes burn red
  // GPT's painted crow (Jamil 3 Dec; tools/art/import_vesper.py -> img/silent.png, 8 frames of W x H); ?classic = the code-drawn bird
  const SIMG=/[?&]classic/.test(location.search)?null:new Image(),SFR=['perch','blink','look','caw','flap1','flap2','fly1','fly2'];
  if(SIMG){SIMG.onload=()=>{for(const k in cache)delete cache[k];if(el){el._p=null;draw(pose)}};SIMG.src='img/silent.png?v=dev'}
  function frame(pose){const ck=pose+(red?'_r':'');if(cache[ck])return cache[ck];
    if(SIMG&&SIMG.complete&&SIMG.naturalWidth){const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
      x.drawImage(SIMG,Math.max(0,SFR.indexOf(pose))*W,0,W,H,0,0,W,H);
      if(red){const id=x.getImageData(0,0,W,H),d=id.data,E=parseInt(EYE.slice(1),16),R=parseInt(RAMPS.oxblood[5].slice(1),16);  // danger: the violet eye burns red
        for(let i=0;i<d.length;i+=4)if(((d[i]<<16)|(d[i+1]<<8)|d[i+2])===E){d[i]=R>>16;d[i+1]=(R>>8)&255;d[i+2]=R&255}x.putImageData(id,0,0)}
      return cache[ck]=c}
    const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),id=x.createImageData(W,H),d=id.data,px={};
    const P1=(X,Y,col)=>{if(X<0||Y<0||X>=W||Y>=H)return;px[Y*W+X]=col};
    const P=(x,y,col)=>{for(let Y=Math.floor(y*K);Y<Math.ceil((y+1)*K);Y++)for(let X=Math.floor(x*K);X<Math.ceil((x+1)*K);X++)P1(X,Y,col)};  // one design pixel
    const fill=(test,shade)=>{for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const u=(X+.5)/K,v=(Y+.5)/K;if(test(u,v))P1(X,Y,shade(u,v))}};
    const fly=pose.startsWith('fly'),up=pose==='flap1'||pose==='fly1',down=pose==='flap2'||pose==='fly2';
    const lit=(X,Y,cx,cy)=>(cx-X)*.5+(cy-Y)*.8;
    const body=fly?[12,11,7,3.2]:[12.5,11,4.6,5.4],head=fly?[5.5,9,2.9]:[pose==='look'?8.5:8,5,3];
    // far wing (behind the body), when the wings are open
    if(up)fill((X,Y)=>inPoly(X,Y,fly?[[11,9],[15,9],[19,1],[16,0]]:[[13,8],[16,8],[21,1],[18,0]]),()=>O[1]);
    if(down)fill((X,Y)=>inPoly(X,Y,fly?[[11,11],[15,11],[19,19],[16,19]]:[[13,10],[16,10],[22,15],[19,16]]),()=>O[1]);
    // tail: a long wedge, fanned in flight
    fill((X,Y)=>inPoly(X,Y,fly?[[17,10],[17,12.5],[23,14],[23,9]]:[[14,14],[16.5,13],[20,19.5],[16.5,19.5]]),(X,Y)=>(X+Y)%3?O[2]:O[1]);
    // legs and feet (tucked in flight)
    if(!fly){for(const lx of[11,13]){P(lx,16,BEAK[0]);P(lx,17,BEAK[0]);P(lx-1,18,BEAK[1]);P(lx,18,BEAK[1])}}
    // body
    fill((X,Y)=>inEll(X,Y,...body),(X,Y)=>{const l=lit(X,Y,body[0],body[1]);return l>2.8?O[5]:l>1?O[4]:l>-1.2?O[3]:O[2]});
    // folded wing, or the near wing open
    if(!up&&!down)fill((X,Y)=>inEll(X,Y,13.6,10.6,3.6,4.4),(X,Y)=>Y<8?M[2]:Y<9.5?M[1]:Math.floor(X*2+Y*2)%5===0?O[1]:O[3]);
    if(up)fill((X,Y)=>inPoly(X,Y,fly?[[9,10],[14,10],[15,0],[11,1]]:[[11,9],[15,9],[17,0],[13,0]]),(X,Y)=>X%2?O[3]:O[2]);
    if(down)fill((X,Y)=>inPoly(X,Y,fly?[[9,11],[14,11],[15,19],[11,18]]:[[11,10],[15,10],[19,17],[15,18]]),(X,Y)=>X%2?O[3]:O[2]);
    // head and beak (facing left), with a violet eye like her magic
    fill((X,Y)=>inEll(X,Y,head[0],head[1],head[2],head[2]),(X,Y)=>{const l=lit(X,Y,head[0],head[1]);return l>1.5?O[5]:l>-.5?O[4]:O[3]});
    const hx=Math.round(head[0]-head[2]),hy=Math.round(head[1]);
    P(hx,hy-1,BEAK[2]);P(hx-1,hy-1,BEAK[2]);P(hx-1,hy,BEAK[1]);P(hx-2,hy,BEAK[1]);P(hx,hy,BEAK[1]);P(hx-3,hy,BEAK[0]);
    if(pose==='caw'){P(hx-1,hy+1,BEAK[0]);P(hx-2,hy+1,BEAK[0]);P(hx,hy+1,BEAK[1])}
    const ex=Math.round(head[0])-1,ey=Math.round(head[1])-1;
    const EX=Math.floor(ex*K),EY=Math.floor(ey*K);if(pose==='blink'){P1(EX,EY+1,O[0]);P1(EX+1,EY+1,O[0])}else{const ec=red?RAMPS.oxblood[5]:EYE;P1(EX,EY,red?RAMPS.skin[6]:RAMPS.moon[3]);P1(EX+1,EY,ec);P1(EX,EY+1,ec);P1(EX+1,EY+1,O[0])}
    P(Math.round(head[0])+1,Math.round(head[1])-head[2]+1,M[2]);   // sheen on the crown
    // write pixels, then a dark outline and a moonlit rim on the right
    const on=k=>px[k]!==undefined;
    for(const k in px){const v=parseInt(px[k].slice(1),16),i=k*4;d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255;d[i+3]=255}
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const k=Y*W+X;if(on(k))continue;
      const nb=(X>0&&on(k-1))||(X<W-1&&on(k+1))||(Y>0&&on(k-W))||(Y<H-1&&on(k+W));
      if(nb){const rim=X>0&&on(k-1)&&!(X<W-1&&on(k+1));const v=parseInt((rim?M[3]:INK).slice(1),16),i=k*4;d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255;d[i+3]=rim?200:255}}
    x.putImageData(id,0,0);return cache[ck]=c}

  let el=null,mode='hidden',pose='perch',t=0,poseT=0,flT=0,idleT=2,path=null,pos=null,scale=2,cb=null;
  function ensure(){if(el)return;el=document.createElement('canvas');el.id='crow';el.width=W;el.height=H;el.setAttribute('aria-hidden','true');document.body.appendChild(el)}
  let rc=null,rcT=-1e9;  // the figure's rect, re-measured a few times a second (not every frame: that forced a layout each frame)
  function shoulder(){const now=performance.now();if(!rc||now-rcT>250||mode==='fly'){const f=document.querySelector('#foe .fig');if(!f)return null;rc=f.getBoundingClientRect();rcT=now}const r=rc;if(!r.width)return null;
    scale=r.width/180;  // one art pixel of the enemy
    const S=typeof Pose!=="undefined"&&Pose.whole?WHOLE_SH:SHOULDER;  // whole painted frames: her empty (image-right) shoulder; the dagger is in her left hand
    return[r.left+r.width*S[0]/200,r.top+r.height*S[1]/170]}
  function place(x,y){if(!el)return;const s=scale,X=Math.round((x-FEET[0]*s)/s)*s,Y=Math.round((y-FEET[1]*s)/s)*s;  // whole art-pixel steps
    if(el._s!==s){el._s=s;el.style.width=W*s+'px';el.style.height=H*s+'px'}const tf=`translate(${X}px,${Y}px)`;if(el._tf!==tf){el._tf=tf;el.style.transform=tf}}  // write only on change
  let flip=false;  // facing right (flying home): a mirrored copy drawn on the canvas, never a CSS flip
  function draw(p){const key=p+(flip?'_m':'')+(red?'_r':'');pose=p;if(!el||el._p===key)return;el._p=key;const x=el.getContext('2d');x.clearRect(0,0,W,H);
    if(flip){x.save();x.translate(W,0);x.scale(-1,1);x.drawImage(frame(p),0,0);x.restore()}else x.drawImage(frame(p),0,0)}
  const active=()=>typeof foe!=='undefined'&&foe&&foe.familiar;
  function tick(dt){
    if(!active()){if(el)el.style.display='none';mode='hidden';return}
    ensure();el.style.display='';t+=dt;red=foeHp>0&&foeHp<foe.hp*DANGER;
    const down=document.getElementById('foe').classList.contains('down');
    if(down&&mode!=='gone'&&mode!=='fly'){mode='gone';const s=shoulder()||[innerWidth/2,0];path={from:s,to:[s[0]-60,-80],ctl:[s[0]-20,s[1]-120],t:0,dur:1.1,after:null}}
    if(!down&&mode==='gone')mode='perch';
    if(mode==='hidden')mode='perch';
    if(mode==='perch'||mode==='fluster'){const s=shoulder();if(!s)return;let hop=0;
      if(mode==='fluster'){flT-=dt;draw(Math.floor(t*14)%2?'flap1':'flap2');hop=-Math.round(Math.abs(Math.sin(t*14))*2)*scale;if(flT<=0)mode='perch'}
      else{idleT-=dt;poseT-=dt;
        if(poseT<=0)draw('perch');  // (cheap: draw() skips an unchanged frame)
        if(idleT<=0){const r=Math.random();draw(r<.45?'blink':r<.8?'look':'caw');poseT=r<.45?.14:.6;idleT=1.6+Math.random()*3.5}}
      place(s[0],s[1]+hop);return}
    if(mode==='fly'||mode==='gone'){if(!path)return;path.t+=dt;const k=Math.min(1,path.t/path.dur),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,
        a=path.from,b=path.to,c=path.ctl,u=1-e,x=u*u*a[0]+2*u*e*c[0]+e*e*b[0],y=u*u*a[1]+2*u*e*c[1]+e*e*b[1];
      flip=b[0]>a[0];draw(Math.floor(t*12)%2?'fly1':'fly2');place(x,y);
      if(k>=1){const f=path.after;path=null;if(mode==='gone'){el.style.display='none';return}if(f)f()}}
    if(mode==='rake'){flT-=dt;draw(Math.floor(t*16)%2?'flap1':'flap2');if(flT<=0&&cb){const f=cb;cb=null;f()}}
  }
  function fluster(){if(mode==='perch'||mode==='fluster'){mode='fluster';flT=.85}}
  // fly to your HP bar (onStrike when it arrives and rakes), then back to her shoulder (onHome)
  function swoop(onStrike,onHome){ensure();const s=shoulder()||[innerWidth/2,innerHeight/3],hb=document.getElementById('vbMe').getBoundingClientRect(),
      tgt=[hb.right+W*scale*.42,hb.top+hb.height*.45];  // hovering just right of the bar, beak to it
    mode='fly';path={from:s,to:tgt,ctl:[(s[0]+tgt[0])/2,s[1]-60],t:0,dur:1.0,after:()=>{mode='rake';flT=.45;cb=()=>{onStrike&&onStrike();
      const back=shoulder()||s;mode='fly';path={from:tgt,to:back,ctl:[(tgt[0]+back[0])/2+30,Math.min(tgt[1],back[1])-90],t:0,dur:.9,after:()=>{mode='perch';flip=false;draw('perch');onHome&&onHome()}}}}}}
  // a slingshot stone aimed at it (Jamil 2 Dec): a quick hop up and aside as the stone arrives, a few flaps, then home; the stone flies on
  function dodge(x,y,delay){if(!el||(mode!=='perch'&&mode!=='fluster'))return;const r=el.getBoundingClientRect(),m=scale*3;
    if(x<r.left-m||x>r.right+m||y<r.top-m||y>r.bottom+m)return;
    setTimeout(()=>{if(mode!=='perch'&&mode!=='fluster')return;const s=shoulder();if(!s)return;const cx=(r.left+r.right)/2,dir=x<=cx?1:-1,
        to=[s[0]+dir*W*scale*.7,s[1]-H*scale*.8];
      mode='fly';path={from:s,to,ctl:[(s[0]+to[0])/2,to[1]-10*scale],t:0,dur:.22,after:()=>{mode='rake';flT=.5;cb=()=>{
        const back=shoulder()||s;mode='fly';path={from:to,to:back,ctl:[(to[0]+back[0])/2,to[1]-6*scale],t:0,dur:.45,after:()=>{mode='perch';flip=false;draw('perch')}}}}}},Math.max(0,delay||0))}
  return{tick,fluster,swoop,frame,dodge,get busy(){return mode==='fly'||mode==='rake'}};
})();
