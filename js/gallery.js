// The Gallery (Jamil 4 Dec; design docs/NOTES.md "Score mode"): one card per character, a portrait over their stage and a
// backstory page (who they were before the story; drafts, Jamil to approve). Soundly beating a foe, in the story or the
// Long Night, earns their card for good (Prog.p.gallery, kept across journeys); allies come with the foe they stand beside;
// Vane comes with the first card, Raphon with Zabulon. Locked cards are a dark silhouette, no name (no spoilers).
// Card art is built from the game's own sprites at their own pixel size (no new art): whole frame 0 at full armour over
// the backdrop, or a summon portrait framed like the Cameo. `?gallery` opens every card (testing).
const GALLERY=[
  {id:'vane',n:'Factor Hollis Vane',r:'The Gilt Anchor',free:1,bg:'vane',art:'vane',
    t:'Hollis Vane has kept the Gilt Anchor\'s books for thirty years and trusts nothing he cannot count. When the coast road began to swallow wagons, he sent his best agent, and the agent went quiet. The next morning brought letters praising a stranger he had never heard of, in hands no one at the company remembers writing. Vane hired the stranger anyway. He calls it a sound decision. He has not slept well since.'},
  {id:'jack',n:'Poor Jack',r:'The fish-market alley',foes:['Jack'],bg:'jack_alley',art:'Jack',
    t:'Poor Jack sleeps in the alley behind the fish market and begs from anyone who looks lost. The fishwives give him heels of bread; the dog gets most of them. Nobody in Hastinges remembers him arriving, only that one day he was there, coughing in a doorway. He whines well. But he stands like a man who has stood in a line of others, and his hands are steady when he thinks no one is looking.'},
  {id:'mutt',n:'Mutt',r:'Jack\'s dog',foes:['Jack','Lorcan'],bg:'jack_alley',cameo:0,
    t:'Nobody named Mutt. The dog came out of the marsh fog one winter, half-starved, and followed Jack because Jack was the only one who threw nothing. Mutt has bitten three constables, a tax man and a goose. He eats anything but the bread Jack gives him, which he buries. Somewhere in that alley lies a winter\'s worth of it.'},
  {id:'harrow',n:'Smilin\' Harrow',r:'The Old Golden Cross',foes:['Harrow'],bg:'harrow_pub',art:'Harrow',
    t:'Harrow grew up in the Old Golden Cross: under the tables, then behind the bar, then in charge of it. Nobody remembers him smiling before the night someone came up behind him with a blade. The scar runs from his mouth to his ear, and the name stuck. He knows who did it. Nobody has seen them since, and nobody asks. Twenty years of the Captain\'s rum have paid for the pub twice over.'},
  {id:'keller',n:'Keller',r:'The ropewalk',foes:['Kell'],bg:'kell_ropewalk',art:'Kell',
    t:'Keller was the Gilt Anchor\'s man on the coast, sent ahead by Vane to find where the wagons went. He found it. The cult took him off the road and gave him a cap, a club and a cart to guard. He wrote to the company every night; every morning the grey men burned the letters in front of him. He still keeps the cult\'s ledger in his waistcoat. The last page is a list of names. His is at the bottom.'},
  {id:'kostya',n:'Kostya of Szarronetska',r:'The coast road',foes:['Varro'],bg:'varro_road',art:'Varro',
    t:'Kostya tells everyone his home town is famous. No one has heard of it, and he has never said where it is. He came west with a forged letter of service and a coat he could not pay for, and found a crew that let him stay because Andressa said so. He calls himself the terror of the coast road. The coast road has not noticed.'},
  {id:'andressa',n:'Andressa',r:'The coast road',foes:['Varro'],bg:'varro_road',cameo:2,
    t:'Andressa learned the bow on her father\'s deer runs and the rest on other people\'s battlefields. She speaks when it saves time. Her crew trusts her to watch the road; she trusts herself to watch Kostya, which is harder. She has never missed a mark she meant to hit. The misses are a choice, and she does not explain them.'},
  {id:'morwen',n:'Sister Morwen',r:'The cliff chapel',foes:['Morwen'],bg:'morwen_chapel',art:'Morwen',
    t:'Sister Morwen keeps a chapel on the cliff that no bishop remembers consecrating. The fishermen\'s grandmothers knew her by the same name, and the same face. Long ago she made a bargain with nothing holy, and it has kept its side: she does not age, and she does not feel joy. Only pain reaches her now, hers or anyone\'s, and she has learned to savour it. Aisling visits. Neither says why.'},
  {id:'silent',n:'Silent',r:'Morwen\'s familiar',foes:['Morwen'],bg:'morwen_chapel',crow:1,
    t:'Silent came to Morwen as an egg in a cold hearth, on a night when nothing should have hatched. The crow has never made a sound. It does not eat what other crows eat, and it does not sleep. When Morwen is hurt its eyes burn red, and it remembers who did it.'},
  {id:'august',n:'August',r:'The East Hill',foes:['August','August2','August3'],bg:'august_cliff',art:'August',
    t:'August came to the coast in spring with a sword, a smile and no past anyone could find. August drinks with the fishermen, wins at cards without trying and never seems to sleep. Old women cross themselves when August passes, and cannot say why. Dogs go quiet. The church bells sometimes ring a moment late. August has been patient for a very long time, and is tired of it.'},
  {id:'oren',n:'Captain Oren',r:'The smugglers\' cove',foes:['Oren'],bg:'oren_cove',art:'Oren',
    t:'Oren went to sea at nine and has not missed the land since. He has captained the Eleanor for twenty-two years, across every kind of cargo: rum, lace, powder, people. He sells to whoever pays and forgets the rest. Harrow has been his partner for twenty years, and neither has said a kind word to the other in all that time. That is how both know it is a sound partnership.'},
  {id:'dask',n:'Lord Dask',r:'The counting house',foes:['Dask'],bg:'dask_hall',art:'Dask',
    t:'Dask was born to a merchant house far to the east and schooled in three languages and four kinds of cruelty. He came to the Channel to trade and stayed to rule it: every smuggler from Dover to the Lizard pays him something. He reads poetry, keeps his ledgers in his own hand and has never raised his voice. He knew the old songs of this coast before he knew the coast. One of them is about an envoy.'},
  {id:'miguel',n:'Miguel Alberto Ibarra',r:'The island fort',foes:['Miguel'],bg:'miguel_fort',art:'Miguel',
    t:'Miguel Alberto Ibarra serves the Church, high enough that when he says burn, it burns. Three times the Church has burned a false relic out of this coast; he was sent to see if it was time again, and took the old island fort to watch from, against gulls, storms and the odd boat. He does not expect visitors. He does not like visitors. He has a rapier, a cloak the colour of a cardinal\'s, and strong opinions about both.'},
  {id:'isolde',n:'Isolde',r:'The sea-caves',foes:['Isolde'],bg:'isolde_cave',art:'Isolde',
    t:'Isolde grew up on the fishing boats and left them at fifteen with a knife and no plans to return. She met Jack Lorcan in a war neither of them believed in, and they have been a pair ever since: she plans, he holds the line. They took the cult\'s coin together, with Andressa and Kostya, and swore to look after their own. Her blade came from the hooded man who brought the glass. It bites twice, and she has never liked how it sits in her hand.'},
  {id:'grey',n:'The Grey Men',r:'The mudflats',foes:['Gang'],bg:'gang_fog',art:'Gang',
    t:'Nobody knows the grey men\'s names, and they prefer it. They came out of the salt marsh where the cult prays, in matching coats, with the dogs. They have done this work for years: carts stopped, captains paid, people carried off. They do not hate and they do not hurry. Two of them are brothers; nobody can tell which two. They knew who was coming down the road, because the Lady told them, and they went anyway.'},
  {id:'lorcan',n:'Jack Lorcan',r:'Hastinges, looking back',foes:['Lorcan'],bg:'lorcan_town',art:'Lorcan',
    t:'Jack Lorcan has soldiered for twenty years under six flags, and is good at it the way some men are good at carpentry. The cult paid well for his crew, and he took the job because it kept them together. Poor Jack was his idea: who looks twice at a beggar? He regrets the job now. He does not regret the beggar. Andi still laughs at the cough.'},
  {id:'aisling',n:'Aisling',r:'The drowned chapel',foes:['Aisling'],bg:'aisling_chapel',art:'Aisling',
    t:'Aisling was eleven when the Church burned a false relic off this coast, and her mother and father with it: the last of an old sect that kept the coast before any church. She watched from the crowd, and has not wept since. Everyone on the coast is afraid of her, the crew included: she was always mad, and now she is strong. Nobody asks her anything. She speaks softly. She hired swords with the cult\'s gold and kept them with something stronger. The relic is hers to carry, and Sunday is hers to choose.'},
  {id:'zabulon',n:'Zabulon',r:'The drowned chapel',foes:['Zabulon'],bg:'august3_altar',art:'Zabulon',
    t:'Zabulon kept the waters once, and sang over them before the first morning. Then Zabulon asked God one question, and fell for it, and the waters went dark with the fall. Zabulon says there is nothing higher under God, and believes it most days. Angels are tiresome. Men are worse. In all the long dark, only one person ever asked for Zabulon: a girl at the water\'s edge.'},
  {id:'raphon',n:'Raphon',r:'The Envoy',foes:['Zabulon'],bg:'august3_altar',envoy:1,
    t:'Raphon has carried heaven\'s orders since before the Church had a name, and has carried out every one. Some of it the histories remember; most of it they were never allowed to. Raphon does not ask what the orders are for. That was never the question. Twelve were sent. Raphon is the one who comes back.'}];

