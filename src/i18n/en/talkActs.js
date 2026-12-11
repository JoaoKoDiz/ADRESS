// Inglês das ATIVIDADES dos moradores: espelho exato de ACTS (data.js). O que cada um estava fazendo quando a campainha
// tocou: A([1ª vez], [quando você volta], [entrega certa]). Mesmas chaves, mesma ordem, mesmo número de trios em cada grupo e
// listas do mesmo tamanho: o motor (logic.js) escolhe pelo índice no português e usa o item de mesmo índice aqui.
//
// Adaptação criativa (não tradução literal), inglês natural dos EUA, mesmo tom aconchegante e meio cômico.
//  · Aberturas que o motor sabe encurtar para "I was …" quando falta espaço (shortReactEn), usadas onde o português usa as dele:
//      'Sorry it took me a sec, I was ' (Desculpa a demora, tava) · 'Ran to the door: I was ' (Atendi correndo: tava) ·
//      'You caught me ' (Você me pegou) · 'I was ' (Eu estava).
//  · Nunca citam cor nem posição da casa (só a informação da pista cita).
//  · A encomenda é "package" (o motor troca por "letter"/"milk" nos serviços com carta/leite) só onde o português troca
//    "caixa"/"encomenda"; caixas que o português não troca ("caixas" no plural, "da caixa") ficam "box(es)". No burgo, "parcel".
//  · Reações da entrega certa que falam do CONTEÚDO do pacote seguem as portuguesas (as que CARGO_OK_DROP tira com carta/leite):
//    "Must be …", "Lighter than a feed sack", "One more bag", "the party gift".
const A = (first, back, ok) => [first, back, ok];

