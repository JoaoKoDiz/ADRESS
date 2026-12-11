// Inglês das tabelas restantes de falas das entregas: espelho exato de FEAT, REL, TWIN, LOT_VOICE, PICKUP_OPEN, PICKUP_ONE,
// PICKUP_WHO, LOT_EARLY, CARGO_SWAP, CARGO_OK_DROP e CARGO_OK (data.js). Mesmas chaves, mesma ordem, listas com o mesmo
// número de itens, funções com a mesma assinatura: o motor (logic.js) escolhe pelo índice no português e usa o item de mesmo
// índice aqui. Adaptação criativa em inglês natural dos EUA, mesmo tom aconchegante e meio cômico.
//
//  · FEAT_EN: atividades ligadas ao que a casa realmente tem, A([1ª vez], [quando você volta], [entrega certa]).
//    Aberturas que o motor encurta para "I was …" (shortReactEn), usadas só onde o português usa as dele:
//      'Sorry it took me a sec, I was ' · 'Ran to the door: I was ' · 'Answered dripping wet: I was ' · 'You caught me ' · 'I was '.
//    Depois de cada abertura vem um gerúndio/complemento que também funciona depois de "I was ".
//    Vocabulário alinhado com as pistas (clues.js): mural, shield, roof deck, mooring poles, planters, flowerpots…
//  · REL_EN: relação de lugar do ponto de vista do MORADOR ("the block across the street" = a quadra da frente dele).
//  · LOT_EN (lotes do BiteHop) — campos usados de cada item (x.o = o pedido oferecido, x.w = o pedido DESTE morador):
//      N ('Pizza'), n ('pizza' | 'fries'), a ('the pizza'), meu ('my pizza'), temp ('hot' | 'ice-cold' | 'cold' | 'fresh'), pl.
//    Verbos, pronomes e demonstrativos saem de pl aqui mesmo (is/are, it/them, that/those), sem depender de chegou/ta/esse/mine.
//    Além disso: x.who (só no tipo), x.deWho ("Miss Cida's"), x.praWho ('for Miss Cida'), x.list ('the two pizzas and the soda').
//  · LOT_EARLY_EN: x.lot (lote ou encomenda), x.where em inglês ('at the Diner', "at Miss Cotinha's gate",
//    'from the gas station attendant', 'at the West Stop'…).
//  · CARGO_SWAP_EN: regras [regex, troca] aplicadas às falas inglesas nos serviços com carta/leite (B1–B3, cartas do B7):
//    "package(s)" vira "letter(s)" / "bottle(s)"/"milk", "the label" vira "the envelope" (carta), e as frases específicas
//    das vozes (talkVoice.js) que falam de "pedir"/"abrir" ganham a versão de carta/leite, como no português.
//    "box", "mailbox" e "water tank" nunca são trocados (não são a encomenda).
//  · CARGO_OK_DROP_EN: reconhece as reações de entrega certa (ACTS_EN/FEAT_EN) que falam do CONTEÚDO do pacote — as mesmas
//    que CARGO_OK_DROP reconhece no português ("Must be …", "dog food", "Lighter than …", "One less box", "bag", "gift").
//  · Nunca citam cor nem posição da casa; nunca usam "van" (o motor troca "van" pela palavra do veículo).

const A = (first, back, ok) => [first, back, ok];
const cap = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
/** "that pizza" / "those fries". */
const dem = w => (w.pl ? 'those ' : 'that ') + w.n;
/** is/are, it/them, it's/they're conforme o item. */
const be = w => (w.pl ? 'are' : 'is');
const them = w => (w.pl ? 'them' : 'it');
const itS = w => (w.pl ? "they're" : "it's");