const Gallery=(()=>{
  const CW=180,CH=170,ALL=/[?&]gallery\b/.test(location.search),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const has=g=>ALL||(g.free?got().length>0:got().includes(g.id));
  function got(){return(Prog.p.gallery=Prog.p.gallery||[])}
  // a soundly beaten foe: every card it stands on; returns the new ones (so the win screen could name them)
  function earn(key){const G=got(),add=GALLERY.filter(g=>g.foes&&g.foes.includes(key)&&!G.includes(g.id)).map(g=>g.id);if(add.length){G.push(...add);Prog.save()}return add}
  const open=()=>ALL||got().length>0;
  try{Object.keys(Prog.run.flags||{}).forEach(k=>{if(k.startsWith('sound_'))earn(k.slice(6))})}catch(e){}  // sound beatings from the journey in progress before the Gallery existed
  const imgs={};function img(src){if(!imgs[src]){const i=new Image();i.src=src+'?v=dev';imgs[src]=i}return imgs[src]}
  const ready=i=>i.complete&&i.naturalWidth;
  // card art, art pixels 1:1 (the page scales the canvas whole, pixelated): the backdrop's middle, darkened a touch so the
  // figure reads, then the figure standing on the card's bottom edge as on the stage (comp space: frame at 18,30)
  function paint(c,g,lit){const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#0a080c';x.fillRect(0,0,CW,CH);
    const bg=img('img/bg/'+g.bg+'.png'),parts=[bg];
    const draw=()=>{x.fillStyle='#0a080c';x.fillRect(0,0,CW,CH);
      if(ready(bg))x.drawImage(bg,Math.round((bg.naturalWidth-CW)/2),Math.max(0,Math.round((bg.naturalHeight-CH)*.55)),CW,CH,0,0,CW,CH);
      x.fillStyle='rgba(10,8,12,'+(lit?.28:.6)+')';x.fillRect(0,0,CW,CH);
      const fig=document.createElement('canvas');fig.width=CW;fig.height=CH;const f=fig.getContext('2d');f.imageSmoothingEnabled=false;
      if(g.art==='vane'){const v=img('img/bodies/Vane_scene.png');if(ready(v))f.drawImage(v,-18,-19)}
      else if(g.art){const a=g.art,fr=img('img/bodies/'+a+'_frames.png'),M=ART_IMPORTED[a]||{};
        const w=a==='Zabulon'||a==='August3'?img('img/bodies/'+a+'_wings.png'):null;if(w&&ready(w))f.drawImage(w,-18,-19);
        if(ready(fr))f.drawImage(fr,0,0,180,159,0,CH-159,180,159)}
      else if(g.cameo!=null){const s=img('img/summons.png'),W=86,H=67,X=(CW-W)>>1,Y=CH-H-26;
        f.fillStyle='#0a080c';f.fillRect(X-3,Y-3,W+6,H+6);f.fillStyle='#8a6a2a';f.fillRect(X-2,Y-2,W+4,H+4);f.fillStyle='#0a080c';f.fillRect(X-1,Y-1,W+2,H+2);
        if(ready(s))f.drawImage(s,0,g.cameo*H,W,H,X,Y,W,H)}
      else if(g.crow&&typeof Crow!=='undefined'){const k=Crow.frame('perch');if(k)f.drawImage(k,(CW-k.width*2)>>1,CH-k.height*2-22,k.width*2,k.height*2)}  // twice the crow's stage size: a lone crow at 1x was a speck
      else if(g.envoy){const e=img('img/envoy.png');if(ready(e))f.drawImage(e,130,0,130,173,(CW-130)>>1,CH-150,130,173)}  // the reveal: hood back, halo
      if(!lit){f.globalCompositeOperation='source-in';f.fillStyle='#141018';f.fillRect(0,0,CW,CH)}  // locked: the silhouette only
      x.drawImage(fig,0,0)};
    if(g.art&&g.art!=='vane')parts.push(img('img/bodies/'+g.art+'_frames.png'));
    draw();parts.forEach(i=>{if(!ready(i))i.addEventListener('load',draw,{once:true})});
    if(g.cameo!=null){const s=img('img/summons.png');if(!ready(s))s.addEventListener('load',draw,{once:true})}
    if(g.envoy){const e=img('img/envoy.png');if(!ready(e))e.addEventListener('load',draw,{once:true})}
    if(g.art==='vane'){const v=img('img/bodies/Vane_scene.png');if(!ready(v))v.addEventListener('load',draw,{once:true})}
    if(g.art==='Zabulon'||g.art==='August3'){const w=img('img/bodies/'+g.art+'_wings.png');if(!ready(w))w.addEventListener('load',draw,{once:true})}}
  let el=null;
  function close(){if(el){el.remove();el=null}}
  function grid(){const b=el.querySelector('.jbody'),n=GALLERY.filter(has).length;el.querySelector('.jhead span').textContent='Gallery';
    b.innerHTML=`<p class="gcount">${n} of ${GALLERY.length}</p><div class="ggrid">${GALLERY.map((g,i)=>{const on=has(g);
      return`<button type="button" class="gcard${on?'':' locked'}" data-i="${i}"${on?'':' aria-disabled="true"'}><canvas width="${CW}" height="${CH}" aria-hidden="true"></canvas><span>${on?esc(g.n):'???'}</span></button>`}).join('')}</div>`;
    b.querySelectorAll('.gcard').forEach(c=>paint(c.querySelector('canvas'),GALLERY[+c.dataset.i],has(GALLERY[+c.dataset.i])));b.scrollTop=0}
  function page(i){const g=GALLERY[i],b=el.querySelector('.jbody');el.querySelector('.jhead span').textContent=g.n;
    b.innerHTML=`<div class="gpage"><canvas width="${CW}" height="${CH}" aria-hidden="true"></canvas><section><h4>${esc(g.r)}</h4><p>${esc(g.t)}</p></section><button type="button" class="btn alt gback">All cards</button></div>`;
    paint(b.querySelector('canvas'),g,true);b.scrollTop=0}
  function show(){close();el=document.createElement('div');el.id='journal';el.className='gallery';el.setAttribute('role','dialog');el.setAttribute('aria-label','Gallery');
    el.innerHTML='<div class="jhead"><span></span><button type="button" class="jclose" aria-label="Close">✕</button></div><div class="jbody"></div>';
    document.body.appendChild(el);grid();
    el.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
      if(t.classList.contains('jclose')){if(el.querySelector('.gpage'))grid();else close();return}
      if(t.classList.contains('gback')){grid();return}
      if(t.classList.contains('gcard')){if(t.classList.contains('locked')){t.classList.remove('nope');void t.offsetWidth;t.classList.add('nope');try{Sfx.clunk()}catch(_){}return}
        try{Sfx.clunk(true)}catch(_){}page(+t.dataset.i)}})}
  return{show,open,earn,close};
})();
