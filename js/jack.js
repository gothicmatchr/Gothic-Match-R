// Poor Jack's extras: Mutt the stray dog (his summon), the vial of gutter-water he throws, and the poison icon.
// Pixel art drawn here in palette colours with a dark outline (like crow.js), shown on fixed canvases that move in whole
// art-pixel steps of Jack's own pixel size. game.js calls Mutt.run(onBite,onDone) from runMutt(), Vial.toss(from,to,onHit)
// from throwVial(), and uses Vial.icon for the poison badge.
const JackArt=(()=>{
  const L=RAMPS.leather,B=RAMPS.bone,O=RAMPS.obsidian,V=RAMPS.verdigris,INK=O[0];
  const inPoly=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)c=!c}return c};
  const inEll=(x,y,cx,cy,rx,ry)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1;
  // draw a W x H sprite from a painter fn(P1,fill) and outline it; returns a canvas
  // K: design-grid scale (Mutt is drawn on his 34x24 design grid at x1.5 so he is bigger but keeps Jack's pixel size)
  function sprite(DW,DH,paint,K=1){const W=Math.round(DW*K),H=Math.round(DH*K),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),id=x.createImageData(W,H),d=id.data,px={};
    const P1=(X,Y,col)=>{if(X<0||Y<0||X>=W||Y>=H)return;px[Y*W+X]=col};
    const P=(X,Y,col)=>{for(let y=Math.floor(Y*K);y<Math.ceil((Y+1)*K);y++)for(let x2=Math.floor(X*K);x2<Math.ceil((X+1)*K);x2++)P1(x2,y,col)};
    const fill=(test,shade)=>{for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const u=(X+.5)/K,v=(Y+.5)/K;if(test(u,v)){const col=shade(Math.floor(u),Math.floor(v));if(col)P1(X,Y,col)}}};
    paint(P,fill);const on=k=>px[k]!==undefined;
    for(const k in px){const v=parseInt(px[k].slice(1),16),i=k*4;d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255;d[i+3]=255}
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const k=Y*W+X;if(on(k))continue;if((X>0&&on(k-1))||(X<W-1&&on(k+1))||(Y>0&&on(k-W))||(Y<H-1&&on(k+W))){const i=k*4;d[i]=5;d[i+1]=4;d[i+2]=7;d[i+3]=255}}
    x.putImageData(id,0,0);return c}
  // Mutt: a scruffy, rib-thin mongrel facing left. Poses: stand, run1, run2, leap, bite
  const dogCache={},MK=1.5;
  // Gemini's Mutt (img/mutt.png: stand, run1, run2, leap, bite, 51x36 each; tools/art/import_extras.py); ?classic = code-drawn
  const MI=/[?&]classic/.test(location.search)?null:Object.assign(new Image(),{src:'img/mutt.png?v=dev'}),POSES=['stand','run1','run2','leap','bite'];
  function dog(pose){if(MI&&MI.complete&&MI.naturalWidth&&POSES.includes(pose)){const k='i'+pose;if(!dogCache[k]){const c=document.createElement('canvas');c.width=51;c.height=36;
      c.getContext('2d').drawImage(MI,POSES.indexOf(pose)*51,0,51,36,0,0,51,36);dogCache[k]=c}return dogCache[k]}
    if(dogCache[pose])return dogCache[pose];
    const air=pose==='leap'||pose==='bite',oy=air?-3:0;
    return dogCache[pose]=sprite(34,24,(P,fill)=>{
      const fur=(X,Y,cx,cy)=>{const l=(cx-X)*.25+(cy-Y)*.5;return l>1.2?L[4]:l>-.4?L[3]:L[2]};
      // tail (scruffy, up)
      fill((X,Y)=>inPoly(X,Y,[[24,10+oy],[26,8+oy],[31,3+oy],[32,5+oy],[27,11+oy]]),(X,Y)=>(X+Y)%3?L[3]:L[2]);
      // legs: thin, knobbly
      const legs=pose==='run1'?[[10,-3],[13,-1],[22,2],[25,3]]:pose==='run2'?[[11,1],[14,2],[21,-2],[23,-1]]:air?[[8,-4],[11,-4],[24,4],[27,4]]:[[10,0],[13,0],[22,0],[25,0]];
      for(const[lx,sw]of legs){for(let Y=14+oy;Y<=21+oy;Y++){const k=(Y-14-oy)/7,X=Math.round(lx+sw*k);P(X,Y,L[2]);P(X+1,Y,Y>19+oy?L[1]:L[3])}P(Math.round(lx+sw)-1,21+oy,L[1])}
      // body: lean, ribs showing, a pale patch
      fill((X,Y)=>inEll(X,Y,17,11+oy,8.5,4.2),(X,Y)=>{if(X>=13&&X<=19&&Y>=11+oy&&Y<=13+oy&&X%2===0)return L[1];if(inEll(X+.5,Y+.5,20,9.5+oy,3,2))return B[1];return fur(X,Y,17,11+oy)});
      // neck and head, snout to the left
      fill((X,Y)=>inPoly(X,Y,[[9,8+oy],[12,6+oy],[13,12+oy],[10,13+oy]]),(X,Y)=>fur(X,Y,11,9+oy));
      fill((X,Y)=>inEll(X,Y,8,7+oy,3.6,3.2),(X,Y)=>fur(X,Y,8,7+oy));
      const jaw=pose==='bite'?2:0;
      fill((X,Y)=>inPoly(X,Y,[[5,6+oy],[1,7+oy],[1,9+oy],[5,9+oy]]),(X,Y)=>Y<7+oy?L[4]:L[3]);                   // muzzle
      fill((X,Y)=>inPoly(X,Y,[[5,9+oy+jaw*.5],[2,10+oy+jaw],[2,11+oy+jaw],[6,10+oy]]),()=>L[2]);                 // lower jaw
      if(jaw){P(2,9+oy,B[3]);P(3,9+oy,B[3]);P(2,10+oy,RAMPS.oxblood[1]);P(3,10+oy,RAMPS.oxblood[1])}                         // teeth, open mouth
      P(0,7+oy,O[0]);P(1,7+oy,O[0]);                                                                             // nose
      P(7,6+oy,B[3]);P(6,6+oy,O[0]);                                                                        // eye
      fill((X,Y)=>inPoly(X,Y,[[8,4+oy],[10,0+oy],[11,4+oy]]),()=>L[2]);                                           // the ear that stands
      fill((X,Y)=>inPoly(X,Y,[[9,4+oy],[13,5+oy],[12,8+oy]]),()=>L[1]);                                           // the ear that flops
    },MK)}
  // the vial of gutter-water: cork, glass neck, a bulb of murky green-brown liquid
  const vialCache={};
  function vial(flip){const k=flip?1:0;if(vialCache[k])return vialCache[k];
    return vialCache[k]=sprite(9,13,(P,fill)=>{const Y=y=>flip?12-y:y;
      for(let x=3;x<=5;x++){P(x,Y(1),L[3]);P(x,Y(2),L[2])}                                                      // cork
      for(let y=3;y<=5;y++){P(3,Y(y),B[2]);P(4,Y(y),B[3]);P(5,Y(y),B[1])}                                       // neck
      fill((X,Yy)=>inEll(X,flip?12-Yy+1:Yy,4.5,8.5,3.6,3.4),(X,Yy)=>{const yy=flip?12-Yy:Yy;return yy<7?B[2]:(X+yy)%4===0?V[2]:yy>9?V[0]:V[1]});
      P(2,Y(7),RAMPS.gold[6])})}
  return{dog,vial,icon:()=>vial(false).toDataURL()};
})();

