// Carreira, Bairros 1–12: SERVIÇOS (o que o entregador aceita no mapa antes de jogar), carteira e eventos do cargo.
//   Bairros 1–3: entregador de bairro de bicicleta (cartas e leite). 2 serviços em sequência; concluir o 2º abre o seguinte.
//   Bairros 4–6: entregador do BiteHop de moto (lotes de pedidos). 3 serviços à escolha; com 2 DIFERENTES concluídos abre o
//   especial, que encerra o bairro. Bairros 7–12: carteiro do Correio Ipê de van (lancha em Veneza), mesma regra do 4–6.
// Progresso salvo numa chave própria (adress.career.jobs.v1); a chave das missões (adress.career.v1) não é tocada.
// Um serviço só é salvo e pago UMA vez, no commit (a última entrega aceita); sair antes não grava nada.
// Moeda do jogo = "moedas". As compras do Shop ficam NO MESMO objeto salvo da carteira (owned), para o desconto e o registro
// irem juntos numa única gravação (buy). O "Reiniciar" do cadeado zera serviços, carteira e eventos, mas não as compras.
// Economia (docs/ECONOMIA.md): frete por serviço numa curva f(N) = 27,5 + 7,5·(N − 1) (N = número do bairro); normais do mesmo
// bairro até ±10% em volta de f(N) (múltiplos de 5, mantendo a ordem de antes), especial ≈ 1,6·f(N). O lote do BiteHop paga
// uma vez (frete por lote). Bairros 13–24 ainda não têm serviços: JOB_PROJECTION é só projeção (documento e testes).
// IDIOMAS (src/i18n.js): nomes, descrições, cargos, cargas e retiradas são loc(pt, en) — quem exibe usa tx(). Os ids nunca mudam.
// Itens dos lotes: n/a/icon continuam em português com a gramática portuguesa (o motor de falas de logic.js depende deles);
// cada item tem também en = { n, pl, N? }: n = substantivo inglês em minúsculas (salvo nome próprio: "French roll"),
// pl = true se a palavra já é plural ("fries"), N = nome com maiúscula quando não basta capitalizar a 1ª letra.
// Dinheiro: formatMoney/formatCoins/moneyShort saem no idioma atual ("40 moedas" / "40 coins", milhar 1.250 / 1,250).
import { loc, tx, L, fmtInt, getLang } from './i18n.js';
import { itemById, parseItemId, isFreeOption, CATALOG_TOTAL } from './shopCatalog.js';
export const JOB_LAST = 11;                         // último bairro com serviços (índice; Bairro 12)
export const JOBS_KEY = 'adress.career.jobs.v1';
const EQUIP_KEY = 'adress.shop.equip.v1';            // (Shop antigo: itens equipados → comprados na migração v2)
const LEVELS = 24;

/** Veículo da partida da Carreira no bairro l (índice). Veneza (9) usa a lancha por cima da van ('van' aqui). */
export const vehicleFor = l => (l <= 2 ? 'bike' : l <= 5 ? 'moto' : 'van');
/** Palavra do veículo do bairro (feminina: "da bicicleta", "da moto", "da van", "da lancha"). Sempre em português. */
export const vehicleWord = l => (l === 9 ? 'lancha' : { bike: 'bicicleta', moto: 'moto', van: 'van' }[vehicleFor(l)]);
/** A mesma palavra em inglês ("bike", "scooter", "van", "boat"). */
export const vehicleWordEn = l => (l === 9 ? 'boat' : { bike: 'bike', moto: 'scooter', van: 'van' }[vehicleFor(l)]);
/** Palavra do veículo no idioma lg (padrão: o atual). */
export const vehicleWordIn = (l, lg) => tx(loc(vehicleWord(l), vehicleWordEn(l)), lg);
/** Cargo de cada veículo (e do mapa), bilíngue: tx(ROLE_NAME.moto). */
export const ROLE_NAME = {
  bike: loc('Entregador de bairro', 'Neighborhood Courier'),
  moto: loc('Entregador do BiteHop', 'BiteHop Rider'),
  van: loc('Carteiro do Correio Ipê', 'Ipê Post Carrier'),
};
export const isJobLevel = l => Number.isInteger(l) && l >= 0 && l <= JOB_LAST;
/** O que está sendo entregue (nome curto e ícone). */
export const CARGO = {
  carta: { n: loc('Cartas', 'Letters'), icon: '✉️' },
  leite: { n: loc('Leite', 'Milk'), icon: '🥛' },
  comida: { n: loc('Comida', 'Food'), icon: '🍱' },
  encomenda: { n: loc('Encomendas', 'Parcels'), icon: '📦' },
};

