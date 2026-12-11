// Catálogo do Shop por veículo (sem three: usado também pela carteira em jobs.js e nos testes em Node).
//   VEHICLES: os veículos do Shop (helicóptero e van lunar são variantes da van e herdam dela pintura, estampa, carga, placa e buzina).
//   SLOTS: categorias (nome, se é de cor, ângulo sugerido da prévia).
//   ITEMS: os 64 itens pagos (8.910 moedas), id = `${slot}:${value}`.
//   FREE: as opções grátis de cada categoria (aparência original, remover acessórios, som original, Padrão, Caixas, Sem estampa, cores).
// Nenhum cosmético muda velocidade, aderência, colisão, capacidade de entrega ou progressão.
// Nomes das rodas, cargas e estampas = os de models/wheels.js, racks.js e decals.js (mesmos índices; a roda 8 "Rolo de fita" e a
// carga 16 "Desta vez, amarraram" são novas).
import { CARGO_FIT } from './models/cargoFit.js';
import { loc } from './i18n.js';
// Textos exibidos (nomes, descrições, onde aparece) são loc(pt, en): quem exibe usa tx(). Os ids (slot:valor) nunca mudam.

/** Veículos do Shop (ordem de exibição). where = onde ele aparece no jogo. */
export const VEHICLES = [
  { id: 'bike', name: loc('Bicicleta', 'Bike'), group: 'career', where: loc('Carreira, Bairros 1 a 3', 'Career, Neighborhoods 1–3') },
  { id: 'moto', name: loc('Moto BiteHop', 'BiteHop Scooter'), group: 'career', where: loc('Carreira, Bairros 4 a 6', 'Career, Neighborhoods 4–6') },
  { id: 'van', name: loc('Van', 'Van'), group: 'career', where: loc('Carreira a partir do Bairro 7 e Modo Livre', 'Career from Neighborhood 7 on, and Free Play') },
  { id: 'heli', name: loc('Helicóptero', 'Helicopter'), group: 'variant', variantOf: 'van', where: loc('Modo Livre (tecla H)', 'Free Play (H key)'),
    inherits: ['paint', 'detail', 'decal', 'cargo', 'plate', 'sound'] },
  { id: 'hover', name: loc('Van lunar', 'Moon Van'), group: 'variant', variantOf: 'van', where: loc('Bairro 20 — Lua', 'Neighborhood 20 — The Moon'),
    inherits: ['paint', 'detail', 'decal', 'cargo', 'plate', 'sound'] },
  { id: 'pickup', name: loc('Caminhonete', 'Pickup Truck'), group: 'local', where: loc('Bairro 15 — Colheita', 'Neighborhood 15 — Harvest') },
  { id: 'sled', name: loc('Trenó', 'Sled'), group: 'local', where: loc('Bairro 16 — Nevasca', 'Neighborhood 16 — Snowdrift') },
  { id: 'boat', name: loc('Lancha', 'Motorboat'), group: 'local', where: loc('Nível 10 — Veneza', 'Level 10 — Venice') },
  { id: 'cart', name: loc('Carruagem', 'Carriage'), group: 'local', where: loc('Bairro 24 — Medieval', 'Neighborhood 24 — Medieval Quarter') },
];
export const VEHICLE_IDS = VEHICLES.map(v => v.id);
export const vehicleById = id => VEHICLES.find(v => v.id === id) || null;

/** Categorias. color = escolha de cor livre (grátis); view = ângulo sugerido da prévia
 *  ('side' lateral, 'rear' traseira, 'rear3q' traseira em diagonal, 'front3q' frente em diagonal); listen = botão Ouvir. */