/** Atividades ligadas ao que a casa realmente tem (a chave é a característica; 'x:' vale para 'x:<qualquer coisa>'). */
export const FEAT_EN = {
  base: {
    // casas
    chimney: A(["I'm tending the wood stove.", 'I was feeding the fire, see the smoke?'], ["The stove's running low on firewood."], ["Great! I'll celebrate with a cake from the wood stove."]),
    dish: A(['Ran to the door: I was watching the game on the satellite dish.', 'The dish gets three hundred channels, and I was on the best one.'], ["I'd gone back to the game on the dish."], ['Oh, it came! And the dish caught the goal.']),
    solar: A(['I was cleaning the solar panels.'], ['The panels are still dusty.'], ['Finally! And the panels are soaking up the sun.']),
    tank: A(['I went up to check the water tank float.'], ['The water tank is still filling up.'], ['Got here before the water tank filled up!']),
    rooster: A(['The metal rooster on the roof swung the wrong way again.'], ['The rooftop rooster is still crooked.'], ['Great! Even the rooftop rooster looks happy.']),
    kite: A(["I'm trying to get a kite off my roof.", "There's a kite on my roof, and I was out with the bamboo pole."], ['The kite is still up there.'], ["It's here! Now if only the kite would come down."]),
    patch: A(['You caught me hunting for a matching tile for the patch.'], ["Still haven't found a matching tile."], ['Must be the tile for the patch!']),
    mailbox: A(['I was just about to straighten the mailbox.'], ['The mailbox is still crooked.'], ["It's here! Didn't even need the mailbox."]),
    fence: A(["I'm looking for the board that fell off the fence."], ['That fence board is gone for good.'], ['Must be the new fence board!']),
    fruit: A(['I was picking fruit off the tree to make jam.'], ["The jam's on the stove."], ['Great! Take some fruit for the road.']),
    bare: A(["I've been waiting for this tree to grow leaves since March."], ['The tree is still bare.'], ['Oh, it came! Before the tree got its leaves.']),
    cactus: A(['Sorry it took me a sec, I was repotting the cactus and pricked my finger.'], ['My finger still hurts.'], ['Finally! Careful, the cactus gets jealous.']),
    sunflowers: A(['I was watering the sunflowers.'], ['The sunflowers turned toward the sun again.'], ['Great! The sunflowers even turned to look.']),
    ballbush: A(['Ran to the door: I was trimming the bush into a perfect ball.'], ['The bush is still kind of square.'], ["It's here! The bush can wait."]),
    doghouse: A(['I was giving the dog a bath.', "Got the door with the dog's towel on my shoulder."], ['The dog ran off mid-bath.'], ["It's here! If it's dog food, the dog says thanks."]),
    pool: A(['You caught me in the inflatable pool, sorry about the water.'], ['I was already back in the pool.'], ["Great! I'll open it from inside the pool."]),
    trampoline: A(['The kids have been on the trampoline since this morning.'], ["The trampoline hasn't stopped."], ['Oh, it came! The kids will be jumping for joy.']),
    swing: A(['I was on the swing, enjoying the breeze.'], ["I'd gone back to my swing."], ["Finally! I'll open it on the swing."]),
    bike: A(['I was fixing the chain on my bike.'], ['The chain slipped off again.'], ['Must be the new bike chain!']),
    flamingo: A(['Sorry it took me a sec, I was straightening the lawn flamingo.'], ['The flamingo tipped over again.'], ['Great! The flamingo approves.']),
    gnome: A(['I was touching up the paint on the gnome.'], ['The gnome is still drying.'], ["It's here! The gnome knew it was coming today."]),
    clothesline: A(['Ran to the door: I was hanging laundry on the line.'], ['One more sheet on the line.'], ["It's here! And the laundry's dry, too."]),
    tires: A(["I'm turning these tires into a vegetable garden."], ['The tire garden still has no soil.'], ['Must be the soil for the tire garden!']),
    fountain: A(['I was cleaning the garden fountain.'], ['The fountain clogged up again.'], ['Great! Even the fountain is flowing again.']),
    // prédios residenciais
    'fac:plants': A(['You caught me watering the balcony plants.'], ['The balcony plants wanted more water.'], ["Oh, it came! It'll keep the plants company."]),
    'fac:clothes': A(['I was hanging laundry out the window.'], ['A sock fell out the window.'], ['Finally! Right along with the dry laundry.']),
    'fac:ac': A(['The AC is dripping on everybody.'], ['The AC is still dripping.'], ['Great! Must be the pipe for the AC.']),
    'fac:mural': A(['People keep stopping to take pictures of the mural.'], ['More people taking pictures of the mural.'], ["It's here! I'll open it with the mural behind me."]),
    'atop:pool': A(['Answered dripping wet: I was in the rooftop pool.'], ["I'd gone back to the rooftop pool."], ["It's here! I'll open it poolside."]),
    'atop:garden': A(['I was tending the rooftop garden.'], ['The rooftop garden needs water.'], ["Great! It's going up to the rooftop garden."]),
    'atop:solar': A(['I went up to clean the panels on the roof deck.'], ['The panels are still dirty.'], ["It came! And the sun's working overtime."]),
    'atop:antenna': A(['I went up to fix the antenna on the roof deck.'], ['The TV is still all static.'], ['Finally! And the TV is back.']),
    'atop:tank': A(["The building's out of water, I was checking the water tank."], ["The water still isn't back."], ["Great! The water's not back, but this is."]),
    'gnd:moto': A(['Ran to the door: I was washing my motorcycle.'], ['The motorcycle is still covered in suds.'], ['Must be the new helmet for my motorcycle!']),
    'gnd:bikes': A(['I was pumping up my bike tires at the bike rack.'], ['The bike went flat again.'], ['Must be the bike pump!']),
    // galpões
    'w:forklift': A(['You caught me maneuvering the forklift.'], ['The forklift stalled again.'], ["It's here! Don't even need the forklift."]),
    'w:truck': A(["I'm unloading the truck."], ['The truck is still half full.'], ["It's here! Faster than the truck."]),
    'w:pallets': A(['I was counting the pallets by the entrance.'], ['I lost count of the pallets.'], ['Great! One less package to count.']),
    'w:barrels': A(['Sorry it took me a sec, I was checking the barrels.'], ['The barrels are still out of place.'], ['Oh, it came! Lighter than a barrel.']),
    // prédios contemporâneos
    'mtop:trees': A(['I was watering the trees up on the roof.'], ['The rooftop trees wanted more water.'], ["Finally! I'll take it up to the roof."]),
    'mtop:pergola': A(['Ran to the door: I was sweeping the pergola on the roof.'], ['The pergola is full of leaves.'], ['Great! Duly noted.']),
    'mtop:flag': A(['I was changing the flag on the flagpole.'], ['The flag got tangled on the pole.'], ["It's here! And the flag came untangled."]),
    // Veneza
    'v:laundry': A(['You caught me hanging laundry over the canal.'], ['A sock just fell in the canal.'], ['It came! And not in the canal.']),
    'v:flowers': A(['I was watering the flowers in the window.'], ['The window flowers wanted more water.'], ['Great! The window flowers say thanks.']),
    'v:pots': A(['Sorry it took me a sec, I was repotting the flowerpots on the balcony.'], ['The balcony is covered in dirt now.'], ["Oh, it came! It'll keep the flowerpots company."]),
    'v:lamp': A(['I was cleaning the lantern by the door.'], ['The lantern is still foggy.'], ["Finally! I'll leave the lantern lit to celebrate."]),
    'v:poles': A(['Ran to the door: I was tying the boat to the mooring poles.'], ['The boat came loose from the pole again.'], ['Great! And the boat stayed tied up.']),
    'vaw:': A(['I was pulling out the awning, the sun is brutal.'], ['The awning is still crooked.'], ["It's here! In the shade of the awning, lovely."]),
    // Morro
    'fv:laundry': A(['You caught me hanging laundry on the rooftop.'], ['The wind almost took a sheet.'], ["It's here! It can dry with the laundry."]),
    'fv:pots': A(['I was watering the plants by the door.'], ['The plants wanted more water.'], ['Great! The plants approve.']),
    'fv:stairs': A(['Came down the rooftop ladder, slowly.'], ['Up and down the rooftop ladder again.'], ["Oh, it came! And I didn't even have to climb up."]),
    'ftank:': A(['The water went out, I was checking the water tank.'], ["The water still isn't back."], ['Got here before the water did!']),
    'faw:': A(['Sorry it took me a sec, I was fixing the awning over the door.'], ['The awning is still crooked.'], ['Finally! Into the shade of the awning with it.']),
    // Colheita
    'rcrop:corn': A(["I've been picking corn since sunup."], ['Still lots of corn to pick.'], ["Great! We'll have corn cakes to celebrate."]),
    'rcrop:pasture': A(['Ran to the door: I was milking the cows.'], ['The cows are complaining.'], ["It's here! The cows even mooed."]),
    'rcrop:orchard': A(['I was picking fruit in the orchard.'], ['The fruit basket is almost full.'], ["It's here! Take some fruit for the road."]),
    'rcrop:garden': A(['You caught me weeding the vegetable garden.'], ['The garden still has weeds.'], ['Great! It can go in with the veggies.']),
    'rf:coop': A(['I was collecting eggs from the coop.'], ["There's one egg missing from the coop."], ['Oh, it came! And the hens laid well today.']),
    'rf:scarecrow': A(["Sorry it took me a sec, I was changing the scarecrow's hat."], ['The scarecrow still has no hat.'], ["Must be the scarecrow's new hat!"]),
    'rf:wood': A(['I was splitting firewood.'], ['Still more firewood to split.'], ['Finally! The firewood can wait.']),
    'rf:barrow': A(['Ran to the door: I was hauling manure in the wheelbarrow.'], ['The wheelbarrow is still half full.'], ['Great! Lighter than a load of manure.']),
    'rf:veg': A(['I was picking collards in the veggie patch.'], ['The collards are soaking.'], ["It's here! Right along with fresh collards."]),
    'rf:boots': A(['Got the door in my socks, my boots are caked in mud.'], ["I'm still in my socks."], ["It's here! Didn't even have to put my boots on."]),
    'rf:pots': A(['You caught me watering the flowerpots by the entrance.'], ['The watering can is empty.'], ['Great! The flowerpots approve.']),
    'rx:hay': A(['I was stacking hay bales.'], ['The hay is still all over the place.'], ['Oh, it came! Lighter than a hay bale.']),
    'rx:tank': A(['I climbed up to clean the water tank.'], ['The water tank is still empty.'], ['Got here before the water came back!']),
    rporch: A(['Sorry it took me a sec, I was resting on the porch.'], ["I'd gone back to the porch."], ["Finally! I'll open it on the porch."]),
    // Lua
    'mtop:solar': A(['I was dusting moon dust off the panels.'], ['The panels got dusty again.'], ['Great! And the panels are shining.']),
    'mtop:dish': A(['Ran to the door: I was pointing the dish at Earth.'], ['The dish lost Earth again.'], ["It's here! Faster than the signal from Earth."]),
    'mtop:antenna': A(['I was adjusting the antenna on top.'], ['The antenna bent again.'], ["It's here! The antenna picked up the good news."]),
    // Jardins
    gperg: A(['You caught me trimming the vine on the pergola.'], ['The vine grew back again.'], ["Great! I'll open it under the pergola."]),
    gbench: A(['I was reading on the porch bench.'], ["I'd gone back to the porch bench."], ["Oh, it came! I'll open it on the porch bench."]),
    'gflow:': A(['Sorry it took me a sec, I was watering the flowers.'], ['The flowers wanted more water.'], ['Finally! The flowers perked right up.']),
    'gdeco:statue': A(['I was dusting the sculpture.'], ['The sculpture is dusty again already.'], ['Great! The sculpture approves.']),
    'gdeco:vases': A(['Ran to the door: I was repotting the planters.'], ['One planter left to go.'], ["It's here! One more decoration for the entrance."]),
    'gmail:': A(['I was checking the mailbox.'], ['The mailbox is still empty.'], ["It's here! Better than a letter."]),
    'gmod:garage': A(['You caught me cleaning out the garage.'], ['The garage is still a mess.'], ['Great! One more package for the garage.']),
    // Modernista
    mdpool: A(['I was fishing leaves out of the reflecting pool.'], ['More leaves fell in the reflecting pool.'], ['Oh, it came! The reflecting pool is spotless.']),
    mdperg: A(['Sorry it took me a sec, I was tidying the plants on the pergola.'], ['The pergola plants grew again.'], ["Finally! I'll open it in the pergola's shade."]),
    mdstone: A(['I was raking the stone garden.'], ['The little stones got messed up.'], ['Great! And the little stones are all lined up.']),
    mdbench: A(['Ran to the door: I was reading on the garden bench.'], ["I'd gone back to the garden bench."], ["It's here! New reading for the garden bench."]),
    mdvase: A(['I was watering the planters by the door.'], ['The planters wanted more water.'], ["It's here! The planters approve."]),
    'mdgar:': A(['You caught me tidying up the garage.'], ['The garage is still messy.'], ['Great! One more package for the garage.']),
    mdwood: A(['I was oiling the wood panel.'], ['The oil is still drying.'], ['Oh, it came! And the panel is gleaming.']),
    // Operário
    rbike: A(['Sorry it took me a sec, I was pumping up my bike tire.'], ['The bike went flat again.'], ['Must be the new inner tube for my bike!']),
    rbench: A(['I was on my little bench, getting some air.'], ["I'd gone back to my little bench."], ["Finally! I'll open it on my little bench."]),
    rflower: A(['Ran to the door: I was watering the flower box.'], ['The flower box wanted more water.'], ['Great! The flower box approves.']),
    'rmail:': A(['I was checking the mailbox.'], ['Nothing but bills in the mailbox.'], ["It's here! Better than a bill."]),
    'rawn:': A(['You caught me fixing the awning over the door.'], ['The awning fell down again.'], ["It's here! Into the shade with it."]),
    // Medieval
    'mv:chimney': A(['I was tending the hearth fire.'], ['The fire wanted more wood.'], ['Splendid! I shall open it by the fire.']),
    'mv:barrels': A(['I was checking the barrels by the door.'], ['A barrel rolled off again.'], ['Ah, it came! Lighter than a barrel.']),
    'mv:flower': A(['I was watering the flower boxes.'], ['The flower boxes wanted more water.'], ['At last! The flower boxes approve.']),
    'mv:ivy': A(['I was pruning the ivy. It never stops growing.'], ['The ivy has grown back already.'], ['Good! Before the ivy swallows the door.']),
    'mv:lantern': A(['I was filling the door lantern with oil.'], ['The lantern burns weak still.'], ['It came! I shall light the lantern in celebration.']),
    'mv:banner:': A(['I was brushing the banner.'], ['The banner tangled again.'], ['It came! Worthy of a banner.']),
    'mv:shield:': A(['I was polishing the shield on the front.'], ['The shield is cloudy still.'], ['Good! The house shield thanks you.']),
    // Bosque
    'fo:leaves': A(['I was raking leaves into a pile.'], ['The leaf pile collapsed.'], ["Oh, it came! I'm jumping in the leaf pile."]),
    'fo:rake': A(['I dropped the rake to get the door.'], ['The rake is waiting for me.'], ['Finally! The rake can wait.']),
    'fo:apples': A(['Sorry it took me a sec, I was picking apples for a pie.'], ["The pie's in the oven."], ['Great! Right along with the apple pie.']),
    'fo:wood': A(['I was stacking firewood for winter.'], ['Still need more firewood for winter.'], ["It's here! Before winter, how nice."]),
    'fo:wreath': A(['Ran to the door: I was hanging the wreath on the door.'], ['The wreath fell down again.'], ["It came! And the wreath's even straight."]),
    'fo:bench': A(['I was sitting on the bench, soaking up the sun.'], ["I'd gone back to the bench."], ["Great! I'll open it on the bench."]),
    'fo:porch': A(['You caught me on the porch, watching the leaves fall.'], ["I'd gone back to the porch."], ["Oh, it came! I'll open it on the porch."]),
    'fo:tree:': A(['I was sweeping up leaves from the tree by the entrance.'], ['The tree by the entrance dropped more leaves.'], ['Finally! And the tree applauded with leaves.']),
    // Cachoeira
    'cy:balcony': A(['Sorry it took me a sec, I was on the balcony looking at the canyon.'], ["I'd gone back to the balcony."], ["Great! I'll open it on the balcony."]),
    'cy:garden': A(['I was tending my little garden.'], ['The little garden wanted more water.'], ["It's here! The little garden approves."]),
    'cy:vases': A(['Ran to the door: I was watering the flowerpots by the door.'], ['The flowerpots dried out again.'], ["It's here! The flowerpots approve."]),
    'cy:canopy': A(['I was scraping moss off the canopy over the door.'], ['The moss came back.'], ['Great! Under the canopy, nice and dry.']),
    // Nevasca (detalhes de inverno)
    'ws:snowman:': A(['You caught me finishing the snowman with the kids.'], ['The snowman lost his nose.'], ['Oh, it came! The snowman even smiled.']),
    'ws:sled': A(['I was waxing the sled.'], ['The sled is still sticking.'], ['Finally! Faster than a sled.']),
    'ws:skis': A(['I was just heading out to ski.'], ['The skis are waiting for me.'], ['Great! Now I can go skiing.']),
    'ws:shovel': A(['Sorry it took me a sec, I was shoveling snow away from the door.'], ['The snow buried the door again.'], ["It's here! Worth every shovelful."]),
    'ws:wood': A(['I was getting wood for the fireplace.'], ['Still need more firewood.'], ["It's here! I'll open it by the fireplace."]),
    'ws:icicles': A(['Ran to the door: I was knocking icicles off the eaves.'], ['The icicles grew back.'], ["Great! And no icicles on anyone's head."]),
    'ws:lights': A(['I was untangling the lights on the front.'], ['The lights got tangled again.'], ['Oh, it came! And all the lights came on.']),
    'ws:pine': A(['You caught me brushing snow off the little pine.'], ['The little pine is covered in snow again.'], ['Finally! The little pine even sparkled.']),
  },
  snow: {     // Nevasca: o que muda no inverno
    clothesline: A(['I went to bring in the laundry and it was frozen stiff.'], ['The laundry on the line is still frozen.'], ['Great! Warmer than the laundry on the line.']),
    chimney: A(['I was putting wood on the fire, see the smoke?'], ['The fireplace wanted more wood.'], ["It's here! I'll open it by the fireplace."]),
    solar: A(['Sorry it took me a sec, I was clearing snow off the solar panels.'], ['The panels are covered again already.'], ["It's here! And the panels are snow-free."]),
    swing: A(['I was clearing snow off the swing for the kids.'], ['The swing filled up with snow again.'], ['Great! The kids will love it.']),
  },
};

