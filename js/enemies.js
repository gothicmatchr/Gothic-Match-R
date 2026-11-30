const HEAD_DY=8;  // design units a man's head sits lower than the original rig
// Enemy roster: stats, armour [weak gem, resisted gem, durability], looks, backdrop and dialogue.
// To add an enemy: add an entry to FOES and a matching block in ENEMY_LINES.
const FOES=[
 {key:'Jack',theme:7,wraps:1,name:'Poor Jack',pxFace:1,ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver'],knife:1,crutch:1,patch:1,limp:1,mutt:1,vial:1,powerAll:1,greed:3,stash:1,
  expr:'weary',stubble:1,hp:460,hit:2,big:22,cap:16,healOnce:1,arm:[[5,1,105],[3,4,115],[4,5,125],[1,3,150]],skin:'#c8a088',hair:'#4a3a2a',cape:'#3a2a1c',lining:'#5a4430',gem:'#7a8a4a',
  style:'crop',cloth:'#3a3020',armour:'#6e4a30',iris:'#6a6a4a',trim:'#8a6a3a',scene:{win:['#0a0e1a','#1e2a44','#8a9a7a'],stone:'#22201c',alley:1},eye:'#1a1a10',
  plea:'Please... I\'ve nothing left. Not even a coin to beg with.',spare:'Jack limps away into the alleys, Mutt at his heel, clutching the coin you tossed him.',kill:'Jack falls. Mutt whimpers beside him and will not leave.'},
 {key:'Harrow',rest:{rU:-20,rF:-170},hood:1,counter:'smash',name:"Smilin' Harrow",theme:10,pxFace:1,ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver'],bottle:1,wristKnife:1,beer:14,rageAll:1,rageMix:[0,2,5],powerAll:1,
  hp:560,hit:2,big:22,cap:14,arm:[[1,3,0],[3,4,0],[4,5,90],[5,1,170]],skin:'#cc9a80',hair:'#1c140e',shirt:1,shirtOver:1,pieceNames:[,,'Shirt','Leather'],noCape:1,top:'#e8e0d0',cape:'#2a1a12',lining:'#4a3020',gem:'#8a6a3a',cloth:'#3a2a1c',armour:'#6e4a30',iris:'#6a3a2a',trim:'#4a3020',
  scene:{pub:1,win:['#1a0e08','#5a3418','#e8a050'],stone:'#22180f'},eye:'#1a0f0a',plea:'',spare:'',kill:''},  // Smilin' Harrow (Jamil): Hastinges' street-gang boss, fought in a pub; chest leather only; bottle, chair leg, poker, a hidden wrist knife; beer on every multi-strike; rage empties the board and refills it with diamonds, Plus and goblets
 {key:'Varro',name:'Varro of Szarronetska',pxFace:1,mail:1,noCape:1,banditCap:'#3a2a22',top:'#24361e',tunic:1,lackey:1,cleaveArcher:1,serrated:1,rest:{rU:-20,rF:-170},theme:1,powerAll:1,expr:'weary',hp:520,hit:3,big:20,cap:16,healOnce:1,arm:[[3,1,83],[4,5,90],[1,3,98],[5,4,120]],skin:'#dcb49c',hair:'#2a1a14',cape:'#2a1418',lining:'#6a1a24',gem:'#c02030',style:'short',beard:1,cloth:'#4a3226',armour:'#a9b2bc',iris:'#5a3a1e',trim:'#c9a23a',scene:{win:['#3a1a2a','#a0503a','#f0b070'],stone:'#2a2026',outdoor:1},eye:'#2a1a12',
  plea:'Enough! I yield. I only took to the road to feed my crew.',spare:'Varro bows low and slips away into the hills. The road is safe again.',kill:'Varro falls. His crew scatters without a leader.'},
 {key:'August',name:'August',pieceNames:[,'Gorget'],pxFace:1,flees:1,unbreak:1,noSummon:1,cross:1,noHelm:1,noCollar:1,noCape:1,tabard:'#c8c4bc',beard:1,powerAll:1,theme:11,rest:{rU:-20,rF:-170},ramps:['obsidian','midnight','moon','oxblood','silver','skin','verdigris','bone','leather'],skin:'#e0bca0',hair:'#5a3a22',cape:'#141c34',lining:'#4a6290',gem:'#3ac0b0',style:'long',cloth:'#1a2030',armour:'#3a3e4a',iris:'#8a96a8',trim:'#c4cad2',eye:'#141820',scene:{cliff:1,win:['#0e1424','#2c3d63','#8fa6c8'],stone:'#1c1e26'},hp:750,hit:3,crossMult:.35,big:24,cap:14,arm:[[3,5,150],[4,1,999],[1,3,999],[5,4,999]],
  plea:'',spare:'',kill:''},
 {key:'Morwen',tattered:1,counter:'snatch',name:'Sister Morwen',pxFace:1,headDy:13.333,ramps:['obsidian','midnight','moon','oxblood','gold','violet','pale','vsteel','rose','leather','bone','flush'],theme:2,petite:1,dagger:1,familiar:1,powerAll:1,steal:14,rest:{rU:-10,rF:-165},hp:460,every:3,eldritch:1,hit:3,big:24,cap:12,arm:[[5,4,120],[1,3,130],[4,5,140],[3,1,170]],skin:'#f0dcd4',hair:'#0c0a10',sheen:'#3a4a78',cape:'#1e1430',lining:'#4a2a6a',gem:'#9a5ae0',style:'long',fem:1,top:'#2e2142',cloth:'#2a1d3c',armour:'#6e5a8a',iris:'#5a8a6a',trim:'#d4c27a',scene:{win:['#0a1028','#2a3e7a','#9ab0e8'],stone:'#201c2a',rose:1},eye:'#1c1030',
  plea:'You broke my wards... Spare me and I\'ll trouble no village again.',spare:'Morwen pulls up her hood and vanishes in a swirl of violet smoke.',kill:'Morwen\'s staff splinters, and the curse on the valley lifts.'},
 {key:'Oren',armS:1.3,armsBaked:1.3,rest:{rU:-20,rF:-170},theme:3,bicorne:1,seaCollar:1,name:'Captain Oren',pxFace:1,ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver'],cutlass:1,bomb:1,wind:1,windDmg:10,rageGem:5,powerAll:1,hp:600,hit:2.5,big:28,cap:11,arm:[[1,5,125],[3,4,140],[5,1,150],[4,3,185]],skin:'#c49478',hair:'#14100e',cape:'#141a2a',lining:'#6e1a22',gem:'#c9a24a',style:'short',scar:1,beard:1,cloth:'#2a2420',armour:'#4a3020',iris:'#4a5a6a',trim:'#b08a3a',scene:{cove:1,win:['#0a1424','#1e3a54','#8aa6b8'],stone:'#1c1e22'},eye:'#1a1a12',
  plea:'',spare:'',kill:''},  // Captain Oren (Jamil): a pirate ship's captain who takes the cargoes for the cult; long black beard, cutlass, black powder bombs, a cold wind; terse and mean
 {key:'Dask',rest:{rU:-20,rF:-170},theme:4,name:'Warlord Dask',pxFace:1,hp:640,hit:4,big:32,cap:10,volley:1,volleyDmg:20,mail:1,noBuckle:1,shamshir:1,arm:[[4,3,135],[5,1,150],[3,4,160],[1,5,195]],skin:'#a8785a',hair:'#14100e',cape:'#1e1a3a',lining:'#8a1e2a',gem:'#2aa0a0',style:'short',beard:1,cloth:'#2a1e3a',armour:'#8a8e96',iris:'#3a2416',trim:'#c9a23a',scene:{hall:1,win:['#2a0608','#8a1418','#e04a3a'],stone:'#281a1c'},eye:'#1a0f0a',
  plea:'You fight like a storm... Let me leave with my life.',spare:'Dask drops his blade and rides off into the wastes, never to return.',kill:'The warlord\'s banner falls, and his horde scatters.'},
 {key:'August2',mockHeal:1,eblade2:1,name:'August',pieceNames:[,'Gorget'],pxFace:1,flees:1,unbreak:1,noSummon:1,cross:1,noHelm:1,noCollar:1,noCape:1,tabard:'#c8c4bc',beard:1,powerAll:1,theme:11,rest:{rU:-20,rF:-170,lU:20,lF:160},ramps:['obsidian','midnight','moon','oxblood','silver','skin','verdigris','bone','leather'],skin:'#e0bca0',hair:'#5a3a22',cape:'#141c34',lining:'#4a6290',gem:'#3ac0b0',style:'long',cloth:'#1a2030',armour:'#3a3e4a',iris:'#8a96a8',trim:'#c4cad2',eye:'#141820',scene:{bay:'glow',win:['#0e1424','#2c3d63','#8fa6c8'],stone:'#1c1e26'},hp:1100,hit:5,big:28,cap:14,arm:[[4,3,170],[5,1,999],[3,4,999],[1,5,999]],
  plea:'',spare:'',kill:''},
 {key:'Lorcan',rest:{rU:-20,rF:-170},crack:1,counter:'dig',saxon:1,noCape:1,name:'Jack Lorcan',theme:7,face:'Lorcan',pxFace:1,ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver'],mutt:1,vial:1,powerAll:1,
  hp:660,hit:3,big:30,cap:13,arm:[[5,1,160],[3,4,170],[4,5,185],[1,3,215]],skin:'#c8a088',hair:'#4a3a2a',cape:'#1a1a14',lining:'#3a4a2a',gem:'#7a8a4a',
  style:'crop',stubble:1,cloth:'#24201c',armour:'#a9b2bc',iris:'#6a6a4a',trim:'#c9a23a',scene:{bay:'town',win:['#060a14','#141e34','#6a7a8a'],stone:'#1c1a18'},eye:'#1a1a10',
  plea:'',spare:'',kill:''},  // Poor Jack was an act: an occult captain sent to measure the Envoy, now in real armour with a war pick (Mutt is real)
 {key:'Isolde',woodCap:'#4a5230',tattered:1,counter:'cut',andressa:1,name:'Isolde',theme:8,pxFace:1,headDy:13.333,petite:1,fem:1,ramps:['obsidian','midnight','moon','oxblood','gold','violet','skin','leather','bone','silver','flush','verdigris'],
  eblade:1,mail:[1,2],jackSummon:1,stab:7,powerAll:1,hp:820,hit:2,big:28,cap:13,arm:[[3,5,150],[4,1,165],[1,3,175],[5,4,200]],rest:{rU:-10,rF:-150},
  skin:'#d8ac8c',hair:'#3a1418',cape:'#1a1420',lining:'#4a2a5a',gem:'#9a5ae0',style:'long',top:'#7ea6c8',cloth:'#24181c',armour:'#6e4a30',iris:'#6a8a7a',trim:'#8a6a4a',
  scene:{steps:1,win:['#0a0a18','#22224a','#8a8ab8'],stone:'#1e1a22'},eye:'#1a1018',plea:'',spare:'',kill:''},
 {key:'Aisling',counter:'freeze',name:'Aisling',theme:9,pxFace:1,headDy:13.333,petite:1,fem:1,ramps:['obsidian','midnight','moon','oxblood','gold','violet','skin','bone','flush','rose'],
  knife:1,circlet:1,portal:1,freeze:1,rageCoins:1,bust:1,behindBack:1,powerAll:1,hp:860,hit:3,big:28,cap:12,arm:[[1,3,115],[4,5,125],[3,4,135],[5,1,150]],rest:{rU:8,rF:20},
  skin:'#ecc8aa',hair:'#a07a32',cape:'#eceef2',lining:'#c4cad2',gem:'#c8507a',style:'long',top:'#f4ecdc',cloth:'#f4ecdc',armour:'#d8ccb4',iris:'#9a72c4',trim:'#c9a24a',
  scene:{win:['#14060e','#3a1028','#c86a7a'],stone:'#1e1418',rose:1},eye:'#1a0a10',plea:'',spare:'',kill:''},
 {key:'August3',counter:'still',name:'August',pieceNames:[,'Gorget'],pxFace:1,fourth:1,mirror:1,revive:1,angelRamps:1,cross:1,noHelm:1,noCollar:1,noCape:1,tabard:'#c8c4bc',beard:1,powerAll:1,theme:12,rest:{rU:-20,rF:-170},ramps:['obsidian','midnight','moon','oxblood','silver','skin','verdigris','bone','leather','gold'],skin:'#e0bca0',hair:'#5a3a22',cape:'#141c34',lining:'#4a6290',gem:'#3ac0b0',style:'long',cloth:'#1a2030',armour:'#3a3e4a',iris:'#8a96a8',trim:'#c4cad2',eye:'#141820',scene:{win:['#0e1424','#2c3d63','#8fa6c8'],stone:'#1c1e26'},hp:1300,hit:4,big:30,cap:11,arm:[[3,5,190],[4,1,205],[1,3,220],[5,4,250]],
  plea:'',spare:'',kill:''},
 // the grey men (Jamil: filler on the bay road): a gang of the cult's footmen and their dogs; the dogs are the summon
 {key:'Gang',rest:{rU:-20,rF:-170},name:'The Grey Men',mutt:1,dogs:1,twin:1,hood:1,faceless:1,noCollar:1,robe:1,knife:1,powerAll:1,theme:0,hp:520,hit:1.5,big:16,cap:18,arm:[[3,1,120],[4,5,130],[1,3,140],[5,4,160]],
  ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver'],skin:'#c8a088',hair:'#2a2620',cape:'#3a3a40',lining:'#5a5a60',gem:'#8a8a90',
  style:'crop',stubble:1,cloth:'#3a3a40',armour:'#4a4e58',iris:'#5a5a5a',trim:'#6e7684',scene:{bay:'fog',win:['#060a14','#141e34','#6a7a8a'],stone:'#1c1a18'},eye:'#1a1a10',bite:5,
  plea:'',spare:'',kill:''},
 {key:'Miguel',name:'Miguel Alberto Ibarra',cavalier:1,goatee:1,buckler:1,noCollar:1,top:'#d8cfc0',shirt:1,healFirst:1,henchmen:1,riposte:1,powerAll:1,theme:1,rest:{rU:-20,rF:-170},expr:'weary',
  ramps:['obsidian','midnight','moon','oxblood','gold','verdigris','skin','leather','bone','silver'],
  hp:560,hit:3,big:22,cap:14,arm:[[1,3,0],[3,4,0],[4,5,0],[5,1,170]],pieceNames:[,,,'Cuera'],
  skin:'#c8946c',hair:'#14100e',cape:'#1a1418',lining:'#2a2024',gem:'#c9a24a',style:'short',cloth:'#2a2024',armour:'#6a5038',iris:'#3a2a1a',trim:'#b89a5a',
  scene:{win:['#0a1424','#1e3a54','#8aa6b8'],stone:'#262022'},eye:'#1a120c',
  plea:'',spare:'',kill:''},
 // Zabulon (Jamil): hell's lieutenant, called up through the cathedral's font at Sunday mass; the real final fight.
 // Summon: the Undertow (gravity pulls sideways for TIDE_MOVES of your moves). Code-drawn placeholder (hooded, faceless) until a Gemini sheet.
 {key:'Zabulon',name:'Zabulon',undertow:1,hood:1,faceless:1,robe:1,noCollar:1,powerAll:1,theme:12,rest:{rU:-20,rF:-170},
  ramps:['obsidian','midnight','moon','oxblood','silver','verdigris','bone','leather','gold'],
  hp:1200,hit:4,big:30,cap:12,arm:[[3,5,190],[4,1,205],[1,3,220],[5,4,250]],
  skin:'#4f8a7a',hair:'#0e1424',cape:'#12241f',lining:'#2f5e55',gem:'#8cc0aa',style:'crop',cloth:'#0e1424',armour:'#1e3a36',iris:'#8cc0aa',trim:'#4f8a7a',
  scene:{win:['#060c10','#12241f','#4f8a7a'],stone:'#141a1c'},eye:'#0a1010',
  plea:'',spare:'',kill:''}];  // Miguel Alberto Ibarra (Jamil): a Spaniard holding the cult's island fort; only reached by Dask's boat (BOAT_PRICE, soundly beat Dask). Unexpected, so only a leather cuera; heals first, henchmen heal him, riposte on your chalices (Jamil): 12 August; he can rise once; he reaches through the phone (mirror, chains, hold still).  // Aisling: a temptress of the occult in silk and cloth only; knives from behind her back, eldritch knives through a portal, an eldritch freeze. Last before August's finale. // Isolde: occult enforcer, Jack's partner; leather with a mail coif and faulds, an eldritch short sword
