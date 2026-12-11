// Inglês dos NOMES exibidos nas entregas (moradores, quem atende, lojas, pontos de retirada, itens dos lotes do BiteHop).
// Os nomes em português (data.js, jobs.js) não mudam: aqui só se calcula o nome em inglês a partir deles.
// Nomes próprios brasileiros ficam; só os honoríficos e as funções mudam (Seu → Mr., Dona → Miss, Tio → Uncle…).
// Veneza mantém Signor/Signora (italiano); o burgo medieval usa Master/Mistress/Goodman/Goodwife (levemente arcaico).
// Termos conforme docs/I18N_GLOSSARIO.md (seção 9).

/** Honoríficos comuns (bairros de hoje). */
const HON = [[/^Seu /, 'Mr. '], [/^Dona /, 'Miss '], [/^Tio /, 'Uncle '], [/^Tia /, 'Aunt '], [/^Dra\. /, 'Dr. '], [/^Dr\. /, 'Dr. ']];
/** Honoríficos do burgo medieval (casas 'mvh'/'mvs'). */
const HON_MED = [[/^Mestre /, 'Master '], [/^Mestra /, 'Mistress '], [/^Seu /, 'Goodman '], [/^Dona /, 'Goodwife ']];

/** Nomes que mudam por inteiro (personagens com nome-palavra: futuristas, ETs, lojas do burgo). */
const WHOLE = {
  // prédios futuristas
  'Dona Zênite': 'Miss Zenith', 'Dona Ártemis': 'Miss Artemis', 'Dona Íris-7': 'Miss Iris-7',
  // ETs da Lua
  'Pipo Estelar': 'Pipo Stellar', 'Quarkinho': 'Quarky', 'Tilo Cometa': 'Tilo Comet', 'Nebulina': 'Nebulina',
  'Dona Cratera': 'Miss Crater', 'Seu Asteroide': 'Mr. Asteroid', 'Bip Bop': 'Beep Boop',
  // lojas da praça do burgo
  'Mestre Padeiro': 'Head Baker', 'Mestre Ferreiro': 'Master Smith', 'Taverneira Joana': 'Joana the Tavernkeeper', 'Mestra Tecelã': 'Mistress Weaver',
};

/** Nome de morador em inglês. kind = tipo da casa (para o burgo medieval). */
export function nameEn(name, kind) {
  if (name == null) return name;
  if (WHOLE[name]) return WHOLE[name];
  const rules = kind === 'mvh' || kind === 'mvs' ? HON_MED : HON;
  for (const [re, to] of rules) if (re.test(name)) return name.replace(re, to);
  return name;
}

/** Prédios contemporâneos (Nível 14): "Ed. Horizonte" → "The Horizon" (o nome-palavra traduzido; glossário seção 9). */
const BLDG_EN = { Horizonte: 'Horizon', Aurora: 'Aurora', Prisma: 'Prism', 'Vértice': 'Vertex', 'Atlântico': 'Atlantic', 'Mirante Azul': 'Blue Lookout',
  Lumen: 'Lumen', Paralelo: 'Parallel', 'Ônix': 'Onyx', Brisa: 'Breeze', Quadra: 'Quad', 'Zênite': 'Zenith' };
export const bldgEn = name => (name || '').replace(/^Ed\. (.+)$/, (m, w) => 'The ' + (BLDG_EN[w] || w));

/** Placas das oficinas/comércios do Operário (data.js SIGNS) em inglês: maiúsculas, no máximo do tamanho da original quando
 *  possível. Também podem ser usadas por quem desenha as placas (mesmo nome no cenário e na fala). */
export const WSH_SIGN_EN = {
  'AUTO MECÂNICA TONHO': "TONHO'S AUTO REPAIR", 'MECÂNICA BOA VIAGEM': 'SAFE TRAVELS AUTO', 'OFICINA DO ZÉ': "ZÉ'S GARAGE",
  'MOTOR & CIA': 'MOTOR & CO.', 'MECÂNICA DOIS IRMÃOS': 'TWO BROTHERS AUTO',
  'BORRACHARIA 24H': '24H TIRE SHOP', 'PNEU BOM': 'GOOD TIRE', 'BORRACHARIA DO VAL': "VAL'S TIRES", 'RODA VIVA': 'ROLL ON', 'PNEUS & RODAS': 'TIRES & RIMS',
  'FERRAGENS SÃO JOSÉ': 'SÃO JOSÉ HARDWARE', 'CASA DAS FERRAMENTAS': 'THE TOOL HOUSE', 'PARAFUSO DE OURO': 'THE GOLDEN BOLT', 'FERRAGISTA ÚNICA': 'ONE & ONLY HARDWARE', 'TUDO EM AÇO': 'ALL STEEL',
  'MERCADINHO BOM PREÇO': 'FAIR PRICE MINI MART', 'EMPÓRIO DA ESQUINA': 'CORNER EMPORIUM', 'MERCEARIA DONA ROSA': "MISS ROSA'S GROCERY", 'MINIMERCADO SOL': 'SUNNY MINI MART', 'QUITANDA DO BAIRRO': 'LOCAL PRODUCE',
};
/** Funções de quem atende nas oficinas (Operário) e nas lojas do Modernista. */
export const WSH_ROLE_EN = { mech: 'Mechanic', tire: 'Tire guy', tools: 'Clerk', market: 'Cashier' };
export const MDS_ROLE_EN = { cafe: 'Café barista', bakery: 'Baker', flowers: 'Florist', books: 'Bookseller', optic: 'Optician', market: 'Market clerk' };

