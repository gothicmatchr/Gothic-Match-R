// The quiet beat between fights and the papers found on the road (Jamil 5 Dec: "build the story up").
// After "Next battle" the music fades right down, the beaten place stays on screen with only its own ambience, and either
// a paper found there is read (a letter, a ledger page, a log) or one quiet line is written. Papers are kept in the
// journal under the day they were found. Not in the Long Night. Text rules: docs/VOICES.md (no blood, no thou, nobody
// genders Raphon). Papers are other people's words: each keeps its writer's voice.
// k: foe key. w: where it was found. h: what it is. t: the text (\n = new paragraph). s: signature. q: a quiet line instead.
const PAPERS={
  Jack:{w:"In Poor Jack's coat",h:'A carter\'s waybill',t:"Gilt Anchor Company. Waybill no. 114. Twelve crates: bolts of silk, Spanish wine, two casks of lamp oil. By the coast road to Hastinges.\nAcross it, in pencil: Received, all of it. Carter and boy also. Ropewalk, after dark.\nIn the corner, a small mark burned clean through the paper, like a brand."},
  Harrow:{w:'Under the bar of the Old Golden Cross',h:'A pay chit',t:"Harrow. For the quarter: the shore kept empty, the caves kept quiet, nobody asking after the carts. Four guineas, and the usual from the Eleanor's hold.\nSpend it loudly. It makes you look stupid, which helps.",s:'D.'},
  Kell:{w:"Folded inside Keller's cap",h:'A letter, never sent',t:"Mr Vane, sir. The beasts are a story for carters. There\'s men that take the carts at the ropewalk, and the drivers with them as well. They call us hands.\nI count crates by day and people by night. Forty-one so far, all taken down to the water, none come back.\nIf you send another, sir, send the Law. Whatever comes up this road, they are waiting for it.",s:'W. Keller'},
  Varro:{w:"In Kostya's hatband",h:'A note in a square, heavy hand',t:"K. Stay in town. Rob nobody. Andi will see to you.\nIf a stranger in a blue hood comes along, you let them pass and you come and find me in the cellar. Do not be brave.",s:'I.'},
  Morwen:{w:"Pressed in Morwen's prayer book",h:'A note in a soft, careful hand',t:"Sister. Their glass dripped again last night. One drop, at low tide, just as you said.\nThe Lady tells me only some of it, but what is coming will unmake it all.\nKeep the candle lit for me. I will come in the moon\'s dark."},
  August:{q:"Where August had stood on the cliff there was no print at all in the wet grass, though the grass all round was trodden flat."},
  Oren:{w:"The Eleanor's log, the last page",h:'A ship\'s log',t:"4th. Lay off the harbour. Took the brig Margaret, cargo and crew, eleven. All of it to the counting house. D. paid in silver.\n5th. Fog.\n6th. A stranger on the coast road. Harrow says leave it be. I'll not."},
  Dask:{w:"From Dask's ledger, the last page",h:'A ledger',t:"For the Lady, since Lammas. Crates: 212. Pumps: 3. Casks: 40. Hands: 64. Returned: none.\nIn the margin, in the same fine hand: The Envoy. I have read of this kind in older ledgers than mine. Pay it anything. Do not let it reach the caves."},
  Miguel:{w:"Sewn into Miguel's cloak",h:'A sealed letter in a foreign hand',t:"Señor Ibarra. Our friends in the city are content. The girl has the glass, and the boat is promised for Sunday. The Cardinal suspects nothing.\nKeep the island, and keep your mouth shut. Should the stranger come, burn this.",s:'A friend in Cádiz'},
  August2:{q:"That night the church bell in Hastinges rang once, at midnight. In the morning, no one would say who rang it."},
  Gang:{w:'On the one who stayed',h:'Orders, inked on grey cloth',t:"Take the dogs to the flats. Hold the stranger there until the tide turns.\nDo not speak to the stranger. Do not look at the stranger's face.\nBy the Lady's word."},
  Lorcan:{w:"In Jack Lorcan's breastplate",h:'A contract',t:"Engaged for the season: J. Lorcan, captain. Isolde, sword. Andressa, bow. Kostya, general duties. To guard the Lady's works on this coast. Paid in full, in advance.\nBelow, in another hand: Andi. If I don't come back, take the others and go inland. Don't wait for Sunday."},
  Isolde:{w:"Folded small inside Isolde's glove",h:'A letter, never sent',t:"Jack. I don't write well, so this is short.\nWhen this is done we take the money and the boat, and we don't come back to this coast.\nI don't like the hooded man's gift. The blade is cold even in my hand. Burn this.",s:'Is.'},
  Aisling:{w:'On the altar, under the glass',h:'A page in a soft hand',t:"Angel. I knew they would send one of you. They always send one when someone asks for what the Church took.\nI will not ask you to understand. Only be late."},
  August3:{q:"I never reached the glass. The black water stood up behind the altar, and something walked out of it."}
};

const Interlude=(()=>{
  const esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const has=k=>!!PAPERS[k]&&!NIGHT_ON&&!/noprelude|nointerlude/.test(location.search);
  function keep(k){const P=PAPERS[k];if(!P||!P.t)return;const r=Prog.run;r.papers=r.papers||{};if(r.papers[k])return;r.papers[k]=1;Prog.save()}
  // the paper as journal HTML (progress.js puts it under the entry of the same foe)
  const html=k=>{const P=PAPERS[k];return`<div class="paper"><p class="ip-w">${esc(P.w)}</p><p class="ip-h">${esc(P.h)}</p>${P.t.split('\n').map(l=>`<p>${esc(l)}</p>`).join('')}${P.s?`<p class="ip-s">${esc(P.s)}</p>`:''}</div>`};
  function show(k,then){if(!has(k)){then();return}const P=PAPERS[k];keep(k);
    Music.quiet(true,2.5);const el=document.createElement('div');el.id='interlude';el.setAttribute('role','dialog');el.setAttribute('aria-label',P.t?P.h:'A quiet moment');
    let i=0;const ink=s=>esc(s).split(/\s+/).map(w=>`<span style="animation-delay:${900+(i++*70)}ms">${w}</span>`).join(' ');
    el.innerHTML=P.t?`<div class="sheet"><p class="ip-w">${esc(P.w)}</p><p class="ip-h">${esc(P.h)}</p>${P.t.split('\n').map(l=>`<p>${ink(l)}</p>`).join('')}${P.s?`<p class="ip-s">${ink(P.s)}</p>`:''}</div><button type="button" class="btn">Fold it away</button>`
      :`<p class="quiet">${ink(P.q)}</p><button type="button" class="btn">Go on</button>`;
    document.body.appendChild(el);const btn=el.querySelector('.btn');let done=false,gone=false;
    const finish=()=>{if(done)return;done=true;el.classList.add('done')};const ft=setTimeout(finish,900+i*70+600);
    const close=()=>{if(gone)return;gone=true;clearTimeout(ft);el.classList.add('out');Music.quiet(false,1.5);setTimeout(()=>{el.remove();then()},700)};
    el.addEventListener('click',ev=>{if(!done){finish();if(window.uiArm)uiArm();return}if(ev.target===btn)close()});
    requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('on')))}
  return{show,html,has};
})();
