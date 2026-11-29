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
  // before the finale fight (Jamil): the Envoy, who has said almost nothing all game, becomes their true self ({reveal})
  // and declares for God against August. No journal entry of its own.
  declare:{lines:[{s:'you',t:"Enough, August. I let them call me envoy. I let you call me pup."},{reveal:1},
    {s:'you',t:"I am the Lord's lieutenant. Of the twelve He sent down, I am the one who never asked why. He sent me to this coast for one thing, and it was never the cargo."},
    {s:'npc',t:"There it is. The voice I haven't heard since we came down."},
    {s:'you',t:"I serve Him. I will break the glass, and I will end you, brother. Gladly."},
    {s:'npc',t:"Then come, lieutenant. Let's see which of us He made better."}]},
  opening:{npc:VANE,h:'The Gilt Anchor',t:"Factor Hollis Vane of the Gilt Anchor sent me to the coast: three cargoes lost on the coast road, carters blaming beasts, and his last agent silent. Which town, he could not say. I came well recommended, he said, though he could not remember by whom.",lines:[
    {s:'npc',t:"Ah. The envoy. Sit, sit. Forgive the hour: the Company keeps its own clock."},
    {s:'npc',t:"Three cargoes lost on the coast road this season. Bolts of cloth and machinery. Gone somewhere between the harbour and our warehouses."},
    {ask:[{l:"Bandits, surely.",fx:{gold:30},then:[{s:'npc',t:"So the magistrate says. The carters say beasts. Wild things that tear a wagon open and leave nothing of the drivers but their boots."},{s:'npc',t:"Take this for the road. Bribes are cheaper than graves."}]},
          {l:"Why send me?",fx:{gold:30},then:[{s:'npc',t:"Because you are discreet. And because the last man I sent has not written back."},{s:'npc',t:"And you came recommended. Very highly. Letters on my desk the morning after he went quiet. I can't for the life of me recall who wrote them."},{s:'npc',t:"Take this. He did not think he would need one either."}]}]},
    {s:'npc',t:"It is one of the coast towns. Which one, I cannot say. Find where my goods are going, and who is taking them."},
    {s:'npc',t:"Travel plain. Outsiders are not loved out there."},
    {s:'you',t:"I'll find your cargo."}]},
  after:{
    Morwen:{plain:{h:'Sister Morwen, beaten',t:"Sister Morwen gave up a little silver and pointed me to the smugglers' cove below the cliffs. She kept her secrets.",lines:[{s:'npc',t:"Go, then. Take your little victory."},{fx:{gold:20}},{s:'npc',t:"The cove below the cliffs hides more than boats. Ask the Captain, if he lets you near."}]},h:'Sister Morwen',t:"In a ruined chapel on the coast road, Sister Morwen tried to drain me with her crow. Beaten, she spoke of a cult that wears a burn mark under the sleeve and meets below the tide-line, taking goods and unwilling captives for something old beneath the coast. This time, she said, their relic is real: black water in a glass ampulla that moves on its own. The Church burned out their false ones before. She said August came asking how to break a chain that runs up, not down, and that he is not a man. She would rather die than follow me.",lines:[
      {s:'npc',t:"Enough... enough. You are not one of them. I can smell it on you: city soot, not grave-dirt."},{s:'npc',t:"And yet the dark slid off you like rain off slate. I have called it down on stronger-looking folk. What made you, envoy?"},
      {ask:[{l:"One of whom?",fx:{next:'ward'},then:[{s:'npc',t:"The ones who wear a burn. They meet below the tide-line. They are gathering."},{s:'npc',t:"Here. A word against the dark. Say it before your next fight, and keep your shield up."}]},
            {l:"Where are the cargoes?",fx:{gold:25},then:[{s:'npc',t:"Goods are only half of what they take. They take people too. Unwilling hands, to haul and dig and kneel for them."},{s:'npc',t:"Take the offering box. The saints will not miss it."}]}]},
      {s:'npc',t:"I meddled with small magics. What sleeps under that coast is not small. Something old wants feeding, envoy."},{s:'npc',t:"They have a relic this time. Not a saint's knucklebone: water. Black water in a glass ampulla, and it moves when no hand touches it."},{s:'npc',t:"The Church has burned them out before. Three times, with false relics. This one is real, and they are hidden under the sea where no inquisitor looks."},
      {ask:[{l:"Then help me stop it.",fx:{relic:'hush'},then:[{s:'npc',t:"Help? ...Take this candle, then. Light it, and whatever they summon will come slower to their call."},{s:'npc',t:"The man in the dark hood on the cliff road. Your brother, is he not? He came to me a year ago, asking how one breaks a chain no smith ever forged. A chain that runs up, envoy. Not down."},{s:'npc',t:"I told him no. I have bargained with the dark all my life, and I have never been so afraid of a customer. Whatever he is, he is not a man. He only wears one."},{s:'npc',t:"Ask him what he traded, envoy, and who he traded with. Then ask yourself why you have not aged a day since."},{s:'npc',t:"The captain in the cove is a mean dog with a cutlass. When it goes badly for him he throws black powder, and it breaks the floor out from under you. And he can call the cold wind off the sea. Hold on to what you can."},{s:'npc',t:"And spare me your mercy, neither a place at your side. I would sooner the dark took me than walk behind what you are."}]},
            {l:"You'll answer for your own part.",fx:{gold:40,next:'foeSummon'},then:[{s:'npc',t:"Everyone answers, in the end. Take my purse, and my curse with it. The road ahead will know you are coming."}]}]}]},
    Harrow:{plain:{h:'Grinnin\' Harrow, beaten',t:"In the Lantern & Lamprey, Grinnin' Harrow, who runs Brackmoor's streets, came at me with a bottle, a chair leg and the fire poker. Beaten, he spat out a name: Varro, on the salt-marsh road.",lines:[{s:'npc',t:"Get out of my bloody pub. ...Carts? Ask Varro, you rat. Highwayman. Salt-marsh road. He sees what rolls through."},{fx:{gold:20}},{s:'npc',t:"And don't come back. I don't die, see. I'll be here, and I'll still hate your face."}]},
      h:'Grinnin\' Harrow',t:"In the Lantern & Lamprey, Grinnin' Harrow, who runs Brackmoor's streets and swears nothing can kill him, came at me with whatever was to hand. Soundly beaten, he admitted the men in grey pay him to look the other way, and sent me to Varro on the salt-marsh road.",lines:[
      {s:'npc',t:"...Can't. You can't, you rat. Nobody puts me down. Nobody."},{s:'npc',t:"Ain't nobody hurt me like that since the Crows held me down and cut my face ear to mouth. And I laughed at them, after. Ain't laughing now."},{s:'npc',t:"I've been knifed in the back by the Crows, half-drowned by the Vanes, hanged once, even. I got up every time. You... you're different. Something in you don't stop."},
      {ask:[{l:"Who pays you to look away?",fx:{gold:30},then:[{s:'npc',t:"Men in grey. Good silver, no questions. They take a cart, my lads don't see it. They take a drunk off the docks, my lads don't see that either."},{s:'npc',t:"Take the bloody till and choke on it. I'll take it back off somebody else."}]},
            {l:"Where do the carts go?",fx:{next:'ward'},then:[{s:'npc',t:"Out of town. Salt-marsh road. Varro, that preening highwayman, sees everything that rolls through. Ask him."},{s:'npc',t:"Keep your guard up out there. His girl don't miss much. Shame."}]}]},
      {s:'npc',t:"Varro's on the salt-marsh road, robbing anything with wheels and telling everyone he's a gentleman about it."},
      {s:'npc',t:"All bluster, Varro. But that archer of his, Andressa, she shoots for whatever's shiniest on the board. Your special gems. Spend 'em before she does."},
      {ask:[{l:"Stay out of my way, Harrow.",fx:{next:'foeHurt'},then:[{s:'npc',t:"...Fine. Get out of my sight. I'll send word to Varro you're coming. Hope he shoots you."}]},
            {l:"Nothing's unkillable.",fx:{gold:25},then:[{s:'npc',t:"Everything's unkillable till it isn't. Here, my last draught. Take it and sod off. I won't need it. I don't die, remember."}]}]},
      {s:'you',t:"Go back to your beer."},{s:'npc',t:"Gladly. ...Barkeep. Something stronger. And burn that stool he sat on."}]},
    Varro:{plain:{h:'Varro, beaten',t:"Varro called it a draw, paid a small toll and sent me to a witch still in the empty chapel up the cliff road.",lines:[{s:'npc',t:"Enough! A draw. Let us call it a draw."},{fx:{gold:20}},{s:'npc',t:"Answers? There's a witch who calls home a dirty old chapel up the cliff road. Bother her, not me."}]},h:'Varro of Szarronetska',t:"On the salt-marsh road, Varro, a blustering highwayman, swore he robbed purses, never whole caravans. Something howls by the marsh at night. He pointed me up the cliff road, to a ruined chapel kept by a woman folk call a witch. Then, to my surprise, he pressed his brace of flintlock pistols on me, primed and loaded.",lines:[
      {s:'npc',t:"I yield! I yield. Hah... you fight like a tax collector."},{s:'npc',t:"No. Tax collectors sometimes have mercy. What are you, truly? No clerk of any company hits like that."},
      {ask:[{l:"You rob carts on this road.",fx:{gold:35},then:[{s:'npc',t:"A purse here, a mule there! Not whole caravans. I'm a gentleman of the road, not a... a vanisher of wagons."},{s:'npc',t:"Here, here, take it. Consider it a toll. In reverse."}]},
            {l:"Seen any beasts?",fx:{next:'foeHurt'},then:[{s:'npc',t:"Seen? Heard. Something howls down by the salt marsh. My crew won't ride that stretch after dark. Neither will I. Not that I'm afraid."},{s:'npc',t:"Andressa put an arrow in one of them last week. Whoever you meet next, they'll be limping."}]}]},
      {s:'npc',t:"Afore you go, friend. There's a hooded swordsman on the cliff road, walks like an old soldier. I saw him split a cart in two with a single cross-stroke. He cuts corner to corner. Keep clear of his lines."},{s:'npc',t:"You want answers? Up the cliff road there's a filthy chapel. A woman keeps it now. A witch, they say. She knows things nobody should."},
      {ask:[{l:"I'll find the chapel.",fx:{routeText:'You take the cliff road towards the chapel.'},then:[{s:'npc',t:"Mind the candles. And the crow. Especially the crow."}]},
            {l:"I'll go to the cove first.",fx:{route:['Oren','Morwen'],routeText:'You climb down to the smugglers\' cove. The chapel can wait.'},then:[{s:'npc',t:"Bold! Foolish, but bold. The Captain there doesn't like visitors. Or anyone."}]}]},{s:'npc',t:"...Here. My pistols, the pair. Andressa says they pull left. Fire them at whatever you can't reach, and never come back for us."}]},
    August:{h:'August',t:"On the cliff road above Brackmoor my brother August barred the way. He would not say what brought him to this coast, only that it was his to deal with and that I should go home. Only his pauldrons gave; the rest of his armour would not. When I pressed him he simply withdrew, and something waited behind his eyes.",lines:[
      {s:'npc',t:"Enough. You've grown, pup. I'll give you that."},{s:'npc',t:"You still pull the last blow. Though I will say I enjoyed that overmuch. Glad to see you as well."},
      {ask:[{l:"What are you doing here, August?",fx:{gold:30},then:[{s:'npc',t:"My own business mostly. Business you would not thank me for explaining."},{s:'npc',t:"Here. For the coach home."}]},
            {l:"Come home with me.",fx:{next:'ward'},then:[{s:'npc',t:"Home? I think not, lest the machinations undo themselves here. Hahaha."}]}]},
      {s:'npc',t:"The Company sent you after mere cargo, easy enough to write off from their desk. Why send you? Foolish."},{s:'npc',t:"Brother, lost cargo is a clerk's errand, and neither of us was ever going to be a clerk. There are better uses for us."},{s:'npc',t:"Anyhow, this coast is mine to deal with. Go home, before something worse than me finds you."},
      {ask:[{l:"I'm not leaving.",fx:{next:'foeSummon'},then:[{s:'npc',t:"Then I'll make sure they know you're coming. Perhaps fear will do what I can't."}]},
            {l:"...Fine. I'll go.",fx:{gold:30},then:[{s:'npc',t:"Hahaha! I think not. You never were mendacious. Take this, then. For the road you won't take."}]}]}]},
    August2:{h:'August, again',t:"On the road down to the bay, with Dask behind me, August stood in my way a second time, stronger, and still holding something back. He spoke of a price he had paid for what answers his call. He would not stop me, he said, but he would not help me either. Not yet. Forget the cargo, he said: someone means to kill the Cardinal and pull the Church down after him.",lines:[
      {s:'npc',t:"...You're stronger than I let myself believe."},{s:'npc',t:"No. That's a lie. I always knew. I just hoped the world would never find out what we are."},{s:'npc',t:"There were twelve of us, once, sent down to keep the faith in order. Twelve, like the ones who followed. Count how many are left, pup. I have."},
      {ask:[{l:"What are you calling on, August?",fx:{next:'foeHurt'},then:[{s:'npc',t:"Something that answered when I called. It asks a price. I've paid it."},{s:'npc',t:"Whoever waits on the sea-steps won't be fresh. Don't thank me."}]},
            {l:"Help me end this.",fx:{gold:60},then:[{s:'npc',t:"Not yet. But take this. That pedlar's prices are robbery."}]}]},
      {s:'npc',t:"Funny, though. Vane's last man vanishes, and the very next morning there you are, with letters of praise no one remembers writing. Who sent you, pup? Really?"},{s:'npc',t:"Forget the Company's crates, pup. Someone means to kill the Cardinal and pull the whole Church down after him. That is worth our time. Silk isn't."},{s:'npc',t:"Go on, then. Down to the bay. If you live, we'll talk about the Tide-Mother. Properly."},
      {ask:[{l:"Brother...",fx:{next:'ward'},then:[{s:'npc',t:"Don't. Not here. Shield up, pup. Always."}]},
            {l:"I'll come for you after.",fx:{next:'foeQuick'},then:[{s:'npc',t:"I'll be waiting. So, now, will they. Voices carry, in a place like this."}]}]}]},
    Jack:{plain:{h:'Poor Jack, beaten',t:"Poor Jack yielded, but only just. He paid me off with a few coins and pointed me to Grinnin' Harrow at the Lantern & Lamprey.",lines:[{s:'npc',t:"Alright, alright! Take it back, and a bit for your trouble."},{fx:{gold:15}},{s:'npc',t:"Want them carts? Ask Grinnin' Harrow at the Lantern & Lamprey. He runs these streets. Now leave me be."}]},h:'Poor Jack',t:"The coast road brought me first to Brackmoor, and in its back alleys a lame cutthroat called Poor Jack and his dog Mutt tried to rob me. The docks are dead, he said: ships come in and their crews don't come out, and men in grey take crates and anyone walking alone. He sent me to Grinnin' Harrow, who runs the town's streets from the Lantern & Lamprey.",lines:[
      {s:'npc',t:"Don't... don't hurt Mutt. He's done nothin'."},{s:'npc',t:"Nobody walks off Mutt's teeth. Nobody hits like that. What are you, city-folk?"},
      {ask:[{l:"Why rob me?",fx:{gold:20},then:[{s:'npc',t:"Why? Look at me. Look at this place. Nobody works the docks no more. The ships come in, and the crews... don't come out."},{s:'npc',t:"Here. Have it back. I'm no good at this anyway."}]},
            {l:"Who buys stolen goods here?",fx:{trader:1},then:[{s:'npc',t:"Buys? Nobody buys. Men in grey come at night and take. Crates, barrels... and anybody walkin' alone."},{s:'npc',t:"There's a pale old pedlar who picks over what they drop. Tell him Jack sent you. He'll find you, after."}]}]},
      {s:'npc',t:"This is Brackmoor, city-folk, and it don't like outsiders. You want carts that vanished? Ask Grinnin' Harrow at the Lantern & Lamprey. Nothin' moves in this town without him gettin' a cut."},
      {ask:[{l:"Keep your head down, Jack.",then:[{s:'npc',t:"Always do, kind ser. You keep yours up. Harrow's quick when he's drunk, and he's always drunk. Shield first, questions after."}]},
            {l:"Here. Buy the dog some bread.",fx:{gold:-20},then:[{s:'npc',t:"...You're a strange one, city-folk. Here's one for free: Harrow's been on the beer since noon. He'll be slow."}]}]},{s:'npc',t:"And Harrow? Watch his wrist. That's all you get from me."}]},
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
      {s:'npc',t:"At the foot of the steps there's Isolde. My Isolde. Her blade cuts twice, steel and then shadow. And if she calls for me... I'll come. I'm sorry. I'll always come."},{s:'npc',t:"Go down to the bay. And when thou meets the hooded man... don't let him talk. He talks like family."},
      {s:'you',t:"Look after the dog, Jack."},{s:'npc',t:"Always have. ...Mutt, say goodbye. No. Not the ankles."}]},
    Isolde:{plain:{h:'Isolde, beaten',t:"At the foot of the sea-steps Isolde, the cult's enforcer and Jack Lorcan's partner, barred the way with an eldritch blade. Beaten, she asked only whether Jack was safe, and let me pass.",lines:[{s:'npc',t:"Enough. ...Is he safe? Jack. Tell me he's safe."},{fx:{gold:45}},{s:'npc',t:"Then go. The chapel's below, where the steps run into the sea. I'll not be there to watch."}]},
      h:'Isolde',t:"At the foot of the sea-steps Isolde, the cult's enforcer and Jack Lorcan's partner, barred the way with an eldritch blade. Soundly beaten, she told me Jack came back for her, that the blade was a gift from the hooded man, and that on Sunday the twelfth Aisling means to open the glass in the cathedral at mass.",lines:[
      {s:'npc',t:"Stay back, Jack. Stay back. ...It's done, love. She's... it's... whatever it is, it's done with us."},
      {s:'npc',t:"He was halfway north with that mangy dog when he heard they'd posted me to the steps. He came back. The fool. The sweet, stupid fool."},
      {ask:[{l:"Where did you get that blade?",fx:{gold:60},then:[{s:'npc',t:"A gift. From the hooded one, the night he brought the glass. He laid it in my hands and said it would cut anything that came down from above."},{s:'npc',t:"It didn't, did it. Take the purse. I'll not need wages where I'm going."}]},
            {l:"When does the Mother rise?",fx:{next:'chalice'},then:[{s:'npc',t:"Sunday. The twelfth. Aisling walks into the cathedral at mass with the glass under her cloak, and opens it. Whatever's in that water comes out among the faithful."},{s:'npc',t:"They sing in shifts. Go between the hymns and their cups will be empty. Fill thine."}]}]},
      {s:'npc',t:"Below, in the chapel, Aisling keeps the glass. Don't listen to her. She'll make thee doubt thine own name. And when she says 'be still', thy hand won't close on whatever she forbids. Her knives come through a door that shouldn't be there."},{s:'npc',t:"The archer? Varro's girl. We keep him in the cellar under the chapel. She shoots straight, he keeps breathing. She hates me for it. She should."},{s:'npc',t:"I've done terrible things for the Mother. I'd do them again for him. Thou understands that, I think. Thou hast done worse, for less."},
      {ask:[{l:"Take Jack and go.",fx:{item:'draught'},then:[{s:'npc',t:"...Thou meanest it. Gods help me, thou meanest it. Here. Jack's draught. He'll want thee to have it."}]},
            {l:"You'll answer to the Church.",fx:{next:'foeQuick'},then:[{s:'npc',t:"The Church. Thou servest the Church? Then we're both servants, and I'll pray thy master is kinder than mine."},{s:'npc',t:"The choir will hear of this. They'll be ready for thee."}]}]},
      {s:'you',t:"Look after each other."},{s:'npc',t:"We always have. It's the only thing we were ever any good at."}]},
    Aisling:{plain:{h:'Aisling, beaten',t:"In the drowned chapel Aisling, keeper of the glass, tried to talk me round to the occult's side and then to cut me. Beaten, she only laughed.",lines:[{s:'npc',t:"Go on, then. Kneel to thy masters. I'll keep the candles lit for when thou changest thy mind."},{fx:{gold:50}},{s:'npc',t:"The glass is behind me. So is he. He's been waiting longer than I have."}]},
      h:'Aisling',t:"In the drowned chapel Aisling, keeper of the glass, tried to turn me to the occult's side. Soundly beaten, she told me why she leads them: August asked her to, and she never told a soul. The hooded man promised them all freedom, and that he has died before and it did not take.",lines:[
      {s:'npc',t:"Ah. Well. I did say we'd fight if talking failed."},{s:'npc',t:"Didst thou hear my hounds on the road? The Mother's own. They come up wherever the water's thin, and every month it's thinner. The wagons were only practice."},
      {s:'npc',t:"Dost thou know why I followed the Mother? The Church took my mother for reading. She never came home, angel. Thy kind stood by."},
      {ask:[{l:"The Church keeps order.",fx:{next:'ward'},then:[{s:'npc',t:"Order. Yes. A cage is very orderly."},{s:'npc',t:"Keep thy guard up, then, little soldier. Order has never once protected thee from anything."}]},
            {l:"...I remember the trials.",fx:{gold:60},then:[{s:'npc',t:"Of course thou dost. Thou wert there."},{s:'npc',t:"Take the offering plate. Spend it on something that isn't a sword. Just once."}]}]},
      {s:'npc',t:"They all ask why I lead them. I never told them. The truth is small: an angel asked me to. Thy brother. He came to me with the glass in his hands and asked, and no one in Heaven had ever asked me anything."},{s:'npc',t:"The hooded one promised us all something Heaven never gave: a choice. He wants it for himself most of all. Thou knowest him. Thou hast always known him."},{s:'npc',t:"Twelve of thee, he said. Twelve lieutenants, like the twelve who followed, and the first of them was always the one who'd walk away. He's been counting the days to the twelfth."},
      {ask:[{l:"Where is he?",fx:{next:'chalice'},then:[{s:'npc',t:"Past the glass. Where the water stands up like a wall. He's been waiting for thee since before this chapel was built."},{s:'npc',t:"Fill thy cups, angel. Thou'lt need every drop."}]},
            {l:"What is he planning?",fx:{item:'holy'},then:[{s:'npc',t:"To walk out of Heaven's shadow and never come back. He's died before, thou knowest. It didn't take. Remember that, when thou thinkest it's over."},{s:'npc',t:"Here. Holy water. Funny, isn't it, what we keep down here."}]}]},
      {s:'you',t:"I'll do what I was made for."},{s:'npc',t:"That's what frightens me, angel. That's what has always frightened me."}]},
    August3:{plain:{h:'August, the twelfth',t:"On the twelfth of August, before the black water, my brother August fell, rose, and fell again. The glass broke. On Sunday the bells rang for mass as they always have.",lines:[{s:'npc',t:"...So. Heaven keeps its hound, and its hound keeps Heaven."},{s:'npc',t:"It was never the cargo, was it. It was always me."},{s:'npc',t:"Go on, pup. Break the glass. I won't stop you now."}]},
      h:'August, the twelfth',t:"On the twelfth of August, before the black water, my brother August fell, rose, and fell again. He gave the cult the glass to break the Church and Heaven's chain with it, to be free. He learned at the end that I had known all along: I was not sent for the cargo, I was sent for him, and I came gladly. I broke the glass. That Sunday the bells rang for mass, and everything stayed exactly as it was meant to be.",lines:[
      {s:'npc',t:"Twice. You had to kill me twice. ...You were always the better of us at finishing things."},
      {s:'npc',t:"I gave Aisling the glass, pup. I told her the day, the mass, the cathedral. She never asked me why, and she never told a soul. One dead old man in a red hat and a Church in pieces, and Heaven's chain snaps. That's all I wanted. A choice."},
      {ask:[{l:"We were made to keep the order.",then:[{s:'npc',t:"Made. Yes. And never asked. Doesn't that ever sit wrong with you?"},{s:'npc',t:"...No. It doesn't. That was always the difference between us."}]},
            {l:"I know what we did, August.",then:[{s:'npc',t:"Everything we did in His name, and never once asked. For a Church that would cast us out too if it knew what we were."},{s:'npc',t:"And still you'd do it all again. I envy you that."}]}]},
      {s:'npc',t:"You knew. All of it, from the start. The letters, Vane's 'discreet envoy', the cargo. You put yourself on this coast. You came for me, and let me think I was the one hiding."},
      {ask:[{l:"He sent me for you, August.",then:[{s:'npc',t:"Him. Of course. Not the Mother, not the Cardinal. Me. One brother who wanted to know what a choice feels like."},{s:'npc',t:"And you came gladly. That's the worst of it, pup. You came gladly."}]},
            {l:"I've known since you first asked why.",then:[{s:'npc',t:"Since then. All those years at my side, and you were only waiting for the day I'd ask the wrong question."},{s:'npc',t:"I'd have told you, you know. If you'd asked. You never asked anything."}]}]},
      {s:'npc',t:"Break the glass, then. Let the Mother drown in her own door. The Cardinal will never know how close it came."},
      {ask:[{l:"Goodbye, brother.",then:[{s:'npc',t:"Not goodbye. I've died before, remember? Someday I'll get up, and you'll be waiting. You always are."}]},
            {l:"Things stay as they are.",then:[{s:'npc',t:"They always do, with you holding them. ...Sleep, pup. And you, behind the glass. Go to sleep."}]}]},
      {s:'you',t:"The twelfth of August. It's done."}]},
    Oren:{plain:{h:'Captain Oren, beaten',t:"In the smugglers' cove below the cliffs, Captain Oren of the Eleanor, the pirate who takes the cargoes for the cult, fought me to a standstill and then simply stopped. He paid me off and named Dask.",lines:[{s:'npc',t:"Enough."},{fx:{gold:25}},{s:'npc',t:"Dask. Up the coast. He pays for what I take. Go and let me live."}]},h:'Captain Oren',t:"In the smugglers' cove below the cliffs I found the thief: Captain Oren of the Eleanor. He pirates the coast road and the harbour for the cult, cargo and crews alike, and sells it all to Dask. He wanted only to kill me and live. Soundly beaten, he chose to live.",lines:[
      {s:'npc',t:"...Fine. If ye'll quit and let me go ye'll never need ta see me again."},{s:'npc',t:"I've had men twice your size off my deck in pieces. You're nothing like them. I don't want to know why."},
      {ask:[{l:"Where are the cargoes?",fx:{item:'holy'},then:[{s:'npc',t:"Gone. The Eleanor's hold is empty by sunrise every time. Dask's men cart it off. Cult takes it down to the bay."},{s:'npc',t:"Here. Took it off a priest. Didn't help him either."}]},
            {l:"And the crews?",fx:{next:'chalice'},then:[{s:'npc',t:"The ones who fight, the sea has. The ones who don't, Dask has. Hands, he calls them. Not my business after they leave my deck."},{s:'npc',t:"Take the stores. Fill your cups. I'm not drinking to your health."}]}]},
      {s:'npc',t:"Dask pays. Dask answers to someone in a hood. That's all I know and all I care to."},{s:'npc',t:"One more thing. Free. The twelfth's a Sunday. The lady in white wants a boat up to the city that morning, early. Wouldn't say why."},{s:'npc',t:"And Dask keeps archers on his walls. When his patience runs out the sky goes dark with arrows. They break whatever you have lined up, and the last of them find you. A raised shield turns them."},
      {ask:[{l:"Open your hold. Now.",fx:{relic:'oil',next:'foeQuick'},then:[{s:'npc',t:"...Fine. It's open."},{s:'npc',t:"(In the bilge, a flask of rust-black oil, stolen off a smith's cart: it eats steel.) Take it. Dask will hear of this before the tide turns."}]},
            {l:"Pay me, and I'll keep quiet.",fx:{gold:60},then:[{s:'npc',t:"Ah good, now we parley. Ye'll want the chest of coin."}]}]},
      {s:'npc',t:"I'm sailing. You won't see me again, I'll make sure I don't see you."}]},
    Dask:{plain:{h:'Warlord Dask, beaten',t:"Warlord Dask yielded with a bow and a smile, paid me off, and promised the Mother is waking.",lines:[{s:'npc',t:"Well fought. Truly. Let us call it a business disagreement."},{fx:{gold:30}},{s:'npc',t:"Even if thou art... that... go home, still. The Mother is waking, and she is far less polite than I am."}]},h:'Warlord Dask',t:"Warlord Dask, suave and ruthless, holds this coast for the Tide-Mother: every cargo and every captive goes down to a drowned chapel under the bay. He knew what I am, how I do not know, and bargained for his life. The carters' beasts are real: hounds of the pit, climbing out of the salt marsh where the cult prays. This Tide-Mother means to bring a lieutenant of hell, and the cult means to loose it on the Cardinal.",lines:[
      {s:'npc',t:"Ah. Well. That is the end of the negotiation, I think."},{s:'npc',t:"I know thee now. The Mother sang of thee: the pale one from above, who has kept the Church's order since before this coast had a name. I should have charged more for this post."},
      {ask:[{l:"Who do you serve?",fx:{gold:50},then:[{s:'npc',t:"Myself, chiefly. On paper, the Tide-Mother. She grants strength and asks for hands. I supply the hands; she supplies the strength. A sound arrangement, until thee."}]},
            {l:"Where do the cargoes go?",fx:{item:'hammer'},then:[{s:'npc',t:"Down, to the drowned chapel under the bay. Silk and machines for the altar cloths, iron for the chains, and the people... to kneel. I keep a ledger, if thou wantest names."}]}]},
      {s:'npc',t:"The carters' beasts? Real, envoy. My men never touch a wagon. The hounds do: black things with too many teeth that climb out of the salt marsh where her people pray. They take the drivers into the water and leave the crates for me."},{s:'npc',t:"She keeps some black water, in a glass. It is a wrong thing. The Church broke three such cults with false relics. This one is true, I know, and I was paid very well to guard it."},{s:'npc',t:"She loves no god. She is a servant of the pit, and the water is her means to bring about ruin. On Sunday the twelfth of August she will walk into the cathedral during mass and let it out, and the Cardinal will die."},{s:'npc',t:"Her name is Aisling. She leads them, and none of them knows why. Mark the day in thy little journal, envoy."},{s:'npc',t:"The man on the sea-steps keeps a dog with more teeth than sense, and vials of something foul. If he lands three blows together, hold thy breath."},{s:'npc',t:"So. I have been honest. And honesty, like everything on this coast, has a price."},
      {ask:[{l:"Name your price.",fx:{gold:-40,item:'holy'},then:[{s:'npc',t:"Forty gold. In return: the sea-steps are watched by a man who limps when it suits him. And a flask of holy water from my cellar. I never did find a use for it."}]},
            {l:"No deals.",fx:{next:'ward'},then:[{s:'npc',t:"A pity. Then a warning, free, for professional courtesy: the sea-steps are watched. Keep thy guard up, envoy."}]}]},
      {s:'you',t:"Then that is where I'm going."}]}}};