export const SLOTS = {
  paint: { name: loc('Pintura', 'Paint'), color: true, view: 'front3q' },
  detail: { name: loc('Detalhe', 'Trim'), color: true, view: 'front3q' },
  wheel: { name: loc('Rodas', 'Wheels'), view: 'side' },
  cargo: { name: loc('Carga', 'Cargo'), view: 'front3q' },
  decal: { name: loc('Estampas', 'Decals'), view: 'side' },
  sound: { name: loc('Buzina', 'Horn'), view: 'front3q', listen: true },
  plate: { name: loc('Plaquinhas', 'Signs'), view: 'rear' },
  basket: { name: loc('Cesta', 'Basket'), view: 'front3q' },
  bag: { name: loc('Mochila', 'Bag'), view: 'rear' },
  bed: { name: loc('Estrutura da caçamba', 'Truck Bed'), view: 'rear3q' },
  runners: { name: loc('Patins', 'Runners'), view: 'rear3q' },
  deck: { name: loc('Convés', 'Deck'), view: 'front3q' },
  cartWheel: { name: loc('Rodas de carruagem', 'Carriage Wheels'), view: 'side' },
  skids: { name: loc('Patins de pouso', 'Landing Skids'), view: 'side' },
  float: { name: loc('Flutuação', 'Hover'), view: 'side' },
};

/** Ordem das categorias por veículo (só as compatíveis; heli e van lunar mostram só a peça própria — o resto vem da van). */
const ORDER = {
  bike: ['paint', 'detail', 'basket', 'sound'],
  moto: ['paint', 'detail', 'bag', 'plate', 'sound'],
  van: ['paint', 'detail', 'wheel', 'cargo', 'decal', 'plate', 'sound'],
  heli: ['skids'],
  hover: ['float'],
  pickup: ['paint', 'detail', 'bed', 'cargo', 'sound'],
  sled: ['paint', 'detail', 'runners', 'cargo', 'sound'],
  boat: ['paint', 'detail', 'deck', 'decal', 'sound'],
  cart: ['paint', 'detail', 'cartWheel', 'cargo', 'plate', 'sound'],
};

