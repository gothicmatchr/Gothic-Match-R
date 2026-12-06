// Progress: permanent relics (kept after game over), the current run (route, next-fight edges, journal), story effects,
// the Pale Pedlar (a special trader you can unlock) and the Journal screen (story recap + relics to equip).
//
// Relics: permanent, kept after a defeat and across new games. The drip-feed (Jamil: manageable, never too easy too soon):
//  - two slots; a third once Aisling is soundly beaten (relicSlots), so the finale can wear three;
//  - each relic comes from exactly one place: one reply in a soundly beaten foe's scene (the Pedlar sells none, Jamil 4 Dec);
//  - the harder a foe is to beat soundly, the stronger its keepsake (Jamil 4 Dec; tiers from the bots, docs/RESEARCH_FINDINGS.md);
//  - actives have limited uses (once per fight, or a cooldown in your turns), passives are modest;
//  - relics persist, so every completed run (Dask beaten) makes enemies RUN_SCALE tougher (HP), up to RUN_SCALE_MAX.
const RUN_SCALE=.1,RUN_SCALE_MAX=.5;
// Keepsakes (Jamil: no supernatural relics): real period items a soundly beaten foe hands over when you pick that reply
// (the other reply gives a potion: one item per win). Still RELICS / Prog.p.owned / equipped in code; equip them in slots (Journal > Keepsakes).
const RELICS={
  skin:{n:'Leather Jerkin',d:'Boiled leather under your coat: Diamonds burn you for half as much.',how:'The Long Night: beat Isolde soundly, and choose it.',night:1,col:'#7a5a3a',from:'Isolde'},
  pistols:{n:'Pocket Revolver',d:'Your Goblet power also shatters 3 more Diamonds.',how:'Beat Kostya soundly, and choose it.',col:'#9aa2ae',from:'Varro'},
  lantern:{n:'Dark Lantern',d:'A shuttered bullseye lantern: tap to light your best move. Every 3 of your turns.',how:'Beat Poor Jack soundly, and choose it.',col:'#e8d08a',act:{cd:3},from:'Poor Jack'},
  hush:{n:'Chapel Candle',d:"The enemy's Summon or Power bar fills 45% slower.",how:'The Long Night: beat Keller soundly, and choose it.',night:1,col:'#5e3a8a',from:'Kell'},
  steward:{n:"Ship's Medicine Chest",d:'Once a fight: tend your wounds while the enemy waits a turn.',how:'The Long Night: beat Captain Oren soundly, and choose it.',night:1,col:'#c9a24a',act:{uses:1},from:'Captain Oren'},
  oil:{n:'Flask of Vitriol',d:"Enemies start each fight with their armour 15% weaker.",how:'The Long Night: beat Sister Morwen soundly, and choose it.',night:1,col:'#4f8a7a',from:'Sister Morwen'},
  shuffle:{n:'Powder Horn',d:'Once a fight: a charge of black powder blasts the board up anew.',how:'Beat Miguel soundly, and choose it.',col:'#c24a44',act:{uses:1},from:'Miguel'},
  flask:{n:"Lorcan's Hip Flask",d:'Your chalices start each fight a third full.',how:'The Long Night: beat Jack Lorcan soundly, and choose it.',night:1,col:'#b0a2c8',from:'Jack Lorcan'},
  coif:{n:'Mail Coif',d:'You start each fight with a Ward raised.',how:'Beat Lord Dask soundly, and choose it.',col:'#6e7684',from:'Lord Dask'},
  gauche:{n:'Vial of Eldritch Liquid',d:'Black, and it never dries on your sword: your perfect cleaves cut 5% more armour.',how:'Beat Lord Dask soundly, and choose it.',col:'#7a5aa8',from:'Lord Dask'},
  credit:{n:"Harrow's Marker",d:"Harrow's chalk mark, known in every shop in town: every trader asks 20% less.",how:"The Long Night: beat Smilin' Harrow soundly, and choose it.",night:1,col:'#c9a24a',from:"Smilin' Harrow"},
  knuckles:{n:'Brass Knuckles',d:"Keller's own, worn under the glove: every blow that reaches flesh lands 10% harder.",how:'Beat Keller soundly, and choose it.',col:'#b08a3a',from:'Kell'},
  salt:{n:'Transmuting Salt',d:'Once a fight: every diamond on the board turns to another gem.',how:'The Long Night: beat Aisling soundly, and choose it.',night:1,col:'#c4cad2',act:{uses:1},from:'Aisling'}};
