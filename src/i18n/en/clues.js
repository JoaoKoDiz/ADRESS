// Inglês das PISTAS: espelho de PHRASE e REF (data.js). O motor (logic.js, phraseIn/refIn) monta a frase inteira em inglês a
// partir das MESMAS etiquetas da casa: "the house with a blue roof and a flamingo in the yard, on the East Side".
// Regras: cada valor é uma frase nominal que cabe depois de "the house with …" (com artigo quando faz sentido); as etiquetas
// de lugar (loc:*, side:*) vão no fim, depois de vírgula. Nunca use a palavra "van" aqui (o motor troca "van" pelo veículo).

export const PHRASE_EN = {
  'roof:red': 'a red roof', 'roof:blue': 'a blue roof', 'roof:green': 'a green roof',
  'roof:yellow': 'a yellow roof', 'roof:purple': 'a purple roof', 'roof:gray': 'a gray roof',
  'door:yellow': 'a yellow door', 'door:red': 'a red door', 'door:pink': 'a pink door', 'door:teal': 'a turquoise door',
  chimney: 'a smoking chimney', dish: 'a satellite dish', solar: 'solar panels',
  tank: 'a water tank on the roof', rooster: 'a metal rooster on the roof', kite: 'a kite stuck on the roof',
  patch: 'roof tiles patched in another color', mailbox: 'a crooked mailbox', fence: 'a fence with a missing board',
  fruit: 'a fruit tree', bare: 'a leafless tree', cactus: 'a big cactus',
  sunflowers: 'a sunflower bed', ballbush: 'a ball-shaped bush', doghouse: 'a doghouse',
  pool: 'an inflatable pool', trampoline: 'a trampoline', swing: 'a swing', bike: 'a bike leaning on the fence',
  flamingo: 'a flamingo in the yard', gnome: 'a garden gnome', clothesline: 'a clothesline with laundry', tires: 'a stack of tires',
  fountain: 'a little fountain',
  // prédios comerciais
  'awning:red': 'a red awning', 'awning:blue': 'a blue awning', 'awning:green': 'a green awning', 'awning:yellow': 'a yellow awning',
  'facade:brick': 'a brick front', 'facade:white': 'a white front', 'facade:mint': 'a mint-green front',
  'g:sign': 'a “GRILLBY’S” sign up top', 'g:windows': 'warmly lit windows', 'g:wood': 'a wooden front',
  'top:ac': 'AC units on top', 'top:billboard': 'a billboard on top', 'top:antenna': 'a radio antenna on top',
  // prédios futuristas
  'glow:cyan': 'cyan neon lights', 'glow:magenta': 'pink neon lights', 'glow:lime': 'lime-green neon lights', 'glow:amber': 'amber neon lights',
  'crown:spire': 'a glowing spire on top', 'crown:ring': 'rings floating on top', 'crown:dish': 'a glass dome on top', 'crown:orb': 'a shining orb on top',
  // prédios residenciais
  'balcony:red': 'red balconies', 'balcony:blue': 'blue balconies', 'balcony:yellow': 'yellow balconies', 'balcony:green': 'green balconies',
  'atop:tank': 'a big water tank on the roof deck', 'atop:antenna': 'antennas on the roof deck', 'atop:garden': 'a rooftop garden',
  'atop:solar': 'solar panels on the roof deck', 'atop:pool': 'a rooftop pool',
  'fac:clothes': 'laundry hanging from the windows', 'fac:plants': 'plants on the balconies', 'fac:ac': 'AC units on the front', 'fac:mural': 'a colorful mural on the wall',
  // galpões
  'wroof:red': 'a red roof', 'wroof:blue': 'a blue roof', 'wroof:green': 'a green roof', 'wroof:gray': 'a gray roof',
  'gate:blue': 'a blue gate', 'gate:red': 'a red gate', 'gate:yellow': 'a yellow gate', 'gate:green': 'a green gate',
  'w:pallets': 'boxes and pallets by the entrance', 'w:forklift': 'a forklift by the entrance', 'w:truck': 'a truck in the loading area',
  'w:barrels': 'stacked barrels and pipes',
  // lugar (Bairros 9 e 10): vão no fim da pista
  'loc:top': 'up in the highest part of the neighborhood', 'loc:ramp': 'just past the uphill slope', 'loc:stairs': 'next to the stairway',
  'side:east': 'on the East Side', 'side:west': 'on the West Side',
  // Bosque (Nível 22)
  'fo:leaves': 'a pile of leaves in the yard', 'fo:rake': 'a rake leaning out front', 'fo:apples': 'a basket of apples by the entrance',
  'fo:wood': 'firewood under a little roof', 'fo:wreath': 'a leaf wreath on the door', 'fo:bench': 'a wooden bench out front',
  'fo:porch': 'a wooden porch', 'fo:tree:red': 'a red-leaved tree by the entrance', 'fo:tree:yellow': 'a yellow-leaved tree by the entrance',
  'fo:tree:orange': 'an orange-leaved tree by the entrance',
  // Medieval (Nível 24)
  'mv:fac:stone': 'a stone front', 'mv:fac:plaster': 'a pale plaster front', 'mv:fac:timber': 'exposed timber beams on the front', 'mv:fac:ochre': 'an ochre front', 'mv:fac:rose': 'a rosy front',
  'mv:roof:terracotta': 'terracotta roof tiles', 'mv:roof:brown': 'a brown roof', 'mv:roof:slate': 'a gray slate roof', 'mv:roof:red': 'a dark red roof',
  'mv:door:brown': 'a brown door', 'mv:door:green': 'a green door', 'mv:door:blue': 'a blue door', 'mv:door:red': 'a red door', 'mv:door:black': 'a dark door',
  'mv:fl:1': 'one floor', 'mv:fl:2': 'two floors', 'mv:arch': 'an arched doorway',
  'mv:shut:green': 'green shutters', 'mv:shut:blue': 'blue shutters', 'mv:shut:red': 'red shutters', 'mv:shut:brown': 'brown shutters',
  'mv:flower': 'flower boxes in the windows', 'mv:banner:red': 'a red banner', 'mv:banner:blue': 'a blue banner', 'mv:banner:green': 'a green banner', 'mv:banner:yellow': 'a yellow banner',
  'mv:shield:red': 'a red shield on the front', 'mv:shield:blue': 'a blue shield on the front', 'mv:shield:green': 'a green shield on the front', 'mv:shield:yellow': 'a yellow shield on the front',
  'mv:barrels': 'barrels by the entrance', 'mv:lantern': 'a lantern by the door', 'mv:ivy': 'ivy climbing the wall', 'mv:chimney': 'a smoking chimney',
  'mvs:bakery': 'the bread-loaf sign', 'mvs:smithy': 'the anvil sign', 'mvs:tavern': 'the tankard sign', 'mvs:textile': 'the spool-of-thread sign',
  // Operário (Nível 21)
  'rfac:brick': 'a bare brick front', 'rfac:cream': 'a cream front', 'rfac:blue': 'a light blue front', 'rfac:green': 'a light green front', 'rfac:ochre': 'an ochre-yellow front', 'rfac:pink': 'a pink front',
  'rdoor:green': 'a green door', 'rdoor:red': 'a red door', 'rdoor:blue': 'a blue door', 'rdoor:yellow': 'a yellow door', 'rdoor:brown': 'a brown door', 'rdoor:white': 'a white door',
  'rfl:1': 'one floor', 'rfl:2': 'two floors', 'rroof:brown': 'a brown roof',   // (rroof:red/gray: ver Colheita, abaixo — a mesma chave)
  'rdst:visor': 'a peephole in the door', 'rdst:frame': 'a white frame around the door',
  'rmail:red': 'a red mailbox', 'rmail:blue': 'a blue mailbox', 'rmail:yellow': 'a yellow mailbox', 'rmail:green': 'a green mailbox',
  'rawn:red': 'a red awning over the door', 'rawn:green': 'a green awning over the door', 'rawn:blue': 'a blue awning over the door', 'rawn:yellow': 'a yellow awning over the door',
  rflower: 'a flower box in the window', rbike: 'a bike by the entrance', rbench: 'a little bench out front',
  'wtype:mech': 'an auto repair sign', 'wtype:tire': 'a tire shop sign', 'wtype:tools': 'a hardware sign', 'wtype:market': 'a corner store sign',
  'wgate:blue': 'a blue gate', 'wgate:red': 'a red gate', 'wgate:gray': 'a gray gate', 'wgate:green': 'a green gate', 'wgate:yellow': 'a yellow gate',
  'wawn:red': 'a red awning', 'wawn:green': 'a green awning', 'wawn:blue': 'a blue awning', 'wawn:yellow': 'a yellow awning',
  wtires: 'tires stacked on the side', wtools: 'tools and parts on display', wcar: 'a car parked out front',
  // Modernista (Nível 18)
  'mdfac:white': 'a white front', 'mdfac:gray': 'a gray front', 'mdfac:beige': 'a beige front', 'mdfl:1': 'one floor', 'mdfl:2': 'two floors',
  'mddoor:blue': 'a blue door', 'mddoor:red': 'a red door', 'mddoor:yellow': 'a yellow door', 'mddoor:green': 'a green door', 'mddoor:black': 'a black door', 'mddoor:orange': 'an orange door',
  'mdgar:roll': 'a garage with a gray roll-up door', 'mdgar:wood': 'a garage with a wooden door', 'mdgar:black': 'a garage with a black door',
  mdwood: 'a wood panel on the front', mdstone: 'a pale stone garden', mdvase: 'two big planters by the door', mdperg: 'a pergola with plants',
  mdbench: 'a bench in the garden', mdpool: 'a reflecting pool in the garden',
  'mdsh:cafe': 'a café sign', 'mdsh:bakery': 'a bakery sign', 'mdsh:flowers': 'a flower shop sign', 'mdsh:books': 'a bookstore sign',
  'mdsh:optic': 'an optician’s sign', 'mdsh:market': 'a market sign',
  // Cachoeira (Nível 23)
  'loc:bridge': 'near the bridge', 'cy:balcony': 'a wooden balcony facing the canyon', 'cy:garden': 'a little front garden',
  'cy:vases': 'flowerpots by the door', 'cy:canopy': 'a wooden canopy over the door',
  // Veneza
  'vfac:cream': 'a cream front', 'vfac:ochre': 'an ochre front', 'vfac:terracotta': 'a terracotta front', 'vfac:rose': 'a faded pink front',
  'vfac:red': 'a burnt red front', 'vsh:green': 'green shutters', 'vsh:blue': 'blue shutters', 'vsh:brown': 'brown shutters',
  'vfl:2': 'two floors', 'vfl:3': 'three floors', 'vfl:4': 'four floors', varch: 'arched windows',
  'vaw:red': 'a red awning', 'vaw:green': 'a green awning', 'vaw:blue': 'a blue awning',
  'v:pots': 'two flowerpots on the balcony', 'v:flowers': 'flowers in the windows', 'v:laundry': 'laundry on the line', 'v:poles': 'striped mooring poles out front',
  'v:lamp': 'a lantern by the door',
  'loc:rialto': 'near the Rialto Bridge', 'loc:cafe': 'near the café',
  'loc:stopN': 'near the Entrance trolley stop', 'loc:stopS': 'near the Warehouses trolley stop', 'loc:stopW': 'near the West trolley stop', 'loc:stopE': 'near the East trolley stop',
  'loc:stopSul': 'near the South trolley stop', 'loc:stopC': 'near the Central trolley stop',
  // Órbita (Lua)
  'mshape:cyl': 'an upright cylinder shape', 'mshape:capsule': 'a lying-down capsule shape', 'mshape:dome': 'a dome shape',
  'mstripe:blue': 'a blue stripe', 'mstripe:orange': 'an orange stripe', 'mstripe:green': 'a green stripe', 'mstripe:yellow': 'a yellow stripe',
  'mwin:1': 'one round window', 'mwin:2': 'two round windows', 'mwin:3': 'three round windows',
  'mdoor:blue': 'a blue door', 'mdoor:orange': 'an orange door', 'mdoor:green': 'a green door', 'mdoor:yellow': 'a yellow door',
  'mtop:antenna': 'an antenna on top', 'mtop:dish': 'a satellite dish on top', 'mtop:solar': 'solar panels on top',
  'loc:greenhouse': 'in the big greenhouse village', 'loc:rocket': 'in the rocket village', 'loc:antenna': 'in the antenna tower village', 'loc:solar': 'in the solar panel village',
  // Colheita (Nível 15)
  'rgate:blue': 'a blue farm gate', 'rgate:red': 'a red farm gate', 'rgate:yellow': 'a yellow farm gate', 'rgate:white': 'a white farm gate', 'rgate:green': 'a green farm gate',
  'rwall:white': 'white walls', 'rwall:yellow': 'yellow walls', 'rwall:blue': 'blue walls', 'rwall:pink': 'pink walls',
  'rwall:red': 'red walls', 'rwall:brown': 'dark wooden walls', 'rwall:gray': 'gray walls', 'rwall:green': 'green walls',
  'rroof:red': 'a red roof', 'rroof:blue': 'a blue roof', 'rroof:green': 'a green roof', 'rroof:gray': 'a gray roof',
  'rcrop:corn': 'a cornfield on the land', 'rcrop:garden': 'a vegetable garden on the land', 'rcrop:orchard': 'fruit trees on the land', 'rcrop:pasture': 'a cow pasture on the land',
  'rf:scarecrow': 'a scarecrow by the fence', 'rf:barrow': 'a wheelbarrow out front', 'rf:wood': 'a woodpile in the yard',
  'rf:coop': 'a little chicken coop on the land', 'rf:veg': 'a little veggie patch in the yard', 'rf:boots': 'boots by the door', 'rf:pots': 'a watering can by the flowerpots at the entrance',
  'ws:snowman:red': 'a snowman with a red scarf', 'ws:snowman:blue': 'a snowman with a blue scarf', 'ws:snowman:yellow': 'a snowman with a yellow scarf',
  'ws:snowman:green': 'a snowman with a green scarf', 'ws:sled': 'a sled against the wall', 'ws:skis': 'skis leaning on the wall', 'ws:shovel': 'a snow shovel by the entrance',
  'ws:wood': 'firewood stacked under a little roof', 'ws:pine': 'a snowy little pine in the yard', 'ws:icicles': 'icicles hanging from the eaves', 'ws:lights': 'colorful lights on the front',
  // Jardins (Nível 17)
  'gwall:cream': 'a cream front', 'gwall:white': 'a white front', 'gwall:peach': 'a peach front', 'gwall:sage': 'a light green front', 'gwall:gray': 'a light gray front',
  'groof:red': 'a red roof', 'groof:gray': 'a gray roof', 'groof:green': 'a green roof', 'groof:brown': 'a brown roof',
  'gdoor:red': 'a red door', 'gdoor:blue': 'a blue door', 'gdoor:yellow': 'a yellow door', 'gdoor:green': 'a green door', 'gdoor:white': 'a white door',
  'gfl:1': 'just one floor', 'gfl:2': 'two floors',
  'gflow:red': 'red flowers', 'gflow:yellow': 'yellow flowers', 'gflow:purple': 'purple flowers', 'gflow:white': 'white flowers', 'gflow:pink': 'pink flowers',
  'gperg': 'a pergola', 'gbench': 'a bench on the porch',
  'gmod:chalet': 'the roof peak facing the street', 'gmod:ell': 'an L shape', 'gmod:garage': 'a garage on the side',
  'ggate:blue': 'a blue gate', 'ggate:red': 'a red gate', 'ggate:white': 'a white gate', 'ggate:green': 'a green gate', 'ggate:black': 'a black gate',
  'gmail:red': 'a red mailbox', 'gmail:blue': 'a blue mailbox', 'gmail:yellow': 'a yellow mailbox', 'gmail:green': 'a green mailbox',
  'gdeco:statue': 'a sculpture by the entrance', 'gdeco:vases': 'planters by the entrance',
  'loc:gazebo': 'near the gazebo', 'loc:playground': 'across from the playground', 'loc:flowers': 'near the flower garden', 'loc:court': 'near the court',
  'loc:gate': 'near the front gate', 'loc:parkdoor': 'with its entrance on the park', 'loc:lake': 'near the lake', 'loc:club': 'near the clubhouse',
  'rporch': 'a porch', 'rx:tank': 'a water tank', 'rx:hay': 'hay bales by the entrance',
  // prédios contemporâneos (Nível 14)
  'mfac:white': 'white blocks', 'mfac:gray': 'dark gray blocks', 'mglass:blue': 'blue glass', 'mglass:aqua': 'sea-green glass',
  'mcan:wood': 'a wooden canopy', 'mcan:white': 'a white canopy', 'mtop:trees': 'trees on the roof',
  'mtop:pergola': 'a pergola on the roof', 'mtop:flag': 'a flagpole on top',
  // Morro
  'ffac:blue': 'a blue front', 'ffac:yellow': 'a yellow front', 'ffac:coral': 'a coral front', 'ffac:green': 'a green front',
  'ffac:beige': 'a beige front', 'ffac:brick': 'bare brick walls', 'ffl:1': 'just one floor', 'ffl:2': 'two floors', 'ffl:3': 'three floors',
  'ftank:1': 'a blue water tank', 'ftank:2': 'two blue water tanks', 'faw:red': 'a red awning', 'faw:blue': 'a blue awning',
  'faw:green': 'a green awning', 'fv:laundry': 'a clothesline on the rooftop', 'fv:pots': 'potted plants by the door', 'fv:stairs': 'a ladder up to the rooftop',
  'loc:low': 'in the lower part of the neighborhood', 'loc:mid': 'halfway up the hill', 'loc:high': 'in the upper part of the neighborhood',
  'loc:stairtop': 'at the top of the stairway', 'loc:stairfoot': 'at the foot of the stairway', 'loc:market': 'next to the little market',
  'loc:square': 'near the little square',
  'gnd:dumpster': 'a dumpster out front', 'gnd:moto': 'a motorcycle parked out front', 'gnd:guard': 'a guard booth at the entrance', 'gnd:bikes': 'a bike rack out front',
};

