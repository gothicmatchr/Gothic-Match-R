// Story scenes. The player (the Envoy: hooded travel cloak, seen only from behind, never named or gendered) stands in the
// lower left; the character they talk to stands on the right facing us (the enemy figure, or a story NPC built the same way).
// The board, chalices and HUD give way to the stage for the scene, and a parchment dialogue box runs along the bottom:
// lines type out, a tap finishes a line, the next tap moves on; at reply points the Envoy picks one of 2-3 replies, which
// changes a line or two. Scripts live in STORY: an opening scene in the city, and one after each fight with the beaten foe.
//
// Script nodes: {s:'npc'|'you', t:'text'}  or  {ask:[{l:'what the Envoy says', then:[nodes...]}, ...]}
const VANE={key:'Vane',name:'Factor Hollis Vane',unarmed:1,robe:1,sleeve:'#3a2a1c',hp:1,arm:[[1,1,1],[1,1,1],[1,1,1],[1,1,1]],
  skin:'#d8b49a',hair:'#8a847a',cape:'#2a1418',lining:'#6a4a2a',gem:'#c9a24a',style:'short',beard:1,cloth:'#4a1a22',armour:'#4a1a22',iris:'#4a3a2a',
  trim:'#c9a24a',expr:'weary',scene:{win:['#3a2a1a','#a0703a','#f0c890'],stone:'#2a2422'},eye:'#2a1a12'};
const STORY={
  opening:{npc:VANE,place:'The Gilt Anchor counting-house, in the city',lines:[
    {s:'npc',t:"Ah. The envoy. Sit, sit. Forgive the hour: the Company keeps its own clock."},
    {s:'npc',t:"Three cargoes lost on the coast road this season. Silk, salt, iron. Gone somewhere between the harbour and our warehouses."},
    {ask:[{l:"Bandits, surely.",then:[{s:'npc',t:"So the magistrate says. The carters say beasts. Wild things that tear a wagon open and leave nothing of the drivers but their boots."}]},
          {l:"Why send me?",then:[{s:'npc',t:"Because you are discreet. And because the last man I sent has not written back."}]}]},
    {s:'npc',t:"It is one of the coast towns. Which one, I cannot say. Find where my goods are going, and who is taking them."},
    {s:'npc',t:"Travel plain. Outsiders are not loved out there."},
    {s:'you',t:"I'll find your cargo."}]},
  after:{
    Morwen:[
      {s:'npc',t:"Enough... enough. You are not one of them. I can smell it on you: city soot, not grave-dirt."},
      {ask:[{l:"One of whom?",then:[{s:'npc',t:"The ones who wear a sigil under their sleeves. They meet below the tide-line. They are gathering."}]},
            {l:"Where are the cargoes?",then:[{s:'npc',t:"Goods are only half of what they take. They take people too. Unwilling hands, to haul and dig and kneel for them."}]}]},
      {s:'npc',t:"I meddled with small magics. What sleeps under that coast is not small. Something old wants feeding, envoy."},
      {ask:[{l:"Then help me stop it.",then:[{s:'npc',t:"Help? Ask me again when you have lived through the road."}]},
            {l:"You'll answer for your own part.",then:[{s:'npc',t:"Everyone answers, in the end. I would rather answer to you than to them."}]}]}],
    Varro:[
      {s:'npc',t:"I yield! I yield. Hah... you fight like a tax collector."},
      {ask:[{l:"You rob carts on this road.",then:[{s:'npc',t:"A purse here, a mule there! Not whole caravans. I'm a gentleman of the road, not a... a vanisher of wagons."}]},
            {l:"Seen any beasts?",then:[{s:'npc',t:"Seen? Heard. Something howls down by the salt marsh. My crew won't ride that stretch after dark. Neither will I. Not that I'm afraid."}]}]},
      {s:'npc',t:"There's a town down the coast. Brackmoor. Fishermen, smugglers, nobody friendly. Start in the alleys. Somebody there always knows."},
      {s:'you',t:"Brackmoor, then."}],
    Jack:[
      {s:'npc',t:"Don't... don't hurt Mutt. He's done nothin'."},
      {ask:[{l:"Why rob me?",then:[{s:'npc',t:"Why? Look at me. Look at this place. Nobody works the docks no more. The ships come in, and the crews... don't come out."}]},
            {l:"Who buys stolen goods here?",then:[{s:'npc',t:"Buys? Nobody buys. Men in grey come at night and take. Crates, barrels... and anybody walkin' alone."}]}]},
      {s:'npc',t:"Folk here don't trust outsiders. The last ones askin' questions went up to see the Captain at the garrison. Never came back down the hill."},
      {ask:[{l:"Then I'll go up the hill.",then:[{s:'npc',t:"Your funeral, kind ser. ...Thanks for not finishin' me."}]},
            {l:"Here. Buy the dog some bread.",then:[{s:'npc',t:"...You're a strange one, city-folk. Mind yourself up there."}]}]}],
    Oren:[
      {s:'npc',t:"Hold. I yield the gate. ...You fight for the city?"},
      {ask:[{l:"What does the garrison guard?",then:[{s:'npc',t:"We were told: the warehouses below. Locks, ledgers, no questions. I have asked no questions for a year."}]},
            {l:"Where are the missing people?",then:[{s:'npc',t:"Below the fort, cellars run down to the sea. I was ordered never to open them. At night I hear the chains."}]}]},
      {s:'npc',t:"The orders come sealed, from the warlord who holds this coast. Dask. And Dask answers to someone I have never seen."},
      {s:'you',t:"Then I'll ask Dask."}],
    Dask:[
      {s:'npc',t:"HA... you... hit... strong."},
      {ask:[{l:"Who do you serve?",then:[{s:'npc',t:"Dask serves no man! ...Dask serves the Tide-Mother. She gives strength. She asks for hands. Many hands."}]},
            {l:"Where do the cargoes go?",then:[{s:'npc',t:"Down. Down to the drowned chapel under the bay. All of it. All of them."}]}]},
      {s:'npc',t:"You think you won? She is waking. Soon you will hear her sing."},
      {s:'you',t:"Then that is where I'm going."}]}};

