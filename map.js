/* Nawaf STEM — independent MAP-style adaptive practice (map.js)
   Not affiliated with NWEA. All items are original. No official record is stored in this file.
   Sections: 1 core + reading bank · 2 mathematics bank · 3 adaptive engine · 4 interface */
(function(G){
'use strict';
const BANK_VERSION='2026.12-r1';
const ENGINE_VERSION='1pl-grid-1';
/* ---------- seeded random ---------- */
function hash(str){let h=2166136261>>>0;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h>>>0}
function rng(seed){let a=(typeof seed==='number'?seed:hash(String(seed)))>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function shuffled(arr,r){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

const DOMAINS={
  R:{R1:'Literary text',R2:'Informational text',R3:'Vocabulary'},
  M:{M1:'Operations & algebraic thinking',M2:'Number & operations',M3:'Measurement & data',M4:'Geometry'}
};
const ITEMS=[];const PASSAGES={};
const GB={2:-1.9,3:-1.0,4:-0.2,5:0.6,6:1.3,7:2.0,8:2.6}; // provisional difficulty anchor by grade band (logits)
function add(it){it.v=1;it.review='author-reviewed · difficulty provisional (not calibrated)';ITEMS.push(it)}

/* ---------- READING ---------- */
// P(id, domain, grade, pool, title, text, [[stem,[correct,w1,w2,w3],bOffset,competency,explanation,domainOverride?],...])
function P(id,dom,g,pool,title,text,qs){PASSAGES[id]={id,title,text,dom,g};qs.forEach((q,i)=>add({id:id+'-'+(i+1),subj:'R',dom:q[5]||dom,comp:q[3],g,b:+(GB[g]+q[2]).toFixed(2),fmt:'mc',stem:q[0],opts:q[1],expl:q[4],pid:id,pool}))}
// V(id, grade, pool, stem, options, bOffset, competency, explanation)
function V(id,g,pool,stem,opts,bo,comp,expl){add({id,subj:'R',dom:'R3',comp,g,b:+(GB[g]+bo).toFixed(2),fmt:'mc',stem,opts,expl,pool})}

P('L01','R1',2,'A','The Lost Mitten',
`Huda had one red mitten and one cold hand. She looked under her bed. She looked in her school bag. She even looked in the kitchen, but the mitten was not there.

"Where did you last wear it?" asked her brother Omar.

Huda thought hard. "At the park, when we fed the ducks," she said.

They walked back to the pond. A small duck was sitting on something red and soft. Huda laughed. "My mitten is a nest now!" She waited until the duck waddled away, and then she picked the mitten up gently.`,
[['Where does Huda find her mitten?',['At the pond in the park','Under her bed','In her school bag','In the kitchen'],-0.4,'key details','The story says a duck at the pond was sitting on the red mitten.'],
 ['How does Omar help Huda?',['He asks a question that helps her remember','He buys her a new mitten','He looks under her bed','He chases the duck away'],0,'character actions','Omar asks where she last wore it, and that makes her think of the park.'],
 ['Why does Huda wait before she picks up the mitten?',['She does not want to scare the duck','She is afraid of the water','She wants Omar to pick it up','She is too cold to move'],0.3,'inference','She waits until the duck leaves and lifts the mitten gently, which shows she is being kind to the duck.'],
 ['In the story, the duck "waddled away." What does waddled mean?',['Walked with short steps, rocking from side to side','Flew very high','Swam under the water','Ran as fast as it could'],0.2,'context clues','Ducks walk with short steps and sway from side to side. That is waddling.','R3']]);

P('L02','R1',2,'A','Sami\'s Kite',
`Sami made a kite from sticks, string and an old newspaper. On Friday he ran across the field, but the kite only bumped along the ground.

"It is too heavy at the bottom," said his aunt. "Try a shorter tail."

Sami cut the tail in half and ran again. The kite jumped up, then spun in circles and fell.

"Now the tail is too short," Sami said. He tied on one small piece. This time the kite climbed and climbed until it looked like a tiny bird. Sami held the string tightly and smiled.`,
[['What is the first problem with the kite?',['It bumps along the ground and will not fly','It flies too high','The string breaks','The wind blows it into a tree'],-0.4,'plot','On Friday the kite only bumped along the ground.'],
 ['What happens after Sami cuts the tail in half?',['The kite spins in circles and falls','The kite flies perfectly','The kite tears','His aunt takes the kite'],0,'sequence','With the tail too short, the kite jumped up, spun and fell.'],
 ['What lesson does this story teach?',['Small changes and trying again can solve a problem','Kites should be bought, not made','You should never ask for help','Fridays are the best days for flying kites'],0.4,'theme','Sami changes the tail a little each time and keeps trying until it works.'],
 ['The kite "looked like a tiny bird." Why does the author say this?',['To show how high and far away the kite was','To show the kite was made of feathers','To show that a bird took the kite','To show the kite was broken'],0.5,'figurative language','Things look tiny when they are far away, so the kite was very high.']]);

P('L03','R1',3,'A','The Lantern at the Night Market',
`Every Thursday, Noor helped her grandmother sell honey at the night market. Their stall was at the very end of the row, where the lamps were dim, and few shoppers walked that far.

One evening Noor brought a glass lantern she had painted with yellow bees. When she lit it, golden light spilled across the jars and made the honey glow like amber.

A boy stopped. Then his mother stopped. Soon a small crowd stood in the warm circle of light. By closing time, every jar was gone.

Grandmother patted the lantern. "People cannot buy what they cannot see," she said with a wink.`,
[['Why do few shoppers visit the stall at first?',['It is at the dim end of the row','The honey is too expensive','Noor is unfriendly','The market is closed on Thursdays'],-0.2,'key details','The stall was at the end of the row where the lamps were dim.'],
 ['How does the lantern change things?',['Its light draws shoppers to the stall','It keeps the honey warm','It frightens the bees away','It makes the stall bigger'],0,'cause and effect','The golden light made the honey glow and people came to look.'],
 ['What does Grandmother mean by "People cannot buy what they cannot see"?',['Making something noticeable helps people choose it','Honey should be kept in the dark','Shoppers need glasses','The jars were invisible'],0.6,'theme','She means the honey was always good, but people had to notice it first.'],
 ['The honey glowed "like amber." What is the best meaning of glowed?',['Shone with a soft light','Melted quickly','Tasted sweet','Became very heavy'],0.1,'context clues','The lantern light made the honey shine softly.','R3']]);

P('L04','R1',3,'A','The Robot on the Shelf',
`Khalid's robot, Bolt, had sat on the shelf since the day its left wheel snapped. Khalid had wanted to throw it away, but his sister Lina said, "Broken is not the same as finished."

On Saturday they opened Bolt's base. Lina held the torch while Khalid traced the wires. The wheel was fine. A tiny gear behind it had cracked.

They had no spare gear, so Khalid cut one from the lid of a plastic box and sanded the teeth smooth. It wobbled, but it turned.

Bolt rolled across the floor in a slow, crooked line. Khalid cheered as if it had won a race.`,
[['What was really wrong with Bolt?',['A small gear behind the wheel had cracked','The left wheel was missing','The battery was empty','The wires were cut'],0,'key details','They found that the wheel was fine and a tiny gear had cracked.'],
 ['What does Lina mean when she says, "Broken is not the same as finished"?',['Something broken can still be repaired','Broken toys should be thrown away','The robot was never broken','Khalid should finish his homework'],0.3,'inference','She is telling Khalid not to give up on the robot because it can be fixed.'],
 ['Why does Khalid cheer at the end even though Bolt moves in a crooked line?',['He is proud that his own repair worked','Bolt won a race against another robot','Lina bought him a new robot','He likes crooked lines'],0.5,'character feelings','The robot is not perfect, but it moves because of the gear he made himself.'],
 ['Which word best describes Khalid in this story?',['Resourceful','Careless','Lazy','Fearful'],0.8,'character traits','He solves the problem using what he has: a gear cut from a plastic lid.']]);

P('L05','R1',3,'A','The Race to the Well',
`A hare and a tortoise both wanted the last cool water in the desert well. "I will be there before your shadow moves," laughed the hare, and he shot across the sand.

Halfway there, the hare saw a patch of shade under a rock. "I have plenty of time," he yawned, and lay down.

The tortoise did not stop. Step, step, step, through the heat. When the hare woke, the sun was low and a line of small round footprints led past him to the well.

The tortoise was already drinking. "I am not fast," she said, "but I am never far from where I am going."`,
[['Why does the hare stop halfway?',['He thinks he has plenty of time and rests','He hurts his foot','He gets lost in the sand','He wants to wait for the tortoise'],-0.3,'key details','He says he has plenty of time and lies down in the shade.'],
 ['How does the hare know the tortoise has passed him?',['He sees her footprints leading to the well','She wakes him up','He hears her laughing','Another animal tells him'],0.1,'inference','A line of small round footprints led past him.'],
 ['What is the central message of this fable?',['Steady effort beats speed without effort','Fast animals always win','Deserts are too hot for races','Sleeping is dangerous'],0.3,'theme','The tortoise wins because she keeps going while the hare wastes his advantage.'],
 ['The hare "shot across the sand." What does shot mean here?',['Moved very quickly','Fired an arrow','Fell down','Dug a hole'],0.2,'multiple-meaning words','Here shot describes how fast the hare ran.','R3']]);

P('L06','R1',4,'A','Grandfather\'s Compass',
`The brass compass had crossed three deserts in Grandfather's pocket. Now it lay in Tariq's hand, its needle trembling toward north.

"On the school trip, you will carry it," Grandfather said.

Tariq frowned. "My phone has a map, Jiddi. Nobody uses these."

Grandfather only smiled.

On the second day of the trip, the group hiked into a canyon where the phones showed nothing but a spinning circle. The teacher studied the paper map and asked, "Does anyone know which way is north?"

Tariq's ears turned hot. He reached slowly into his bag. The needle trembled, then pointed, steady as an old friend.`,
[['How does Tariq feel about the compass at the beginning?',['He thinks it is old-fashioned and unnecessary','He is excited to use it','He is afraid of losing it','He wants to sell it'],-0.1,'character feelings','He says nobody uses compasses because his phone has a map.'],
 ['Why do Tariq\'s "ears turn hot" in the canyon?',['He is embarrassed that he was wrong about the compass','The sun is burning him','He is angry with the teacher','He has a fever'],0.5,'inference','He realises the thing he called useless is exactly what the group needs.'],
 ['Why does Grandfather "only smile" when Tariq complains?',['He expects Tariq will learn the compass\'s worth for himself','He agrees that the compass is useless','He did not hear Tariq','He plans to take the compass back'],0.7,'character motivation','He does not argue because he trusts that experience will teach Tariq.'],
 ['The needle pointed "steady as an old friend." What does this comparison suggest?',['The compass can be trusted','The compass is very heavy','The compass is broken','The compass can speak'],0.6,'figurative language','An old friend is dependable, and so is the compass.']]);

P('L07','R1',4,'A','The Quiet Goalkeeper',
`Nobody on the Falcons talked less than Yusuf. While the strikers shouted for the ball, he stood in goal and watched. He noticed that the Tigers' captain always looked left before she kicked right. He noticed that their tall winger slowed down just before a long shot.

In the final minute, the score was tied and the Tigers won a penalty. The captain placed the ball. The crowd roared, and Yusuf's teammates could hardly look.

The captain glanced left.

Yusuf dived right. The ball smacked into his gloves.

Afterwards the coach asked how he had known. Yusuf shrugged. "I was listening," he said, "with my eyes."`,
[['What does Yusuf do while his teammates shout for the ball?',['He watches the other team closely','He shouts louder than they do','He practises kicking','He talks to the coach'],-0.3,'key details','He stands in goal and watches, noticing the other players\' habits.'],
 ['How does Yusuf know which way to dive?',['He has noticed the captain looks left before kicking right','The coach signals to him','He guesses','A teammate tells him'],0.1,'cause and effect','Earlier he noticed her habit, and she glances left before the penalty.'],
 ['What does Yusuf mean by "listening with my eyes"?',['Paying careful attention to what he sees','Reading lips','Closing his ears','Watching television'],0.5,'figurative language','He learns by observing closely, the way a listener pays attention to sounds.'],
 ['Which sentence best states the theme of the story?',['Quiet observation can be a powerful strength','The loudest player is the leader','Goalkeepers should not speak','Winning is the only thing that matters'],0.6,'theme','Yusuf\'s quiet watching is what saves the match.']]);

P('L08','R1',5,'A','The Clockmaker\'s Apprentice',
`For a year, Salma had swept the clockmaker's floor and sorted his screws, and for a year he had let her touch nothing with a heartbeat. "A clock forgives no hurry," Master Idris liked to say.

Then a merchant brought in a silent pocket watch, and the master's hands, stiff with winter, could not hold the smallest tweezers.

"You," he said.

Salma's pulse thudded. She remembered every repair she had watched from behind her broom. She lifted the balance wheel, breathed out, and freed a single hair caught in the spring.

Tick.

Master Idris said nothing. He simply moved his stool aside, and left a space at the bench.`,
[['What has Salma been allowed to do during her first year?',['Sweep and sort screws','Repair pocket watches','Sell clocks to merchants','Design new clocks'],-0.4,'key details','She swept the floor and sorted screws but was not allowed to touch the clocks.'],
 ['What does "A clock forgives no hurry" suggest about the work?',['It must be done slowly and with care','It should be finished as fast as possible','Clocks are easy to repair','Clocks break when they are old'],0.2,'figurative language','A rushed mistake in such delicate work cannot be undone easily.'],
 ['How was Salma able to repair the watch?',['She had learned by watching the master closely for a year','The merchant told her what to do','She had repaired many watches before','She read the instructions inside the watch'],0.2,'inference','She remembered every repair she had watched from behind her broom.'],
 ['What does the master\'s action at the end show?',['He now accepts Salma as a real clockmaker beside him','He is angry and wants her to leave','He is too tired to work','He wants her to sweep under the bench'],0.6,'inference','Making a space at the bench is a wordless invitation to work there.']]);

P('L09','R1',5,'A','Desert Morning (a poem)',
`Before the sun, the dunes are grey
and wear the night's cool shawl.
A beetle writes a dotted line
that no one reads at all.

Then light pours in like golden tea,
the shadows shrink and run,
and every ridge becomes a blade
held up against the sun.

By noon the beetle's line is gone,
the wind has turned the page.
The desert keeps no yesterday;
it starts again, each age.`,
[['What is "the beetle\'s dotted line"?',['The tracks the beetle leaves in the sand','A letter the beetle has written','A road for cars','A crack in a rock'],0,'figurative language','A beetle walking on sand leaves a row of small marks.'],
 ['"Then light pours in like golden tea" is an example of what?',['A simile','A rhyme','An exaggeration','A question'],0.2,'figurative language','It compares two things using the word like.'],
 ['What does "the wind has turned the page" mean?',['The wind has smoothed away the marks in the sand','Someone is reading a book','The wind has blown a newspaper','It is time for school'],0.5,'figurative language','The sand is like a page, and the wind wipes it clean for new marks.'],
 ['What idea about the desert does the last stanza express?',['The desert is always being renewed','The desert never changes','The desert is a dangerous place','The desert is full of beetles'],0.9,'theme','It "keeps no yesterday" and starts again, so it is always made new.']]);

P('L10','R1',5,'A','The Bridge Builders',
`Two villages faced each other across a river, and for forty years neither had spoken to the other. Nobody remembered the quarrel, only that there had been one.

When the spring flood tore away both villages' boats, a girl named Reem dragged a plank to the east bank and laid it on a rock. It reached nowhere. The next morning a second plank lay on the west bank, pointing back at hers.

Neither builder saw the other. Each night a plank was added; each morning there was an answer. On the ninth day the planks met in the middle, and two children who had never spoken stood face to face, holding hammers, with nothing left to build but a greeting.`,
[['What do the villagers remember about the quarrel?',['Only that it happened','Exactly who started it','That it was about boats','That it ended happily'],-0.2,'key details','Nobody remembered what the quarrel was about.'],
 ['What does the second plank on the west bank show?',['Someone on the other side wants to connect too','The flood has returned','Reem crossed the river at night','The villages are still angry'],0.3,'inference','The plank points back at hers, like an answer.'],
 ['Why does the author say there was "nothing left to build but a greeting"?',['The bridge is finished, and now the children must speak','The children ran out of wood','The children forgot their hammers','The river dried up'],0.7,'inference','The wooden bridge is done; the remaining "bridge" is between people.'],
 ['What is the theme of this story?',['Small acts by each side can end a long separation','Rivers are dangerous in spring','Children should not use hammers','Quarrels are always forgotten'],0.6,'theme','Plank by plank, from both sides, two people undo forty years of silence.']]);

P('I01','R2',2,'A','How Bees Help Flowers',
`Bees visit flowers to drink a sweet juice called nectar. While a bee drinks, a yellow dust called pollen sticks to its fuzzy body.

Then the bee flies to another flower. Some of the pollen rubs off there. The flower needs this pollen to make seeds.

So the bee gets food, and the flower gets help. Without bees, many plants could not make new seeds, and we would have fewer fruits such as apples and melons.`,
[['What is nectar?',['A sweet juice inside flowers','A yellow dust','A kind of bee','A seed'],-0.5,'key details','The passage says nectar is a sweet juice that bees drink.'],
 ['Why does pollen stick to the bee?',['The bee\'s body is fuzzy','The bee is wet','The bee collects it in a bag','The flower throws it'],-0.1,'key details','Pollen sticks to the bee\'s fuzzy body while it drinks.'],
 ['What is the main idea of the passage?',['Bees and flowers help each other','Bees are dangerous','Apples are the best fruit','Flowers are yellow'],0.2,'main idea','The bee gets food and the flower gets help making seeds.'],
 ['What would most likely happen if there were no bees?',['There would be fewer fruits','Flowers would grow taller','Pollen would turn into nectar','Plants would need less water'],0.4,'cause and effect','Without bees, many plants could not make seeds, so there would be fewer fruits.']]);

P('I02','R2',2,'A','The Camel\'s Clever Body',
`A camel is built for the desert. Its wide feet spread out so it does not sink into soft sand. Long eyelashes keep blowing sand out of its eyes, and it can even close its nose.

Many people think a camel's hump is full of water. It is not. The hump is full of fat. When there is little food, the camel's body uses that fat for energy.

A thirsty camel can drink a huge amount of water in just a few minutes. Then it can walk for days before it needs to drink again.`,
[['What is inside a camel\'s hump?',['Fat','Water','Sand','Milk'],-0.3,'key details','The passage says the hump is full of fat, not water.'],
 ['How do wide feet help a camel?',['They stop it sinking into soft sand','They help it run from lions','They keep its feet cool','They help it dig for water'],-0.2,'key details','Wide feet spread out so the camel does not sink.'],
 ['Why did the author most likely write this passage?',['To explain how a camel\'s body suits the desert','To tell a funny story about a camel','To persuade people to ride camels','To describe a trip to the zoo'],0.5,'author\'s purpose','Each paragraph explains a body feature that helps the camel live in the desert.'],
 ['"A camel is built for the desert." What does built for mean here?',['Well suited to','Made by people in','Afraid of','Lost in'],0.4,'context clues','The sentences that follow show how well the camel\'s body fits desert life.','R3']]);

P('I03','R2',3,'A','Why the Moon Seems to Change Shape',
`The Moon does not make its own light. It shines because sunlight bounces off it. One half of the Moon is always lit by the Sun, just as one half of Earth always has daytime.

The Moon travels around Earth about once a month. As it moves, we see different amounts of its bright half. When we see all of the bright side, we call it a full moon. When the bright side faces away from us, we can hardly see the Moon at all. That is a new moon.

So the Moon itself never changes shape. Only our view of it changes.`,
[['Why does the Moon shine?',['Sunlight bounces off it','It makes its own light','It is covered in fire','Earth shines on it'],-0.2,'key details','The first paragraph says the Moon shines because sunlight bounces off it.'],
 ['What do we call it when we see all of the Moon\'s bright side?',['A full moon','A new moon','A half moon','An eclipse'],-0.3,'key details','Seeing the whole bright side is called a full moon.'],
 ['What is the main idea of the passage?',['The Moon looks different because our view of its lit half changes','The Moon is smaller than Earth','The Moon disappears every month','The Sun travels around the Moon'],0.4,'main idea','The last paragraph sums it up: only our view changes.'],
 ['About how long does the Moon take to travel once around Earth?',['A month','A day','A week','A year'],0,'key details','The Moon travels around Earth about once a month.']]);

P('I04','R2',3,'A','The Second Life of a Plastic Bottle',
`What happens after you drop a plastic bottle into a recycling bin? First, a truck carries it to a sorting centre, where machines and workers separate plastic from paper, glass and metal.

Next, the bottles are washed and chopped into tiny flakes. The flakes are melted and shaped into small pellets, which look like grains of rice.

Finally, factories buy the pellets and turn them into new things. Your old bottle might become part of a carpet, a park bench, or even a warm fleece jacket. Recycling it means less new plastic has to be made.`,
[['What happens to the bottles right after they are sorted?',['They are washed and chopped into flakes','They are turned into jackets','They are melted into pellets','They are put back in shops'],0,'sequence','The second paragraph begins with Next: the bottles are washed and chopped.'],
 ['How is this passage mainly organised?',['In the order that the steps happen','As a problem and its solution','As a comparison of two bottles','As a list of opinions'],0.5,'text structure','The words First, Next and Finally show a sequence of steps.'],
 ['Why does the author compare pellets to grains of rice?',['To help readers picture their size and shape','To show that pellets can be eaten','To explain how rice is grown','To show that pellets are white'],0.4,'author\'s craft','A familiar object helps readers imagine something they have not seen.'],
 ['In the passage, machines and workers "separate" plastic from paper. What does separate mean?',['Put into different groups','Mix together','Throw away','Paint'],0,'context clues','Sorting means dividing things into different groups.','R3']]);

P('I05','R2',3,'A','Water Tunnels Under the Desert',
`Long ago, farmers in dry lands found a clever way to bring water to their fields. They dug gently sloping tunnels from the foot of the mountains, where water lies underground, all the way to their villages. In Oman these channels are called aflaj. In other countries they are known as qanats.

The tunnels need no pumps. Because they slope downhill, gravity moves the water. And because they are underground, the hot sun cannot dry the water up before it arrives.

Some of these tunnels are thousands of years old and still carry water today. Villagers share the water by taking turns, using a timetable that families have followed for generations.`,
[['What makes the water move through the tunnels?',['Gravity pulls it down the slope','Pumps push it','Farmers carry it','Wind blows it'],0,'cause and effect','The tunnels slope downhill, so gravity moves the water.'],
 ['Why is it helpful that the tunnels are underground?',['The sun cannot dry up the water','The water becomes sweeter','Animals cannot find them','They are easier to dig'],0.2,'cause and effect','Underground, the hot sun cannot dry the water up.'],
 ['Which sentence best states the main idea?',['Underground tunnels were a clever way to bring water to dry places','Oman has many mountains','Farmers long ago had no pumps','Timetables are important in villages'],0.5,'main idea','The whole passage explains how and why the tunnels work.'],
 ['Families have followed the timetable "for generations." What does this phrase mean?',['For a very long time, from parents to children','For one week','Only in summer','Since last year'],0.6,'context clues','A generation is the step from parents to their children, so many generations is a long time.','R3']]);

P('I06','R2',4,'A','How a Sundial Tells Time',
`Long before clocks ticked, people read the time from shadows. A sundial has two main parts: a flat plate marked with hours, and an upright piece called a gnomon.

As Earth turns, the Sun appears to cross the sky, and the gnomon's shadow moves across the plate. In the early morning the shadow is long and points west. At midday it is at its shortest. By evening it stretches long again, toward the east.

A sundial has clear limits. It is useless at night and on cloudy days. Even so, a well-made sundial can be surprisingly accurate, and it never needs winding or batteries.`,
[['What is a gnomon?',['The upright part that casts the shadow','The flat plate with hours','A type of clock battery','The shadow itself'],-0.2,'key details','The gnomon is the upright piece whose shadow shows the time.'],
 ['When is the shadow shortest?',['At midday','Early in the morning','In the evening','At night'],-0.1,'key details','At midday the shadow is at its shortest.'],
 ['Why does the shadow move during the day?',['Earth turns, so the Sun appears to cross the sky','The gnomon spins','The plate is moved by hand','Clouds push the shadow'],0.3,'cause and effect','As Earth turns, the Sun\'s position in the sky changes and so does the shadow.'],
 ['What is the purpose of the last paragraph?',['To describe both the weaknesses and the strengths of a sundial','To explain how to build a sundial','To tell who invented the sundial','To compare sundials with telephones'],0.7,'text structure','It gives the limits first and then two advantages.']]);

P('I07','R2',4,'A','Living Cities of the Red Sea',
`A coral reef may look like a garden of colourful rocks, but it is built by animals. Each coral is made of tiny creatures called polyps. A polyp takes minerals from seawater and builds a hard limestone cup around its soft body. Over hundreds of years, millions of these cups form a reef.

Inside each polyp live tiny algae. The algae make food from sunlight and share it with the coral. They also give coral its colour.

When the sea becomes too warm, corals push the algae out and turn white. This is called bleaching, and a bleached coral may starve. Scientists are studying corals in the northern Red Sea because they seem to survive heat better than most.`,
[['What are coral reefs built by?',['Tiny animals called polyps','Colourful rocks','Sea plants','Fish'],-0.2,'key details','Each coral is made of tiny animals called polyps that build limestone cups.'],
 ['How do the algae help the coral?',['They make food from sunlight and share it','They build the limestone cups','They cool the water','They chase away fish'],0.1,'key details','The algae make food and share it with the coral.'],
 ['What causes coral bleaching?',['The sea becoming too warm','Too many fish','Too little salt','Strong waves'],0,'cause and effect','When the sea is too warm, corals push out the algae and turn white.'],
 ['Why are scientists interested in corals from the northern Red Sea?',['They seem to cope with heat better than most corals','They are the largest corals','They have no algae','They grow on land'],0.5,'inference','Corals that survive heat might help scientists understand how reefs could survive warming seas.']]);

P('I08','R2',5,'A','Eyes and Ears in Orbit',
`Thousands of satellites circle Earth, and you probably use several every day without noticing. Weather satellites photograph clouds so forecasters can warn people about storms. Communication satellites pass television pictures and telephone calls from one side of the planet to the other.

Navigation satellites do something cleverer. Each one constantly broadcasts its position and the exact time. A phone that receives signals from at least four of them can calculate where it is, often to within a few metres.

Some satellites orbit about 36,000 kilometres above the equator. At that height they circle exactly as fast as Earth spins, so from the ground they appear to hang motionless in the sky. That is why a satellite dish can stay pointed in one direction.`,
[['What do navigation satellites constantly broadcast?',['Their position and the exact time','Television pictures','Photographs of clouds','Telephone calls'],0,'key details','Each navigation satellite broadcasts its position and the exact time.'],
 ['Why can a satellite dish stay pointed in one direction?',['Some satellites appear to stay still in the sky','Satellites are very large','The dish follows the Sun','Signals come from the ground'],0.3,'cause and effect','Satellites at about 36,000 km keep pace with Earth\'s spin, so they seem motionless.'],
 ['How is the first paragraph mainly organised?',['It gives examples of what different satellites do','It tells a story in time order','It argues that satellites are dangerous','It compares satellites with aeroplanes'],0.5,'text structure','It names kinds of satellites and gives the job of each.'],
 ['Which sentence best states the main idea of the passage?',['Different satellites do important everyday jobs','Satellites are very far away','Phones are better than maps','Storms can be dangerous'],0.2,'main idea','Each paragraph describes a useful job that satellites do.']]);

P('I09','R2',5,'A','The Invention That Came from a Walk',
`In 1941, a Swiss engineer named George de Mestral returned from a walk in the hills and found his trousers and his dog's fur covered in burrs, the prickly seed cases of a wild plant. Most people would have picked them off and forgotten them. De Mestral put one under a microscope.

He saw that each burr was covered in hundreds of tiny hooks, which had caught on the loops of his clothing. He wondered whether he could copy the idea with two strips of fabric: one with hooks, one with loops.

It took him years of experiments to make it work. He named his fastener Velcro, from the French words for velvet and hook. Today it holds together shoes, bags and even equipment on spacecraft.`,
[['What did de Mestral see under the microscope?',['Tiny hooks covering the burr','Small seeds inside the burr','Loops of fur','Drops of glue'],-0.1,'key details','Each burr was covered in hundreds of tiny hooks.'],
 ['How was de Mestral different from "most people"?',['He was curious enough to investigate the burrs','He did not own a dog','He disliked walking','He threw the burrs away at once'],0.3,'compare and contrast','Most people would forget the burrs, but he examined one closely.'],
 ['What can readers infer from the fact that the work took "years of experiments"?',['Turning an idea into a working invention can be difficult','The idea was a bad one','De Mestral was not an engineer','Burrs are hard to find'],0.6,'inference','A good idea still needed long, patient testing before it worked.'],
 ['Why did the author most likely write this passage?',['To show how observing nature led to a useful invention','To teach readers how to remove burrs','To advertise a brand of shoes','To describe the hills of Switzerland'],0.4,'author\'s purpose','The passage follows the idea from a walk in nature to a finished invention.']]);

P('I10','R2',5,'A','Fresh Water from the Sea',
`Seawater covers most of our planet, yet people cannot drink it. In countries with few rivers and little rain, engineers have learned to remove the salt, a process called desalination. Saudi Arabia is one of the largest producers of desalinated water in the world.

The most common method is reverse osmosis. Powerful pumps force seawater against a membrane, a thin sheet with holes so small that water molecules can squeeze through while salt is left behind.

The process solves one problem but creates others. The pumps use a great deal of energy, and the leftover water, called brine, is far saltier than the sea. If brine is returned carelessly, it can harm marine life. Engineers are therefore working on plants powered by sunlight and on safer ways to handle brine.`,
[['What does a membrane do in reverse osmosis?',['It lets water through but holds back salt','It heats the seawater','It adds minerals to the water','It stores the brine'],0,'key details','Water molecules squeeze through the tiny holes while salt is left behind.'],
 ['Which problem caused by desalination is described in the passage?',['It uses a great deal of energy','It makes rivers dry up','It causes less rain to fall','It makes seawater disappear'],0.1,'key details','The pumps use a great deal of energy, and the brine can harm sea life.'],
 ['How is the last paragraph organised?',['It describes problems and then possible solutions','It lists events in time order','It compares two countries','It gives steps for building a pump'],0.6,'text structure','It names the problems, then says what engineers are doing about them.'],
 ['Which statement would the author most likely agree with?',['Desalination is valuable but must be made cleaner','Desalination should be stopped','Seawater is safe to drink','Brine is good for sea animals'],0.8,'author\'s point of view','The author presents both its importance and the need to solve its problems.']]);

/* practice pool passages (never used in formal assessments) */
P('PL1','R1',3,'P','The Paper Boat',
`After the rain, a stream ran along the edge of the street. Dana folded a sheet of paper into a boat and set it on the water. It sailed bravely for three seconds and then tipped over.

"The sail is too tall," said her friend Faris. Dana folded it lower. This time the boat floated, but it filled with water and sank.

Dana thought. Then she rubbed a candle all over the paper. The waxy boat sailed past the bakery, past the bus stop, and out of sight. "Goodbye, captain!" she called.`,
[['Why does the first boat tip over?',['Its sail is too tall','It is too heavy','The stream is too fast','Faris pushes it'],-0.3,'cause and effect','Faris points out that the sail is too tall.'],
 ['Why does Dana rub a candle on the paper?',['Wax keeps the water out','To make the boat heavier','To make it brighter','To make it smell nice'],0.2,'inference','The second boat sank because it filled with water, and wax stops paper from soaking.'],
 ['Which word best describes Dana?',['Persistent','Selfish','Timid','Bored'],0.5,'character traits','She keeps improving the boat until it works.'],
 ['The boat "sailed bravely." What does this tell the reader?',['The author describes the boat as if it had feelings','The boat was made of metal','Dana was afraid','The stream was dangerous'],0.7,'figurative language','Giving human qualities to an object is called personification.']]);

P('PL2','R1',4,'P','The Honest Trade',
`A merchant bought a sack of saffron in the market and paid for it with gold. At home, he found a silver ring at the bottom of the sack. "I paid for saffron," he thought, "not for silver."

He walked back and offered the ring to the seller. The seller shook his head. "I sold you the sack and everything in it. The ring is yours."

Neither man would take it. At last they asked a judge, who laughed. "I have listened to people fight to take what is not theirs. Never to give it back!" He told them to sell the ring and plant palm trees by the road with the money, so that every traveller could share the shade.`,
[['What does the merchant find in the sack?',['A silver ring','A gold coin','A second sack','A letter'],-0.4,'key details','He found a silver ring at the bottom.'],
 ['Why does the seller refuse to take the ring?',['He believes he sold everything in the sack','He does not like silver','He thinks the ring is fake','He is angry with the merchant'],0.1,'character motivation','He says he sold the sack and everything in it.'],
 ['Why does the judge laugh?',['It is unusual for two people to argue about giving something away','The ring is very small','The men are wearing funny clothes','He does not understand the problem'],0.5,'inference','He normally sees people fighting to take things, not to return them.'],
 ['What is the theme of the story?',['Honesty can benefit a whole community','Silver is worth more than saffron','Judges are always wise','Never buy things in a market'],0.6,'theme','Because both men are honest, everyone gains the shade of the palms.']]);

P('PI1','R2',3,'P','When the Sky Turns Orange',
`A sandstorm begins when strong wind blows across dry, loose ground. The wind lifts grains of sand and even finer dust into the air. A big storm can look like a brown wall rolling toward a city.

Inside a sandstorm it is hard to see and hard to breathe. Drivers slow down or stop. Airports may close, and people stay indoors with the windows shut.

Plants help to prevent sandstorms. Their roots hold the soil, and their leaves slow the wind. That is one reason many countries are planting long lines of trees along the edges of deserts.`,
[['What starts a sandstorm?',['Strong wind blowing over dry, loose ground','Heavy rain','An earthquake','Very cold air'],-0.3,'cause and effect','Strong wind lifts sand and dust from dry ground.'],
 ['What is the second paragraph mostly about?',['How sandstorms affect people','How to plant trees','Where deserts are found','What sand is made of'],0.3,'main idea','It describes what happens to drivers, airports and people at home.'],
 ['How do plants help prevent sandstorms?',['Roots hold the soil and leaves slow the wind','They make rain fall','They soak up sand','They block the Sun'],0.1,'key details','Roots hold soil in place, and leaves slow the wind.'],
 ['The storm looks like "a brown wall rolling toward a city." What does the author want readers to understand?',['How large and solid the storm appears','That the city has brown walls','That the storm is made of bricks','That the storm is slow'],0.5,'author\'s craft','Comparing it to a wall shows its size and how thick it looks.']]);

P('PI2','R2',4,'P','Electricity from Sunlight',
`A solar panel is made of many thin cells, usually cut from silicon, the main ingredient of sand. When sunlight strikes a cell, it knocks tiny particles called electrons loose. The moving electrons form an electric current.

The current from a panel flows in one direction only. Homes use a different kind of current, so a box called an inverter changes the electricity into a form that lights and machines can use.

Solar panels make no smoke and no noise. They do, however, produce less power on cloudy days and none at night, so many systems store extra energy in batteries for later.`,
[['What happens when sunlight strikes a solar cell?',['Electrons are knocked loose and form a current','The cell melts','Sand is turned into glass','The inverter switches off'],0,'cause and effect','Sunlight knocks electrons loose, and their movement is an electric current.'],
 ['What is the job of the inverter?',['To change the electricity into a form homes can use','To store energy for the night','To clean the panels','To follow the Sun'],0.2,'key details','It changes the panel\'s current into the kind used in homes.'],
 ['Why do many solar systems include batteries?',['To store energy for cloudy days and night','To make the panels heavier','To make the electricity louder','To heat the silicon'],0.3,'inference','Panels make less or no power at those times, so stored energy fills the gap.'],
 ['How is the last paragraph organised?',['Advantages, then a limitation and how it is handled','Steps in a process','A story with a beginning and an end','Questions and answers'],0.7,'text structure','It names benefits, then a weakness and the battery solution.']]);

/* standalone vocabulary — assessment pool */
V('V01',2,'A','Which word means the opposite of "tiny"?',['huge','small','little','short'],-0.4,'antonyms','Tiny means very small, so the opposite is huge.');
V('V02',2,'A','Which word means almost the same as "glad"?',['happy','angry','sleepy','hungry'],-0.5,'synonyms','Glad and happy both describe feeling pleased.');
V('V03',2,'A','Mona was "unhappy" when the game ended. What does the prefix un- do to the word happy?',['It makes it mean "not happy"','It makes it mean "very happy"','It makes it mean "happy again"','It does not change the meaning'],0.1,'prefixes','The prefix un- means not.');
V('V04',2,'A','The puppy was so "sleepy" that it yawned and closed its eyes. What does sleepy mean?',['Ready to sleep','Full of energy','Very hungry','Lost'],-0.6,'context clues','Yawning and closing its eyes are clues that it was ready to sleep.');
V('V05',2,'A','Which word is a compound word, made of two smaller words?',['sunlight','sunny','shining','sunniest'],0,'compound words','Sunlight is made of the two words sun and light.');
V('V06',3,'A','The trail was "narrow," so the hikers had to walk in a single line. What does narrow mean?',['Not wide','Very long','Steep','Muddy'],-0.3,'context clues','If they must walk in a single line, the trail is not wide.');
V('V07',3,'A','Which word means almost the same as "enormous"?',['gigantic','ordinary','narrow','ancient'],-0.1,'synonyms','Enormous and gigantic both mean very large.');
V('V08',3,'A','A "careless" worker is one who works...',['without care','with great care','carefully again','before caring'],0,'suffixes','The suffix -less means without.');
V('V09',3,'A','She had to "rewrite" the letter. What does rewrite mean?',['Write again','Write badly','Write before','Stop writing'],-0.2,'prefixes','The prefix re- means again.');
V('V10',3,'A','In which sentence does "bat" mean an animal?',['A bat flew out of the cave at dusk.','He swung the bat and hit the ball.','It was her turn to bat.','The bat was made of wood.'],0.1,'multiple-meaning words','Only an animal can fly out of a cave.');
V('V11',3,'A','The desert was "scorching" at noon, so the travellers rested in the shade. What does scorching mean?',['Extremely hot','Very windy','Quite dark','Slightly cool'],0.2,'context clues','They needed shade at noon, so it was extremely hot.');
V('V12',3,'A','Which word means the opposite of "ancient"?',['modern','old','broken','famous'],0.3,'antonyms','Ancient means very old; modern means new or of the present time.');
V('V13',3,'A','Which word best completes the sentence? "The scientist looked through the ___ to see the tiny cells."',['microscope','telescope','thermometer','compass'],0.4,'domain vocabulary','A microscope makes very small things look bigger.');
V('V14',4,'A','A "preview" of a film is something you see...',['before the film','after the film','instead of the film','during the film'],-0.2,'prefixes','The prefix pre- means before.');
V('V15',4,'A','The engineer was "cautious" and tested the bridge three times before anyone crossed. What does cautious mean?',['Careful to avoid danger','In a great hurry','Proud','Forgetful'],0,'context clues','Testing three times shows great care about safety.');
V('V16',4,'A','Which word has nearly the same meaning as "fragile"?',['delicate','sturdy','flexible','enormous'],0.2,'synonyms','Fragile and delicate both describe things that break easily.');
V('V17',4,'A','The root "aqua" in aquarium and aquatic means...',['water','air','earth','light'],0.3,'roots','Aqua comes from the Latin word for water.');
V('V18',4,'A','"Her explanation was as clear as glass." What does this mean?',['It was very easy to understand','It was easy to break','It was cold','It was invisible'],0.3,'figurative language','Clear glass is easy to see through, and a clear explanation is easy to understand.');
V('V19',4,'A','Which word is the best antonym for "scarce"?',['plentiful','rare','frightening','expensive'],0.5,'antonyms','Scarce means in short supply; plentiful means there is a lot.');
V('V20',4,'A','Which word best completes the sentence? "After weeks without rain, the farmers faced a serious ___."',['drought','flood','harvest','orchard'],0.2,'domain vocabulary','A drought is a long period without rain.');
V('V21',4,'A','Which word shows the strongest feeling?',['furious','annoyed','bothered','upset'],0.6,'shades of meaning','Furious means extremely angry, which is stronger than the others.');
V('V22',5,'A','The suffix "-ology" in biology and geology means...',['the study of','without','full of','a small one'],0,'roots','Biology is the study of living things; geology is the study of Earth.');
V('V23',5,'A','The committee reached a "unanimous" decision; not one member disagreed. What does unanimous mean?',['Agreed by everyone','Made in secret','Decided quickly','Unpopular'],0.2,'context clues','If nobody disagreed, everyone agreed.');
V('V24',5,'A','Which word is closest in meaning to "reluctant"?',['unwilling','eager','careless','confident'],0.3,'synonyms','A reluctant person does not want to do something.');
V('V25',5,'A','A spacecraft that is "unmanned" has...',['no people on board','many engines','no fuel','a single pilot'],0.1,'word parts','Un- means not, so an unmanned craft carries no crew.');
V('V26',5,'A','"The news spread like wildfire." What does this expression mean?',['The news spread very quickly','The news was dangerous','The news was about a fire','The news was false'],0.2,'figurative language','Wildfire moves fast, so the comparison shows speed.');
V('V27',5,'A','The inventor was "persistent"; after forty failed attempts she built a forty-first model. What does persistent mean?',['Refusing to give up','Easily discouraged','Extremely lucky','Very wealthy'],0.3,'context clues','Continuing after forty failures shows she would not give up.');
V('V28',5,'A','The root "port" in transport, portable and import means...',['to carry','to see','to write','to break'],0.5,'roots','Port comes from a Latin word meaning to carry.');
V('V29',5,'A','Which sentence uses the word "current" to mean a flow of water?',['The current pulled the raft downstream.','She reads about current events.','His current address is in Riyadh.','The current champion lost.'],0.4,'multiple-meaning words','Only a flow of water can pull a raft.');
V('V30',5,'A','The desert seemed "desolate": no trees, no birds, no sign of people for miles. What does desolate mean?',['Empty and lifeless','Crowded','Beautiful','Dangerous'],0.7,'context clues','The list of what is missing shows the place is empty.');
V('V31',5,'A','Which word best completes the analogy? "Author is to book as architect is to ___."',['building','pencil','reader','city'],0.8,'word relationships','An author creates a book; an architect designs a building.');
V('V32',5,'A','If something is "inevitable," it...',['is certain to happen','can easily be avoided','happens only once','is hard to see'],1.1,'academic vocabulary','Inevitable means unavoidable.');
/* standalone vocabulary — practice pool */
V('VP01',2,'P','Which word means the opposite of "noisy"?',['quiet','loud','busy','fast'],-0.4,'antonyms','Noisy means making a lot of sound; quiet is the opposite.');
V('VP02',2,'P','The soup was "chilly," so Dad warmed it up. What does chilly mean?',['A little cold','Very spicy','Too sweet','Thick'],-0.2,'context clues','It had to be warmed, so it was cold.');
V('VP03',3,'P','Which word means almost the same as "rapid"?',['quick','slow','calm','late'],-0.2,'synonyms','Rapid and quick both mean fast.');
V('VP04',3,'P','A "hopeful" person is...',['full of hope','without hope','hoping again','against hope'],-0.1,'suffixes','The suffix -ful means full of.');
V('VP05',3,'P','To "disagree" means to...',['not agree','agree again','agree fully','agree before'],0,'prefixes','The prefix dis- means not.');
V('VP06',3,'P','The seeds were "scattered" by the wind and landed all over the field. What does scattered mean?',['Spread in many directions','Collected in a pile','Buried deeply','Eaten'],0.2,'context clues','Landing all over the field shows they were spread widely.');
V('VP07',4,'P','Which word has nearly the same meaning as "ancient"?',['very old','modern','enormous','broken'],0,'synonyms','Ancient means very old.');
V('VP08',4,'P','The root "tele" in telephone and telescope means...',['far','small','sound','fast'],0.4,'roots','Tele means far: a telescope sees far, a telephone carries sound far.');
V('VP09',4,'P','In which sentence does "light" mean not heavy?',['The empty box was light.','Please switch on the light.','The room was full of light.','A light shone in the window.'],0.2,'multiple-meaning words','An empty box is not heavy.');
V('VP10',4,'P','"He is a walking dictionary." What does this mean?',['He knows a great many words','He carries a dictionary','He walks very slowly','He sells books'],0.4,'figurative language','It is a metaphor for someone with a large vocabulary.');
V('VP11',5,'P','Which word is closest in meaning to "abundant"?',['plentiful','scarce','hidden','costly'],0.2,'synonyms','Abundant means existing in large amounts.');
V('VP12',5,'P','The mountain path was "treacherous," with loose stones and sudden drops. What does treacherous mean?',['Dangerous','Beautiful','Crowded','Flat'],0.4,'context clues','Loose stones and sudden drops make a path dangerous.');
V('VP13',5,'P','The prefix "inter-" in international means...',['between','within','against','under'],0.5,'prefixes','International means between nations.');
V('VP14',5,'P','Which word shows the weakest feeling?',['pleased','delighted','thrilled','overjoyed'],0.6,'shades of meaning','Pleased is the mildest of the four.');

/* ---------- MATHEMATICS ---------- */
// Each template makes a family of original items. Variants 0-5 form the assessment pool, 6-7 the practice pool.
const A_VARIANTS=6,P_VARIANTS=2;
const ri=(r,a,b)=>a+Math.floor(r()*(b-a+1));
const pk=(r,arr)=>arr[Math.floor(r()*arr.length)];
const fmtN=n=>{const s=String(Math.round(n*1000)/1000);const p=s.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');return p.join('.')};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const fr=(n,d)=>{const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):n+'/'+d};
// build a multiple-choice option list: correct first, then three distinct wrong answers
function mc(ans,wrongs,unit){const u=unit?(' '+unit):'';const f=x=>typeof x==='number'?fmtN(x)+u:String(x);const A=f(ans);const out=[A];for(const w of wrongs){const s=f(w);if(!out.includes(s)&&out.length<4&&!(typeof w==='number'&&w<0&&typeof ans==='number'&&ans>=0))out.push(s)}
  let k=1;while(out.length<4&&typeof ans==='number'){for(const c of [ans+k,ans-k,ans+10*k,ans*2+k]){const s=f(c);if(c>=0&&!out.includes(s)&&out.length<4)out.push(s)}k++}return out}
const NAMES=['Ali','Sara','Omar','Lina','Yusuf','Mariam','Khalid','Noor','Tariq','Huda','Faris','Reem'];
const T=[];
// tp(id, domain, grade, bOffset, competency, fn(r,k) -> {stem, opts | ans(number, numeric entry), expl, viz?})
function tp(id,dom,g,bo,comp,fn){T.push({id,dom,g,bo,comp,fn})}

/* M1 — operations & algebraic thinking */
tp('m1add','M1',2,-0.2,'addition and subtraction word problems',r=>{const a=ri(r,23,58),b=ri(r,14,39),n=pk(r,NAMES);return{stem:`${n} has ${a} stickers and gets ${b} more. How many stickers does ${n} have now?`,opts:mc(a+b,[a+b-10,a+b+10,a-b,a+b+1]),expl:`${a} + ${b} = ${a+b}.`}});
tp('m1miss','M1',2,0.2,'unknown addend',r=>{const a=ri(r,12,45),x=ri(r,13,38);return{stem:`What number makes this true?\n${a} + □ = ${a+x}`,ans:x,expl:`${a+x} − ${a} = ${x}.`}});
tp('m1groups','M1',3,-0.3,'multiplication as equal groups',r=>{const a=ri(r,3,9),b=ri(r,4,9),o=pk(r,[['boxes','pencils'],['trays','cupcakes'],['bags','marbles'],['shelves','books']]);return{stem:`There are ${a} ${o[0]} with ${b} ${o[1]} in each. How many ${o[1]} are there altogether?`,opts:mc(a*b,[a+b,a*b+b,a*b-a,a*(b+1)]),expl:`${a} groups of ${b} is ${a} × ${b} = ${a*b}.`}});
tp('m1share','M1',3,0,'division as equal sharing',r=>{const d=ri(r,3,9),q=ri(r,4,9),n=pk(r,NAMES);return{stem:`${n} shares ${d*q} dates equally among ${d} friends. How many dates does each friend get?`,ans:q,expl:`${d*q} ÷ ${d} = ${q}.`}});
tp('m1factor','M1',3,0.2,'unknown factor',r=>{const a=ri(r,3,9),x=ri(r,4,9);return{stem:`What number makes this true?\n${a} × □ = ${a*x}`,ans:x,expl:`${a*x} ÷ ${a} = ${x}.`}});
tp('m1pattern','M1',3,0.1,'number patterns',r=>{const s=ri(r,3,20),d=ri(r,3,9);const seq=[0,1,2,3].map(i=>s+i*d);return{stem:`What is the next number in the pattern?\n${seq.join(', ')}, ...`,opts:mc(s+4*d,[s+4*d+1,s+3*d+1,s+5*d,s+4*d-2]),expl:`Each number is ${d} more than the one before: ${seq[3]} + ${d} = ${s+4*d}.`}});
tp('m1two','M1',3,0.7,'two-step word problems',r=>{const p=ri(r,4,8),c=ri(r,6,9),g=ri(r,5,19),n=pk(r,NAMES);return{stem:`${n} buys ${p} packs of ${c} cards and then gives away ${g} cards. How many cards does ${n} have left?`,opts:mc(p*c-g,[p*c+g,p*c,p+c-g>0?p+c+g:p*c-g+10,p*c-g-p]),expl:`${p} × ${c} = ${p*c}, then ${p*c} − ${g} = ${p*c-g}.`}});
tp('m1compare','M1',4,-0.1,'multiplicative comparison',r=>{const k=ri(r,3,6),a=ri(r,6,14),n=pk(r,NAMES),m=pk(r,NAMES.filter(x=>x!==n));return{stem:`${n} read ${a} pages. ${m} read ${k} times as many pages as ${n}. How many pages did ${m} read?`,opts:mc(a*k,[a+k,a*k-a,a*(k+1),a*k+k]),expl:`${k} times as many as ${a} is ${k} × ${a} = ${a*k}.`}});
tp('m1rem','M1',4,0.4,'interpreting remainders',r=>{const s=ri(r,4,8),q=ri(r,5,9),rem=ri(r,1,s-1),t=s*q+rem;return{stem:`${t} students are going on a trip. Each minibus holds ${s} students. What is the smallest number of minibuses needed?`,opts:mc(q+1,[q,rem,q+2,q-1]),expl:`${t} ÷ ${s} = ${q} remainder ${rem}. The ${rem} extra student${rem>1?'s':''} need one more bus, so ${q+1}.`}});
tp('m1fact','M1',4,0.3,'factors and multiples',(r,k)=>{const n=[24,36,30,48,40,42,54,60][k%8];const fs=[];for(let i=2;i<n;i++)if(n%i===0)fs.push(i);const c=fs[Math.floor(r()*fs.length)];const non=[];for(let i=4;i<n&&non.length<8;i++)if(n%i!==0)non.push(i);const w=shuffled(non,r).slice(0,3);return{stem:`Which number is a factor of ${n}?`,opts:mc(c,w),expl:`${n} ÷ ${c} = ${n/c} with no remainder, so ${c} is a factor.`}});
tp('m1tank','M1',5,0.3,'part-whole reasoning with multiples',r=>{const k=ri(r,2,5),b=ri(r,6,15),T2=b*(k+1);return{stem:`Tank A holds ${k} times as much water as Tank B. Together they hold ${T2} litres. How many litres are in Tank B?`,opts:mc(b,[T2/k===b?b+2:Math.round(T2/k),b*k,T2-b>0&&T2-b!==b*k?T2-b:b+3,b+1],'litres'),expl:`Tank B is 1 part and Tank A is ${k} parts: ${k+1} parts = ${T2}, so 1 part = ${b}.`}});
tp('m1order','M1',5,0,'order of operations',r=>{const a=ri(r,3,9),b=ri(r,2,6),c=ri(r,2,5),d=ri(r,2,9);return{stem:`What is the value of ${d} + ${a} × (${b} + ${c})?`,opts:mc(d+a*(b+c),[(d+a)*(b+c),d+a*b+c,d+a+b+c,a*(b+c)]),expl:`Brackets first: ${b} + ${c} = ${b+c}. Then ${a} × ${b+c} = ${a*(b+c)}. Then add ${d}: ${d+a*(b+c)}.`}});
tp('m1eval','M1',6,-0.2,'evaluating expressions',r=>{const a=ri(r,2,7),b=ri(r,2,12),x=ri(r,3,9);return{stem:`What is the value of ${a}n + ${b} when n = ${x}?`,ans:a*x+b,expl:`${a} × ${x} + ${b} = ${a*x+b}.`}});
tp('m1eq1','M1',6,0.1,'one-step equations',r=>{const a=ri(r,3,9),x=ri(r,6,15);return{stem:`Solve for x:\n${a}x = ${a*x}`,ans:x,expl:`Divide both sides by ${a}: x = ${x}.`}});
tp('m1eq2','M1',7,-0.1,'two-step equations',r=>{const a=ri(r,2,7),x=ri(r,3,12),b=ri(r,3,15);return{stem:`Solve for x:\n${a}x + ${b} = ${a*x+b}`,opts:mc(x,[x+b,Math.round((a*x+2*b)/a)===x?x+2:Math.round((a*x+2*b)/a),a*x,x-1]),expl:`Subtract ${b}: ${a}x = ${a*x}. Divide by ${a}: x = ${x}.`}});
tp('m1nth','M1',7,0.3,'arithmetic sequences',r=>{const s=ri(r,2,9),d=ri(r,3,7),n=pk(r,[10,12,15,20]);return{stem:`A pattern starts ${s}, ${s+d}, ${s+2*d}, ${s+3*d}, ... and keeps adding ${d}. What is the ${n}th number in the pattern?`,opts:mc(s+(n-1)*d,[s+n*d,n*d,s+(n-2)*d,(s+d)*n]),expl:`The ${n}th term is ${s} + ${n-1} × ${d} = ${s+(n-1)*d}.`}});
tp('m1slope','M1',8,0,'linear relationships',r=>{const m=ri(r,2,6),c=ri(r,1,9),x1=ri(r,1,4),x2=x1+ri(r,2,4);return{stem:`A straight line passes through the points (${x1}, ${m*x1+c}) and (${x2}, ${m*x2+c}). What is the slope of the line?`,opts:mc(m,[c,m+1,m*x2+c-(m*x1+c),fr(1,m)]),expl:`Slope = change in y ÷ change in x = ${m*(x2-x1)} ÷ ${x2-x1} = ${m}.`}});
tp('m1ineq','M1',7,0.6,'inequalities',r=>{const a=ri(r,2,6),x=ri(r,4,10),b=ri(r,2,9);return{stem:`What is the largest whole number x for which ${a}x + ${b} < ${a*x+b+ri(r,1,a-1)} is true?`,opts:mc(x,[x+1,x-1,a*x,x+b]),expl:`Trying values shows x = ${x} works and x = ${x+1} does not.`}});

/* M2 — number & operations */
tp('m2even','M2',2,-0.3,'even and odd numbers',(r,k)=>{const ev=k%2===0;const good=ev?ri(r,11,48)*2:ri(r,11,48)*2+1;const w=[1,2,3].map(()=>ev?ri(r,11,48)*2+1:ri(r,11,48)*2);return{stem:`Which number is ${ev?'even':'odd'}?`,opts:mc(good,w),expl:`${good} ends in ${good%10}, so it is ${ev?'even':'odd'}.`}});
tp('m2place','M2',2,0.2,'place value',r=>{const h=ri(r,1,9),t=ri(r,1,9),o=ri(r,0,9);const n=h*100+t*10+o;return{stem:`In the number ${n}, what is the value of the digit ${t} in the tens place?`,opts:mc(t*10,[t,t*100,h*10===t*10?h*10+5:h*10,o+10]),expl:`The digit ${t} is in the tens place, so it is worth ${t*10}.`}});
tp('m2round','M2',3,-0.3,'rounding',(r,k)=>{const to=k%2?100:10;let n=to===10?ri(r,121,989):ri(r,1210,8890);if(n%to===0)n+=to===10?3:37;const a=Math.round(n/to)*to;return{stem:`Round ${fmtN(n)} to the nearest ${to}.`,opts:mc(a,[a===Math.floor(n/to)*to?a+to:a-to,a+2*to,Math.round(n/(to*10))*to*10===a?a-2*to:Math.round(n/(to*10))*to*10]),expl:`${fmtN(n)} is between ${fmtN(Math.floor(n/to)*to)} and ${fmtN(Math.floor(n/to)*to+to)} and is closer to ${fmtN(a)}.`}});
tp('m2add3','M2',3,-0.1,'adding within 1,000',r=>{const a=ri(r,236,589),b=ri(r,145,389);return{stem:`${a} + ${b} = ?`,ans:a+b,expl:`${a} + ${b} = ${a+b}.`}});
tp('m2sub3','M2',3,0.2,'subtracting within 1,000',r=>{const a=ri(r,502,930),b=ri(r,167,489);return{stem:`${a} − ${b} = ?`,ans:a-b,expl:`${a} − ${b} = ${a-b}.`}});
tp('m2fgrid','M2',3,-0.2,'fractions as parts of a whole',r=>{const d=pk(r,[6,8,10,12]),n=ri(r,2,d-2);return{stem:`${n} of ${d} equal garden sections are planted. What fraction of the garden is planted?`,viz:{t:'grid',n,d},opts:mc(n+'/'+d,[(d-n===n?n+1:d-n)+'/'+d,n+'/'+(d-n===n?d+1:d-n),d+'/'+n]),expl:`${n} parts out of ${d} equal parts is ${n}/${d}.`}});
tp('m2fcomp','M2',3,0.4,'comparing fractions',(r,k)=>{if(k%2===0){const d=pk(r,[6,8,10,12]);const ns=shuffled([1,2,3,4,5].filter(x=>x<d),r).slice(0,4).sort((a,b)=>b-a);return{stem:`Which fraction is the greatest?`,opts:ns.map(n=>n+'/'+d),expl:`With the same denominator, the largest numerator gives the greatest fraction: ${ns[0]}/${d}.`}}const ds=shuffled([2,3,4,6,8,10],r).slice(0,4).sort((a,b)=>a-b);return{stem:`Which fraction is the greatest?`,opts:ds.map(d=>'1/'+d),expl:`With the same numerator, the smallest denominator gives the biggest pieces: 1/${ds[0]}.`}});
tp('m2equiv','M2',4,0,'equivalent fractions',r=>{const b=pk(r,[[1,2],[1,3],[2,3],[3,4],[2,5],[3,5]]),k=ri(r,2,5);const n=b[0]*k,d=b[1]*k;return{stem:`Which fraction is equivalent to ${b[0]}/${b[1]}?`,opts:mc(n+'/'+d,[(n+1)+'/'+d,n+'/'+(d+1),(b[0]+k)+'/'+(b[1]+k),n+'/'+(d+2),(n+2)+'/'+d]),expl:`Multiply the numerator and the denominator by ${k}: ${n}/${d}.`}});
tp('m2mult','M2',4,0.3,'multi-digit multiplication',r=>{const a=ri(r,13,47),b=ri(r,12,36);return{stem:`${a} × ${b} = ?`,ans:a*b,expl:`${a} × ${b} = ${a} × ${Math.floor(b/10)*10} + ${a} × ${b%10} = ${a*Math.floor(b/10)*10} + ${a*(b%10)} = ${a*b}.`}});
tp('m2div','M2',4,0.5,'division of multi-digit numbers',r=>{const d=ri(r,4,9),q=ri(r,23,96);return{stem:`${d*q} ÷ ${d} = ?`,ans:q,expl:`${d} × ${q} = ${d*q}, so the answer is ${q}.`}});
tp('m2dec','M2',4,0.2,'comparing decimals',r=>{const w=ri(r,1,8);const set=shuffled([w+0.5,w+0.45,w+0.09,w+0.38],r);const mx=Math.max(...set);return{stem:`Which decimal is the greatest?`,opts:[mx,...set.filter(x=>x!==mx)].map(x=>x.toFixed(2).replace(/0$/,'')),expl:`Compare tenths first: ${mx} has the most tenths.`}});
tp('m2fadd','M2',5,0,'adding fractions with unlike denominators',r=>{const p=pk(r,[[2,3],[2,5],[3,4],[3,5],[4,5],[2,7]]);const [d1,d2]=p;const n=d1+d2,d=d1*d2;return{stem:`1/${d1} + 1/${d2} = ?`,opts:mc(fr(n,d),['2/'+(d1+d2),'1/'+d,'2/'+d]),expl:`Use the common denominator ${d}: ${d2}/${d} + ${d1}/${d} = ${fr(n,d)}.`}});
tp('m2decadd','M2',5,-0.2,'adding and subtracting decimals',r=>{const a=ri(r,125,689)/100,b=ri(r,13,95)/10;const s=Math.round((a+b)*100)/100;return{stem:`${a.toFixed(2)} + ${b.toFixed(1)} = ?`,ans:s,expl:`Line up the decimal points: ${a.toFixed(2)} + ${b.toFixed(2)} = ${s.toFixed(2)}.`}});
tp('m2fwhole','M2',5,0.2,'fraction of a whole number',r=>{const d=pk(r,[3,4,5,6,8]),n=ri(r,2,d-1),w=d*ri(r,3,9);return{stem:`What is ${n}/${d} of ${w}?`,opts:mc(w/d*n,[w/d,w-n,w/d*n+d===w?w/d*n+1:w/d*n+d,w*n]),expl:`${w} ÷ ${d} = ${w/d}, and ${w/d} × ${n} = ${w/d*n}.`}});
tp('m2pct','M2',6,0,'percentages',r=>{const p=pk(r,[10,20,25,40,50,75]),w=pk(r,[40,60,80,120,160,200,240]);return{stem:`What is ${p}% of ${w}?`,ans:w*p/100,expl:`${p}% = ${p}/100, and ${w} × ${p} ÷ 100 = ${w*p/100}.`}});
tp('m2rate','M2',6,0.2,'unit rates',r=>{const u=ri(r,3,9),a=ri(r,3,6),b=ri(r,7,12);return{stem:`${a} notebooks cost ${a*u} riyals. At the same price, how much do ${b} notebooks cost?`,opts:mc(b*u,[a*u+b,b*u+u,(a*u)*b,a*u+(b-a)],'riyals'),expl:`One notebook costs ${a*u} ÷ ${a} = ${u} riyals, so ${b} cost ${b} × ${u} = ${b*u} riyals.`}});
tp('m2int','M2',7,-0.3,'operations with integers',r=>{const a=ri(r,3,12),b=ri(r,13,25);return{stem:`${a} − ${b} = ?`,opts:mc('−'+(b-a),[String(b-a),'−'+(a+b),String(a+b)]),expl:`${b} is ${b-a} more than ${a}, so the answer is ${b-a} below zero: −${b-a}.`}});
tp('m2prop','M2',7,0.1,'proportional reasoning',r=>{const a=ri(r,2,5),b=a+ri(r,1,4),k=ri(r,3,8);return{stem:`A recipe uses ${a} cups of rice for every ${b} cups of water. How many cups of water are needed for ${a*k} cups of rice?`,opts:mc(b*k,[a*k+(b-a),b*k+a,a*k,b+k]),expl:`The rice is multiplied by ${k}, so the water is too: ${b} × ${k} = ${b*k}.`}});
tp('m2exp','M2',6,0.3,'exponents',r=>{const b=pk(r,[2,3,4,5]),e=b===2?ri(r,4,6):ri(r,2,3)+(b===3?1:0);const v=Math.pow(b,e);return{stem:`What is the value of ${b}${'⁰¹²³⁴⁵⁶'[e]}?`,opts:mc(v,[b*e,Math.pow(b,e-1),b+e===v?v+b:Math.pow(e,b)===v?v*b:Math.pow(e,b)]),expl:`${Array(e).fill(b).join(' × ')} = ${v}.`}});
tp('m2sci','M2',8,0.3,'scientific notation',r=>{const m=ri(r,12,98)/10,e=ri(r,3,6);const v=Math.round(m*Math.pow(10,e));return{stem:`Which number is equal to ${m.toFixed(1)} × 10${'⁰¹²³⁴⁵⁶'[e]}?`,opts:mc(fmtN(v),[fmtN(v*10),fmtN(v/10),fmtN(Math.round(m*10)*e)]),expl:`Multiplying by 10${'⁰¹²³⁴⁵⁶'[e]} moves the decimal point ${e} places to the right: ${fmtN(v)}.`}});

/* M3 — measurement & data */
tp('m3money','M3',2,0,'money',r=>{const p=ri(r,12,38),g=pk(r,[50,100].filter(x=>x>p+5)),n=pk(r,NAMES);return{stem:`${n} buys a toy for ${p} riyals and pays with a ${g}-riyal note. How much change does ${n} get?`,opts:mc(g-p,[g-p+10,g-p-10,g+p,g-p+1],'riyals'),expl:`${g} − ${p} = ${g-p} riyals.`}});
tp('m3bar','M3',2,0.3,'reading bar graphs',r=>{const labs=shuffled(['Apples','Dates','Grapes','Melons','Oranges'],r).slice(0,4);const v=shuffled([2,3,4,5,6,7,8,9],r).slice(0,4);const i=0,j=1;const hi=v[i]>v[j]?i:j,lo=hi===i?j:i;return{stem:`The graph shows the favourite fruits of a class. How many more students chose ${labs[hi]} than ${labs[lo]}?`,viz:{t:'bars',labs,v},opts:mc(v[hi]-v[lo],[v[hi]+v[lo],v[hi],v[lo]]),expl:`${labs[hi]}: ${v[hi]}. ${labs[lo]}: ${v[lo]}. ${v[hi]} − ${v[lo]} = ${v[hi]-v[lo]}.`}});
tp('m3time','M3',3,0,'elapsed time',r=>{const h=ri(r,1,9),m=pk(r,[5,10,15,20,25,30,35]),d=pk(r,[25,35,40,45,50]);const t=h*60+m+d;const f=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0');return{stem:`A lesson starts at ${f(h*60+m)} and lasts ${d} minutes. At what time does it end?`,opts:mc(f(t),[f(t+10),f(t-5),f(h*60+d)===f(t)?f(t+60):f(h*60+d),f(t+60)]),expl:`${f(h*60+m)} plus ${d} minutes is ${f(t)}.`}});
tp('m3perim','M3',3,-0.1,'perimeter',r=>{const l=ri(r,6,15),w=ri(r,3,l-1);return{stem:`A rectangular playground is ${l} metres long and ${w} metres wide. What is its perimeter?`,opts:mc(2*(l+w),[l+w,l*w===2*(l+w)?l*w+2:l*w,2*l+w],'m'),expl:`Perimeter = ${l} + ${w} + ${l} + ${w} = ${2*(l+w)} m.`}});
tp('m3area','M3',3,0.1,'area of rectangles',r=>{const l=ri(r,5,12),w=ri(r,3,9);return{stem:`A rug is ${l} metres long and ${w} metres wide. What is its area in square metres?`,ans:l*w,expl:`Area = ${l} × ${w} = ${l*w} square metres.`}});
tp('m3pict','M3',3,0.3,'pictographs with a key',r=>{const key=pk(r,[2,5,10]),a=ri(r,3,7),b=ri(r,2,a-1);return{stem:`In a pictograph, each ★ stands for ${key} books. Class A has ${a} stars and Class B has ${b} stars. How many more books did Class A read than Class B?`,opts:mc((a-b)*key,[a-b,(a+b)*key,a*key]),expl:`Class A: ${a} × ${key} = ${a*key}. Class B: ${b} × ${key} = ${b*key}. Difference: ${(a-b)*key}.`}});
tp('m3mass','M3',3,0.4,'mass and volume problems',r=>{const n=ri(r,4,8),m=pk(r,[250,300,350,400,450]);return{stem:`One bag of flour has a mass of ${m} grams. What is the mass of ${n} bags?`,opts:mc(n*m,[n+m,n*m+m,(n-1)*m,n*m/10],'g'),expl:`${n} × ${m} = ${fmtN(n*m)} g.`}});
tp('m3conv','M3',4,-0.1,'converting units of length',(r,k)=>{if(k%2===0){const m=ri(r,2,9),c=ri(r,5,95);return{stem:`How many centimetres are there in ${m} m ${c} cm?`,ans:m*100+c,expl:`${m} m = ${m*100} cm, and ${m*100} + ${c} = ${m*100+c} cm.`}}const km=ri(r,2,9),mm=pk(r,[250,400,500,750]);return{stem:`How many metres are there in ${km} km ${mm} m?`,ans:km*1000+mm,expl:`${km} km = ${fmtN(km*1000)} m, and ${fmtN(km*1000)} + ${mm} = ${fmtN(km*1000+mm)} m.`}});
tp('m3hours','M3',4,0.1,'converting units of time',r=>{const h=ri(r,2,5),m=pk(r,[10,15,20,25,40,45]);return{stem:`A film lasts ${h} hours ${m} minutes. How many minutes is that?`,opts:mc(h*60+m,[h*100+m,h*60,h+m,(h+1)*60+m]),expl:`${h} × 60 = ${h*60}, and ${h*60} + ${m} = ${h*60+m} minutes.`}});
tp('m3left','M3',4,0.6,'area problems',r=>{const L=ri(r,10,16),W=ri(r,6,9),l=ri(r,3,5),w=ri(r,2,4);return{stem:`A garden measures ${L} metres by ${W} metres. A greenhouse inside it measures ${l} metres by ${w} metres. How much garden area is left?`,opts:mc(L*W-l*w,[L*W,l*w,L*W+l*w,2*(L+W)-2*(l+w)],'m²'),expl:`Garden: ${L} × ${W} = ${L*W}. Greenhouse: ${l} × ${w} = ${l*w}. ${L*W} − ${l*w} = ${L*W-l*w} m².`}});
tp('m3range','M3',4,0.3,'interpreting data sets',r=>{const base=ri(r,8,20);const d=shuffled([0,2,3,5,7,9,12],r).slice(0,5).map(x=>base+x);const mx=Math.max(...d),mn=Math.min(...d);return{stem:`The heights of five plants, in centimetres, are ${d.join(', ')}. What is the difference between the tallest and the shortest plant?`,opts:mc(mx-mn,[mx,mn,mx+mn,mx-mn+2],'cm'),expl:`Tallest ${mx} cm, shortest ${mn} cm: ${mx} − ${mn} = ${mx-mn} cm.`}});
tp('m3vol','M3',5,0,'volume of rectangular prisms',r=>{const l=ri(r,4,9),w=ri(r,3,6),h=ri(r,2,5);return{stem:`A box is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume in cubic centimetres?`,ans:l*w*h,expl:`Volume = ${l} × ${w} × ${h} = ${l*w*h} cubic centimetres.`}});
tp('m3lineplot','M3',5,0.3,'interpreting data sets',r=>{const a=ri(r,2,5),b=ri(r,2,5),c=ri(r,1,4),v=ri(r,2,6);return{stem:`In a survey, ${a} students read ${v} books each, ${b} students read ${v+1} books each, and ${c} students read ${v+2} books each. How many books did they read altogether?`,opts:mc(a*v+b*(v+1)+c*(v+2),[a+b+c,3*v+3,(a+b+c)*v,a*v+b*(v+1)+c*(v+2)+a]),expl:`${a} × ${v} + ${b} × ${v+1} + ${c} × ${v+2} = ${a*v+b*(v+1)+c*(v+2)}.`}});
tp('m3mean','M3',6,-0.1,'mean',r=>{const m=ri(r,6,14);const off=pk(r,[[-3,-1,0,1,3],[-4,-2,1,2,3],[-2,-2,0,1,3],[-5,0,1,1,3]]);const d=shuffled(off.map(o=>m+o),r);return{stem:`What is the mean (average) of these five numbers?\n${d.join(', ')}`,opts:mc(m,[d.slice().sort((a,b)=>a-b)[2]===m?m+1:d.slice().sort((a,b)=>a-b)[2],Math.max(...d)-Math.min(...d),m*5,m+2]),expl:`The total is ${m*5}, and ${m*5} ÷ 5 = ${m}.`}});
tp('m3median','M3',6,0.1,'median',r=>{const b=ri(r,5,15);const s=[b,b+ri(r,1,3),b+ri(r,4,6),b+ri(r,7,9),b+ri(r,12,20)];const d=shuffled(s,r);const mean=Math.round(s.reduce((a,x)=>a+x,0)/5);return{stem:`What is the median of these numbers?\n${d.join(', ')}`,opts:mc(s[2],[d[2]===s[2]?s[3]:d[2],mean===s[2]?s[1]:mean,s[4]-s[0]]),expl:`In order: ${s.join(', ')}. The middle number is ${s[2]}.`}});
tp('m3speed','M3',6,0.4,'rates in measurement',r=>{const v=pk(r,[40,50,60,80,90]),h=pk(r,[1.5,2.5,3,3.5]);return{stem:`A car travels at a steady ${v} kilometres per hour. How far does it travel in ${h} hours?`,opts:mc(v*h,[v+h,v*Math.floor(h),v*Math.ceil(h)===v*h?v*h+v:v*Math.ceil(h),v/h>1?Math.round(v/h):v*h+10],'km'),expl:`Distance = speed × time = ${v} × ${h} = ${v*h} km.`}});
tp('m3prob','M3',7,0,'probability',r=>{const a=ri(r,2,6),b=ri(r,2,6),c=ri(r,1,5);const t=a+b+c;return{stem:`A bag holds ${a} red, ${b} blue and ${c} green marbles. One marble is picked without looking. What is the probability that it is red?`,opts:mc(a+'/'+t,[a+'/'+(b+c),'1/'+(a===1?t+1:a),(b+c)+'/'+t===a+'/'+t?b+'/'+t:(b+c)+'/'+t]),expl:`There are ${a} red marbles out of ${t} marbles, so the probability is ${a}/${t}.`}});
tp('m3scale','M3',6,0.5,'scale drawings',r=>{const s=pk(r,[5,10,20,50]),c=ri(r,3,9);return{stem:`On a map, 1 centimetre represents ${s} kilometres. Two towns are ${c}.5 centimetres apart on the map. How far apart are they really?`,opts:mc((c+0.5)*s,[c*s,(c+0.5)+s,(c+1)*s,(c+0.5)*s*10],'km'),expl:`${c}.5 × ${s} = ${(c+0.5)*s} km.`}});

/* M4 — geometry */
tp('m4sides','M4',2,-0.2,'identifying shapes',(r,k)=>{const S=[['triangle',3],['quadrilateral',4],['pentagon',5],['hexagon',6],['octagon',8]];const s=S[k%5];const others=S.filter(x=>x!==s).map(x=>x[0]);return{stem:`Which shape has exactly ${s[1]} sides?`,opts:[s[0],...shuffled(others,r).slice(0,3)],expl:`A ${s[0]} has ${s[1]} sides.`}});
tp('m4parts','M4',2,0.2,'partitioning shapes',(r,k)=>{const S=[['halves',2],['thirds',3],['fourths',4],['sixths',6],['eighths',8]];const s=S[k%5];return{stem:`A pizza is cut into ${s[1]} equal slices. What is each slice called?`,opts:['one of the '+s[0],...shuffled(S.filter(x=>x!==s),r).slice(0,3).map(x=>'one of the '+x[0])],expl:`${s[1]} equal parts are called ${s[0]}.`}});
tp('m4solid','M4',3,-0.2,'three-dimensional shapes',(r,k)=>{const S=[['cube','6 square faces'],['cylinder','2 flat circular faces and 1 curved surface'],['cone','1 flat circular face and a point'],['sphere','no flat faces at all'],['square pyramid','1 square face and 4 triangular faces'],['triangular prism','2 triangular faces and 3 rectangular faces']];const s=S[k%6];return{stem:`Which solid shape has ${s[1]}?`,opts:[s[0],...shuffled(S.filter(x=>x!==s),r).slice(0,3).map(x=>x[0])],expl:`A ${s[0]} has ${s[1]}.`}});
tp('m4quad','M4',3,0.3,'properties of quadrilaterals',(r,k)=>{const S=[['square','4 equal sides and 4 right angles',['rhombus','trapezoid','rectangle']],['rectangle','4 right angles, with opposite sides equal but not all sides equal',['square','rhombus','trapezoid']],['rhombus','4 equal sides but no right angles',['square','rectangle','trapezoid']],['trapezoid','exactly one pair of parallel sides',['square','rectangle','rhombus']]];const s=S[k%4];return{stem:`Which quadrilateral has ${s[1]}?`,opts:[s[0],...s[2]],expl:`That describes a ${s[0]}.`}});
tp('m4missing','M4',3,0.6,'perimeter with an unknown side',r=>{const l=ri(r,7,15),w=ri(r,3,6);return{stem:`A rectangle has a perimeter of ${2*(l+w)} cm. Its length is ${l} cm. What is its width in centimetres?`,ans:w,expl:`Two lengths are ${2*l} cm. ${2*(l+w)} − ${2*l} = ${2*w}, and ${2*w} ÷ 2 = ${w} cm.`}});
tp('m4angle','M4',4,-0.2,'classifying angles',(r,k)=>{const kind=['acute','obtuse','right','acute','obtuse','acute','obtuse','right'][k%8];const d=kind==='acute'?ri(r,15,85):kind==='obtuse'?ri(r,95,170):90;return{stem:`An angle measures ${d}°. What kind of angle is it?`,opts:[kind,...['acute','right','obtuse','straight'].filter(x=>x!==kind)],expl:kind==='right'?'An angle of exactly 90° is a right angle.':kind==='acute'?`${d}° is less than 90°, so it is acute.`:`${d}° is between 90° and 180°, so it is obtuse.`}});
tp('m4sym','M4',4,0.2,'lines of symmetry',(r,k)=>{const S=[['a square',4],['a rectangle that is not a square',2],['an equilateral triangle',3],['a regular hexagon',6],['a regular pentagon',5],['the capital letter A',1],['the capital letter H',2],['a regular octagon',8]];const s=S[k%8];return{stem:`How many lines of symmetry does ${s[0]} have?`,opts:mc(s[1],[s[1]+1,s[1]===1?0:s[1]-1,s[1]*2,s[1]+3]),expl:`${s[0][0].toUpperCase()+s[0].slice(1)} has ${s[1]} line${s[1]>1?'s':''} of symmetry.`}});
tp('m4tri','M4',4,0.4,'classifying triangles',(r,k)=>{const a=ri(r,4,9);const S=[['equilateral',[a,a,a]],['isosceles',[a,a,a+2]],['scalene',[a,a+1,a+3]]];const s=S[k%3];return{stem:`A triangle has sides of ${s[1].join(' cm, ')} cm. What kind of triangle is it?`,opts:[s[0],...['equilateral','isosceles','scalene','right-angled only'].filter(x=>x!==s[0]).slice(0,3)],expl:s[0]==='equilateral'?'All three sides are equal, so it is equilateral.':s[0]==='isosceles'?'Exactly two sides are equal, so it is isosceles.':'No sides are equal, so it is scalene.'}});
tp('m4coord','M4',5,-0.2,'coordinate plane',r=>{const x=ri(r,1,8);let y=ri(r,1,8);if(y===x)y=x===8?1:x+1;return{stem:`To plot a point, you start at the origin, move ${x} unit${x>1?'s':''} right and then ${y} unit${y>1?'s':''} up. What are the coordinates of the point?`,opts:[`(${x}, ${y})`,`(${y}, ${x})`,`(${x}, ${x})`,`(${x+y}, ${y})`],expl:`The x-coordinate (right) comes first, then the y-coordinate (up): (${x}, ${y}).`}});
tp('m4line','M4',5,0.1,'angles on a straight line',r=>{const a=ri(r,25,155);return{stem:`Two angles sit side by side on a straight line. One measures ${a}°. What does the other measure?`,opts:mc(180-a,[90-a>0?90-a:180-a+10,360-a,a,180-a+20],'°').map(s=>s.replace(' °','°')),expl:`Angles on a straight line add to 180°: 180 − ${a} = ${180-a}°.`}});
tp('m4trisum','M4',5,0.5,'angle sum of a triangle',r=>{const a=ri(r,35,75),b=ri(r,40,70);return{stem:`Two angles of a triangle measure ${a}° and ${b}°. What is the size of the third angle in degrees?`,ans:180-a-b,expl:`The angles of a triangle add to 180°: 180 − ${a} − ${b} = ${180-a-b}°.`}});
tp('m4triarea','M4',6,0,'area of triangles',r=>{const b=ri(r,3,9)*2,h=ri(r,5,12);return{stem:`A triangle has a base of ${b} cm and a height of ${h} cm. What is its area?`,opts:mc(b*h/2,[b*h,b+h,(b+h)*2===b*h/2?b*h/2+3:(b+h)*2],'cm²'),expl:`Area = ½ × base × height = ½ × ${b} × ${h} = ${b*h/2} cm².`}});
tp('m4cube','M4',6,0.3,'surface area and volume',(r,k)=>{const s=ri(r,2,6)+(k%2);if(k%2===0)return{stem:`A cube has edges of ${s} cm. What is its volume?`,opts:mc(s*s*s,[s*s,s*3,6*s*s===s*s*s?s*s*s+s:6*s*s],'cm³'),expl:`Volume = ${s} × ${s} × ${s} = ${s*s*s} cm³.`};return{stem:`A cube has edges of ${s} cm. What is its total surface area?`,opts:mc(6*s*s,[s*s,s*s*s===6*s*s?s*s*s+s:s*s*s,4*s*s],'cm²'),expl:`Each face is ${s} × ${s} = ${s*s} cm², and there are 6 faces: ${6*s*s} cm².`}});
tp('m4circ','M4',7,0,'circles',(r,k)=>{const rad=ri(r,2,9)+(k%2?1:0);if(k%2===0){const c=Math.round(2*3.14*rad*100)/100;return{stem:`A circle has a radius of ${rad} cm. Using π ≈ 3.14, what is its circumference?`,opts:mc(c,[Math.round(3.14*rad*100)/100,Math.round(3.14*rad*rad*100)/100===c?c+1:Math.round(3.14*rad*rad*100)/100,2*rad],'cm'),expl:`Circumference = 2 × π × r = 2 × 3.14 × ${rad} = ${c} cm.`}}const a=Math.round(3.14*rad*rad*100)/100;return{stem:`A circle has a radius of ${rad} cm. Using π ≈ 3.14, what is its area?`,opts:mc(a,[Math.round(2*3.14*rad*100)/100===a?a+1:Math.round(2*3.14*rad*100)/100,Math.round(3.14*rad*100)/100,rad*rad],'cm²'),expl:`Area = π × r² = 3.14 × ${rad*rad} = ${a} cm².`}});
tp('m4pyth','M4',8,0,'Pythagorean theorem',(r,k)=>{const tr=[[3,4,5],[6,8,10],[5,12,13],[9,12,15],[8,15,17],[12,16,20],[7,24,25],[10,24,26]][k%8];return{stem:`A right-angled triangle has shorter sides of ${tr[0]} cm and ${tr[1]} cm. How long is its longest side (the hypotenuse) in centimetres?`,ans:tr[2],expl:`${tr[0]}² + ${tr[1]}² = ${tr[0]*tr[0]} + ${tr[1]*tr[1]} = ${tr[2]*tr[2]}, and the square root of ${tr[2]*tr[2]} is ${tr[2]}.`}});
tp('m4trans','M4',8,-0.3,'transformations',r=>{const x=ri(r,1,6),dx=ri(r,2,5),dy=ri(r,2,5),y=dy+ri(r,0,4);const N=n=>n<0?'−'+(-n):String(n);return{stem:`The point (${x}, ${y}) is moved ${dx} units right and ${dy} units down. What are its new coordinates?`,opts:[`(${x+dx}, ${N(y-dy)})`,`(${N(x-dx)}, ${y+dy})`,`(${x+dx}, ${y+dy})`,`(${x+dy}, ${N(y-dx)})`,`(${x}, ${N(y-dy)})`,`(${x+dx}, ${y})`].filter((v,i,a)=>a.indexOf(v)===i).slice(0,4),expl:`Right adds to x: ${x} + ${dx} = ${x+dx}. Down subtracts from y: ${y} − ${dy} = ${y-dy}.`}});
tp('m4reflect','M4',8,0.2,'transformations',r=>{const x=ri(r,2,8);let y=ri(r,2,8);if(y===x)y=x===8?2:x+1;return{stem:`The point (${x}, ${y}) is reflected in the x-axis. What are the coordinates of its image?`,opts:[`(${x}, −${y})`,`(−${x}, ${y})`,`(−${x}, −${y})`,`(${y}, ${x})`],expl:`Reflecting in the x-axis keeps x the same and changes the sign of y: (${x}, −${y}).`}});
tp('m4angles2','M4',7,0.3,'angle relationships',r=>{const a=ri(r,35,145);return{stem:`Two straight lines cross. One of the four angles formed measures ${a}°. What is the size of the angle directly opposite it?`,opts:mc(a,[180-a===a?a+10:180-a,360-a,90]).map(s=>s+'°'),expl:`Vertically opposite angles are equal, so it is also ${a}°.`}});

T.forEach(t=>{const seen=new Set(),u=[];
  for(let k=0;k<A_VARIANTS+P_VARIANTS;k++){let o=null;for(let salt=0;salt<40;salt++){const c=t.fn(rng('tpl:'+t.id+':'+k+':'+salt),k);const sig=c.stem+'|'+(c.opts?c.opts[0]:c.ans);if(!seen.has(sig)){seen.add(sig);o=c;break}}if(o)u.push([k,o])}
  const nP=u.length>=A_VARIANTS+P_VARIANTS?P_VARIANTS:u.length>=5?1:0; // families with few distinct variants keep them all for assessment
  u.forEach(([k,o],idx)=>{const jit=(rng('b:'+t.id+':'+k)()-0.5)*0.3;
    add({id:'M-'+t.id+'-'+k,subj:'M',dom:t.dom,comp:t.comp,g:t.g,b:+(GB[t.g]+t.bo+jit).toFixed(2),fmt:o.opts?'mc':'num',stem:o.stem,opts:o.opts,ans:o.ans,expl:o.expl,viz:o.viz,fam:t.id,pool:idx<u.length-nP?'A':'P'})})});

/* ---------- ADAPTIVE ENGINE (own Rasch / 1PL implementation) ---------- */
const BY_ID={};ITEMS.forEach(i=>BY_ID[i.id]=i);
const GRID=[];for(let i=0;i<=160;i++)GRID.push(+(-4+i*0.05).toFixed(2));
const PRIOR={mean:0,sd:1.5}; // documented prior: Normal(0, 1.5²) on the logit scale, the same for every session
const pOK=(theta,b)=>1/(1+Math.exp(-(theta-b)));
// posterior over the ability grid from a list of {b, correct}; log-likelihood accumulation, normalised by log-sum-exp
function estimate(resps){
  const lp=GRID.map(th=>-0.5*Math.pow((th-PRIOR.mean)/PRIOR.sd,2));
  for(const r of resps){for(let i=0;i<GRID.length;i++){const p=pOK(GRID[i],r.b);lp[i]+=r.correct?Math.log(p):Math.log(1-p)}}
  const mx=Math.max.apply(null,lp);let s=0;for(let i=0;i<lp.length;i++)s+=Math.exp(lp[i]-mx);const lse=mx+Math.log(s);
  let mean=0,m2=0,tot=0;const post=lp.map(v=>Math.exp(v-lse));
  for(let i=0;i<GRID.length;i++){tot+=post[i];mean+=post[i]*GRID[i]}
  for(let i=0;i<GRID.length;i++)m2+=post[i]*Math.pow(GRID[i]-mean,2);
  return{theta:mean,sd:Math.sqrt(m2),n:resps.length,total:tot};
}
const NAS=theta=>Math.round(500+100*theta); // Nawaf Adaptive Score — internal, experimental; not RIT, not a percentile
const info=(theta,b)=>{const p=pOK(theta,b);return p*(1-p)};

const MODES={
  quick:{name:'Quick Check',min:8,max:12,stopSD:0.48,pool:'A',formal:true,desc:'8–12 questions · short check'},
  diag:{name:'Diagnostic',min:20,max:25,stopSD:0.36,pool:'A',formal:true,desc:'20–25 questions · broader coverage'},
  full:{name:'Comprehensive',min:43,max:43,stopSD:0,pool:'A',formal:true,desc:'43 questions · breaks encouraged'},
  mission:{name:'Learning Mission',min:5,max:10,stopSD:0,pool:'P',formal:false,desc:'5–10 questions · guided practice with explanations'}
};
const BLUEPRINT={R:{R1:0.35,R2:0.35,R3:0.30},M:{M1:0.26,M2:0.26,M3:0.24,M4:0.24}};

/* storage: one device-only record, never part of the synced app state */
const STORE='nawaf-map';
let mem=null; // in-memory fallback (and Node tests)
const store={
  backend:(typeof localStorage!=='undefined')?localStorage:null,
  load(){let d=null;try{const raw=this.backend?this.backend.getItem(STORE):mem;d=raw?JSON.parse(raw):null}catch(e){d=null}
    if(!d||typeof d!=='object')d={};d.schema=1;d.sessions=d.sessions||[];d.active=d.active||{};d.exposure=d.exposure||{};d.official=d.official||[];d.practice=d.practice||{};return d},
  save(d){const raw=JSON.stringify(d);try{if(this.backend)this.backend.setItem(STORE,raw);else mem=raw}catch(e){mem=raw}},
  wipe(){try{if(this.backend)this.backend.removeItem(STORE)}catch(e){}mem=null}
};

function poolFor(subj,mode){const m=MODES[mode];return ITEMS.filter(i=>i.subj===subj&&i.pool===m.pool)}
// items already shown in an earlier formal assessment are never reused silently
function fresh(d,subj,mode){const m=MODES[mode];const pool=poolFor(subj,mode);if(!m.formal)return pool;return pool.filter(i=>!d.exposure[i.id])}

// choose the next item (or passage set) — deterministic for a given session seed and response history
function pickNext(sess,d,cands){
  const used=new Set(sess.order);const fams=new Set(sess.order.map(id=>BY_ID[id]&&BY_ID[id].fam).filter(Boolean));const pids=new Set(sess.order.map(id=>BY_ID[id]&&BY_ID[id].pid).filter(Boolean));
  let av=cands.filter(i=>!used.has(i.id)&&!(i.fam&&fams.has(i.fam))&&!(i.pid&&pids.has(i.pid)));
  if(!av.length)return null;
  const n=sess.order.length,max=MODES[sess.mode].max,bp=BLUEPRINT[sess.subject];
  const count={};Object.keys(bp).forEach(k=>count[k]=0);sess.order.forEach(id=>{const it=BY_ID[id];if(it)count[it.dom]++});
  const r=rng(sess.seed+':'+n);
  // domain with the largest shortfall against the blueprint; ties broken by the seeded generator
  const doms=Object.keys(bp).filter(k=>av.some(i=>i.dom===k)).map(k=>({k,def:bp[k]*max-count[k],t:r()})).sort((a,b)=>b.def-a.def||a.t-b.t);
  const dom=doms[0].k;const th=sess.theta;
  if(sess.subject==='R'){
    // reading passages are kept whole: rank passages (and single vocabulary items) by mean information
    const units={};av.forEach(i=>{const u=i.pid||i.id;(units[u]=units[u]||[]).push(i)});
    let list=Object.keys(units).map(u=>({u,items:units[u],dom:units[u][0].pid?PASSAGES[units[u][0].pid].dom:units[u][0].dom}));
    let inDom=list.filter(x=>x.dom===dom);if(!inDom.length)inDom=list;
    inDom.forEach(x=>x.inf=x.items.reduce((a,i)=>a+info(th,i.b),0)/x.items.length);
    inDom.sort((a,b)=>b.inf-a.inf||(a.u<b.u?-1:1));
    const top=inDom.slice(0,Math.min(3,inDom.length));const ch=top[Math.floor(r()*top.length)];
    return ch.items.slice().sort((a,b)=>a.id<b.id?-1:1).map(i=>i.id);
  }
  let inDom=av.filter(i=>i.dom===dom);if(!inDom.length)inDom=av;
  inDom=inDom.map(i=>({i,inf:info(th,i.b)})).sort((a,b)=>b.inf-a.inf||(a.i.id<b.i.id?-1:1));
  const top=inDom.slice(0,Math.min(4,inDom.length));return [top[Math.floor(r()*top.length)].i.id];
}

// can this mode run to its full length with unseen items? (dry run with a fixed answer pattern)
function feasible(subj,mode,d){
  d=d||store.load();const cands=fresh(d,subj,mode);const max=MODES[mode].max;
  const s={subject:subj,mode,seed:'dry',order:[],theta:0};let q=[];
  while(s.order.length<max){if(!q.length){const nx=pickNext(s,d,cands);if(!nx)break;q=nx}s.order.push(q.shift())}
  return{ok:s.order.length>=max,available:s.order.length,needed:max,poolSize:poolFor(subj,mode).length,unseen:cands.length};
}

function publicItem(sess){ // what the interface may show: never the answer or the explanation
  const it=BY_ID[sess.current.item];const perm=sess.current.perm;
  return{id:it.id,fmt:it.fmt,stem:it.stem,options:it.fmt==='mc'?perm.map(k=>it.opts[k]):null,passage:it.pid?PASSAGES[it.pid]:null,viz:it.viz||null,dom:it.dom};
}
function present(sess){
  const id=sess.queue.shift();const it=BY_ID[id];sess.order.push(id);
  const perm=it.fmt==='mc'?shuffled([0,1,2,3],rng(sess.seed+':perm:'+id)):null;
  sess.current={seq:sess.order.length,item:id,perm,activeMs:0,choice:null,shownAt:Date.now()};
}
function refill(sess,d){
  if(sess.queue.length)return true;const nx=pickNext(sess,d,fresh(d,sess.subject,sess.mode));if(!nx)return false;
  const room=MODES[sess.mode].max-sess.order.length;sess.queue=nx.slice(0,room);return sess.queue.length>0;
}
function start(subj,mode,opts){
  opts=opts||{};const d=store.load();
  if(d.active[subj])return{error:'active',session:d.active[subj]};
  const f=feasible(subj,mode,d);
  if(!f.ok)return{error:'content',detail:f};
  const now=opts.now||Date.now();const seed=opts.seed||(subj+'-'+mode+'-'+now.toString(36)+'-'+Math.floor(Math.random()*1e9).toString(36));
  const sess={id:'S'+now.toString(36)+hash(seed).toString(36),subject:subj,mode,seed,bankVersion:BANK_VERSION,engineVersion:ENGINE_VERSION,prior:PRIOR,blueprint:BLUEPRINT[subj],
    startedAt:now,status:'active',order:[],queue:[],responses:[],theta:PRIOR.mean,sd:PRIOR.sd,activeMs:0,pauses:[],lastBreakAt:0,current:null};
  refill(sess,d);present(sess);d.active[subj]=sess;store.save(d);return{session:sess};
}
function isCorrect(it,resp,perm){
  if(it.fmt==='mc')return perm[resp]===0;
  const v=parseFloat(String(resp).replace(/,/g,'').replace('−','-').trim());return isFinite(v)&&Math.abs(v-it.ans)<1e-9;
}
function shouldStop(sess){
  const m=MODES[sess.mode],n=sess.responses.length;
  if(n>=m.max)return 'length_reached';
  if(sess.mode==='mission'){if(n>=m.min){const last=sess.responses.slice(-5);if(last.filter(x=>x.correct).length>=4)return 'mastery_run'}return null}
  if(n>=m.min&&m.stopSD&&sess.sd<=m.stopSD)return 'precision_reached';
  return null;
}
function summarise(sess){
  const doms={};Object.keys(BLUEPRINT[sess.subject]).forEach(k=>{const rs=sess.responses.filter(x=>x.dom===k);const e=estimate(rs);
    doms[k]={n:rs.length,correct:rs.filter(x=>x.correct).length,theta:+e.theta.toFixed(3),sd:+e.sd.toFixed(3),nas:NAS(e.theta),evidence:rs.length>=8?'reasonable':rs.length>=4?'limited':'insufficient'}});
  sess.domains=doms;sess.nas=NAS(sess.theta);sess.nasLow=NAS(sess.theta-sess.sd);sess.nasHigh=NAS(sess.theta+sess.sd);
}
// submit an answer. Idempotent: a repeat for a question that is already recorded changes nothing.
function submit(subj,seq,resp,opts){
  opts=opts||{};const d=store.load();const sess=d.active[subj];
  if(!sess)return{error:'no_session'};
  if(sess.responses.some(x=>x.seq===seq))return{duplicate:true,session:sess};
  if(!sess.current||sess.current.seq!==seq)return{error:'out_of_order',session:sess};
  if(sess.status==='paused')return{error:'paused',session:sess};
  const it=BY_ID[sess.current.item];const now=opts.now||Date.now();const ok=isCorrect(it,resp,sess.current.perm);
  sess.responses.push({seq,item:it.id,itemVersion:it.v,b:it.b,dom:it.dom,comp:it.comp,resp:it.fmt==='mc'?sess.current.perm[resp]:String(resp),correct:ok,shownAt:sess.current.shownAt,answeredAt:now,activeMs:sess.current.activeMs||0});
  const e=estimate(sess.responses);sess.theta=+e.theta.toFixed(4);sess.sd=+e.sd.toFixed(4);
  if(MODES[sess.mode].formal)d.exposure[it.id]=(d.exposure[it.id]||0)+1;else d.practice[it.id]=(d.practice[it.id]||0)+1;
  const fb=MODES[sess.mode].formal?null:{correct:ok,answer:it.fmt==='mc'?it.opts[0]:String(it.ans),explanation:it.expl};
  let reason=shouldStop(sess);
  if(!reason&&!refill(sess,d))reason='pool_exhausted';
  if(reason)finish(d,sess,reason,now);else present(sess);
  store.save(d);return{session:sess,done:!!reason,feedback:fb};
}
function finish(d,sess,reason,now){
  sess.status=reason==='abandoned'?'abandoned':'complete';sess.completionReason=reason;sess.endedAt=now||Date.now();sess.current=null;sess.queue=[];
  if(sess.pauses.length&&!sess.pauses[sess.pauses.length-1].resumedAt)sess.pauses[sess.pauses.length-1].resumedAt=sess.endedAt;
  summarise(sess);d.sessions.push(sess);delete d.active[sess.subject];
}
function abandon(subj){const d=store.load();const s=d.active[subj];if(!s)return null;finish(d,s,'abandoned');store.save(d);return s}
function pause(subj){const d=store.load();const s=d.active[subj];if(!s||s.status==='paused')return s;s.status='paused';s.pauses.push({at:Date.now()});s.lastBreakAt=s.activeMs;store.save(d);return s}
function resume(subj){const d=store.load();const s=d.active[subj];if(!s)return null;if(s.status==='paused'){s.status='active';const p=s.pauses[s.pauses.length-1];if(p&&!p.resumedAt)p.resumedAt=Date.now();store.save(d)}return s}
function tick(subj,ms,choice){const d=store.load();const s=d.active[subj];if(!s||!s.current)return null;if(s.status==='active'&&ms>0){s.activeMs+=ms;s.current.activeMs=(s.current.activeMs||0)+ms}if(choice!==undefined)s.current.choice=choice;store.save(d);return s}
function active(subj){return store.load().active[subj]||null}

/* official external records: kept apart from internal practice evidence, device-only */
const recId=r=>[r.provider||'',r.subject||'',r.test_name||'',r.date||'',r.score_type||''].join('|').toLowerCase();
function addOfficial(rec){const d=store.load();const id=recId(rec);if(d.official.some(x=>x.id===id))return{added:false,id};d.official.push(Object.assign({},rec,{id,importedAt:Date.now()}));store.save(d);return{added:true,id}}
const lex=x=>!x?'':typeof x==='object'?(x.lower+'–'+x.upper+(x.unit||'L')):String(x);
// import a baseline file exactly once: repeat imports add nothing
function importBaseline(obj){
  const out={added:0,skipped:0,pending:[]};if(!obj||typeof obj!=='object')return{error:'not_json'};
  const list=obj.external_assessments||obj.assessments||(obj.external_assessment?[obj.external_assessment]:[]);
  (Array.isArray(list)?list:[]).forEach(a=>{if(!a||a.overall_score==null)return;const r=addOfficial({provider:a.provider||'NWEA',subject:a.subject||'',test_name:a.test_name||'',date:a.date||'',score_type:a.score_type||'RIT',overall_score:a.overall_score,lexile_range:lex(a.lexile_range),domains:(a.domains||[]).map(x=>({name:x.name,score:x.score,range_low:x.range_low!=null?x.range_low:(x.reported_range?x.reported_range[0]:null),range_high:x.range_high!=null?x.range_high:(x.reported_range?x.reported_range[1]:null)})),duration_seconds:a.reported_test_duration_seconds||null,questions_completed:a.questions_completed&&a.questions_completed.value!=null?a.questions_completed.value:(a.questions_completed||null),source:a.source||'',correct_answer_count:a.correct_answer_count==null?null:a.correct_answer_count,official_percentile:a.official_percentile==null?null:a.official_percentile});r.added?out.added++:out.skipped++});
  return out;
}
function removeOfficial(id){const d=store.load();d.official=d.official.filter(x=>x.id!==id);store.save(d)}
function releaseExposure(subj){const d=store.load();Object.keys(d.exposure).forEach(id=>{if(BY_ID[id]&&BY_ID[id].subj===subj||!BY_ID[id])delete d.exposure[id]});d.exposureReleases=(d.exposureReleases||[]).concat([{subject:subj,at:Date.now()}]);store.save(d)}
function counts(){const c={};ITEMS.forEach(i=>{const k=i.subj+'|'+i.pool+'|'+i.dom;c[k]=(c[k]||0)+1});return c}

const MAPE={BANK_VERSION,ENGINE_VERSION,ITEMS,PASSAGES,BY_ID,DOMAINS,GRID,PRIOR,MODES,BLUEPRINT,pOK,estimate,NAS,info,store,feasible,start,submit,abandon,pause,resume,tick,active,publicItem,addOfficial,importBaseline,removeOfficial,releaseExposure,counts,rng,hash,templates:T.length};
G.MAPE=MAPE;

/* ---------- INTERFACE ---------- */
if(typeof document==='undefined')return;
const $=(s,el)=>(el||document).querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AR=()=>{try{return LANG==='ar'}catch(e){return false}};
const L=(en,ar)=>AR()&&ar?ar:en;
const SUBJ={R:{name:['Reading','القراءة'],cls:'r',ico:'📘'},M:{name:['Mathematics','الرياضيات'],cls:'m',ico:'🧮'}};
const sName=s=>L(SUBJ[s].name[0],SUBJ[s].name[1]);
const MODE_AR={quick:['فحص سريع','8–12 سؤالاً · فحص قصير'],diag:['تشخيصي','20–25 سؤالاً · تغطية أوسع'],full:['شامل','43 سؤالاً · يُنصح بأخذ استراحات'],mission:['مهمة تعلّم','5–10 أسئلة · تدريب موجَّه مع الشرح']};
const mName=m=>L(MODES[m].name,MODE_AR[m][0]),mDesc=m=>L(MODES[m].desc,MODE_AR[m][1]);
const DOM_AR={R1:'النص الأدبي',R2:'النص المعلوماتي',R3:'المفردات',M1:'العمليات والتفكير الجبري',M2:'الأعداد والعمليات',M3:'القياس والبيانات',M4:'الهندسة'};
const dName=(s,k)=>L(DOMAINS[s][k],DOM_AR[k]);
const NOTE=()=>L('Independent MAP-style practice • Not affiliated with NWEA.','تدريب مستقل على نمط MAP • غير تابع لـ NWEA.');
const dur=ms=>{const s=Math.round(ms/1000);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
const day=t=>{try{return new Date(t).toLocaleDateString(AR()?'ar':'en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}};

const css=`
#mapApp{--navy:#204c76;--blue:#287bb5;--green:#278f70;--purple:#8762b3;--amber:#c38b2b;--mink:#183044;--muted:#4d6576;--line:#dce6ed;background:#f4f8fb;color:var(--mink);border-radius:22px;padding:20px;margin-top:14px;font-size:17px;line-height:1.55}
#mapApp h1{font-size:clamp(26px,5vw,36px);line-height:1.15;margin:0 0 6px;color:var(--mink)}#mapApp h2{font-size:23px;margin:0 0 8px;color:var(--mink)}#mapApp h3{font-size:19px;margin:0 0 6px;color:var(--mink)}#mapApp p{margin:0 0 10px}
.mp-sub{color:#4d6576}.mp-label{font-size:14px;color:#4d6576;font-weight:600}.mp-notice{font-size:14px;color:#4d6576;margin-top:14px}
.mp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.mp-stack{display:grid;gap:12px}
.mp-card{background:#fff;border:1px solid #dce6ed;border-radius:18px;padding:20px;box-shadow:0 3px 12px #204c7612;color:#183044}
.mp-r{color:#287bb5!important}.mp-m{color:#278f70!important}.mp-card.r{border-top:5px solid #287bb5}.mp-card.m{border-top:5px solid #278f70}
.mp-btn{font:inherit;cursor:pointer;border:1px solid #dce6ed;border-radius:12px;background:#fff;color:#204c76;padding:11px 18px;min-height:48px;font-weight:650}
.mp-btn.primary{background:#204c76;color:#fff;border-color:#204c76}.mp-btn.r{background:#287bb5;color:#fff;border-color:#287bb5}.mp-btn.m{background:#278f70;color:#fff;border-color:#278f70}.mp-btn.warn{color:#9a3412;border-color:#f1c9b5}.mp-btn.small{min-height:40px;padding:7px 12px;font-size:15px}
.mp-btn:disabled{opacity:.5;cursor:not-allowed}.mp-btn:focus-visible,.mp-in:focus-visible{outline:3px solid #e4a83b;outline-offset:3px}
.mp-row{display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap}.mp-nav{margin-bottom:14px}
.mp-modes{display:grid;gap:10px;margin-top:12px}.mp-mode{display:flex;align-items:center;justify-content:space-between;text-align:start;gap:12px;width:100%}.mp-mode span{display:block;font-weight:400;color:#4d6576;font-size:15px}
.mp-meter{height:14px;background:#e3eaf1;border-radius:20px;overflow:hidden;margin:12px 0}.mp-meter>div{background:#278f70;height:100%;border-radius:20px;transition:width .2s}
.mp-pill{background:#eaf2fa;color:#204c76;border-radius:10px;padding:8px 13px;font-weight:600}
.mp-passage{padding:18px;background:#f0f6fb;border-radius:12px;white-space:pre-line;line-height:1.7}.mp-passage h3{margin-bottom:8px}
.mp-q{display:grid;gap:16px;margin-top:16px}.mp-q.two{grid-template-columns:1fr 1fr;align-items:start}
.mp-stem{font-size:21px;font-weight:650;line-height:1.4;white-space:pre-line;margin:0 0 4px}
.mp-options{display:grid;gap:10px;margin:14px 0}.mp-opt{text-align:start;border:2px solid #dce6ed;font-weight:500;width:100%}.mp-opt.sel{border-color:#287bb5;background:#e8f3fc}.mp-opt.good{border-color:#278f70;background:#e6f5ef}.mp-opt.bad{border-color:#c2573a;background:#fbece7}
.mp-in{font:inherit;font-size:22px;padding:10px 14px;border:2px solid #dce6ed;border-radius:12px;width:min(260px,100%);color:#183044;background:#fff}
.mp-viz{display:grid;gap:6px;max-width:290px;margin:6px auto 14px}.mp-viz div{aspect-ratio:1;background:#eee3cd;border:1px solid #d6bfa0;border-radius:5px}.mp-viz .f{background:#278f70;border-color:#278f70}
.mp-big{font-size:44px;font-weight:750;line-height:1.12}.mp-metric{background:#f4f8fb;padding:14px;border-radius:10px}.mp-metric strong{font-size:24px;display:block}
.mp-domain{padding:9px 0;border-bottom:1px solid #dce6ed}.mp-domain:last-child{border:0}
.mp-break{background:#fdf4e1;border:1px solid #ecd9ae;border-radius:12px;padding:12px 14px;margin-top:12px;color:#6b4a0c}
.mp-fb{border-radius:12px;padding:14px;margin-top:6px}.mp-fb.ok{background:#e6f5ef}.mp-fb.no{background:#fbece7}
.mp-tbl{width:100%;border-collapse:collapse;font-size:15px}.mp-tbl th,.mp-tbl td{text-align:start;padding:7px 8px;border-bottom:1px solid #dce6ed;vertical-align:top}.mp-tbl th{font-size:13px;color:#4d6576}
.mp-scroll{overflow-x:auto}
.track.map{border-color:#204c76}
#mapParent{--navy:#204c76;color:#183044;background:#f4f8fb;border-radius:18px;padding:16px;font-size:16px;line-height:1.5}#mapParent h3{color:#183044;margin:0 0 8px;font-size:19px}#mapParent p{margin:0 0 8px}
#mapParent textarea,#mapParent select,#mapParent input[type=text],#mapParent input[type=date],#mapParent input[type=number]{font:inherit;padding:8px 10px;border:1px solid #dce6ed;border-radius:10px;background:#fff;color:#183044;max-width:100%}
@media(max-width:820px){.mp-q.two{grid-template-columns:1fr}}
@media(max-width:650px){#mapApp{padding:14px;border-radius:16px}.mp-grid{grid-template-columns:1fr}.mp-card{padding:16px}.mp-big{font-size:36px}.mp-row .mp-btn{flex:1}.mp-stem{font-size:19px}}
@media(prefers-reduced-motion:reduce){.mp-meter>div{transition:none}}
@media print{body.mp-print>*{display:none!important}body.mp-print>#parent{display:block!important}body.mp-print #parent>section{display:none!important}body.mp-print #parent>section.mp-sec{display:block!important}body.mp-print .mp-noprint{display:none!important}}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

const UIS={view:'home',subj:'R',confirmEnd:false,feedback:null,finished:null,timer:null,last:0,pendingMs:0,nudgeOff:false};
const root=()=>{let el=$('#mapApp');if(!el){el=document.createElement('div');el.id='mapApp';el.hidden=true;const mv=$('#modView');mv.parentNode.insertBefore(el,mv)}return el};
const isOpen=()=>{const el=$('#mapApp');return !!el&&!el.hidden};
function flush(choice){const ms=UIS.pendingMs;UIS.pendingMs=0;if(UIS.view==='test')tick(UIS.subj,ms,choice)}
function stopTimer(){if(UIS.timer){clearInterval(UIS.timer);UIS.timer=null}flush()}
function startTimer(){if(UIS.timer)return;UIS.last=Date.now();UIS.timer=setInterval(()=>{const now=Date.now(),dt=now-UIS.last;UIS.last=now;
  if(!isOpen()||UIS.view!=='test'||document.hidden||UIS.feedback)return;if(dt>0&&dt<5000)UIS.pendingMs+=dt;if(UIS.pendingMs>=5000){flush();nudge()}},1000)}
document.addEventListener('visibilitychange',()=>{UIS.last=Date.now();if(document.hidden)flush()});
window.addEventListener('pagehide',()=>flush());

const MAP={
  tile(){const tr=$('#tracks');if(!tr||$('.track.map',tr))return;const b=document.createElement('button');b.className='track map';
    const sR=active('R'),sM=active('M');const going=sR||sM;
    b.innerHTML=`<span class="ring" style="--p:0"><i>📊</i></span><span><h3>NWEA MAP</h3><p>${L('Reading & mathematics adaptive practice','تدريب تكيّفي في القراءة والرياضيات')}</p><p><b>${going?L('Test in progress — tap to continue','اختبار قيد التنفيذ — اضغط للمتابعة'):L('Independent practice · not affiliated with NWEA','تدريب مستقل · غير تابع لـ NWEA')}</b></p></span>`;
    b.onclick=()=>MAP.open('home');const after=$('.track.math',tr)||$('.track.ela',tr);if(after&&after.nextSibling)tr.insertBefore(b,after.nextSibling);else tr.appendChild(b)},
  open(view,subj){const el=root();$('#mapView').hidden=true;$('#modView').hidden=true;el.hidden=false;if(subj)UIS.subj=subj;UIS.view=view||'home';UIS.confirmEnd=false;MAP.render();window.scrollTo({top:0})},
  close(){stopTimer();const el=$('#mapApp');if(el)el.hidden=true},
  exit(){MAP.close();$('#mapView').hidden=false;try{renderMap()}catch(e){}window.scrollTo({top:0})},
  render(){const el=root();el.dir=AR()?'rtl':'ltr';if(UIS.view!=='test')stopTimer();({home:MAP.vHome,subject:MAP.vSubject,test:MAP.vTest,finish:MAP.vFinish}[UIS.view]||MAP.vHome)(el)},
  vHome(el){
    const card=s=>{const a=active(s);const d=store.load();const done=d.sessions.filter(x=>x.subject===s&&x.status==='complete');const last=done[done.length-1];
      const status=a?L(`${mName(a.mode)} in progress · ${a.responses.length} answered`,`${mName(a.mode)} قيد التنفيذ · أُجيب عن ${a.responses.length}`):last?L(`Last finished: ${mName(last.mode)} · ${day(last.endedAt)}`,`آخر ما أُنجز: ${mName(last.mode)} · ${day(last.endedAt)}`):L('Not started yet','لم يبدأ بعد');
      return `<section class="mp-card ${SUBJ[s].cls} mp-stack"><h2 class="mp-${SUBJ[s].cls}">${SUBJ[s].ico} ${sName(s)}</h2><div><div class="mp-label">${L('Your practice','تدريبك')}</div><p>${esc(status)}</p></div><button class="mp-btn ${SUBJ[s].cls}" data-s="${s}">${a?L('Continue','متابعة'):L('Explore','استكشف')} ${sName(s)}</button></section>`};
    el.innerHTML=`<div class="mp-nav"><button class="mp-btn" id="mpBack">← ${L('All subjects','كل المسارات')}</button></div><h1>NWEA MAP</h1><p class="mp-sub">${L('Independent adaptive practice and assessment','تدريب وتقييم تكيّفي مستقل')}</p><div class="mp-grid">${card('R')}${card('M')}</div><div style="margin-top:16px"><button class="mp-btn" id="mpParent">${L('Parent dashboard','لوحة ولي الأمر')}</button></div><p class="mp-notice">${NOTE()}</p>`;
    $('#mpBack',el).onclick=MAP.exit;el.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{UIS.subj=b.dataset.s;const a=active(UIS.subj);UIS.view=a?'test':'subject';if(a&&a.status==='paused'){}MAP.render();window.scrollTo({top:0})});
    $('#mpParent',el).onclick=()=>{try{if(!parentMode)$('#modeBtn').click();setTimeout(()=>{const s=$('#mapParent');if(s)s.scrollIntoView({block:'start'})},60)}catch(e){}}},
  vSubject(el){
    const s=UIS.subj,d=store.load(),a=d.active[s];
    const modes=['quick','diag','full','mission'].map(m=>{const f=feasible(s,m,d);const dis=!f.ok||!!a;
      const why=a?'':!f.ok?`<span style="color:#9a3412">${L(`Not enough new questions for this test (${f.available} of ${f.needed} available). Choose a shorter one, or ask a parent to release questions in the Parent dashboard.`,`لا توجد أسئلة جديدة كافية لهذا الاختبار (${f.available} من ${f.needed}). اختر اختباراً أقصر أو اطلب من ولي الأمر تحرير الأسئلة من لوحته.`)}</span>`:'';
      return `<button class="mp-btn mp-mode" data-m="${m}" ${dis?'disabled':''}><div>${mName(m)}<span>${mDesc(m)}</span>${why}</div><b>→</b></button>`}).join('');
    const explored=k=>d.sessions.concat(a?[a]:[]).filter(x=>x.subject===s).reduce((n,x)=>n+x.responses.filter(r=>r.dom===k).length,0);
    el.innerHTML=`<div class="mp-nav"><button class="mp-btn" id="mpBack">← NWEA MAP</button></div><h1 class="mp-${SUBJ[s].cls}">${SUBJ[s].ico} ${sName(s)}</h1><p class="mp-sub">${L('Choose a learning mission or an assessment. Take breaks whenever you need.','اختر مهمة تعلّم أو تقييماً. خذ استراحة متى احتجت.')}</p>
    ${a?`<div class="mp-card" style="margin-bottom:16px;border:2px solid #204c76;background:#f0f7fe"><h2>${L('You have a test waiting','لديك اختبار بانتظارك')}</h2><p>${mName(a.mode)} · ${L(`${a.responses.length} questions answered. Everything is saved.`,`أُجيب عن ${a.responses.length} سؤالاً. كل شيء محفوظ.`)}</p><button class="mp-btn primary" id="mpResume">${L('Continue the test','متابعة الاختبار')}</button></div>`:''}
    <div class="mp-card"><h2>${L('Assessment options','خيارات التقييم')}</h2><div class="mp-modes">${modes}</div><p class="mp-notice">${L('In an assessment you will not be told which answers are right. There is no countdown and no prize for speed, so take your time.','في التقييم لن تُعرض الإجابات الصحيحة. لا يوجد عدّ تنازلي ولا مكافأة على السرعة، فخذ وقتك.')}</p></div>
    <div class="mp-card" style="margin-top:16px"><h2>${L('Competency map','خريطة المهارات')}</h2>${Object.keys(DOMAINS[s]).map(k=>{const n=explored(k);return `<div class="mp-row mp-domain"><span>${dName(s,k)}</span><strong>${n?L(`${n} questions explored`,`${n} سؤالاً`):L('Not explored yet','لم تُستكشف بعد')}</strong></div>`}).join('')}</div><p class="mp-notice">${NOTE()}</p>`;
    $('#mpBack',el).onclick=()=>{UIS.view='home';MAP.render()};const rs=$('#mpResume',el);if(rs)rs.onclick=()=>{UIS.view='test';MAP.render()};
    el.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const r=start(s,b.dataset.m);if(r.error&&r.error!=='active'){MAP.render();return}UIS.view='test';UIS.feedback=null;UIS.nudgeOff=false;MAP.render();window.scrollTo({top:0})})},
  vTest(el){
    const s=UIS.subj;let sess=active(s)||(UIS.feedback?UIS.finished:null);if(!sess){UIS.view='subject';return MAP.render()}
    const md=MODES[sess.mode],fixed=md.min===md.max,done=sess.responses.length,paused=sess.status==='paused';
    const total=md.max,pct=Math.round(done/total*100);
    const head=`<div class="mp-row"><h2 class="mp-${SUBJ[s].cls}">${sName(s)} · ${mName(sess.mode)}</h2><div class="mp-row" style="gap:8px"><button class="mp-btn" id="mpPause">${paused?L('Resume','متابعة'):L('Take a break','خذ استراحة')}</button><button class="mp-btn warn small" id="mpEnd">${L('End test','إنهاء الاختبار')}</button></div></div>`;
    const qno=UIS.feedback?done:done+1;
    const prog=`<section class="mp-card"><div class="mp-row"><strong>${fixed?L(`Question ${qno} of ${total}`,`السؤال ${qno} من ${total}`):L(`Question ${qno}`,`السؤال ${qno}`)}</strong><strong class="mp-m">${fixed?L(`${pct}% completed`,`اكتمل ${pct}%`):L(`${md.min}–${md.max} questions in this test`,`${md.min}–${md.max} سؤالاً في هذا الاختبار`)}</strong></div>
      <div class="mp-meter" role="progressbar" aria-label="${L('Assessment completed','نسبة الإنجاز')}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><div style="width:${done/total*100}%"></div></div>
      <div class="mp-row"><span class="mp-pill" id="mpDone">${L('Completed','أُنجز')}: ${done}</span><span class="mp-pill" id="mpLeft">${fixed?L('Remaining','المتبقي')+': '+(total-done):L('At most','على الأكثر')+' '+(total-done)+' '+L('more','أخرى')}</span></div>
      <p class="mp-notice" style="margin-top:8px">${fixed?L('Remaining includes the current question.','المتبقي يشمل السؤال الحالي.'):L('This test adjusts its length. It may finish before the maximum.','يتكيّف طول هذا الاختبار وقد ينتهي قبل الحد الأقصى.')}</p></section>`;
    let body;
    if(UIS.confirmEnd){body=`<section class="mp-card" style="margin-top:16px"><h2>${L('End this test now?','هل تريد إنهاء الاختبار الآن؟')}</h2><p>${L(`You have answered ${done} questions. They stay saved, but the test will be marked as not finished and cannot be continued.`,`أجبت عن ${done} سؤالاً. ستبقى محفوظة، لكن الاختبار سيُسجَّل غير مكتمل ولا يمكن متابعته.`)}</p><div class="mp-row"><button class="mp-btn primary" id="mpKeep">${L('Keep going','أكمل الاختبار')}</button><button class="mp-btn warn" id="mpEndYes">${L('Yes, end the test','نعم، أنهِ الاختبار')}</button></div></section>`}
    else if(paused){body=`<section class="mp-card" style="margin-top:16px"><h2>${L('Enjoy your break!','استمتع باستراحتك!')}</h2><p>${L('Everything is saved on this device. You can close the app and come back later; you will return to the same question.','كل شيء محفوظ على هذا الجهاز. يمكنك إغلاق التطبيق والعودة لاحقاً إلى السؤال نفسه.')}</p><p class="mp-sub">${L('Working time so far','وقت العمل حتى الآن')}: ${dur(sess.activeMs)}</p><button class="mp-btn primary" id="mpResume2">${L('I am ready — resume','أنا جاهز — متابعة')}</button></section>`}
    else if(UIS.feedback){const f=UIS.feedback;body=`<section class="mp-card" style="margin-top:16px" dir="ltr"><div class="mp-fb ${f.correct?'ok':'no'}"><h2>${f.correct?'✓ '+L('Correct!','صحيح!'):L('Not quite','ليست الإجابة الصحيحة')}</h2><p><b>${L('Answer','الإجابة')}:</b> ${esc(f.answer)}</p><p>${esc(f.explanation)}</p></div><div class="mp-row" style="margin-top:14px"><span class="mp-sub">${L('Learning Mission: explanations are shown after each answer.','مهمة تعلّم: يظهر الشرح بعد كل إجابة.')}</span><button class="mp-btn primary" id="mpNextFb">${f.done?L('Finish','إنهاء'):L('Next question →','السؤال التالي ←')}</button></div></section>`}
    else{const it=publicItem(sess);const ch=sess.current.choice;
      const viz=!it.viz?'':it.viz.t==='grid'?`<div class="mp-viz" role="img" aria-label="${it.viz.d} equal garden sections, ${it.viz.n} planted" style="grid-template-columns:repeat(${it.viz.d>8?it.viz.d/2:4},1fr)">${Array.from({length:it.viz.d},(_,i)=>`<div class="${i<it.viz.n?'f':''}"></div>`).join('')}</div>`:MAP.bars(it.viz);
      const ans=it.fmt==='mc'?`<div class="mp-options" role="group" aria-label="Answer choices">${it.options.map((c,i)=>`<button class="mp-btn mp-opt ${ch===i?'sel':''}" aria-pressed="${ch===i}" data-i="${i}">${'ABCD'[i]}. ${esc(c)}</button>`).join('')}</div>`:`<div style="margin:14px 0"><label class="mp-label" for="mpNum">${L('Type your answer','اكتب إجابتك')}</label><br><input class="mp-in" id="mpNum" inputmode="decimal" autocomplete="off" value="${ch==null?'':esc(ch)}"></div>`;
      const q=`<div>${viz}<p class="mp-stem">${esc(it.stem)}</p>${ans}<div class="mp-row"><span class="mp-sub">${L('One question at a time.','سؤال واحد في كل مرة.')}</span><button class="mp-btn primary" id="mpNext" ${ch==null||ch===''?'disabled':''}>${fixed&&done===total-1?L('Finish','إنهاء'):L('Next question →','السؤال التالي ←')}</button></div></div>`;
      const br=(!UIS.nudgeOff&&sess.activeMs-(sess.lastBreakAt||0)>18*60000)?`<div class="mp-break mp-row" id="mpNudge"><span>${L('You have been working for a while. A short break is a good idea.','لقد عملت لفترة. استراحة قصيرة فكرة جيدة.')}</span><button class="mp-btn small" id="mpNudgeNo">${L('Not now','ليس الآن')}</button></div>`:'';
      body=br+`<section class="mp-card" style="margin-top:16px" dir="ltr" lang="en"><div class="mp-q ${it.passage?'two':''}">${it.passage?`<div class="mp-passage"><h3>${esc(it.passage.title)}</h3>${esc(it.passage.text)}</div>`:''}${q}</div></section>`}
    el.innerHTML=head+prog+body+`<p class="mp-notice">${NOTE()}</p>`;
    $('#mpPause',el).onclick=()=>{flush();if(paused){resume(s);UIS.last=Date.now()}else pause(s);UIS.confirmEnd=false;MAP.render()};
    $('#mpEnd',el).onclick=()=>{UIS.confirmEnd=true;MAP.render()};
    const on=(id,fn)=>{const b=$(id,el);if(b)b.onclick=fn};
    on('#mpKeep',()=>{UIS.confirmEnd=false;MAP.render()});
    on('#mpEndYes',()=>{flush();const fin=abandon(s);UIS.confirmEnd=false;UIS.feedback=null;UIS.finished=fin;UIS.view='finish';MAP.render();MAP.parent()});
    on('#mpResume2',()=>{resume(s);UIS.last=Date.now();MAP.render()});
    on('#mpNudgeNo',()=>{UIS.nudgeOff=true;const n=$('#mpNudge',el);if(n)n.remove()});
    on('#mpNextFb',()=>{const f=UIS.feedback;UIS.feedback=null;if(f.done){UIS.view='finish'}MAP.render();window.scrollTo({top:0})});
    el.querySelectorAll('.mp-opt').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;flush(i);el.querySelectorAll('.mp-opt').forEach(x=>{const on=x===b;x.classList.toggle('sel',on);x.setAttribute('aria-pressed',on)});$('#mpNext',el).disabled=false});
    const num=$('#mpNum',el);if(num){num.oninput=()=>{$('#mpNext',el).disabled=num.value.trim()==='';};num.onchange=()=>flush(num.value.trim());num.onkeydown=e=>{if(e.key==='Enter'&&num.value.trim()!=='')$('#mpNext',el).click()}}
    on('#mpNext',()=>{const cur=active(s);if(!cur||!cur.current)return;let resp;if(num){resp=num.value.trim();if(resp==='')return}else{const sel=$('.mp-opt.sel',el);if(!sel)return;resp=+sel.dataset.i}
      $('#mpNext',el).disabled=true;flush();const r=submit(s,cur.current.seq,resp);if(r.error){MAP.render();return}
      if(r.feedback){UIS.feedback=Object.assign({done:r.done},r.feedback);if(r.done)UIS.finished=r.session;MAP.render();window.scrollTo({top:0});return}
      if(r.done){UIS.finished=r.session;UIS.view='finish';MAP.parent()}MAP.render();window.scrollTo({top:0})});
    if(!paused&&!UIS.confirmEnd)startTimer()},
  bars(v){const mx=Math.max.apply(null,v.v);const W=300,H=170,bw=44;let g='';for(let y=0;y<=mx;y+=2)g+=`<line x1="34" x2="${W-6}" y1="${140-y/mx*120}" y2="${140-y/mx*120}" stroke="#dce6ed"/><text x="28" y="${144-y/mx*120}" font-size="11" text-anchor="end" fill="#4d6576">${y}</text>`;
    v.v.forEach((n,i)=>{const x=46+i*64;g+=`<rect x="${x}" y="${140-n/mx*120}" width="${bw}" height="${n/mx*120}" rx="4" fill="#287bb5"/><text x="${x+bw/2}" y="${134-n/mx*120}" font-size="12" text-anchor="middle" fill="#183044">${n}</text><text x="${x+bw/2}" y="158" font-size="12" text-anchor="middle" fill="#183044">${esc(v.labs[i])}</text>`});
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar graph: ${v.labs.map((l,i)=>l+' '+v.v[i]).join(', ')}" style="width:100%;max-width:360px;display:block;margin:0 auto 12px">${g}<line x1="34" x2="${W-6}" y1="140" y2="140" stroke="#183044"/></svg>`},
  vFinish(el){
    const f=UIS.finished;if(!f){UIS.view='home';return MAP.render()}const s=f.subject;const ab=f.status==='abandoned';const n=f.responses.length;const mission=f.mode==='mission';
    el.innerHTML=`<section class="mp-card"><h1 class="mp-m">${ab?L('Test ended','انتهى الاختبار'):L('You finished!','أحسنت، لقد أنهيت!')}</h1><p>${sName(s)} · ${mName(f.mode)}</p><div class="mp-big">${n}</div><p>${L('questions completed','سؤالاً مكتملاً')}${mission?' · '+L(`${f.responses.filter(x=>x.correct).length} correct`,`${f.responses.filter(x=>x.correct).length} صحيحة`):''}</p><div class="mp-meter"><div style="width:${ab?Math.round(n/MODES[f.mode].max*100):100}%"></div></div>
      <div class="mp-grid" style="margin:12px 0"><div class="mp-metric"><div class="mp-label">${L('Working time','وقت العمل')}</div><strong>${dur(f.activeMs)}</strong></div><div class="mp-metric"><div class="mp-label">${L('Total time including breaks','الوقت الكلي مع الاستراحات')}</div><strong>${dur(f.endedAt-f.startedAt)}</strong></div></div>
      <p>${ab?L('Your answers were saved. You can start a new test whenever you are ready.','حُفظت إجاباتك. يمكنك بدء اختبار جديد متى شئت.'):L('Well done for completing your mission. Your results are saved for your parent to review.','أحسنت على إكمال مهمتك. حُفظت نتائجك ليراجعها ولي أمرك.')}</p><button class="mp-btn primary" id="mpHome">${L('Return to NWEA MAP','العودة إلى NWEA MAP')}</button></section><p class="mp-notice">${NOTE()}</p>`;
    $('#mpHome',el).onclick=()=>{UIS.finished=null;UIS.view='home';MAP.render()}},

  /* ----- parent dashboard ----- */
  parent(){const el=$('#mapParent');if(!el)return;const d=store.load();
    const off=s=>d.official.filter(x=>String(x.subject).toLowerCase().startsWith(s==='R'?'read':'math'));
    const offCard=s=>{const recs=off(s);const head=`<h3 class="mp-${SUBJ[s].cls}">${SUBJ[s].ico} ${SUBJ[s].name[0]}</h3><div class="mp-label">Official external result</div>`;
      if(!recs.length)return `<div class="mp-card ${SUBJ[s].cls}">${head}<div class="mp-big mp-${SUBJ[s].cls}" style="font-size:28px">Pending</div><p>${s==='M'?'Awaiting official Mathematics result.':'No official Reading record has been added on this device.'} Not shown as zero.</p></div>`;
      return `<div class="mp-card ${SUBJ[s].cls}">${head}${recs.map(r=>`<div class="mp-big mp-${SUBJ[s].cls}">${esc(r.overall_score)} <span style="font-size:18px">${esc(r.score_type||'')}</span></div><p>${esc(r.provider||'')} · ${esc(r.test_name||'')}<br>${r.lexile_range?'Lexile '+esc(r.lexile_range)+' · ':''}${esc(r.date||'')}</p>${(r.domains||[]).map(x=>`<div class="mp-domain"><div class="mp-row"><strong>${esc(x.name)}</strong><strong>${esc(x.score)}</strong></div>${x.range_low!=null?`<div class="mp-label">Reported range ${esc(x.range_low)}–${esc(x.range_high)}</div>`:''}</div>`).join('')}<p class="mp-notice">${r.questions_completed?esc(r.questions_completed)+' items completed · ':''}${r.duration_seconds?'reported duration '+dur(r.duration_seconds*1000)+'. ':''}${r.correct_answer_count==null?'Correct-answer count not supplied. ':''}${r.official_percentile==null?'Official percentile not supplied. ':''}${r.source?'Source: '+esc(r.source)+'.':''}</p><button class="mp-btn small warn mp-noprint" data-rm="${esc(r.id)}">Remove this record</button>`).join('<hr style="border:0;border-top:1px solid #dce6ed;margin:12px 0">')}</div>`};
    const formal=s=>d.sessions.filter(x=>x.subject===s&&x.status==='complete'&&MODES[x.mode].formal);
    const pooled=s=>{const rs=[];formal(s).forEach(x=>x.responses.forEach(r=>rs.push(r)));const out={};Object.keys(DOMAINS[s]).forEach(k=>{const dr=rs.filter(r=>r.dom===k);const e=estimate(dr);out[k]={n:dr.length,c:dr.filter(r=>r.correct).length,nas:NAS(e.theta),band:Math.round(100*e.sd),ev:dr.length>=12?'Reasonable':dr.length>=5?'Limited':'Insufficient'}});return out};
    const intCard=s=>{const fs=formal(s);const last=fs[fs.length-1];const a=d.active[s];
      if(!last)return `<div class="mp-card ${SUBJ[s].cls}"><h3 class="mp-${SUBJ[s].cls}">${SUBJ[s].name[0]} — independent practice</h3><div class="mp-metric"><div class="mp-label">${SUBJ[s].name[0]} NAS</div><strong>Not yet assessed</strong></div>${a?`<p class="mp-notice">A ${MODES[a.mode].name} is in progress (${a.responses.length} answered, ${a.status}).</p>`:''}</div>`;
      const pd=pooled(s);
      return `<div class="mp-card ${SUBJ[s].cls}"><h3 class="mp-${SUBJ[s].cls}">${SUBJ[s].name[0]} — independent practice</h3><div class="mp-grid"><div class="mp-metric"><div class="mp-label">Nawaf Adaptive Score (latest)</div><strong>${last.nas} <span style="font-size:15px;font-weight:500">± ${Math.round(100*last.sd)}</span></strong><div class="mp-label">${MODES[last.mode].name} · ${day(last.endedAt)} · ${last.responses.length} questions</div></div><div class="mp-metric"><div class="mp-label">Time (latest)</div><strong>${dur(last.activeMs)}</strong><div class="mp-label">working · ${dur(last.endedAt-last.startedAt)} elapsed · about ${Math.round(last.activeMs/1000/Math.max(1,last.responses.length))} s per question</div></div></div>
      <div class="mp-scroll" style="margin-top:10px"><table class="mp-tbl"><tr><th>Domain (all finished assessments pooled)</th><th>Questions</th><th>Correct</th><th>NAS estimate</th><th>Uncertainty</th><th>Evidence</th></tr>${Object.keys(pd).map(k=>`<tr><td>${DOMAINS[s][k]}</td><td>${pd[k].n}</td><td>${pd[k].c}</td><td>${pd[k].n?pd[k].nas:'—'}</td><td>${pd[k].n?'± '+pd[k].band:'—'}</td><td>${pd[k].ev}</td></tr>`).join('')}</table></div>
      ${fs.length>1?MAP.trend(fs):'<p class="mp-notice">A trend line appears after two finished assessments.</p>'}${a?`<p class="mp-notice">A ${MODES[a.mode].name} is in progress (${a.responses.length} answered, ${a.status}).</p>`:''}</div>`};
    const LINKS={R1:[['storymap','Story map'],['poetry','Poetry']],R2:[['mainidea','Main idea'],['textfeatures','Text features'],['comparecontrast','Compare & contrast']],R3:[['contextclues','Context clues'],['prefixsuffix','Prefixes & suffixes'],['wordhive','Word Hive']],M1:[['wordprob','Two-step word problems'],['multprops','Multiplication properties'],['g4wordprob','Multi-step word problems']],M2:[['placevalue','Place value'],['compfrac','Comparing fractions'],['g4equiv','Equivalent fractions']],M3:[['measure','Mass & volume'],['graphs','Graphs & data'],['area','Area & perimeter']],M4:[['geometry','Shapes & quadrilaterals'],['g4angles','Angles'],['g4symmetry','Symmetry']]};
    const sugg=['R','M'].map(s=>{const fs=formal(s);if(!fs.length)return `<div class="mp-domain">${SUBJ[s].ico} ${SUBJ[s].name[0]}: start with a Quick Check or Diagnostic to get suggestions based on evidence.</div>`;const pd=pooled(s);const ks=Object.keys(pd).filter(k=>pd[k].n>=4).sort((a,b)=>pd[a].nas-pd[b].nas);if(!ks.length)return `<div class="mp-domain">${SUBJ[s].ico} ${SUBJ[s].name[0]}: not enough evidence per domain yet.</div>`;const k=ks[0];
      return `<div class="mp-domain">${SUBJ[s].ico} <b>${DOMAINS[s][k]}</b> is currently the lowest ${SUBJ[s].name[0]} domain estimate (${pd[k].nas} ± ${pd[k].band}, ${pd[k].ev.toLowerCase()} evidence). Suggested: a ${SUBJ[s].name[0]} Learning Mission, and these existing missions:<div class="mp-row mp-noprint" style="justify-content:flex-start;margin-top:6px">${LINKS[k].map(([id,n])=>`<button class="mp-btn small" data-go="${id}">${n}</button>`).join('')}</div></div>`}).join('');
    const hist=d.sessions.slice().reverse().slice(0,30).map(x=>`<tr><td>${day(x.endedAt)}</td><td>${SUBJ[x.subject].name[0]}</td><td>${MODES[x.mode].name}</td><td>${x.responses.length}</td><td>${MODES[x.mode].formal&&x.status==='complete'?x.nas+' ± '+Math.round(100*x.sd):'—'}</td><td>${dur(x.activeMs)} / ${dur(x.endedAt-x.startedAt)}</td><td>${esc(x.completionReason)}</td></tr>`).join('');
    const c=counts();const cnt=(s,p)=>Object.keys(DOMAINS[s]).map(k=>`${k} ${c[s+'|'+p+'|'+k]||0}`).join(' · ');
    const seen=s=>Object.keys(d.exposure).filter(id=>BY_ID[id]&&BY_ID[id].subj===s).length;const tot=s=>ITEMS.filter(i=>i.subj===s&&i.pool==='A').length;
    el.innerHTML=`<p><b>Independent MAP-style practice.</b> Not affiliated with NWEA. Official records and independent practice evidence are kept separate. Everything in this section is stored on this device only; it is not sent to the cloud sheet or the family page.</p>
    <h3>Official external results</h3><div class="mp-grid">${offCard('R')}${offCard('M')}</div>
    <div class="mp-card mp-noprint" style="margin-top:12px"><div class="mp-row" style="justify-content:flex-start"><label class="mp-btn small" style="display:inline-flex;align-items:center">Import baseline file (.json)<input type="file" id="mpFile" accept=".json,application/json" hidden></label><button class="mp-btn small" id="mpPasteBtn">Paste baseline JSON</button><button class="mp-btn small" id="mpManBtn">Add a record by hand</button></div><div id="mpImpMsg" class="mp-notice"></div>
      <div id="mpPaste" hidden><textarea id="mpPasteTa" rows="5" style="width:100%" placeholder="Paste the contents of baseline.json here"></textarea><br><button class="mp-btn small primary" id="mpPasteGo">Import</button></div>
      <div id="mpMan" hidden class="mp-stack"><div class="mp-row" style="justify-content:flex-start"><select id="mfS"><option>Reading</option><option>Mathematics</option></select><input type="text" id="mfT" placeholder="Test name" size="26"><input type="date" id="mfD"><input type="text" id="mfK" value="RIT" size="5" aria-label="Score type"><input type="number" id="mfO" placeholder="Overall score" style="width:130px"><input type="text" id="mfL" placeholder="Lexile range (optional)" size="18"></div><div class="mp-label">Domain scores (optional): one per line as  name, score, low, high</div><textarea id="mfDom" rows="3" style="width:100%"></textarea><div><button class="mp-btn small primary" id="mfGo">Save record</button></div></div></div>
    <h3 style="margin-top:18px">Independent practice (internal)</h3><div class="mp-stack">${intCard('R')}${intCard('M')}</div>
    <p class="mp-notice"><b>How to read this.</b> NAS (Nawaf Adaptive Score) = 500 + 100 × the ability estimate from this app's own one-parameter (Rasch) model. It is an experimental internal scale: not RIT, not certified, not a percentile and not a grade equivalent, and it must not be compared with the official score. Question difficulties are author estimates that have not been calibrated on real students, so treat the numbers as rough and watch the direction of change rather than single values. "±" is one posterior standard deviation.</p>
    <h3 style="margin-top:18px">Suggested learning missions</h3><div class="mp-card">${sugg}</div>
    <h3 style="margin-top:18px">Session history</h3><div class="mp-card mp-scroll">${hist?`<table class="mp-tbl"><tr><th>Date</th><th>Subject</th><th>Mode</th><th>Questions</th><th>NAS</th><th>Working / elapsed</th><th>Ended because</th></tr>${hist}</table>`:'<p>No sessions yet.</p>'}</div>
    <h3 style="margin-top:18px" class="mp-noprint">Records and question bank</h3><div class="mp-card mp-noprint mp-stack"><div class="mp-row" style="justify-content:flex-start"><button class="mp-btn small" id="mpXJ">Export JSON</button><button class="mp-btn small" id="mpXC">Export responses CSV</button><button class="mp-btn small" id="mpPrint">Printable report</button><label class="mp-btn small" style="display:inline-flex;align-items:center">Restore from exported JSON<input type="file" id="mpRestore" accept=".json,application/json" hidden></label></div>
      <p class="mp-notice" style="margin:0">Question bank ${BANK_VERSION} · engine ${ENGINE_VERSION}. Reading: assessment pool ${cnt('R','A')}; practice pool ${cnt('R','P')}. Mathematics: assessment pool ${cnt('M','A')}; practice pool ${cnt('M','P')}.<br>Questions already used in assessments on this device: Reading ${seen('R')} of ${tot('R')}, Mathematics ${seen('M')} of ${tot('M')}. Used questions are never repeated in an assessment unless you release them here.</p>
      <div class="mp-row" style="justify-content:flex-start"><button class="mp-btn small" data-rel="R">Release used Reading questions</button><button class="mp-btn small" data-rel="M">Release used Mathematics questions</button><button class="mp-btn small warn" id="mpWipe">Delete all MAP data on this device</button></div></div>`;
    const msg=t=>{$('#mpImpMsg',el).textContent=t};
    const imp=txt=>{let o;try{o=JSON.parse(txt)}catch(e){return msg('That is not valid JSON.')}const r=importBaseline(o);if(r.error)return msg('Nothing to import.');MAP.parent();$('#mpImpMsg').textContent=r.added?`Imported ${r.added} official record${r.added>1?'s':''}.`+(r.skipped?` ${r.skipped} already present, skipped.`:''):r.skipped?'Already imported earlier. Nothing was added.':'No scored assessment found in that file.'};
    $('#mpFile',el).onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(imp)};
    $('#mpPasteBtn',el).onclick=()=>{$('#mpPaste',el).hidden=!$('#mpPaste',el).hidden};$('#mpPasteGo',el).onclick=()=>imp($('#mpPasteTa',el).value);
    $('#mpManBtn',el).onclick=()=>{$('#mpMan',el).hidden=!$('#mpMan',el).hidden};
    $('#mfGo',el).onclick=()=>{const o=$('#mfO',el).value;if(o==='')return msg('Enter the overall score.');const doms=$('#mfDom',el).value.split('\n').map(l=>l.split(',').map(x=>x.trim())).filter(a=>a[0]&&a[1]).map(a=>({name:a[0],score:+a[1],range_low:a[2]?+a[2]:null,range_high:a[3]?+a[3]:null}));
      const r=addOfficial({provider:'NWEA',subject:$('#mfS',el).value,test_name:$('#mfT',el).value.trim(),date:$('#mfD',el).value,score_type:$('#mfK',el).value.trim()||'RIT',overall_score:+o,lexile_range:$('#mfL',el).value.trim(),domains:doms,source:'Entered by parent',correct_answer_count:null,official_percentile:null});MAP.parent();$('#mpImpMsg').textContent=r.added?'Record saved.':'An identical record already exists. Nothing was added.'};
    el.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{if(b.dataset.sure){removeOfficial(b.dataset.rm);MAP.parent()}else{b.dataset.sure=1;b.textContent='Tap again to remove'}});
    el.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{try{const m=MODULES.find(x=>x.id===b.dataset.go);if(!m)return;goHome();openModule(m)}catch(e){}});
    el.querySelectorAll('[data-rel]').forEach(b=>b.onclick=()=>{if(b.dataset.sure){releaseExposure(b.dataset.rel);MAP.parent()}else{b.dataset.sure=1;b.textContent='Tap again: earlier questions may then repeat'}});
    const dl=(name,text,type)=>{try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}catch(e){}};
    $('#mpXJ',el).onclick=()=>dl('nawaf-map-records.json',JSON.stringify(Object.assign({exportedAt:new Date().toISOString(),bankVersion:BANK_VERSION,engineVersion:ENGINE_VERSION,scale:'NAS = 500 + 100*theta (internal, not RIT)'},store.load()),null,1),'application/json');
    $('#mpXC',el).onclick=()=>{const rows=[['session_id','subject','mode','status','completion_reason','seq','item','item_version','domain','competency','difficulty_b','correct','active_seconds','answered_at','session_nas','session_sd_nas']];store.load().sessions.forEach(x=>x.responses.forEach(r=>rows.push([x.id,x.subject==='R'?'Reading':'Mathematics',MODES[x.mode].name,x.status,x.completionReason,r.seq,r.item,r.itemVersion,r.dom,r.comp,r.b,r.correct?1:0,Math.round((r.activeMs||0)/1000),new Date(r.answeredAt).toISOString(),x.nas,Math.round(100*x.sd)])));dl('nawaf-map-responses.csv',rows.map(r=>r.map(v=>/[",\n]/.test(String(v))?'"'+String(v).replace(/"/g,'""')+'"':v).join(',')).join('\n'),'text/csv')};
    $('#mpPrint',el).onclick=()=>{document.body.classList.add('mp-print');const off=()=>{document.body.classList.remove('mp-print');window.removeEventListener('afterprint',off)};window.addEventListener('afterprint',off);try{window.print()}catch(e){}setTimeout(off,60000)};
    $('#mpRestore',el).onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(txt=>{let o;try{o=JSON.parse(txt)}catch(e2){return msg('That is not valid JSON.')}if(!o||!Array.isArray(o.sessions))return msg('That file is not a MAP export.');const cur=store.load();const ids=new Set(cur.sessions.map(x=>x.id));let n=0;o.sessions.forEach(x=>{if(x&&x.id&&!ids.has(x.id)){cur.sessions.push(x);n++}});cur.sessions.sort((a,b)=>a.endedAt-b.endedAt);Object.keys(o.exposure||{}).forEach(k=>{cur.exposure[k]=Math.max(cur.exposure[k]||0,o.exposure[k])});const oi=new Set(cur.official.map(x=>x.id));(o.official||[]).forEach(x=>{if(x&&x.id&&!oi.has(x.id))cur.official.push(x)});store.save(cur);MAP.parent();$('#mpImpMsg').textContent=`Restored ${n} session${n===1?'':'s'}; nothing was overwritten.`})};
    const w=$('#mpWipe',el);w.onclick=()=>{if(w.dataset.sure){store.wipe();MAP.parent();if(isOpen()){UIS.view='home';MAP.render()}}else{w.dataset.sure=1;w.textContent='Tap again to delete everything'}}},
  trend(fs){const pts=fs.slice(-12);const lo=Math.min.apply(null,pts.map(x=>x.nas-100*x.sd)),hi=Math.max.apply(null,pts.map(x=>x.nas+100*x.sd));const W=520,H=150,px=i=>40+i*(W-70)/Math.max(1,pts.length-1),py=v=>120-(v-lo)/Math.max(1,hi-lo)*100;
    return `<div class="mp-label" style="margin-top:12px">NAS across finished assessments (bars show ± 1 SD)</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="NAS trend: ${pts.map(x=>x.nas).join(', ')}" style="width:100%;max-width:560px"><polyline fill="none" stroke="#204c76" stroke-width="2" points="${pts.map((x,i)=>px(i)+','+py(x.nas)).join(' ')}"/>${pts.map((x,i)=>`<line x1="${px(i)}" x2="${px(i)}" y1="${py(x.nas-100*x.sd)}" y2="${py(x.nas+100*x.sd)}" stroke="#c38b2b" stroke-width="2"/><circle cx="${px(i)}" cy="${py(x.nas)}" r="4" fill="#204c76"/><text x="${px(i)}" y="${py(x.nas+100*x.sd)-5}" font-size="11" text-anchor="middle" fill="#183044">${x.nas}</text><text x="${px(i)}" y="142" font-size="10" text-anchor="middle" fill="#4d6576">${new Date(x.endedAt).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</text>`).join('')}</svg>`}
};
function nudge(){if(UIS.view!=='test'||UIS.nudgeOff||$('#mpNudge'))return;const s=active(UIS.subj);if(s&&s.status==='active'&&!UIS.feedback&&!UIS.confirmEnd&&s.activeMs-(s.lastBreakAt||0)>18*60000){const sel=s.current&&s.current.choice;if(sel==null)MAP.render()}}
G.MAP=MAP;

/* hook into the existing app without changing its own functions */
try{
  const _rm=renderMap;renderMap=function(){_rm.apply(this,arguments);try{MAP.tile();if(isOpen()&&UIS.view!=='test')MAP.render()}catch(e){console.error(e)}};
  const _gh=goHome;goHome=function(){try{MAP.close()}catch(e){}return _gh.apply(this,arguments)};
  const _om=openModule;openModule=function(){try{MAP.close()}catch(e){}return _om.apply(this,arguments)};
  const _rp=renderParent;renderParent=function(){_rp.apply(this,arguments);try{MAP.parent()}catch(e){console.error(e)}};
  ['topHome','homeBtn2'].forEach(id=>{const b=document.getElementById(id);if(b)b.onclick=()=>goHome()});
  root();renderMap();
}catch(e){console.error('MAP module could not attach',e)}
})(typeof globalThis!=='undefined'?globalThis:this);