// ---------------- itens pagos ----------------
const SOUND_FITS = ['bike', 'moto', 'van', 'pickup', 'sled', 'boat', 'cart'];   // (heli e van lunar usam a buzina da van)
/** Inglês dos itens pagos (por id): [nome, descrição]. O português fica nas tabelas abaixo, como sempre foi. */
const EN = {
  'wheel:1': ['Sport', 'Chrome rim with 5 red spokes.'],
  'wheel:2': ['Off-Road', 'Chunky lugged tire with an orange hub.'],
  'wheel:3': ['Whitewall', 'White-striped tire and a chrome hubcap.'],
  'wheel:4': ['Turbine', 'Twisted teal fins, like a turbine.'],
  'wheel:5': ['Neon', 'Dark rim with a glowing cyan neon ring.'],
  'wheel:6': ['Solid Gold', 'Gold rim with 6 thick spokes.'],
  'wheel:7': ['Rainbow', 'Spokes in every color, white rim.'],
  'wheel:8': ['On a Roll', 'A rim that looks like a roll of packing tape, cardboard core showing.'],
  'cargo:1': ['Crate Expectations', 'Sturdy crates with labels and shipping marks.'],
  'cargo:2': ['Moving Day', 'An armchair, a lamp and a box with a plant poking out.'],
  'cargo:3': ['Chill Ride', 'A boxed-up fridge, lying down and strapped on top.'],
  'cargo:4': ['Mostly Tape', 'Dented boxes under an absurd amount of tape.'],
  'cargo:5': ['Fresh Treads', 'Four tires scattered around, some still half-stacked.'],
  'cargo:6': ['Bear Hug', 'Colorful boxes with a giant teddy bear squeezed between them.'],
  'cargo:7': ['Garden to Go', 'Flower pots, foliage and a little tree.'],
  'cargo:8': ['Suspicious Package', 'One big box marked “DON\'T OPEN”, with two eyes peeking through holes.'],
  'cargo:9': ['Excess Baggage', 'An absurd tower of boxes, swaying on every curve.'],
  'cargo:10': ['Heavier Than It Looks', 'A tiny box that visibly sinks the vehicle.'],
  'cargo:11': ['Handle with Science', 'An antenna, a metal case and gadgets with blinking lights.'],
  'cargo:12': ['Ye Olde Delivery', 'A throne, a shield and a sword with address tags.'],
  'cargo:13': ['Special Delivery: Another Van', 'A tiny copy of the van itself being delivered, with its own little boxes on top.'],
  'cargo:14': ['Treasure Chest', 'An old chest left ajar, coins peeking out.'],
  'cargo:15': ['Out-of-This-World Parcel', 'An object floating a few inches above the cargo, held by ropes.'],
  'cargo:16': ['That\'s Not Going Anywhere', 'A single envelope held down by four huge straps.'],
  'decal:1': ['Dotted Route', 'A dashed path along the sides, ending in a location pin.'],
  'decal:2': ['Neighborhood Map', 'Streets and blocks drawn like a map around “ADRESS”.'],
  'decal:3': ['Postmarked', 'Stamps, barcodes and postmarks all over the body.'],
  'decal:4': ['Handle With Care', '“Fragile”, “This Side Up” and “Keep Dry”, each with its icon.'],
  'decal:5': ['Think Inside the Box', 'Little open and closed boxes forming a pattern.'],
  'decal:6': ['Comic Strip', 'Parcel drawings with sound effects like “VROOM!” and “BONK!”.'],
  'decal:7': ['Driver\'s Doodles', 'Simple drawings of houses, coffee, boxes and little faces.'],
  'decal:8': ['Tire Tracks', 'Diagonal tracks along the lower body.'],
  'decal:9': ['Hot Rod Flames', 'Flames starting near the front wheels and running along the lower sides.'],
  'decal:10': ['Checkered Stripe', 'A checkered band along the bottom. You pick both colors.'],
  'decal:11': ['Open Road', 'A continuous landscape along the lower sides.'],
  'decal:12': ['Rain or Shine', 'Clouds, raindrops and little umbrellas.'],
  'decal:13': ['Airdrop', 'Little parachutes carrying boxes.'],
  'decal:14': ['Delivery Wings', 'Wings painted on the sides, one on each side of “ADRESS”.'],
  'decal:15': ['Parcels in Orbit', 'Little boxes orbiting planets, stars all around.'],
  'decal:16': ['Ghost Mail', 'Little ghost silhouettes carrying parcels.'],
  'decal:17': ['Kraken Express', 'Octopus arms reaching up from below, holding little parcels.'],
  'decal:18': ['By Royal Decree', 'Crowns, gold flourishes and little wax seals.'],
  'sound:trim': ['Ring-Ring', 'Bike bell.'],
  'sound:fom': ['Honk-Honk', 'Old squeeze-bulb horn.'],
  'sound:chegou': ['It\'s Here!', 'Two-note doorbell chime.'],
  'plate:foimal': ['MY BAD', '“MY BAD” sign: a metal plate on the van, a tag on the scooter bag, a wooden board on the carriage.'],
  'plate:eaqui': ['THIS IT?', '“THIS IT?” sign: a metal plate on the van, a tag on the scooter bag, a wooden board on the carriage.'],
  'plate:javou': ['ON IT!', '“ON IT!” sign: a metal plate on the van, a tag on the scooter bag, a wooden board on the carriage.'],
  'basket:1': ['Milk Crate', 'A crate with dividers for bottles.'],
  'basket:2': ['Mail Satchel', 'A canvas bag with envelopes under the flap.'],
  'bag:1': ['Pizza Stack', 'A bag that looks like stacked pizza boxes.'],
  'bag:2': ['Retro Diner', 'Cream and red, with chrome latches and the BiteHop logo.'],
  'bed:1': ['Barnwood Sides', 'Low wooden plank sides.'],
  'bed:2': ['Farmers\' Market', 'A frame with a striped canvas cover.'],
  'runners:1': ['Bentwood', 'Tall, rounded tips.'],
  'runners:2': ['Polished Blade', 'Narrow metal runners.'],
  'deck:1': ['Varnished Deck', 'Dark wood, cream trim and brass details.'],
  'deck:2': ['Workboat', 'Painted wood, rope at the bow and side fenders.'],
  'cartWheel:1': ['Carter\'s Wheel', 'Dark wood with an iron rim.'],
  'cartWheel:2': ['Royal Court Wheel', 'Painted wood with gold pinstripes.'],
  'skids:1': ['Rescue', 'Light skids with orange stripes.'],
  'skids:2': ['Expedition', 'Dark skids with small side cases.'],
  'float:1': ['Orbit Rings', 'Glowing arcs under the body.'],
  'float:2': ['Pocket Thrusters', 'Four little nozzles pointing at the ground.'],
};
const P = (slot, value, name, price, desc, fits) => {
  const id = `${slot}:${value}`, en = EN[id] || [];
  return { id, slot, value, name: loc(name, en[0]), price, desc: loc(desc, en[1]), fits };
};

