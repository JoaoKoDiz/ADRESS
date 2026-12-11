// Agregador das tabelas inglesas das falas das entregas (o motor fica em logic.js; explicação em docs/I18N_FALAS.md).
// Cada tabela é o ESPELHO EXATO da portuguesa em data.js: mesmas chaves, mesma ordem, listas com o mesmo número de itens,
// funções com a mesma assinatura. O motor escolhe pelo índice no português e usa o item de mesmo índice em inglês.
// Tabela ausente (null) ou item ausente → o motor usa o português daquele item (console.warn uma vez) e o jogo segue.
//
// Campos em inglês que os modelos recebem (mesmos nomes dos portugueses, com sentido inglês):
//  · VOICE/NARRATOR (p, r): p = pista ("a blue roof and a flamingo"); r = { a, A, n, da, na } ("the house"/"The house"/"house").
//    A informação é sempre `${r.a} with ${p}` (ou `${r.A} with ${p}`).
//  · HIT (w): w = { casa: 'my house' | 'the building'…, no: 'on my roof' | 'on the roof', tel: 'my roof' | 'the roof', o: 'the roof' }.
//  · LOT (x): x.o / x.w = item { N 'Pizza', n 'pizza', a 'the pizza', da = a, esse 'this pizza' | 'these fries', mine 'mine',
//    meu 'my pizza', temp 'hot' | 'ice-cold' | 'fresh', chegou 'got here', ta / is 'is' | 'are', was 'was' | 'were',
//    it 'it' | 'they', its "it's" | "they're", pl, f (sempre false), end '' }; x.who 'Ms. Cida', x.deWho "Ms. Cida's",
//    x.praWho 'for Ms. Cida', x.list 'the two pizzas and the soda', x.n (número de pedidos).
//  · LOT_EARLY (x): x.lot, x.where ('at the Snack Bar').
export { VOICE_EN, HIT_EN, HIT_TINY_EN, NARRATOR_EN } from './talkVoice.js';
export { ACTS_EN } from './talkActs.js';
export { FEAT_EN, REL_EN, TWIN_EN, LOT_EN, PICKUP_OPEN_EN, PICKUP_ONE_EN, PICKUP_WHO_EN, LOT_EARLY_EN, CARGO_SWAP_EN, CARGO_OK_DROP_EN, CARGO_OK_EN } from './talkMisc.js';
export { PHRASE_EN, PHRASE_OVERRIDE_EN, REF_EN, joinEn } from './clues.js';
export { nameEn, bldgEn, WSH_SIGN_EN, WSH_ROLE_EN, MDS_ROLE_EN, LABEL_EN, labelEn, STOP_EN, whereEn, ITEM_EN, pluralEn } from './names.js';
