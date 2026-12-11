# Economia do ADRESS — moedas, fretes e o Shop por veículo

> Gerado a partir do código (`src/jobs.js`: `JOBS`, `FEE_CURVE`, `JOB_PROJECTION`, `economyTable()`; `src/shopCatalog.js`: `ITEMS`).
> Se mudar um frete ou um preço, refaça as contas (o teste da parte A confere as metas).

## 1. Moeda

- A moeda do jogo se chama **moedas** (1 moeda = 1 unidade antiga da carteira). A carteira mostra "25 moedas"; em espaço pequeno, "🪙 25".
- Só a Carreira paga: cada serviço paga o **frete** uma vez, na última entrega aceita. Sair no meio não paga. Repetir um serviço já
  concluído paga de novo (mas não conta de novo para liberar nada).
- O **lote do BiteHop** (Bairros 4–6) paga **um frete por lote**, não por pedido.
- As falas do frentista com "R$" são piada do mundo e continuam como estão.

## 2. Catálogo do Shop (veículos)

| Categoria | Itens | Moedas |
|---|---:|---:|
| Rodas (van) | 8 | 1.375 |
| Cargas / bagageiro | 16 | 2.515 |
| Estampas (van e lancha) | 18 | **2.125** |
| Sons (3) e plaquinhas (3) | 6 | 385 |
| Peças exclusivas (2 por veículo × 8) | 16 | 2.510 |
| **Total** | **64** | **8.910** |

**Divergência registrada:** o pedido diz que as estampas somam **2.095** e que o catálogo soma **8.880**. Os preços item a item da
tabela do dono somam **2.125** nas estampas (25 + 125 + 50 + 85 + 80 + 135 + 40 + 60 + 120 + 65 + 155 + 115 + 160 + 180 + 195 + 145 + 170 + 220),
e o total real fica **8.910 moedas**. Valem os preços item a item; a meta da economia usa **8.910**. (Diferença: 30 moedas.)

São grátis: pintura principal e de detalhe (qualquer cor), a aparência original de cada veículo, "sem carga" / "sem plaquinha",
o som original de cada veículo (na bicicleta, o trim-trim), e na van a roda **Padrão** (com as cores do aro e do centro), as
**Caixas** e **Sem estampa**.

## 3. Fretes: a curva

Frete por serviço no bairro N (N = número do bairro, 1 a 24):

- **f(N) = 27,5 + 7,5 · (N − 1)** (= 20 + 7,5 · N).
- Serviços normais do mesmo bairro: até ±10% em volta de f(N), mantendo a ordem de valor que já tinham (o mais caro continua o mais
  caro), arredondados a **múltiplos de 5**. Nos bairros com fretes pequenos o arredondamento a 5 empurra um pouco além dos 10%
  (pior caso: Bairro 2, 30 e 40 em volta de 35 = ±14%; Bairro 5, "Noite da pizza" 65 sobre 57,5 = +13%).
- Pedido especial: **≈ 1,6 · f(N)** (arredondado a 5).
- O **1º serviço** do jogo (Cartas da manhã) paga **25 moedas** = a cesta **Leiteira** (25).

### Fretes de cada serviço (Bairros 1–12)