const WHEELS = [
  [1, 'Esportiva', 80, 'Aro cromado com 5 raios vermelhos.'],
  [2, 'Off-road', 115, 'Pneu grosso com garras e centro laranja.'],
  [3, 'Retrô', 100, 'Faixa branca no pneu e calota cromada.'],
  [4, 'Turbina', 160, 'Aletas torcidas em verde-água, como uma turbina.'],
  [5, 'Neon', 205, 'Aro escuro com anel de neon ciano brilhando.'],
  [6, 'Dourada', 340, 'Aro dourado com 6 raios grossos.'],
  [7, 'Arco-íris', 260, 'Raios em todas as cores, aro branco.'],
  [8, 'Rolo de fita', 115, 'Aro que lembra um rolo de fita de embalagem, com o miolo de papelão à mostra.'],
];
const CARGOS = [
  [1, 'Caixotes de madeira', 40, 'Embalagens reforçadas, com etiquetas e marcas de transporte.'],
  [2, 'Mudança', 100, 'Uma poltrona, um abajur e uma caixa com uma planta saindo.'],
  [3, 'Eletrodoméstico', 80, 'Uma geladeira embalada, deitada e presa no teto.'],
  [4, 'Carga toda remendada', 60, 'Caixas amassadas, cobertas por quantidades exageradas de fita adesiva.'],
  [5, 'Pneus novos', 70, 'Quatro pneus espalhados, alguns ainda parcialmente empilhados.'],
  [6, 'Entrega de brinquedos', 125, 'Caixas coloridas, com um ursinho enorme espremido entre elas.'],
  [7, 'Jardim portátil', 155, 'Vasos de flores, folhagens e uma pequena árvore.'],
  [8, 'Encomenda suspeita', 140, 'Uma caixa maior, única, marcada “NÃO ABRIR”, com dois olhos espiando por buracos.'],
  [9, 'Excesso de encomendas', 165, 'Uma torre absurda de caixas, balançando nas curvas.'],
  [10, 'Caixa pesada demais', 50, 'Uma caixinha minúscula que afunda visivelmente o veículo.'],
  [11, 'Equipamento científico', 215, 'Uma antena, uma mala metálica e aparelhos com luzes piscando.'],
  [12, 'Entrega medieval', 235, 'Um trono, um escudo e uma espada com etiquetas de destinatário.'],
  [13, 'Van dentro da van', 275, 'Uma miniatura da própria van sendo entregue, com suas próprias caixinhas no teto.'],
  [14, 'Baú de tesouro', 345, 'Um baú antigo entreaberto, com moedas aparecendo.'],
  [15, 'Encomenda alienígena', 375, 'Um objeto flutuando alguns centímetros acima da carga, preso por cordas.'],
  [16, 'Desta vez, amarraram', 85, 'Um único envelope preso por quatro cintas enormes.'],
];
const DECALS = [
  [1, 'Rota pontilhada', 25, 'Um caminho tracejado pelas laterais, terminando em um marcador de localização.'],
  [2, 'Mapa do bairro', 125, 'Ruas e quarteirões desenhados como um mapa, contornando “ADRESS”.'],
  [3, 'Etiquetas postais', 50, 'Selos, códigos de barras e carimbos espalhados pela lataria.'],
  [4, 'Símbolos de embalagem', 85, '“Frágil”, “Este lado para cima” e “Manter seco”, com seus respectivos ícones.'],
  [5, 'Caixinhas desenhadas', 80, 'Pequenas caixas abertas e fechadas formando uma estampa.'],
  [6, 'Quadrinhos', 135, 'Desenhos de pacotes com efeitos como “VROOM!” e “BONK!”.'],
  [7, 'Rabiscos do motorista', 40, 'Desenhos simples de casas, café, caixas e carinhas.'],
  [8, 'Marcas de pneu', 60, 'Rastros diagonais concentrados na parte inferior.'],
  [9, 'Chamas', 120, 'Labaredas saindo próximas das rodas dianteiras e seguindo pela parte inferior das laterais.'],
  [10, 'Faixa xadrez', 65, 'Uma faixa quadriculada junto à parte inferior. As duas cores podem ser escolhidas.'],
  [11, 'Montanhas e estrada', 155, 'Uma paisagem contínua na parte de baixo das laterais.'],
  [12, 'Entrega na chuva', 115, 'Nuvens, gotas e pequenos guarda-chuvas.'],
  [13, 'Encomenda aérea', 160, 'Pequenos paraquedas carregando caixas.'],
  [14, 'Asas de entrega', 180, 'Asas desenhadas nas laterais, uma de cada lado de “ADRESS”.'],
  [15, 'Encomendas espaciais', 195, 'Pequenas caixas orbitando planetas, com estrelas ao redor.'],
  [16, 'Entrega fantasma', 145, 'Silhuetas de fantasminhas carregando pacotes.'],
  [17, 'Tentáculos', 170, 'Braços de polvo saindo da parte inferior segurando pequenos pacotes.'],
  [18, 'Entrega real', 220, 'Coroas, arabescos dourados e pequenos selos de cera.'],
];
const SOUNDS = [
  ['trim', 'Trim-trim', 45, 'Campainha de bicicleta.'],
  ['fom', 'Fom-fom', 75, 'Buzina antiga de apertar.'],
  ['chegou', 'Chegou!', 115, 'Campainha de porta de duas notas.'],
];
const PLATES = [
  ['foimal', 'FOI MAL', 35, 'Plaquinha “FOI MAL”: placa metálica na van, etiqueta na mochila da moto, tabuleta de madeira na carruagem.'],
  ['eaqui', 'É AQUI?', 50, 'Plaquinha “É AQUI?”: placa metálica na van, etiqueta na mochila da moto, tabuleta de madeira na carruagem.'],
  ['javou', 'JÁ VOU', 65, 'Plaquinha “JÁ VOU”: placa metálica na van, etiqueta na mochila da moto, tabuleta de madeira na carruagem.'],
];
/** Texto curto da plaquinha em cada veículo (cabe na barra de ação do celular). */
const PLATE_DESCS = {
  van: loc('Placa metálica no teto da van. Vale também na moto e na carruagem.', 'Metal plate on the van roof. Also works on the scooter and the carriage.'),
  moto: loc('Etiqueta grande na mochila. Vale também na van e na carruagem.', 'Big tag on the bag. Also works on the van and the carriage.'),
  cart: loc('Tabuleta de madeira atrás da boleia. Vale também na van e na moto.', 'Wooden board behind the driver\'s seat. Also works on the van and the scooter.'),
};
const EXCLUSIVE = [
  ['basket', 'bike', 1, 'Leiteira', 25, 'Engradado com divisórias para garrafas.'],
  ['basket', 'bike', 2, 'Mala de carteiro', 40, 'Bolsa de lona com envelopes sob a aba.'],
  ['bag', 'moto', 1, 'Pizzaria', 70, 'Bag que lembra caixas de pizza empilhadas.'],
  ['bag', 'moto', 2, 'Lanchonete retrô', 90, 'Creme e vermelha, com fechos cromados e símbolo BiteHop.'],
  ['bed', 'pickup', 1, 'Madeira de sítio', 120, 'Laterais de tábuas baixas.'],
  ['bed', 'pickup', 2, 'Feira livre', 170, 'Armação com cobertura de lona listrada.'],
  ['runners', 'sled', 1, 'Madeira curvada', 125, 'Pontas altas e arredondadas.'],
  ['runners', 'sled', 2, 'Lâmina polida', 175, 'Patins metálicos estreitos.'],
  ['deck', 'boat', 1, 'Convés envernizado', 170, 'Madeira escura, borda creme e detalhes de latão.'],
  ['deck', 'boat', 2, 'Barco de trabalho', 195, 'Madeira pintada, corda na proa e defensas laterais.'],
  ['cartWheel', 'cart', 1, 'Roda de carroceiro', 140, 'Madeira escura com aro de ferro.'],
  ['cartWheel', 'cart', 2, 'Roda de corte', 225, 'Madeira pintada com filetes dourados.'],
  ['skids', 'heli', 1, 'Resgate', 145, 'Patins claros com faixas laranjas.'],
  ['skids', 'heli', 2, 'Expedição', 220, 'Patins escuros com pequenos estojos laterais.'],
  ['float', 'hover', 1, 'Anéis de órbita', 270, 'Arcos luminosos sob a carroceria.'],
  ['float', 'hover', 2, 'Propulsores de bolso', 330, 'Quatro pequenos bocais voltados para o chão.'],
];

