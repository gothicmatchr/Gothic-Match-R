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
  jackOwn:['#0a0706','#140d0a','#210f0a','#1c130c','#23170e','#30140c','#2a190e','#311c10','#391f11','#461c10','#422212','#452918','#4b2613','#542913','#532e1b','#602f14','#5e341b','#6c3618','#6b3e21','#63432b','#7a3d1a','#784723','#7d4427','#8a4926','#8e5429','#9b4d21','#845a3b','#9e562f','#a2632f','#85706a','#9a6b45','#b36231','#b4733d','#b87436','#ae7b4f','#c97339','#a78e86','#cb8542','#db8748','#d5904e','#db9449','#d19b68','#e89954','#eaa05e','#daaa78','#c8b2a8','#fabd7a','#f6ece3'],  // Jack's whole frames: GPT's own colours (import_whole.py)
  augustOwn:['#0f0d0f','#1b1317','#181915','#281e1c','#2c1c23','#331a1a','#3e271e','#422632','#3f2a2c','#4d2725','#513039','#5f2d27','#563425','#633940','#71332a','#6e3d28','#813b29','#774648','#954328','#894c2e','#9a4a3b','#8c5351','#aa551c','#a35934','#b15538','#a06159','#99765b','#b56c3b','#b36e60','#c6683d','#d36a14','#c6785f','#d8783e','#d18046','#cb876d','#e48943','#de916b','#f28e17','#ed984e','#eea678','#f4a556','#f5aa5c','#e4b290','#fdc149','#fac48d','#fedb7d','#fde1b0','#fef8dc'],  // August's whole frames: GPT's own colours (import_whole.py)
  harrowOwn:['#0e0a08','#1b140e','#27140d','#271d13','#311f12','#3a2313','#452816','#3e2d20','#4f2c17','#4a3525','#582f19','#433c0e','#5f422c','#6f3f24','#594e0f','#7f4425','#744f33','#87502c','#77583f','#97522b','#776613','#8b6240','#ae5f30','#a47047','#9f734e','#b36e3f','#bf6936','#b2794b','#ca7238','#b27f54','#c87b45','#a88e2c','#c28c5a','#db8243','#c89e76','#ec9049','#ea9350','#d59d66','#ee954e','#ee9953','#f5a25b','#e8ac6d','#e7ad71','#e9b173','#e9b277','#f8c080','#efcf9e','#fbf2d8'],  // Harrow's whole frames: GPT's own colours (import_whole.py)
  kellOwn:['#0d0b0a','#19130b','#2a160c','#251c10','#1d1e23','#352515','#3c2310','#282838','#3a2e30','#4b2912','#383655','#4e3623','#463848','#5c3519','#583b3c','#6a3616','#6a3f35','#63452b','#744627','#7d421c','#564f71','#655262','#775434','#894f36','#8b5324','#965021','#815e60','#8b623e','#a6671b','#ae622b','#9d6f44','#a07063','#b56b4a','#c47132','#b07d49','#b27f59','#cc8524','#d9843d','#d89754','#d09b64','#ec984a','#eba230','#f2a356','#f3a85e','#ecb574','#f9b63c','#edb97b','#fce5be'],  // Kell's whole frames: GPT's own colours (import_whole.py)
  varroOwn:['#161212','#1c1d17','#1f2119','#2e2018','#22271b','#2c2327','#2d2e47','#273424','#33341e','#3a3228','#283925','#492f1f','#353f25','#463c3f','#434626','#613d26','#52483e','#52502b','#774629','#57552b','#5e5254','#4e5375','#605727','#5c592c','#645c2a','#695c26','#8d522d','#7e5d3a','#6f6266','#a46033','#817377','#b66937','#a07645','#bc733e','#8e8483','#c87539','#998a8e','#d08247','#db8543','#bf9765','#aa9d9f','#e39151','#e5934b','#e99a52','#beb1b3','#c8bdb1','#e4be86','#d8ccca'],  // Varro's whole frames: GPT's own colours (import_whole.py)
  morwenOwn:['#141114','#20161d','#1c181b','#1d1c1a','#2c1724','#281f21','#342027','#3d1b2d','#491b34','#3e2b2c','#581d3a','#552535','#502f23','#4b3239','#681f3f','#583738','#7c2141','#79244b','#7c354a','#8b274f','#6f4140','#68464b','#912747','#7d422e','#834944','#a32f5a','#a13465','#b03554','#83585c','#b63866','#9f5330','#af545b','#a46051','#916e61','#9d696e','#ba6834','#b07956','#bc807d','#cc7b63','#d38039','#df9670','#d39a87','#e89a46','#ecaf79','#e3b295','#edb283','#fac883','#f8dbc2','#e2c1b1','#e4c6b9','#d7afa6','#c79a96'],  // Morwen's whole frames: GPT's own colours (import_whole.py)
  isoldeOwn:['#140c11','#1b1316','#1e1216','#221617','#291318','#321316','#3f1416','#381e1e','#411928','#501416','#4f211d','#601416','#522036','#60241c','#6e1515','#641e38','#632f28','#7c1514','#731f3a','#881613','#773020','#921712','#6c3b55','#8f331e','#a31a12','#8e3c29','#a43e1f','#b9281a','#a94e32','#c72f1b','#cf2c16','#d62b12','#a76246','#c5552c','#c0611e','#e93b0e','#a56d85','#c36943','#ea7f38','#e58851','#ea965d','#f39448','#d79ea2','#f79827','#ed9c5d','#e5a878','#f3ae6d','#f5d8d9'],  // Isolde's whole frames: GPT's own colours (import_frames.py --own)
  orenOwn:['#120f12','#161514','#211416','#1c181b','#1c1a17','#2d1e1a','#2b2227','#461a1c','#3c241e','#35272e','#412c2e','#4c2a1f','#442f38','#681c23','#5c2e1f','#4f333b','#573632','#801f22','#603b40','#6b3922','#6d4033','#793a21','#a02520','#8e4624','#8a5036','#b52a1d','#a14f25','#8b6655','#b65724','#b5612d','#af6b41','#ca6422','#ce6f32','#b08368','#da7018','#e47e38','#ed8016','#de9454','#f38e38','#d29e77','#f09248','#fa991f','#faa04c','#fcbb4e','#eebf94','#f9be73','#fdd588','#fbeed6'],  // Oren's whole frames: GPT's own colours (import_whole.py)
  daskOwn:['#0c080b','#11110e','#201017','#14170f','#231915','#341b21','#322019','#3d2114','#4e221c','#4b272f','#482e25','#542914','#672b1e','#593529','#62353c','#6d3215','#803320','#853a15','#7a4047','#963c21','#7e4d50','#9a4315','#965358','#ad4b17','#9a5d45','#bd561b','#a06667','#c75f1e','#b56a6c','#c16c44','#9d815a','#dc7427','#c08181','#e9720e','#d38283','#c98a64','#f88f1a','#de9f6c','#e39c9a','#f89e44','#fdaf34','#f3b775','#f3b7b1','#fecd58','#facf94','#fcdb9f','#fae3bf','#fdfaee'],  // Dask's whole frames: GPT's own colours (import_whole.py)
  miguelOwn:['#16110e','#1a1910','#1e1c12','#301812','#291e18','#352217','#3f2621','#462319','#581e16','#4a2c1b','#502e26','#592c1f','#6b1f16','#69311d','#653a33','#842115','#653e26','#73392f','#7b381e','#9d2315','#8e3e1e','#814f2e','#90491e','#b22515','#a3481d','#cc230f','#9b6038','#be571e','#b06f3e','#aa7161','#c1672d','#b78252','#c48048','#e07110','#d97732','#e98638','#da8e4e','#df9e60','#f89819','#f99947','#f1a960','#fab76e','#f2bb95','#fcc17d','#fcc94e','#fdcc8f','#fddba6','#fcf5e7'],  // Miguel's whole frames: GPT's own colours (import_whole.py)
  gangOwn:['#110e0e','#141312','#181312','#151513','#1b1714','#221814','#201a1a','#241d1b','#2b1f1a','#2b2321','#33211a','#332520','#322625','#302928','#312925','#40251b','#372b28','#3c2b24','#362d2c','#3c3030','#3b312d','#3f302c','#413533','#463531','#433833','#553223','#483a37','#4d3c37','#4e3f3b','#52403b','#53443e','#683d29','#574540','#5b4942','#614e46','#6f4a3a','#665249','#6c574e','#715b50','#885b48','#7b6458','#8b7166','#9f715a','#b4836a','#a6887c','#c29276','#d6af9a','#fae0ca'],  // Gang's whole frames: GPT's own colours (import_whole.py)
  lorcanOwn:['#151210','#211210','#241b15','#331813','#35251a','#491d17','#482c1c','#5e2215','#453128','#642023','#5a331e','#5a3c2c','#7b2425','#553e36','#6a3a20','#902826','#6d4733','#664a40','#7d4324','#a72f27','#775547','#815238','#96502a','#bd362a','#866050','#9d603e','#95654c','#cf3a28','#b26333','#99715d','#e9462a','#ab785a','#bb754b','#af846d','#cd7940','#c38e6c','#d48a5b','#c2967c','#e28f51','#e09b6f','#ee9f61','#dba884','#d5ad94','#f5ab6f','#edbf9b','#e9c5ac','#fad4b3','#fce2c6'],  // Lorcan's whole frames: GPT's own colours (import_whole.py)
  tan:['#4a2416','#724023','#a4693c','#d08050','#f2a46c','#f8c896']};                   // sun-browned labourer's skin (Kell; GPT's tones fell between skin and gold)