| Bairro | Serviço | Antes | Agora |
|---|---|---:|---:|
| B1 | Cartas da manhã | 12 | 25 |
| B1 | Leite fresco | 15 | 30 |
| B2 | Cartas da praça | 18 | 30 |
| B2 | Leite da vizinhança | 22 | 40 |
| B3 | Cartas com desvio | 25 | 40 |
| B3 | Leite antes do almoço | 30 | 45 |
| B4 | Lanches da Lanchonete | 38 | 50 |
| B4 | Café da tarde da Padaria | 36 | 45 |
| B4 | Pastel e caldo de cana | 40 | 55 |
| B4 | Pedido de aniversário ★ | 65 | 80 |
| B5 | Noite da pizza | 58 | 65 |
| B5 | Encomendas da Padaria | 55 | 60 |
| B5 | Sorvetes da Sorveteria | 44 | 50 |
| B5 | Hora do rush ★ | 90 | 90 |
| B6 | Marmitas da Dona Cotinha | 60 | 70 |
| B6 | Sopa de inverno | 58 | 65 |
| B6 | Feijoada de sábado | 50 | 60 |
| B6 | Almoço do prédio ★ | 95 | 105 |
| B7 | Encomendas dos prédios | 50 | 70 |
| B7 | Malote do comércio | 55 | 80 |
| B7 | Cartas registradas | 48 | 70 |
| B7 | Atravessando o trânsito ★ | 85 | 115 |
| B8 | Encomendas para casas | 52 | 75 |
| B8 | Entrega no alto | 58 | 85 |
| B8 | Reposição das lojas | 55 | 80 |
| B8 | Coleta no posto ★ | 92 | 130 |
| B9 | Parte baixa | 55 | 85 |
| B9 | Parte alta | 62 | 95 |
| B9 | Perto da ladeira | 58 | 85 |
| B9 | Pela escadaria ★ | 98 | 140 |
| Nível 10 | Encomendas pelo canal | 60 | 90 |
| Nível 10 | Perto da Rialto | 66 | 100 |
| Nível 10 | Perto do café | 64 | 95 |
| Nível 10 | Encomenda do Caffè ★ | 105 | 150 |
| B11 | Lado oeste | 64 | 100 |
| B11 | Lado leste | 64 | 100 |
| B11 | Galpões | 70 | 110 |
| B11 | As gêmeas ★ | 110 | 165 |
| B12 | Perto das paradas | 70 | 110 |
| B12 | Galpões da linha | 74 | 115 |
| B12 | Casas entre os trilhos | 68 | 105 |
| B12 | Coleta na parada ★ | 120 | 175 |

(★ = pedido especial.) Antes, o caminho mínimo dos Bairros 1–12 rendia ≈ 2.003; agora rende ≈ 2.807.

## 4. Renda por bairro e quando a coleção fica completa

- **Caminho mínimo** ("carreira normal, sem repetir serviços para juntar dinheiro"): Bairros 1–3 = os 2 serviços; Bairros 4 em diante =
  2 serviços normais diferentes (conta-se a **média** dos normais) + o especial, que é o que libera o bairro seguinte.
- **Todos os serviços uma vez**: todos os normais + o especial de cada bairro, sem repetir.
- Os **Bairros 13 a 24 ainda não têm serviços**. As linhas marcadas como **projeção** usam a mesma curva e a estrutura dos Bairros 4–12
  (3 normais em −5%, 0 e +5% de f(N), mais o especial). Isso está só em `JOB_PROJECTION` (documento e testes); **não muda nada no jogo
  nem na progressão**.