const ENEMY_LINES={
 Varro:{intro:["Hah! Another fool come to die upon Varro's blade!","Stand aside, whelp. I have gutted better than thee... many times."],
  armour:["Mere scratch! I have... spare armour.","Thou'lt pay for that dent, cur!"],hurt:["Was that meant to sting? Ha! Ha...","Mine blood is merely... restless."],
  attack:["Taste steel, knave!","Hah! Fear me! ...Thou dost fear me, aye?"],heal:["A moment's respite. Not that I need it!","Every hero tends his wounds. 'Tis known."],
  rage:["Enough! I'll not die on this cursed road.","Back! Back, I say! I've so much yet to live for!"],low:["Parley! Parley! Whatever thou art, I yield it all!","Thou'rt no envoy. Envoys don't... do that."],beaten:["A draw! I declare it a draw!","Enough! Varro yields... this once."],broken:["Mercy! Mercy, O terrible one!","What manner of thing art thou?!"],dread:["What are thou? No man hits like that!","That is no sword arm! That is a siege engine!","Andressa! Didst thou see that?!"],
  lackey:["Andressa! To me, girl! Loose!","Andressa! Shoot their trinkets, quickly!","Andressa! Earn thy keep!"],flinch:["Gah! Keep that devilry from me!"],fall:["Ha! Ha! Didst thou see? I am unbeatable!"]},
 Morwen:{intro:["The candles whispered thy name, child. They always lie about the ending.","Come closer. The shadows here are hungry."],
  armour:["My wards crack... how quaint.","Thou breakest silver. Silver remembers."],hurt:["Pain is but a door. I know every hinge.","Mm. Thy sting is sweeter than I had hoped."],
  attack:["Bleed for the moon, little moth.","Hush now. Let the dark do its work."],heal:["The night mends what thou tearest.","Blood returns to me, as all things must."],
  rage:["Enough games. Let this hall drink thee whole!","I shall unmake thee, thread by thread!"],low:["I read thy cards this morning. Every one was blank.","What made thee? Tell me, before I fall."],beaten:["Mm. The candles lied after all."],broken:["Stripped bare... by that? What art thou?"],dread:["That was no mortal strength. What walks in thy skin, child?","The candles gutter when thou strikest. They never gutter.","Ahh. So the cards were right to stay blank."],
  lackey:["Vesper, my sweet... feed.","Go on, my dark one. Take a little of their warmth.","Fetch me their heartbeat, Vesper."],
  flinch:["What light is this? Away!"],fall:["Rise, if thou canst. I do so love a second act."]},
 August:{triumph:["Still slow on the left, pup.","Again? I can do this all night.","Corner to corner. I taught you that."],
  taunt:["Take your time. I've had plenty.","Thinking won't make you faster, pup.","Go home. The offer stands."],
  intro:["Well, pup. You should not be here.","Draw, then. Let's get this over with, gently."],
  armour:["Ha. You always did aim for my shoulders.","That one was for show. The rest is not."],hurt:["Better. Again.","You've been practising. Good."],
  attack:["Go home.","Forgive me.","Stay down, pup."],heal:["Breathe. I've time."],rage:["Don't make me."],low:["Still the same. Neither of us ever was ordinary.","...You never did know your own strength."],dread:["There it is. Don't let them see that, pup.","Careful. You know what that costs.","Easy. People will start asking."],
  flinch:["Careful."],fall:["Stay down."],cross:["Cross.","Mind the corners, pup.","Hold still."]},
 Jack:{triumph:["Ha! Sorry! Didn't mean it! ...Did a bit.","Mutt, didst see that?","Lucky. Me mum always said I was lucky."],
  taunt:["Go on, then. Me leg's gettin' cold.","Thinkin' costs nothin'. Lucky for me.","Hurry, friend. Mutt's hungry."],
  intro:["Sorry, friend. Truly. But I need thy purse more than thou dost.","Don't make me do this... Please. Just hand it over."],
  armour:["That was me mum's coat, that patch!","Easy! I sewed that meself!"],hurt:["Ow... ow. Fair enough.","I've had worse. Most days, I've had worse."],
  attack:["Nothin' personal!","I did ask nicely."],heal:["Just... a moment. Me leg.","Bread first. Then I'll fight thee proper."],
  rage:["I've nothin' left to lose! nothin'!","Thou'lt not leave me starvin' in the gutter!"],low:["Thou'rt no city-folk. City-folk don't hit like that.","Please... I'll do anythin'. Thou'll want a guide, aye?"],beaten:["Alright! Alright... I'm done.","Enough... me leg's gone."],broken:["What... what are thou?","Mutt, stay back. This one ain't right."],dread:["Gods! Who sent thee, the Reaper?","Mutt's whimperin'. Mutt never whimpers!","That ain't city muscle. What are thou?"],
  lackey:["Mutt! Get 'em, boy!","Go on, Mutt!","Mutt! Teeth, boy!"],flinch:["Oi! Mind me leg!"],fall:["Sorry... sorry."],
  snatch:["I'll be taking that, kind ser."],
  stash:["Wait— wait! I've a spare, hid it meself!","Not done yet... always keep a spare, me mum said."],
  vial:["Breathe that in, then!","Gutter water! Drink up!","Smells foul, don't it?"]},
 Oren:{intro:["Good. Saves me looking.","Should've stayed where ye was."],
  armour:["Hm.","Leather's cheap."],hurt:["Is that it?","Felt worse at sea."],
  attack:["Down.","Die.","Over the side."],heal:["Rum.","Not done."],
  rage:["Right. No more games.","I'll gut you meself."],low:["...What are you.","Ye aren't right, this isn't right."],
  beaten:["Enough."],broken:["Keep it, take it, just let me see another morning with me lass."],dread:["Devil take you, cur!","That's not right. That's not right at all."],
  flinch:["Agh!"],fall:["Stay down."],lackey:["Wind's turning.","Feel that? Off the sea.","Blow, damn you."],bomb:["Catch Hell.","Powder's dry.","Burn, fool."],
  triumph:["I'll kill you.","Told you, cur.","Next one's your head."],taunt:["Move.","Waiting's for the dead.","Drowned men for less."]},
 Dask:{intro:["Welcome, envoy. Sit, if thou likest. Thou wilt not be leaving.","A guest from the city. How civilised, ha, albeit brief."],
  armour:["A fine cut. My armourer will weep.","Mail is only rings, envoy. I have more."],hurt:["Mm. Thou hast manners after all.","Pain is a tutor. I was always a good student."],
  attack:["Forgive me. No, I take that back.","I do so hate to rush a guest."],heal:["Patience. The night is young, and so am I.","A moment. Elegance takes effort."],
  rage:["Enough charm. Now I show thee what I am.","I have burned kinder men than thee for less."],
  lackey:["Archers. Be generous.","Loose. Every last one.","Let the sky fall on our guest."],
  low:["Ah. So the songs were true. Thou art the pale one.","Let us be reasonable, thou and I. I can be very useful."],
  beaten:["A draw, shall we say? No? ...No, I suppose not, eh. Heh..."],broken:["Heh... death in a traveller's cloak. You came sooner than I'd have liked, though. I should have read the omens, not the ledgers."],
  dread:["That was not a man's blow. I would know.","How remarkable. How very... alarming.","The Mother warned of a blow like that."],
  flinch:["Crude. Effective, but crude."],fall:["Stay down, there's a dear. I'll make it quick."]}};