const pickupBeds = n => [0, 1, 2].filter(b => cargoFitsBed(b, n));
/** Veículos (além da van) em que a carga n cabe, segundo models/cargoFit.js. */
function cargoVehicles(n) {
  const out = ['van'];
  if (pickupBeds(n).length) out.push('pickup');
  if ((CARGO_FIT.sled || []).includes(n)) out.push('sled');
  if ((CARGO_FIT.cart || []).includes(n)) out.push('cart');
  return out;
}

export const ITEMS = [
  ...WHEELS.map(([v, n, p, d]) => P('wheel', v, n, p, d, ['van'])),
  ...CARGOS.map(([v, n, p, d]) => P('cargo', v, n, p, d, cargoVehicles(v))),
  ...DECALS.map(([v, n, p, d]) => P('decal', v, n, p, d, ['van', 'boat'])),
  ...SOUNDS.map(([v, n, p, d]) => P('sound', v, n, p, d, v === 'trim' ? SOUND_FITS.filter(k => k !== 'bike') : SOUND_FITS)),
  ...PLATES.map(([v, n, p, d]) => ({ ...P('plate', v, n, p, d, ['van', 'moto', 'cart']), descs: PLATE_DESCS })),
  ...EXCLUSIVE.map(([s, veh, v, n, p, d]) => P(s, v, n, p, d, [veh])),
];
// compartilhado = a mesma compra vale em mais de um veículo (cada veículo equipa a sua escolha)
for (const it of ITEMS) it.shared = it.fits.length > 1;
const BY_ID = new Map(ITEMS.map(it => [it.id, it]));
export const itemById = id => BY_ID.get(id) || null;
export const itemId = (slot, value) => `${slot}:${value}`;
/** 'cargo:5' → { slot: 'cargo', value: 5 } (números voltam a ser números; 'null' → null). */
export function parseItemId(id) {
  const i = String(id).indexOf(':');
  if (i < 0) return null;
  const slot = id.slice(0, i), raw = id.slice(i + 1);
  const value = raw === 'null' ? null : /^\d+$/.test(raw) ? +raw : raw;
  return { slot, value };
}
/** Total do catálogo pago (8.910 moedas em 64 itens) e por categoria. */
export const CATALOG_TOTAL = ITEMS.reduce((s, it) => s + it.price, 0);
export const CATEGORY_TOTALS = {
  wheel: ITEMS.filter(i => i.slot === 'wheel').reduce((s, i) => s + i.price, 0),
  cargo: ITEMS.filter(i => i.slot === 'cargo').reduce((s, i) => s + i.price, 0),
  decal: ITEMS.filter(i => i.slot === 'decal').reduce((s, i) => s + i.price, 0),
  soundPlate: ITEMS.filter(i => i.slot === 'sound' || i.slot === 'plate').reduce((s, i) => s + i.price, 0),
  exclusive: ITEMS.filter(i => !['wheel', 'cargo', 'decal', 'sound', 'plate'].includes(i.slot)).reduce((s, i) => s + i.price, 0),
};