export const ACTS_EN = {
  // ---- subúrbio (Bairros 1–5 e casas dos bairros de cidade) ----
  home: [
    A(['I left my plate on the table to get the door.', "I'm in the middle of lunch, you know."], ["I'd already gone back to my lunch."], ['Made it before dessert!']),
    A(['I paused my soap right at the big finale.', 'You rang right when my soap was on.'], ['Paused my soap again.'], ['And I can still catch the end of my soap!']),
    A(['You caught me napping on the couch.', 'The doorbell woke me up from my nap.'], ['I barely got my eyes closed.'], ['Worth the interrupted nap!']),
    A(["I'm fixing the shower with duct tape.", 'I left the shower half-fixed to get the door.'], ["The shower's still dripping, by the way."], ['Must be the part for the shower! About time.']),
    A(["I've got a cake in the oven and the timer's running.", 'Got the door with flour all over my hands.'], ["The cake's almost done."], ['Right as the cake came out of the oven!']),
    A(['I left my sister hanging on the phone.', 'Got the door with the phone in my other hand.'], ["My sister's still on the line."], ['Gotta tell my sister it came!']),
    A(["I'm building a dresser and there's a screw left over.", 'Left the dresser manual open to page twelve.'], ["The dresser's still crooked."], ['Must be the screw the dresser was missing!']),
    A(["The family's arguing over whether the mixer was worth it.", 'Nobody here will admit who bought the mixer.'], ['The great mixer debate rages on.'], ['Must be the mixer! Debate over.']),
    A(['I left the iron standing up to get the door.', "There's a pile of ironing waiting for me."], ["The iron's heating up in there."], ['Great! Now back to the ironing pile.']),
    A(['I was stuck on a seven-letter crossword clue.', 'Know a seven-letter word for “late”?'], ['Still missing that seven-letter word.'], ['Oh, it came! And I got the word: “overdue.”']),
    A(["I interrupted my grandson's guitar lesson.", "My grandson's learning guitar, pardon the noise."], ["The guitar in there hasn't stopped."], ['Must be the new guitar string!']),
    A(["I'm mid-cleaning, with the mop bucket in the hall.", "Careful, the floor's still wet in here."], ["The floor hasn't even dried yet."], ['And right after I finished cleaning. Lovely.']),
    A(['I stepped out in the middle of a video call.', 'I left my camera on in a meeting.'], ["The meeting's still going."], ['Now I can show it off in the meeting!']),
    A(['I walked out of a game of dominoes halfway through.', 'I was winning at dominoes, you know.'], ['The dominoes crew is waiting on me.'], ['Finally! And I won at dominoes, too.']),
    A(["I've been looking for the remote for half an hour."], ["The remote still hasn't turned up."], ['Now I just have to find the remote.']),
    A(["Got the door with dye in my hair, don't stare."], ["The dye's been on way too long now."], ['Made it before I rinsed my hair!']),
    A(["The game's on the radio and it's tied.", "Got the game on the radio, second half."], ['Still tied.'], ['It came, and my team scored! Good day.']),
    A(["There's cheese bread in the oven, so I'll be quick."], ['The cheese bread smells about ready.'], ['Right on time with the cheese bread!']),
  ],
  raizes: [   // Bairro 1: o bairro mais antigo
    A(["Forty years living here and I've never seen so many packages."], ["Forty years here and I've never had so many visits."], ['Forty years here, and a package can still surprise me.']),
    A(['I was sorting old photos into an album.'], ['Still working on the photo album.'], ['This one goes in the album: the package that came!']),
    A(['Sorry it took me a sec, I was making coffee in a cloth filter, the old way.'], ["The coffee's done dripping."], ["Here it is, and the coffee's ready!"]),
    A(['I thought you were the paperboy.'], ["The paperboy hasn't come by yet either."], ['Better than the Sunday paper!']),
  ],
  praca: [    // Bairro 2: a praça no meio
    A(['Just got back from my walk around the plaza.', 'I was counting my laps around the plaza.'], ['Was just heading back to the plaza.'], ["Great! I'll open it on a bench in the plaza."]),
    A(['Ran to the door: I was playing checkers with the plaza crowd.'], ['The checkers crowd is waiting on me.'], ["It's here! Gotta show the folks at the plaza."]),
  ],
  obra: [     // Bairro 3: cavaletes de obra
    A(['That roadwork started at seven in the morning.', 'With all the roadwork, I almost missed the doorbell.'], ["The roadwork's still going, and so are you."], ['Made it, even with the street full of barricades!']),
    A(["I'm on the phone with the city, complaining about the roadwork."], ['The city still has me on hold.'], ['Got here before the city picked up!']),
  ],
  desvio: [   // Bairro 4: ruas bloqueadas
    A(["With all these detours, I wasn't expecting visitors.", 'They closed another street today, you know?'], ["They're still closing streets out there."], ['Made it, even with all those detours. Congrats!']),
  ],
  comercio: [ // Bairro 5: postos e comércio
    A(['Went to the gas station for bread, came back with a keychain.', 'I just got back from shopping.'], ["I haven't even put the groceries away."], ["It's here! One more bag to put away."]),
  ],
  // ---- cidade ----
  cidade: [
    A(['I was at the window, watching the city go by.'], ['The bustle out there never stops.'], ["Nice! The city's feeling generous today."]),
    A(['With all these buildings, the sun only gets here after lunch.'], ["The sun hasn't even hit my window yet."], ['Beat the sun here!']),
    A(['You caught me hunting for cell signal around the house.'], ['Still just one bar.'], ["Oh, it's here! Better than cell signal."]),
  ],
  transito: [ // Bairros 7 e 8: engarrafamentos
    A(['With this traffic jam, the honking never stops.', 'Heard the doorbell through all that honking.'], ['The honking continues.'], ['Made it, even with all this traffic!']),
    A(['I gave up on driving anywhere today, with this traffic.'], ["Traffic's still stuck, huh?"], ["Finally! And I didn't even have to sit in traffic."]),
  ],
  alto: [     // Bairro 8: prédios de nove andares
    A(['I took the stairs down nine floors to get the door.'], ['Up and down nine floors, again.'], ["Great! Now it's nine floors back up."]),
  ],
  ladeira: [  // Bairro 9: encostas
    A(['I just hauled my groceries up the hill.'], ['Still catching my breath.'], ["It's here, and I didn't even have to climb the hill!"]),
    A(['My granny cart rolled down the hill all by itself.'], ["My cart's still down at the bottom."], ["It's here! Made it up easier than my cart did."]),
  ],
  canal: [    // Bairro 11: o canal no meio
    A(['I was fishing in the canal and catching nothing.'], ["The fish still aren't biting."], ["It's here! Beats fishing with no fish."]),
    A(['The wind off the canal took my hat.'], ['The hat never came back.'], ["Good! At least the wind didn't take this."]),
  ],
  bonde: [    // Bairro 12: bondinhos
    A(['The trolley went by and all my dishes rattled.', 'Heard the doorbell between one trolley and the next.'], ['Here comes another trolley.'], ['More on time than the trolley!']),
    A(['Missed the trolley by a minute, again.'], ["The next trolley still hasn't come."], ['Beat the next trolley!']),
  ],
  avenida: [  // Bairro 14: a avenida
    A(["You can't hear a thing over the avenue.", 'I waited twenty minutes for the light to change.'], ["The avenue's as loud as ever."], ["Oh, it's here! And you dodged the avenue traffic?"]),
  ],
  cachoeira: [ // Bairro 23
    A(['With the waterfall roaring, I almost missed the doorbell.', 'The mist from the falls fogged up my glasses.'], ["The waterfall's still at full volume."], ["Finally! I'll open it to the sound of the falls."]),
    A(['Sorry it took me a sec, I was showing some tourists the waterfall.'], ['The tourists are still taking pictures.'], ['Great! Even the tourists clapped.']),
    A(['Laundry never dries with all this humidity.'], ["The laundry's still damp."], ['And it got here bone-dry. A miracle!']),
  ],
  outono: [   // Bairro 22: o bosque
    A(['The wind scattered the leaves I just raked.'], ['The wind scattered them all over again.'], ["It's here! And not a single leaf in the box."]),
    A(['I was having tea, watching the leaves turn.'], ['My tea went cold.'], ["It's here! I'll open it over another cup."]),
    A(['Just got back from picking mushrooms in the woods.'], ['The mushrooms are soaking.'], ['Nice! Lucky day: mushrooms and a package.']),
    A(["I'm roasting chestnuts in the oven."], ['The chestnuts all popped.'], ["Oh, it's here! Want a chestnut? They're warm."]),
    A(["I'm knitting a scarf for fall."], ['The scarf grew a few more inches.'], ['Must be the yarn for my scarf!']),
    A(['The squirrels stole my walnuts again.'], ['The squirrels are still on the loose.'], ["It's here, and the squirrels didn't get it!"]),
  ],
  apt: [
    A(["Took the stairs. The elevator's broken again.", 'I waited ten minutes for the elevator.'], ["The elevator's still out."], ['Finally! Now I get to carry this up the stairs.']),
    A(["The intercom's dead, I heard you through the window."], ["The intercom's still dead."], ['Made it, even without the intercom!']),
    A(['I stepped out of the condo board meeting for this.', 'The condo board is debating what to paint the hallway.'], ['The board still hasn\'t picked a color.'], ['Great, now I can skip the meeting!']),
    A(["I'm working from home and my boss is online.", 'Came down in my slippers, mid-workday.'], ['My boss already asked where I went.'], ['Made it before quitting time!']),
    A(['The drill in the apartment upstairs never stops.'], ['The drill is back.'], ['Great! Now if only that drill would stop.']),
    A(["I'm still unpacking from the move.", "Moved in last week and still can't find my pots."], ['One more package for the moving pile.'], ["Another package! But this one's welcome."]),
    A(["I'm blowing up balloons for my daughter's birthday."], ['Only about twenty balloons to go.'], ['Must be the party gift! Right on time.']),
    A(['I ran down thinking you were the pizza.'], ["The pizza still isn't here."], ['Not the pizza, but still great!']),
    A(['Ran to the door: I was in the laundry room, waiting on a washer.'], ["The washer's still on spin."], ['Made it before my laundry was dry!']),
    A(['I was working out in the living room, video and all.'], ["The workout video's on pause."], ["It's here! A well-earned break."]),
  ],
  shop: [     // prédios comerciais: quem atende é o dono da loja
    A(['I left a customer waiting at the counter.', "I'm running the store alone today."], ['The customer at the counter is still waiting.'], ['Must be the stock that was missing from the shelf!']),
    A(['You caught me setting up the window display.', 'I left the window display half done.'], ["The display's still half done."], ["It's here! This goes straight in the window."]),
    A(["I'm closing out the register and it doesn't add up."], ["The register still doesn't add up."], ['Great! Now at least the inventory adds up.']),
    A(["It's sale day, the store's packed."], ["The sale's a big hit, you know."], ['Just in time for the sale!']),
    A(['I was counting stock in the stockroom.'], ['Lost count of the stock again.'], ['One more item in stock. Great!']),
    A(['I thought you were my supplier, who\'s late again.'], ["The supplier still hasn't shown up."], ["Finally, the supplier's package!"]),
    A(['Sorry it took me a sec, I was changing the price tags.'], ['Only about a hundred tags to go.'], ["Oh, it's here! Straight to the shelf."]),
    A(["I'm eating lunch at the counter. Sorry, mouth full."], ['My counter lunch went cold.'], ['Finally! Lunch and a package on the same day.']),
  ],
  ware: [     // galpões: o encarregado
    A(["I'm checking the shipment invoice.", "Today's shipment came in all mixed up."], ["Still haven't finished checking it."], ['Must be the item missing from the invoice!']),
    A(["Shift change, everybody's heading out."], ["The shift already changed, and you're still around."], ['Made it before the end-of-shift whistle.']),
    A(["I'm in the middle of the warehouse inventory."], ['Lost count of the boxes again.'], ["One more package for inventory, but this one's ours."]),
    A(["The crew's on coffee break."], ["Coffee break's over."], ['Right on break! Perfect.']),
    A(['We tag a thousand boxes a day around here.'], ['Another hundred boxes tagged since your last visit.'], ["This one we don't even have to tag!"]),
  ],
  portaria: [ // prédios contemporâneos: quem atende é a portaria
    A(['Nobody told the front desk about this delivery.', "I'm buzzing every floor."], ['Still buzzing, no answer.'], ["Found the resident! It's ours after all."]),
    A(['I was logging visitors in the book.'], ['I logged your visit in the book, you know.'], ['Logged in the book: delivery received.']),
    A(['Ran to the door: I was watching the garage cameras.'], ['The cameras saw you coming back.'], ['Great! The cameras got it all.']),
    A(['The manager wants even the tape on the boxes checked.'], ['Checked the tape again.'], ["Checked it all: it's ours, all right!"]),
    A(["The main elevator's under maintenance today."], ["The elevator's still under maintenance."], ["Delivery received. I'll take the stairs, I guess."]),
  ],
  // ---- Penumbra (Bairro 19): sempre noite ----
  noite: [
    A(['I was already in my pajamas.', "I was off to bed, but that's okay."], ['I went back to bed, and you came back too.'], ['A package at night! What a nice surprise.']),
    A(['I left my dinner on the table.'], ["Dinner's gone cold."], ['Just in time for after-dinner coffee.']),
    A(['With these blackouts, I keep a flashlight by the door.'], ['Got the flashlight in hand already.'], ['Beat the next blackout!']),
    A(['I was on the last episode of my show.'], ['Paused my show again.'], ['Now I can finish my show in peace.']),
    A(["I can't sleep, so I actually appreciate the visit."], ["Sleep just won't come."], ['There. Maybe now I can sleep.']),
    A(['Just got home from the night shift.'], ["Haven't even taken off my uniform."], ['Got here right when I did.']),
    A(['That sign out there blinks in my window all night long.'], ["The sign's still blinking."], ["It's here! Even the sign blinked brighter."]),
  ],
  lojaNoite: [
    A(['I was already pulling down the shutter.', 'Kept the store open late to close out the register.'], ['Still closing out the register.'], ['Made it before I closed!']),
    A(['At night, the only customers are hungry ones.'], ['Another hungry customer, and here you are.'], ["It's here! Best customer of the night."]),
  ],
  galpaoNoite: [
    A(["Night shift around here, everything's slow."], ["The shift still isn't over."], ['Nice! Signed for by the night shift.']),
    A(["I'm on watch tonight, and nobody told me about this."], ['Still on watch.'], ["Oh, it's here! I'll log it on my rounds."]),
  ],
  portariaNoite: [
    A(["I'm the night concierge, and nobody told me about this."], ['The night just keeps going.'], ["Finally! I'll log it in the night book."]),
    A(['You caught me playing the radio low to stay awake.'], ["The radio's still on low."], ["Great! Now I'm wide awake."]),
  ],
  // ---- Veneza ----
  ven: [
    A(['I left the pasta water boiling.', "I'm rolling out fresh pasta, mind the flour."], ["The pasta's al dente by now."], ['Beat the pasta! Perfetto.']),
    A(['I thought you were the boatman with the fish.', 'I was waiting for the market boat.'], ["The fish boat still hasn't come by."], ['Beat the market boat!']),
    A(['Mamma mia, the tide came in and soaked my rug again.'], ['Still drying out the rug.'], ['Bone-dry, even with the tide!']),
    A(['Sorry it took me a sec, I was having a coffee, watching the canal.'], ['My coffee went cold again.'], ["It's here! One more reason for another coffee."]),
    A(['I was blasting opera on the radio.'], ["The opera's in the final act."], ['This deserves a “bravo”!']),
    A(["The tourists won't stop photographing my door."], ['More tourists taking pictures of my door.'], ["It's here! And no tourist took it."]),
    A(['Just got back from the Rialto market.'], ['Still putting away my market haul.'], ['Lovely! Right in with the tomatoes from the market.']),
    A(["I'm following my nonna's recipe."], ["Nonna's recipe has one more step."], ["Nonna would be proud: it's here!"]),
    A(["Ran to the door: I was tuning my mandolin for Saturday's party."], ["The mandolin's out of tune again."], ['Must be the new mandolin string!']),
    A(["I'm painting masks for Carnevale."], ['The paint on the masks is still wet.'], ["Ah, it's here! Must be the glitter for the masks."]),
    A(['I was chatting window to window, as usual.'], ['The window chat goes on.'], ['Gotta spread the word, window to window!']),
  ],
  // ---- Morro ----
  fav: [
    A(["I'm making Sunday lunch for the whole family."], ['The beans are almost done.'], ['Made it before Sunday lunch!']),
    A(['The propane ran out mid-rice.'], ['Still no propane. Just you.'], ['Not the propane, but this works too!']),
    A(['The internet died right in the middle of a call.'], ["The internet's still down."], ["Finally! Better than the internet, which still isn't back."]),
    A(["Sorry about the loud music, it's samba practice."], ['Samba practice is still going.'], ["Great! Now there'll be samba to celebrate."]),
    A(['I just climbed the stairs with six grocery bags.'], ['Still winded from those stairs.'], ["It's here! And I didn't even have to go down for it."]),
    A(["I'm doing some mending for a customer."], ["The mending's almost done."], ['Must be the thread I ordered!']),
    A(["I'm helping my son with his homework."], ["The math homework's still tough."], ["It's here! Now back to the math homework."]),
    A(["I'm doing a client's nails in the kitchen."], ['My nail client is waiting.'], ['Must be the new nail polish! Right on time.']),
    A(['Did the street dogs adopt you already?'], ['The dogs are still keeping an eye on you.'], ['Nice! And the dogs approve.']),
    A(["I'm selling ice pops out the window, one sec."], ['Another ice pop sold.'], ["Oh, it's here! That's worth an ice pop on the house."]),
  ],
  // ---- Colheita ----
  farm: [
    A(["I'm brewing coffee through a cloth filter."], ["The coffee's done."], ["And the coffee's ready! Perfect timing."]),
    A(["I'm turning this week's cheeses."], ['The cheeses are still curing.'], ["Must be the rennet for the cheese! It's here."]),
    A(['The radio said rain, so I was bringing everything in.'], ['The rain never even showed up.'], ['Beat the rain. Wonderful.']),
    A(["I'm stirring a pot of dulce de leche.", "Can't leave the pot, or it'll stick."], ['The dulce de leche is almost ready.'], ['Just right, like the dulce de leche!']),
    A(['The tractor stalled and I had my head in the engine.'], ["The tractor's still sputtering."], ['Must be the tractor part! About time.']),
    A(["I'm sorting greens for tomorrow's farmers market."], ['Still gotta tie the bunches.'], ['Finally! Good day on the farm.']),
    A(['You caught me stretching fence wire.'], ['The fence wire slipped loose again.'], ["Must be the new wire! It's here."]),
    A(["I'm sorting pumpkin seeds."], ['Seeds all over the table.'], ['Great! The seeds I was waiting for.']),
    A(["Homemade bread's in the wood oven."], ["The crust's coming along."], ['Here with the bread still warm!']),
    A(['Did you close the gate? Otherwise the chickens get out.'], ['Checked the gate again.'], ["It's here! And the gate's closed, right?"]),
  ],
  celeiro: [  // celeiros e galpões da roça
    A(["I'm fixing the milking machine."], ["The milker's still in pieces."], ['Must be the part for the milker!']),
    A(['I was stacking feed sacks.'], ['About ten more sacks to stack.'], ["It's here! Lighter than a feed sack."]),
    A(["I'm getting the harvest in before the rain."], ['The harvest is almost all in.'], ['Nice! It goes in with the harvest.']),
    A(['Sorry it took me a sec, I was sharpening the tools.'], ["The hoe's sharp now."], ['Must be the new hoe!']),
    A(['I was scraping the mud off the tractor.'], ["That mud won't come off the tractor."], ["Oh, it's here! The tractor can wait."]),
  ],
  // ---- Nevasca ----
  neve: [
    A(["Got the door in my gloves, the house is freezing."], ["Still haven't taken my gloves off."], ["Finally! I'll open it with a hot chocolate."]),
    A(["There's soup on the stove, so shut that door!"], ["The soup's boiling now."], ['Just in time for soup!']),
    A(['The kitchen pipe froze again.'], ["The pipe's still frozen."], ["Must be the pipe insulation! It's here."]),
    A(["I'm knitting a hat and I lost count of my stitches."], ['Lost count of the stitches again.'], ['Great! Must be the yarn I ran out of.']),
    A(["Ran to the door: I was trying to light the fireplace, and it won't catch."], ['The fire finally caught.'], ["And with the fire going. Perfect."]),
    A(["My car won't start in this cold."], ["The car still won't start."], ["Good thing you came, my car's not going anywhere."]),
    A(["I lost one glove and I'm looking for it."], ["The glove still hasn't turned up."], ["It's here! And my glove was in my pocket."]),
    A(["I'm making hot chocolate for the kids."], ['The hot chocolate went fast.'], ["It's here! That calls for a hot chocolate."]),
    A(['I was getting ready to go warm up at Grillby’s.'], ["I'm still stopping by Grillby’s later."], ['Nice! Now I can go to Grillby’s.']),
    A(['The snowplow came by early and woke everybody up.'], ['The snowplow should be back around.'], ['Beat the snowplow!']),
  ],
  // ---- Jardins (condomínio com lago, clube e parque) ----
  gard: [
    A(['I was on my walk around the lake.'], ['Still two laps around the lake to go.'], ["Oh, it's here! I earned it after that walk."]),
    A(['Just got back from the clubhouse, still in my towel.'], ["The towel's still wet."], ["Finally! I'm taking it to the clubhouse to show off."]),
    A(['The HOA group chat is fighting about the ducks in the lake.'], ['The group chat is still fighting about the ducks.'], ["Great! I'll post it in the HOA group chat."]),
    A(["I'm waiting on the community gardener."], ["The gardener still hasn't come."], ['Beat the gardener!']),
    A(['The gatehouse never said you were coming.'], ["The gatehouse still isn't telling me anything."], ["It's here! Not a word from the gatehouse."]),
    A(["I'm firing up a barbecue for my friends from the club."], ["The meat's almost done."], ["It's here! Must be the charcoal."]),
    A(['Just got back from my tennis lesson.'], ['Still holding my racket.'], ['Nice! Made my day, since I lost at tennis.']),
    A(["I'm picking out paint for the living room wall."], ["Still haven't decided on the paint."], ["Oh, it's here! Must be the paint swatches."]),
    A(['You caught me pushing my grandson on the park swings.'], ['My grandson wants more swinging.'], ['Finally! My grandson is going to love this.']),
  ],
  // ---- Modernista ----
  mdh: [
    A(['The architect came by again to move a wall.'], ["The wall still hasn't moved."], ["Great! Must be the architect's lamp."]),
    A(["I'm assembling a designer chair with no manual."], ['The chair still has pieces left over.'], ['Must be the piece the chair was missing!']),
    A(['I was listening to bossa nova on vinyl.'], ['I already flipped the record.'], ["It's here! That calls for another bossa nova record."]),
    A(['Sorry it took me a sec, I was meditating.'], ['So much for my meditation.'], ["It's here! Inner peace restored."]),
    A(["I'm hanging a picture that insists on being crooked."], ["The picture's still crooked."], ['Nice! The picture can wait.']),
    A(['Did the gate arm take forever for you too?'], ['That gate arm is still slow.'], ['Made it, even with that gate arm!']),
    A(["I've been waiting on the landscaper for a week."], ['Still no sign of the landscaper.'], ['Beat the landscaper!']),
    A(['I was photographing the afternoon light.'], ['The light changed.'], ['Here in perfect lighting!']),
  ],
  'mds:cafe': [A(["I'm pulling an espresso for a customer."], ['Another coffee coming up.'], ['The coffee beans are here! Right on time.'])],
  'mds:bakery': [A(["The three o'clock batch is coming out."], ['The batch is out.'], ['Must be the yeast! Phew.'])],
  'mds:flowers': [A(["I'm putting together a wedding bouquet."], ["The bouquet's almost done."], ["Oh, it's here! Must be the new vases."])],
  'mds:books': [A(['Ran to the door: I was organizing the shelf by height.'], ["The shelf's still a mess."], ['Finally! More books for the shelf.'])],
  'mds:optic': [A(["I'm adjusting a customer's glasses."], ["The customer's glasses are still crooked."], ['Must be the new frames!'])],
  'mds:market': [A(["I'm restocking the shelves."], ['The shelves are empty again.'], ['More stock for the shelves. Great!'])],
  // ---- Operário ----
  row: [
    A(['Just got home from the night shift.'], ["Haven't even taken off my work boots."], ['Great! Now I can sleep in peace.']),
    A(["I'm packing tomorrow's lunch."], ["Tomorrow's lunch is all packed."], ["It's here! It'll fit next to my lunchbox."]),
    A(['Trucks go by all day and the window rattles.'], ['Another truck going by.'], ['Made it through all those trucks!']),
    A(['I was listening to the morning radio show.'], ["The radio show's still on."], ["I'm calling in to the radio show to say it came."]),
    A(["I'm fixing the kitchen faucet."], ["The faucet's still dripping."], ['Must be the faucet repair kit!']),
    A(['You caught me playing poker with the garage crew.'], ['The poker game is waiting on me.'], ["It's here! I'll see that and raise you."]),
    A(['Just got back from the union meeting.'], ['The meeting picks back up tonight.'], ['Nice! Some good news today.']),
    A(["I'm filling the thermos with coffee."], ["Coffee's ready, if you want some."], ["Oh, it's here! Coffee and a package: day complete."]),
  ],
  'wsh:mech': [
    A(["I've got my head inside an engine.", 'Sorry about the greasy hands.'], ["The engine's still open."], ['Must be the engine gasket! Right on time.']),
    A(['The owner wants the car today, and the car wants next week.'], ["The car still isn't cooperating."], ['Finally! One less thing to wait on.']),
  ],
  'wsh:tire': [
    A(["I'm patching a flat tire."], ['Another flat just came in.'], ['Must be the inner tubes!']),
    A(["I'm checking the tire pressure on a truck."], ["The truck's still in line."], ['Great! Better than a flat tire.']),
  ],
  'wsh:tools': [
    A(["I'm sorting screws by size."], ['Still need to do the small screws.'], ["It's here! Must be the batch of screws."]),
    A(['A customer wants a screw “kind of like this one.”'], ["The customer still doesn't know which screw."], ["It's here! And I know exactly what it is."]),
  ],
  'wsh:market': [
    A(["I'm working the checkout line."], ['The checkout line keeps growing.'], ['Must be the stock for the shelf!']),
    A(["I'm weighing bananas for a customer."], ['The scale keeps sticking.'], ['Nice! Straight into stock.']),
  ],
  // ---- Lua ----
  moon: [
    A(['I was watering the greenhouse plants.'], ['The greenhouse plants asked for more water.'], ["Oh, it's here! The greenhouse plants will love it."]),
    A(['Sorry it took me a sec, I was calibrating my package radar.'], ["The radar's still out of whack."], ['My radar was right: it IS mine!']),
    A(['I was watching Earth through the porthole.'], ['Earth is still out there, gorgeous.'], ['Straight from Earth? How fancy!']),
    A(['Ran to the door: I was vacuuming moon dust out of the rug.'], ['The moon dust is all back.'], ['Not a speck of dust on it!']),
    A(['I thought you were my anti-gravity socks.'], ["The anti-gravity socks still haven't come."], ['Finally! Must be the anti-gravity socks.']),
    A(['I was helping fuel a rocket.'], ["The rocket's still fueling."], ['Beat the rocket launch!']),
    A(['You caught me eating comet soup out of a tube.'], ['The comet soup floated off again.'], ['Finally! Better than soup in a tube.']),
    A(['I was trying to tune in an Earth soap opera.'], ['Lost the signal from Earth again.'], ['Great! Even the Earth signal came back.']),
    A(['I jumped too high for the door and hit the ceiling.'], ['Hit the ceiling again.'], ["I'm jumping for joy. Carefully."]),
    A(['Sorry it took me a sec, I was napping, floating around my room.'], ['I drifted back into my nap.'], ["It's here! What a nice way to wake up."]),
  ],
  // ---- Medieval ----
  med: [
    A(['I have soup in the cauldron, so I shall be brief.'], ['The soup has boiled twice now.'], ['Just in time for the soup!']),
    A(['Your horse snorted at my window and gave me a fright.'], ['The snorting horse returns!'], ["It has come! I've grown fond of your snorting horse."]),
    A(['The hens got loose and I was gathering them one by one.'], ['One hen is still missing.'], ['Good! And every last hen is home.']),
    A(['I was spinning wool for the winter.'], ['The spindle keeps turning.'], ['Must be the new wool! What joy.']),
    A(['I was mending my rain cloak.'], ['The cloak still has a hole.'], ['Ah, it has come! The cloak can wait.']),
    A(['I am just back from market with a full basket.'], ['I have not even put away the turnips.'], ['At last! Along with the turnips from market.']),
    A(['I was making candles for the night.'], ['The candles are still soft.'], ['Here before nightfall. Good.']),
    A(['I took you for the tax collector.'], ['Thank heavens you are not the collector.'], ['Phew! Not taxes, a parcel.']),
    A(['My dough is in the bakery oven, and I am waiting on it.'], ['The bread has not baked yet.'], ['Here along with the bread!']),
    A(['I was patching a leak with straw.'], ['The leak is dripping again.'], ['Splendid! May it not rain before I open it.']),
    A(['I am stirring my home brew.'], ['The ale is still fermenting.'], ['It has come! That calls for a sip.']),
  ],
  'mvs:bakery': [A(['A batch is coming out, smell that.'], ['Another batch in the oven.'], ['Must be the new yeast! Right on time.'])],
  'mvs:smithy': [A(['Hot iron waits for no one, so be brief.'], ['The iron went cold while we talked.'], ['Must be the new tongs!'])],
  'mvs:tavern': [A(['The tavern is full and the tankards are empty.'], ['More tankards to fill.'], ['It has come! A round on the house… almost.'])],
  'mvs:textile': [A(['I am halfway through a cloth on the loom.'], ['The loom never stops.'], ['Must be the new thread!'])],
};