const ENEMY_ONLY={lorcanOwn:1,gangOwn:1,miguelOwn:1,daskOwn:1,orenOwn:1,augustOwn:1,morwenOwn:1,varroOwn:1,kellOwn:1,harrowOwn:1,jackOwn:1,isoldeOwn:1,pale:1,vsteel:1,osteel:1,flush:1,tan:1};
// backdrop-only ramps (Jamil 1 Dec): GPT backdrops snap to the world ramps plus these (tools/art/import_bg.py); never in PAL,
// so characters never snap to them. crimson = painted wood, coach, rags; plaster = warm whitewash and lime greys.
const SCENE_RAMPS={
  crimson:['#24100f','#3e1a18','#5a2622','#7a322a','#9e4232','#c05a3e'],
  plaster:['#2a2622','#3e3832','#565048','#726a5e','#908676','#b0a694','#d0c8b6','#ece6d8']};
// flat lookup: PAL[i] = {r,g,b,ramp,idx}
const JEWELS={sapphire:1,emerald:1,amethyst:1,garnet:1};  // gem-only ramps stay out of PAL, so enemy art never snaps to them
const PAL=[];const RAMPKEYS=Object.keys(RAMPS).filter(k=>!JEWELS[k]);
for(const k of RAMPKEYS)RAMPS[k].forEach((h,i)=>{const n=parseInt(h.slice(1),16);PAL.push({r:n>>16,g:(n>>8)&255,b:n&255,ramp:k,idx:i})});