// the Envoy from behind: a deep hood, a long travel cloak with folds, a satchel strap across the back.
// Pixel art on a 96x128 grid in palette colours (dark blue cloak, leather, wood), dithered cloth, a moonlit rim on both edges.
const Envoy=(()=>{let cache=null;
  const K=1.35,DW=96,DH=128;  // drawn on a 96x128 design grid at x1.7: the Envoy is nearer the camera, so bigger, with the same pixel size
  function art(){if(cache)return cache;const W=Math.round(DW*K),H=Math.round(DH*K),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),id=x.createImageData(W,H),d=id.data,px={};
    const M=RAMPS.midnight,O=RAMPS.obsidian,L=RAMPS.leather,G=RAMPS.gold,Mn=RAMPS.moon;
    const inPoly=(X,Y,p)=>{let q=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[xi,yi]=p[i],[xj,yj]=p[j];if((yi>Y)!==(yj>Y)&&X<(xj-xi)*(Y-yi)/(yj-yi)+xi)q=!q}return q};
    const P1=(X,Y,col)=>{if(X>=0&&Y>=0&&X<W&&Y<H)px[Y*W+X]=col};
    const P=(X,Y,col)=>{for(let y=Math.floor(Y*K);y<Math.ceil((Y+1)*K);y++)for(let x2=Math.floor(X*K);x2<Math.ceil((X+1)*K);x2++)P1(x2,y,col)};
    const fill=(pts,shade)=>{for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const u=(X+.5)/K,v=(Y+.5)/K;if(inPoly(u,v,pts)){const col=shade(Math.floor(u),Math.floor(v),X,Y);if(col)P1(X,Y,col)}}};
    // cloak: shoulders flaring to the hem, folds, dithered cloth
    const cloak=[[30,40],[66,40],[80,66],[92,H],[4,H],[16,66]];
    fill(cloak,(X,Y,ax,ay)=>{const fold=[22,34,48,61,73].some(f=>Math.abs(X-(f+(Y-60)*(f-48)/180))<1.2&&Y>52);if(fold)return M[0];
      const t=(X-48)/44;let k=1-Math.abs(t)*.6+(Y<70?.25:0);if(((ax+ay)&1)&&k>.72&&k<.8)k-=.1;return k>.9?M[2]:k>.65?M[1]:M[0]});  // dithered cloth
    // the hood: a deep, peaked cowl from behind, falling over the shoulders
    fill([[48,2],[59,8],[64,22],[63,38],[70,46],[26,46],[33,38],[32,22],[37,8]],(X,Y)=>{const k=1-Math.abs(X-48)/18-(Y>38?.25:0);return k>.75?M[3]:k>.45?M[2]:M[1]});
    for(let Y=6;Y<40;Y++)P(48+Math.round((Y-6)*.05),Y,M[1]);                                                   // the hood's seam
    fill([[26,46],[70,46],[74,52],[22,52]],(X,Y)=>Y===46?M[3]:M[2]);                                            // the cowl's hem over the shoulders
    // satchel strap across the back, and the satchel at the left hip
    for(let i=0;i<64;i++){const X=Math.round(64-i*.5),Y=48+i;P(X,Y,L[3]);P(X+1,Y,L[2]);P(X-1,Y,L[1])}
    fill([[14,94],[34,92],[36,112],[12,114]],(X,Y)=>Y<99?L[4]:(X+Y)%5===0?L[2]:L[3]);for(let X=16;X<34;X++)P(X,99,L[1]);P(24,101,G[4]);P(25,101,G[3]);
    // write pixels, a dark outline and a cool moonlit rim on the outer edges
    const on=k=>px[k]!==undefined;
    for(const k in px){const v=parseInt(px[k].slice(1),16),i=k*4;d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255;d[i+3]=255}
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const k=Y*W+X;if(!on(k))continue;const edgeL=X>0&&!on(k-1),edgeR=X<W-1&&!on(k+1),edgeT=Y>0&&!on(k-W);
      if((edgeL||edgeR||edgeT)&&X<80*K){const v=parseInt(Mn[edgeT?1:0].slice(1),16),i=k*4;d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255}}
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const k=Y*W+X;if(on(k))continue;if((X>0&&on(k-1))||(X<W-1&&on(k+1))||(Y>0&&on(k-W))||(Y<H-1&&on(k+W))){const i=k*4;d[i]=5;d[i+1]=4;d[i+2]=7;d[i+3]=255}}
    x.putImageData(id,0,0);return cache=c}
  return{art};
})();