// night:1 = a Long Night keepsake (Jamil 4 Dec: the strong ones made the story too easy); in the story its reply gives fx.day instead
const relicSlots=()=>2+(Prog.flag('sound_Aisling')?1:0);  // you keep every keepsake; two active at once, a third once Aisling is soundly beaten (Jamil)
// one-off edges for the next fight only, for you (good) or the enemy (bad)
const BOONS={
  ward:{n:'You start the next fight with a Ward raised.',good:1},
  chalice:{n:'Your chalices start the next fight half full.',good:1},
  foeHurt:{n:'The next enemy starts the fight wounded.',good:1},
  foeSummon:{n:"The next enemy's Summon bar starts half full.",good:0},
  foeQuick:{n:'The next enemy will strike first.',good:0}};
// the Pale Pedlar's old potions: no longer sold (he only mends in the Long Night, Jamil 4 Dec); kept so satchels holding them still work
const PEDLAR_ITEMS={salt:{n:'Tide salt',p:90,d:'Cures poison and restores 20 HP'},bell:{n:"Saint's bell",p:120,d:'The enemy waits two more turns'},
  bcandle:{n:'Black candle',p:110,d:"Snuffs out the enemy's Summon bar"}};
Object.assign(ITEMS,Object.fromEntries(Object.entries(PEDLAR_ITEMS).map(([k,v])=>[k,{...v,special:1}])));

const ALLIES={};  // nobody joins you any more (Jamil); keepsakes are RELICS

