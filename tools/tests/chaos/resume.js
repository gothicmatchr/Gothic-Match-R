// Fast-clock journey: bot plays every fight, clicks through scenes/maps/interludes/merchant at random. node journey.js <runs> [prof] [extra]
const {chromium}=require('playwright');const fs=require('fs');
const RUNS=+process.argv[2]||2,PROF=process.argv[3]||'greedy',EXTRA=process.argv[4]||'';
(async()=>{const b=await chromium.launch();
for(let run=0;run<RUNS;run++){const pg=await b.newPage({viewport:{width:393,height:736}});
  const errs=[];pg.on('pageerror',e=>errs.push(String(e.stack||e.message).split('\n').slice(0,3).join(' | ')));
  await pg.addInitScript({path:''+require('path').join(__dirname,'..','vclock.js')+''});
  await pg.addInitScript(`window.__PROF='${PROF}'`);
  await pg.goto('http://localhost:8765/?art=v2'+EXTRA);let reloads=0,resumed=0,moneyLog=[];
  const boot=async()=>{await pg.evaluate('__tick(80)');await pg.addScriptTag({url:'/tools/tests/balance_bot.js'});const b=await pg.$('#beginBtn');if(b){await pg.evaluate(()=>{document.getElementById('beginBtn').click()});resumed++}await pg.evaluate('__tick(40)')};
  await boot();
  const foes=[],acts={},stuck=[];let last='',same=0,papers=0;
  for(let step=0;step<20000;step++){
    if(Math.random()<.004){const m0=await pg.evaluate(()=>({m:money,at:Prog.at(),foe:foe&&foe.key,st:state}));await pg.reload();reloads++;await boot();const m1=await pg.evaluate(()=>({m:money,at:Prog.at(),foe:foe&&foe.key,st:state}));if(m1.m>m0.m)moneyLog.push([m0,m1]);continue}
    await pg.evaluate('__tick(8)');
    const s=await pg.evaluate(()=>({st:state,ph:phase,foe:foe&&foe.key,hp,foeHp,body:document.body.className,err:window.__err||''}));
    if(s.err){errs.push('caught '+s.err.split('\n').slice(0,3).join(' | '));await pg.evaluate('window.__err=""')}
    if(foes[foes.length-1]!==s.foe)foes.push(s.foe);
    let a;
    if(s.st==='idle'&&!s.body.includes('scening'))a=await pg.evaluate(()=>{if(Math.random()<.02){const k=document.getElementById('testKill');if(k)k.click()}return __botAct()});
    else a=await pg.evaluate(()=>{const vis=e=>e.getClientRects().length&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).opacity>.05&&!e.disabled&&getComputedStyle(e).visibility!=='hidden';
      const bs=[...document.querySelectorAll('button,.road,[data-act],.scene,.choice')].filter(vis).filter(e=>!e.closest('#gauges')&&!['testKill','optBtn','musicBtn','logBtn','journalBtn','storyBtn','merchBtn'].includes(e.id)&&!/anew|nightend/.test(e.dataset.act||''));
      if(state==='intro'){const f=document.querySelector('#over [data-act=fight]');(f||document.getElementById('over')).click();return 'intro'}if(document.body.classList.contains('scening')){const r=[...document.querySelectorAll('#sceneBox button[data-i]')].filter(vis);if(r.length){r[Math.floor(Math.random()*r.length)].click();return 'reply'}const sb=document.getElementById('sceneBox');if(sb){sb.click();return 'scenetap'}}if(!bs.length)return 'none';const e=bs[Math.floor(Math.random()*bs.length)];e.click();return 'click:'+(e.dataset.act||e.className||e.textContent).slice(0,20)});
    acts[a]=(acts[a]||0)+1;
    const key=JSON.stringify([s.st,s.ph,s.hp,s.foeHp,s.body,s.foe]);if(key===last){if(++same>400){stuck.push(s);same=0}}else{same=0;last=key}
    if(s.foe==='Zabulon'&&s.st==='over')break;
  }
  const fin=await pg.evaluate(()=>({st:state,foe:foe&&foe.key,run:JSON.parse(localStorage.getItem('gothicmatchr-run')||'null')}));
  console.log('\nrun',run,PROF,'foes',foes.join('>'));console.log(' errors',[...new Set(errs)].slice(0,8));console.log(' stuck',JSON.stringify(stuck.slice(0,3)));
  console.log(' reloads',reloads,'resumed',resumed,'gold gained on reload',JSON.stringify(moneyLog.slice(0,4)));console.log(' papers',fin.run&&fin.run.papers&&Object.keys(fin.run.papers).length,'final',fin.st,fin.foe);
  console.log(' acts',JSON.stringify(Object.fromEntries(Object.entries(acts).sort((a,b)=>b[1]-a[1]).slice(0,14))));
  await pg.close()}
await b.close()})();
