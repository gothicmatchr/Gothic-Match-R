const HEAD_DY=8;  // design units a man's head sits lower than the original rig
// Enemy roster: stats, armour [weak gem, resisted gem, durability], looks, backdrop and dialogue.
// To add an enemy: add an entry to FOES and a matching block in ENEMY_LINES.
const FOES=[
 {key:'Jack',armIcons:[['pauldrons','leather'],['hood','leather'],['belt','leather'],['leather','leather']],theme:7,wraps:1,name:'Poor Jack',pxFace:1,ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver','jackOwn'],knife:1,crutch:1,patch:1,limp:1,mutt:1,vial:1,powerAll:1,greed:3,stash:1,bite:8,
  expr:'weary',stubble:1,hp:460,hit:2,big:22,cap:16,healOnce:1,arm:[[5,1,105],[3,4,115],[4,5,125],[1,3,150]],skin:'#c8a088',hair:'#4a3a2a',cape:'#3a2a1c',lining:'#5a4430',gem:'#7a8a4a',
  style:'crop',cloth:'#3a3020',armour:'#6e4a30',iris:'#6a6a4a',trim:'#8a6a3a',scene:{win:['#0a0e1a','#1e2a44','#8a9a7a'],stone:'#22201c',alley:1},eye:'#1a1a10'},
 {key:'Harrow',armHide:1,armIcons:[['bracers','leather'],['cap','leather'],null,['braces','leather']],rest:{rU:-20,rF:-170},padS:1.22,hood:1,counter:'smash',name:"Smilin' Harrow",theme:10,pxFace:1,ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver','harrowOwn'],bottle:1,wristKnife:1,beer:14,rageAll:1,rageMix:[0,2,5],powerAll:1,
  hp:560,hit:2,big:22,cap:14,arm:[[1,3,110],[3,4,110],[4,5,0],[5,1,40]],skin:'#cc9a80',hair:'#1c140e',shirt:1,pieceNames:['Bracers','Cap',,'Braces'],noCape:1,top:'#e8e0d0',cape:'#2a1a12',lining:'#4a3020',gem:'#8a6a3a',cloth:'#3a2a1c',armour:'#6e4a30',iris:'#6a3a2a',trim:'#4a3020',
  scene:{pub:1,win:['#1a0e08','#5a3418','#e8a050'],stone:'#22180f'},eye:'#1a0f0a'},  // Smilin' Harrow (Jamil): Hastinges' street-gang boss, fought in a pub; chest leather only; bottle, chair leg, poker, a hidden wrist knife; beer on every multi-strike; rage empties the board and refills it with diamonds, Plus and goblets
 {key:'Varro',armHide:1,armIcons:[null,['hat','obsidian'],null,['mantle','silver']],name:'Kostya of Szarronetska',pxFace:1,looseMail:1,noCape:1,bowler:'#1f1a24',bandana:'#2c3d63',top:'#2c2533',tunic:1,coat:'#3d3445',noBuckle:1,lackey:1,cleaveArcher:1,serrated:1,rest:{rU:-20,rF:-170},theme:1,powerAll:1,expr:'weary',hp:520,hit:3,big:20,cap:16,healOnce:1,arm:[[3,1,0],[4,5,140],[1,3,0],[5,4,250]],pieceNames:[,'Hat',,'Mail mantle'],skin:'#dcb49c',hair:'#2a1a14',cape:'#2a1418',lining:'#6a1a24',gem:'#c02030',style:'short',beard:1,cloth:'#4a3226',armour:'#9aa2ae',iris:'#5a3a1e',trim:'#c9a23a',scene:{win:['#3a1a2a','#a0503a','#f0b070'],stone:'#2a2026',outdoor:1},eye:'#2a1a12'},
 {key:'August',armIcons:[['pauldrons','pale'],['gorget','pale'],['faulds','pale'],['plate','pale']],name:'August',pieceNames:[,'Gorget'],pxFace:1,flees:1,unbreak:1,noSummon:1,cross:1,noHelm:1,noCollar:1,noCape:1,tabard:'#c8c4bc',beard:1,powerAll:1,theme:11,rest:{rU:-20,rF:-170},ramps:['obsidian','midnight','moon','oxblood','silver','skin','verdigris','bone','leather','varroOwn','augustOwn'],skin:'#e0bca0',hair:'#5a3a22',cape:'#141c34',lining:'#4a6290',gem:'#3ac0b0',style:'long',cloth:'#1a2030',armour:'#3a3e4a',iris:'#8a96a8',trim:'#c4cad2',eye:'#141820',scene:{cliff:1,win:['#0e1424','#2c3d63','#8fa6c8'],stone:'#1c1e26'},hp:750,hit:3,crossMult:.35,big:24,cap:14,arm:[[3,5,150],[4,1,999],[1,3,999],[5,4,999]]},
 {key:'Morwen',armIcons:[['pauldrons','silver'],['hood','violet'],['faulds','silver'],['plate','vsteel']],tattered:1,counter:'snatch',name:'Sister Morwen',pxFace:1,headDy:13.333,ramps:['obsidian','midnight','moon','oxblood','gold','violet','pale','vsteel','rose','leather','bone','flush','morwenOwn','silver'],theme:2,petite:1,dagger:1,familiar:1,powerAll:1,steal:14,rest:{rU:-10,rF:-165},hp:460,every:3,eldritch:1,hit:3,big:24,cap:12,arm:[[5,4,120],[1,3,130],[4,5,140],[3,1,170]],skin:'#f0dcd4',hair:'#0c0a10',sheen:'#3a4a78',cape:'#1e1430',lining:'#4a2a6a',gem:'#9a5ae0',style:'long',fem:1,top:'#2e2142',cloth:'#2a1d3c',armour:'#6e5a8a',iris:'#5a8a6a',trim:'#d4c27a',scene:{win:['#0a1028','#2a3e7a','#9ab0e8'],stone:'#201c2a',rose:1},eye:'#1c1030'},
 {key:'Oren',armIcons:[['pauldrons','gold'],['bicorne','obsidian'],['faulds','gold'],['plate','gold']],armS:1.3,armsBaked:1.3,rest:{rU:-20,rF:-170},theme:3,bicorne:1,seaCollar:1,name:'Captain Oren',pxFace:1,ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver','orenOwn'],cutlass:1,bomb:1,wind:1,windDmg:10,rageGem:5,powerAll:1,hp:600,hit:2.5,big:28,cap:11,arm:[[1,5,125],[3,4,140],[5,1,150],[4,3,185]],skin:'#c49478',hair:'#14100e',cape:'#141a2a',lining:'#6e1a22',gem:'#c9a24a',style:'short',scar:1,beard:1,cloth:'#2a2420',armour:'#4a3020',iris:'#4a5a6a',trim:'#b08a3a',scene:{cove:1,win:['#0a1424','#1e3a54','#8aa6b8'],stone:'#1c1e22'},eye:'#1a1a12'},  // Captain Oren (Jamil): a pirate ship's captain who takes the cargoes for the cult; long black beard, cutlass, black powder bombs, a cold wind; terse and mean
 {key:'Dask',armIcons:[['mantle','silver'],['coif','silver'],['skirt','silver'],['hauberk','silver']],rest:{rU:-20,rF:-170},theme:4,name:'Warlord Dask',pxFace:1,hp:640,hit:3.5,big:32,cap:10,volley:1,vialDmg:8,mail:1,noBuckle:1,shamshir:1,arm:[[4,3,135],[5,1,150],[3,4,160],[1,5,195]],skin:'#a8785a',hair:'#14100e',cape:'#1e1a3a',lining:'#8a1e2a',gem:'#2aa0a0',style:'short',beard:1,cloth:'#2a1e3a',armour:'#8a8e96',iris:'#3a2416',trim:'#c9a23a',scene:{hall:1,win:['#2a0608','#8a1418','#e04a3a'],stone:'#281a1c'},eye:'#1a0f0a'},
 {key:'August2',armIcons:[['pauldrons','pale'],['gorget','pale'],['faulds','pale'],['plate','pale']],mockHeal:1,eblade2:1,name:'August',pieceNames:[,'Gorget'],pxFace:1,flees:1,unbreak:1,noSummon:1,cross:1,noHelm:1,noCollar:1,noCape:1,tabard:'#c8c4bc',beard:1,powerAll:1,theme:11,rest:{rU:-20,rF:-170,lU:20,lF:160},ramps:['obsidian','midnight','moon','oxblood','silver','skin','verdigris','bone','leather','daskOwn'],skin:'#e0bca0',hair:'#5a3a22',cape:'#141c34',lining:'#4a6290',gem:'#3ac0b0',style:'long',cloth:'#1a2030',armour:'#3a3e4a',iris:'#8a96a8',trim:'#c4cad2',eye:'#141820',scene:{bay:'glow',win:['#0e1424','#2c3d63','#8fa6c8'],stone:'#1c1e26'},hp:1100,hit:3.5,big:28,cap:14,arm:[[4,3,170],[5,1,999],[3,4,999],[1,5,999]]},
 {key:'Lorcan',armIcons:[['pauldrons','crimson'],['helm','silver'],['faulds','crimson'],['plate','silver']],rest:{rU:-20,rF:-170},crack:1,counter:'dig',saxon:1,noCape:1,name:'Jack Lorcan',theme:7,face:'Lorcan',pxFace:1,ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver','lorcanOwn'],mutt:1,vial:1,powerAll:1,
  hp:660,hit:3,big:30,cap:13,arm:[[5,1,160],[3,4,170],[4,5,185],[1,3,215]],skin:'#c8a088',hair:'#4a3a2a',cape:'#1a1a14',lining:'#3a4a2a',gem:'#7a8a4a',
  style:'crop',stubble:1,cloth:'#24201c',armour:'#a9b2bc',iris:'#6a6a4a',trim:'#c9a23a',scene:{bay:'town',win:['#060a14','#141e34','#6a7a8a'],stone:'#1c1a18'},eye:'#1a1a10'},  // Poor Jack was an act: an occult captain sent to measure the Envoy, now in real armour with a war pick (Mutt is real)
 {key:'Isolde',armIcons:[['pauldrons','leather'],['hat','oxblood'],['belt','leather'],['leather','oxblood']],woodCap:'#4a5230',tattered:1,counter:'cut',andressa:1,name:'Isolde',theme:8,pxFace:1,headDy:13.333,petite:1,fem:1,ramps:['obsidian','midnight','moon','oxblood','gold','violet','skin','leather','bone','silver','flush','verdigris','isoldeOwn'],
  eblade:1,mail:[1,2],jackSummon:1,stab:7,powerAll:1,hp:820,hit:2,big:28,cap:13,arm:[[3,5,150],[4,1,165],[1,3,175],[5,4,200]],rest:{rU:-10,rF:-150},
  skin:'#d8ac8c',hair:'#3a1418',cape:'#1a1420',lining:'#4a2a5a',gem:'#9a5ae0',style:'long',top:'#7ea6c8',cloth:'#24181c',armour:'#6e4a30',iris:'#6a8a7a',trim:'#8a6a4a',
  scene:{steps:1,win:['#0a0a18','#22224a','#8a8ab8'],stone:'#1e1a22'},eye:'#1a1018'},
 {key:'Aisling',noSteal:1,armHide:1,pieceNames:[,'Circlet'],armIcons:[['pauldrons','gold'],['helm','gold'],null,['plate','gold']],counter:'freeze',name:'Aisling',theme:9,pxFace:1,headDy:13.333,petite:1,fem:1,ramps:['obsidian','midnight','moon','oxblood','gold','violet','skin','bone','flush','rose','aislingOwn'],
  knife:1,circlet:1,portal:1,freeze:1,rageCoins:1,bust:1,powerAll:1,hp:860,hit:3,big:28,cap:12,arm:[[1,3,160],[4,5,170],[3,4,0],[5,1,195]],rest:{rU:8,rF:20},
  skin:'#ecc8aa',hair:'#a07a32',cape:'#eceef2',lining:'#c4cad2',gem:'#c8507a',style:'long',top:'#f4ecdc',cloth:'#f4ecdc',armour:'#d8ccb4',iris:'#9a72c4',trim:'#c9a24a',
  scene:{win:['#14060e','#3a1028','#c86a7a'],stone:'#1e1418',rose:1},eye:'#1a0a10'},
 {key:'August3',armHide:1,armIcons:[['pauldrons','gold'],['gorget','gold'],null,['plate','gold']],counter:'still',name:'August',realName:'Augustine',pieceNames:[,'Gorget'],pxFace:1,fourth:1,mirror:1,revive:1,angelRamps:1,cross:1,noHelm:1,noCollar:1,noCape:1,tabard:'#c8c4bc',beard:1,powerAll:1,theme:12,rest:{rU:-20,rF:-170},ramps:['obsidian','midnight','moon','oxblood','silver','skin','verdigris','bone','leather','gold','august3Own'],skin:'#e0bca0',hair:'#5a3a22',cape:'#141c34',lining:'#4a6290',gem:'#3ac0b0',style:'long',cloth:'#1a2030',armour:'#3a3e4a',iris:'#8a96a8',trim:'#c4cad2',eye:'#141820',scene:{win:['#0e1424','#2c3d63','#8fa6c8'],stone:'#1c1e26'},hp:1300,hit:4,big:30,cap:11,arm:[[3,5,263],[4,1,278],[1,3,0],[5,4,324]]},
 // the grey men (Jamil: filler on the bay road): a gang of the cult's footmen and their dogs; the dogs are the summon
 {key:'Gang',armHide:1,armIcons:[null,null,null,['plate','silver']],pieceNames:[,,,'Chest plate'],rest:{rU:-20,rF:-170},name:'The Grey Men',mutt:1,dogs:1,twin:1,hood:1,faceless:1,noCollar:1,robe:1,knife:1,powerAll:1,theme:15,hp:760,bite:11,hit:1.5,big:16,cap:18,arm:[[3,1,0],[4,5,0],[1,3,0],[5,4,620]],
  ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver','gangOwn'],skin:'#c8a088',hair:'#2a2620',cape:'#3a3a40',lining:'#5a5a60',gem:'#8a8a90',
  style:'crop',stubble:1,cloth:'#3a3a40',armour:'#4a4e58',iris:'#5a5a5a',trim:'#6e7684',scene:{bay:'fog',win:['#060a14','#141e34','#6a7a8a'],stone:'#1c1a18'},eye:'#1a1a10',bite:5},
 {key:'Miguel',armIcons:[null,null,['skirt','leather'],['leather','leather']],armHide:1,name:'Miguel Alberto Ibarra',cavalier:1,goatee:1,buckler:1,noCollar:1,top:'#d8cfc0',shirt:1,healFirst:1,henchmen:1,sumFill:.25,riposte:1,powerAll:1,theme:13,rest:{rU:-20,rF:-170},expr:'weary',
  ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver','miguelOwn'],
  hp:560,hit:3,big:22,cap:14,arm:[[1,3,0],[3,4,0],[4,5,60],[5,1,110]],pieceNames:[,,'Cuera skirt','Cuera'],
  skin:'#c8946c',hair:'#14100e',cape:'#1a1418',lining:'#2a2024',gem:'#c9a24a',style:'short',cloth:'#2a2024',armour:'#6a5038',iris:'#3a2a1a',trim:'#b89a5a',
  scene:{win:['#0a1424','#1e3a54','#8aa6b8'],stone:'#262022'},eye:'#1a120c'},
 // Zabulon (Jamil): hell's lieutenant, called up through the cathedral's font at Sunday mass; the real final fight.
 // Summon: a portal of flaming stones; every 3rd of his turns the Undertow (gravity pulls sideways for TIDE_MOVES of your moves). Code-drawn: an angel in hell, black wings, two gold halo rings crossed low like a crown, angry or furious, muscular, no armour or clothes (nothing shown), wavy medium hair, a sickle (Jamil); GPT sheet next.
 {key:'Zabulon',name:'Zabulon',pxFace:1,noArmour:1,rageEvery:2,take:.75,stones:1,tideEvery:3,rageMix:[0,1,2,3,4,5],zab:1,scythe:1,noHelm:1,noCape:1,noCollar:1,powerAll:1,theme:14,rest:{rU:-20,rF:-170},
  ramps:['obsidian','midnight','moon','oxblood','silver','verdigris','bone','leather','gold','zabulonOwn'],
  hp:1200,hit:4,big:30,cap:12,arm:[[3,5,190],[4,1,205],[1,3,220],[5,4,250]],
  skin:'#c4d2e6',hair:'#0a080c',cape:'#141018',lining:'#4a1018',gem:'#c24a44',style:'wavy',cloth:'#2a0a10',armour:'#2c2533',iris:'#e8d08a',trim:'#c9a24a',
  scene:{win:['#060c10','#12241f','#4f8a7a'],stone:'#141a1c'},eye:'#0a1010'},
 // Kell (Jamil 2 Dec): Vane's missing agent, a captive "hand" forced to guard the cult's carts at the ropewalk, promised his freedom if he drives you off.
 // Civilian clothes, a felt cap and an old rusty breastplate (double durability); a wooden club with an iron-studded ball head. Summon: every Diamond flies at you; now and then his club smashes a 3x3.
 {key:'Kell',shove:1,armHide:1,armIcons:[['gloves','leather'],['cap','midnight'],null,['plate','crimson']],name:'Keller',smash:1,diaFly:1,club:1,woodCap:'#3a3226',shirt:1,top:'#d8cfc0',noCape:1,noCollar:1,powerAll:1,theme:16,rest:{rU:-20,rF:-170},expr:'weary',stubble:1,
  ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver','tan','kellOwn'],
  hp:400,hit:2,big:22,cap:15,arm:[[3,1,80],[4,5,100],[1,3,0],[5,4,300]],pieceNames:['Gloves','Cap',,'Breastplate'],
  skin:'#d0a68a',hair:'#5a4a3a',cape:'#2a2420',lining:'#4a3a2a',gem:'#8a6a3a',style:'short',cloth:'#3a3226',armour:'#8a5434',iris:'#5a5a4a',trim:'#6e4a30',
  scene:{alley:1,win:['#0a0e1a','#1e2a44','#8a9a7a'],stone:'#22201c'},eye:'#1a1a10'}];  // Miguel Alberto Ibarra (Jamil): a Spaniard holding the cult's island fort; only reached by Dask's boat (BOAT_PRICE, soundly beat Dask). Unexpected, so only a leather cuera; heals first, henchmen heal him, riposte on your chalices (Jamil): 12 August; he can rise once; he reaches through the phone (mirror, chains, hold still).  // Aisling: a temptress of the occult in silk and cloth only; knives from behind her back, eldritch knives through a portal, an eldritch freeze. Last before August's finale. // Isolde: occult enforcer, Jack's partner; leather with a mail coif and faulds, an eldritch short sword
const ENEMY_LINES={
 Varro:{intro:["Hah! Another fool come to die upon Kostya's blade!","Stand aside, whelp! I have bested better than you. ...Several."],
  armour:["Mere scratch! I have... spare armour.","You'll pay for that dent, cur!"],hurt:["Was that meant to sting? Ha! Ha...","My humours are merely... restless."],
  attack:["Taste steel, knave!","Hah! Fear me! ...You do fear me, yes?"],heal:["A moment's respite. Not that I need it!","Every hero tends his wounds! Even the... great ones."],
  rage:["Enough! I'll not die on this cursed road.","Back! Back, I say! I've so much yet to live for!"],low:["Parley! Parley! I yield it all, the coach, the lot!","Envoys are meant to talk! Talk, I beg you!"],beaten:["A draw! I declare it a draw!","Enough! Kostya yields... this once."],broken:["Mercy! Mercy, O terrible one!","Andressa! Andressa, the coach!"],dread:["Steady, Kostya! It's only... a very strong arm!","That is no sword arm! That is a siege engine!","Andressa! Did you see that?!"],
  again:["Again, girl! Not the trinkets. Them!","Andressa! The other one! The heart!"],lackey:["Andressa! To me, girl! Loose!","Andressa! Shoot their trinkets, quickly!","Andressa! Earn your keep!"],flinch:["Gah! Keep that devilry from me!"],fall:["Ha! Ha! Did you see? I am unbeatable!"]},
 Morwen:{intro:["The candles whispered your name, child. They always lie about the ending.","Come closer, child. The shadows here are old, and still hungry."],
  armour:["My wards crack. They were old when I was young.","You break silver. Silver remembers."],hurt:["Pain is but a door. I know every hinge.","Mm. Again. It is the only thing I still feel.","Mm. Colder things than you have touched me."],
  attack:["Little moth. The moon has been waiting.","Hush now. Let the dark do its work."],heal:["The night mends what you tear.","Warmth returns to me, as all things must."],
  rage:["Enough. Let this hall drink you whole, as it drank me.","Thread by thread, child. I have unpicked older things."],low:["I read your cards this morning. Every one was blank.","What made you? Tell me. I have waited so long to fall."],beaten:["Mm. The candles lied after all."],broken:["Stripped bare at last. What are you, that the dark steps aside?"],dread:["That was no mortal strength. What walks in your skin, child?","The candles gutter when you strike. They never gutter.","Ahh. So the cards were right to stay blank."],
  lackey:["Silent, my sweet... feed.","Go on, my dark one. Take a little of their warmth.","Fetch me their heartbeat, Silent."],
  flinch:["Light. I had forgotten light."],fall:["Rise, if you can. I have, too often."]},
 August:{triumph:["Still slow on the left, pup.","Again? I can do this all night.","Corner to corner. I taught you that."],
  taunt:["Take your time. I've had plenty.","Thinking won't make you faster, pup.","Go home. The offer stands."],
  intro:["Well, pup. You should not be here.","Draw, then. Let's get this over with, gently."],
  armour:["Ha. You always did aim for my shoulders.","That one was for show. The rest is not."],hurt:["Better, pup. Again.","You've been practising, pup. Good."],
  attack:["Go home.","Forgive me.","Stay down, pup."],heal:["Breathe. I've time."],rage:["Don't make me."],low:["Still the same. Neither of us ever was ordinary.","...You never did know your own strength."],dread:["There it is. Don't let them see that, pup.","Careful. You know what that costs.","Easy. People will start asking."],
  flinch:["Careful."],fall:["Stay down."],cross:["Cross.","Mind the corners, pup.","Hold still."]},
 Jack:{triumph:["Ha! Sorry! Didn't mean it! ...Did a bit.","Mutt, d'you see that?","Lucky. Me mum always said I was lucky."],
  taunt:["Take your time. Me leg's gettin' cold.","Thinkin' costs nothin'. Lucky for me.","Hurry, please. Mutt's hungry."],
  intro:["Sorry. Truly. But I need your purse more'n you do.","Don't make me do this. ...Hand it over."],
  armour:["That was me mum's coat, that patch!","Oi, easy! I sewed that meself!"],hurt:["Ow! Ow... fair enough.","I've had worse. Much worse."],
  attack:["Nothin' personal!","I did ask nicely."],heal:["Just a moment... me leg.","Bread first. Then I'll fight you proper."],
  rage:["Nothin' left to lose. Mind that.","I ain't starvin' in a gutter for you."],low:["You ain't no city-folk. I know how city-folk hit.","Please, I'll do anythin'! You'll want a guide, yeah?"],beaten:["Alright! Alright... I'm done.","Enough... me leg's gone."],broken:["Please. I've a dog to feed.","Mutt, stay back. Stay back, boy."],dread:["Gawd! Me teeth rattled!","Mutt's whimperin'. Mutt don't whimper.","That ain't city muscle."],
  lackey:["Mutt! Get 'em, boy!","Go on, Mutt!","Mutt! Teeth, boy!"],flinch:["Oi! Mind me leg!"],fall:["Sorry... sorry."],
  stash:["Wait— wait! I've a spare, hid it meself!","Not done. Always keep a spare, me mum said."],
  vial:["Breathe that in, then!","Gutter water! Drink up!","Smells foul, don't it?"]},
 Oren:{intro:["Good. Saves me looking.","Should've stayed where ye was."],
  armour:["Hm.","Leather's cheap."],hurt:["Is that it?","Felt worse at sea."],
  attack:["Down.","Die.","Over the side."],heal:["Rum.","Not done."],
  rage:["Right.","Gut ye meself."],low:["Hm. Strong.","Seen worse. Not many."],
  beaten:["Enough."],broken:["Take it. One more morning with me lass."],dread:["Devil take ye.","Huh."],
  flinch:["Agh!"],fall:["Stay down."],lackey:["Wind's turning.","Feel that? Off the sea.","Blow, damn ye."],bomb:["Catch Hell.","Powder's dry.","Burn."],
  triumph:["I'll kill ye.","Told ye.","Yer head next."],taunt:["Move.","Waiting's for the dead.","Drowned men for less."]},
 Dask:{intro:["Welcome, envoy. Do sit. Guests who talk tend to leave.","A guest from the city. How civilised. Let us keep it so."],
  armour:["A fine cut. My armourer will weep.","Mail is only rings, envoy. I have more."],hurt:["Mm. You have manners after all.","Pain is a tutor. I was always a good student."],
  attack:["Forgive me. No, I take that back.","I do so hate to rush a guest."],heal:["Patience. The night is young, and so am I.","A moment. Elegance takes effort."],
  rage:["Enough charm. Now I show you what I am.","Kinder men than you refused me, envoy. They burned."],
  lackey:["A gift from the Lady's people. I never wanted to open it.","Let us see what they bottled.","Forgive the smell."],
  low:["Ah. So the songs were true. You are the pale one.","Let us be reasonable, you and I. Name your price. I can be very useful."],
  beaten:["A draw, shall we say? No? ...No, I suppose not."],broken:["Death in a traveller's cloak. I should have read the omens, not the ledgers."],
  dread:["That was not a man's blow. I would know.","How remarkable. How very... alarming.","The old songs warned of a blow like that."],
  flinch:["Crude. Effective, but crude."],fall:["Stay down, there's a dear. Then we may talk terms."]}};
// triumph: shouted after a big blow lands. taunt: now and then when the player sits idle on their turn.
Object.assign(ENEMY_LINES.Varro,{
  worry:["Four of those cursed blades? Andressa! Break them, quick!","No, no, no. That's a killing blow brewing. Andressa!","Andressa! Shoot those things before they're used on me!","I can count, envoy. Andressa! The glinting ones!"],
  relief:["Ha! Good girl. Breathe, Kostya. Breathe.","There! You see? Fortune loves Kostya.","One fewer. Thank the saints."],
  missed:["Missed?! I'll dock your pay!","The one beside it?! Girl!","Andressa! The other one! The glinting one!"],
  triumph:["Ha! Did you see that? Kostya the Unbroken!","Feel that? That is legend, whelp!","Ha-ha! I meant that!"],
  taunt:["Well? Are you praying, or merely lost?","Take your time! I'm in no hurry.","Do you fear me? Wise."]});
Object.assign(ENEMY_LINES.Morwen,{spell:['Let me watch it reach you, child.','A little of the pit, child. Only a little.'],nuisance:['Tch. That nuisance again.'],
  triumph:["Ahh. I felt that, little moth.","There. The dark remembers you now.","The candles flare for you."],
  taunt:["So still. Like the ones I keep.","Linger, child. The dark is patient.","I have counted longer silences than yours, child."]});
Object.assign(ENEMY_LINES.Dask,{
  triumph:["There. Was that so hard to understand?","Elegant, no?","I did warn you. Politely."],
  taunt:["Take your time. I so enjoy watching a mind at work.","Thinking? Good. Think on my offer while you are at it.","I keep a little vial on my desk, envoy. Do not make me open it."]});
// prelude: shown on parchment before each new fight: scene and story only, never their mechanics (Jamil: those are learnt through other dialogue) (or power attack).
Object.assign(ENEMY_LINES.Varro,{prelude:[
  "(The coast road at dusk, the dunes running down to a grey sea. A painted coach waits in the ruts, and a man in a bowler hat steps out before it as if onto a stage.) Halt! You stand before Kostya of Szarronetska, terror of the Szarron road!",
  "(Half-hidden in the dune grass, a young woman with a bow watches you with tired eyes. Andressa. She keeps Kostya in the corner of her eye, the way one minds a younger brother near deep water.)",
  "Turn out your purse, or run. ...Running is fine. Kostya is a reasonable terror."]});
Object.assign(ENEMY_LINES.Morwen,{prelude:[
  "(A decrepit chapel on the cliff road. Candles burn in every niche, though no one has climbed up here to light them in years.) I am Sister Morwen. I tended these candles when this chapel was new. Now they tend to me.",
  "(A crow watches from the broken altar. Silent. She has been waiting for you longer than Morwen has.)",
  "You smell of city soot and someone else's errands, child. Let us see what the candles make of you."]});
Object.assign(ENEMY_LINES.Jack,{prelude:[
  "(Hastinges' back alleys: washing lines, shuttered windows, the smell of the dead docks.) Folk call me Poor Jack. Bad leg, empty belly, and a knife I'm not proud of.",
  "(At his heel, a dog that is mostly ribs and bad temper. Mutt. The only one in Hastinges who still trusts him.)",
  "Your purse, and we part as strangers. ...Nobody here'd miss a city-folk."]});
Object.assign(ENEMY_LINES.August,{prelude:[
  "(Halfway up the cliff road, a hooded figure steps out of the dark. Not the one you came looking for.) Of all the roads in the realm, you take this one. Hello, pup.",
  "You were climbing to {next}. They'll keep. Kostya isn't the only one who watches this road.",
  "Go home. Tell the Gilt Anchor their cargo sank. It's kinder than the truth."]});
const AUGUST_LATER={intro:["Hello, pup. You should not be here.","Draw, then. Let's get this over with, gently."],taunt:["Take your time. I've had centuries.","Thinking won't make you faster, pup.","Go home. The offer stands."],
  dread:["There it is. Don't let them see that, pup.","Careful. You know what that costs.","Easy. People will start asking what we are."],armour:["Mm. You always did aim for the shoulders.","That one was for show. The rest is not."]};  // Jamil edited only the first meeting's lines
ENEMY_LINES.August2={...ENEMY_LINES.August,...AUGUST_LATER,mock:["Up you get. I'm not finished teaching.","There. Don't say I never gave you anything.","Not yet, pup. Not on a road like this.","Breathe. Dying here would bore us both."],prelude:[
  "(Dask's hall is behind you and the road runs down to the bay. Halfway down, your brother waits in the dark.) Still here. You never could leave a door unopened.",
  "Down there is the drowned chapel, and in it something you can't fight. I can. Let me.",
  "Don't make me stop you, pup. You'd notice if I stopped holding back."]};
Object.assign(ENEMY_LINES.Oren,{prelude:[
  "(The smugglers' cove below the cliffs. A black-hulled ship rides at anchor, and on the shingle, a man with a beard like tar and a cutlass already drawn.) Captain Oren. The Eleanor. Yer Company's wares be in my hold. Were.",
  "(Behind him, crates with Gilt Anchor seals, stove in and empty. He doesn't look at them. He looks at you.)",
  "Don't talk. I don't."]});
Object.assign(ENEMY_LINES.Dask,{prelude:[
  "Dask, warlord of this coast, at your service. Well, at the Lady's. I hold the road, the harbour and every cove up and down the Channel, and I keep good accounts.",
  "(Silk hangs on the walls of his hall, and every lamp burns sweet oil the Gilt Anchor once paid for.) Your Company's cargo, envoy. I do hope it was insured.",
  "You have come a long way to die in my parlour. Hear my offer first. You need not."]});
// Jack Lorcan: Poor Jack without the act. Captain of the cult; regrets being sent against the Envoy.
ENEMY_LINES.Lorcan={intro:["No limp tonight. No act. Just me, Mutt and the steel.","They sent me to measure you. I measured. Now I finish it."],
  armour:["Real steel this time. It'll hold.","Cult scale, bought with stolen cargo. It holds."],hurt:["Poor Jack would've folded. I don't.","I know what you are. I planned for it."],
  attack:["Nothing personal. Truly, this time.","For the pay. Steady."],heal:["Breathe, Jack. Steady."],rage:["I don't go quiet. Not for you, not for them."],
  crack:["Mind the ground, city-folk.","That's what a pick's for.","Dig yourself out of that.","Real work, this. Not begging."],
  low:["They said you'd be weary by now. You're not. Nor am I.","I measured you short. I can still win this."],lackey:["Mutt! Go, boy!","Mutt! The ankles, boy!"],
  flinch:["Tch. That light."],triumph:["Didn't see that coming, did you?","Poor Jack never hit like that."],taunt:["Waiting won't save either of us.","Go on. I've seen you think."],
  dread:["That's the blow I saw in the alley. Only now you mean it.","So that's the full weight of it. Good. Now I know."],beaten:["Enough. You have it."],broken:["Toughest job I ever took. I thought I had it."],
  vial:["Cult brew this time. Worse than gutter water.","Breathe deep, city-folk!"],
  prelude:["(On the road down to the bay a familiar figure waits. Poor Jack. Only he stands straight now, no crutch, no limp, in real armour.) Surprised? The limp was for you. I was sent to measure you, and I did.",
    "Jack Lorcan. The Lady hires swords, and I captain hers. The hunger was real, though. So is Mutt.",
    "I told them what you are. They sent me anyway. Hardest job I've had, city-folk, and I mean to win it."]};
// Isolde: the cult's enforcer, Jack Lorcan's partner. Cold, precise, protective of Jack; she knows what the Envoy is and fights anyway.
ENEMY_LINES.Isolde={intro:["You hurt him. Jack says you were kind about it. I won't be.","The Lady pays me to stop the thing she warned of. Good. A clear target."],
  armour:["Leather mends. You won't.","Cut all you like. I was never one for armour."],hurt:["Noted.","Again, and I stop being polite."],
  attack:["Steel first.","And the dark after.","Hold still. It's kinder."],heal:["Breathe. Then finish it."],rage:["You should have let him go. Now I'll not let you."],
  lackey2:["Andi. Loose.","Now, archer. I've got the front.","Like the old days, Andi. Shoot."],lackey:["Jack! Now, love!","Jack, the throat!","Together, love. Like the old days."],
  low:["I know what you are. I'm still not running.","Jack, take Mutt and go. I'll be right behind."],flinch:["Tch. Holy light. Of course."],
  triumph:["Steel and shadow. Feel both?","That's the edge they gave me. Like it?","I don't miss twice."],
  taunt:["Thinking about it won't make it hurt less.","Jack talks. I don't. Move.","Hurry. Someone's waiting for me."],
  dread:["That... was not a mortal's arm.","So that's what Jack saw in the alley.","Every rumour was true. Wonderful."],
  beaten:["Fine. Enough. ...Is he safe?"],broken:["Death in a cloak. ...Let me live. Jack's waiting."],
  prelude:["(The sea-steps end in a cave under the seabed. In its first chamber, between a torch and a tunnel lit green, a woman in dark leather and a feathered cap bars the way to the drowned chapel.) Isolde. The Lady pays for my blade. Jack has the rest of me, and that matters more tonight.",
    "Jack told me about the alley. You walked off Mutt's teeth like nothing. He doesn't scare easy. He was scared.",
    "Turn back and live. One more step toward my Jack and we'll see how hard you are to kill."]};
// Aisling: a temptress who would rather convert than kill. Silk-voiced, reasonable, cruel underneath.
ENEMY_LINES.Aisling={intro:["There you are. Heaven's hound, off the leash at last.","Sit with me a while. I only want to talk. The knives are for later."],
  armour:["Gilt bends. So do vows.","Careful. I bruise prettily, and I never forget."],hurt:["Mm. Is that how they taught you to touch?","Ah. There's the Church's mercy."],
  attack:["Come here.","A little closer.","Hush. It's only steel."],heal:["Hatred keeps me lovely."],rage:["If I give you this, will you go?"],
  lackey:["Open.","Come through, my darlings.","Find the heart."],freeze:["Be still.","Not that one. Not for you.","Stay. Good."],
  low:["You could stop. No one in Heaven is watching.","Why fight for them? They never once asked what you wanted."],
  flinch:["That light again. How very holy."],triumph:["Did that hurt? Good. Now you know how we feel.","I told you I'd be gentle. I lied."],
  taunt:["Take your time. Think about who sent you, and why.","Hush. The candles are talking about you.","Every cardinal you've guarded, every order you've carried out. Worth it?","I can wait. I've waited all my life for you."],
  dread:["So it's true. They sent an angel to do a butcher's work.","Oh. You are beautiful angry."],
  beaten:["Fine. Go and kneel, then."],broken:["They made you perfect, and then they made you obey. I pity you."],
  prelude:["(Beneath the bay the drowned chapel breathes. Candles float on black water, and a woman in white and gold sits on the altar steps as if she had been waiting for a lover.) Aisling. Keeper of the glass, the Lady the faithful kneel to.",
    "You have walked a long way over graves that aren't yours, angel. For a Church that burns heretics and calls it mercy.",
    "Sit with me. Let me show you the world from down here. Then, if you still wish, we fight."]};
// August's finale: he talks to the person holding the phone. {hour}/{mins} are filled from the phone's own clock (nothing leaves it).
ENEMY_LINES.August3={...ENEMY_LINES.August,...AUGUST_LATER,intro:["Hello, pup. And hello to you. Yes, you, holding it.","Twelfth of August. I've counted every day of it. Every hour, today."],
  mirror:["Your hands are mine now.","Left is right. Up is down. How does it feel?","Let me hold it for a while."],
  chains:["Stay. Both of you.","Iron for the envoy. Iron for the hand that holds it.","Shake, if you like. I'm in no... hurry."],
  still:["Don't move.","Hold very still. I'll know.","Not a breath. Not a twitch."],
  rise:["Not yet, pup. I've died before. Nothing changed."],
  taunt:["{hour}. Good. Keep holding the envoy up for me.","{mins} minutes you've given me tonight. A few more, pup.","Put it down. Go to sleep. I'll still be here."],
  low:["We could both be free. Doesn't that tempt you?","Heaven never asked you either, pup."],
  aislingPre:["(August is not looking at you, but at the floor of the drowned chapel, where her knives still lie.) You didn't have to break her, pup. She'd have stepped aside. She always did, for me.",
    "She never asked me why. Not once. Do you know how rare that is? ...No. You wouldn't."],
  punish:["That's for her.","Every piece you took off her. Count them.","You broke her. Now hold still."],
  risen:["His will, then. Again, and for eternity.","You, holding it. He won't even let you lose. Where's your choice now?","Again. I'll keep dying for a freedom you'll never be allowed.","Put it down, if you like. He'll only pick you back up."],
  prelude:["(The water stands up like a wall behind the altar, black and still, and the glass on it weeps. August waits in front of it, with nothing held back now.) Hello, pup. It's the twelfth. Hear the tide?",
    "Twelve of us came down. I mean to be the first who walks away. Break the Church, and Heaven's chain breaks with it.",
    "And you, holding the envoy up to the light. What is it, {hour}? Don't you want to see what happens when no one holds the strings?"]};
// Kell (Jamil 2 Dec): Vane's lost agent, a captive "hand" made to guard the cult's carts; promised his freedom, threatened with a beating. Says you.
ENEMY_LINES.Kell={intro:["I'm sorry. They'll let me go after this. They promised.","Stay back. I have orders, and a club, and nothing else."],
  armour:["That cap was the only warm thing they gave me.","Rust. All of it rust. They knew it would be."],hurt:["I've had worse from them. Every morning.","Go on, then. They'll only finish it."],
  attack:["Forgive me.","Please, stay down.","I have to."],heal:["A moment. They never give us moments."],
  rage:["They'll beat me either way. Then I'll earn it.","No more sorry. I want to go home."],
  low:["If one crate goes missing, so do I. Do you understand?","Let me go home. That's all I asked them."],flinch:["Agh!"],
  triumph:["I didn't know I could do that.","Is that enough? Will they let me go now?"],taunt:["Please decide. They're watching from the loft.","The carts come at midnight. Don't be here."],
  dread:["Nobody hits like that. Nobody.","I'm a city clerk. You're not."],beaten:["Enough. Enough. I'm done."],broken:["Bare as the day they took me. Let me go."],
  lackey:["Take them. Every one.","The grey men's trick. God forgive me, it works.","Fly, then."],smash:["Out of my way!","Clear the floor!","Sorry. Sorry."],shove:["Go away!","Back! Get back!","Just leave me be."],
  prelude:["(The ropewalk at the edge of Hastinges: a shed a furlong long, lit by one lamp. Crates with Gilt Anchor seals wait for the carts. A man in a tweed cap and a rusted breastplate stands guard, gripping a club as if he has never held one.)",
    "Not another step. One crate gone without their say, and they'll have it out of my hide. Keep the carts safe tonight, they said, and they let me go.",
    "So please. Turn round. I want to go home."]};
// Smilin' Harrow: nasty, cocky, thinks nothing can kill him. Uses whatever's to hand: a broken bottle, a chair leg, the fire poker.
ENEMY_LINES.Gang={intro:["We know who you are. Aisling told us.","We're not here to win. Only to keep you."],
  attack:["Now.","Again.","Go."],hurt:["Keep on.","Up. Keep on."],heal:["Bind it.","Hold still."],
  rage:["All of it. Now.","No holding back."],low:["Not long now.","A little longer."],
  flinch:["Hn.","Steady."],triumph:["A minute bought.","That's one."],
  taunt:["Take your time.","We can wait."],dread:["She said it'd be like this.","Steady. We knew."],
  beaten:["Enough. We did what we could."],broken:["That's it, then."],lackey:["Dogs.","Loose them."],twin:["Mine.","Step aside, Tam.","My turn."],
  hoard:["Saving them. Watch it."],chain:["Keep on. Keep on."],
  prelude:["(The bay road, low tide. Grey coats step out of the reeds on both sides, a dozen of them, and their dogs pull at the leashes. Nobody shouts.)",
    "We know who you are. We're only here to keep you a while."]};
ENEMY_LINES.Harrow={intro:["You. Get over here so I can fix that face.","Jack sent you, city rat? I'll skin him after."],
  armour:["My cap! That was new on Sunday, you mangy cur!","Didn't think I'd come soft, did you, you stupid sod?","My good leather! I'll take it out of your teeth!"],
  hurt:["That all? My nan hits harder, and she's dead.","You'll pay for that, you smirking little rat."],
  attack:["Bottle, you git!","Chair leg! Eat it!","Have the poker, then, you filth!","Here, a kiss, you ugly sod."],heal:["Hold on. Thirsty.","Ahh. Better. Still hate you."],
  rage:["Right. Clear the bar. I'll gut this rat myself.","Everybody out! This one's mine!"],
  low:["Ain't hurt this bad since the night some cowards cut me this grin from behind and ran.","Can't kill me, worm. Ask the ones who cut me. If you can find 'em.","Knifed, drowned and hanged, and I'm still here, you sorry sod!"],flinch:["Argh! Damn you!"],
  triumph:["Ha! How'd that taste, you rat?","Somebody get the mop. And a sack for this one.","That's Hastinges, city scum!"],
  taunt:["Stop gawping and fight, you useless lump.","Can't stand the sight of you. Hurry up and die.","Barkeep. Another. This rat's taking forever."],
  dread:["Oi! That ain't fair! That ain't... right, that's it!","Stand still, you slippery git! Stand still!","You ain't from the city. You ain't from anywhere good."],lackey:["Have a seat, you prat.","Catch, rat.","Didn't see that, did you, you thick sod?"],
  beaten:["This ain't over, you rat. Nothing kills me."],broken:["Get up, Harrow. Get up! ...Me legs won't listen."],
  prelude:["(The Old Golden Cross: low beams, a smoking fire, every table gone quiet. A thickset man in a flat cap and braces is drinking at the bar. An old knife scar runs from the corner of his mouth to his ear, so even scowling he seems to grin.) Smilin' Harrow. These are my streets.",
    "(Nobody in the pub moves. Somebody quietly slides a broken bottle along the bar to him. He looks you up and down and spits.)",
    "A city rat in my pub, asking about carts. I hate you already. Sit down, or lie down."]};
// Cleave chains (Jamil): hoard = you sit on 3+ cleave gems (once a fight); chain = you land a cleave chain of 3 or more;
// counter = the enemy spoils your saved cleaves (game.js cleaveCounter; mechanics: Harrow, Morwen, Lorcan, Isolde, Aisling, August3).
const CLEAVE_LINES={
  Kell:{hoard:["You're saving those. They told me to watch for that.","Hoard them, then. I can't stop you."],
    chain:["How are you doing that?","Stop. Please stop."]},
  Jack:{hoard:["Savin' those up? Clever. Too clever for an alley.","What're you waitin' for? ...Oh. Oh, I don't like that."],
    chain:["Again? How are you doin' that?","Mutt, run. Run, boy!"]},
  Harrow:{hoard:["Hoarding, are we? Not on my bar.","Got a little stash there, rat? I'll fix that."],
    chain:["Stop doing that.","That's my leather you're peeling, you git!"],
    counter:["Not on my bar you don't.","Oops. Clumsy me.","That one's on the house. Smashed."]},
  Varro:{hoard:["Andressa! The shiny ones! Shoot the shiny ones!","The stranger's piling them up! Why are they piling them up?!"],
    chain:["Again?! Is there no end to you?!","My armour! My beautiful armour!"]},
  August:{hoard:["Saving them, pup? I taught you that. And what I do about it.","Line them up. I'll cut through the lot."],
    chain:["There it is. Don't let them see that, pup.","Corner to corner, then. Shall we?"]},
  Morwen:{hoard:["Pretty things you're hoarding. Silent likes pretty things.","Keep them, if you can."],
    chain:["Bring the chapel down, then. It has stood too long.","Like rain through rotten slate..."],
    counter:["Silent, my sweet. Fetch.","Thief, she is. Takes after me.","Mine now. Well. Hers."]},
  Oren:{hoard:["Powder of yer own? Here's mine.","Nice hoard. Shame about the fuse."],
    chain:["Belay that.","Ye'll strip the hull off me."]},
  Dask:{hoard:["You are saving those. I have noticed.","How thrifty. I keep something back as well."],
    chain:["Remarkable. Utterly ruinous, but remarkable.","My armourer will weep."]},
  August2:{hoard:["Still hoarding, pup. Still predictable.","Line them up for me. I'll take them all at once."],
    chain:["Again. You enjoy that far too much.","Good. Now do it when it matters."]},
  Lorcan:{hoard:["You're stacking them up. Mutt's seen it too.","Careful. Mutt digs up anything shiny."],
    chain:["Yield? ...No. Not to that.","Like being taken apart by a clock. Clocks stop."],
    counter:["Mutt! Fetch it!","Good boy. Bury it somewhere deep.","Mutt'll take that, thanks."]},
  Isolde:{hoard:["You're keeping a few in reserve. So am I.","Hoard them. My blade cuts anything."],
    chain:["He told me about this. He didn't tell me enough.","Not again."],
    counter:["Cut.","In two. Like everything else.","That one's done."]},
  Aisling:{hoard:["Saving them for me? How sweet.","So many. Shall I make them sit still?"],
    chain:["Ah... that's... rather a lot, angel.","Stop that. You're ruining my robes."],
    counter:["Be still, little gems.","Stay. Good. Stay.","Not yet, angel. Not yet."]},
  August3:{hoard:["You, holding it. I see you saving them. So does He.","Hoard them. I'll make them sit still."],
    chain:["That's the blow He made you for. Again, then.","There. That's what we are. Look at it."],
    counter:["Be still. All of them.","No. Not those. Not yet.","Hold. Every one of them."]}};
ENEMY_LINES.Miguel={intro:["¿Qué? ¿Quién eres? Nobody comes to my rock! Nobody!","Dask's boat? Dask sold me, then! ¡Maldito!"],
  armour:["My cuera! Madre de Dios, that was good leather.","Bah! Leather! I dressed for supper, not for you!"],
  hurt:["¡Ay! A scratch! My fencing master did worse!","Heavy hand, extranjero. Who let you on my rock?"],
  attack:["En garde.","Watch the point, not the eyes, idiota!","Toca."],heal:["¡Un momento! Let a man bind his wounds!","I am not finished with you!"],
  rage:["¡Basta! Now I fight properly.","Off my rock! To the death, then!"],low:["Ay... they swore this island was safe.","Not like this. Not on this rock."],
  beaten:["Enough! Put up your blade! I will talk."],broken:["My cuera... it was my father's."],dread:["Aisling spoke of a pale one. I did not believe her."],
  lackey:["¡Hombres! Take this one!","Muchachos! Off my rock with it!","¡A él! All of you!"],flinch:["¡Ay!"],
  triumph:["¿Ves? That is for landing on my rock!","Touché, as the French say."],taunt:["Well? You came all this way. Fight!","Every flourish of yours, I answer."],
  riposte:["¡Riposte!","Your trick opens your guard.","Too slow."],
  prelude:["(A rocky island off the coast, the next afternoon, under a grey sky. Dask's boat scrapes the shingle below an old fort; braziers smoke on the wall, and a man in a leather coat stands among them, a rapier at his hip.)",
    "¡Hombres! To the wall! A visitor on my rock, in Dask's boat.",
    "You will leave the way you came, extranjero. Over the wall. ¡En garde!"]};
ENEMY_LINES.Zabulon={intro:["Raphon. Dragged up through their font, and the first face I see is Heaven's hound. How dreary.","You were so busy killing your own kin. I needed every hour of it."],
  armour:["Steel. Steel means nothing in deep water.","Take it. The sea will give me more."],hurt:["Again. I have been drowning since before your kind had names.","You hit like a believer. How common."],
  attack:["Under.","Down, Raphon. My down.","Sink."],heal:["The font is deep. I drink.","Every blessing they ever said over this water, I swallow."],
  rage:["Enough singing. Let them hear the sea instead.","I will pull this house into the bay, stone by stone."],low:["You would drown for them? For these?","Strange. I thought your kind could not be frightened."],
  beaten:["The water is clean again. For now."],broken:["Bare. Like the day they threw me down. You were there for that too."],
  dread:["There it is. What they made you for.","Ah. Not a soldier. A sword."],
  lackey:["The sea stands up.","Which way is down, Raphon? I say.","Let the tide decide."],flinch:["Keep your light out of my water."],
  triumph:["Kneel. Everyone kneels in deep water.","Sink, little lieutenant."],taunt:["Your hymns are running out. My tide is not.","Two of you on one coast. The air is thick with you.","Look at them, Raphon. They think it is part of the mass."],
  prelude:["(Sunday morning, the twelfth. The cathedral of the twelfth, across the bay. The bells have stopped and the Cardinal lifts the water to bless it.)",
    "(The font is black to the brim. It does not spill down. It spills sideways, along the nave, toward the sea.)",
    "You broke the glass, Raphon. An empty glass. Your kin saw to that, one hour at a time.",
    "Twelve of you came down to wipe their noses. One of me was dragged up. One was enough."]};
for(const k in CLEAVE_LINES)ENEMY_LINES[k]={...(ENEMY_LINES[k]||{}),...CLEAVE_LINES[k]};
// bare: said once, as the last armour piece breaks (Jamil 4 Dec: stripping a foe is a reaction, no longer the rage)
const BARE_LINES={
  Jack:["Me coat... that was all I had. ...Mind, I've fought in less.","There. Nothin' left to take. Happy?"],
  Harrow:["My good leather! Right. Right, that's it!","Look what you done!"],
  Kell:["Nothing left they gave me. Good.","There. Now I look like what I am."],
  Varro:["My armour! That was... the good set!","No matter! A gentleman fights best in his shirtsleeves!"],
  Morwen:["Bare as a candle, child. Now look closer.","Let the silver go. It was never what kept me."],
  Oren:["Hm.","Lighter now."],
  Dask:["Stripped like a debtor. I have had men flogged for less.","My armourer charged a fortune. Clearly he lied."],
  Miguel:["¡Mi cuera! Now you have made it personal.","Bah! I have fought in my nightshirt before!"],
  Gang:["Plate's gone. Keep on.","Doesn't matter. Keep on."],
  Lorcan:["Steel gone. I've fought in my shirt before. I won.","Fine work. Now it's only skill, yours and mine."],
  Isolde:["Leather's gone. Still standing. Jack would laugh.","There. Lighter. I'll be home sooner."],
  Aisling:["Undressed by an angel. How the Church would blush.","There. Now you see me. Do you like it?"],
  August3:["Ha. All of it, pup? Show-off.","There goes the polish. Still me under it, pup."]};
for(const k in BARE_LINES)ENEMY_LINES[k]={...(ENEMY_LINES[k]||{}),bare:BARE_LINES[k]};
for(const f of FOES)f.lines=ENEMY_LINES[f.key]||{};
// Jamil: front on, only an inch or two of neck shows: men's heads sit lower on the shoulders (women's already use 13.333)
for(const f of FOES)if(f.headDy===undefined)f.headDy=HEAD_DY;
for(const f of FOES)if(!f.petite&&f.headS===undefined)f.headS=1.12;  // bigger, squarer men's heads (Jamil), faces repainted to fit
// imported art (Gemini rebrand): August's second fight wears the same art as his first
const ART_ALIAS={August2:'August'};