// triumph: shouted after a big blow lands. taunt: now and then when the player sits idle on their turn.
Object.assign(ENEMY_LINES.Varro,{
  worry:["Four of those cursed blades? Andressa! Break them, quick!","No, no, no. That's a killing blow brewing. Andressa!","Andressa! Shoot those things before they're used on me!","I can count, envoy. Andressa! The glinting ones!"],
  relief:["Ha! Good girl. Breathe, Varro. Breathe.","There! Thou seest? Fortune loves Varro.","One fewer. Thank the saints."],
  missed:["Missed?! I'll dock thy pay!","The one beside it?! Girl!","Andressa! The other one! The glinting one!"],
  triumph:["Ha! Didst thou see that? Varro the Unbroken!","Feel that? That is legend, whelp!","Ha-Ha! I meant that. Every bit of it!"],
  taunt:["Well? Art thou praying, or merely lost?","Take thy time! I'm in no hurry. None at all.","Dost thou fear me? Wise. Very wise."]});
Object.assign(ENEMY_LINES.Morwen,{spell:['Scream! Writhe!!'],nuisance:['That bloody nuisance.'],
  triumph:["Ahh... I felt thee crack, little moth.","There. Was that not lovely?","The candles flare for thee."],
  taunt:["So still. Like the ones I keep.","Linger, child. The dark is patient.","Shall I count thy heartbeats while thou dither?"]});
