// Release smoke test (5 Dec, pre-v1): run before every release; exits 1 on any failure.
//  1. every foe: Skip to 1 HP, the bot finishes the fight (chaos/skipkill.js): each must end, no page errors
//  2. one whole journey by the bot (chaos/journey.js 1): no page errors, never stuck
//  3. with `full`: junk in every save key (chaos/corrupt.js quick, ~8 min): nothing breaks
// Usage (repo root): node tools/tests/smoke.js [full]   Serves the repo on :8765 itself if nothing is there.
const {spawnSync,spawn}=require('child_process'),path=require('path'),http=require('http');
const ROOT=path.resolve(__dirname,'..','..'),CH=path.join(__dirname,'chaos');
const up=()=>new Promise(r=>http.get('http://localhost:8765/',x=>{x.resume();r(true)}).on('error',()=>r(false)));
const run=(f,args)=>{const o=spawnSync('node',[path.join(CH,f),...args],{cwd:CH,encoding:'utf8',timeout:15*60e3});return (o.stdout||'')+(o.stderr||'')};
(async()=>{let srv=null;if(!await up()){srv=spawn('python3',['-m','http.server','8765'],{cwd:ROOT,stdio:'ignore'});await new Promise(r=>setTimeout(r,1500))}
  const fails=[];
  console.log('1/3 every foe ...');const k=run('skipkill.js',[]).trim().split('\n').filter(l=>/^\d+ /.test(l));
  if(k.length<16)fails.push('skipkill: only '+k.length+' foes ran');
  for(const l of k)if(/NOT ENDED/.test(l)||!/\[\]$/.test(l))fails.push('foe '+l.slice(0,220));
  console.log('2/3 one journey ...');const j=run('journey.js',['1']);
  const e=(j.match(/ errors (.*)/)||[])[1],s=(j.match(/ stuck (.*)/)||[])[1];
  if(e!=='[]')fails.push('journey errors '+e);if(s!=='[]')fails.push('journey stuck '+s);
  if(process.argv[2]==='full'){console.log('3/3 corrupt saves (~8 min) ...');const c=run('corrupt.js',['quick']);if(!/done 0\s*$/.test(c))fails.push('corrupt: '+c.slice(-400))}
  else console.log('3/3 skipped (add `full` for the corrupt-save pass)');
  if(srv)srv.kill();
  console.log(fails.length?'FAIL\n'+fails.join('\n'):'PASS');process.exit(fails.length?1:0)})();