// ---------------- opções grátis ----------------
const F = (slot, value, name, desc, more = {}) => ({ id: `${slot}:${value}`, slot, value, name, desc, price: 0, free: true, ...more });
/** Opções grátis por categoria. names/descs = texto próprio de um veículo. Nas categorias de cor, qualquer cor é grátis. */
export const FREE = {
  paint: [F('paint', null, loc('Cor original', 'Original Color'), loc('A cor de fábrica do veículo. Qualquer outra cor também é grátis.', 'The vehicle\'s factory color. Any other color is free too.'))],
  detail: [F('detail', null, loc('Detalhe original', 'Original Trim'), loc('A cor de fábrica dos detalhes. Qualquer outra cor também é grátis.', 'The factory trim color. Any other color is free too.'))],
  wheel: [F('wheel', 0, loc('Padrão', 'Standard'), loc('A roda de sempre. Única com cores editáveis (aro e centro).', 'The usual wheel. The only one with editable colors (rim and hub).'))],
  cargo: [
    F('cargo', 'orig', loc('Carga original', 'Original Cargo'), loc('A carga de sempre do veículo.', 'The vehicle\'s usual cargo.'), {
      names: { van: loc('Caixas', 'Boxes'), pickup: loc('Caixas amarradas', 'Strapped Boxes'), sled: loc('Encomendas amarradas', 'Tied-Down Parcels'), cart: loc('Caixotes e encomendas', 'Crates & Parcels') },
      descs: { van: loc('As caixas de entrega de sempre.', 'The usual delivery boxes.'), pickup: loc('As caixas originais da caçamba, presas por cintas.', 'The original boxes in the bed, held by straps.'),
        sled: loc('As encomendas de sempre, amarradas atrás do banco.', 'The usual parcels, tied down behind the seat.'), cart: loc('Os caixotes e as encomendas de sempre, atrás da boleia.', 'The usual crates and parcels, behind the driver\'s seat.') },
    }),
    F('cargo', 'none', loc('Sem carga', 'No Cargo'), loc('Tira a carga: o veículo fica sem nada em cima.', 'Takes the cargo off: nothing on top.')),
  ],
  decal: [F('decal', 0, loc('Sem estampa', 'No Decal'), loc('Só o logotipo ADRESS, sem desenhos.', 'Just the ADRESS logo, no art.'), { descs: { boat: loc('O casco limpo, sem desenhos.', 'A clean hull, no art.') } })],
  sound: [F('sound', 'orig', loc('Som original', 'Original Horn'), loc('A buzina de fábrica do veículo.', 'The vehicle\'s factory horn.'), {
    names: { bike: loc('Trim-trim (original)', 'Ring-Ring (original)') },
    descs: { van: loc('Bi-bi elétrico.', 'Electric beep-beep.'), bike: loc('Campainha de bicicleta (a bicicleta já vem com ela).', 'Bike bell (the bike comes with it).'), moto: loc('Bip curto.', 'Short beep.'),
      pickup: loc('Buzina grave.', 'Deep honk.'), sled: loc('Guizos.', 'Sleigh bells.'), boat: loc('Apito de barco.', 'Boat whistle.'), cart: loc('Sino de mão.', 'Hand bell.') },
  })],
  plate: [F('plate', null, loc('Sem plaquinha', 'No Sign'), loc('Nenhuma plaquinha.', 'No sign at all.'))],
  basket: [F('basket', 0, loc('Cesta de vime', 'Wicker Basket'), loc('A cesta original, presa ao guidão.', 'The original basket, on the handlebars.'))],
  bag: [F('bag', 0, loc('Bag BiteHop', 'BiteHop Bag'), loc('A bag térmica original do BiteHop.', 'The original BiteHop insulated bag.'))],
  bed: [F('bed', 0, loc('Caçamba original', 'Open Bed'), loc('A caçamba aberta de sempre.', 'The usual open bed.'))],
  runners: [F('runners', 0, loc('Patins originais', 'Original Runners'), loc('Os patins curvos de sempre, na cor da pintura.', 'The usual curved runners, in the paint color.'))],
  deck: [F('deck', 0, loc('Convés original', 'Original Deck'), loc('O convés de sempre da lancha.', 'The boat\'s usual deck.'))],
  cartWheel: [F('cartWheel', 0, loc('Rodas originais', 'Original Wheels'), loc('As rodas de madeira de sempre, com aro de ferro.', 'The usual wooden wheels with iron rims.'))],
  skids: [F('skids', 0, loc('Patins originais', 'Original Skids'), loc('Os patins de pouso de sempre.', 'The usual landing skids.'))],
  float: [F('float', 0, loc('Flutuação original', 'Original Hover'), loc('A van flutuando como sempre, sem peças a mais.', 'The van floating as usual, no extra parts.'))],
};