Object.assign(ENEMY_LINES.Dask,{
  triumph:["There. Was that so hard to understand?","Elegant, no?","I did warn thee. Politely."],
  taunt:["Take thy time. I so enjoy watching a mind at work.","Thinking? Admirable. Futile, but admirable.","My archers grow bored, envoy. Bored archers are careless with their aim."]});
// prelude: shown on parchment before each new fight: scene and story only, never their mechanics (Jamil: those are learnt through other dialogue) (or power attack).
Object.assign(ENEMY_LINES.Varro,{prelude:[
  "(The salt-marsh road at dusk. A painted coach lies on its side in the reeds, and a man in a plumed hat stands on it as if it were a stage.) Halt! Thou standest before Varro of Szarronetska, terror of the Szarron road!",
  "(Half-hidden in the reeds, a young woman with a bow watches you with tired eyes. Andressa. She does not look as if she chose this road either.)",
  "Turn out thy purse, or turn and run. ...Running is also fine. Varro is a reasonable terror."]});
Object.assign(ENEMY_LINES.Morwen,{prelude:[
  "(A decrepit chapel on the cliff road. Candles burn in every niche, though no one has climbed up here to light them in years.) I am Sister Morwen. Once I tended these candles. Now they tend to me.",
  "(A crow watches from the broken altar. Vesper. She has been waiting for you longer than Morwen has.)",
  "Thou smellest of city soot and someone else's errands. Come closer, child. Let us see what the candles make of thee."]});
