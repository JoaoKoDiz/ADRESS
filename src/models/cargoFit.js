// Cargas (modelos de racks.js, 1..16) que cabem em cada veículo além da van, verificadas peça por peça (parte B2).
// Como foi verificado (placeCargo em rideCargo.js monta a carga na área de carga do veículo; laboratório em headless):
//   - caixa envolvente de todos os vértices sólidos (em várias poses das cargas animadas), medida no espaço do veículo: nada
//     passa das laterais da caçamba / da grade do trenó / das tábuas da carroceria, nem entra nas caixas de roda, na boleia
//     ou além dos patins do trenó (|z| ≤ 0,58; os patins ficam em ±0,6);
//   - cada carga tem UM tamanho por veículo (a escala que cabe na área aberta): na caminhonete é o mesmo nas 3 estruturas da
//     caçamba; na Feira livre ela só é aceita se, nesse tamanho, ficar toda pelo menos 5 cm abaixo da lona (nada encolhe);
//   - personagem: raios da câmera do jogo (atrás e acima, 3 ângulos) até a cabeça; recusada se a carga bloqueia os raios.
// Recusadas (motivo):
//   9 Excesso de encomendas — em todos: a torre de caixas esconde o personagem na câmera do jogo (61–67% dos raios até a
//     cabeça bloqueados na caminhonete, no trenó e na carroceria) e, na Feira livre, também passa da lona;
//   Feira livre (caminhonete, estrutura 2), passam da lona no tamanho de sempre: 2 Mudança (luminária), 6 Entrega de
//     brinquedos (urso), 7 Jardim portátil (árvore), 11 Equipamento científico (antena), 12 Entrega medieval (trono).
// No trenó a 11 (Equipamento científico) entra girada meia-volta (SLED_AREA.turn): a antena fica na traseira e não cobre o
// personagem na câmera do jogo (0 % dos raios bloqueados; antes 12 %).
// 'orig' (a carga de hoje do veículo) e 'none' (sem carga) sempre cabem; se a carga original não couber numa estrutura,
// liste a estrutura em origBlocked (ex.: origBlocked: { pickup: [2] }). A original cabe sob a lona (topo a 1,77; lona ≥ 2,05).
const ALL = Array.from({ length: 16 }, (_, i) => i + 1);
const NO_TOWER = ALL.filter(c => c !== 9);
const UNDER_CANVAS = NO_TOWER.filter(c => ![2, 6, 7, 11, 12].includes(c));   // 1, 3, 4, 5, 8, 10, 13, 14, 15, 16

export const CARGO_FIT = {
  van: ALL,
  pickup: { 0: NO_TOWER, 1: NO_TOWER, 2: UNDER_CANVAS },
  sled: NO_TOWER,
  cart: NO_TOWER,
  origBlocked: {},
};
/** Por que uma carga ficou de fora (para o Shop ou testes). */
export const CARGO_REFUSED = {
  9: 'a torre de caixas esconde o personagem',
  pickup2: { 2: 'passa da lona da Feira livre', 6: 'passa da lona da Feira livre', 7: 'passa da lona da Feira livre', 9: 'passa da lona da Feira livre', 11: 'passa da lona da Feira livre', 12: 'passa da lona da Feira livre' },
};