/** Nomes curtos dos pontos de retirada (jobs.js / logic.js SHOP_LABEL). */
export const LABEL_EN = {
  Lanchonete: 'Diner', Padaria: 'Bakery', Sorveteria: 'Ice Cream Shop', Mercadinho: 'Mini Mart',
  Posto: 'Gas Station', 'Caffè': 'Caffè', 'Parada do bonde': 'Trolley Stop', Pedidos: 'Orders',
};
export const labelEn = s => (s == null ? s : LABEL_EN[s] || nameEn(s));

/** Paradas do bonde (Bairro 12; layout.js): nome em português (como na placa) → inglês. */
export const STOP_EN = {
  'PARADA ENTRADA': 'ENTRANCE STOP', 'PARADA DOS GALPÕES': 'WAREHOUSES STOP', 'PARADA OESTE': 'WEST STOP',
  'PARADA LESTE': 'EAST STOP', 'PARADA SUL': 'SOUTH STOP', 'PARADA CENTRO': 'CENTRAL STOP',
};
const titleEn = s => s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase());

/** "Onde" da retirada ('na Lanchonete', 'no portão da Dona Cotinha', 'na Parada Oeste'…) em inglês. */
export function whereEn(where, label) {
  if (!where) return where;
  let m;
  if ((m = where.match(/^no portão d[ao] (.+)$/))) return `at ${nameEn(m[1])}'s gate`;
  if (where === 'com o frentista do posto') return 'from the gas station attendant';
  if (where === 'numa parada do bonde') return 'at a trolley stop';
  if ((m = where.match(/^na porta do Caffè(?: da praça (nordeste|sudoeste))?$/))) return m[1] ? `at the Caffè door on the ${m[1] === 'nordeste' ? 'northeast' : 'southwest'} square` : 'at the Caffè door';
  if ((m = where.match(/^na (Parada .+)$/i))) { const k = m[1].toUpperCase(); return 'at the ' + (STOP_EN[k] ? titleEn(STOP_EN[k]) : m[1]); }
  if ((m = where.match(/^n[ao] (.+)$/))) return 'at the ' + (LABEL_EN[m[1]] || m[1]);
  return label ? 'at the ' + labelEn(label) : where;
}

/** Itens dos lotes do BiteHop (jobs.js: nome em português → inglês). pl = a palavra inglesa já é plural ("fries"). */
export const ITEM_EN = {
  'X-burguer': { n: 'Cheeseburger' }, 'Batata frita': { n: 'Fries', pl: true }, 'Pão de queijo': { n: 'Cheese bread' },
  'Bolo de fubá': { n: 'Cornmeal cake' }, 'Pastel': { n: 'Pastel' }, 'Caldo de cana': { n: 'Sugarcane juice' },
  'Bolo confeitado': { n: 'Frosted cake' }, 'Docinhos': { n: 'Party sweets', pl: true }, 'Pizza': { n: 'Pizza' },
  'Refrigerante': { n: 'Soda' }, 'Sonho': { n: 'Cream donut' }, 'Pão francês': { n: 'French roll' }, 'Bolo': { n: 'Cake' },
  'Açaí': { n: 'Açaí bowl' }, 'Picolé': { n: 'Popsicle' }, 'Marmita': { n: 'Lunchbox' }, 'Suco': { n: 'Juice' },
  'Sopa': { n: 'Soup' }, 'Pão caseiro': { n: 'Homemade bread' }, 'Feijoada': { n: 'Feijoada' },
  'Pizza de calabresa': { n: 'Pepperoni pizza' }, 'Pizza de queijo': { n: 'Cheese pizza' },
  'Marmita de frango': { n: 'Chicken lunchbox' }, 'Marmita de carne': { n: 'Beef lunchbox' }, 'Marmita de peixe': { n: 'Fish lunchbox' },
  'Marmita vegetariana': { n: 'Veggie lunchbox' }, 'Sopa de legumes': { n: 'Vegetable soup' }, 'Caldo verde': { n: 'Kale soup' },
  'Couve com farofa': { n: 'Collards & farofa', pl: true }, 'Pedido': { n: 'Order' },
};
/** Plural inglês simples ("pizza" → "pizzas", "lunchbox" → "lunchboxes", "Cheese bread" → "Cheese breads"). */
export const pluralEn = w => (/(s|x|z|ch|sh)$/i.test(w) ? w + 'es' : /[^aeiou]y$/i.test(w) ? w.slice(0, -1) + 'ies' : w + 's');
