// Corrupted saves: each key gets junk once, then load, tap through buttons. `node corrupt.js quick` = 4 junk kinds (smoke test).
// Failures print as they happen; the last line is "done <failures>".
const {chromium}=require('playwright');
const KEYS="art best fight gold music night nightbest progress run satchel sfxset story taught v3 vol2 vol3 ver errors".split(' ');
const JUNK=['{','null','[]','"x"','1e309','-5','{"a":1}','[null,null,null]','{"owned":null,"equipped":"x","wins":5}','{"order":[99,-1],"next":"x","journal":7,"papers":"x"}','true','{"grid":"x","hp":"x"}'];
if(process.argv[2]==='quick')JUNK.splice(0,JUNK.length,'{','null','"x"','{"owned":null,"equipped":"x","wins":5}');
const U='http://localhost:8765/?art=v2&noassist';
(async()=>{const b=await chromium.launch();const res=[];
for(const k of KEYS)for(const j of JUNK){const ctx=await b.newContext({viewport:{width:393,height:736},hasTouch:true});const pg=await ctx.newPage();
  const errs=[];pg.on('pageerror',e=>errs.push(String(e.message).split('\n')[0]));
  await pg.addInitScript(([k,j])=>{if(!sessionStorage.done){localStorage.setItem('gothicmatchr-'+k,j);sessionStorage.done=1}},[k,j]);
  try{await pg.goto(U);await pg.waitForTimeout(800);
    for(let i=0;i<6;i++){const bs=await pg.$$('button:visible');if(!bs.length)break;try{await bs[i%bs.length].click({timeout:500})}catch(e){}await pg.waitForTimeout(350)}
  }catch(e){errs.push('X '+String(e).slice(0,80))}
  const st=await pg.evaluate("typeof state!=='undefined'?state:'?'").catch(()=>'?');
  if(errs.length){const r=[k,j,st,[...new Set(errs)].slice(0,3)];res.push(r);console.log(JSON.stringify(r))}await ctx.close()}
console.log('done',res.length);await b.close()})();
