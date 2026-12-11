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
import { itemById, parseItemId, isFreeOption, CATALOG_TOTAL } from './shopCatalog.js';
export const JOB_LAST = 11;                         // último bairro com serviços (índice; Bairro 12)
export const JOBS_KEY = 'adress.career.jobs.v1';
const EQUIP_KEY = 'adress.shop.equip.v1';            // (Shop antigo: itens equipados → comprados na migração v2)
const LEVELS = 24;

/** Veículo da partida da Carreira no bairro l (índice). Veneza (9) usa a lancha por cima da van ('van' aqui). */
export const vehicleFor = l => (l <= 2 ? 'bike' : l <= 5 ? 'moto' : 'van');
/** Palavra do veículo do bairro (feminina: "da bicicleta", "da moto", "da van", "da lancha"). */
export const vehicleWord = l => (l === 9 ? 'lancha' : { bike: 'bicicleta', moto: 'moto', van: 'van' }[vehicleFor(l)]);
/** Cargo de cada veículo (e do mapa). */
export const ROLE_NAME = { bike: 'Entregador de bairro', moto: 'Entregador do BiteHop', van: 'Carteiro do Correio Ipê' };
export const isJobLevel = l => Number.isInteger(l) && l >= 0 && l <= JOB_LAST;
/** O que está sendo entregue (nome curto e ícone). */
export const CARGO = {
  carta: { n: 'Cartas', icon: '✉️' },
  leite: { n: 'Leite', icon: '🥛' },
  comida: { n: 'Comida', icon: '🍱' },
  encomenda: { n: 'Encomendas', icon: '📦' },
};

// ---- itens dos lotes do BiteHop (n = nome, a = com artigo, icon) ----
const I = (n, a, icon) => ({ n, a, icon });
const ITEM = {
  burger: I('X-burguer', 'o x-burguer', '🍔'), fries: I('Batata frita', 'a batata frita', '🍟'),
  cheeseBread: I('Pão de queijo', 'o pão de queijo', '🧀'), cornCake: I('Bolo de fubá', 'o bolo de fubá', '🍰'),
  pastel: I('Pastel', 'o pastel', '🥟'), cane: I('Caldo de cana', 'o caldo de cana', '🥤'),
  bdayCake: I('Bolo confeitado', 'o bolo confeitado', '🎂'), sweets: I('Docinhos', 'os docinhos', '🍬'),
  pizza: I('Pizza', 'a pizza', '🍕'), soda: I('Refrigerante', 'o refrigerante', '🥤'),
  sonho: I('Sonho', 'o sonho', '🍩'), bread: I('Pão francês', 'o pão francês', '🥖'), cake: I('Bolo', 'o bolo', '🍰'),
  acai: I('Açaí', 'o açaí', '🍨'), popsicle: I('Picolé', 'o picolé', '🍦'),
  lunchbox: I('Marmita', 'a marmita', '🍱'), juice: I('Suco', 'o suco', '🧃'),
  soup: I('Sopa', 'a sopa', '🥣'), homeBread: I('Pão caseiro', 'o pão caseiro', '🍞'),
  feijoada: I('Feijoada', 'a feijoada', '🍲'),
  // lotes com o mesmo tipo de prato: sabores diferentes (cada cliente pediu o seu; oferecer o outro é pedido errado)
  pizzaCal: I('Pizza de calabresa', 'a pizza de calabresa', '🍕'), pizzaCheese: I('Pizza de queijo', 'a pizza de queijo', '🍕'),
  boxChicken: I('Marmita de frango', 'a marmita de frango', '🍱'), boxBeef: I('Marmita de carne', 'a marmita de carne', '🍱'),
  boxFish: I('Marmita de peixe', 'a marmita de peixe', '🍱'), boxVeg: I('Marmita vegetariana', 'a marmita vegetariana', '🥗'),
  soupVeg: I('Sopa de legumes', 'a sopa de legumes', '🥣'), soupGreen: I('Caldo verde', 'o caldo verde', '🥣'),
  kale: I('Couve com farofa', 'a couve com farofa', '🥬'),
};
// ---- pontos de retirada (label = nome curto; where = "na Lanchonete"; foot = retirada a pé) ----
const SHOP = (h, label) => ({ type: 'shop', h, label, where: 'na ' + label });
const PICK_LANCH = SHOP(67, 'Lanchonete'), PICK_PADARIA = SHOP(32, 'Padaria'), PICK_SORV = SHOP(35, 'Sorveteria');
const PICK_COTINHA = { type: 'house', h: 30, label: 'Dona Cotinha', where: 'no portão da Dona Cotinha' };