// ---- itens dos lotes do BiteHop (n = nome, a = com artigo, icon; en = { n, pl, N? } em inglês — ver o topo) ----
const I = (n, a, icon, en, pl = false, N) => ({ n, a, icon, en: N ? { n: en, pl, N } : { n: en, pl } });
const ITEM = {
  burger: I('X-burguer', 'o x-burguer', '🍔', 'cheeseburger'), fries: I('Batata frita', 'a batata frita', '🍟', 'fries', true),
  cheeseBread: I('Pão de queijo', 'o pão de queijo', '🧀', 'cheese bread'), cornCake: I('Bolo de fubá', 'o bolo de fubá', '🍰', 'cornmeal cake'),
  pastel: I('Pastel', 'o pastel', '🥟', 'pastel'), cane: I('Caldo de cana', 'o caldo de cana', '🥤', 'sugarcane juice'),
  bdayCake: I('Bolo confeitado', 'o bolo confeitado', '🎂', 'frosted cake'), sweets: I('Docinhos', 'os docinhos', '🍬', 'party sweets', true),
  pizza: I('Pizza', 'a pizza', '🍕', 'pizza'), soda: I('Refrigerante', 'o refrigerante', '🥤', 'soda'),
  sonho: I('Sonho', 'o sonho', '🍩', 'cream donut'), bread: I('Pão francês', 'o pão francês', '🥖', 'French roll', false, 'French roll'), cake: I('Bolo', 'o bolo', '🍰', 'cake'),
  acai: I('Açaí', 'o açaí', '🍨', 'açaí bowl'), popsicle: I('Picolé', 'o picolé', '🍦', 'popsicle'),
  lunchbox: I('Marmita', 'a marmita', '🍱', 'lunchbox'), juice: I('Suco', 'o suco', '🧃', 'juice'),
  soup: I('Sopa', 'a sopa', '🥣', 'soup'), homeBread: I('Pão caseiro', 'o pão caseiro', '🍞', 'homemade bread'),
  feijoada: I('Feijoada', 'a feijoada', '🍲', 'feijoada'),
  // lotes com o mesmo tipo de prato: sabores diferentes (cada cliente pediu o seu; oferecer o outro é pedido errado)
  pizzaCal: I('Pizza de calabresa', 'a pizza de calabresa', '🍕', 'pepperoni pizza'), pizzaCheese: I('Pizza de queijo', 'a pizza de queijo', '🍕', 'cheese pizza'),
  boxChicken: I('Marmita de frango', 'a marmita de frango', '🍱', 'chicken lunchbox'), boxBeef: I('Marmita de carne', 'a marmita de carne', '🍱', 'beef lunchbox'),
  boxFish: I('Marmita de peixe', 'a marmita de peixe', '🍱', 'fish lunchbox'), boxVeg: I('Marmita vegetariana', 'a marmita vegetariana', '🥗', 'veggie lunchbox'),
  soupVeg: I('Sopa de legumes', 'a sopa de legumes', '🥣', 'vegetable soup'), soupGreen: I('Caldo verde', 'o caldo verde', '🥣', 'kale soup'),
  kale: I('Couve com farofa', 'a couve com farofa', '🥬', 'collards & farofa', true),
};
/** Nome de um item para mostrar (cartões, chips): "X-burguer" / "Cheeseburger". */
export const itemName = (it, lg) => {
  if (!it) return '';
  const pt = typeof it.n === 'string' ? it.n : tx(it.n, 'pt');
  if ((lg || getLang()) !== 'en' || !it.en || !it.en.n) return pt;
  return it.en.N || it.en.n.charAt(0).toUpperCase() + it.en.n.slice(1);
};
// ---- pontos de retirada (label = nome curto; where = "na Lanchonete"; foot = retirada a pé; os dois bilíngues: loc) ----
const SHOP = (h, label, en) => ({ type: 'shop', h, label: loc(label, en), where: loc('na ' + label, 'at the ' + en) });
const PICK_LANCH = SHOP(67, 'Lanchonete', 'Diner'), PICK_PADARIA = SHOP(32, 'Padaria', 'Bakery'), PICK_SORV = SHOP(35, 'Sorveteria', 'Ice Cream Shop');
const PICK_COTINHA = { type: 'house', h: 30, label: loc('Dona Cotinha', 'Miss Cotinha'), where: loc('no portão da Dona Cotinha', "at Miss Cotinha's gate") };

// ---- filtros do destinatário: (h, info) com info = { kind, tags: Set, slot, row, col, twin? } (logic.js) ----
const kindIs = k => (h, i) => i.kind === k;
const tagIs = t => (h, i) => !!i.tags && i.tags.has(t);
const tagStarts = p => (h, i) => !!i.tags && [...i.tags].some(t => t.startsWith(p));
const tagWith = p => i => (i.tags ? [...i.tags].find(t => t.startsWith(p)) : undefined) || null;
// Bairro 2 (plaza6, 6×6): praça = lotes 14, 15, 20 e 21 (linhas e colunas 2–3); "em volta" = o anel das linhas/colunas 1–4
const aroundPlaza = (h, i) => i.row >= 1 && i.row <= 4 && i.col >= 1 && i.col <= 4 && !(i.row >= 2 && i.row <= 3 && i.col >= 2 && i.col <= 3);

// name/desc: [português, inglês] → loc (o português não muda; o inglês é adaptação, docs/I18N_GLOSSARIO.md seção 4)
const chain = (id, name, desc, cargo, fee, more = {}) => ({ id, name: loc(...name), desc: loc(...desc), cargo, kind: 'chain', fee, len: 5, ...more });
const lot = (id, name, desc, fee, items, pickup, more = {}) => ({ id, name: loc(...name), desc: loc(...desc), cargo: 'comida', kind: 'lot', fee, items, pickup, ...more });