/** A opção é grátis? (cores sempre; aparência original, remover acessórios, som original, Padrão, Caixas, Sem estampa;
 *  na bicicleta o trim-trim é o som original). */
export function isFreeOption(slot, value, vehicleId) {
  const s = SLOTS[slot];
  if (!s) return false;
  if (s.color) return true;
  if (slot === 'sound' && value === 'trim' && vehicleId === 'bike') return true;
  return (FREE[slot] || []).some(o => o.value === value);
}

/** Na caminhonete: a carga cabe com a estrutura bed? ('orig' e 'none' sempre, salvo origBlocked). */
export function cargoFitsBed(bed, cargo) {
  if (cargo === 'none') return true;
  if (cargo === 'orig') return !((CARGO_FIT.origBlocked && CARGO_FIT.origBlocked.pickup) || []).includes(bed);
  const list = CARGO_FIT.pickup && CARGO_FIT.pickup[bed];
  return Array.isArray(list) && list.includes(cargo);
}
/** A carga cabe no veículo (na caminhonete, com a estrutura bed; sem bed = em alguma estrutura)? */
export function cargoFits(vehicleId, cargo, bed) {
  if (vehicleId === 'van' || vehicleId === 'heli' || vehicleId === 'hover') return cargo === 'orig' || cargo === 'none' || (CARGO_FIT.van || []).includes(cargo);
  if (vehicleId === 'pickup') return bed === undefined || bed === null ? [0, 1, 2].some(b => cargoFitsBed(b, cargo)) : cargoFitsBed(bed, cargo);
  if (vehicleId === 'sled' || vehicleId === 'cart') {
    if (cargo === 'none') return true;
    if (cargo === 'orig') return !((CARGO_FIT.origBlocked && CARGO_FIT.origBlocked[vehicleId]) || []).length;
    return (CARGO_FIT[vehicleId] || []).includes(cargo);
  }
  return false;
}