const Story=(()=>{
  let q=[],npcName='',done=null,typing=null,txt='',n=0,box=null,env=null;
  function ensure(){const st=document.getElementById('stage');
    if(!env){const A=Envoy.art();env=document.createElement('canvas');env.id='envoy';env.width=A.width;env.height=A.height;env.getContext('2d').drawImage(Envoy.art(),0,0);env.setAttribute('aria-hidden','true');st.appendChild(env)}
    if(!box){box=document.createElement('div');box.id='sceneBox';box.setAttribute('role','dialog');st.appendChild(box);
      box.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b)return pick(+b.dataset.i);tap()})}}
  function size(){const f=document.querySelector('#foe .fig'),r=f&&f.getBoundingClientRect(),s=r&&r.width?r.width/180:2;env.style.width=env.width*s+'px';env.style.height=env.height*s+'px'}
  function show(node){const you=node.s==='you';box.innerHTML=`<div class="who">${you?'You':npcName}</div><p class="line"></p><div class="next"><span class="more" aria-label="Tap to continue">▼</span></div>`;
    box.classList.toggle('you',you);box.classList.remove('typed');txt=node.t;n=0;const el=box.querySelector('.line');clearInterval(typing);
    typing=setInterval(()=>{n=Math.min(txt.length,n+2);el.textContent=txt.slice(0,n);if(n>=txt.length){clearInterval(typing);typing=null;box.classList.add('typed')}},34)}
  function ask(node){clearInterval(typing);typing=null;box.classList.remove('you','typed');
    box.innerHTML=`<div class="who">You</div><div class="replies">${node.ask.map((o,i)=>`<button type="button" class="btn reply" data-i="${i}">${o.l}</button>`).join('')}</div>`;box._ask=node}
  function pick(i){const node=box._ask;if(!node)return;box._ask=null;const o=node.ask[i];q=[{s:'you',t:o.l},...o.then,...q];step()}
  function tap(){if(box._ask)return;if(typing){clearInterval(typing);typing=null;box.querySelector('.line').textContent=txt;box.classList.add('typed');return}step()}
  function step(){const node=q.shift();if(!node)return end();if(node.ask)ask(node);else show(node)}
  function end(){clearInterval(typing);typing=null;document.body.classList.remove('scening');box.innerHTML='';const d=done;done=null;
    setTimeout(()=>{try{bgStatic=backdrop(foe&&foe.scene?foe:VANE);drawBackdrop(1)}catch(e){}d&&d()},30)}
  // play a script: lines = nodes, name = who the Envoy is talking to (already on stage), then()
  function play(lines,name,then){ensure();q=lines.slice();npcName=name;done=then;document.body.classList.add('scening');
    requestAnimationFrame(()=>{size();try{bgStatic=backdrop(foe);drawBackdrop(1)}catch(e){}step()})}
  return{play,get on(){return document.body.classList.contains('scening')}};
})();