// milestone relics: the first time each enemy is soundly beaten (every armour piece stripped)
const MILESTONE={Harrow:'skin',Varro:'pistols',Morwen:'lantern',Oren:'steward',Dask:'shuffle',Lorcan:'flask',Isolde:'coif',Aisling:'salts'};
// what each soundly beaten foe says as they hand their keepsake over (Varro's line is in his scene)
const KEEP_LINE={
  Harrow:"Take the jerkin, then. Boiled leather. Turned a blade or three. Didn't turn you, did it.",
  Morwen:"Take the lantern. Shutter it and it shows only what you aim it at. It showed me you, coming. I didn't believe it.",
  Oren:"Take the chest. Surgeon's kit off the Eleanor. Needles, lint, a bottle of rum. Rum's for the patient. Mostly.",
  Dask:"A gift, between men of quality. My powder horn. One charge of it and the ground forgets its shape.",
  Lorcan:"Take the flask. Isolde filled it. Only thing she ever gave me I couldn't bring myself to pawn.",
  Isolde:"My coif. Riveted mail. Wear it under thy hood. It's turned worse than me.",
  Aisling:"Salts. For the faint-hearted at mass. Thou wilt need them more than any of them, before Sunday's done."};

// the Envoy from behind: a deep hood, a long travel cloak with folds, a satchel strap across the back.
// Pixel art on a 96x128 grid in palette colours (dark blue cloak, leather, wood), dithered cloth, a moonlit rim on both edges.
const Envoy=(()=>{const cache={};
  const K=1.35,DW=96,DH=128;  // drawn on a 96x128 design grid at x1.7: the Envoy is nearer the camera, so bigger, with the same pixel size
  function art(tru){tru=!!tru;if(cache[tru])return cache[tru];const W=Math.round(DW*K),H=Math.round(DH*K),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),id=x.createImageData(W,H),d=id.data,px={};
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
    if(!tru){fill([[48,2],[59,8],[64,22],[63,38],[70,46],[26,46],[33,38],[32,22],[37,8]],(X,Y)=>{const k=1-Math.abs(X-48)/18-(Y>38?.25:0);return k>.75?M[3]:k>.45?M[2]:M[1]});
    for(let Y=6;Y<40;Y++)P(48+Math.round((Y-6)*.05),Y,M[1])}                                                   // the hood's seam
    else{  // the finale (Jamil): the Envoy's true self. The hood thrown back into a rolled cowl, long pale-gold hair, a halo
      const B=RAMPS.bone,ring=(front)=>{for(let a=0;a<200;a++){const t=a/200*Math.PI*2;if((Math.sin(t)>0)!==front)continue;P(Math.round(48+Math.cos(t)*12),Math.round(11+Math.sin(t)*2.6),front?G[4]:G[6])}};
      fill([[22,40],[74,40],[78,47],[74,54],[22,54],[18,47]],(X,Y,ax,ay)=>{const k=1-Math.abs(X-48)/30-(Y>48?.3:0)+(Y<44?.2:0);  // the rolled hood
        if(Math.abs(Y-47)<.6&&(X<34||X>62))return M[0];return k>.8?M[3]:k>.5?M[2]:M[1]});
      ring(false);                                                                                                    // the halo's far side
      fill([[48,13],[54,14],[58,18],[60,25],[59,32],[61,42],[60,50],[48,53],[36,50],[35,42],[37,32],[36,25],[38,18],[42,14]],(X,Y,ax,ay)=>{  // hair, lit from the upper left
        const w=Math.sin((X+Y*.35)*.9)*.12,k=1-Math.abs(X-44)/17-(Y>40?.22:0)+(Y<22?.15:0)+w;
        return k>.8?B[3]:k>.55?G[6]:k>.3?G[5]:G[4]});
      for(const sx of[43,52])for(let Y=24;Y<51;Y++)P(sx+Math.round(Math.sin(Y*.25)),Y,G[4]);       // strands
      ring(true)}                                                                                                     // the halo's near side
    if(!tru)fill([[26,46],[70,46],[74,52],[22,52]],(X,Y)=>Y===46?M[3]:M[2]);                                            // the cowl's hem over the shoulders
    // satchel strap across the back, and the satchel at the left hip
    for(let i=0;i<64;i++){const X=Math.round(64-i*.5),Y=48+i;P(X,Y,L[3]);P(X+1,Y,L[2]);P(X-1,Y,L[1])}
    fill([[14,94],[34,92],[36,112],[12,114]],(X,Y)=>Y<99?L[4]:(X+Y)%5===0?L[2]:L[3]);for(let X=16;X<34;X++)P(X,99,L[1]);P(24,101,G[4]);P(25,101,G[3]);
    // write pixels, a dark outline and a cool moonlit rim on the outer edges
    const on=k=>px[k]!==undefined;
    for(const k in px){const v=parseInt(px[k].slice(1),16),i=k*4;d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255;d[i+3]=255}
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const k=Y*W+X;if(!on(k))continue;const edgeL=X>0&&!on(k-1),edgeR=X<W-1&&!on(k+1),edgeT=Y>0&&!on(k-W);
      if((edgeL||edgeR||edgeT)&&X<80*K){const v=parseInt(Mn[edgeT?1:0].slice(1),16),i=k*4;d[i]=v>>16;d[i+1]=(v>>8)&255;d[i+2]=v&255}}
    for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const k=Y*W+X;if(on(k))continue;if((X>0&&on(k-1))||(X<W-1&&on(k+1))||(Y>0&&on(k-W))||(Y<H-1&&on(k+W))){const i=k*4;d[i]=5;d[i+1]=4;d[i+2]=7;d[i+3]=255}}
    x.putImageData(id,0,0);return cache[tru]=c}
  return{art};
})();