Object.assign(ENEMY_LINES.Jack,{prelude:[
  "(Hastinges' back alleys: washing lines, shuttered windows, the smell of the dead docks.) Folk call me Poor Jack. Bad leg, empty belly, and a knife I'm not proud of.",
  "(At his heel, a dog that is mostly ribs and bad temper. Mutt. The only one in Hastinges who still trusts him.)",
  "Thy purse, friend, and we part as strangers. Nobody here'll miss a city-folk anyway."]});
Object.assign(ENEMY_LINES.August,{prelude:[
  "(Halfway up the cliff road, a hooded figure steps out of the dark. Not the one you came looking for.) Of all the roads in the realm, you take this one. Hello, pup.",
  "You were climbing to {next}, weren't you? They'll keep. I made sure you'd meet me first. Varro isn't the only one who watches this road.",
  "Go home. Tell the Gilt Anchor their cargo sank. It's kinder than the truth."]});
const AUGUST_LATER={intro:["Hello, pup. You should not be here.","Draw, then. Let's get this over with, gently."],taunt:["Take your time. I've had centuries.","Thinking won't make you faster, pup.","Go home. The offer stands."],
  dread:["There it is. Don't let them see that, pup.","Careful. You know what that costs.","Easy. People will start asking what we are."],armour:["Mm. You always did aim for the shoulders.","That one was for show. The rest is not."]};  // Jamil edited only the first meeting's lines
ENEMY_LINES.August2={...ENEMY_LINES.August,...AUGUST_LATER,mock:["Up you get. I'm not finished teaching.","There. Don't say I never gave you anything.","Not yet, pup. Not on a road like this.","Breathe. Dying here would bore us both."],prelude:[
  "(Dask's hall is behind you and the road runs down to the bay. Halfway down, your brother waits in the dark.) Still here. Of course you are. You never could leave a door unopened.",
  "Down there is the drowned chapel, and in it something you can't fight. I can. Let me.",
  "Don't make me stop you, pup. I've been holding back. You'd notice if I stopped."]};
Object.assign(ENEMY_LINES.Oren,{prelude:[
  "(The smugglers' cove below the cliffs. A black-hulled ship rides at anchor, and on the shingle, a man with a beard like tar and a cutlass already drawn.) Captain Oren. The good ship Eleanor. Your Company's wares be in my hold. Well, was.",
  "(Behind him, crates with Gilt Anchor seals, stove in and empty. He doesn't look at them. He looks at you.)",
  "Don't talk. I don't."]});
Object.assign(ENEMY_LINES.Dask,{prelude:[
  "Dask, warlord of this coast, at thy service. Well. At the Mother's. I hold the road, the harbour and the men who guard them, and I keep very good accounts.",
  "(Silk hangs on the walls of his hall, and every lamp burns sweet oil the Gilt Anchor once paid for.) Thy Company's cargo, envoy. I do hope it was insured.",
  "Thou hast come a long way to die in a warlord's parlour. Let us at least be civil about it."]});