/** Catálogo por índice de bairro (0..11). Bairros 1–3: o 2º serviço exige o 1º (`after`). 4–12: o especial vem por último. */
export const JOBS = [
  // Bairro 1 — Raízes (bicicleta)
  [
    chain('cartasManha', ['Cartas da manhã', 'Morning Mail'], ['Cartas na cesta da bicicleta. Siga as pistas dos moradores até o destinatário.', 'Letters in the bike basket. Follow the residents\' tips to the recipient.'], 'carta', 25),
    chain('leiteFresco', ['Leite fresco', 'Milk Run'], ['Garrafas de leite ainda geladas. Pergunte aos vizinhos até achar a casa certa.', 'Milk bottles, still cold. Ask the neighbors until you find the right house.'], 'leite', 30, { len: 4, after: 'cartasManha' }),
  ],
  // Bairro 2 — Horizontes
  [
    chain('cartasPraca', ['Cartas da praça', 'Plaza Post'], ['A correspondência é para uma das casas em volta da praça.', 'The mail is for one of the houses around the plaza.'], 'carta', 30, { pick: aroundPlaza }),
    chain('leiteVizinhanca', ['Leite da vizinhança', 'The Milky Way'], ['Um pedido de leite lá no fundo do bairro, longe da entrada.', 'A milk order way, way at the back of the neighborhood, far from the entrance.'], 'leite', 40, { len: 4, pick: (h, i) => i.row >= 3, after: 'cartasPraca' }),
  ],
  // Bairro 3 — Constância
  [
    chain('cartasDesvio', ['Cartas com desvio', 'Detour Mail'], ['O bairro está em obras: contorne as barreiras para entregar as cartas.', 'The neighborhood is under construction: find a way around the barriers to deliver the letters.'], 'carta', 40),
    chain('leiteAlmoco', ['Leite antes do almoço', 'Milk Before Lunch'], ['Leite para o almoço de um morador. Desvie das obras e chegue a tempo.', 'Milk for a resident\'s lunch. Dodge the roadwork and get there in time.'], 'leite', 45, { after: 'cartasDesvio' }),
  ],
  // Bairro 4 — Veredas (moto do BiteHop, lotes de 2)
  [
    lot('lanches', ['Lanches da Lanchonete', 'Off the Griddle'], ['Dois pedidos saindo da chapa. Retire tudo na Lanchonete e entregue a cada cliente.', 'Two orders hot off the griddle. Pick it all up at the Diner and get each one to its customer.'], 50, [ITEM.burger, ITEM.fries], PICK_LANCH),
    lot('cafeTarde', ['Café da tarde da Padaria', 'Bakery Coffee Break'], ['Quitutes fresquinhos para o café da tarde de dois clientes.', 'Fresh-baked treats for two customers\' afternoon coffee.'], 45, [ITEM.cheeseBread, ITEM.cornCake], PICK_PADARIA),
    lot('pastelCaldo', ['Pastel e caldo de cana', 'Pastel & Cane Juice'], ['Pastel crocante e caldo de cana gelado, para clientes diferentes.', 'A crispy fried pastel and an ice-cold sugarcane juice, for different customers.'], 55, [ITEM.pastel, ITEM.cane], PICK_LANCH),
    lot('aniversario', ['Pedido de aniversário', 'Birthday Bash'], ['O bolo e os docinhos de uma festa. Cuidado com o glacê!', 'The cake and party sweets for a birthday. Mind the frosting!'], 80, [ITEM.bdayCake, ITEM.sweets], PICK_PADARIA, { special: true }),
  ],
  // Bairro 5 — Ofício (lotes de 3)
  [
    lot('pizza', ['Noite da pizza', 'Pizza Night'], ['Três pedidos saindo do forno. Entregue cada um ao cliente certo.', 'Three orders hot out of the oven. Get each one to the right customer.'], 65, [ITEM.pizzaCal, ITEM.pizzaCheese, ITEM.soda], PICK_LANCH),
    lot('padaria', ['Encomendas da Padaria', 'Bakery Run'], ['Sonho, pão e bolo para três casas diferentes.', 'A cream donut, French rolls and a cake for three different houses.'], 60, [ITEM.sonho, ITEM.bread, ITEM.cake], PICK_PADARIA),
    lot('sorvetes', ['Sorvetes da Sorveteria', 'Before It Melts'], ['Só dois pedidos, mas corra antes que derretam!', 'Only two orders, but hurry before they melt!'], 50, [ITEM.acai, ITEM.popsicle], PICK_SORV),
    lot('rush', ['Hora do rush', 'Rush Hour'], ['O pedido grande do dia: três clientes com fome esperando.', 'The big order of the day: three hungry customers waiting.'], 90, [ITEM.burger, ITEM.pizza, ITEM.pastel], PICK_LANCH, { special: true }),
  ],
  // Bairro 6 — Mirante (retirada no portão da Dona Cotinha)
  [
    lot('marmitas', ['Marmitas da Dona Cotinha', 'Miss Cotinha\'s Lunchboxes'], ['A Dona Cotinha cozinha em casa e entrega pelo portão. Leve o almoço de três clientes.', 'Miss Cotinha cooks at home and hands the food over her gate. Take lunch to three customers.'], 70, [ITEM.boxChicken, ITEM.boxBeef, ITEM.juice], PICK_COTINHA),
    lot('sopa', ['Sopa de inverno', 'Soup Weather'], ['Sopa quentinha e pão caseiro para os dias frios.', 'Piping-hot soup and homemade bread for chilly days.'], 65, [ITEM.soupVeg, ITEM.soupGreen, ITEM.homeBread], PICK_COTINHA),
    lot('feijoada', ['Feijoada de sábado', 'Saturday Feijoada'], ['Feijoada caprichada e a couve com farofa, para dois clientes no sábado.', 'A hearty feijoada and collards with farofa, for two Saturday customers.'], 60, [ITEM.feijoada, ITEM.kale], PICK_COTINHA),
    lot('almocoPredio', ['Almoço do prédio', 'High-Rise Lunch'], ['Três marmitas para moradores dos prédios. Haja elevador!', 'Three lunchboxes for apartment residents. Hope the elevator works!'], 105, [ITEM.boxChicken, ITEM.boxFish, ITEM.boxVeg], PICK_COTINHA, { special: true, pick: kindIs('apt') }),
  ],
  // Bairro 7 — Altitude (van do Correio Ipê)
  [
    chain('predios', ['Encomendas dos prédios', 'Apartment Parcels'], ['Uma encomenda para um morador dos prédios residenciais.', 'A parcel for someone in the apartment buildings.'], 'encomenda', 70, { pick: kindIs('apt'), icon: '🏢' }),
    chain('malote', ['Malote do comércio', 'Shop Mailbag'], ['O malote de um dos comércios do bairro.', 'The mailbag for one of the neighborhood\'s shops.'], 'encomenda', 80, { pick: kindIs('shop'), icon: '💼' }),
    chain('registradas', ['Cartas registradas', 'Signature Required'], ['Cartas que precisam ser entregues em mãos, numa das casas.', 'Letters that must be handed over in person, at one of the houses.'], 'carta', 70, { pick: kindIs('house') }),
    chain('transito', ['Atravessando o trânsito', 'Jam Session'], ['O destinatário mora do outro lado de um engarrafamento. Ache o caminho!', 'The recipient lives on the other side of a traffic jam. Find a way through!'], 'encomenda', 115,
      { special: true, pick: (h, i) => !!i.acrossJam || (!!i.tags && i.tags.has('jam:across')), fallback: kindIs('apt'), icon: '🚦' }),
  ],
  // Bairro 8 — Ápice
  [
    chain('casas', ['Encomendas para casas', 'House Calls'], ['Encomendas para uma das casas entre os prédios.', 'A parcel for one of the houses among the high-rises.'], 'encomenda', 75, { pick: kindIs('house'), icon: '🏠' }),
    chain('alto', ['Entrega no alto', 'Sky-High Delivery'], ['Uma encomenda para os prédios de nove andares.', 'A parcel for the nine-story buildings.'], 'encomenda', 85, { pick: kindIs('apt'), icon: '🏙️' }),
    chain('lojas', ['Reposição das lojas', 'Restock Run'], ['Mercadoria para repor o estoque de um comércio.', 'Goods to restock one of the shops.'], 'encomenda', 80, { pick: kindIs('shop'), icon: '🏪' }),
    chain('posto', ['Coleta no posto', 'Pickup at the Pump'], ['Busque uma encomenda com o frentista do posto e depois ache o destinatário.', 'Grab a parcel from the gas station attendant, then find the recipient.'], 'encomenda', 130,
      { special: true, pickup: { type: 'gas', label: loc('Posto', 'Gas Station'), where: loc('com o frentista do posto', 'from the gas station attendant') }, icon: '⛽' }),
  ],
  // Bairro 9 — Encostas
  [
    chain('baixa', ['Parte baixa', 'Lower Town'], ['Uma encomenda para a parte baixa do bairro.', 'A parcel for the lower part of the neighborhood.'], 'encomenda', 85, { pick: (h, i) => i.row <= 3 }),
    chain('alta', ['Parte alta', 'Upper Town'], ['Suba a ladeira: o destinatário mora no alto.', 'Up the slope: the recipient lives at the top.'], 'encomenda', 95, { pick: tagIs('loc:top'), clueTag: 'loc:top', icon: '⛰️' }),
    chain('ladeira', ['Perto da ladeira', 'By the Slope'], ['O destinatário mora perto de uma das ladeiras.', 'The recipient lives near one of the slopes.'], 'encomenda', 85, { pick: tagIs('loc:ramp'), clueTag: 'loc:ramp' }),
    chain('escadaria', ['Pela escadaria', 'Take the Stairs'], ['A casa fica junto da escadaria: a última parte é a pé.', 'The house is right by the stairway: the last stretch is on foot.'], 'encomenda', 140,
      { special: true, pick: tagIs('loc:stairs'), clueTag: 'loc:stairs', foot: true }),
  ],
  // Nível 10 — Veneza (lancha)
  [
    chain('canal', ['Encomendas pelo canal', 'Canal Post'], ['Navegue pelos canais e siga as pistas dos moradores.', 'Cruise the canals and follow the residents\' tips.'], 'encomenda', 90, { icon: '🛥️' }),
    chain('rialto', ['Perto da Rialto', 'By the Rialto'], ['O destinatário mora perto da Ponte de Rialto.', 'The recipient lives near the Rialto Bridge.'], 'encomenda', 100, { pick: tagIs('loc:rialto'), clueTag: 'loc:rialto', icon: '🌉' }),
    chain('cafe', ['Perto do café', 'Café Corner'], ['Uma encomenda para uma casa perto do café.', 'A parcel for a house near the café.'], 'encomenda', 95, { pick: tagIs('loc:cafe'), clueTag: 'loc:cafe', icon: '🍝' }),
    chain('caffe', ['Encomenda do Caffè', 'Caffè Pickup'], ['Atraque, busque a encomenda a pé no Caffè e depois ache o destinatário.', 'Dock, walk to the Caffè for the parcel, then find the recipient.'], 'encomenda', 150,
      { special: true, pickup: { type: 'cafe', label: loc('Caffè', 'Caffè'), where: loc('na porta do Caffè', 'at the Caffè door'), foot: true }, icon: '☕' }),
  ],
  // Bairro 11 — Travessia
  [
    chain('oeste', ['Lado oeste', 'West Side'], ['Uma encomenda para o lado oeste do canal.', 'A parcel for the west side of the canal.'], 'encomenda', 100, { pick: tagIs('side:west'), clueTag: 'side:west' }),
    chain('leste', ['Lado leste', 'East Side'], ['Uma encomenda para o lado leste do canal.', 'A parcel for the east side of the canal.'], 'encomenda', 100, { pick: tagIs('side:east'), clueTag: 'side:east' }),
    chain('galpoes', ['Galpões', 'Warehouse Drop'], ['Uma carga para um dos galpões do bairro.', 'A load for one of the neighborhood\'s warehouses.'], 'encomenda', 110, { pick: kindIs('ware'), icon: '🏭' }),
    chain('gemeas', ['As gêmeas', 'Double Trouble'], ['A encomenda é para uma das casas gêmeas. Confira o lado do canal!', 'The parcel is for one of the twin houses. Check which side of the canal!'], 'encomenda', 165,
      { special: true, pick: (h, i) => !!i.twin, clueTag: tagWith('side:'), icon: '🏘️' }),
  ],
  // Bairro 12 — Trilhos
  [
    chain('paradas', ['Perto das paradas', 'Trolley Stop Drop'], ['O destinatário mora perto de uma parada do bonde.', 'The recipient lives near a trolley stop.'], 'encomenda', 110, { pick: tagStarts('loc:stop'), clueTag: tagWith('loc:stop'), icon: '🚏' }),
    chain('galpoesLinha', ['Galpões da linha', 'Trackside Warehouses'], ['Uma carga para um dos galpões perto dos trilhos.', 'A load for one of the warehouses by the tracks.'], 'encomenda', 115, { pick: kindIs('ware'), icon: '🏭' }),
    chain('casasTrilhos', ['Casas entre os trilhos', 'Between the Tracks'], ['Uma encomenda para uma das casas do bairro.', 'A parcel for one of the neighborhood\'s houses.'], 'encomenda', 105, { pick: kindIs('house'), icon: '🏠' }),
    chain('coletaParada', ['Coleta na parada', 'Next Stop: Pickup'], ['Busque a encomenda a pé numa parada do bonde e depois ache o destinatário.', 'Walk to a trolley stop for the parcel, then find the recipient.'], 'encomenda', 175,
      { special: true, pickup: { type: 'stop', label: loc('Parada do bonde', 'Trolley Stop'), where: loc('numa parada do bonde', 'at a trolley stop'), foot: true }, icon: '🚋' }),
  ],
];
// cada serviço sabe o bairro (útil para quem recebe só o objeto)
JOBS.forEach((list, l) => list.forEach(j => { j.level = l; }));