/** Relação de lugar entre a casa e o próximo destino (do ponto de vista de quem fala). */
export const REL_EN = {
  front: ["It's right across the street.", "It's on the block across the street from here."],
  back: ["It's on the block behind us.", "It's on the block behind this one."],
  beside: ["It's the next block over.", "It's on the neighboring block."],
  near: ["It's right next door.", "It's really close by."],
  far: ["Heads up: it's far from here.", "It's a good ways from here."],
  cross: ["It's across the canal.", "You'll have to cross the canal."],
  same: ["It's on this side of the canal."],
  bridge: ["You'll have to cross the bridge.", "It's across the canyon."],
};

/** Travessia: casa gêmea de outra do outro lado do canal. */
export const TWIN_EN = A(['People always mix up my house with its twin across the canal.'], ['Still mixing it up with the twin across the canal?'], ["It's here! This time it didn't end up at the twin's."]);

/** Lotes do BiteHop, por temperamento (ver os campos no topo do arquivo). */
export const LOT_EN = {
  direto: {
    pickup: [x => `It's all here: ${x.list}. Off you go.`, x => `Here: ${x.list}. Safe travels!`],
    again: ["You've got it all. Now go deliver.", 'Nothing left here, go on.'],
    wrong: [x => `${x.o.N}? No, I ordered ${x.w.a}.`, x => `Not ${dem(x.o)}. My order is ${x.w.a}.`],
    notClient: [x => `${x.o.N}? I didn't order anything today.`, () => "I didn't order food. Must be someone else's."],
    already: [x => `${cap(x.w.meu)} already came. Thanks.`, () => 'Mine already came. Thanks.'],
    ok: [x => `${x.o.pl ? 'Those are' : "That's"} ${x.o.a} I ordered. Thanks!`, x => `${x.o.N}, exactly right. Thanks.`],
    okAgain: [x => `There we go: ${dem(x.o)} ${be(x.o)} mine.`, () => "There we go, that's my order."],
  },
  distraido: {
    pickup: [x => `Oh, the order! Let me see… ${x.list}. I think that's everything.`, x => `Almost forgot to hand it over: ${x.list}. There!`],
    again: ["Huh, you're back? You already took it all, right?", 'Forget something? Nothing left here.'],
    wrong: [x => `${x.o.N}? Hmm… no, I think I ordered ${x.w.a}.`, x => `Did I order ${x.o.a}? No… it was ${x.w.a}, I'm almost sure.`],
    notClient: [x => `Did I order ${x.o.a}? I don't think so… I didn't order anything today.`, () => "Hmm, I don't remember ordering food. Not mine, no."],
    already: [x => `Wait, didn't ${x.w.meu} already come? ${x.w.pl ? 'They' : 'It'} did, ${itS(x.w)} inside.`, () => 'Oh, hi! My order already came, remember?'],
    ok: [x => `I forgot I'd even ordered ${x.o.a}!`, x => `Oh, ${x.o.a}! I was hungry and didn't even notice.`],
    okAgain: [x => `Oh, you're back! And with ${x.o.a} this time, perfect.`],
  },
  falante: {
    pickup: [x => `We went all out today: ${x.list}. Careful now!`, x => `Look at this gorgeous order: ${x.list}. Safe travels!`],
    again: ['Back to chat? You took everything, but come by anytime!', "You've got it all! Hurry, people are hungry."],
    wrong: [x => `${x.o.N}? Oh no! I ordered ${x.w.a}, and I'm starving.`, x => `Smells great, but I ordered ${x.w.a}. ${x.o.N}… I bet ${x.o.pl ? 'those are' : "that's"} ${x.deWho}.`],
    notClient: [x => `Didn't order a thing, but that smells amazing! Must be ${x.praWho}.`, x => `${x.o.N}? Not mine, but now I'm craving ${them(x.o)}.`],
    already: [x => `${cap(x.w.meu)} already came, and ${itS(x.w)} half gone! Thanks again.`],
    ok: [x => `${x.o.N}! I was counting the minutes.`, x => `Oh, wonderful: ${x.o.a}, nice and ${x.o.temp}! I'm telling everyone.`],
    okAgain: [x => `You again, and this time with ${x.o.a}, just right!`],
  },
  brincalhao: {
    pickup: [x => `Here: ${x.list}. Any leftovers are mine!`, x => `Take ${x.list}. And no snacking on the way, okay?`],
    again: ['Back for dessert? You already took everything!', "Forgot about me? You've got it all already."],
    wrong: [x => `${x.o.N}? I wish, but I ordered ${x.w.a}.`, x => `${cap(dem(x.o))}? Tempting… but my order's ${x.w.a}.`],
    notClient: [x => `If I'd ordered ${x.o.a}, I'd have run to the door.`, () => "Didn't order a thing… but I'll take a taste!"],
    already: [() => 'Mine already came! Unless this is dessert.', x => `${cap(x.w.meu)} ${be(x.w)} already here! Want to deliver ${them(x.w)} twice?`],
    ok: [x => `${cap(x.o.temp)} ${x.o.n}! Best part of my day.`, x => `${cap(x.o.a)} ${be(x.o)} here! I might even dance.`],
    okAgain: [x => `Now we're talking! ${x.o.N}, just right.`],
  },
  ocupado: {
    pickup: [x => `Quick: ${x.list}. Go, go!`, x => `It's all there: ${x.list}. More orders going out!`],
    again: ["You took it all! Excuse me, I'm swamped.", 'Nothing left. Hurry, before it gets cold!'],
    wrong: [x => `${x.o.N}? No, I ordered ${x.w.a}. Quickly, please.`, x => `Not ${dem(x.o)}! I ordered ${x.w.a}.`],
    notClient: [() => "Didn't order anything, I'm in the middle of something.", () => "Didn't order food. Excuse me!"],
    already: [() => 'Already got mine. Excuse me!', x => `${cap(x.w.meu)} already came. I'm busy!`],
    ok: [x => `${x.o.N}, great. Thanks, see you!`, () => 'Thanks! Right on my break.'],
    okAgain: [() => 'There we go. Thanks, gotta run!'],
  },
  desconfiado: {
    pickup: [x => `Check it: ${x.list}. All sealed.`, x => `Go ahead and count: ${x.list}. Nothing missing.`],
    again: ['You took it all. So why are you back?', 'Hmm. I already handed you everything.'],
    wrong: [x => `${x.o.N}? I ordered ${x.w.a}. Check that order.`, x => `Hmm. ${x.o.pl ? 'Those are' : "That's"} ${x.o.a}, and I ordered ${x.w.a}.`],
    notClient: [() => "Didn't order anything. And I'm not paying for what I didn't order.", () => 'Hmm. Nobody here ordered food.'],
    already: [() => 'Already got mine. Trying to deliver twice?', x => `${cap(x.w.meu)} already came. I checked.`],
    ok: [x => `Sealed and ${x.o.temp}. Leave it here.`, x => `${x.o.N}… checks out. Thanks.`],
    okAgain: [x => `Hmm, now that's right: ${x.o.a} I ordered.`],
  },
};