const Prog=(()=>{
  const KEY='gothicmatchr-progress',RKEY='gothicmatchr-run';
  let p={owned:[],equipped:[],wins:{},strip:false,trader:false},run={order:null,next:[],journal:[],allies:[]};
  try{Object.assign(p,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
  {const A=v=>Array.isArray(v)?v:[],O=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{};  // a damaged save never stops the game loading (chaos test 5 Dec)
   p.owned=A(p.owned);p.equipped=A(p.equipped);p.wins=O(p.wins);if(p.gallery!==undefined)p.gallery=A(p.gallery);for(const k of['runs','fives','bestMove','bestChain'])if(p[k]!==undefined&&!isFinite(p[k]))p[k]=0}
  p.owned=p.owned.filter(id=>RELICS[id]);p.equipped=p.equipped.filter(id=>RELICS[id]);p.runs=p.runs||0;  // the first relic set was replaced
  try{Object.assign(run,JSON.parse(localStorage.getItem(RKEY)||'{}'))}catch(e){}
  {const A=v=>Array.isArray(v)?v:[],O=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:undefined;
   run.next=A(run.next);run.journal=A(run.journal);run.allies=A(run.allies);for(const k of['picks','flags','marks','papers'])if(run[k]!==undefined)run[k]=O(run[k]);
   if(run.order!=null&&!Array.isArray(run.order))run.order=null;if(run.at!==undefined&&!(Number.isInteger(run.at)&&run.at>=0))run.at=0}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(p));localStorage.setItem(RKEY,JSON.stringify(run))}catch(e){}};
  const on=id=>p.equipped.includes(id)&&!(RELICS[id]&&RELICS[id].night&&!NIGHT_ON);
  function grant(id){if(!RELICS[id]||p.owned.includes(id))return false;p.owned.push(id);if(p.equipped.length<relicSlots())p.equipped.push(id);save();return true}
  function toggle(id){if(!p.owned.includes(id))return;const i=p.equipped.indexOf(id);if(i>=0)p.equipped.splice(i,1);else if(p.equipped.length<relicSlots())p.equipped.push(id);else return false;save();return true}
  function record(v,ch){const old=p.bestMove||0;if(v<=old)return false;p.bestMove=v;p.bestChain=Math.max(p.bestChain||0,ch||0);save();return old>0}  // true only when an earlier best was beaten
  function finishedRun(){p.runs=(p.runs||0)+1;save()}
  function newRun(){p.owned=[];p.equipped=[];p.wins={};p.trader=false;run={picks:{},next:[],journal:[],allies:[],revived:false};save()}  // nothing outlives a journey (Jamil): relics, wins, the Pedlar, allies
  function revive(){run.revived=true;save()}  // the Envoy's one cheat of death per journey
  function at(i){if(i===undefined)return run.at||0;run.at=i;if(run.pend&&run.pend.at!==i)run.pend=null;save()}
  // a result already decided but not yet carried to the next stop (Jamil 5 Dec): a win whose finale/scene was still open, or a fall;
  // saved the moment it happens, so closing the app never replays a won fight, pays a scene twice or hands back the cheat of death
  function pend(o){if(o===undefined)return run.pend||null;run.pend=o;save()}
  function took(){if(run.pend){run.pend.took=1;save()}}  // a scene reward was paid: a resume skips the scene  // the route stop to resume at on the next load (0 = no journey to continue)
  // the journey (Jamil: you don't meet everyone in one run): ROUTE slots, three of them forks chosen on the map (run.picks);
  // an unpicked fork shows its first option until the map is answered. ?fight=N plays FOES[N-1] alone (testing).
  function pickOf(i){const s=ROUTE[i];if(typeof s==='string')return s;if(s.extra)return flag(s.flag)?s.extra:null;  // an extra stop only for those who earned it (the island)
   const pk=run.picks&&run.picks[i];if(pk)return pk;
    const o=s.opts.map(k=>k==='*'?(ROUTE.findIndex(x=>x.fork===1)>=0?skipped(1):null):k).filter(Boolean);return o[0]}
  function skipped(f){const i=ROUTE.findIndex(x=>x.fork===f),s=ROUTE[i];const pk=run.picks&&run.picks[i];return pk?s.opts.find(k=>k!==pk&&k!=='*'):null}
  function forkOpts(i){const s=ROUTE[i];if(!s||typeof s==='string'||s.extra)return null;return s.opts.map(k=>k==='*'?skipped(1):k).filter(k=>k&&!(s.secret&&s.secret[k]&&!flag(s.secret[k])))}
  function flag(k){return !!(run.flags&&run.flags[k])}
  function choose(i,k){run.picks=run.picks||{};run.picks[i]=k;save()}
  function order(){if(TEST_FOE>=0)return[TEST_FOE];return ROUTE.map((_,i)=>FOES.findIndex(f=>f.key===pickOf(i)))}
  // apply a story effect; returns the text shown to the player
  function apply(fx){const out=[];if(fx.relic&&RELICS[fx.relic]&&RELICS[fx.relic].night&&!NIGHT_ON)fx={...fx,relic:null,...(fx.day||{})};
    if(fx.gold){addMoney(fx.gold);out.push((fx.gold>0?'+':'')+fx.gold+' gold')}
    if(fx.item){if(satchel.length<SATCHEL&&!satchel.includes(fx.item)){satchel.push(fx.item);saveSatchel();renderSatchel();out.push('Received: '+ITEMS[fx.item].n)}else{addMoney(Math.round(ITEMS[fx.item].p/2));out.push((satchel.includes(fx.item)?'You already carry one: sold the ':'Your satchel is full: sold the ')+ITEMS[fx.item].n.toLowerCase()+' for '+Math.round(ITEMS[fx.item].p/2)+' gold')}}
    if(fx.next){run.next.push(fx.next);out.push(BOONS[fx.next].n)}
    if(fx.flag){run.flags=run.flags||{};run.flags[fx.flag]=1;save()}  // silent story flags (the secret Lorcan road)
    if(fx.route){const o=order(),a=o.indexOf(FOES.findIndex(f=>f.key===fx.route[0])),b=o.indexOf(FOES.findIndex(f=>f.key===fx.route[1]));
      if(a>fi&&b>fi&&a>b){[o[a],o[b]]=[o[b],o[a]]}out.push(fx.routeText||'Your road changes.')}
    else if(fx.routeText)out.push(fx.routeText);
    if(fx.trader){if(!p.trader){p.trader=true;out.push('The Pale Pedlar will now trade with you after a victory.')}}
    if(fx.ally){run.allies=run.allies||[];if(!run.allies.includes(fx.ally)){run.allies.push(fx.ally);out.push('Received: '+ALLIES[fx.ally].n+'. '+ALLIES[fx.ally].d)}}
    if(fx.relic){if(grant(fx.relic))out.push('Keepsake: '+RELICS[fx.relic].n+'. '+RELICS[fx.relic].d)}
    save();return out.join(' · ')}
  function takeNext(){const n=run.next;run.next=[];save();return n}
  function beat(key){const first=!p.wins[key];p.wins[key]=(p.wins[key]||0)+1;save();return first}
  function stripped(){if(p.strip)return false;p.strip=true;save();return true}
  function log(entry){run.journal.push(entry);if(run.pend&&entry&&entry.key===run.pend.key)run.pend.logged=1;save()}
  function mark(k){run.marks=run.marks||{};run.marks[k]=1;save()}const marked=k=>!!(run.marks&&run.marks[k]);  // once-per-journey events (Jack's breastplate)
  function five(){p.fives=(p.fives||0)+1;save();return p.fives}  // lifetime fives in a line (ten gild the board's edge)
  return{save,on,record,five,revive,at,pend,took,mark,marked,grant,toggle,finishedRun,newRun,order,forkOpts,choose,skipped,flag,apply,takeNext,beat,stripped,log,get p(){return p},get run(){return run},ally:key=>(run.allies||[]).includes(key),beaten:key=>!!(run.journal||[]).find(e=>e.key===key)};
})();
// the route: fixed stops and forks. Fork 2 offers Oren or whichever of Varro/Morwen you passed by ('*').
// ROUTE_DAY: the journal date of each stop; the days between are travel, so the finale still falls on 12 August.
// Fork 3 (Jamil): the grey men's gang on the bay road, or, only for those who earned it, an unmarked path to Jack Lorcan
// (soundly beat Poor Jack + feed his dog (flag bread) + hear Dask's hint (flag lorcan) + take the odd path on the map).
const ROUTE=['Jack','Harrow','Kell',{fork:1,opts:['Varro','Morwen']},'August',{fork:2,opts:['Oren','*']},'Dask',{extra:'Miguel',flag:'boat'},'August2',{fork:3,opts:['Gang','Lorcan'],secret:{Lorcan:'lorcan'}},'Isolde','Aisling','August3','Zabulon'];
const ROUTE_DAY=[1,2,3,4,5,6,7,8,8,9,10,11,12,12];  // Zabulon: mass, the same Sunday  // Miguel's island: the afternoon after Dask (Jamil 2 Dec)
const TEST_FOE=(()=>{try{const n=+new URLSearchParams(location.search).get('fight');return n>0&&n<=FOES.length?Math.floor(n)-1:-1}catch(e){return -1}})();
const ORD=()=>Prog.order()[fi];
// Journal dates (Jamil): the Gilt Anchor briefing on 31 July, then one fight a day, so the twelfth falls on 12 August 18xx
const ordinal=d=>d+(d%10===1&&d!==11?'st':d%10===2&&d!==12?'nd':d%10===3&&d!==13?'rd':'th');
const journalDateFor=i=>ordinal(ROUTE_DAY[i]||i+1)+' August, 18xx';
const journalDate=k=>{if(k==='Vane')return '31st July, 18xx';const d=TEST_FOE>=0?FOES.findIndex(f=>f.key===k)+1:ROUTE_DAY[fi]||fi+1;return d+(d%10===1&&d!==11?'st':d%10===2&&d!==12?'nd':d%10===3&&d!==13?'rd':'th')+' August, 18xx'};
// relic numbers used by game.js
const takeOf=()=>(foe.take||1)*(Prog.on('knuckles')?1.1:1);  // damage to HP (Keller's keepsake, Jamil 6 Dec)
const capOf=()=>foe.cap*(Prog.on('hush')?1.45:1);
const PB=()=>PERFECT;
const poisonTurns=()=>POISON_TURNS,poisonHit=()=>POISON_HIT;
const runScale=()=>1;  // was: tougher foes per finished run while relics persisted (RUN_SCALE); off now that nothing persists

