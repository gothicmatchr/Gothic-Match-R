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
// Every reply may carry fx (applied by Prog.apply and shown after the answer, never on the button): gold, item, next
// (a one-fight edge from BOONS, for you or the enemy), route ([a,b]: fight a before b), trader (unlock the Pale Pedlar),
// relic (a permanent buff). {if:'beat:Key',then:[...],else:[...]} branches on who you have already beaten this run.
// recap: the Journal's summary of the scene (the replies you chose are added under it).
const STORY={
  opening:{npc:VANE,h:'The Gilt Anchor',t:"Factor Hollis Vane of the Gilt Anchor sent me to the coast: three cargoes lost on the coast road, carters blaming beasts, and his last agent silent. Which town, he could not say.",lines:[
    {s:'npc',t:"Ah. The envoy. Sit, sit. Forgive the hour: the Company keeps its own clock."},
    {s:'npc',t:"Three cargoes lost on the coast road this season. Silk, salt, iron. Gone somewhere between the harbour and our warehouses."},
    {ask:[{l:"Bandits, surely.",fx:{gold:30},then:[{s:'npc',t:"So the magistrate says. The carters say beasts. Wild things that tear a wagon open and leave nothing of the drivers but their boots."},{s:'npc',t:"Take this for the road. Bribes are cheaper than graves."}]},
          {l:"Why send me?",fx:{item:'draught'},then:[{s:'npc',t:"Because you are discreet. And because the last man I sent has not written back."},{s:'npc',t:"Take this. He did not think he would need one either."}]}]},
    {s:'npc',t:"It is one of the coast towns. Which one, I cannot say. Find where my goods are going, and who is taking them."},
    {s:'npc',t:"Travel plain. Outsiders are not loved out there."},
    {s:'you',t:"I'll find your cargo."}]},
  after:{
    Morwen:{plain:{h:'Sister Morwen, beaten',t:"Sister Morwen gave up a little silver and pointed me to the garrison on the hill. She kept her secrets.",lines:[{s:'npc',t:"Go, then. Take your little victory."},{fx:{gold:20}},{s:'npc',t:"The garrison on the hill guards more than warehouses. Ask the Captain, if he lets you near."}]},h:'Sister Morwen',t:"In a ruined chapel on the coast road, Sister Morwen tried to drain me with her crow. Beaten, she spoke of a cult that wears a sigil under the sleeve and meets below the tide-line, taking goods and unwilling captives for something old beneath the coast. This time, she said, their relic is real: black water in a glass ampulla that moves on its own. The Church burned out their false ones before. She said August came asking how to break a chain that runs up, not down, and that he is not a man. She would rather die than follow me.",lines:[
      {s:'npc',t:"Enough... enough. You are not one of them. I can smell it on you: city soot, not grave-dirt."},{s:'npc',t:"And yet the dark slid off you like rain off slate. I have called it down on stronger-looking folk. What made you, envoy?"},
      {ask:[{l:"One of whom?",fx:{next:'ward'},then:[{s:'npc',t:"The ones who wear a sigil under their sleeves. They meet below the tide-line. They are gathering."},{s:'npc',t:"Here. A word against the dark. Say it before your next fight, and keep your shield up."}]},
            {l:"Where are the cargoes?",fx:{gold:25},then:[{s:'npc',t:"Goods are only half of what they take. They take people too. Unwilling hands, to haul and dig and kneel for them."},{s:'npc',t:"Take the offering box. The saints will not miss it."}]}]},
      {s:'npc',t:"I meddled with small magics. What sleeps under that coast is not small. Something old wants feeding, envoy."},{s:'npc',t:"They have a relic this time. Not a saint's knucklebone: water. Black water in a glass ampulla, and it moves when no hand touches it."},{s:'npc',t:"The Church has burned them out before. Three times, with false relics. This one is real, and they are hidden under the sea where no inquisitor looks."},
      {ask:[{l:"Then help me stop it.",fx:{relic:'hush'},then:[{s:'npc',t:"Help? ...Take this candle, then. Light it, and whatever they summon will come slower to their call."},{s:'npc',t:"The man in the dark hood on the cliff road. Your brother, is he not? He came to me a year ago, asking how one breaks a chain no smith ever forged. A chain that runs up, envoy. Not down."},{s:'npc',t:"I told him no. I have bargained with the dark all my life, and I have never been so afraid of a customer. Whatever he is, he is not a man. He only wears one."},{s:'npc',t:"Ask him about the fire, envoy. Ask him how long ago it burned, and who gave the order. Then ask yourself why you have not aged a day since."},{s:'npc',t:"And spare me your mercy, or a place at your side. I would sooner the dark took me than walk behind what you are."}]},
            {l:"You'll answer for your own part.",fx:{gold:40,next:'foeSummon'},then:[{s:'npc',t:"Everyone answers, in the end. Take my purse, and my curse with it. The road ahead will know you are coming."}]}]}]},
    Varro:{plain:{h:'Varro, beaten',t:"Varro called it a draw, paid a small toll and sent me to a witch in the ruined chapel up the cliff road.",lines:[{s:'npc',t:"Enough! A draw. Let us call it a draw."},{fx:{gold:20}},{s:'npc',t:"Answers? There's a witch in the ruined chapel up the cliff road. Bother her, not me."}]},h:'Varro of Szarronetska',t:"On the salt-marsh road, Varro, a blustering highwayman, swore he robbed purses, never whole caravans. Something howls by the marsh at night. He pointed me up the cliff road, to a ruined chapel kept by a woman folk call a witch. Then, to my surprise, he and his archer Andressa threw in their lot with me.",lines:[
      {s:'npc',t:"I yield! I yield. Hah... you fight like a tax collector."},{s:'npc',t:"No. Tax collectors have mercy. What are you, truly? No clerk of any company hits like that."},
      {ask:[{l:"You rob carts on this road.",fx:{gold:35},then:[{s:'npc',t:"A purse here, a mule there! Not whole caravans. I'm a gentleman of the road, not a... a vanisher of wagons."},{s:'npc',t:"Here, here, take it. Consider it a toll. In reverse."}]},
            {l:"Seen any beasts?",fx:{next:'foeHurt'},then:[{s:'npc',t:"Seen? Heard. Something howls down by the salt marsh. My crew won't ride that stretch after dark. Neither will I. Not that I'm afraid."},{s:'npc',t:"Andressa put an arrow in one of them last week. Whoever you meet next, they'll be limping."}]}]},
      {s:'npc',t:"You want answers? Up the cliff road there's a ruined chapel. A woman keeps it now. A witch, they say. She knows things nobody should."},
      {ask:[{l:"I'll find the chapel.",fx:{routeText:'You take the cliff road towards the chapel.'},then:[{s:'npc',t:"Mind the candles. And the crow. Especially the crow."}]},
            {l:"I'll go to the garrison first.",fx:{route:['Oren','Morwen'],routeText:'You march up the hill to the garrison. The chapel can wait.'},then:[{s:'npc',t:"Bold! Foolish, but bold. The Captain there doesn't like visitors."}]}]},{s:'npc',t:"...Very well. Varro of Szarronetska rides with you. Andressa too. Mostly so you never come back for us."},{fx:{ally:'Varro'}}]},
    August:{h:'August',t:"On the cliff road above Brackmoor my brother August barred the way. He would not say what brought him to this coast, only that it was his to deal with and that I should go home. Only his pauldrons gave; the rest of his armour would not. When I pressed him he simply withdrew, and something waited behind his eyes.",lines:[
      {s:'npc',t:"Enough. You've grown, pup. I'll give you that."},{s:'npc',t:"You still pull the last blow. You have since the night of the fire. We both remember what happens when you don't."},
      {ask:[{l:"What are you doing here, August?",fx:{gold:30},then:[{s:'npc',t:"My own business. Business you would not thank me for explaining."},{s:'npc',t:"Here. For the coach home."}]},
            {l:"Come home with me.",fx:{next:'ward'},then:[{s:'npc',t:"Home? There is nothing there for either of us now."},{s:'npc',t:"Keep your guard up, at least. The alleys bite."}]}]},
      {s:'npc',t:"The Company sent you after silk. They have no idea what they sent. I do."},{s:'npc',t:"Lost cargo is a clerk's errand, and neither of us was ever going to be a clerk. There are better uses for what we are."},{s:'npc',t:"This coast is mine to deal with. Go home, before something worse than me finds you."},
      {ask:[{l:"I'm not leaving.",fx:{next:'foeSummon'},then:[{s:'npc',t:"Then I'll make sure they know you're coming. Perhaps fear will do what I can't."}]},
            {l:"...Fine. I'll go.",fx:{item:'draught'},then:[{s:'npc',t:"You always were a poor liar. Take this, then. For the road you won't take."}]}]}]},
    August2:{h:'August, again',t:"At the warlord's gate August stood in my way a second time, stronger, and still holding something back. He spoke of a price he had paid for what answers his call. He would not stop me, he said, but he would not help me either. Not yet. Forget the cargo, he said: someone means to kill the Cardinal and pull the Church down after him.",lines:[
      {s:'npc',t:"...You're stronger than I let myself believe."},{s:'npc',t:"No. That's a lie. I always knew. I just hoped the world would never find out what we are."},
      {ask:[{l:"What are you calling on, August?",fx:{next:'foeHurt'},then:[{s:'npc',t:"Something that answered when I called. It asks a price. I've paid it."},{s:'npc',t:"I've softened the warlord for you. Don't thank me."}]},
            {l:"Help me end this.",fx:{gold:60},then:[{s:'npc',t:"Not yet. But take this. That pedlar's prices are robbery."}]}]},
      {s:'npc',t:"Forget the Company's crates, pup. Someone means to kill the Cardinal and pull the whole Church down after him. That is worth our time. Silk isn't."},{s:'npc',t:"Go on, then. Face the warlord. If you live, we'll talk about the Tide-Mother. Properly."},
      {ask:[{l:"Brother...",fx:{next:'ward'},then:[{s:'npc',t:"Don't. Not here. Shield up, pup. Always."}]},
            {l:"I'll come for you after.",fx:{next:'foeQuick'},then:[{s:'npc',t:"I'll be waiting. So, now, will Dask. Voices carry, in a place like this."}]}]}]},
    Jack:{plain:{h:'Poor Jack, beaten',t:"Poor Jack yielded, but only just. He paid me off with a few coins and pointed me to Varro on the salt-marsh road.",lines:[{s:'npc',t:"Alright, alright! Take it back, and a bit for your trouble."},{fx:{gold:15}},{s:'npc',t:"Want them carts? Ask Varro, the highwayman on the salt-marsh road. Now leave me be."}]},h:'Poor Jack',t:"The coast road brought me first to Brackmoor, and in its back alleys a lame cutthroat called Poor Jack and his dog Mutt tried to rob me. The docks are dead, he said: ships come in and their crews don't come out, and men in grey take crates and anyone walking alone. He sent me to the highwayman on the salt-marsh road. Then he told me what he'd seen: the grey men carry everything out into the bay, and one bore a weeping eye under his sleeve. He sent me to Sister Morwen and her crow.",lines:[
      {s:'npc',t:"Don't... don't hurt Mutt. He's done nothin'."},{s:'npc',t:"Nobody walks off Mutt's teeth. Nobody hits like that. What are you, city-folk?"},
      {ask:[{l:"Why rob me?",fx:{gold:20},then:[{s:'npc',t:"Why? Look at me. Look at this place. Nobody works the docks no more. The ships come in, and the crews... don't come out."},{s:'npc',t:"Here. Have it back. I'm no good at this anyway."}]},
            {l:"Who buys stolen goods here?",fx:{trader:1},then:[{s:'npc',t:"Buys? Nobody buys. Men in grey come at night and take. Crates, barrels... and anybody walkin' alone."},{s:'npc',t:"There's a pale old pedlar who picks over what they drop. Tell him Jack sent you. He'll find you, after."}]}]},
      {s:'npc',t:"This is Brackmoor, city-folk, and it don't like outsiders. You want carts that vanished? Ask the highwayman on the salt-marsh road. Varro. He sees everythin' that rolls through."},
      {ask:[{l:"Keep your head down, Jack.",fx:{next:'ward'},then:[{s:'npc',t:"Always do, kind ser. You keep yours up. Varro's lot come at you quick out on the marsh. Shield first, questions after."}]},
            {l:"Here. Buy the dog some bread.",fx:{gold:-20,next:'foeHurt'},then:[{s:'npc',t:"...You're a strange one, city-folk. Here's one for free: Varro's lot drink at dusk. Hit 'em then, and they'll be slow."}]}]},{s:'npc',t:"One more thing, since you've been fair. The grey men don't sell what they take. They carry it out to the bay at low tide and it never comes back. I saw one roll up his sleeve once: a mark like an open eye, weepin'."},{s:'npc',t:"If you want to know what's under that water, ask Sister Morwen at the old chapel up the cliff. She used to bless the boats. Now she talks to a crow."},{s:'npc',t:"Mind that crow. When her power fills, it comes to drink your warmth. And if she hits you thrice in a row, the dark itself answers. Keep your shield up."}]},
    Lorcan:{plain:{h:'Jack Lorcan, beaten',t:"On the road to the bay, Poor Jack stood straight in real armour: Jack Lorcan, a captain of the cult, sent to measure me in that alley. Beaten, he paid me off and pointed me down to the drowned chapel.",lines:[{s:'npc',t:"Enough. I'm done. Truly, this time."},{s:'npc',t:"Don't look at me like that. Thou'd have limped too, if it put bread in thy mouth."},{fx:{gold:40}},{s:'npc',t:"The drowned chapel's under the bay, past the sea-steps. Go on. I'll not stand in thy way twice."}]},
      h:'Jack Lorcan',t:"On the road to the bay, Poor Jack stood straight in real armour: Jack Lorcan, a captain of the cult, sent to measure me in that alley. Soundly beaten, he said he never wanted the job, that the real relic came from a hooded man who called me pup, and that the faithful do not forgive failure.",lines:[
      {s:'npc',t:"Mutt, down. Down, boy. ...It's over. I knew it'd be over the moment I saw thee walk off his teeth in that alley."},
      {s:'npc',t:"Funny thing. The limp was the easy part. The hard part was lookin' at thee and pretendin' I didn't see what thou art."},
      {ask:[{l:"Why the act?",fx:{gold:50},then:[{s:'npc',t:"They sent me to measure thee. A beggar with a bad leg sees everythin' and nobody looks back. I told them what I saw. They sent me anyway."},{s:'npc',t:"Take the purse. It was for my passage, after. There's no after now."}]},
            {l:"Who gave you the relic?",fx:{next:'ward'},then:[{s:'npc',t:"Not one of ours. A man in a dark hood. He walked into the drowned chapel like he owned the tide and set it on the altar like a gift."},{s:'npc',t:"Black water that moves on its own. The real thing, he said, not like the fakes the Church burned. He called thee pup."}]}]},
      {s:'npc',t:"I never wanted this. I joined for bread, and stayed because they fed Mutt. They gave me a title, a pick and a room with a window. Nobody'd ever given me a window."},
      {s:'npc',t:"Then they sent me against thee, and I knew what thou wert before any of them did. Dask laughed. Dask's not laughin' now, is he?"},
      {ask:[{l:"What happens to you now?",fx:{item:'draught'},then:[{s:'npc',t:"The faithful don't forgive failure. I'll take Mutt north, past the marsh, where nobody's heard of the Mother or of thee."},{s:'npc',t:"Here. A real draught, not gutter water. Call it an apology."}]},
            {l:"How many faithful wait below?",fx:{next:'chalice'},then:[{s:'npc',t:"Fewer than they'd like thee to think. The captains are out on the roads, gatherin' hands. Below there's the choir, the keepers of the glass, and him, when he comes."},{s:'npc',t:"They pray in shifts. Hit 'em between the bells and they'll be slow to fill their cups. Fill thine first."}]}]},
      {s:'npc',t:"Go down to the bay. And when thou meets the hooded man... don't let him talk. He talks like family."},
      {s:'you',t:"Look after the dog, Jack."},{s:'npc',t:"Always have. ...Mutt, say goodbye. No. Not the ankles."}]},
    Isolde:{plain:{h:'Isolde, beaten',t:"At the foot of the sea-steps Isolde, the cult's enforcer and Jack Lorcan's partner, barred the way with an eldritch blade. Beaten, she asked only whether Jack was safe, and let me pass.",lines:[{s:'npc',t:"Enough. ...Is he safe? Jack. Tell me he's safe."},{fx:{gold:45}},{s:'npc',t:"Then go. The chapel's below, where the steps run into the sea. I'll not be there to watch."}]},
      h:'Isolde',t:"At the foot of the sea-steps Isolde, the cult's enforcer and Jack Lorcan's partner, barred the way with an eldritch blade. Soundly beaten, she told me Jack came back for her, that the blade was a gift from the hooded man, and that the Mother rises when the Cardinal's barge passes the bay.",lines:[
      {s:'npc',t:"Stay back, Jack. Stay BACK. ...It's done, love. She's... it's... whatever it is, it's done with us."},
      {s:'npc',t:"He was halfway north with that mangy dog when he heard they'd posted me to the steps. He came back. The fool. The sweet, stupid fool."},
      {ask:[{l:"Where did you get that blade?",fx:{gold:60},then:[{s:'npc',t:"A gift. From the hooded one, the night he brought the glass. He laid it in my hands and said it would cut anything that came down from above."},{s:'npc',t:"It didn't, did it. Take the purse. I'll not need wages where I'm going."}]},
            {l:"When does the Mother rise?",fx:{next:'chalice'},then:[{s:'npc',t:"When the Cardinal's barge passes the bay. The choir sings her up through the glass, and she walks out of the water and into his cathedral."},{s:'npc',t:"They sing in shifts. Go between the hymns and their cups will be empty. Fill thine."}]}]},
      {s:'npc',t:"I've done terrible things for the Mother. I'd do them again for him. Thou understands that, I think. Thou hast done worse, for less."},
      {ask:[{l:"Take Jack and go.",fx:{item:'draught'},then:[{s:'npc',t:"...Thou meanest it. Gods help me, thou meanest it. Here. Jack's draught. He'll want thee to have it."}]},
            {l:"You'll answer to the Church.",fx:{next:'foeQuick'},then:[{s:'npc',t:"The Church. Thou servest the Church? Then we're both servants, and I'll pray thy master is kinder than mine."},{s:'npc',t:"The choir will hear of this. They'll be ready for thee."}]}]},
      {s:'you',t:"Look after each other."},{s:'npc',t:"We always have. It's the only thing we were ever any good at."}]},
    Oren:{plain:{h:'Captain Oren, beaten',t:"Captain Oren let me pass the gate and warned me the warlord Dask holds this coast.",lines:[{s:'npc',t:"Pass, then. I'll not fight for this gate twice."},{fx:{gold:25}},{s:'npc',t:"The warlord Dask holds this coast. If you seek him, he will find you first."}]},h:'Captain Oren',t:"Captain Oren held the garrison above Brackmoor by oath. His men guard the warehouses and the sealed cellars that run down to the sea, where chains rattle at night. His orders come sealed from the warlord Dask. One order he was never meant to read: keep the coast road clear the night the Cardinal's barge passes.",lines:[
      {s:'npc',t:"Hold. I yield the gate. ...You fight for the city?"},{s:'npc',t:"I have faced cavalry, a siege, and once a thing out of the marsh with too many teeth. None of them frightened me as you did."},
      {ask:[{l:"What does the garrison guard?",fx:{item:'holy'},then:[{s:'npc',t:"We were told: the warehouses below. Locks, ledgers, no questions. I have asked no questions for a year."},{s:'npc',t:"Take this from the chapel stores. You will want it, where you are going."}]},
            {l:"Where are the missing people?",fx:{next:'chalice'},then:[{s:'npc',t:"Below the fort, cellars run down to the sea. I was ordered never to open them. At night I hear the chains."},{s:'npc',t:"Take what supplies you need. Fill your cups. You'll need everything."}]}]},
      {s:'npc',t:"The orders come sealed, from the warlord who holds this coast. Dask. And Dask answers to someone I have never seen."},{s:'npc',t:"One order I was never meant to read: keep the coast road clear on the night the Cardinal's barge sails past the bay."},
      {ask:[{l:"Open the cellars. Now.",fx:{relic:'oil',next:'foeQuick'},then:[{s:'npc',t:"...Aye. It is past time."},{s:'npc',t:"(Thin, frightened faces blink in the torchlight. One presses a flask of rust-black oil into your hand: for the warlord's steel.) Dask will hear of this before dawn."},{s:'npc',t:"My oath was to this coast, not to Dask. When you go for him, the garrison marches with you. Behind you, mind. I've seen you fight."}]},
            {l:"Pay me, and I'll keep quiet.",fx:{gold:60},then:[{s:'npc',t:"So the city is no better than the coast. Take the pay chest, then. And go."}]}]}]},
    Dask:{plain:{h:'Warlord Dask, beaten',t:"Warlord Dask yielded with a bow and a smile, paid me off, and promised the Mother is waking.",lines:[{s:'npc',t:"Well fought. Truly. Let us call it a business disagreement."},{fx:{gold:30}},{s:'npc',t:"Go home, envoy. The Mother is waking, and she is far less polite than I am."}]},h:'Warlord Dask',t:"Warlord Dask, suave and ruthless, holds this coast for the Tide-Mother: every cargo and every captive goes down to a drowned chapel under the bay. He knew what I am, and bargained for his life. The Tide-Mother is no god but a lieutenant of hell, and the cult means to loose her on the Cardinal.",lines:[
      {s:'npc',t:"Ah. Well. That is the end of the negotiation, I think."},{s:'npc',t:"I know thee now. The Mother sang of thee: the pale one from above, who burned cities for the Church before this coast had a name. I should have charged more for this post."},
      {ask:[{l:"Who do you serve?",fx:{gold:50},then:[{s:'npc',t:"Myself, chiefly. On paper, the Tide-Mother. She grants strength and asks for hands. I supply the hands; she supplies the strength. A sound arrangement, until thee."}]},
            {l:"Where do the cargoes go?",fx:{item:'hammer'},then:[{s:'npc',t:"Down, to the drowned chapel under the bay. Silk for the altar cloths, iron for the chains, and the people... to kneel. I keep a ledger, if thou wantest names."}]}]},
      {s:'npc',t:"The faithful keep her in black water, in a glass that weeps. The Church broke three such cults with false relics. This one is true, and I was paid very well to guard it."},{s:'npc',t:"She is no god. She is a lieutenant of the pit, and the water is her door. She will walk into the cathedral, and the Cardinal will drown on dry land."},{s:'npc',t:"So. I have been honest. And honesty, like everything on this coast, has a price."},
      {ask:[{l:"Name your price.",fx:{gold:-40,next:'foeHurt'},then:[{s:'npc',t:"Forty gold. In return: the sea-steps are watched by a man who limps when it suits him. He will have had a long night. I made sure of it."}]},
            {l:"No deals.",fx:{next:'ward'},then:[{s:'npc',t:"A pity. Then a warning, free, for professional courtesy: the sea-steps are watched. Keep thy guard up, envoy."}]}]},
      {s:'you',t:"Then that is where I'm going."}]}}};
