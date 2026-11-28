// Progress: permanent relics (kept after game over), the current run (route, next-fight edges, journal), story effects,
// the Pale Pedlar (a special trader you can unlock) and the Journal screen (story recap + relics to equip).
//
// Relics are permanent stat buffs. Earned from some dialogue replies and from feats (first win over each enemy, a first
// full armour strip). You own any number; up to RELIC_SLOTS (3) are equipped at a time (Journal > Relics). game.js asks
// Prog.on(id) where each one bites.
const RELIC_SLOTS=3;
const RELICS={
  cup:{n:"Pilgrim's Cup",d:'Chalices fill a quarter faster.',how:'Defeat Sister Morwen.',col:'#c9a24a'},
  fletch:{n:"Andressa's Fletching",d:'Slingshot hits on armour strike 30% harder.',how:'Defeat Varro.',col:'#9a6a44'},
  herb:{n:'Bitter Herb',d:'Poison lasts one turn less and stings half as much.',how:'Defeat Poor Jack.',col:'#4f8a7a'},
  medal:{n:"Iron Saint's Medal",d:'Begin every fight with a Ward raised.',how:'Defeat Captain Oren.',col:'#9aa2ae'},
  hearth:{n:'Hearthstone',d:'Your Plus matches heal half as much again.',how:'Defeat Warlord Dask.',col:'#c24a44'},
  whet:{n:'Whetstone',d:'The perfect band on a Cleave is half again as wide.',how:'Strip an enemy of all four armour pieces.',col:'#6e7684'},
  candle:{n:"Morwen's Black Candle",d:"Enemy Summon and Power bars fill a fifth slower.",how:'Something Morwen might give, if asked kindly.',col:'#5e3a8a'},
  penny:{n:"Jack's Lucky Penny",d:'+1 gold for every coin gem you match; thieves take half as much.',how:'A kindness in the alleys.',col:'#e8d08a'},
  token:{n:"Captive's Token",d:"The enemy's first move in every fight comes a turn later.",how:'Someone below the fort needs you.',col:'#8fa6c8'}};
// one-off edges for the next fight only, for you (good) or the enemy (bad)
const BOONS={
  ward:{n:'You start the next fight with a Ward raised.',good:1},
  chalice:{n:'Your chalices start the next fight half full.',good:1},
  foeHurt:{n:'The next enemy starts the fight wounded.',good:1},
  foeSummon:{n:"The next enemy's Summon bar starts half full.",good:0},
  foeQuick:{n:'The next enemy will strike first.',good:0}};
// special trader's wares (sold only by the Pale Pedlar once unlocked)
const PEDLAR_ITEMS={salt:{n:'Tide salt',p:90,d:'Cures poison and restores 20 HP'},bell:{n:"Saint's bell",p:120,d:'The enemy waits two more turns'},
  bcandle:{n:'Black candle',p:110,d:"Snuffs out the enemy's Summon bar"}};
Object.assign(ITEMS,Object.fromEntries(Object.entries(PEDLAR_ITEMS).map(([k,v])=>[k,{...v,special:1}])));