// ---------- the Journal: story so far + relics ----------
const Journal=(()=>{let el=null,tab='story';
  function ensure(){if(el)return;el=document.createElement('div');el.id='journal';el.setAttribute('role','dialog');el.setAttribute('aria-label','Journal');el.hidden=true;
    el.innerHTML='<div class="jhead"><span></span><button type="button" class="jclose" aria-label="Close">✕</button></div><div class="jbody"></div>';  // Journal = story; the pouch by the gold opens Keepsakes (Jamil)
    document.body.appendChild(el);
    el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.classList.contains('jclose')){el.hidden=true;return}
      if(t.dataset.t){tab=t.dataset.t;render();Sfx.fx('book',1.08,.8);return}if(t.dataset.r){if(Prog.toggle(t.dataset.r)===false){t.classList.remove('nope');void t.offsetWidth;t.classList.add('nope');Sfx.clunk()}else{Sfx.clunk(true);Sfx.fx('belt');if(typeof renderRelics==='function'){const A=RELICS[t.dataset.r].act;if(A&&relicUses[t.dataset.r]===undefined)relicUses[t.dataset.r]=A.uses||0;renderRelics()}}render()}})}  // equipped mid-fight: its button shows on the HUD now
  function render(){const b=el.querySelector('.jbody');el.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t===tab));
    if(tab==='story'){const J=Prog.run.journal||[];
      b.innerHTML=J.length?J.map(e=>`<section>${e.d?`<p class="date">${e.d}</p>`:''}<h4>${e.h}</h4><p>${e.t}</p>${e.n?`<p class="how">${e.n}</p>`:''}${(e.c||[]).map(c=>`<p class="c">${c}</p>`).join('')}${e.key&&Prog.run.papers&&Prog.run.papers[e.key]&&typeof Interlude!=='undefined'?Interlude.html(e.key):''}</section>`).join(''):'<p class="empty">Your journal is empty. The road has only begun.</p>'}
    else if(tab==='allies'){const A=Prog.run.allies||[];b.innerHTML=A.length?A.map(k=>`<div class="relic eq"><i style="--c:#c9a24a"></i><div><b>${ALLIES[k].n}</b><small>${ALLIES[k].d}</small></div></div>`).join(''):'<p class="empty">No keepsakes yet. Beat a foe soundly, every piece of armour off, and they may hand you something worth carrying.</p>'}
    else{const P=Prog.p;b.innerHTML=`<p class="slots">Equipped ${P.equipped.length} of ${relicSlots()} slot${relicSlots()>1?'s':''}. You keep every keepsake you earn; any ${relicSlots()===3?'three':'two'} can be active. Keepsakes last until your journey ends.</p>`+Object.entries(RELICS).filter(([id,r])=>NIGHT_ON||!r.night).map(([id,r])=>{const own=P.owned.includes(id),eq=P.equipped.includes(id);
      return own?`<div class="relic${eq?' eq':''}"><i style="--c:${r.col}"></i><div><b>${r.n}</b><small>${r.act?'<em>Active</em> · ':'<em>Passive</em> · '}${r.d}</small></div><button type="button" class="btn${eq?'':' alt'}" data-r="${id}">${eq?'Equipped':'Equip'}</button></div>`
        :`<div class="relic locked"><i></i><div><b>???</b><small>${r.how}</small></div></div>`}).join('')}}
  function open(t){ensure();tab=t||'story';const n=tab==='relics'?'Keepsakes':'Journal';el.querySelector('.jhead span').textContent=n;el.setAttribute('aria-label',n);render();el.hidden=false;Sfx.fx('book')}
  return{open};
})();