| Bairro | | f(N) | Normais | Especial | Renda mínima | Acumulado mínimo | Todos 1× | Acumulado todos 1× |
|---|---|---:|---|---:|---:|---:|---:|---:|
| B1 Raízes | real | 27,5 | 25 · 30 | — | 55 | 55 | 55 | 55 |
| B2 Horizontes | real | 35 | 30 · 40 | — | 70 | 125 | 70 | 125 |
| B3 Constância | real | 42,5 | 40 · 45 | — | 85 | 210 | 85 | 210 |
| B4 Veredas | real | 50 | 50 · 45 · 55 | 80 | 180 | 390 | 230 | 440 |
| B5 Ofício | real | 57,5 | 65 · 60 · 50 | 90 | 206,7 | 597 | 265 | 705 |
| B6 Mirante | real | 65 | 70 · 65 · 60 | 105 | 235 | 832 | 300 | 1.005 |
| B7 Altitude | real | 72,5 | 70 · 80 · 70 | 115 | 261,7 | 1.093 | 335 | 1.340 |
| B8 Ápice | real | 80 | 75 · 85 · 80 | 130 | 290 | 1.383 | 370 | 1.710 |
| B9 Encostas | real | 87,5 | 85 · 95 · 85 | 140 | 316,7 | 1.700 | 405 | 2.115 |
| Nível 10 Veneza | real | 95 | 90 · 100 · 95 | 150 | 340 | 2.040 | 435 | 2.550 |
| B11 Travessia | real | 102,5 | 100 · 100 · 110 | 165 | 371,7 | 2.412 | 475 | 3.025 |
| B12 Trilhos | real | 110 | 110 · 115 · 105 | 175 | 395 | 2.807 | 505 | 3.530 |
| B13 Morro | **projeção** | 117,5 | 110 · 120 · 125 | 190 | 426,7 | 3.233 | 545 | 4.075 |
| B14 Fluxo | **projeção** | 125 | 120 · 125 · 130 | 200 | 450 | 3.683 | 575 | 4.650 |
| B15 Colheita | **projeção** | 132,5 | 125 · 135 · 140 | 210 | 476,7 | 4.160 | 610 | 5.260 |
| B16 Nevasca | **projeção** | 140 | 135 · 140 · 145 | 225 | 505 | 4.665 | 645 | 5.905 |
| B17 Jardins | **projeção** | 147,5 | 140 · 150 · 155 | 235 | 531,7 | 5.197 | 680 | 6.585 |
| B18 Modernista | **projeção** | 155 | 145 · 155 · 165 | 250 | 560 | 5.757 | 715 | 7.300 |
| B19 Penumbra | **projeção** | 162,5 | 155 · 165 · 170 | 260 | 586,7 | 6.343 | 750 | 8.050 |
| B20 Lua | **projeção** | 170 | 160 · 170 · 180 | 270 | 610 | 6.953 | 780 | 8.830 |
| B21 Operário | **projeção** | 177,5 | 170 · 180 · 185 | 285 | 641,7 | 7.595 | 820 | 9.650 ✔ |
| B22 Bosque | **projeção** | 185 | 175 · 185 · 195 | 295 | 665 | 8.260 | 850 | 10.500 |
| B23 Cachoeira | **projeção** | 192,5 | 185 · 195 · 200 | 310 | 696,7 | 8.957 ✔ | 890 | 11.390 |
| B24 Medieval | **projeção** | 200 | 190 · 200 · 210 | 320 | 720 | 9.677 | 920 | 12.310 |

✔ = bairro em que o acumulado passa de **8.910** (o catálogo inteiro).

- **Caminho mínimo:** depois do Bairro 22 o jogador tem **8.260** (< 8.910); ao terminar o **Bairro 23** tem **8.957** (+0,5% acima de
  8.910). A coleção inteira fica completa no **fim do Bairro 23** — dentro da meta ("fim do 23 ou início do 24"). Como é projeção, isso
  depende de os Bairros 13–24 ganharem serviços nessa mesma curva.
- **Todos os serviços uma vez:** a coleção fica completa durante o **Bairro 21** (8.830 depois do 20; 9.650 depois do 21).
- Com o que já existe de verdade (Bairros 1–12): **2.807** moedas no caminho mínimo e **3.530** fazendo todos os serviços uma vez.
- Repetir serviços adianta tudo isso (repetir paga de novo), mas não é necessário.

Alguns marcos do caminho mínimo: depois do Bairro 3 (fim da bicicleta) = 210; depois do Bairro 6 (fim da moto) = 832; depois do
Bairro 12 = 2.807.

## 5. Compra e salvamento

- As compras ficam **no mesmo objeto salvo da carteira** (`adress.career.jobs.v1`, versão 2, campo `owned: { itemId: preço }`).
  `jobs.buy(id, preço)` confere o saldo, desconta e registra **numa única gravação**; é idempotente (toque duplo → "já comprado", sem
  descontar de novo); sem saldo devolve quanto falta (`missing`). O preço vem do catálogo.
- Uma compra compartilhada (cargas, estampas, sons, plaquinhas) vale para todos os veículos compatíveis; cada veículo escolhe o que
  equipa (`adress.shop.v2`, `src/vehicleLooks.js`).
- **Reiniciar** no cadeado zera serviços, carteira e eventos do cargo, mas **mantém as compras** (cosmético não é progressão).
- Migração única de saves antigos: o que estava **equipado** no Shop antigo (roda, bagageiro, estampa ≠ padrão) vira comprado; as cores
  e esses itens passam a ser o visual da van. Prévias antigas nunca viram compras. As chaves antigas não são apagadas.
- Nenhum cosmético muda velocidade, aderência, colisão, capacidade de entrega ou progressão.