// Jack Lorcan: Poor Jack without the act. Captain of the cult; regrets being sent against the Envoy.
ENEMY_LINES.Lorcan={intro:["No limp tonight. No act. Just me, Mutt and the steel.","They sent me to measure thee. I measured. I'd hoped never to see thee again."],
  armour:["Real steel this time. Doesn't help much, does it?","That's cult silver, that. Bought with stolen cargo."],hurt:["Should've stayed Poor Jack.","Easy... easy. I know what thou art."],
  attack:["Nothin' personal. Truly, this time.","For the Mother. Gods help me."],heal:["Breathe, Jack. Breathe."],rage:["I won't go quiet! Not for thee, not for them!"],
  crack:["Mind the ground, city-folk.","That's what a pick's for.","Dig thyself out of that.","Real work, this. Not begging."],
  low:["They promised me thou'd be weary by now. They lied.","I measured thee wrong. I measured thee so wrong."],lackey:["Mutt! Go, boy!","Mutt! The ankles, boy!"],
  flinch:["Gah! That light!"],triumph:["Hah! Didn't see that comin', did thee?","Poor Jack never hit like that."],taunt:["Waitin' won't save either of us.","Go on. I've seen thee think."],
  dread:["That's the blow I saw in the alley. Only now thou meanest it.","Gods. They sent me against that?"],beaten:["Enough... I'm done. Truly done."],broken:["I should never have taken the job. Never."],
  vial:["Cult brew this time. Worse than gutter water.","Breathe deep, city-folk!"],
  prelude:["(On the road down to the bay a familiar figure waits. Poor Jack. Only he stands straight now, no crutch, no limp, in real armour.) Surprised? The limp was for thee. I was sent to measure thee, and I did.",
    "Jack Lorcan, captain of the Mother's faithful. The hunger was real, though. And Mutt. Mutt's always been real.",
    "I told them what thou art. They sent me anyway. So here we are, city-folk. Let's not pretend either of us wants this."]};
// Isolde: the cult's enforcer, Jack Lorcan's partner. Cold, precise, protective of Jack; she knows what the Envoy is and fights anyway.
ENEMY_LINES.Isolde={intro:["Thou hurt him. Jack says thou wert kind about it. I won't be.","The Mother's enforcer. Thou art the thing she warned of. Good. I like a clear target."],
  armour:["Leather mends. Thou won't.","Cut all thou likest. I was never one for armour."],hurt:["Noted.","Again, and I'll stop being polite."],
  attack:["Steel first.","And the dark after.","Hold still. It's kinder."],heal:["Breathe. Then finish it."],rage:["Thou shouldst have let him go. Now I'll not let thee."],
  lackey2:["Andressa. Loose, or Varro hangs.","Shoot, archer. Remember the cellar.","Thy captain's breathing because thou art shooting. Shoot."],lackey:["Jack! Now, love!","Jack, the throat!","Together, love. Like the old days."],
  low:["I know what thou art. I'm still not running.","Jack... take Mutt. Go. Don't look back."],flinch:["Tch. Holy light. Of course."],
  triumph:["Steel and shadow. Feel both?","That's the edge they gave me. Like it?","I don't miss twice."],
  taunt:["Thinking about it won't make it hurt less.","Jack talks. I don't. Move.","The Mother's waiting. So am I."],
  dread:["That... was not a mortal's arm.","So that's what Jack saw in the alley.","Every rumour was true. Wonderful."],
  beaten:["Fine. Enough. ...Is he safe?"],broken:["Death in a cloak. And I still fought thee. Tell Jack I was brave."],
  prelude:["(At the foot of the sea-steps a woman in dark leather and a mail coif stands between you and the drowned chapel.) Isolde. The Mother's enforcer. And Jack's, which matters more tonight.",
    "Jack told me about the alley. How thou walked off Mutt's teeth like they were nothing. He doesn't scare easy. He was scared.",
    "Turn back and I'll let thee live. Take one more step toward my Jack and I'll find out what thou art the hard way."]};
// Aisling: a temptress who would rather convert than kill. Silk-voiced, reasonable, cruel underneath.
ENEMY_LINES.Aisling={intro:["There thou art. Heaven's hound, off the leash at last.","Sit with me a while. I only want to talk. The knives are for later."],
  armour:["Silk tears. So do vows.","Careful. I bruise prettily, and I never forget."],hurt:["Mm. Is that how they taught thee to touch?","Ah. There's the Church's mercy."],
  attack:["Come here.","A little closer.","Hush. It's only steel."],heal:["The Mother keeps me lovely."],rage:["Enough sweetness. Let me show thee the door I came through."],
  lackey:["Open.","Come through, my darlings.","Find the heart."],freeze:["Be still.","Not that one. Not for thee.","Stay. Good."],
  low:["Thou couldst stop. No one would know. No one in Heaven is watching.","Why fight for them? They never once asked what thou wanted."],
  flinch:["That light again. How very holy."],triumph:["Did that hurt? Good. Now thou knowest how we feel.","I told thee I'd be gentle. I lied."],
  taunt:["Take thy time. Think about who sent thee, and why.","Every cardinal thou'st guarded, every order thou'st carried out. Worth it?","I can wait. I've waited centuries for thee."],
  dread:["So it's true. They sent an angel to do a butcher's work.","Oh. Oh, thou art beautiful when thou art angry."],
  beaten:["Fine. Go and kneel, then."],broken:["They made thee perfect, and then they made thee obey. I pity thee."],
  prelude:["(Beneath the bay the drowned chapel breathes. Candles float on black water, and a woman in silk sits on the altar steps as if she had been waiting for a lover.) Aisling. Keeper of the glass, the face of the Mother's faithful.",
    "Thou hast walked a long way through blood that isn't thine, angel. For a Church that burns heretics and calls it mercy. For a Heaven that never once asked thee what thou wanted.",
    "Sit with me. Let me tell thee what the world looks like from down here. Then, if thou still wishest, we'll fight."]};
// August's finale: he talks to the person holding the phone. {hour}/{mins} are filled from the phone's own clock (nothing leaves it).
ENEMY_LINES.August3={...ENEMY_LINES.August,...AUGUST_LATER,intro:["Hello, pup. And hello to you, too. Yes, you. The one holding it.","Twelfth of August. I've counted every day of it."],
  mirror:["Your hands are mine now.","Left is right. Up is down. How does it feel?","Let me hold it for a while."],
  chains:["Stay. Both of you.","Iron for the envoy. Iron for the one behind the glass.","Shake, if you like. I'm in no hurry."],
  still:["Don't move.","Hold very still. I'll know.","Not a breath. Not a twitch."],
  rise:["Not yet, pup. I've died before. It didn't take."],
  taunt:["{hour}, and still you hold the envoy up for me.","{mins} minutes you've given me tonight. I'm flattered.","Put it down. Go to sleep. I'll still be here."],
  low:["We could both be free. Doesn't that tempt you, even a little?","Heaven never asked you either, pup."],
  aislingPre:["(He is not looking at you. He is looking at the floor of the drowned chapel, where her knives still lie.) You didn't have to break her, pup. She'd have stepped aside. She always stepped aside, for me.",
    "She never asked me why. Not once. Do you know how rare that is? ...No. You wouldn't."],
  punish:["That's for her.","Every piece you took off her. Count them.","You broke her. Now hold still."],
  risen:["So it's to be His will. Again. And for eternity.","You, holding it. Did you feel that? He won't even let you lose. Where's your choice now?","Again. His will, and for eternity. I'll keep dying for a freedom you'll never be allowed.","Put it down, if you like. He'll only pick you back up."],
  prelude:["(The water stands up like a wall behind the altar, black and still, and the glass on it weeps. August waits in front of it, with nothing held back now.) Hello, pup. It's the twelfth.",
    "Twelve of us came down. I'm the first who means to walk away. Kill the Cardinal, break the Church, and Heaven's chain breaks with it. I gave Aisling the glass. She never asked me why.",
    "And you. Yes, you, holding the envoy up to the light at {hour}. Don't you want to see what happens when no one is holding the strings?"]};