// ---- filtros do destinatário: (h, info) com info = { kind, tags: Set, slot, row, col, twin? } (logic.js) ----
const kindIs = k => (h, i) => i.kind === k;
const tagIs = t => (h, i) => !!i.tags && i.tags.has(t);
const tagStarts = p => (h, i) => !!i.tags && [...i.tags].some(t => t.startsWith(p));
const tagWith = p => i => (i.tags ? [...i.tags].find(t => t.startsWith(p)) : undefined) || null;
// Bairro 2 (plaza6, 6×6): praça = lotes 14, 15, 20 e 21 (linhas e colunas 2–3); "em volta" = o anel das linhas/colunas 1–4
const aroundPlaza = (h, i) => i.row >= 1 && i.row <= 4 && i.col >= 1 && i.col <= 4 && !(i.row >= 2 && i.row <= 3 && i.col >= 2 && i.col <= 3);

const chain = (id, name, desc, cargo, fee, more = {}) => ({ id, name, desc, cargo, kind: 'chain', fee, len: 5, ...more });
const lot = (id, name, desc, fee, items, pickup, more = {}) => ({ id, name, desc, cargo: 'comida', kind: 'lot', fee, items, pickup, ...more });

/** Catálogo por índice de bairro (0..11). Bairros 1–3: o 2º serviço exige o 1º (`after`). 4–12: o especial vem por último. */
export const JOBS = [
  // Bairro 1 — Raízes (bicicleta)
  [
    chain('cartasManha', 'Cartas da manhã', 'Cartas na cesta da bicicleta. Siga as pistas dos moradores até o destinatário.', 'carta', 25),
    chain('leiteFresco', 'Leite fresco', 'Garrafas de leite ainda geladas. Pergunte aos vizinhos até achar a casa certa.', 'leite', 30, { len: 4, after: 'cartasManha' }),
  ],
  // Bairro 2 — Horizontes
  [
    chain('cartasPraca', 'Cartas da praça', 'A correspondência é para uma das casas em volta da praça.', 'carta', 30, { pick: aroundPlaza }),
    chain('leiteVizinhanca', 'Leite da vizinhança', 'Um pedido de leite lá no fundo do bairro, longe da entrada.', 'leite', 40, { len: 4, pick: (h, i) => i.row >= 3, after: 'cartasPraca' }),
  ],
  // Bairro 3 — Constância
  [
    chain('cartasDesvio', 'Cartas com desvio', 'O bairro está em obras: contorne as barreiras para entregar as cartas.', 'carta', 40),
    chain('leiteAlmoco', 'Leite antes do almoço', 'Leite para o almoço de um morador. Desvie das obras e chegue a tempo.', 'leite', 45, { after: 'cartasDesvio' }),
  ],
  // Bairro 4 — Veredas (moto do BiteHop, lotes de 2)
  [
    lot('lanches', 'Lanches da Lanchonete', 'Dois pedidos saindo da chapa. Retire tudo na Lanchonete e entregue a cada cliente.', 50, [ITEM.burger, ITEM.fries], PICK_LANCH),
    lot('cafeTarde', 'Café da tarde da Padaria', 'Quitutes fresquinhos para o café da tarde de dois clientes.', 45, [ITEM.cheeseBread, ITEM.cornCake], PICK_PADARIA),
    lot('pastelCaldo', 'Pastel e caldo de cana', 'Pastel crocante e caldo de cana gelado, para clientes diferentes.', 55, [ITEM.pastel, ITEM.cane], PICK_LANCH),
    lot('aniversario', 'Pedido de aniversário', 'O bolo e os docinhos de uma festa. Cuidado com o glacê!', 80, [ITEM.bdayCake, ITEM.sweets], PICK_PADARIA, { special: true }),
  ],
  // Bairro 5 — Ofício (lotes de 3)
  [
    lot('pizza', 'Noite da pizza', 'Três pedidos saindo do forno. Entregue cada um ao cliente certo.', 65, [ITEM.pizzaCal, ITEM.pizzaCheese, ITEM.soda], PICK_LANCH),
    lot('padaria', 'Encomendas da Padaria', 'Sonho, pão e bolo para três casas diferentes.', 60, [ITEM.sonho, ITEM.bread, ITEM.cake], PICK_PADARIA),
    lot('sorvetes', 'Sorvetes da Sorveteria', 'Só dois pedidos, mas corra antes que derretam!', 50, [ITEM.acai, ITEM.popsicle], PICK_SORV),
    lot('rush', 'Hora do rush', 'O pedido grande do dia: três clientes com fome esperando.', 90, [ITEM.burger, ITEM.pizza, ITEM.pastel], PICK_LANCH, { special: true }),
  ],
  // Bairro 6 — Mirante (retirada no portão da Dona Cotinha)
  [
    lot('marmitas', 'Marmitas da Dona Cotinha', 'A Dona Cotinha cozinha em casa e entrega pelo portão. Leve o almoço de três clientes.', 70, [ITEM.boxChicken, ITEM.boxBeef, ITEM.juice], PICK_COTINHA),
    lot('sopa', 'Sopa de inverno', 'Sopa quentinha e pão caseiro para os dias frios.', 65, [ITEM.soupVeg, ITEM.soupGreen, ITEM.homeBread], PICK_COTINHA),
    lot('feijoada', 'Feijoada de sábado', 'Feijoada caprichada e a couve com farofa, para dois clientes no sábado.', 60, [ITEM.feijoada, ITEM.kale], PICK_COTINHA),
    lot('almocoPredio', 'Almoço do prédio', 'Três marmitas para moradores dos prédios. Haja elevador!', 105, [ITEM.boxChicken, ITEM.boxFish, ITEM.boxVeg], PICK_COTINHA, { special: true, pick: kindIs('apt') }),
  ],
  // Bairro 7 — Altitude (van do Correio Ipê)
  [
    chain('predios', 'Encomendas dos prédios', 'Uma encomenda para um morador dos prédios residenciais.', 'encomenda', 70, { pick: kindIs('apt'), icon: '🏢' }),
    chain('malote', 'Malote do comércio', 'O malote de um dos comércios do bairro.', 'encomenda', 80, { pick: kindIs('shop'), icon: '💼' }),
    chain('registradas', 'Cartas registradas', 'Cartas que precisam ser entregues em mãos, numa das casas.', 'carta', 70, { pick: kindIs('house') }),
    chain('transito', 'Atravessando o trânsito', 'O destinatário mora do outro lado de um engarrafamento. Ache o caminho!', 'encomenda', 115,
      { special: true, pick: (h, i) => !!i.acrossJam || (!!i.tags && i.tags.has('jam:across')), fallback: kindIs('apt'), icon: '🚦' }),
  ],
  // Bairro 8 — Ápice
  [
    chain('casas', 'Encomendas para casas', 'Encomendas para uma das casas entre os prédios.', 'encomenda', 75, { pick: kindIs('house'), icon: '🏠' }),
    chain('alto', 'Entrega no alto', 'Uma encomenda para os prédios de nove andares.', 'encomenda', 85, { pick: kindIs('apt'), icon: '🏙️' }),
    chain('lojas', 'Reposição das lojas', 'Mercadoria para repor o estoque de um comércio.', 'encomenda', 80, { pick: kindIs('shop'), icon: '🏪' }),
    chain('posto', 'Coleta no posto', 'Busque uma encomenda com o frentista do posto e depois ache o destinatário.', 'encomenda', 130,
      { special: true, pickup: { type: 'gas', label: 'Posto', where: 'com o frentista do posto' }, icon: '⛽' }),
  ],
  // Bairro 9 — Encostas
  [
    chain('baixa', 'Parte baixa', 'Uma encomenda para a parte baixa do bairro.', 'encomenda', 85, { pick: (h, i) => i.row <= 3 }),
    chain('alta', 'Parte alta', 'Suba a ladeira: o destinatário mora no alto.', 'encomenda', 95, { pick: tagIs('loc:top'), clueTag: 'loc:top', icon: '⛰️' }),
    chain('ladeira', 'Perto da ladeira', 'O destinatário mora perto de uma das ladeiras.', 'encomenda', 85, { pick: tagIs('loc:ramp'), clueTag: 'loc:ramp' }),
    chain('escadaria', 'Pela escadaria', 'A casa fica junto da escadaria: a última parte é a pé.', 'encomenda', 140,
      { special: true, pick: tagIs('loc:stairs'), clueTag: 'loc:stairs', foot: true }),
  ],
  // Nível 10 — Veneza (lancha)
  [
    chain('canal', 'Encomendas pelo canal', 'Navegue pelos canais e siga as pistas dos moradores.', 'encomenda', 90, { icon: '🛥️' }),
    chain('rialto', 'Perto da Rialto', 'O destinatário mora perto da Ponte de Rialto.', 'encomenda', 100, { pick: tagIs('loc:rialto'), clueTag: 'loc:rialto', icon: '🌉' }),
    chain('cafe', 'Perto do café', 'Uma encomenda para uma casa perto do café.', 'encomenda', 95, { pick: tagIs('loc:cafe'), clueTag: 'loc:cafe', icon: '🍝' }),
    chain('caffe', 'Encomenda do Caffè', 'Atraque, busque a encomenda a pé no Caffè e depois ache o destinatário.', 'encomenda', 150,
      { special: true, pickup: { type: 'cafe', label: 'Caffè', where: 'na porta do Caffè', foot: true }, icon: '☕' }),
  ],
  // Bairro 11 — Travessia
  [
    chain('oeste', 'Lado oeste', 'Uma encomenda para o lado oeste do canal.', 'encomenda', 100, { pick: tagIs('side:west'), clueTag: 'side:west' }),
    chain('leste', 'Lado leste', 'Uma encomenda para o lado leste do canal.', 'encomenda', 100, { pick: tagIs('side:east'), clueTag: 'side:east' }),
    chain('galpoes', 'Galpões', 'Uma carga para um dos galpões do bairro.', 'encomenda', 110, { pick: kindIs('ware'), icon: '🏭' }),
    chain('gemeas', 'As gêmeas', 'A encomenda é para uma das casas gêmeas. Confira o lado do canal!', 'encomenda', 165,
      { special: true, pick: (h, i) => !!i.twin, clueTag: tagWith('side:'), icon: '🏘️' }),
  ],
  // Bairro 12 — Trilhos
  [
    chain('paradas', 'Perto das paradas', 'O destinatário mora perto de uma parada do bonde.', 'encomenda', 110, { pick: tagStarts('loc:stop'), clueTag: tagWith('loc:stop'), icon: '🚏' }),
    chain('galpoesLinha', 'Galpões da linha', 'Uma carga para um dos galpões perto dos trilhos.', 'encomenda', 115, { pick: kindIs('ware'), icon: '🏭' }),
    chain('casasTrilhos', 'Casas entre os trilhos', 'Uma encomenda para uma das casas do bairro.', 'encomenda', 105, { pick: kindIs('house'), icon: '🏠' }),
    chain('coletaParada', 'Coleta na parada', 'Busque a encomenda a pé numa parada do bonde e depois ache o destinatário.', 'encomenda', 175,
      { special: true, pickup: { type: 'stop', label: 'Parada do bonde', where: 'numa parada do bonde', foot: true }, icon: '🚋' }),
  ],
];
// cada serviço sabe o bairro (útil para quem recebe só o objeto)
JOBS.forEach((list, l) => list.forEach(j => { j.level = l; }));