const Mutt=(()=>{
  const W=51,H=36,FEET=[24,33];let el=null,path=null,scale=2,flip=false,t=0,mode='off',cb=null;  // 34x24 design grid at x1.5
  function ensure(){if(el)return;el=document.createElement('canvas');el.id='mutt';el.width=W;el.height=H;el.setAttribute('aria-hidden','true');el.style.display='none';document.body.appendChild(el)}
  function sc(){const f=document.querySelector('#foe .fig');const r=f&&f.getBoundingClientRect();scale=r&&r.width?r.width/180:2}
  function place(x,y){const s=scale,X=Math.round((x-FEET[0]*s)/s)*s,Y=Math.round((y-FEET[1]*s)/s)*s;if(el._s!==s){el._s=s;el.style.width=W*s+'px';el.style.height=H*s+'px'}const tf=`translate(${X}px,${Y}px)`;if(el._tf!==tf){el._tf=tf;el.style.transform=tf}}
  function draw(p){const key=p+(flip?'m':'');if(el._p===key)return;el._p=key;const x=el.getContext('2d');x.clearRect(0,0,W,H);
    if(flip){x.save();x.translate(W,0);x.scale(-1,1);x.drawImage(JackArt.dog(p),0,0);x.restore()}else x.drawImage(JackArt.dog(p),0,0)}
  // legs: list of {to:[x,y], dur, pose:'run'|'leap'|'bite'|'stand', hop}
  function go(legs,done){mode='on';path={legs,i:0,t:0,from:null,done}}
  function tick(dt){if(mode!=='on'||!path)return;t+=dt;const L=path.legs[path.i];if(!path.from)path.from=path.cur||L.from;path.t+=dt;
    const k=Math.min(1,path.t/L.dur),a=path.from,b=L.to,x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k-(L.hop||0)*Math.sin(Math.PI*k);
    flip=b[0]>a[0]+1;draw(L.pose==='run'?(Math.floor(t*12)%2?'run1':'run2'):L.pose);place(x,y);
    if(L.at&&!L.fired){L.fired=true;L.at()}
    if(k>=1){path.cur=b;path.i++;path.t=0;path.from=null;if(path.i>=path.legs.length){const d=path.done;path=null;mode='off';el.style.display='none';d&&d()}}}
  function run(onBite,onDone){ensure();sc();el.style.display='';const st=document.getElementById('stage').getBoundingClientRect(),hb=document.getElementById('vbMe').getBoundingClientRect();
    const floor=st.bottom-4,start=[st.right+W*scale,floor],edge=[st.left+W*scale*.9,floor],bite=[hb.right+W*scale*.45,hb.top+hb.height*.35];
    go([{from:start,to:edge,dur:.85,pose:'run'},{to:bite,dur:.32,pose:'leap',hop:30},{to:bite,dur:.42,pose:'bite',at:onBite},
        {to:edge,dur:.34,pose:'leap',hop:24},{to:[st.right+W*scale,floor],dur:.8,pose:'run'}],onDone)}
  return{run,tick,frame:p=>JackArt.dog(p||'stand'),get busy(){return mode==='on'}};
})();

