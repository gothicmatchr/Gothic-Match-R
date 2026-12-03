// Gothic Match R V2 art: master palette and the art switch.
// ?art=v2 turns the new pixel-art pipeline on, ?art=v1 turns it off; the choice is remembered.
let ART2=false;
try{const q=new URLSearchParams(location.search).get('art');if(q==='v1'||q==='v2')localStorage.setItem('gothicmatchr-art',q);
  ART2=(q||localStorage.getItem('gothicmatchr-art'))==='v2'}catch(e){}
if(ART2)document.documentElement.classList.add('art2');
// Ramps run dark -> light. Shadows lean violet/blue, highlights lean warm gold.
const RAMPS={
  obsidian:['#0a080c','#141018','#1f1a24','#2c2533','#3d3445','#544a5c'],
  midnight:['#0e1424','#1a2540','#2c3d63','#4a6290'],
  moon:['#6f86ab','#8fa6c8','#c4d2e6','#eef2f8'],
  oxblood:['#1e060a','#2a0a10','#4a1018','#6e1a22','#9a2a2e','#c24a44','#e07a60'],
  gold:['#2a1c0a','#3a2a10','#6b4e1e','#a07a32','#c9a24a','#e8d08a','#fff2c4'],
  silver:['#1c1e26','#2e3240','#4a505e','#6e7684','#9aa2ae','#c4cad2','#eceef2'],
  verdigris:['#12241f','#1e3a36','#2f5e55','#4f8a7a','#8cc0aa'],
  violet:['#140a20','#1e1030','#3a2058','#5e3a8a','#9a72c4','#cdb4ec'],
  skin:['#2a1418','#4a2828','#7a4a3c','#a8735a','#cf9e80','#ecc8aa','#fbe6d2'],
  leather:['#1a100c','#2a1a12','#4a3020','#6e4a30','#9a6a44','#c4945e'],
  rose:['#4a1430','#8a2450','#c8507a','#f0a0bc'],
  bone:['#6a5e4e','#a89880','#d8ccb4','#f4ecdc'],
  // jewel ramps: only the gems use these, so they glow against the muted world
  sapphire:['#0e1438','#1a2a6e','#2a48a8','#3e6ed0','#6a9ae8','#b0d0f8','#eef6ff'],
  emerald:['#0a2418','#124a2c','#1e7442','#34a05a','#6cc884','#b8ecc4','#f0fff4'],
  amethyst:['#1a0a30','#34145e','#5a2894','#8048c4','#ac80e0','#dcc4f8','#fbf4ff'],
  garnet:['#3a0a1e','#6e1438','#a8245a','#d84a80','#f08ab0','#fcd0e0','#fff4f8'],
  // enemy-only ramps (ENEMY_ONLY): used only by enemies that list them in FOES[].ramps, so others never snap to them
  pale:['#2a1826','#4a2a3e','#6e4a5e','#9a7480','#c8a6aa','#e8cfcc','#fbefec'],   // cool, moon-pale skin (Morwen)
  vsteel:['#22162e','#36264a','#4e3c68','#6a5888','#8a78a8','#b0a2c8','#dcd2ec'], // violet-blued plate (Morwen)
  osteel:['#14170f','#232a1c','#36402c','#4c5840','#66725a','#8a9478','#bcc2ac'], // olive-blackened garrison plate (Oren)
  flush:['#6e3a4c','#9a5a6c','#c4848e','#e2aab0','#f4ccce'],                       // blush, lids, lips (Morwen)
  isoldeOwn:['#181115','#201117','#1c1416','#2d1218','#281719','#381217','#3e1728','#461317','#381e1e','#551317','#46211f','#4e2134','#601417','#552621','#5a2040','#6c1517','#631e37','#791617','#632f28','#682c22','#851716','#633c56','#901815','#7b3527','#8d3a29','#a6231a','#993c27','#8a4f3d','#bc2b1b','#a24c34','#c72f1b','#af4d2d','#d1321a','#a76349','#be603e','#c56b24','#a97592','#d07548','#e88c54','#e98f30','#e99762','#eb975a','#ed9d5f','#d0aabc','#e5a978','#fbc066','#f1d3dc','#fadfc5'],  // Isolde's whole frames: GPT's own colours (import_frames.py --own)
  tan:['#4a2416','#724023','#a4693c','#d08050','#f2a46c','#f8c896']};                   // sun-browned labourer's skin (Kell; GPT's tones fell between skin and gold)
const ENEMY_ONLY={isoldeOwn:1,pale:1,vsteel:1,osteel:1,flush:1,tan:1};
// backdrop-only ramps (Jamil 1 Dec): GPT backdrops snap to the world ramps plus these (tools/art/import_bg.py); never in PAL,
// so characters never snap to them. crimson = painted wood, coach, rags; plaster = warm whitewash and lime greys.
const SCENE_RAMPS={
  crimson:['#24100f','#3e1a18','#5a2622','#7a322a','#9e4232','#c05a3e'],
  plaster:['#2a2622','#3e3832','#565048','#726a5e','#908676','#b0a694','#d0c8b6','#ece6d8']};
// flat lookup: PAL[i] = {r,g,b,ramp,idx}
const JEWELS={sapphire:1,emerald:1,amethyst:1,garnet:1};  // gem-only ramps stay out of PAL, so enemy art never snaps to them
const PAL=[];const RAMPKEYS=Object.keys(RAMPS).filter(k=>!JEWELS[k]);
for(const k of RAMPKEYS)RAMPS[k].forEach((h,i)=>{const n=parseInt(h.slice(1),16);PAL.push({r:n>>16,g:(n>>8)&255,b:n&255,ramp:k,idx:i})});
