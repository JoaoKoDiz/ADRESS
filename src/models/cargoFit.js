// Cargas (modelos de racks.js, 1..16) que cabem em cada veículo além da van, verificadas peça por peça (parte B2).
// Como foi verificado (placeCargo em rideCargo.js monta a carga na área de carga do veículo; laboratório em headless):
//   - caixa envolvente de todos os vértices sólidos, medida no espaço do veículo: nada passa das laterais da caçamba /
//     grade do trenó / tábuas da carroceria, nem entra nas caixas de roda, na boleia ou além dos patins (|z| ≤ 0,58 < 0,6);
//   - Feira livre: todo vértice fica pelo menos 5 cm abaixo do arco da lona;
//   - personagem: raios da câmera do jogo (atrás e acima, 3 ângulos) até a cabeça; recusada se a carga bloqueia muitos.
// Recusadas (motivo):
//   9 Excesso de encomendas: a torre de caixas esconde o personagem na câmera do jogo (61–67% dos raios até a cabeça
//     bloqueados na caminhonete, no trenó e na carroceria) e, na Feira livre, também não cabe sob a lona.
// Aceitas com redução automática (encolhem um pouco para caber; ver placeCargo): na Feira livre 2, 6, 7, 11 e 12.
//   pickup: por estrutura da caçamba (0 = original, 1 = Madeira de sítio, 2 = Feira livre: só o que cabe sob a lona).
//   sled / cart: uma lista só.
// 'orig' (a carga de hoje do veículo) e 'none' (sem carga) sempre cabem; se a carga original não couber numa estrutura,
// liste a estrutura em origBlocked (ex.: origBlocked: { pickup: [2] }). A original cabe sob a lona (topo a 1,77; lona ≥ 2,05).
const ALL = Array.from({ length: 16 }, (_, i) => i + 1);
const NO_TOWER = ALL.filter(c => c !== 9);

export const CARGO_FIT = {
  van: ALL,
  pickup: { 0: NO_TOWER, 1: NO_TOWER, 2: NO_TOWER },
  sled: NO_TOWER,
  cart: NO_TOWER,
  origBlocked: {},
};
