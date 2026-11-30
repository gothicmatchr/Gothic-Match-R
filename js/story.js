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
    {s:'you',t:"I am the Lord's lieutenant, one of the twelve He sent down. I never asked why. It was never the cargo."},
    {s:'npc',t:"Raphon. That voice. I haven't heard it since we came down."},
    {s:'you',t:"I serve Him. I will break the glass, and I will end you, Augustine. Gladly."},
    {s:'npc',t:"Then come, lieutenant. Let's see which of us He made better."}]},
  opening:{npc:VANE,h:'The Gilt Anchor',t:"Factor Hollis Vane of the Gilt Anchor sent me to the coast: three cargoes lost on the coast road, carters blaming beasts, and his last agent silent. Which town, he could not say. I came well recommended, he said, though he could not remember by whom.",lines:[
    {s:'npc',t:"The envoy. Sit. Forgive the hour: the Company keeps its own clock."},
    {s:'npc',t:"Three cargoes lost on the coast road this season. Cloth and machinery, gone between harbour and warehouse."},
    {ask:[{l:"Bandits, surely.",fx:{gold:30},then:[{s:'npc',t:"So the magistrate says. The carters say beasts: things that tear a wagon open and leave only the drivers' boots."},{s:'npc',t:"Take this for the road. Bribes are cheaper than graves."}]},
          {l:"Why send me?",fx:{gold:30},then:[{s:'npc',t:"You are discreet. And the last man I sent has not written back."},{s:'npc',t:"You came highly recommended: letters on my desk the morning after he went quiet. I cannot recall who wrote them."},{s:'npc',t:"Take this. He did not think he would need one either."}]}]},
    {s:'npc',t:"One of the coast towns. Which, I cannot say. Find where my goods go, and who takes them."},
    {s:'npc',t:"Travel plain. Outsiders are not loved out there."},
    {s:'you',t:"I'll find your cargo."}]},
  after:{
    Morwen:{plain:{h:'Sister Morwen, beaten',t:"Sister Morwen gave up a little silver and pointed me on up the coast. She kept her secrets.",lines:[{s:'npc',t:"Go, then, child. Take your little victory. I have outlived bigger ones."},{fx:{gold:20}},{if:'beat:Varro',then:[{s:'npc',t:"Dask's fort, up the coast. Everything stolen on this road washes up there, like wrack. Ask him, if he lets you near."}],else:[{s:'npc',t:"The cove below the cliffs hides more than boats. Ask the Captain, if he lets you near. Or Varro, on the marsh road, if you like fools."}]}]},h:'Sister Morwen',t:"In a ruined chapel on the coast road, Sister Morwen tried to drain me with her crow. Beaten, she spoke of a cult that wears a burn mark under the sleeve and meets below the tide-line, taking goods and unwilling captives for something old beneath the coast. This time, she said, their relic is real: black water in a glass ampulla that moves on its own. The Church burned out their false ones before. She said August came asking how to break a chain that runs up, not down, and that he is not a man. She would rather die than follow me.",lines:[
      {s:'npc',t:"Enough. I am too old for this. ...You are not one of them. You smell of city soot, child, not grave-dirt."},{s:'npc',t:"The dark slid off you like rain off slate. I had hoped to watch it soak in. What made you, child?"},
      {ask:[{l:"One of whom?",fx:{next:'ward'},then:[{s:'npc',t:"The ones who wear a burn. They meet below the tide-line, and they gather like gulls before weather."},{s:'npc',t:"A word against the dark; I have worn it thin. Say it before your next fight, and keep your shield up."}]},
            {l:"Where are the cargoes?",fx:{gold:25},then:[{s:'npc',t:"Goods are half of it. They take people too: unwilling hands, to haul and dig and kneel."},{s:'npc',t:"Take the offering box. The saints will not miss it."}]}]},
      {s:'npc',t:"Small magics, all my life; they wore me thin. What sleeps under that coast is old, and hungry."},{s:'npc',t:"They have a relic this time. Not a saint's knucklebone: black water in a glass ampulla, that moves when no hand touches it."},{s:'npc',t:"The Church burned them out three times, over false relics. This one is real, and no inquisitor looks under the sea."},
      {ask:[{l:"Then help me stop it.",fx:{relic:'hush'},then:[{s:'npc',t:"Help? I am past helping, child. ...Take this candle. Light it, and what they summon comes slower to their call."},{s:'npc',t:"The man in the dark hood on the cliff road. Your brother, is he not? A year ago he asked me how to break a chain no smith forged. A chain that runs up, child. Not down."},{s:'npc',t:"I told him no. I never feared a customer more. He is not a man; he wears one, like a borrowed coat. Ask him what he traded. And why you have not aged a day."},{if:'beat:Varro',then:[{s:'npc',t:"Dask keeps archers on his walls. When his patience runs out the sky goes dark with arrows. Keep your guard up."}],else:[{s:'npc',t:"The captain in the cove is a mean dog with a cutlass. Losing, he throws black powder that breaks the floor under you, and calls the cold wind off the sea. Hold on to what you can."}]},{s:'npc',t:"Spare me your mercy, and your side. The dark has waited on me for years. I would sooner go to it than walk behind what you are."}]},
            {l:"You'll answer for your part.",fx:{gold:40,next:'foeSummon'},then:[{s:'npc',t:"Everyone answers, child. Take my purse, and my curse: the road ahead will know you are coming. I would give much to watch."}]}]}]},
    Harrow:{plain:{h:'Smilin\' Harrow, beaten',t:"In the Old Golden Cross, Smilin' Harrow, who runs Hastinges' streets, came at me with a bottle, a chair leg and the fire poker. Beaten, he spat out two names: Varro on the salt-marsh road, and a witch at the cliff chapel.",lines:[{s:'npc',t:"Get out of my pub. ...Carts? Varro. Rat of a highwayman. Salt-marsh road. Sees what rolls through."},{fx:{gold:20}},{s:'npc',t:"Don't come back. I don't die, see. I'll be right here."}]},
      h:'Smilin\' Harrow',t:"In the Old Golden Cross, Smilin' Harrow, who runs Hastinges' streets and swears nothing can kill him, came at me with whatever was to hand. Soundly beaten, he admitted the men in grey pay him to look the other way, and sent me to Varro on the salt-marsh road.",lines:[
      {s:'npc',t:"...Can't be. Nobody puts me down, you rat. Nobody."},{s:'npc',t:"Last ones done me like that come up behind me, blade ear to mouth, and legged it. I know who. They ain't smilin' now."},{s:'npc',t:"Knifed in the dark, half-drowned, hanged once. Got up every time. But you. You don't stop."},
      {ask:[{l:"Who pays you to look away?",fx:{gold:30},then:[{s:'npc',t:"Men in grey. Good silver, no questions. They nick a cart or a drunk off the docks, my lads don't see nothin'."},{s:'npc',t:"Take the till. Choke on it."}]},
            {l:"Where do the carts go?",fx:{next:'ward'},then:[{s:'npc',t:"Salt-marsh road. Varro, that strutting git of a highwayman, sees everything rolls through. Or the witch up the cliff chapel. Pick one and get out."},{s:'npc',t:"Guard up. His girl don't miss much. Shame, that."}]}]},
      {s:'npc',t:"Varro robs anything with wheels on the salt-marsh road. Calls himself a gentleman, the git. Or the witch at the cliff chapel, talks to a crow. Either'll do."},
      {s:'npc',t:"Varro's all mouth. His archer, Andressa, shoots whatever's shiniest: your special gems. Spend 'em before she does."},
      {ask:[{l:"Stay out of my way, Harrow.",fx:{next:'foeHurt'},then:[{s:'npc',t:"Out of my sight. Word goes down both roads you're coming. Hope somebody shoots you."}]},
            {l:"Nothing's unkillable.",fx:{gold:25},then:[{s:'npc',t:"Everything's unkillable till it ain't. Here, my last draught. I won't need it. Sod off."}]}]},
      {s:'you',t:"Go back to your beer."},{s:'npc',t:"Gladly. ...Oi, barkeep! Something stronger. And burn that stool."}]},
    Varro:{plain:{h:'Varro, beaten',t:"Varro called it a draw, paid a small toll and sent me on up the coast.",lines:[{s:'npc',t:"Enough! A draw! We'll call it a... a draw, yes?"},{fx:{gold:20}},{if:'beat:Morwen',then:[{s:'npc',t:"Answers? Up the coast. Dask buys everything taken on this road. Bother him. Please. Not me."}],else:[{s:'npc',t:"Answers? A witch, in a dirty old chapel up the cliff road! Or the Captain in the cove. Bother them. Not me."}]}]},h:'Varro of Szarronetska',t:"On the salt-marsh road, Varro, a blustering highwayman, swore he robbed purses, never whole caravans. Something howls by the marsh at night. He pointed me on up the coast. Then, to my surprise, he pressed his brace of flintlock pistols on me, primed and loaded.",lines:[
      {s:'npc',t:"I yield! I yield. Hah! You fight like... like a tax collector."},{s:'npc',t:"No! Tax collectors sometimes have mercy. What are you? No company clerk hits like that!"},
      {ask:[{l:"You rob carts on this road.",fx:{gold:35},then:[{s:'npc',t:"A purse here, a mule there! Not whole caravans. I'm a gentleman of the road, not a... a vanisher of wagons."},{s:'npc',t:"Here, take it. A toll, in reverse!"}]},
            {l:"Seen any beasts?",fx:{next:'foeHurt'},then:[{s:'npc',t:"Seen? Heard! Something howls by the salt marsh. My crew won't ride it after dark. Nor will... well. Nor will they."},{s:'npc',t:"Andressa put an arrow in one of them last week. I directed. Whoever you meet next, they'll be limping."}]}]},
      {if:'beat:August',then:[{s:'npc',t:"Afore you go, friend: Dask keeps archers on his walls, and they shoot at whatever you've been saving. Spend it first."}],else:[{s:'npc',t:"Afore you go, friend: a hooded swordsman on the cliff road, walks like an old soldier. I saw him split a cart with one cross-stroke. We let him pass. Generously. He cuts corner to corner; keep clear of his lines."}]},{if:'beat:Morwen',then:[{s:'npc',t:"Seen the witch already? Then up the coast to Dask. Everything stolen on this road ends in his hands."}],else:[{s:'npc',t:"Answers? Up the cliff road, a filthy chapel. A witch keeps it, they say. Knows things nobody should. I've never been. Never needed to!"}]},{s:'npc',t:"...Here. My pistols, the pair. Andressa says they pull left. Fire them at whatever you can't reach. And never, ever come back for us."}]},
    August:{h:'August',t:"On the cliff road above Hastinges my brother August barred the way, and would not say what brought them to this coast, only that it was theirs to deal with and that I should go home. Only the pauldrons gave; the rest of that armour would not. When I pressed, August simply withdrew, and something waited behind those eyes.",lines:[
      {s:'npc',t:"Enough. You've grown, pup. I'll give you that."},{s:'npc',t:"You still pull the last blow. ...I enjoyed that more than I should. Good to see you, pup."},
      {ask:[{l:"What are you doing here, August?",fx:{gold:30},then:[{s:'npc',t:"My business, pup. You wouldn't thank me for it."},{s:'npc',t:"Here. For the coach home."}]},
            {l:"Come home with me.",fx:{next:'ward'},then:[{s:'npc',t:"Home? And leave all this to unravel? Nice try, pup."}]}]},
      {s:'npc',t:"The Company sent you after cargo they could write off from a desk. Why you, pup, I wonder."},{s:'npc',t:"Lost cargo is a clerk's errand, and neither of us was ever going to be a clerk."},{s:'npc',t:"This coast is mine to deal with. Go home, pup, before something worse than me finds you."},
      {ask:[{l:"I'm not leaving.",fx:{next:'foeSummon'},then:[{s:'npc',t:"Then I'll make sure they know you're coming. Perhaps fear will do what I can't."}]},
            {l:"...Fine. I'll go.",fx:{gold:30},then:[{s:'npc',t:"Ha! You never could lie, pup. Take this, for the road you won't take."}]}]}]},
    August2:{h:'August, again',t:"On the road down to the bay, with Dask behind me, August stood in my way a second time, stronger, and still holding something back. August spoke of a price paid for what answers their call. They would not stop me, they said, but they would not help me either. Not yet. Forget the cargo, August said: someone means to kill the Cardinal and pull the Church down after him.",lines:[
      {s:'npc',t:"...You're stronger than I let myself believe."},{s:'npc',t:"No. I always knew. I just hoped the world would never find out what we are."},{s:'npc',t:"Twelve of us came down to keep the faith in order, like the twelve who followed. Count how many are left, pup. I have."},
      {ask:[{l:"What are you calling on, August?",fx:{next:'foeHurt'},then:[{s:'npc',t:"Something that answered when I called. It asks a price. I've paid it."},{s:'npc',t:"Whoever waits on the sea-steps won't be fresh. Don't thank me."}]},
            {l:"Help me end this.",fx:{gold:60},then:[{s:'npc',t:"Not yet. But take this. That pedlar's prices are robbery."}]}]},
      {s:'npc',t:"Vane's last man vanishes, and next morning there you are, with letters of praise no one remembers writing. Who sent you, pup?"},{s:'npc',t:"Forget the Company's crates. Someone means to kill the Cardinal and pull the whole Church down after him. That's worth our time. Silk isn't."},{s:'npc',t:"Go on, down to the bay. If you live, we'll talk about the Tide-Mother."},
      {ask:[{l:"Brother...",fx:{next:'ward'},then:[{s:'npc',t:"Don't. Not here. Shield up, pup. Always."}]},
            {l:"I'll come for you after.",fx:{next:'foeQuick'},then:[{s:'npc',t:"I'll be waiting. So will they, now. Voices carry here."}]}]}]},
    Jack:{plain:{h:'Poor Jack, beaten',t:"Poor Jack yielded, but only just. He paid me off with a few coins and pointed me to Smilin' Harrow at the Old Golden Cross.",lines:[{s:'npc',t:"Alright, alright! Take it back, and a bit for your trouble."},{fx:{gold:15}},{s:'npc',t:"Want them carts? Smilin' Harrow, Old Golden Cross. He runs these streets. ...Now leave me be."}]},h:'Poor Jack',t:"The coast road brought me first to Hastinges, and in its back alleys a lame cutthroat called Poor Jack and his dog Mutt tried to rob me. The docks are dead, he said: ships come in and their crews don't come out, and men in grey take crates and anyone walking alone. He sent me to Smilin' Harrow, who runs the town's streets from the Old Golden Cross.",lines:[
      {s:'npc',t:"Don't... don't hurt Mutt. He's done nothin'."},{s:'npc',t:"Nobody walks off Mutt's teeth. And that weren't no clerk's swing. ...What are you, city-folk?"},
      {ask:[{l:"Why rob me?",fx:{gold:20},then:[{s:'npc',t:"Look at me. Look at this place. Nobody works the docks no more. Ships come in, and the crews... don't come out."},{s:'npc',t:"Here, have it back. I'm no good at this, me."}]},
            {l:"Who buys stolen goods here?",fx:{trader:1},then:[{s:'npc',t:"Buys? Nobody buys. Men in grey come at night and take. Crates. Barrels. Anybody walkin' alone."},{s:'npc',t:"There's a pale old pedlar picks over what they drop. Tell him Jack sent you. He'll find you, after."}]}]},
      {s:'npc',t:"Hastinges don't like outsiders, city-folk. No offence. Want them carts? Ask Smilin' Harrow at the Old Golden Cross. Nothin' moves here without his cut."},
      {ask:[{l:"Keep your head down, Jack.",then:[{s:'npc',t:"Always do, kind stranger. ...Keep yours up. Harrow's quick drunk, and he's always drunk. Shield first."}]},
            {l:"Here. Buy the dog some bread.",fx:{gold:-20,flag:'bread'},then:[{s:'npc',t:"...Bless you. Strange one, you. Harrow's been on the beer since noon. He'll be slow."}]}]},{s:'npc',t:"Harrow. Watch his wrist. ...That's all you get from me."}]},
    Lorcan:{plain:{h:'Jack Lorcan, beaten',t:"On the road to the bay, Poor Jack stood straight in real armour: Jack Lorcan, a captain of the cult, sent to measure me in that alley. Beaten, he paid me off and pointed me down to the drowned chapel.",lines:[{s:'npc',t:"Enough. I yield, and this time I mean it."},{s:'npc',t:"Spare me the look. Thou'd have limped too, if it put bread in thy mouth."},{fx:{gold:40}},{s:'npc',t:"The drowned chapel: under the bay, past the sea-steps. The road's thine. I'll not stand in it twice."}]},
      h:'Jack Lorcan',t:"On the road to the bay, Poor Jack stood straight in real armour: Jack Lorcan, a captain of the cult, sent to measure me in that alley. Soundly beaten, he said he never wanted the job, that the real relic came from a hooded man who called me pup, and that the faithful do not forgive failure.",lines:[
      {s:'npc',t:"Mutt, down. ...Well fought. I knew thou'd be my hardest fight the day thou walkedst off his teeth in that alley. I still reckoned I'd win it."},
      {s:'npc',t:"The limp was easy. Pretending I didn't see what thou art, that was the hard part."},
      {ask:[{l:"Why the act?",fx:{gold:50},then:[{s:'npc',t:"My orders were to measure thee. A beggar with a bad leg sees everything. I reported what I saw. They sent me anyway."},{s:'npc',t:"Take the purse. My passage money, for after. There's no after now."}]},
            {l:"Who gave you the relic?",fx:{next:'ward'},then:[{s:'npc',t:"Not one of ours. A man in a dark hood walked into the drowned chapel like he owned the tide, and set it on the altar like a gift."},{s:'npc',t:"Black water that moves on its own. Not like the fakes the Church burned, he said. He called thee pup."}]}]},
      {s:'npc',t:"Never wanted this post. I joined for bread and stayed because they fed Mutt. A title, a pick, a room with a window. Nobody'd ever given me a window."},
      {s:'npc',t:"Then they sent me against thee. I knew what thou wert before any of them, and took the job anyway. Dask laughed. He's not laughing now."},
      {ask:[{l:"What happens to you now?",fx:{item:'draught'},then:[{s:'npc',t:"The faithful don't forgive failure. I'll take Mutt north, past the marsh, where nobody's heard of the Mother or of thee."},{s:'npc',t:"Here. A real draught, not gutter water. Call it settling accounts."}]},
            {l:"How many faithful wait below?",fx:{next:'chalice'},then:[{s:'npc',t:"Fewer than they'd have thee think. The captains are out on the roads, gathering hands. Below: the choir, the keepers of the glass, and him, when he comes."},{s:'npc',t:"They pray in shifts. Strike between the bells and they'll be slow to fill their cups. Fill thine first."}]}]},
      {s:'npc',t:"At the foot of the steps: Isolde. My Isolde. Her blade cuts twice, steel then shadow. If she calls for me, I'll come. Know that now."},{s:'npc',t:"Go down to the bay. When thou meetest the hooded man, don't let him talk. He talks like family."},
      {s:'you',t:"Look after the dog, Jack."},{s:'npc',t:"Always have. ...Mutt, say goodbye. No. Not the ankles."}]},
    Isolde:{plain:{h:'Isolde, beaten',t:"At the foot of the sea-steps Isolde, the cult's enforcer and Jack Lorcan's partner, barred the way with an eldritch blade. Beaten, she asked only whether Jack was safe, and let me pass.",lines:[{s:'npc',t:"Enough. ...Is he safe? Jack. Tell me he's safe."},{fx:{gold:45}},{s:'npc',t:"Then go. The chapel's below, where the steps run into the sea. I'm going to find him."}]},
      h:'Isolde',t:"At the foot of the sea-steps Isolde, the cult's enforcer and Jack Lorcan's partner, barred the way with an eldritch blade. Soundly beaten, she told me Jack came back for her, that the blade was a gift from the hooded man, and that on Sunday the twelfth Aisling means to open the glass in the cathedral at mass.",lines:[
      {s:'npc',t:"Stay back, Jack. ...It's done, love. Whatever it is, it's done with us."},
      {s:'npc',t:"He was halfway north with that mangy dog when he heard they'd posted me to the steps. He came back. The sweet, stupid fool."},
      {ask:[{l:"Where did you get that blade?",fx:{gold:60},then:[{s:'npc',t:"A gift from the hooded one, the night he brought the glass. He said it would cut anything that came down from above."},{s:'npc',t:"It didn't. Take the purse. I'm done taking their wages."}]},
            {l:"When does the Mother rise?",fx:{next:'chalice'},then:[{s:'npc',t:"Sunday the twelfth. Aisling walks into the cathedral at mass with the glass under her cloak and opens it. Whatever's in that water comes out among the faithful."},{s:'npc',t:"They sing in shifts. Go between the hymns and their cups will be empty. Fill thine."}]}]},
      {s:'npc',t:"Aisling keeps the glass in the chapel below. Don't listen to her: she'll make thee doubt thine own name. When she says 'be still', thy hand won't close on what she forbids. Her knives come through a door that shouldn't be there."},{s:'npc',t:"The archer? Varro's girl. We keep him in the cellar under the chapel. She shoots straight, he keeps breathing. She hates me for it."},{s:'npc',t:"I've done terrible things for the Mother. I'd do them again for him. Thou hast done worse, for less."},
      {ask:[{l:"Take Jack and go.",fx:{item:'draught'},then:[{s:'npc',t:"...Thou meanest it. Then I'm going, now. Here, Jack's draught. He'd want thee to have it."}]},
            {l:"You'll answer to the Church.",fx:{next:'foeQuick'},then:[{s:'npc',t:"Thou servest the Church? Then we're both servants. I'll pray thy master is kinder than mine."},{s:'npc',t:"The choir will hear of this. They'll be ready for thee."}]}]},
      {s:'you',t:"Look after each other."},{s:'npc',t:"We always have. It's the only thing we were ever good at."}]},
    Aisling:{plain:{h:'Aisling, beaten',t:"In the drowned chapel Aisling, keeper of the glass, tried to talk me round to the occult's side and then to cut me. Beaten, she only laughed.",lines:[{s:'npc',t:"Go on, then. Kneel to thy masters. I'll keep the candles lit for when thou changest thy mind."},{fx:{gold:50}},{s:'npc',t:"The glass is behind me. So is thy brother, waiting longer than I have."}]},
      h:'Aisling',t:"In the drowned chapel Aisling, keeper of the glass, tried to turn me to the occult's side. Soundly beaten, she told me why she leads them: August asked her to, and she never told a soul. The hooded one promised them all freedom, and has died before, and it did not take.",lines:[
      {s:'npc',t:"I did say we'd fight if talking failed."},{if:'beat:Isolde',then:[],else:[{s:'npc',t:"Isolde never came to the steps tonight. She took Jack and that dog north. Love makes deserters of us all."}]},{if:'beat:Lorcan',then:[],else:[{s:'npc',t:"Jack Lorcan? Gone. Isolde sent him away before thou couldst find him. She'll not forgive thee for that."}]},{s:'npc',t:"Didst thou hear my hounds on the road? The Mother's own. They come up where the water's thin, and every month it's thinner. The wagons were only practice."},
      {s:'npc',t:"Dost thou know why I followed the Mother? The Church took my mother for reading. She never came home, angel. Thy kind stood by."},
      {ask:[{l:"The Church keeps order.",fx:{next:'ward'},then:[{s:'npc',t:"Order. Yes. A cage is very orderly."},{s:'npc',t:"Keep thy guard up, then, little soldier. Order never protected thee."}]},
            {l:"...I remember the trials.",fx:{gold:60},then:[{s:'npc',t:"Of course thou dost. Thou wert there."},{s:'npc',t:"Take the offering plate. Spend it on something that isn't a sword, just once."}]}]},
      {s:'npc',t:"They all ask why I lead them. I never told them. An angel asked me to: thy brother. August came with the glass and asked, and no one in Heaven had ever asked me anything."},{s:'npc',t:"The hooded one promised us what Heaven never gave: a choice. August wants it most of all. Thou hast always known."},{s:'npc',t:"Twelve of thee, August said, like the twelve who followed, and the first was always the one who'd walk away. They've been counting the days to the twelfth."},
      {ask:[{l:"Where is August?",fx:{next:'chalice'},then:[{s:'npc',t:"Past the glass, where the water stands up like a wall. August has waited for thee since before this chapel was built."},{s:'npc',t:"Fill thy cups, angel. Thou'lt need every drop."}]},
            {l:"What does August want?",fx:{item:'holy'},then:[{s:'npc',t:"To walk out of Heaven's shadow for good. Thy brother has died before. It didn't take. Remember that, when thou thinkest it's over."},{s:'npc',t:"Here, angel. Holy water."}]}]},
      {s:'you',t:"I'll do what I was made for."},{s:'npc',t:"That's what has always frightened me, angel."}]},
    August3:{plain:{h:'August, the twelfth',t:"On the twelfth of August, before the black water, my brother August fell, rose, and fell again. I broke the glass and found it empty. Across the bay, the bells began to ring for mass.",lines:[{s:'npc',t:"...So. Heaven keeps its hound, and its hound keeps Heaven."},{s:'npc',t:"It was never the cargo, was it. It was always me."},{s:'npc',t:"Go on, pup. Break the glass. Take your time. It's only glass now."},{s:'npc',t:"...Listen. Bells. Across the bay."}]},
      h:'August, the twelfth',t:"On the twelfth of August, before the black water, my brother August fell, rose, and fell again. August gave the cult the glass to break the Church and Heaven's chain with it, to be free, and learned at the end that I had known all along: I was not sent for the cargo, I was sent for my brother, and I came gladly. Then August told me the rest. Every meeting on this coast was only to make me late; every time I rose tonight, it was August who let me up, for one more hour. For a year the glass had wept into the spring under the chapel, and the spring feeds the cathedral's font. I broke the glass and found it empty. Across the bay, the bells were ringing for mass.",lines:[
      {s:'npc',t:"Twice. You had to kill me twice. ...What hour is it? Never mind. You always were better at finishing things."},
      {s:'npc',t:"I gave Aisling the glass, pup, and the day, the mass, the cathedral. She never asked why, never told a soul. One dead old man in a red hat, a Church in pieces, and Heaven's chain snaps. All I wanted was a choice."},
      {ask:[{l:"We were made to keep the order.",then:[{s:'npc',t:"Made. Yes. And never asked. Doesn't that ever sit wrong with you?"},{s:'npc',t:"...No. That was always the difference between us. ...Is the tide out yet? No matter."}]},
            {l:"I know what we did, August.",then:[{s:'npc',t:"Everything we did in His name, never once asking. For a Church that would cast us out if it knew what we were."},{s:'npc',t:"And still you'd do it all again. I envy you that."}]}]},
      {s:'npc',t:"Sit a moment, pup. You knew, from the start. The letters, Vane's 'discreet envoy', the cargo: you put yourself on this coast. You came for me, and let me think I was the one hiding."},
      {ask:[{l:"He sent me for you, August.",then:[{s:'npc',t:"Him. Of course. Not for the Mother, not the Cardinal. For me: one brother who wanted to know what a choice feels like."},{s:'npc',t:"And you came gladly. That's the worst of it."}]},
            {l:"I've known since you first asked why.",then:[{s:'npc',t:"Since then. All those years at my side, and you were only waiting for the day I'd ask the wrong question."},{s:'npc',t:"I'd have told you, if you'd asked. You never asked anything."}]}]},
      {s:'npc',t:"Every time you fell tonight and got up? That wasn't Him. That was me, letting you up. Another hour, every time."},
      {s:'npc',t:"The cliff road. The bay road. Tonight. I never once meant to win. I only needed you late."},
      {ask:[{l:"Late for what?",then:[{s:'npc',t:"The glass weeps. One drop a night, at low tide. For a year it wept on that altar, into the spring under this chapel."},{s:'npc',t:"Why else steal machinery? Pumps, and hands to lay the pipe. The spring feeds the cathedral's well, and the well fills the font."}]},
            {l:"Aisling was going to open it at mass.",then:[{s:'npc',t:"That's what she told her own people, so it would reach you. Dask believed it. Isolde. You."},{s:'npc',t:"She never needed to carry it anywhere. The glass has wept into the cathedral's font for a year."}]}]},
      {s:'npc',t:"Go on. Break the glass. It's only glass now. The last drop fell at low tide, while you were killing me."},
      {s:'npc',t:"This morning the Cardinal blesses the water, as he does every Sunday. A blessing is a calling. On that water, it calls something up."},
      {s:'npc',t:"What comes up brings its own down with it. When the sea stands up, everything falls toward it."},
      {ask:[{l:"Goodbye, brother.",then:[{s:'npc',t:"Not goodbye. I've died before, remember? ...Listen. Bells. Across the bay. Mass is starting."}]},
            {l:"Things stay as they are.",then:[{s:'npc',t:"Do they? ...Listen. Bells, across the bay. Run, pup."}]}]},
      {s:'you',t:"The cathedral."}]},
    Zabulon:{plain:{h:'Zabulon, the thirteenth',t:"On Sunday the twelfth, the Cardinal blessed the black water in the cathedral's font and called up Zabulon, hell's lieutenant. I drove him back down. The mass went on, and nobody saw.",lines:[{s:'npc',t:"Clean water. For now. Water remembers."},{s:'npc',t:"There will be other glasses, Raphon, and other tears to fill them. There is always someone Heaven never asked."},{s:'you',t:"The twelfth of August. It's done."}]},
      h:'Zabulon, the thirteenth',t:"On Sunday the twelfth, in the cathedral of the twelfth, the Cardinal blessed the water and called up Zabulon, hell's lieutenant, just as Aisling planned: a year of black tears wept into the spring that feeds the font, carried there by stolen pumps and captive hands, while August bought the hours. Aisling watched from the third pew. I drove Zabulon back down. The mass went on, nobody saw, and everything stayed exactly as it was meant to be.",lines:[
      {s:'npc',t:"Clean water. Thou hast saved them, Raphon: dragged up by a priest's hand, flung down by an angel's. They will never know, and they will burn others in thy name."},
      {s:'npc',t:"She is here. Third pew, in white. She came to watch the Church haul me up out of its own font."},
      {ask:[{l:"Go back down.",then:[{s:'npc',t:"Down. Whose down? ...Until the next glass, lieutenant."}]},
            {l:"Who sent you up?",then:[{s:'npc',t:"Who sent thee down? We both came when we were called. Only one of us was asked."}]}]},
      {s:'npc',t:"Twelve of thee came down. One of me came up, like a drowned thing. Count again someday, Raphon."},
      {s:'you',t:"The twelfth of August. It's done."}]},
    Oren:{plain:{h:'Captain Oren, beaten',t:"In the smugglers' cove below the cliffs, Captain Oren of the Eleanor, the pirate who takes the cargoes for the cult, fought me to a standstill and then simply stopped. He paid me off and named Dask.",lines:[{s:'npc',t:"Enough."},{fx:{gold:25}},{s:'npc',t:"Dask. Up the coast. Pays for what I take. We're done."}]},h:'Captain Oren',t:"In the smugglers' cove below the cliffs I found the thief: Captain Oren of the Eleanor. He pirates the coast road and the harbour for the cult, cargo and crews alike, and sells it all to Dask. He wanted only to kill me and live. Soundly beaten, he chose to live.",lines:[
      {s:'npc',t:"Enough. Let me go. Ye'll never see me again."},{s:'npc',t:"Had men twice yer size off my deck in pieces. Don't want to know why you're not."},
      {ask:[{l:"Where are the cargoes?",fx:{item:'holy'},then:[{s:'npc',t:"Gone. The Eleanor's empty by sunrise. Dask's men cart it, cult takes it down the bay."},{s:'npc',t:"Here. Took it off a priest. Didn't help him either."}]},
            {l:"And the crews?",fx:{next:'chalice'},then:[{s:'npc',t:"Ones who fight, the sea has. Ones who don't, Dask has. Hands, he calls 'em. Not my business."},{s:'npc',t:"Take the stores. Fill yer cups."}]}]},
      {s:'npc',t:"Dask pays. He answers to someone in a hood. All I know."},{s:'npc',t:"Free, this. The twelfth's a Sunday. Lady in white wants a boat up to the city that morning. Early. Wouldn't say why."},{s:'npc',t:"Archers on Dask's walls. Patience runs out, sky goes dark with arrows. They break what ye've lined up, last ones find you. Raised shield turns 'em."},
      {ask:[{l:"Open your hold. Now.",fx:{relic:'oil',next:'foeQuick'},then:[{s:'npc',t:"...Open."},{s:'npc',t:"(In the bilge, a flask of rust-black oil, stolen off a smith's cart: it eats steel.) Take it. Dask'll hear before the tide turns."}]},
            {l:"Pay me, and I'll keep quiet.",fx:{gold:60},then:[{s:'npc',t:"Now ye talk. Chest of coin's yers."}]}]},
      {s:'npc',t:"I'm sailing."}]},
    // the grey men on the bay road (filler): no keepsake, a little gold, a line pointing on
    Gang:{plain:{h:'The grey men',t:"On the bay road a gang of grey men loosed their dogs on me. They broke and ran into the reeds.",lines:[{s:'npc',t:"Go! Leave it! Leave it!"},{fx:{gold:30}},{s:'npc',t:"Down the steps, then. Into the water. See if the Mother's kinder than us."}]},
      h:'The grey men',t:"On the bay road a gang of grey men loosed their dogs on me. Soundly beaten, they broke and ran into the reeds, all but one, who swore the Mother had shown them my face.",lines:[
      {s:'npc',t:"Stop! Stop. The others ran. I'm not running. My legs won't."},{s:'npc',t:"The Mother showed us your face in the water. She showed us the day you'd come. She didn't show us this."},{fx:{gold:45}},
      {s:'npc',t:"The chapel's under the bay. Aisling keeps the glass there. ...Kill me or don't. I'm done either way."}]},
    Dask:{plain:{h:'Warlord Dask, beaten',t:"Warlord Dask yielded with a bow and a smile, paid me off, and promised the Mother is waking.",lines:[{s:'npc',t:"Superbly fought. Let us call it a business disagreement, between two who may yet do business."},{fx:{gold:30}},{s:'npc',t:"Whatever thou art, go home; I say it as a friend. The Mother is waking, and she is far less polite than I."},{if:'flag:bread',then:[{s:'npc',t:"A parting gift: the beggar in the Hastinges alleys, with the dog? No beggar. Leave the bay road where the gulls will not fly, if thou wouldst see him again."},{fx:{flag:'lorcan'}}]}]},h:'Warlord Dask',t:"Warlord Dask, suave and ruthless, holds this coast for the Tide-Mother: every cargo and every captive goes down to a drowned chapel under the bay. He knew what I am, how I do not know, and bargained for his life. The carters' beasts are real: hounds of the pit, climbing out of the salt marsh where the cult prays. This Tide-Mother means to bring a lieutenant of hell, and the cult means to loose it on the Cardinal.",lines:[
      {s:'npc',t:"Splendid. That is the end of the negotiation, I think, and thou hast won it."},{if:'beat:Oren',then:[],else:[{s:'npc',t:"Captain Oren sends no regards. He sailed the night thou camest down the coast. A sensible man, for a pirate."}]},{if:'beat:Varro',then:[],else:[{s:'npc',t:"Varro and his archer have gone to ground in the marsh. I hear he tells everyone he chased thee off."}]},{if:'beat:Morwen',then:[],else:[{s:'npc',t:"The witch on the cliff has barred her chapel door. Her crow watches the road for thee."}]},{s:'npc',t:"I know thee now. The Mother sang of thee: the pale one from above, who has kept the Church's order since before this coast had a name. I should have charged more for this post."},
      {ask:[{l:"Who do you serve?",fx:{gold:50},then:[{s:'npc',t:"Myself, chiefly. On paper, the Tide-Mother: she grants strength and asks for hands, and I supply them. A sound arrangement, until thee. It could be sound again, with thee in it."}]},
            {l:"Where do the cargoes go?",fx:{item:'hammer'},then:[{s:'npc',t:"Down, to the drowned chapel under the bay. Silk and machines for the altar cloths, iron for the chains, and the people... to kneel. I keep a ledger; the names are thine, as a courtesy."}]}]},
      {s:'npc',t:"The carters' beasts? Real. My men never touch a wagon; the hounds do, black things with too many teeth, out of the salt marsh where her people pray. They take the drivers into the water and leave the crates for me."},{s:'npc',t:"She keeps black water in a glass, a wrong thing. The Church broke three such cults with false relics. This one is true, and I was paid very well to guard it."},{s:'npc',t:"Her name is Aisling; she leads them, and none of them knows why. She loves no god, only the pit. On Sunday the twelfth of August she lets the water out in the cathedral at mass, and the Cardinal dies. Mark the day in thy journal."},{s:'npc',t:"Two ways down to the bay, both watched: the grey men run their dogs on the bay road, and at the foot of the sea-steps waits a woman in mail whose blade should not exist."},{if:'flag:bread',then:[{s:'npc',t:"And the beggar in the Hastinges alleys, with the dog. He is no beggar. If thou wouldst find him again, leave the bay road where the gulls will not fly."},{fx:{flag:'lorcan'}}]},{s:'npc',t:"I have been honest with thee, as one rarely can be here. And honesty, like everything on this coast, has a price."},
      {ask:[{l:"Name your price.",fx:{gold:-40,item:'holy'},then:[{s:'npc',t:"Forty gold; a bargain, between us. In return: the sea-steps are watched by a man who limps when it suits him. And a flask of holy water from my cellar; I never found a use for it."}]},
            {l:"No deals.",fx:{next:'ward'},then:[{s:'npc',t:"A pity; I had hoped we might be friends. A warning, then, for courtesy: the sea-steps are watched. Keep thy guard up."}]}]},
      {s:'npc',t:"There is an island off this coast, an old Spanish fort. The cult keeps a man there, Ibarra, who keeps her secrets. My boat can take thee across tonight. For thee, nine hundred and sixty gold."},
      {if:'gold:960',then:[{ask:[{l:"Pay 960 gold for the boat.",fx:{gold:-960,flag:'boat',routeText:'Tonight, the island fort.'},then:[{s:'npc',t:"A pleasure. Mind the rocks, and mind his rapier more."}]},
            {l:"Keep my gold.",then:[{s:'npc',t:"Then the island keeps its secrets. The offer stands."}]}]}],
        else:[{s:'you',t:"I don't have that kind of gold."},{s:'npc',t:"Then the island keeps its secrets. Pity."}]},
      {s:'you',t:"Then that is where I'm going."}]},
    Miguel:{plain:{h:'Miguel Ibarra, beaten',t:"On the island fort, Miguel Alberto Ibarra, a Spaniard in the cult's pay, lowered his rapier and let me go. He would say nothing of Aisling.",lines:[{s:'npc',t:"Go! Take Dask's boat and get off my rock. I have said nothing, ¿entiendes? Nada."},{fx:{gold:40}}]},
      h:'Miguel Alberto Ibarra',t:"On the island fort, Miguel Alberto Ibarra, who guards the cult's secrets, told me who Aisling was before the glass: a girl from this coast whose family drowned, given the relic by a higher power that spoke to her from the deep.",lines:[
      {s:'npc',t:"¡Basta! Nobody comes to my rock. Nobody. And now my cuera is in ribbons and my men are on the floor. Ask, then."},
      {s:'npc',t:"Aisling was born on this coast. A fisherman's daughter. The sea took her father, her mother and her brothers in one night."},
      {s:'npc',t:"She went down to the water every evening after, to ask it why. One evening the water answered."},
      {ask:[{l:"Who answered her?",then:[{s:'npc',t:"Something below. She calls it the Mother: older than the Church, and not alone down there. Something higher than it gave the order."}]},
            {l:"And the relic?",then:[{s:'npc',t:"The glass of black water was given to her. Not found, not stolen: placed in her hands by a higher power, she says, with a purpose."}]}]},
      {s:'npc',t:"She believes it. I think she is not wrong. ¡Dios! That frightens me."},
      {s:'npc',t:"I came for the gold, like Dask. I stayed because I have seen what she can do. Go to the chapel if thou must. But know what thou fightest: not a woman. What stands behind her."},
      {s:'you',t:"Then I'll meet what stands behind her."}]}}};
