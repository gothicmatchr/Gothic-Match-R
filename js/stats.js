// Battle report for balancing (Options > Battle log > Report; Copy puts it on the clipboard for Jamil to paste to Claude).
// Every action is labelled when it starts (Stat.act: your slide, cleave, crush, slingshot, chalice, Goblet pick, item,
// relic; the enemy's move, summon, spell, vial, cross slash, rage; poison ticks), and Stat.tick() (every frame) attributes
// whatever changed since the last look to the action that is live: enemy HP and each armour piece, your HP, gold. Hooks add
// the chain length, multi-strike count and the gem kinds matched. Stat.report() writes a header (enemy, HP, relics, edges),
// one line per action grouped by turn, and totals (damage dealt and taken by source, heals, gold, specials, breaks).
const Stat=(()=>{
  let B=null,cur=null,lag=null,snap=null;const all=[];  // all: past battle reports this session (last 8)
  const KN=['Diamond','Shield','Plus','Coin','Square','Goblet'];
  const now=()=>performance.now();
  function take(){return{fh:foeHp,ar:armDur?armDur.slice():[],hp,g:money}}
  function begin(retry){if(B&&B.acts.length)end('abandoned');
    B={foe:foe.name,key:foe.key,pn:[0,1,2,3].map(i=>PIECES[i]),max:foe.hp,every:foe.every||EVERY,retry:!!retry,t0:now(),hp0:hp,g0:money,ar0:armDur.slice(),
       relics:Prog.p.equipped.slice(),edges:[],acts:[],pturn:0,eturn:0,minHp:hp,res:null};cur=null;lag=null;snap=take()}
  function edge(n){if(B)B.edges.push(n)}
  // start a new labelled action (who: 'you' | 'foe' | 'sys')
  function act(who,label){if(!B)return;if(cur||lag)tick();open(who,label)}
  // a move whose blows are still in flight when its turn closes (a Flurry's last strikes, the final blow) keeps their damage
  const flying=()=>typeof strikeQ!=='undefined'&&(strikeQ.length>0||!!replay||!!killPending||/^replay/.test(state));
  const tg=()=>cur||(lag&&flying()?lag:null);
  function open(who,label){const ph=(typeof phase!=='undefined'&&phase==='enemy')||(typeof state!=='undefined'&&/^enemy/.test(state))||(who==='foe'&&label==='move')?'foe':'you';cur={who,label,ph,turn:ph==='foe'?B.eturn:B.pturn,t:((now()-B.t0)/1000),
      fd:0,fh:0,ad:[0,0,0,0],md:0,mh:0,gold:0,chain:1,multi:0,kinds:{},notes:[]};B.acts.push(cur);lag=null}
  function note(s){const c=tg();if(!c)return;const i=c.notes.findIndex(n=>n===s||n.startsWith(s+' ×'));if(i<0)c.notes.push(s);else{const k=+(c.notes[i].split(' ×')[1]||1)+1;c.notes[i]=s+' ×'+k}}  // a repeat counts (two steals in a double move: 'stole 9 gold ×2')
  function mark(res){if(B&&!B.res)B.res=res}
  function chain(n){const c=tg();if(c)c.chain=Math.max(c.chain,n)}
  function multi(n){const c=tg();if(c)c.multi=Math.max(c.multi,n)}
  function kinds(gs){const c=tg();if(!c)return;for(const g of gs)if(g.t<6)c.kinds[g.t]=(c.kinds[g.t]||0)+1}
  function turn(who){if(!B)return;tick();if(who==='you')B.pturn++;else B.eturn++;lag=cur;cur=null}
  function tick(){if(!B||!snap||typeof foeHp==='undefined')return;const s=take();
    let c=tg();if(!c&&(s.fh!==snap.fh||s.hp!==snap.hp||s.g!==snap.g||s.ar.some((v,i)=>v!==snap.ar[i]))){open('sys',typeof phase!=='undefined'&&phase==='enemy'?'(enemy)':s.g!==snap.g&&s.hp===snap.hp&&s.fh===snap.fh?'(scene)':'(slide)');c=cur}
    if(c){const d=s.fh-snap.fh;if(d<0)c.fd-=d;else c.fh+=d;
      s.ar.forEach((v,i)=>{const dd=(snap.ar[i]||0)-v;if(dd>0)c.ad[i]+=dd;if(v<=0&&snap.ar[i]>0)c.notes.push(PIECES[i]+' broken');if(v>0&&snap.ar[i]<=0)c.notes.push(PIECES[i]+' restored')});
      const h=s.hp-snap.hp;if(h<0)c.md-=h;else c.mh+=h;c.gold+=s.g-snap.g}
    B.minHp=Math.min(B.minHp,s.hp);snap=s}
  function end(res){if(!B)return;tick();B.res=res;B.t1=now();B.hp1=hp;B.fh1=foeHp;B.g1=money;all.push(B);if(all.length>8)all.shift();B=null;cur=null;lag=null}
  const sum=(xs,f)=>xs.reduce((a,x)=>a+f(x),0),r0=v=>Math.round(v);
  function line(a,pn){pn=pn||PIECES;const K=Object.entries(a.kinds).map(([k,n])=>KN[k]+'×'+n).join(' '),ad=sum(a.ad,v=>v),bits=[];
    if(a.fd)bits.push('foe −'+r0(a.fd)+' HP');if(ad)bits.push('armour −'+r0(ad)+' ('+a.ad.map((v,i)=>v?pn[i].split(' ')[0]+' '+r0(v):'').filter(Boolean).join(', ')+')');
    if(a.fh)bits.push('foe +'+r0(a.fh)+' HP');if(a.md)bits.push('you −'+r0(a.md));if(a.mh)bits.push('you +'+r0(a.mh));if(a.gold)bits.push((a.gold>0?'+':'')+a.gold+' gold');
    const extra=[K,a.chain>1?'chain x'+a.chain:'',a.multi?'flurry x'+a.multi:'',...a.notes].filter(Boolean).join(' · ');
    return`${a.t.toFixed(0).padStart(4)}s ${a.who==='you'?'YOU ':a.who==='foe'?'FOE ':'    '} ${a.label}${extra?' ['+extra+']':''}${bits.length?' → '+bits.join(', '):''}`}
  function report(b){if(!b)return'(no battle yet)';const A=b.acts,you=A.filter(a=>a.who==='you'),fo=A.filter(a=>a.who!=='you');
    const by=(xs,f)=>{const m={};for(const a of xs){const k=a.label.split(':')[0].split(' (')[0];const v=f(a);if(v)m[k]=(m[k]||0)+v}return Object.entries(m).sort((x,y)=>y[1]-x[1]).map(([k,v])=>k+' '+r0(v)).join(', ')||'0'};
    const ad=a=>sum(a.ad,v=>v),out=[];
    out.push(`=== ${b.foe}${b.retry?' (retry)':''} · HP ${b.max} · acts every ${b.every} · armour ${b.ar0.map(r0).join('/')} ===`);
    out.push(`relics: ${b.relics.join(', ')||'none'} · edges: ${b.edges.join('; ')||'none'} · start HP ${b.hp0} · gold ${b.g0}${STORYMODE?' · STORY MODE':''}`);
    let lt=null;for(const a of A){const k=a.ph==='foe'?'E'+a.turn:'P'+a.turn;if(k!==lt){out.push(a.ph==='foe'?`-- enemy turn ${a.turn+1} --`:`-- your turn ${a.turn+1} --`);lt=k}out.push(line(a,b.pn))}
    const dur=((b.t1||now())-b.t0)/1000;
    out.push(`=== RESULT: ${b.res||'in progress'} · ${b.pturn} of your turns, ${b.eturn} enemy turns, ${Math.floor(dur/60)}m${r0(dur%60)}s · your HP ${b.hp1??hp} (lowest ${b.minHp}) · foe HP ${r0(b.fh1??foeHp)} ===`);
    out.push(`dealt: HP ${r0(sum(A,a=>a.fd))} [${by(you,a=>a.fd)}] · armour ${r0(sum(A,ad))} [${by(you,ad)}]`);
    out.push(`taken: ${r0(sum(A,a=>a.md))} [${by(A,a=>a.md)}]`);
    out.push(`healed: you +${r0(sum(A,a=>a.mh))} [${by(A,a=>a.mh)}] · foe +${r0(sum(A,a=>a.fh))} [${by(A,a=>a.fh)}]`);
    out.push(`gold: +${sum(A,a=>Math.max(0,a.gold))} [${by(A,a=>Math.max(0,a.gold))}] · −${-sum(A,a=>Math.min(0,a.gold))} [${by(A,a=>-Math.min(0,a.gold))}]`);
    const cnt={};for(const a of you){const k=a.label.split(' (')[0];cnt[k]=(cnt[k]||0)+1}
    out.push(`your actions: ${Object.entries(cnt).map(([k,v])=>k+' ×'+v).join(', ')} · best chain x${Math.max(1,...you.map(a=>a.chain))} · biggest action ${r0(Math.max(0,...you.map(a=>a.fd+ad(a))))}`);
    const br=A.flatMap(a=>a.notes.filter(n=>/broken|restored/.test(n)).map(n=>n+' @'+(a.ph==='foe'?'enemy turn ':'your turn ')+(a.turn+1)));
    out.push(`armour: ${br.join(', ')||'none broken'}`);
    return out.join('\n')}
  function full(){const xs=[...all.map(report)];if(B)xs.push(report(B));return xs.join('\n\n')}
  return{begin,end,mark,act,note,chain,multi,kinds,turn,tick,edge,report:()=>report(B||all[all.length-1]),full,get live(){return B}};
})();
