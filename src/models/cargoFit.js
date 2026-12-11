// Cargas (modelos de racks.js, 1..16) que cabem em cada veículo além da van, verificadas peça por peça.
// PROVISÓRIO (parte A): van = todas; caminhonete, trenó e carruagem ainda sem nenhuma carga nova liberada.
// A parte B2 preenche as listas de verdade depois de conferir o encaixe de cada carga no modelo.
//   pickup: por estrutura da caçamba (0 = original, 1 = Madeira de sítio, 2 = Feira livre: só o que cabe sob a lona).
//   sled / cart: uma lista só.
// 'orig' (a carga de hoje do veículo) e 'none' (sem carga) sempre cabem; se a carga original não couber numa estrutura,
// liste a estrutura em origBlocked (ex.: origBlocked: { pickup: [2] }).
const ALL = Array.from({ length: 16 }, (_, i) => i + 1);

export const CARGO_FIT = {
  van: ALL,
  pickup: { 0: [], 1: [], 2: [] },
  sled: [],
  cart: [],
  origBlocked: {},
};
