// Injected after js/game.js by balance.js (shares the game's global scope). Player profiles (BOT=..., window.__PROF):
//  greedy  a reasonable player (default): best-value slide, avoids diamonds, uses every gauge and special
//  weak    a struggling player: 60% of slides are any legal slide, perfect releases 20%, sits on full gauges half the time
//  hoard   an odd player: never fires gauges, slings, crushes or cleaves; just slides (first match found)
//  diamond an odd player who matches diamonds on purpose (tests self-burn)
//  human   Jamil's style: chases big matches and cleave chains, fires slingshots/crushes for fun, often misses the best
//          move and sits on chalices while healthy; locks in (best move, heals, every gauge) once HP <= 45
//  chain   a skilled player (Jamil's style): saves cleave gems, fires 3+ back to back (or before they crack), 90% perfect cleaves and crushes
// Tracks per-battle stats in window.__bal.
window.__bal={pt:0,et:0,falls:0,minHp:100,taken:0,foeHeal:0,maxHit:0,hits:[]};
(()=>{const _hurt=hurtMe;hurtMe=function(d,label,back){const h0=hp;_hurt(d,label,back);const lost=h0-hp;if(lost>0&&!back){__bal.taken+=lost;__bal.hits.push(lost);__bal.maxHit=Math.max(__bal.maxHit,lost)}if(lost>0&&back)__bal.taken+=lost;__bal.minHp=Math.min(__bal.minHp,hp)};
  const _after=afterTurn;afterTurn=function(){if(hp<=0&&piece()>0)__bal.falls++;return _after()};
  {const _rl=runLackey;runLackey=function(){__bal.fam=(__bal.fam||0)+1;return _rl()}}
  if(typeof runFamiliar==='function'){const _rf=runFamiliar;runFamiliar=function(){__bal.fam=(__bal.fam||0)+1;return _rf()}}
  const _em=enemyMove;enemyMove=function(){__bal.et++;return _em()};
  const _res=resolve;resolve=function(gs,b,x,y,isM,m,hg){const f0=foeHp;const r=_res(gs,b,x,y,isM,m,hg);if(foeHp>f0)__bal.foeHeal+=foeHp-f0;return r}})();
window.__botAct=function(){
  if(state!=='idle'||locked)return 'wait';const P0=window.__PROF||'greedy',R=Math.random,danger=hp<=45;
  const P=P0==='human'?(danger?'greedy':'humanPlay'):P0,H=P0==='human';
  // (gauges) the Goblet refuses under GOBLET_N diamonds: tapping it forever stalled the bot (5 Dec)
  if(P==='hoard'||P==='weak'&&R()<.5||P==='humanPlay'&&R()<.3){}else for(const t of ATK)if(ready(t)&&!(t===STAR&&grid.flat().filter(g=>g&&g.t===RED&&!g.pop).length<GOBLET_N)){$('gauges').children[ATK.indexOf(t)].click();if(state==='select'){const g=grid[3][3];starPick(g.t<TYPES?g.t:1,3,3)}return 'gauge'}
  const sl=[],sp=[],cr=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(grid[r][c].t===CR)cr.push([r,c]);if(grid[r][c].t===SL)sl.push([r,c]);if(grid[r][c].t===SP)sp.push([r,c])}
  if(P==='hoard'){sl.length=0;cr.length=0;sp.length=0}
  if(sl.length){const[r,c]=sl[0];fireSling({r,c,g:grid[r][c],px:0,py:cell*1.5});return 'sling'}
  if(cr.length){const[r,c]=cr[0];__bal.pt++;__bal.crush=(__bal.crush||0)+1;crushAt({r,c},Math.random()<(P==='weak'?.2:P==='chain'?.9:H?.8:.6)?'perfect':'weak');return 'crush'}
  if(P==='chain'||P==='humanPlay'){const ok=sp.filter(([r,c])=>!(grid[r][c].iced>=myTurnN)),old=ok.some(([r,c])=>myTurnN-(grid[r][c].born??myTurnN)>=CLEAVE_LIFE-1);  // build a chain of 3+, fire before they crack
    if(ok.length&&(ok.length>=3||old||__bal.firing)){__bal.firing=ok.length>1;const[r,c]=ok[0];const perfect=Math.random()<(H?.8:.9),f=perfect?charge0():.5;__bal.pt++;__bal.chains=Math.max(__bal.chains||0,chainN+1);burstAt(r,c,burstSize(f),true,perfect);return 'force'}
    __bal.firing=false;sp.length=0}
  if(sp.length&&Math.random()<.6){const[r,c]=sp[0];const perfect=Math.random()<(P==='weak'?.2:H?.8:.6),f=perfect?charge0():.5;__bal.pt++;burstAt(r,c,burstSize(f),true,perfect);return 'force'}
  let best=null,bv=-1e9;const rnd=P==='weak'&&R()<.6,first=P==='hoard';const opts=[];
  for(const axis of['h','v'])for(let i=0;i<N;i++)for(let o=0;o<N;o++){const L=lineOf(types(),axis,i);if(L[o]>=SP)continue;const[lo,hi]=span(L,o,axis);
    for(let t=lo;t<=hi;t++){if(t===o)continue;const T=types();setLine(T,axis,i,slide(lineOf(T,axis,i),o,t));const m=matchesIn(T,'p');if(!m.hit.size)continue;
      let v=0;m.hit.forEach(k=>{const g=T[Math.floor(k/N)][k%N];v+=g===RED?(P==='diamond'?6:-4):g===GREEN?(hp<70?3:.5):g===COIN?1:3});opts.push([axis,i,o,t]);if(first&&!best){best=[axis,i,o,t];bv=1e9}
      v+=m.big.length*(P==='humanPlay'?14:7)+Math.random();if(P==='humanPlay')opts.push({m:[axis,i,o,t],v});if(v>bv){bv=v;best=[axis,i,o,t]}}}
  if(rnd&&opts.length)best=opts[Math.floor(R()*opts.length)];
  if(P==='humanPlay'&&R()<.5){const top=opts.filter(o=>o.v!==undefined).sort((a,c)=>c.v-a.v).slice(0,5);if(top.length)best=top[Math.floor(R()*top.length)].m}  // misses the best move half the time
  if(!best)return 'nomove';const[axis,i,o,t]=best;__bal.pt++;
  Stat.act("you","slide");setLine(grid,axis,i,slide(lineOf(grid,axis,i),o,t));clearLog();chainN=0;firstStep=true;lastMoved=grid[axis==='h'?i:t][axis==='h'?t:i];pendingTurn=true;phase='player';combo=0;state='falling';return 'move'};
function charge0(){return 1-PERFECT/2} // centre of the perfect band (band sits at the end of the ring)