/** Bairro 7: lotes logo ao sul de um engarrafamento (a porta dá para a rua de baixo; para chegar é preciso contornar).
 *  jammed = barriers.jammedSlots (lote ao NORTE de cada trecho engarrafado), grid = GRID. */
export function acrossJamSlots(jammed, grid) {
  return (jammed || []).map(s => s + grid).filter(s => s < grid * grid);
}

/** Número inteiro com o milhar do idioma atual ("1.250" / "1,250"). */
export const formatCoins = n => { const v = Math.round(+n || 0); return (v < 0 ? '−' : '') + fmtInt(Math.abs(v)); };
/** Palavra da moeda no idioma atual, pelo número: "moeda"/"moedas" · "coin"/"coins". */
export const coinWord = n => (Math.abs(Math.round(+n || 0)) === 1 ? L('moeda', 'coin') : L('moedas', 'coins'));
/** Dinheiro do jogo em moedas, no idioma atual: "40 moedas", "1 moeda", "1.250 moedas" · "40 coins", "1 coin", "1,250 coins".
 *  (Texto guardado para mostrar depois: guarde o número, ou use () => formatMoney(n), e resolva na hora com tx.) */
export function formatMoney(n) {
  const v = Math.round(+n || 0);
  return formatCoins(v) + ' ' + coinWord(v);
}
export const money = formatMoney;
/** Versão curta para lugares pequenos: "🪙 40". */
export const moneyShort = n => '🪙 ' + formatCoins(n);