// ---------- the journal page: each entry is written out on screen as its scene ends (Jamil: read it in the flow, not
// only in the menu). A parchment leaf over the darkened scene; the words ink in one after another (a slow fade, no
// flashing); a tap finishes the writing, the button closes the book and the game carries on.
const JPage=(()=>{
  const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  function show(e,then){const el=document.createElement('div');el.id='jpage';el.setAttribute('role','dialog');el.setAttribute('aria-label','Journal entry');
    let i=0;const words=esc(e.t).split(/\s+/).map(w=>`<span style="animation-delay:${(i++*55)}ms">${w}</span>`).join(' ');
    el.innerHTML=`<div class="leaf"><div class="jtop"><span>Journal</span>${e.d?`<span class="jd">${esc(e.d)}</span>`:''}</div><h3>${esc(e.h)}</h3><p class="jt">${words}</p>`+
      (e.n?`<p class="how" style="animation-delay:${i*55+300}ms">${esc(e.n)}</p>`:'')+`<p class="orn" aria-hidden="true"><i></i><b></b><i></i></p><button type="button" class="btn">Close the journal</button></div>`;
    document.body.appendChild(el);const btn=el.querySelector('.btn');let done=false,gone=false;
    const finish=()=>{if(done)return;done=true;el.classList.add('done')};setTimeout(finish,i*55+500);
    const close=()=>{if(gone)return;gone=true;el.classList.add('out');then&&then();setTimeout(()=>el.remove(),380)};
    el.addEventListener('click',ev=>{if(!done){finish();if(window.uiArm)uiArm();return}if(ev.target===btn)close()});  // the tap that finishes the text can't also close the page
    requestAnimationFrame(()=>el.classList.add('on'))}
  return{show};
})();