const Story=(()=>{
  let q=[],npcName='',done=null,typing=null,txt='',n=0,box=null,env=null,meta=null,picks=[],revealed=false;
  function ensure(){const st=document.getElementById('stage');
    if(!env){env=document.createElement('canvas');env.id='envoy';env.setAttribute('aria-hidden','true');st.appendChild(env)}
    if(!box){box=document.createElement('div');box.id='sceneBox';box.setAttribute('role','dialog');st.appendChild(box);
      box.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b)return pick(+b.dataset.i);tap()})}
    if(typeof foe!=='undefined'&&foe&&foe.key!=='August3')revealed=false;drawEnvoy()}
  // the Envoy on stage: hooded, or (from the finale's declaration on) their true self
  function drawEnvoy(){const A=Envoy.art(revealed);env.width=A.width;env.height=A.height;env.getContext('2d').drawImage(A,0,0);size()}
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
    if(node.reveal){revealed=true;drawEnvoy();Sfx.boom(3);buzz([60,40,120]);return step()}
    if(node.fx){const t=Prog.apply(node.fx);if(!t)return step();Sfx.gold(false);picks.push(t);return show({s:'fx',t})}
    if(node.ask)ask(node);else show(node)}
  // the scene stays up until the next foe is built in the same task, so the old speaker never shows in their place
  // a scene that writes a journal entry shows it as a page first (JPage, progress.js), then the game carries on
  function end(){clearInterval(typing);typing=null;box.innerHTML='';const d=done;done=null;let entry=null;
    if(meta){entry={key:meta.key,h:meta.h,t:meta.t,c:picks,d:journalDate(meta.key)};Prog.log(entry)}meta=null;
    const fin=()=>{document.body.classList.remove('scening','fx');try{bgStatic=backdrop(foe&&foe.scene?foe:VANE);drawBackdrop(1)}catch(e){}d&&d()};
    setTimeout(()=>{if(entry&&entry.t&&typeof JPage!=='undefined')JPage.show(entry,fin);else fin()},30)}
  // play a script: lines = nodes, name = who the Envoy is talking to (already on stage), then()
  function play(lines,name,then,m){ensure();q=lines.slice();npcName=name;done=then;meta=m||null;picks=[];document.body.classList.add('scening');
    requestAnimationFrame(()=>{size();try{bgStatic=backdrop(foe);drawBackdrop(1)}catch(e){}step()})}
  return{play,get on(){return document.body.classList.contains('scening')}};
})();