// ---------------- economia: curva dos fretes e projeção dos Bairros 13–24 ----------------
/** f(N) = a + b·(N − 1), N = número do bairro (1..24); especial = special·f(N). */
export const FEE_CURVE = { a: 27.5, b: 7.5, special: 1.6 };
export const feeCurve = N => FEE_CURVE.a + FEE_CURVE.b * (N - 1);
const round5 = x => Math.round(x / 5) * 5;
/** PROJEÇÃO (não é jogável): fretes que os Bairros 13–24 teriam com a mesma curva e a estrutura dos Bairros 4–12
 *  (3 normais em ±5% de f(N) e 1 especial). Só para o documento da economia e os testes. */
export const JOB_PROJECTION = Array.from({ length: 12 }, (_, k) => {
  const N = 13 + k, f = feeCurve(N);
  return { level: N - 1, N, f, normals: [0.95, 1, 1.05].map(m => round5(f * m)), special: round5(FEE_CURVE.special * f), projection: true };
});

/** Tabela da economia por bairro (1..24): reais (1–12, do catálogo JOBS) e projetados (13–24, JOB_PROJECTION).
 *  min = caminho mínimo sem repetir (B1–3 os 2 serviços; B4+ 2 normais diferentes pela média + o especial);
 *  all = todos os serviços uma vez; acc/accAll = acumulados. */