/** Quem entrega na retirada (antes da fala do temperamento): por tipo de ponto e, nas lojas, pelo nome da loja (chaves em português). */
export const PICKUP_OPEN_EN = {
  Lanchonete: ['Fresh off the griddle.', 'Just came off the grill.'],
  Padaria: ['Fresh out of the oven, still warm.', 'I packed it all with love.'],
  Sorveteria: ['Hurry, ice cream waits for no one!', 'I packed it with plenty of ice.'],
  shop: ['Order up at the counter.', "It's packed and sealed."],
  house: ['Here you go, right over the gate.', 'Made it just now, on my own stove.'],
  gas: ['Someone left this package here at the station for you.', 'Ipê Post left this with me.'],
  cafe: ['Ecco! I kept the package behind the counter.', 'Allora, the Ipê Post package is right here.'],
  stop: ['Someone left this package at the stop, with your name on it.', "Came in on the last trolley. It's yours."],
};
/** Encomenda das coletas dos Bairros 8, 10 e 12 (uma só, sem temperamento): fecho da fala de quem entrega. */
export const PICKUP_ONE_EN = ['Safe travels!', "Careful, it's fragile.", "It's wrapped up tight."];
/** Quem entrega em cada ponto de retirada sem morador (o nome que aparece na barra). */
export const PICKUP_WHO_EN = { gas: 'Gas station attendant', cafe: 'Caffè waiter', stop: 'Trolley inspector' };
/** Tentou entregar antes de retirar. */
export const LOT_EARLY_EN = [x => `Hold on: first ${x.lot ? 'pick up the orders' : 'grab the package'} ${x.where}.`];

