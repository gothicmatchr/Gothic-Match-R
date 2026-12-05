// Crash log on the device (5 Dec, pre-v1): every uncaught error or rejected promise is kept in gothicmatchr-errors (last 20,
// nothing leaves the phone) and shown at the end of Options > Battle log, so a tester's Copy carries it into a bug report.
const ErrLog=(()=>{const KEY='gothicmatchr-errors',MAX=20;
  const all=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}};
  const build=()=>{const m=document.querySelector('meta[name=build]');return m&&m.content||'dev'};
  function add(msg,at){try{const a=all(),m=String(msg||'?').slice(0,200),w=String(at||'').replace(/^.*\/(js\/)/,'$1').slice(0,120);
    const last=a[a.length-1];if(last&&last.m===m&&last.at===w){last.n=(last.n||1)+1}else a.push({d:new Date().toISOString().slice(0,16),b:build(),m,at:w});
    while(a.length>MAX)a.shift();localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
  addEventListener('error',e=>add(e.message,(e.filename||'')+':'+e.lineno+':'+e.colno));
  addEventListener('unhandledrejection',e=>{const r=e.reason;add('promise: '+(r&&r.message||r),r&&r.stack&&r.stack.split('\n')[1])});
  const text=()=>{const a=all();return a.length?'\n\nErrors on this device ('+a.length+'):\n'+a.map(e=>`${e.d} build ${e.b}  ${e.m}  @ ${e.at}${e.n>1?'  x'+e.n:''}`).join('\n'):''};
  return{add,all,text,clear:()=>{try{localStorage.removeItem(KEY)}catch(e){}}}})();
// Stuck-board detector: a busy state (fall, enemy turn, spell...) that lasts STUCK_S seconds of visible time is logged once,
// with the state and both HPs, so a frozen board in a playtest leaves a trace. It only logs: forcing 'idle' mid-turn could
// leave half a move applied, which is worse than a freeze the player can leave through Options.
(()=>{const BUSY=/^(falling|popping|spell|lackey|enemy|charging|replay|fizzle|hammer|bind|rage|sling)$/,STUCK_S=25;let was='',t=0,told=0;
  setInterval(()=>{if(document.hidden)return;let s;try{s=state}catch(e){return}
    if(s!==was){was=s;t=0;told=0;return}if(!BUSY.test(s))return;
    if((t+=1)>=STUCK_S&&!told){told=1;let x='';try{x=` hp ${hp} foe ${foe&&foe.key} ${foeHp} phase ${phase}`}catch(e){}ErrLog.add('stuck: state '+s+' for '+STUCK_S+' s'+x,'watchdog')}},1000)})();