// milestone relics: the first time each enemy is soundly beaten (every armour piece stripped)
const MILESTONE={Morwen:'lantern',Varro:'skin',Jack:'glove',Oren:'steward',Dask:'shuffle'};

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
  let q=[],npcName='',done=null,typing=null,txt='',n=0,box=null,env=null,meta=null,picks=[];
  function ensure(){const st=document.getElementById('stage');
    if(!env){const A=Envoy.art();env=document.createElement('canvas');env.id='envoy';env.width=A.width;env.height=A.height;env.getContext('2d').drawImage(Envoy.art(),0,0);env.setAttribute('aria-hidden','true');st.appendChild(env)}
    if(!box){box=document.createElement('div');box.id='sceneBox';box.setAttribute('role','dialog');st.appendChild(box);
      box.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b)return pick(+b.dataset.i);tap()})}}
  function size(){const st=document.getElementById('stage').getBoundingClientRect(),s=st.width?st.width/183:2;env.style.width=env.width*s+'px';env.style.height=env.height*s+'px'}  // the Envoy's size follows the screen, not the speaker
  function show(node){const you=node.s==='you',fx=node.s==='fx';box.classList.toggle('fx',fx);box.innerHTML=`<div class="who">${fx?'':you?'You':npcName}</div><p class="line"></p><div class="next"><span class="more" aria-label="Tap to continue">▼</span></div>`;
    box.classList.toggle('you',you);box.classList.remove('typed');txt=node.t;n=0;const el=box.querySelector('.line');clearInterval(typing);
    typing=setInterval(()=>{n=Math.min(txt.length,n+2);el.textContent=txt.slice(0,n);if(n>=txt.length){clearInterval(typing);typing=null;box.classList.add('typed')}},34)}
  function ask(node){clearInterval(typing);typing=null;box.classList.remove('you','typed');
    box.innerHTML=`<div class="who">You</div><div class="replies">${node.ask.map((o,i)=>`<button type="button" class="btn reply" data-i="${i}">${o.l}</button>`).join('')}</div>`;box._ask=node}
  function pick(i){const node=box._ask;if(!node)return;box._ask=null;const o=node.ask[i];picks.push('You: “'+o.l+'”');q=[{s:'you',t:o.l},...o.then,...(o.fx?[{fx:o.fx}]:[]),...q];step()}
  function tap(){if(box._ask)return;if(typing){clearInterval(typing);typing=null;box.querySelector('.line').textContent=txt;box.classList.add('typed');return}step()}
  function step(){const node=q.shift();if(!node)return end();
    if(node.if){const[k,v]=node.if.split(':'),ok=k==='beat'&&Prog.beaten(v);q=[...(ok?node.then:node.else||[]),...q];return step()}
    if(node.fx){const t=Prog.apply(node.fx);if(!t)return step();Sfx.gold(false);picks.push(t);return show({s:'fx',t})}
    if(node.ask)ask(node);else show(node)}
  function end(){clearInterval(typing);typing=null;document.body.classList.remove('scening','fx');box.innerHTML='';const d=done;done=null;
    if(meta)Prog.log({key:meta.key,h:meta.h,t:meta.t,c:picks});meta=null;
    setTimeout(()=>{try{bgStatic=backdrop(foe&&foe.scene?foe:VANE);drawBackdrop(1)}catch(e){}d&&d()},30)}
  // play a script: lines = nodes, name = who the Envoy is talking to (already on stage), then()
  function play(lines,name,then,m){ensure();q=lines.slice();npcName=name;done=then;meta=m||null;picks=[];document.body.classList.add('scening');
    requestAnimationFrame(()=>{size();try{bgStatic=backdrop(foe);drawBackdrop(1)}catch(e){}step()})}
  return{play,get on(){return document.body.classList.contains('scening')}};
})();