/** Categorias compatíveis com o veículo, na ordem de exibição. */
export const slotsFor = vehicleId => (ORDER[vehicleId] || []).slice();
/** Categorias que o veículo usa da van (helicóptero e van lunar). */
export const inheritedSlots = vehicleId => ((vehicleById(vehicleId) || {}).inherits || []).slice();
/** Ângulo sugerido da prévia para a categoria no veículo. */
export function viewFor(vehicleId, slot) {
  if (slot === 'cargo' && (vehicleId === 'pickup' || vehicleId === 'sled' || vehicleId === 'cart')) return 'rear3q';
  return (SLOTS[slot] && SLOTS[slot].view) || 'front3q';
}

/** Opções de uma categoria no veículo: grátis primeiro, depois as pagas que cabem nele.
 *  Cada opção: { id, slot, value, name, desc, price (0 = grátis), free, shared, fits, beds? (caminhonete: estruturas em que a carga cabe) }. */
export function itemsFor(vehicleId, slot) {
  if (!(ORDER[vehicleId] || []).includes(slot)) return [];
  const free = (FREE[slot] || []).map(o => ({
    id: o.id, slot, value: o.value, price: 0, free: true, shared: false, fits: [vehicleId],
    name: (o.names && o.names[vehicleId]) || o.name, desc: (o.descs && o.descs[vehicleId]) || o.desc,
  }));
  const paid = ITEMS.filter(it => it.slot === slot && it.fits.includes(vehicleId)).map(it => ({ ...it, fits: it.fits.slice(), free: false, desc: (it.descs && it.descs[vehicleId]) || it.desc }));
  const out = [...free, ...paid];
  if (vehicleId === 'pickup' && slot === 'cargo') for (const o of out) o.beds = [0, 1, 2].filter(b => cargoFitsBed(b, o.value));
  return out;
}