const Prog=(()=>{
  const KEY='gothicmatchr-progress',RKEY='gothicmatchr-run';
  let p={owned:[],equipped:[],wins:{},strip:false,trader:false},run={order:null,next:[],journal:[]};
  try{Object.assign(p,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
  try{Object.assign(run,JSON.parse(localStorage.getItem(RKEY)||'{}'))}catch(e){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(p));localStorage.setItem(RKEY,JSON.stringify(run))}catch(e){}};
  const on=id=>p.equipped.includes(id);
  function grant(id){if(!RELICS[id]||p.owned.includes(id))return false;p.owned.push(id);if(p.equipped.length<RELIC_SLOTS)p.equipped.push(id);save();return true}
  function toggle(id){if(!p.owned.includes(id))return;const i=p.equipped.indexOf(id);if(i>=0)p.equipped.splice(i,1);else if(p.equipped.length<RELIC_SLOTS)p.equipped.push(id);else return false;save();return true}
  function newRun(){run={order:FOES.map((_,i)=>i),next:[],journal:[]};save()}
  function order(){if(!run.order||run.order.length!==FOES.length)run.order=FOES.map((_,i)=>i);return run.order}
  // apply a story effect; returns the text shown to the player
  function apply(fx){const out=[];
    if(fx.gold){addMoney(fx.gold);out.push((fx.gold>0?'+':'')+fx.gold+' gold')}
    if(fx.item){if(satchel.length<SATCHEL){satchel.push(fx.item);saveSatchel();renderSatchel();out.push('Received: '+ITEMS[fx.item].n)}else{addMoney(Math.round(ITEMS[fx.item].p/2));out.push('Your satchel is full: sold the '+ITEMS[fx.item].n.toLowerCase()+' for '+Math.round(ITEMS[fx.item].p/2)+' gold')}}
    if(fx.next){run.next.push(fx.next);out.push(BOONS[fx.next].n)}
    if(fx.route){const o=order(),a=o.indexOf(FOES.findIndex(f=>f.key===fx.route[0])),b=o.indexOf(FOES.findIndex(f=>f.key===fx.route[1]));
      if(a>fi&&b>fi&&a>b){[o[a],o[b]]=[o[b],o[a]]}out.push(fx.routeText||'Your road changes.')}
    else if(fx.routeText)out.push(fx.routeText);
    if(fx.trader){if(!p.trader){p.trader=true;out.push('The Pale Pedlar will now trade with you after a victory.')}}
    if(fx.relic){if(grant(fx.relic))out.push('Relic: '+RELICS[fx.relic].n+'. '+RELICS[fx.relic].d)}
    save();return out.join(' · ')}
  function takeNext(){const n=run.next;run.next=[];save();return n}
  function beat(key){const first=!p.wins[key];p.wins[key]=(p.wins[key]||0)+1;save();return first}
  function stripped(){if(p.strip)return false;p.strip=true;save();return true}
  function log(entry){run.journal.push(entry);save()}
  return{on,grant,toggle,newRun,order,apply,takeNext,beat,stripped,log,get p(){return p},get run(){return run},beaten:key=>!!(run.journal||[]).find(e=>e.key===key)};
})();
const ORD=()=>Prog.order()[fi];
// relic numbers used by game.js
const capOf=()=>foe.cap*(Prog.on('candle')?1.25:1);
const PB=()=>PERFECT*(Prog.on('whet')?1.5:1);
const poisonTurns=()=>POISON_TURNS-(Prog.on('herb')?1:0),poisonHit=()=>POISON_HIT*(Prog.on('herb')?.5:1);

// ---------- the Journal: story so far + relics ----------
const Journal=(()=>{let el=null,tab='story';
  function ensure(){if(el)return;el=document.createElement('div');el.id='journal';el.setAttribute('role','dialog');el.setAttribute('aria-label','Journal');el.hidden=true;
    el.innerHTML='<div class="jhead"><span>Journal</span><button type="button" data-t="story">Story</button><button type="button" data-t="relics">Relics</button><button type="button" class="jclose" aria-label="Close">✕</button></div><div class="jbody"></div>';
    document.body.appendChild(el);
    el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.classList.contains('jclose')){el.hidden=true;return}
      if(t.dataset.t){tab=t.dataset.t;render();return}if(t.dataset.r){if(Prog.toggle(t.dataset.r)===false){t.classList.remove('nope');void t.offsetWidth;t.classList.add('nope');Sfx.clunk()}else Sfx.clunk(true);render()}})}
  function render(){const b=el.querySelector('.jbody');el.querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t===tab));
    if(tab==='story'){const J=Prog.run.journal||[];
      b.innerHTML=J.length?J.map(e=>`<section><h4>${e.h}</h4><p>${e.t}</p>${(e.c||[]).map(c=>`<p class="c">${c}</p>`).join('')}</section>`).join(''):'<p class="empty">Your journal is empty. The road has only begun.</p>'}
    else{const P=Prog.p;b.innerHTML=`<p class="slots">Equipped ${P.equipped.length} of ${RELIC_SLOTS}. Relics stay with you after a defeat.</p>`+Object.entries(RELICS).map(([id,r])=>{const own=P.owned.includes(id),eq=P.equipped.includes(id);
      return own?`<div class="relic${eq?' eq':''}"><i style="--c:${r.col}"></i><div><b>${r.n}</b><small>${r.d}</small></div><button type="button" class="btn${eq?'':' alt'}" data-r="${id}">${eq?'Equipped':'Equip'}</button></div>`
        :`<div class="relic locked"><i></i><div><b>???</b><small>${r.how}</small></div></div>`}).join('')}}
  function open(t){ensure();if(t)tab=t;render();el.hidden=false}
  return{open};
})();
