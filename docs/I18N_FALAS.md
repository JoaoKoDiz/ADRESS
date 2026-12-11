# Pistas e falas dos moradores em dois idiomas — como o motor funciona

Arquivos: `src/logic.js` (motor), `src/data.js` (português, intocado), `src/i18n/en/talk.js` (junta o inglês):
`clues.js` (pistas: `PHRASE_EN`, `REF_EN`), `names.js` (nomes, letreiros, itens, pontos de retirada),
`talkVoice.js` (`VOICE_EN`, `HIT_EN`, `HIT_TINY_EN`, `NARRATOR_EN`), `talkActs.js` (`ACTS_EN`),
`talkMisc.js` (`FEAT_EN`, `REL_EN`, `TWIN_EN`, `LOT_EN`, `PICKUP_*_EN`, `LOT_EARLY_EN`, `CARGO_*_EN`).

## Regra de ouro: uma decisão, dois textos

- O português é sorteado **exatamente como antes** (mesmas chamadas de `Math.random`, na mesma ordem). O inglês **não sorteia
  nada**: usa o item de **mesmo índice** da tabela inglesa (por isso as tabelas são espelhos: mesmas chaves, mesma ordem, listas
  do mesmo tamanho, funções com a mesma assinatura).
- O encurtamento (`fit`) roda de novo no inglês com as listas inglesas e o limite de caracteres, sem sortear (`fitEn`). Parte das
  escolhas do português **antes** de encurtar: se o inglês cabe, fica o modelo sorteado (pode diferir do português encurtado).
  Último recurso só do inglês (a informação inglesa costuma ser mais longa): se nem o modelo mais curto cabe, fica só a
  informação, `${r.A} with ${p}.` (`bareEn`). O narrador (casa do K) não passa por `fit` nos dois idiomas.
- Estado (visitas, temperamento, atividade, falas já usadas) muda uma vez só, pelo português.

## O que `game.visit(h, lv)` (e `markPicked`, `pickupTalk`) devolvem

- `text` / `name`: português, como sempre (as missões e os testes antigos continuam lendo isso).
- `say` = `loc(pt, en)` e `who` = `loc(nomePt, nomeEn)`: o `main.js` mostra `tx(dialog.say ?? dialog.text)`. Trocar o idioma com a
  fala aberta mostra **a mesma fala** no outro idioma, sem nova visita.
- `info` ganha `pEn` / `nEn` (pista e referência em inglês). Retirada: `comanda` (pt) e `comandaEn`.

## Textos do topo (chamados a cada quadro: sempre no idioma atual)

`mainText(l)`, `jobText(l)`, `orderCard`, `orders` / `ordersIn(l)`, `comanda(l)`, `refIn`, `phraseIn`, `itemWordsIn`,
`itemListIn`. Sem `l`, usam `getLang()`.

## Pistas em inglês

Geradas inteiras em inglês a partir das mesmas etiquetas (`phraseEn`, `refEn`): `${r.a} with ${p}` ("the house with a blue
roof and a flamingo"); lugares no fim ("…, on the East Side", "near the Entrance trolley stop"). Nunca junta pedaços dos dois idiomas.

## Campos que os modelos ingleses recebem

- Vozes `(p, r)`: `p` = pista inglesa, `r = { a, A, n, da, na }` (`the house` / `The house` / `house`). A informação é sempre
  `${r.a} with ${p}`. `{o}` (gênero) não se usa em inglês.
- `HIT` recebe `w = { casa, no, tel, o }` em inglês ("my house", "on my roof", "my roof", "the roof").
- `LOT`: `x.o`/`x.w` = item `{ N, n, a, da, esse, mine, meu, temp, chegou, ta, is, was, it, its, pl, f, end }`, `x.who`,
  `x.deWho` ("Miss Cida's"), `x.praWho` ("for Miss Cida"), `x.list`, `x.n`. `LOT_EARLY`: `x.lot`, `x.where`.
- Veículo: o inglês sempre diz "van"; o motor troca por bike, scooter, boat, truck (caminhonete), sled, carriage. Carga: "package"
  (`CARGO_SWAP_EN` troca por letter/milk).

## Falta de inglês

Item ausente ou tabela `null` → usa o item **português** daquela parte (chamado com os argumentos em português, nunca
misturados) e avisa uma vez por tabela no console (`[i18n] inglês ausente …`). O jogo nunca quebra.

## Nomes

`nameEn` (names.js), conforme `docs/I18N_GLOSSARIO.md` (seção 9): só os honoríficos mudam (Seu → Mr., Dona → Miss, Tio → Uncle,
Tia → Aunt; Medieval: Mestre → Master, Mestra → Mistress, Seu → Goodman, Dona → Goodwife); nomes próprios ficam. Nomes-palavra
inteiros em `WHOLE` (Miss Zenith, Beep Boop, Head Baker, Joana the Tavernkeeper…). Prédios contemporâneos: "Concierge at The X"
com a palavra traduzida (`BLDG_EN`: The Horizon, The Breeze…); oficinas: função + letreiro (`WSH_SIGN_EN`, os mesmos letreiros do
glossário). Pontos de retirada: `LABEL_EN` (Diner, Mini Mart…). Paradas do bonde: `STOP_EN` (o mesmo nas placas e nas falas).
O palpite do topo aparece como "Resident's tip: …" (palpite = *tip*; DICA = *hint*).

## Verificação

As tabelas inglesas são conferidas por script (espelho exato: chaves, ordem, tamanhos, aridade; HIT com o último mais curto;
`CARGO_OK_DROP_EN` marcando exatamente os mesmos itens que `CARGO_OK_DROP` marca no português). A regressão do português roda as
duas versões (antes da tradução × agora) com a mesma semente e compara cada fala, nome, tipo e texto do topo: idênticos.