// Smilin' Harrow: nasty, cocky, thinks nothing can kill him. Uses whatever's to hand: a broken bottle, a chair leg, the fire poker.
ENEMY_LINES.Gang={intro:["Grey coats, boys. Look at it. Thinks it's walking to the bay.","Dogs first. Then the knives."],
  attack:["Take it!","Together, lads!","Now!"],hurt:["Agh!","Hold the line!","Get up, Tam!"],heal:["Patch him up!","Bind it, quick."],
  rage:["Loose every dog we've got!","All of you! Now!"],low:["It's not stopping. Why isn't it stopping?","Run! No! Hold!"],
  flinch:["Gah!","Watch it!"],triumph:["That's how the bay road treats strangers.","Again! Again!"],
  taunt:["The Mother sees you.","Nobody walks the bay road twice."],dread:["What did that? What did that?","That's no man. That's no man!"],
  beaten:["Scatter! Scatter!"],broken:["Leave the dogs! Leave them!"],lackey:["Dogs! Loose!","Get it, girls!","Teeth!"],twin:["My turn.","Step aside, Tam.","Again, from this side."],
  hoard:["It's saving something. Dogs, sniff it out."],chain:["What is that? What is it doing?!"],
  prelude:["(The bay road, low tide. Grey coats step out of the reeds on both sides, a dozen of them, and their dogs pull at the leashes.)",
    "We know the face. The Mother showed us. Turn round, or the dogs eat well tonight."]};
ENEMY_LINES.Harrow={intro:["You. I hate your face already. Get over here so I can fix it.","Jack sent you? Bloody Jack. I'll skin him after I'm done with you, you city rat."],
  armour:["My shirt! That was clean on Sunday, you mangy cur!","Hah! Didn't think I'd come to a fight soft, did you, you stupid sod?","My good leather! I'll take it out of your teeth!"],
  hurt:["That all? My nan hits harder, and she's dead.","You'll pay for that, you smirking little rat."],
  attack:["Bottle, you git!","Chair leg! Eat it!","Have the poker, then, you filth!","Here, a kiss, you ugly sod."],heal:["Hold on. Thirsty.","Ahh. Better. Still hate you."],
  rage:["Right! Clear the bar! I'll gut this bloody rat myself!","Everybody out! This one's mine!"],
  low:["Ain't been hurt this bad since the Crows cut me this grin, you rat!","Can't kill me, you worm. Nobody kills me. Ask the Vanes. Ask the Crows.","Knifed, drowned and hanged, and I'm still here, you sorry bastard!"],flinch:["Argh! Damn you!"],
  triumph:["Ha! How'd that taste, you rat?","Somebody get the mop. And a sack for this one.","That's Hastinges, city scum!"],
  taunt:["Stop gawping and fight, you useless lump.","Can't stand the sight of you. Hurry up and die.","Barkeep! Another! This bloody rat's taking forever."],
  dread:["What... what the hell are you?","You ain't from the city. You ain't from anywhere decent."],lackey:["Surprise, you prat.","Always keep one up the sleeve, rat.","Didn't see that, did you, you thick sod?"],
  beaten:["This ain't over, you rat. Nothing kills me."],broken:["...You can't. Nobody can. ...What the hell are you?"],
  prelude:["(The Old Golden Cross: low beams, a smoking fire, every table gone quiet. A bald man in a leather jerkin is drinking at the bar. An old knife scar runs from the corner of his mouth to his ear, so even scowling he seems to grin.) Smilin' Harrow. These are my streets.",
    "(Nobody in the pub moves. Somebody quietly slides a broken bottle along the bar to him. He looks you up and down and spits.)",
    "Look at it. A city rat in my pub, asking about carts. I hate you already. Sit down, or lie down. I don't care which."]};