/** Cadeias com carta ou leite: trocas de palavras nas falas inglesas de sempre ("package" vira "letter"/"bottle"/"milk";
 *  mailbox, water tank e "box" ficam como estão). As frases específicas vêm antes das trocas gerais. */
const PKG_ONE = /\b(a|A|another|Another|one more|One more|one|One|this|This|that|That|each|Each) package\b/g;
export const CARGO_SWAP_EN = {
  carta: [
    [/I don't remember ordering this/g, "I'm not expecting a letter"], [/I forgot I even ordered that!/g, 'I forgot I was even expecting a letter!'],
    [/^I didn't order anything\./g, "I'm not expecting any letters."], [/Didn't order it\. Don't know who did\./g, "Not expecting a letter. Don't know whose it is."],
    [/\bthe label\b/g, 'the envelope'], [/\bThe label\b/g, 'The envelope'],
    [/\bpackages\b/g, 'letters'], [/\bPackages\b/g, 'Letters'], [/\bpackage\b/g, 'letter'], [/\bPackage\b/g, 'Letter'],
  ],
  leite: [
    [/I'd have opened it/g, "I'd have drunk it"], [/Can't wait to open it/g, "Can't wait to drink it"], [/I'm not opening it to check/g, "I'm not uncapping it to check"],
    [PKG_ONE, '$1 bottle'], [/\bpackages\b/g, 'bottles'], [/\bPackages\b/g, 'Bottles'], [/\bpackage\b/g, 'milk'], [/\bPackage\b/g, 'Milk'],
  ],
};
/** Reações da entrega certa que falam do que veio DENTRO do pacote (as mesmas que CARGO_OK_DROP reconhece no português). */
export const CARGO_OK_DROP_EN = /\b[Mm]ust be\b|\bfood\b|\b[Ll]ighter than\b|\b[Oo]ne less (?:box|package)\b|\bbag\b|\bgift\b|\bscrew\b/;
export const CARGO_OK_EN = {
  carta: ["It's here! I love getting letters.", 'Finally, the letter I was waiting for!', 'A handwritten letter! How lovely.', "Oh, it came! I'm reading it right now."],
  leite: ["It's here! And still nice and cold.", 'Finally! Breakfast says thanks.', 'Fresh milk! How lovely.', "Oh, it came! I'm warming up a mug right now."],
};
