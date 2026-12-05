// Every foe: Skip (to 1 HP) then the bot plays on (Zabulon: again after each rise); report whether the fight ends.
const {chromium}=require('playwright');const PROF=process.argv[2]||'chain';
(async()=>{const b=await chromium.launch();
for(let f=1;f<=16;f++){const pg=await b.newPage({viewport:{width:393,height:736}});const errs=[];pg.on('pageerror',e=>errs.push(String(e.message).slice(0,140)));
  await pg.addInitScript({path:''+require('path').join(__dirname,'..','vclock.js')+''});await pg.addInitScript(`window.__PROF='${PROF}'`);
  await pg.goto('http://localhost:8765/?art=v2&noassist&noprelude&fight='+f);await pg.evaluate('__tick(80)');await pg.addScriptTag({url:'/tools/tests/balance_bot.js'});
  const acts={};let skipped=0,res='';
  for(let i=0;i<3000;i++){await pg.evaluate('__tick(6)');
    const a=await pg.evaluate(([sk,i])=>{if(state==='idle'){if(sk<(foe.key==='Zabulon'?3:1)&&foeHp>1&&(Math.random()<.05||i>300)){document.getElementById('testKill').click();return 'SKIP'}return __botAct()}return state},[skipped,i]);
    if(a==='SKIP')skipped++;  // Zabulon rises whole twice (rage, zabRises): a Skip after eachacts[a]=(acts[a]||0)+1;
    const st=await pg.evaluate(()=>state);if(st==='finale'||st==='over'){res=st;break}}
  const s=await pg.evaluate(()=>({st:state,foe:foe.key,hp,foeHp,arm:armDur.join('/'),err:(window.__err||'').split('\n')[0]}));
  console.log(f,JSON.stringify(s),res||'NOT ENDED',JSON.stringify(acts).slice(0,200),errs.slice(0,2));await pg.close()}
await b.close()})();
