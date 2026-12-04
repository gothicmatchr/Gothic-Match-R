// The road map (Jamil: branching paths, chosen on a map): shown before a fork in the route (ROUTE in progress.js).
// A small pixel map of the coast in palette colours, drawn at a whole-number scale: the road travelled so far in gold,
// the two roads on offer as dotted lines to marked places, and a parchment card with one button per road.
const RouteMap=(()=>{
  const AW=128,AH=88;  // art pixels
  const PLACE={Jack:[18,16,'Hastinges alleys'],Harrow:[26,22,'The Old Golden Cross'],Kell:[22,34,'The ropewalk'],Varro:[12,48,'The salt-marsh road'],
    Morwen:[56,10,'The cliff chapel'],August:[44,30,'The cliff road'],Oren:[86,30,"The smugglers' cove"],Dask:[58,54,"Dask's fort"],
    August2:[72,62,'The road to the bay'],Lorcan:[86,70,'The road to the bay'],Isolde:[100,64,'The sea-caves'],
    Gang:[82,72,'The bay road'],Miguel:[72,44,'The island fort'],Aisling:[108,78,'The drowned chapel'],August3:[112,82,'The black water'],Zabulon:[120,72,'The cathedral of the twelfth']};
  const DESC={Kell:'The men in grey load their carts at the ropewalk by night. Someone guards them.',Varro:'A highwayman holds the marsh road. He robs purses, he says, never caravans.',
    Morwen:'A woman folk call a witch keeps the ruined chapel, and a crow keeps her.',
    Oren:"A pirate captain hides his ship in the cove below the cliffs.",
    Lorcan:'A man who limps when it suits him watches the road down to the bay.',
    Isolde:"The cult's enforcer stands guard where the sea-caves begin.",
    Gang:'Grey coats and dogs wait in the reeds along the bay road.',Lorcan:''};
  const ODD={Lorcan:'Where the gulls will not fly'};  // a secret road: faint on the map, no description
  function art(trail,opts){const c=document.createElement('canvas');c.width=AW;c.height=AH;const x=c.getContext('2d');
    const R=RAMPS,px=(X,Y,col)=>{x.fillStyle=col;x.fillRect(X,Y,1,1)};
    // sea, then land: a coast that runs from the top right down to the bay at the bottom right
    x.fillStyle=R.midnight[1];x.fillRect(0,0,AW,AH);
    for(let Y=0;Y<AH;Y++){const coast=70+Math.round(Math.sin(Y*.18)*6+Y*.32+Math.sin(Y*.53)*2);
      for(let X=0;X<AW;X++){if(X<coast){const n=((X*7+Y*13)%11)/11;px(X,Y,n<.15?R.obsidian[3]:n<.6?R.obsidian[2]:R.leather[1])}
        else if(X<coast+2)px(X,Y,R.moon[2]);else if(((X+Y*3)%9)===0)px(X,Y,R.midnight[2])}}
    // the bay at the bottom right, and the marsh at the left
    for(let Y=70;Y<AH;Y++)for(let X=88;X<AW;X++)if(Math.hypot(X-108,Y-84)<16)px(X,Y,((X+Y)&1)?R.midnight[1]:R.midnight[2]);
    for(let Y=40;Y<60;Y++)for(let X=2;X<26;X++)if(((X*3+Y*5)%7)<2)px(X,Y,R.verdigris[1]);
    const line=(a,b,col,dot)=>{const[x0,y0]=a,[x1,y1]=b,n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));
      for(let i=0;i<=n;i++){if(dot&&(i%3)===2)continue;px(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),col)}};
    for(let i=1;i<trail.length;i++)line(PLACE[trail[i-1]],PLACE[trail[i]],R.gold[4]);
    const here=PLACE[trail[trail.length-1]];
    for(const k of opts)line(here,PLACE[k],ODD[k]?R.obsidian[3]:R.bone[3],true);
    // 7x7 pixel icons per stop (Jamil): '#' = main colour, '+' = light, '.' = dark; drawn centred on the place
    const ICON={Jack:['...#...','...#...','...#...','..###..','...+...','...+...','.......'],             // a knife
      Harrow:['.......','.####..','.#++#+.','.#++#.+','.#++#+.','.####..','.......'],                          // a tankard
      Varro:['.#.....','..#..+.','...#+..','...+#..','..+..#.','.+....#','.......'],                           // an arrow
      Kell:['....##.','...####','....##.','...#...','..#....','.#.....','.......'],                           // a club
      Morwen:['...#...','..###..','...#...','...#...','.#####.','.#+.+#.','.#####.'],                          // the chapel
      August:['......+','.....#.','....#..','.#.#...','..#....','.#.#...','.......'],August2:null,               // a sword
      Oren:['...#...','..###..','...#...','...#...','#..#..#','.#.#.#.','..###..'],                            // an anchor
      Dask:['#.#.#.#','#######','#+###+#','#######','##...##','##...##','.......'],                            // the fort
      Isolde:['.......','.#####.','.#+++#.','.#+++#.','..#+#..','...#...','.......'],                          // a shield
      Gang:['.......','..###..','.#...#.','.#.#.#.','.#...#.','.#####.','.......'],                            // a hood
      Lorcan:['.......','.####..','.#.....','.###...','.#.....','.#.....','.......'],                          // (secret) a pick? kept plain
      Aisling:['..###..','..#+#..','..#+#..','...#...','..###..','.......','.......'],                         // the glass
      August3:['...#...','..#+#..','.#+++#.','.#+++#.','..###..','.......','.......']};                       // the black water
    ICON.August2=ICON.August;ICON.Lorcan=['.......','..###..','..#.#..','...#...','..#....','.......','.......'];  // a question
    const icon=(k,main,light,dark)=>{const I=ICON[k];if(!I)return false;const[X,Y]=PLACE[k];
      for(let r=0;r<7;r++)for(let c=0;c<7;c++){const ch=I[r][c];if(ch==='.')continue;px(X-3+c,Y-3+r,ch==='+'?light:ch==='#'?main:dark)}return true};
    const mark=([X,Y],col,big)=>{px(X,Y,col);px(X-1,Y,col);px(X+1,Y,col);px(X,Y-1,col);px(X,Y+1,col);
      if(big){px(X-2,Y,col);px(X+2,Y,col);px(X,Y-2,col);px(X,Y+2,col);px(X,Y,R.bone[3])}};
    const ring=([X,Y],col)=>{for(let a=0;a<40;a++){const t=a/40*Math.PI*2;px(Math.round(X+Math.cos(t)*5),Math.round(Y+Math.sin(t)*5),col)}};
    // places already beaten are spent (Jamil: the map changes as you win): dim gold, their light out; the newest one snuffs in live (lights())
    for(const k of trail)if(!icon(k,R.bone[0],R.bone[1],R.obsidian[4]))mark(PLACE[k],R.bone[0]);
    c.icon=(g,k,main,light,dark)=>{const I=ICON[k];if(!I)return;const[X,Y]=PLACE[k];  // the same icon onto another canvas (lights())
      for(let r=0;r<7;r++)for(let q=0;q<7;q++){const ch=I[r][q];if(ch==='.')continue;g.fillStyle=ch==='+'?light:ch==='#'?main:dark;g.fillRect(X-3+q,Y-3+r,1,1)}};
    opts.forEach(k=>{if(ODD[k]){mark(PLACE[k],R.obsidian[4]);return}ring(PLACE[k],R.oxblood[5]);if(!icon(k,R.oxblood[6]||R.oxblood[5],R.bone[3],R.oxblood[3]))mark(PLACE[k],R.oxblood[5],true)});
    icon('August3',R.violet?R.violet[4]:R.oxblood[3],R.violet?R.violet[6]:R.bone[3],R.midnight[1]);  // the black water, always waiting  // the black water, always waiting
    return c}
  // the living layer over the map: a lamp at every place still waiting, the old town's windows going dark one a day toward Sunday,
  // the place just beaten snuffing out (its icon fades from bright to spent, a curl of smoke), the road on offer breathing
  const LAMPS=['Harrow','Kell','Varro','Morwen','August','Oren','Dask','Isolde','Gang','Aisling'];  // no secret places
  const TOWN=[[8,10],[11,7],[13,12],[9,15],[25,9],[28,12],[31,16],[8,21],[12,24],[31,7]];
  function lights(c,base,trail,opts,t){const x=c.getContext('2d'),R=RAMPS,px=(X,Y,col,a)=>{x.globalAlpha=a==null?1:a;x.fillStyle=col;x.fillRect(X,Y,1,1)};
    x.globalAlpha=1;x.drawImage(base,0,0);const fl=k=>.75+.25*Math.sin(t*(5+k%3)+k*2.1)*Math.sin(t*1.7+k);
    const last=trail[trail.length-1],busy=new Set([...trail,...opts]);
    LAMPS.forEach((k,i)=>{if(busy.has(k)||(k==='August'&&trail.includes('August2')))return;const[X,Y]=PLACE[k],f=fl(i);
      px(X,Y,R.gold[6],f);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])px(X+dx,Y+dy,R.gold[3],.45*f)});
    const lit=Math.max(1,TOWN.length-trail.length+1);
    TOWN.forEach(([X,Y],i)=>{if(i<lit-1)px(X,Y,R.gold[5],.6+.4*fl(i+3));
      else if(i===lit-1&&trail.length>1){const k=Math.max(0,1-(t-.9)/.5);if(k>0)px(X,Y,R.gold[5],k)}});
    if(last&&trail.length>1){const k=Math.max(0,Math.min(1,1-(t-.4)/1));  // snuff: bright over spent
      if(k>0){x.globalAlpha=k;base.icon(x,last,R.gold[5],R.bone[3],R.gold[3]);x.globalAlpha=1}
      const[X,Y]=PLACE[last];for(let j=0;j<4;j++){const s=t-.7-j*.22;if(s<0||s>1.6)continue;  // smoke rising from the place
        px(X+Math.round(Math.sin(s*4+j)*1.5),Y-4-Math.round(s*7),j&1?R.obsidian[5]:R.silver[3],.8*(1-s/1.6))}}
    const b=.5+.5*Math.sin(t*3.2);opts.forEach(k=>{if(ODD[k])return;const[X,Y]=PLACE[k];  // the roads on offer breathe
      for(let a=0;a<16;a++){const q=a/16*Math.PI*2;px(Math.round(X+Math.cos(q)*6),Math.round(Y+Math.sin(q)*6),R.oxblood[6],.35*b)}});
    x.globalAlpha=1}
  function show(i,opts,then){const order=Prog.order(),trail=order.slice(0,i).filter(n=>n>=0).map(n=>FOES[n].key);
    const el=document.createElement('div');el.id='routemap';el.setAttribute('role','dialog');el.setAttribute('aria-label','Choose your road');
    el.innerHTML=`<div class="leaf"><div class="jtop"><span>The road on</span><span class="jd">${journalDateFor(i)}</span></div><div class="mapbox"></div>`+
      `<p class="hint">${opts.length>2||opts.some(k=>ODD[k])?'The roads part. Something else is out there, too.':'Two roads. You will not walk both.'}</p><div class="roads">${opts.map(k=>ODD[k]?`<button type="button" class="road odd" data-k="${k}"><small>${ODD[k]}</small></button>`:`<button type="button" class="road" data-k="${k}"><b>${PLACE[k][2]}</b><small>${DESC[k]||''}</small></button>`).join('')}</div></div>`;
    document.body.appendChild(el);const base=art(trail,opts),box=el.querySelector('.mapbox'),c=document.createElement('canvas');
    c.width=AW;c.height=AH;box.appendChild(c);const t0=performance.now(),tick=()=>{if(!el.isConnected)return;lights(c,base,trail,opts,(performance.now()-t0)/1000);requestAnimationFrame(tick)};tick();
    const fit=()=>{const s=Math.max(1,Math.floor(Math.min(box.clientWidth,innerHeight*.42)/AW));c.style.width=AW*s+'px';c.style.height=AH*s+'px'};fit();
    requestAnimationFrame(()=>el.classList.add('on'));if(window.uiArm)uiArm();Sfx.forge&&Sfx.forge();
    el.querySelectorAll('.road').forEach(b=>b.addEventListener('click',()=>{Prog.choose(i,b.dataset.k);el.classList.remove('on');
      setTimeout(()=>{el.remove();then&&then()},350)}))}
  return{show};
})();