const Vial=(()=>{
  let el=null,fl=null;
  function toss(from,to,onHit){if(!el){el=document.createElement('canvas');el.id='vialfly';el.setAttribute('aria-hidden','true');document.body.appendChild(el)}
    const sp=typeof spOk==='function'&&spOk(),W=sp?SPW:9,H=sp?SPH:13;el.width=W;el.height=H;  // GPT's tumbling vial (spell row 15) at the board's pixel size, else Jack's own
    const f=document.querySelector('#foe .fig'),r=f&&f.getBoundingClientRect(),s=sp?cell/30:r&&r.width?r.width/180:2;el.style.width=W*s+'px';el.style.height=H*s+'px';el.style.display='';
    fl={from,to,t:0,dur:.75,s,onHit,sp,W,H}}
  function tick(dt){if(!fl)return;fl.t+=dt;const k=Math.min(1,fl.t/fl.dur),x=fl.from[0]+(fl.to[0]-fl.from[0])*k,y=fl.from[1]+(fl.to[1]-fl.from[1])*k-120*Math.sin(Math.PI*k),s=fl.s;
    const c=el.getContext('2d');c.clearRect(0,0,fl.W,fl.H);if(fl.sp)c.drawImage(SPS,(Math.floor(fl.t*12)%6)*SPW,15*SPH,SPW,SPH,0,0,SPW,SPH);else c.drawImage(JackArt.vial(Math.floor(fl.t*8)%2===1),0,0);   // tumbling end over end
    el.style.transform=`translate(${Math.round((x-fl.W/2*s)/s)*s}px,${Math.round((y-fl.H/2*s)/s)*s}px)`;
    if(k>=1){const h=fl.onHit;fl=null;el.style.display='none';h&&h()}}
  return{toss,tick,get busy(){return!!fl}};
})();
