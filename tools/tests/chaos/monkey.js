// Touch monkey: real time, phone viewport, CDP touches. node monkey.js <secondsPerRun> [urlSuffix...]
const {chromium}=require('playwright');
const SEC=+process.argv[2]||60;
const URLS=process.argv.slice(3).length?process.argv.slice(3):['?art=v2','?art=v2&notitle&from=1&hp=999','?art=v2&notitle&fight=16','?art=v2&notitle&fight=15','?art=v2&night','?art=v2&notitle&from=7&hp=999'];
const R=Math.random,pick=a=>a[Math.floor(R()*a.length)];
(async()=>{const b=await chromium.launch();
for(const u of URLS){const ctx=await b.newContext({viewport:{width:+(process.env.W||393),height:+(process.env.H||736)},hasTouch:true,isMobile:true,deviceScaleFactor:1});const pg=await ctx.newPage();
  const errs=[],cons=[];pg.on('pageerror',e=>errs.push(String(e.stack||e.message).split('\n').slice(0,3).join(' | ')));
  pg.on('console',m=>{if(m.type()==='error')cons.push(m.text().slice(0,160))});
  const cdp=await ctx.newCDPSession(pg);
  const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map((p,i)=>({x:p[0],y:p[1],id:p[2]??i}))});
  await pg.goto('http://localhost:8765/'+u+'&noassist&noprelude');await pg.waitForTimeout(1500);
  const snap=()=>pg.evaluate(()=>{try{return{st:state,ph:phase,hp,foeHp,money,fi,foe:foe&&foe.key,lock:locked,scene:document.body.className}}catch(e){return{err:String(e)}}}).catch(()=>({dead:1}));
  const t0=Date.now();let last=null,lastT=Date.now(),stuck=[],acts={},nan=[],keysSeen=new Set();
  while(Date.now()-t0<SEC*1000){
    const box=await pg.$eval('#c',e=>{const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height]}).catch(()=>[0,300,393,393]);
    const cell=box[2]/7,cx=c=>box[0]+cell*(c+.5),cy=r=>box[1]+cell*(r+.5);const x=R();let a;
    try{
    if(x<.33){a='swipe';const r=Math.floor(R()*7),c=Math.floor(R()*7),h=R()<.5,d=(1+Math.floor(R()*5))*(R()<.5?-1:1);
      const sx=cx(c),sy=cy(r),ex=h?sx+d*cell:sx,ey=h?sy:sy+d*cell;await touch('touchStart',[[sx,sy]]);const n=1+Math.floor(R()*6);
      for(let i=1;i<=n;i++){await touch('touchMove',[[sx+(ex-sx)*i/n,sy+(ey-sy)*i/n]]);if(R()<.5)await pg.waitForTimeout(16)}
      await touch(R()<.06?'touchCancel':'touchEnd',[]);}
    else if(x<.50){a='button';const bs=await pg.$$('button:visible, [data-act]:visible, .road:visible, canvas:visible');if(bs.length){const e=pick(bs);const bb=await e.boundingBox();if(bb){await touch('touchStart',[[bb.x+bb.width*R(),bb.y+bb.height*R()]]);await touch('touchEnd',[])}}}
    else if(x<.62){a='tap';const px=R()*393,py=R()*736;await touch('touchStart',[[px,py]]);await touch('touchEnd',[]);}
    else if(x<.67){a='dbl';const px=R()*393,py=R()*736;for(let i=0;i<3;i++){await touch('touchStart',[[px,py]]);await touch('touchEnd',[])}}
    else if(x<.72){a='multi';const p1=[cx(Math.floor(R()*7)),cy(Math.floor(R()*7)),0],p2=[cx(Math.floor(R()*7)),cy(Math.floor(R()*7)),1];await touch('touchStart',[p1]);await touch('touchStart',[p1,p2]);await touch('touchMove',[[p1[0]+cell,p1[1],0],[p2[0],p2[1]+cell,1]]);await touch('touchEnd',[R()<.5?p2:p1]);await touch('touchEnd',[]);}
    else if(x<.77){a='hold';const p=[cx(Math.floor(R()*7)),cy(Math.floor(R()*7))];await touch('touchStart',[p]);await pg.waitForTimeout(300+R()*2200);await touch('touchMove',[[p[0]+R()*80-40,p[1]+R()*80-40]]);await touch(R()<.3?'touchCancel':'touchEnd',[]);}
    else if(x<.79){a='hide';await pg.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});await pg.waitForTimeout(400+R()*1500);await pg.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))});}
    else if(x<.81){a='rotate';await pg.setViewportSize({width:736,height:393});await pg.waitForTimeout(300+R()*800);await pg.setViewportSize({width:393,height:736});}
    else if(x<.825){a='reload';await pg.reload();await pg.waitForTimeout(1200);}
    else if(x<.84){a='back';await pg.goBack().catch(()=>{});await pg.goForward().catch(()=>{});await pg.waitForTimeout(500)}
    else if(x<.97){a='bot';await pg.evaluate(()=>{if(typeof __botAct==='undefined'){const s=document.createElement('script');s.src='/tools/tests/balance_bot.js';document.body.appendChild(s);return}return __botAct()});if(R()<.6){a='skip';await pg.evaluate(()=>{const k=document.getElementById('testKill');if(k&&!k.hidden)k.click()})}}
    else {a='wait';await pg.waitForTimeout(200+R()*1800)}
    }catch(e){a+='!';}
    acts[a]=(acts[a]||0)+1;
    const s=await snap();keysSeen.add(s.foe);
    for(const k of['hp','foeHp','money'])if(s[k]!==undefined&&(typeof s[k]!=='number'||!isFinite(s[k])))nan.push(k+'='+s[k]+' @'+s.foe);
    const key=JSON.stringify([s.st,s.ph,s.hp,s.foeHp,s.scene]);
    if(key!==last){last=key;lastT=Date.now()}else if(!['idle','over','scene','map','title'].includes(s.st)&&Date.now()-lastT>12000){stuck.push(s);lastT=Date.now()}
  }
  const shot=''+require('os').tmpdir()+'/end_'+URLS.indexOf(u)+'.png';await pg.screenshot({path:shot}).catch(()=>{});
  console.log('\n=== '+u,'\n acts',JSON.stringify(acts),'\n foes seen',[...keysSeen].join(','),'\n final',JSON.stringify(await snap()));
  console.log(' pageerrors',errs.length,[...new Set(errs)].slice(0,6));console.log(' console errs',[...new Set(cons)].slice(0,5));console.log(' stuck',JSON.stringify(stuck.slice(0,3)),' nan',[...new Set(nan)].slice(0,5));
  await ctx.close()}
await b.close()})();