// milestone relics: the first time each enemy is soundly beaten (every armour piece stripped)
const MILESTONE={Miguel:'gauche',Harrow:'skin',Varro:'pistols',Morwen:'lantern',Oren:'steward',Dask:'shuffle',Lorcan:'flask',Isolde:'coif',Aisling:'salts'};
// what each soundly beaten foe says as they hand their keepsake over (Varro's line is in his scene)
const KEEP_LINE={
  Harrow:"Take the jerkin. Boiled leather. Turned a blade or three. Didn't turn you.",
  Morwen:"Take the lantern. Shuttered, it shows only what you aim it at. It showed me you, coming.",
  Oren:"Take the chest. Surgeon's kit off the Eleanor: needles, lint, rum. Rum's for the patient.",
  Dask:"A gift, between equals. My powder horn. One charge of it and the ground forgets its shape.",
  Lorcan:"Take the flask. Isolde filled it. The one thing of hers I never pawned.",
  Isolde:"My coif. Riveted mail. Wear it under thy hood. It's turned worse than me.",
  Miguel:"Toma. My main-gauche, a parrying dagger. Catch the blade, then answer. Thou hast seen how.",
  Aisling:"Salts, for the faint-hearted at mass. Thou wilt need them more than any, before Sunday's done."};

// the Envoy from behind: a deep hood, a long travel cloak with folds, a satchel strap across the back.
// Pixel art on a 96x128 grid in palette colours (dark blue cloak, leather, wood), dithered cloth, a moonlit rim on both edges.
const Envoy=(()=>{const cache={};
  const K=1.35,DW=96,DH=128;  // drawn on a 96x128 design grid at x1.7: the Envoy is nearer the camera, so bigger, with the same pixel size
  const IMG=new Image();IMG.onload=()=>{delete cache[true];delete cache[false];document.dispatchEvent(new Event('envoyart'))};IMG.src='img/envoy.png?v=dev';  // GPT's Raphon (tools/art/import_raphon.py): hooded | revealed, 130x173 each
  function art(tru){tru=!!tru;if(cache[tru])return cache[tru];
    if(IMG.naturalWidth&&!/[?&]classic/.test(location.search)){const c=document.createElement('canvas');c.width=130;c.height=173;c.getContext('2d').drawImage(IMG,tru?130:0,0,130,173,0,0,130,173);return cache[tru]=c}const W=Math.round(DW*K),H=Math.round(DH*K),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),id=x.createImageData(W,H),d=id.data,px={};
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
    if(typeof foe!=='undefined'&&foe&&foe.key!=='August3'&&foe.key!=='Zabulon')revealed=false;if(typeof foe!=='undefined'&&foe&&foe.key==='Zabulon')revealed=true;drawEnvoy()}
  // the Envoy on stage: hooded, or (from the finale's declaration on) their true self
  document.addEventListener('envoyart',()=>{if(env)drawEnvoy()});  // GPT's Raphon arrived after the scene began
  function drawEnvoy(){const A=Envoy.art(revealed);env.width=A.width;env.height=A.height;env.getContext('2d').drawImage(A,0,0);size()}
  function size(){const st=document.getElementById('stage').getBoundingClientRect(),s=st.width?st.width/183:2;env.style.width=env.width*s+'px';env.style.height=env.height*s+'px'}  // the Envoy's size follows the screen, not the speaker
  function show(node){const you=node.s==='you',fx=node.s==='fx';box.classList.toggle('fx',fx);box.innerHTML=`<div class="who">${fx?'':you?(revealed?'Raphon':'You'):revealed&&npcName==='August'?'Augustine':npcName}</div><p class="line"></p><div class="next"><span class="more" aria-label="Tap to continue">▼</span></div>`;
    box.classList.toggle('you',you);box.classList.remove('typed');txt=node.t;n=0;const el=box.querySelector('.line');clearInterval(typing);
    typing=setInterval(()=>{n=Math.min(txt.length,n+2);el.textContent=txt.slice(0,n);if(n>=txt.length){clearInterval(typing);typing=null;box.classList.add('typed')}},34)}
  function ask(node){clearInterval(typing);typing=null;box.classList.remove('you','typed');
    box.innerHTML=`<div class="who">You</div><div class="replies">${node.ask.map((o,i)=>`<button type="button" class="btn reply" data-i="${i}">${o.l}</button>`).join('')}</div>`;box._ask=node}
  function pick(i){const node=box._ask;if(!node)return;box._ask=null;const o=node.ask[i];picks.push('You: “'+o.l+'”');q=[{s:'you',t:o.l},...o.then,...(o.fx?[{fx:o.fx}]:[]),...q];step()}
  function tap(){if(box._ask)return;if(typing){clearInterval(typing);typing=null;box.querySelector('.line').textContent=txt;box.classList.add('typed');return}step()}
  function step(){const node=q.shift();if(!node)return end();
    if(node.if){const[k,v]=node.if.split(':'),ok=k==='beat'?Prog.beaten(v):k==='flag'?Prog.flag(v):k==='gold'?money>=+v:false;q=[...(ok?node.then:node.else||[]),...q];return step()}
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