export function economyTable() {
  const rows = [];
  let acc = 0, accAll = 0;
  for (let N = 1; N <= 24; N++) {
    let normals, special = null, real = N - 1 <= JOB_LAST;
    if (real) { const list = JOBS[N - 1]; normals = list.filter(j => !j.special).map(j => j.fee); const sp = list.find(j => j.special); special = sp ? sp.fee : null; }
    else { const p = JOB_PROJECTION[N - 13]; normals = p.normals.slice(); special = p.special; }
    const avg = normals.reduce((s, x) => s + x, 0) / normals.length;
    const min = special === null ? normals.reduce((s, x) => s + x, 0) : 2 * avg + special;
    const all = normals.reduce((s, x) => s + x, 0) + (special || 0);
    acc += min; accAll += all;
    rows.push({ N, level: N - 1, real, f: feeCurve(N), normals, special, min, all, acc, accAll });
  }
  return rows;
}

// ---------------- save (singleton do módulo) ----------------
const freshEvents = () => ({ bitehop: { granted: false, seen: false }, ipe: { granted: false, seen: false, keySeen: false } });
// v 2: owned = compras do Shop { itemId: preço pago } (no mesmo objeto da carteira: compra e desconto numa gravação só)
const fresh = () => ({ v: 2, wallet: 0, done: {}, events: freshEvents(), owned: {} });
let S = null;
/** Migração v2 (uma vez): o que estava EQUIPADO no Shop antigo (roda, bagageiro, estampa ≠ 0) vira comprado. Prévias nunca. */
function migrateOwned(owned) {
  let e = null, n = 0;
  try { e = JSON.parse(localStorage.getItem(EQUIP_KEY) || 'null'); } catch (x) { e = null; }
  if (!e || typeof e !== 'object') return 0;
  for (const [field, slot] of [['wheel', 'wheel'], ['rack', 'cargo'], ['decal', 'decal']]) {
    const v = e[field];
    if (!Number.isInteger(v) || v <= 0) continue;
    const it = itemById(`${slot}:${v}`);
    if (it && owned[it.id] === undefined) { owned[it.id] = it.price; n++; }
  }
  return n;
}
function load() {
  const s = fresh();
  let raw = null, bad = false;
  try { raw = JSON.parse(localStorage.getItem(JOBS_KEY) || 'null'); } catch (e) { bad = true; }   // (corrompido: começa do zero, nada é gravado até o próximo commit/compra)
  if (raw && typeof raw === 'object') {
    s.wallet = Math.max(0, Math.round(+raw.wallet || 0));
    if (raw.done && typeof raw.done === 'object') {
      for (const [k, v] of Object.entries(raw.done)) {
        if (Array.isArray(v) && /^\d+$/.test(k)) s.done[k] = [...new Set(v.filter(x => typeof x === 'string'))];   // (ids desconhecidos ficam guardados, mas não contam)
      }
    }
    const ev = raw.events || {};
    for (const name of Object.keys(s.events)) for (const f of Object.keys(s.events[name])) s.events[name][f] = !!(ev[name] && ev[name][f]);
    if (raw.owned && typeof raw.owned === 'object') {
      for (const [id, p] of Object.entries(raw.owned)) if (typeof id === 'string' && id.includes(':')) s.owned[id] = Math.max(0, Math.round(+p || 0));   // (ids futuros ficam guardados)
    }
  }
  const old = raw && typeof raw === 'object' ? (+raw.v || 1) : 0;
  if (!bad && old < 2) {
    const n = migrateOwned(s.owned);
    S = s;
    if (old || n) save();                         // (save novo sem nada para migrar: nada a gravar)
  }
  return s;
}
const state = () => (S || (S = load()));
let saveOk = true;
/** Um único setItem: marca o serviço e credita o valor juntos (atômico); na compra, registra e desconta juntos. */
function save() {
  try { localStorage.setItem(JOBS_KEY, JSON.stringify(S || state())); saveOk = true; } catch (e) { saveOk = false; }
}