/** Frases trocadas por bairro (setPhraseOverride recebe o português; aqui o inglês pelo texto português). */
export const PHRASE_OVERRIDE_EN = {
  'roupas congeladas no varal': 'frozen laundry on the line',
};

/** Como se referir ao destino (as mesmas chaves de REF). Em inglês a/da/na são iguais; A = começo de frase. */
const R = (n, a = 'the ' + n) => ({ a, A: a.charAt(0).toUpperCase() + a.slice(1), n, da: a, na: a });
export const REF_EN = {
  house: R('house'),
  shop: R('building'),
  oficina: R('auto shop'), borracharia: R('tire shop'),
  mercadinho: R('corner store'),
  padaria: R('bakery'), ferraria: R('smithy'),
  taverna: R('tavern'), tecelagem: R('weaving workshop'),
  store: R('shop'),
  ware: R('warehouse'),
  shed: R('shed'),            // (só em inglês: o galpão da roça, Colheita; em português continua "o galpão")
  module: R('module'),
  barn: R('barn'),
  bar: R('bar'),
  lanchonete: R('snack bar'),
  sorveteria: R('ice cream shop'),
};

/** "a, b and c" (sem a vírgula de Oxford, como no exemplo do guia). */
export const joinEn = list => (list.length < 2 ? list[0] || '' : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1]);