// Cleave chains (Jamil): hoard = you sit on 3+ cleave gems (once a fight); chain = you land a cleave chain of 3 or more;
// counter = the enemy spoils your saved cleaves (game.js cleaveCounter; mechanics: Harrow, Morwen, Lorcan, Isolde, Aisling, August3).
const CLEAVE_LINES={
  Jack:{hoard:["Savin' those up, are you? Clever. Too clever for an alley.","What're you waitin' for? ...Oh. Oh, I don't like that."],
    chain:["Again? How are you doin' that again?!","Mutt, run. Run, boy!"]},
  Harrow:{hoard:["Hoarding, are we? Not on my bar.","Got a little stash there, rat? I'll fix that."],
    chain:["Stop doing that! Stop it!","That's my leather you're peeling, you bastard!"],
    counter:["Not on my bar you don't.","Oops. Clumsy me.","That one's on the house. Smashed."]},
  Varro:{hoard:["Andressa! The shiny ones! Shoot the shiny ones!","He's piling them up! Why is he piling them up?!"],
    chain:["Again?! Is there no end to thee?!","My armour! My beautiful armour!"]},
  August:{hoard:["Saving them, pup? I taught you that. I also taught you what I do about it.","Line them up. I'll cut through the lot."],
    chain:["There it is. Don't let them see that, pup.","Corner to corner, then. Shall we?"]},
  Morwen:{hoard:["Pretty things you're hoarding. Vesper likes pretty things.","Keep them, if you can."],
    chain:["Stop! You'll bring the chapel down on us both!","Like rain through rotten slate..."],
    counter:["Vesper, my sweet. Fetch.","Thief, she is. Takes after me.","Mine now. Well. Hers."]},
  Oren:{hoard:["Stockpilin' powder of yer own? Here's mine.","Ye've a nice little hoard there. Shame about the fuse."],
    chain:["Belay that! Belay it!","Ye'll strip the hull right off me!"]},
  Dask:{hoard:["Thou art saving those. My archers have noticed.","How thrifty. My archers prefer a stationary target."],
    chain:["Remarkable. Utterly ruinous, but remarkable.","My armourer will weep."]},
  August2:{hoard:["Still hoarding, pup. Still predictable.","Line them up for me. I'll take them all at once."],
    chain:["Again. You enjoy that far too much.","Good. Now do it when it matters."]},
  Lorcan:{hoard:["Thou'rt stacking them up. Mutt's seen it too.","Careful. Mutt digs up anything shiny."],
    chain:["Stop. Stop! I yield! ...I don't yield. Keep going. No, stop!","Gods, it's like being taken apart by a clock."],
    counter:["Mutt! Fetch it!","Good boy. Bury it somewhere deep.","Mutt'll take that, thanks."]},
  Isolde:{hoard:["Thou'rt keeping a few in reserve. So am I.","Hoard them. My blade cuts anything."],
    chain:["He told me about this. He didn't tell me enough.","Not again. Not again!"],
    counter:["Cut.","In two. Like everything else.","That one's done."]},
  Aisling:{hoard:["Ooh, thou'rt saving them for me? How sweet.","So many. Shall I make them sit still?"],
    chain:["Ah... that's... rather a lot, angel.","Stop that. Thou'rt ruining my robes."],
    counter:["Be still, little gems.","Stay. Good. Stay.","Not yet, angel. Not yet."]},
  August3:{hoard:["You, holding it, I see you saving them. So does He.","Hoard them. I'll make them sit still."],
    chain:["That's the blow He made you for. Again, then.","There. That's what we are. Look at it."],
    counter:["Be still. All of them.","No. Not those. Not yet.","Hold. Every one of them."]}};
ENEMY_LINES.Miguel={intro:["¿Quién eres? No one comes to this rock uninvited.","Dask sold me, then. Of course he did."],
  armour:["My cuera! Madre de Dios, that was good leather.","Bah. Leather is for men who expect to be hit."],
  hurt:["A scratch. I have had worse from my own fencing master.","Hm. Thou hast a heavy hand, señor."],
  attack:["En garde.","Again. Watch the point, not the eyes.","Toca."],heal:["Un momento. A gentleman binds his wounds.","Patience. I am not finished."],
  rage:["¡Basta! Now I fight properly.","Enough courtesy. To the death, then."],low:["Ay... I was told this island was safe.","Not like this. Not on this rock."],
  beaten:["Enough. Put up thy blade. I will talk."],broken:["My cuera... it was my father's."],dread:["What art thou? Aisling spoke of a pale one. I did not believe her."],
  lackey:["¡Hombres! To me! Bind me up!","Muchachos! Hold him while I breathe!"],flinch:["¡Ay!"],
  triumph:["¿Ves? Steel and patience.","Touché, as the French say. They are good for something."],taunt:["Come, envoy. My blade grows cold.","Every flourish of thine, I answer."],
  riposte:["¡Riposte!","Thy trick opens thy guard.","Too slow."],
  prelude:["(A rocky island off the coast, in the dark. Dask's boat scrapes the shingle below an old fort, and a man in a leather coat stands on the wall, a rapier at his hip.)",
    "Three men, Dask's boat, and thou. If my men see thee, they bind my wounds while I keep thee busy. They are slow, but they are many.",
    "And use thy little tricks if thou must. Every time thou dost, my point will find thee. ¡En garde!"]};
ENEMY_LINES.Zabulon={intro:["Raphon. They sent Heaven's hound to guard a church. How like Him.","Thy brother bought me every hour I needed. Thou wert so busy killing him."],
  armour:["Steel. Thou knowest it means nothing to me.","Take it. The sea will give me more."],hurt:["Again. I have been drowning since before thy kind had names.","Hm. Thou hittest like a believer."],
  attack:["Under.","Down, Raphon. My down.","Sink."],heal:["The font is deep. I drink.","Every blessing they ever said over this water, I swallow."],
  rage:["Enough singing! Let them hear the sea instead.","I will pull this house into the bay, stone by stone."],low:["Thou wouldst drown for them? For these?","Strange. I thought thy kind could not be frightened."],
  beaten:["The water is clean again. For now."],broken:["Bare. Like the day they threw me down. Thou wert there for that too."],
  dread:["There it is. What they made thee for.","Ah. Not a soldier. A sword."],
  lackey:["The sea stands up.","Which way is down, Raphon? I say.","Let the tide decide."],flinch:["Tch."],
  triumph:["Kneel, then. Everyone kneels here.","Sink, little lieutenant."],taunt:["Thy hymns are running out. My tide is not.","Look at them, Raphon. They think it is part of the mass."],
  prelude:["(Sunday morning, the twelfth. The cathedral of the twelfth, across the bay. The bells have stopped and the Cardinal lifts the water to bless it.)",
    "(The font is black to the brim. It does not spill down. It spills sideways, along the nave, toward the sea.)",
    "Thou brokest the glass, Raphon. An empty glass. Thy brother saw to that, one hour at a time.",
    "Twelve of thee came down. One of me came up. Shall we see whose down this house remembers?"]};
for(const k in CLEAVE_LINES)ENEMY_LINES[k]={...(ENEMY_LINES[k]||{}),...CLEAVE_LINES[k]};
for(const f of FOES)f.lines=ENEMY_LINES[f.key]||{};
// Jamil: front on, only an inch or two of neck shows: men's heads sit lower on the shoulders (women's already use 13.333)
for(const f of FOES)if(f.headDy===undefined)f.headDy=HEAD_DY;
for(const f of FOES)if(!f.petite&&f.headS===undefined)f.headS=1.12;  // bigger, squarer men's heads (Jamil), faces repainted to fit
// imported art (Gemini rebrand): August's second fight wears the same art as his first
const ART_ALIAS={August2:'August'};