const jobOf = (l, id) => (isJobLevel(l) ? JOBS[l].find(j => j.id === id) || null : null);
const doneIds = l => (isJobLevel(l) ? (state().done[l] || []).filter(id => !!jobOf(l, id)) : []);
const isDone = (l, id) => doneIds(l).includes(id);
const normals = l => (isJobLevel(l) ? JOBS[l].filter(j => !j.special) : []);
const specialOf = l => (isJobLevel(l) ? JOBS[l].find(j => j.special) || null : null);
const normalsDone = l => normals(l).filter(j => isDone(l, j.id)).length;
/** Bairro l concluído pelos serviços: 1–3 = os 2 serviços; 4–12 = o especial. */
export function jobsLevelDone(l) {
  if (!isJobLevel(l)) return false;
  const sp = specialOf(l);
  return sp ? isDone(l, sp.id) : JOBS[l].every(j => isDone(l, j.id));
}
const SPECIAL_NEED = 2;                              // serviços normais DIFERENTES para abrir o especial
/** Estado de cada serviço: 'done' (pode repetir) | 'open' | 'locked' (reason = o que falta; loc: mostre com tx). */
function list(l) {
  if (!isJobLevel(l)) return [];
  const n = normalsDone(l);
  return JOBS[l].map(job => {
    if (isDone(l, job.id)) return { job, state: 'done', reason: '' };
    if (job.after && !isDone(l, job.after)) {
      const a = jobOf(l, job.after);
      return { job, state: 'locked', reason: loc(`Conclua “${a ? tx(a.name, 'pt') : 'o serviço anterior'}” para liberar.`, `Finish “${a ? tx(a.name, 'en') : 'the previous job'}” to unlock.`) };
    }
    if (job.special && n < SPECIAL_NEED) return { job, state: 'locked', reason: loc(`Conclua 2 serviços diferentes para liberar (${n}/2).`, `Finish 2 different jobs to unlock (${n}/2).`) };
    return { job, state: 'open', reason: '' };
  });
}

// quem precisa saber das mudanças (career.js: aviso de bairro desbloqueado; mapa: carteira/cargo)
const listeners = new Set();
/** fn({ type: 'commit' | 'buy' | 'dev' | 'reset', res? }); devolve a função que cancela. */
export function onJobsChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
const emit = ev => { for (const fn of [...listeners]) { try { fn(ev); } catch (e) { console.error(e); } } };
// career.js informa a regra completa de desbloqueio (any: com a liberação de teste; natural: sem ela)
let unlockCheck = null;
export function setUnlockCheck(check) { unlockCheck = check; }
const openNow = () => Array.from({ length: LEVELS }, (_, k) => !!unlockCheck.any(k));

let run = null;                                      // tentativa atual: { l, job, committed }