/** Bairro 7: lotes logo ao sul de um engarrafamento (a porta dá para a rua de baixo; para chegar é preciso contornar).
 *  jammed = barriers.jammedSlots (lote ao NORTE de cada trecho engarrafado), grid = GRID. */
export function acrossJamSlots(jammed, grid) {
  return (jammed || []).map(s => s + grid).filter(s => s < grid * grid);
}

/** Número inteiro com milhar em ponto ("1.250"). */
export const formatCoins = n => { const v = Math.round(+n || 0); return (v < 0 ? '−' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
/** Dinheiro do jogo em moedas: "40 moedas", "1 moeda", "1.250 moedas". */
export function formatMoney(n) {
  const v = Math.round(+n || 0);
  return formatCoins(v) + (Math.abs(v) === 1 ? ' moeda' : ' moedas');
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
/** Estado de cada serviço: 'done' (pode repetir) | 'open' | 'locked' (reason = o que falta). */
function list(l) {
  if (!isJobLevel(l)) return [];
  const n = normalsDone(l);
  return JOBS[l].map(job => {
    if (isDone(l, job.id)) return { job, state: 'done', reason: '' };
    if (job.after && !isDone(l, job.after)) {
      const a = jobOf(l, job.after);
      return { job, state: 'locked', reason: `Conclua “${a ? a.name : 'o serviço anterior'}” para liberar.` };
    }
    if (job.special && n < SPECIAL_NEED) return { job, state: 'locked', reason: `Conclua 2 serviços diferentes para liberar (${n}/2).` };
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
