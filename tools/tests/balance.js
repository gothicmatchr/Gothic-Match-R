// Balance simulator: a greedy bot plays full battles on a virtual clock and reports how hard each enemy is.
// Usage: node tools/tests/balance.js [battlesPerEnemy=4]; OUT=balance.csv writes a full CSV export; ASSIST=1 leaves the secret assist on.
const fs=require('fs'),os=require('os'),path=require('path'),{pathToFileURL}=require('url'),{chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..','..'),N=+process.argv[2]||4,BOT=process.env.BOT||'greedy',BASE_SEED=+process.env.SEED||1;
const CSV_FIELDS=[['foe','foe'],['result','res'],['botProfile','botProfile'],['baseSeed','baseSeed'],['seed','seed'],['battleIndex','battleIndex'],['battlesPerEnemy','battlesPerEnemy'],
  ['playerTurns','pt'],['enemyTurns','et'],['damageTaken','taken'],['averageHit','avgHit'],['maxHit','maxHit'],['hitValues','hits'],['falls','falls'],['minimumHP','minHp'],
  ['foeHealing','foeHeal'],['crushes','crush'],['goldEarned','gold'],['familiarUses','fam'],['maxChain','chains'],['error','err'],['battleReport','report']];
// KEEP=1: each foe faced with the story keepsakes a sound run could hold by then (best case; foes with none are skipped).
// Varro road taken (pistols), both of Dask's, a third slot after a sound Aisling.
const KEEP_ROUTE={August:['pistols'],Oren:['pistols'],Dask:['pistols'],Miguel:['coif','gauche'],August2:['coif','gauche'],Lorcan:['coif','gauche'],
  Gang:['coif','gauche'],Isolde:['coif','gauche'],Aisling:['coif','gauche'],August3:['coif','gauche','pistols'],Zabulon:['coif','gauche','pistols']};
const dst=fs.mkdtempSync(path.join(os.tmpdir(),'gs_bal_'));
for(const n of['index.html','js','css','fonts','audio'])fs.cpSync(path.join(ROOT,n),path.join(dst,n),{recursive:true});
fs.copyFileSync(path.join(__dirname,'balance_bot.js'),path.join(dst,'js','balance_bot.js'));
const ix=path.join(dst,'index.html');fs.writeFileSync(ix,fs.readFileSync(ix,'utf8').replace('<script src="js/game.js?v=dev"></script>','<script src="js/game.js?v=dev"></script>\n<script src="js/balance_bot.js"></script>'));
(async()=>{const b=await chromium.launch();const rows=[];
  const FOE=process.env.FOE!==undefined?+process.env.FOE:-1;
  const NF=+process.env.NF||12;for(let fi=0;fi<NF;fi++)if(FOE<0||FOE===fi)for(let k=0;k<N;k++){const seed=BASE_SEED*1000+fi*37+k,pg=await b.newPage({viewport:{width:393,height:780}});
    await pg.addInitScript({path:path.join(__dirname,'vclock.js')});await pg.addInitScript(`window.__PROF=${JSON.stringify(BOT)};${process.env.FD?'window.__FD='+process.env.FD+';':''}{let a=${seed};Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}`);if(process.env.STEAL)await pg.addInitScript(`window.__STEAL=${+process.env.STEAL}`);await pg.goto(pathToFileURL(ix).href+'?noprelude'+(process.env.ASSIST?'':'&noassist')+'&fight='+(fi+1));
    if(process.env.KEEP){const k=await pg.evaluate(()=>foe.key),eq=KEEP_ROUTE[k]||[];if(!eq.length){await pg.close();continue}await pg.evaluate(eq=>{Prog.p.owned=eq.slice();Prog.p.equipped=eq.slice()},eq)}
    await pg.evaluate(f=>{window.__tick(20);fi=0;if(window.__STEAL!==undefined)FOES.find(f=>f.key==='Morwen').steal=window.__STEAL;battle();Object.assign(__bal,{pt:0,et:0,falls:0,minHp:100,taken:0,foeHeal:0,maxHit:0,hits:[],gold0:money})},fi);
    let res='timeout';for(let s=0;s<6000;s++){await pg.evaluate(()=>{__tick(8);__botAct()});
      const st=await pg.evaluate(()=>state);if(st==='over'||st==='finale'){res=await pg.evaluate(()=>hp<=0?'LOSE':'win '+(stripped?4:armDur.filter(d=>d<=0).length)+'/4 armour'+(stashUsed?' +spare':''));break}}
    const r=await pg.evaluate(()=>({...__bal,gold:money-__bal.gold0,hits:__bal.hits.slice(),avgHit:__bal.hits.length?Math.round(__bal.hits.reduce((a,b)=>a+b,0)/__bal.hits.length):0,err:window.__err||''}));
    const report=await pg.evaluate(()=>Stat.report());if(process.env.REPORT)console.log(report+'\n');  // REPORT=1: print each battle's report
    rows.push({foe:await pg.evaluate(()=>foe.key),res,botProfile:BOT,baseSeed:BASE_SEED,seed,battleIndex:k+1,battlesPerEnemy:N,...r,report});await pg.close()}
  await b.close();fs.rmSync(dst,{recursive:true,force:true});
  for(const r of rows)console.log(`${r.foe.padEnd(7)} ${r.res.padEnd(16)} myTurns ${String(r.pt).padStart(3)} foeTurns ${String(r.et).padStart(3)} dmgTaken ${String(r.taken).padStart(4)} avgHit ${String(r.avgHit).padStart(3)} maxHit ${String(r.maxHit).padStart(3)} falls ${r.falls} minHp ${r.minHp} foeHealed ${r.foeHeal} crush ${r.crush||0} gold ${r.gold} familiar ${r.fam||0} chainMax ${r.chains||0}${r.err?' ERR '+r.err.slice(0,200):''}`);
  if(process.env.OUT){const out=path.resolve(process.cwd(),process.env.OUT),csvCell=v=>'"'+String(Array.isArray(v)?JSON.stringify(v):v??'').replace(/"/g,'""')+'"';
    fs.writeFileSync(out,'\uFEFF'+[CSV_FIELDS.map(([name])=>name),...rows.map(r=>CSV_FIELDS.map(([,key])=>r[key]))].map(row=>row.map(csvCell).join(',')).join('\r\n')+'\r\n','utf8');console.log(`CSV written to ${out}`)}})();