export function createJobs() {
  const api = {
    get wallet() { return state().wallet; },
    /** O save foi gravado no navegador? (false = modo privado/cota: o progresso fica só nesta sessão) */
    get saved() { return saveOk; },
    isDone,
    doneIds,
    levelDone: jobsLevelDone,
    /** Serviços do bairro l com estado: [{ job, state: 'done'|'open'|'locked', reason }]. */
    list,
    /** O serviço pode ser escolhido agora (concluído também: repetir paga de novo, mas não conta de novo)? */
    available: (l, id) => { const e = list(l).find(x => x.job.id === id); return !!e && e.state !== 'locked'; },
    job: jobOf,
    /** Resumo para a interface: normais diferentes concluídos, especial, bairro concluído. */
    progress(l) {
      const sp = specialOf(l);
      return { normals: normalsDone(l), need: sp ? SPECIAL_NEED : JOBS[l] ? JOBS[l].length : 0, special: !!sp, specialDone: !!sp && isDone(l, sp.id), done: jobsLevelDone(l) };
    },
    /** Cargo atual (veículo do mapa): van depois da contratação do Correio Ipê, moto depois do BiteHop, senão bicicleta.
     *  Saves antigos (bairros abertos pelas missões, sem os eventos) usam o bairro mais longe aberto sem a liberação de teste. */
    role() {
      const ev = state().events, nat = unlockCheck && unlockCheck.natural;
      if (ev.ipe.granted || (nat && nat(6))) return 'van';
      if (ev.bitehop.granted || (nat && nat(3))) return 'moto';
      return 'bike';
    },
    vehicleFor, vehicleWord,

    /** Começa uma tentativa (o serviço escolhido no painel). Chamar de novo descarta a anterior. Devolve o serviço (ou null). */
    begin(l, id) {
      const job = jobOf(l, id);
      run = job ? { l, job, committed: false } : null;
      return job;
    },
    get current() { return run ? { l: run.l, job: run.job, committed: run.committed } : null; },
    /** Última entrega do serviço aceita: marca concluído e credita o frete, UMA vez (null se não há tentativa ou já foi).
     *  { fee, first (1ª vez concluído), levelDone, opened (bairro que acabou de abrir, ou null), event ('bitehop'|'ipe'|null),
     *    l, id, wallet } */
    commit() {
      if (!run || run.committed) return null;
      run.committed = true;
      const { l, job } = run, s = state();
      const wasOpen = unlockCheck ? openNow() : null, wasLevel = jobsLevelDone(l);
      const first = !isDone(l, job.id);
      if (first) (s.done[l] = s.done[l] || []).push(job.id);
      s.wallet = Math.max(0, s.wallet + Math.round(job.fee));
      const nowLevel = jobsLevelDone(l);
      let event = null;
      if (l === 2 && nowLevel && !s.events.bitehop.granted) { s.events.bitehop.granted = true; event = 'bitehop'; }
      if (l === 5 && nowLevel && !s.events.ipe.granted) { s.events.ipe.granted = true; event = 'ipe'; }
      save();
      let opened = null;
      if (unlockCheck) { const now = openNow(); const k = now.findIndex((o, i) => o && !wasOpen[i]); opened = k >= 0 ? k : null; }
      else if (!wasLevel && nowLevel && l < JOB_LAST) opened = l + 1;   // (sem career.js: a regra dos serviços sozinha)
      const res = { fee: job.fee, first, levelDone: nowLevel, opened, event, l, id: job.id, wallet: s.wallet };
      emit({ type: 'commit', res });
      return res;
    },
    /** Descarta a tentativa (Voltar, reinício, saída antes da última entrega). */
    abort() { run = null; },

    // ---- compras do Shop ----
    /** Compra atômica: verifica, debita e registra numa única gravação. Idempotente (já comprado → { ok, already }, sem debitar).
     *  O preço vem SEMPRE do catálogo (shopCatalog.js); `price` é ignorado. Opção grátis → { ok, free } (nada é gravado);
     *  id fora do catálogo → { ok: false, reason: 'bad' } (nada é gravado).
     *  Sem saldo → { ok: false, reason: 'funds', missing }. Devolve também wallet (saldo depois). */
    buy(id, price) {
      const s = state();
      const it = itemById(id), p = parseItemId(id);
      if (!id || typeof id !== 'string' || !p) return { ok: false, reason: 'bad', wallet: s.wallet };
      if (s.owned[id] !== undefined) return { ok: true, already: true, id, price: s.owned[id], wallet: s.wallet };
      if (!it && isFreeOption(p.slot, p.value)) return { ok: true, free: true, id, price: 0, wallet: s.wallet };
      if (!it) return { ok: false, reason: 'bad', wallet: s.wallet };              // (fora do catálogo: nunca vale o preço de quem chama)
      const cost = it.price;
      if (s.wallet < cost) return { ok: false, reason: 'funds', missing: cost - s.wallet, price: cost, wallet: s.wallet };
      s.wallet -= cost; s.owned[id] = cost;
      save();
      const res = { ok: true, id, price: cost, wallet: s.wallet, saved: saveOk };
      emit({ type: 'buy', res });
      return res;
    },
    /** O item é do jogador (comprado, ou grátis em geral: cores, original, sem carga, Padrão, Caixas, Sem estampa…)? */
    owns(id) {
      if (state().owned[id] !== undefined) return true;
      const p = parseItemId(id);
      return !!p && !itemById(id) && isFreeOption(p.slot, p.value);
    },
    /** Compras (cópia): { itemId: preço pago }. */
    owned() { return { ...state().owned }; },
    /** Quanto falta para comprar (0 = dá). */
    missing(price) { return Math.max(0, Math.round(+price || 0) - state().wallet); },
    /** Valor gasto no Shop e o total do catálogo (para a interface). */
    spent() { return Object.values(state().owned).reduce((s, x) => s + x, 0); },
    catalogTotal: CATALOG_TOTAL,

    /** Eventos do cargo (cópia): { bitehop: { granted, seen }, ipe: { granted, seen, keySeen } }. */
    get events() { return JSON.parse(JSON.stringify(state().events)); },
    /** Aviso/cena vista: markSeen('bitehop'), markSeen('ipe'), markSeen('ipe', 'keySeen'). */
    markSeen(name, flag = 'seen') {
      const e = state().events[name];
      if (!e || !(flag in e) || e[flag]) return;
      e[flag] = true; save();
    },

    // ---- painel do cadeado (desenvolvimento): nada é pago ----
    /** Zera serviços, carteira e eventos. As compras do Shop (owned) ficam: cosmético não é progressão. */
    reset() { const owned = { ...state().owned }; S = fresh(); S.owned = owned; run = null; save(); emit({ type: 'reset' }); },
    /** on: todos os serviços do bairro l concluídos (sem pagar; eventos do cargo concedidos já vistos, a chave da van não);
     *  off: todos incompletos (e o evento daquele bairro revogado). */
    setLevelDone(l, on) {
      if (!isJobLevel(l)) return;
      const s = state();
      if (on) s.done[l] = [...new Set([...(s.done[l] || []), ...JOBS[l].map(j => j.id)])];
      else delete s.done[l];
      if (l === 2) s.events.bitehop = on ? { granted: true, seen: true } : { granted: false, seen: false };
      if (l === 5) s.events.ipe = on ? { granted: true, seen: true, keySeen: s.events.ipe.keySeen } : { granted: false, seen: false, keySeen: false };
      save(); emit({ type: 'dev' });
    },
    /** Relê o save do navegador (testes). */
    reload() { S = null; state(); },
    formatMoney, money: formatMoney,
  };
  return api;
}
