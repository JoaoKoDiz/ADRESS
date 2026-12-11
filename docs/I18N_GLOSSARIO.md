# ADRESS — glossário final PT → EN

Fonte única de **nomes e termos** da versão em inglês. Quem converte um módulo usa exatamente o que está aqui (o guia técnico é
`docs/I18N_GUIA.md`; as falas longas seguem `docs/I18N_FALAS.md`). O inglês é uma **adaptação criativa**: o jogo deve parecer escrito
em inglês desde o começo, com o mesmo humor seco e aconchegante. Botões e controles usam o termo que qualquer jogo em inglês usaria;
nomes (bairros, serviços, missões, cosméticos, placas, piadas) têm liberdade, desde que preservem o que torna o original interessante.

Este glossário junta as duas propostas (uma mais criativa, outra mais fiel), conferidas item a item no código. Colunas:
**id/arquivo** (onde o texto mora) · **Português** · **English** (texto final) · **Observação** (por que, ou o que preserva).
⚠ = o inglês passa do tamanho do original numa textura (ver regra 0.6).

---

## 0. Regras gerais

### 0.1 Variante e tom
- **Inglês americano** (neighborhood, color, tire, gas, cookie, donut). Datas por extenso: "Oct 19, 2026".
- Mesmo tom do original: gentil, seco, cômico sem gritar. Nada de gíria pesada, nada de ironia maldosa.
- Inglês não tem gênero: "da van / da caminhonete / do trenó / da carruagem / da lancha" viram **the van / the truck / the sled /
  the carriage / the boat** (uma forma só; caminhonete = "the truck" no texto corrido, para não colidir com *pickup* = retirada).

### 0.2 Marcas e nomes que não mudam
- **ADRESS** é a marca: nunca ADDRESS, em lugar nenhum (lataria, placas, jornal, outdoors, letreiros, lacre "A" das cartas).
  A palavra comum *address* aparece normalmente ("Right Address", "NO SUCH ADDRESS") e até reforça o trocadilho.
- **ADRESSVILLE** = "Vila ADRESS" (portal e jornal): a marca fica intacta dentro do nome da cidade.
- **BiteHop**, **Grillby's**, **CAFFÈ · RISTORANTE**, **Ipê** (com acento, em "Ipê Post") ficam iguais.
- **Títulos de músicas e nomes de artistas** ficam exatamente como estão (Waterfall, sans., Snowy, just us, Finale, The Train Problem,
  Tarantella Napoletana…), inclusive nos créditos ao lado do botão ♪.
- Nomes próprios de pessoas ficam em português, **com acento** (Zé, Lúcia, Cotinha, Tião, Mécia). Só o honorífico muda (seção 9).
- Placa da moto **BRASIL / BHP2A26** fica (é placa de veículo, não texto).
- Nomes de estrelas (Polaris, Kochab, Pherkad, Yildun, Epsilon, Zeta, Eta) e marcas fictícias que já soam inglesas
  (NEBULA COLA, PANDA SUSHI, LUMI TV, BURGER BOOM, PIZZA ROMA) ficam.

### 0.3 K e R
- **K** e **R** são identificadores internos e **nunca aparecem** em texto exibido. Onde o português diz "o personagem", o inglês diz
  **"the character"**; falas do narrador e checkpoints não ganham nome. Comentários de código podem continuar usando K/R.

### 0.4 Termos-base (usar sempre igual)
| Português | English | Observação |
|---|---|---|
| bairro / Bairro N | neighborhood / Neighborhood N | Pedido do dono. "N" com maiúscula antes de número. |
| nível (Veneza) / NÍVEL 10 | level / LEVEL 10 | Só Veneza usa "Level". |
| Modo Carreira / Carreira | Career (Career mode, quando precisar distinguir) | |
| Modo Livre / Livre | **Free Play** | "Free mode" não é idiomático; Free Play é o nome usual de modo sem fim e com brinquedos. |
| partida | round | 5 entregas. |
| entrega / entregar | delivery / deliver | |
| entrega certa / entrega errada (falsa) | right delivery / wrong delivery | |
| pista | clue | O que a rodada pede. |
| dica (botão DICA) | hint (HINT) | A seta do céu. Nas descrições das missões, "dica" = pista = **clue**. |
| palpite do morador | tip | Não confundir com HINT. |
| morador | resident | "neighbor" quando a frase pedir. |
| encomenda | parcel (interface, etiquetas, objetivos) · **package** nas falas dos moradores | Na fala do dia a dia americana, "package" é o natural ("Another package?"); as trocas de carta/leite das falas miram "package". |
| serviço (Carreira) | job | |
| frete | PAY | Do ponto de vista do entregador (FEE soaria como cobrança). |
| carteira | WALLET | |
| moeda / moedas | coin / coins | "🪙 40" fica igual. |
| saldo | BALANCE | |
| pedido (BiteHop) | order | |
| pedido especial (serviço especial) | special job | Para não confundir com os *orders* do BiteHop. |
| lote | batch | |
| retirada | pickup | Substantivo numa palavra; verbo "pick up". |
| comanda | order ticket | |
| posto / frentista | gas station / attendant | |
| abastecer | refuel | |
| bonde / parada do bonde | **trolley** / trolley stop | Amarra com o *Trolley Problem* do Bairro 12. Nunca "tram". |
| lancha / atracar | boat (Motorboat no Shop) / dock | |
| missão / missões | mission / missions | |
| pendente / concluída / desbloqueado | pending / done (complete) / unlocked | |
| história secundária | side story | |
| oficina (história do Bairro 24) | workshop | A "oficina" do Operário é outra coisa: *garage* (seção 3). |

### 0.5 Formatos
- **"Neighborhood N · Name"** em mapa, missões e balões (ex.: "Neighborhood 1 · Roots"); Veneza: **"Level 10 · Venice"**.
  No cartão do Livre (que já diz NEIGHBORHOOD N em cima) o subtítulo é só o nome: o prefixo "Bairro" de `NAMES` some.
- Títulos de missões, serviços, cosméticos e categorias: **Title Case** ("Look Both Ways", "Crate Expectations").
- Botões, avisos e ações: **sentence case** ("Accept job", "Get in the van", "Pick a neighborhood").
- Placas e letreiros 3D: **MAIÚSCULAS**, como no original.
- Intervalos com travessão curto: "Neighborhoods 1–3".

### 0.6 Números, dinheiro e placas
- Separador de milhar com **vírgula** e decimal com **ponto**: 8.910 → **8,910**; 5,99 → **5.99** (`fmtInt` já faz o milhar).
- Moeda do jogo: **coins** ("1 coin", "40 coins", "🪙 40"). O total do catálogo é **8,910 coins**.
- Piadas com real (frentista "R$ 389,90") viram **dólar** ("$389.90"): o que importa é o preço absurdo, não a moeda.
- Placas e textos pintados: **no máximo o tamanho do original** onde a fonte é fixa (`textTexture` em `models/kit.js` NÃO encolhe o texto).
  Onde a textura se ajusta sozinha (`plateCanvas`/`fitText` em `models/paint.js`, `plate()` do `garden.js`, lousa de `models/shop.js`,
  `fit()` do neon da Penumbra) aceita-se +1–2 letras se o termo for claramente melhor: marcado com ⚠ e com a alternativa curta ao lado.

### 0.7 Honoríficos (resumo; detalhes na seção 9)
- **Seu → Mr.**, **Dona → Miss** (+ primeiro nome, como "Miss Daisy": respeito carinhoso de vizinho, qualquer idade), **Tio → Uncle**,
  **Tia → Aunt**, **Dr./Dra. → Dr.**
- Veneza: **Signor / Signora** ficam em italiano.
- Burgo medieval: **Seu → Goodman**, **Dona → Goodwife**, **Mestre → Master**, **Mestra → Mistress**.
- Prédios "Ed. X" → **"The X"** com a palavra traduzida (Ed. Aurora → The Aurora; Ed. Brisa → The Breeze).

---

## 1. Interface (termos fixos, botões, avisos, controles)

| id/arquivo | Português | English | Observação |
|---|---|---|---|
| title.js | Jogar | Play | Dado pelo dono. |
| title.js / settings.js | Configurações | Settings | Dado pelo dono. |
| title.js | Sair | Exit | Dado pelo dono. |
| title.js (tela de saída) | Até a próxima! | See you next time! | |
| title.js (tela de saída) | Você já pode fechar esta aba. | You can close this tab now. | |
| title.js (tela de saída) | Voltar ao jogo | Back to the game | |
| title.js | Escolha como jogar | How do you want to play? | Pergunta soa mais natural que imperativo. |
| title.js | Carreira | Career | |
| title.js | Avance pelos bairros | Work your way across town | "Work your way" = avançar trabalhando. |
| title.js / menus | Livre / Modo Livre | Free Play | Ver 0.4. |
| title.js | Explore no seu ritmo | Explore at your own pace | |
| title.js | Shop | Shop | Já é inglês. |
| main.js (title.notify) | A história continua. Quatro novos lugares estão disponíveis no Modo Livre. | The story continues. Four new places are waiting in Free Play. | "Waiting" mantém o leve mistério. |
| backButton.js / vários | Voltar / ← Voltar | Back / ← Back | |
| geral | Fechar | Close | |
| geral | Cancelar | Cancel | |
| levelSelect.js | Entendi | Got it | |
| missions.js | MISSÕES (x/5) | MISSIONS (x/5) | Botão do canto. |
| missions.js | ✕ Fechar (M) | ✕ Close (M) | |
| missions.js | MISSÕES · BAIRRO 1 — RAÍZES | MISSIONS · NEIGHBORHOOD 1 — ROOTS | Veneza: MISSIONS · LEVEL 10 — VENICE. |
| missions.js | ✔ concluída | ✔ done | Selo curto. |
| missions.js | Pendente: conclua esta partida com a entrega certa para salvar. | Pending: finish this round with the right delivery to save it. | Clareza da regra acima de tudo. |
| missions.js | Missões em preparação | Missions on the way | Toque de entrega, sem perder clareza. |
| missions.js | Este bairro ainda não tem missões. Elas serão adicionadas em breve | This neighborhood has no missions yet. They'll be added soon | Frase-base; o final muda (2 linhas abaixo). |
| missions.js (final, B1–12) | . Enquanto isso, conclua os serviços deste bairro para liberar o próximo. | . In the meantime, finish this neighborhood's jobs to unlock the next one. | |
| missions.js (final, 13+) | ; até lá, o próximo bairro continua bloqueado. | ; until then, the next neighborhood stays locked. | |
| missions.js (modelo vazio) | MISSÃO / Descrição breve da missão. | MISSION / Short mission description. | Marcador neutro dos Bairros 8–24. |
| career.js | Missão cumprida: X — será salva na entrega certa. | Mission done: X — it'll be saved on the right delivery. | |
| career.js | Missões cumpridas: X, Y — serão salvas na entrega certa. | Missions done: X, Y — they'll be saved on the right delivery. | |
| career.js | ✔ Missão concluída: X | ✔ Mission complete: X | |
| career.js | ✔ Missões concluídas: X, Y | ✔ Missions complete: X, Y | |
| career.js | 🔓 Bairro N desbloqueado! | 🔓 Neighborhood N unlocked! | |
| hintButton.js | DICA | HINT | |
| hintButton.js | Mostra a casa indicada agora (uma vez por rodada) | Shows you the house right now (once per delivery) | A regra real é 1 por entrega (Lua: 2 por partida). |
| hintButton.js | A dica volta na próxima entrega | Hint's back on the next delivery | |
| menu.js | MENU | MENU | |
| menu.js | PAUSA | PAUSED | |
| menu.js | Continuar ▸ | Resume ▸ | Pausa usa *Resume*; diálogo usa *Continue*. |
| menu.js | Opções — só no Modo Livre | Options — Free Play only | |
| menu.js | Casa explode na entrega errada | Wrong delivery blows up the house | Mantém o absurdo seco. |
| menu.js | Efeito | Effect | |
| menu.js | Van imparável (atravessa e destrói tudo) | Unstoppable van (plows through everything) | |
| menu.js (teclas) | míssil (Livre) · helicóptero (Livre) · dica · câmera · missões (Carreira) · continuar | missile (Free Play) · helicopter (Free Play) · hint · camera · missions (Career) · resume | |
| talkBox.js | E / Espaço — Continuar | E / Space — Continue | |
| main.js | [E] ou Espaço: continuar | [E] or Space: continue | |
| touch.js | Toque para continuar ▸ | Tap to continue ▸ | |
| touch.js | Toque ▸ / Toque ▸ OK | Tap ▸ / Tap ▸ OK | |
| hud.js | Entregas: n | Deliveries: n | |
| hud.js | E — Entregar | E — Deliver | |
| hud.js / main.js | Ding-dong… 🔔 | Ding-dong… 🔔 | Universal. |
| logic.js (narrador na casa 86) | (Talvez seja … ) | (Maybe it's … ) | Pensamento entre parênteses, sem nome. |
| careerMap.js (placa 3D) | BAIRRO N | NEIGHBORHOOD N ⚠ | 512×160 a 92 px não cabe: desenhar em 2 linhas (NEIGHBORHOOD pequeno, número grande) ou fonte ~50 px. Nunca abreviar. |
| careerMap.js (placa 3D) | NÍVEL 10 | LEVEL 10 | Mesmo tamanho. |
| careerMap.js (quadro) | MISSÕES | MISSIONS | Cabe. |
| careerMap.js (balão) | BAIRRO 1 · Raízes / NÍVEL 10 · Veneza | NEIGHBORHOOD 1 · Roots / LEVEL 10 · Venice | |
| careerMap.js | E Serviços · E Jogar · M Missões | E Jobs · E Play · M Missions | |
| careerMap.js | 🔒 Bloqueado — conclua os serviços do Bairro N | 🔒 Locked — finish the jobs in Neighborhood N | |
| careerMap.js | 🔒 Bloqueado — conclua as 5 missões do Bairro N | 🔒 Locked — complete all 5 missions in Neighborhood N | |
| careerMap.js | 🔒 Bloqueado — o Bairro N ainda não tem missões | 🔒 Locked — Neighborhood N has no missions yet | |
| main.js (mapa) | A: voltar · D: avançar · E: Serviços/Jogar | A: back · D: forward · E: Jobs/Play | |
| levelSelect.js | Em breve | Coming soon | |
| levelSelect.js | Escolha o bairro | Pick a neighborhood | |
| levelSelect.js | Jogar no Bairro N / Jogar em Veneza | Play Neighborhood N / Play in Venice | |
| levelSelect.js | ← ↑ ↓ → Escolher · E Jogar | ← ↑ ↓ → Choose · E Play | |
| levelSelect.js (aria) | Página anterior · Próxima página · Sobre os próximos bairros | Previous page · Next page · About the next neighborhoods | |
| jobsPanel.js (aria) | Serviços do bairro | Neighborhood jobs | |
| jobsPanel.js | FRETE | PAY | |
| jobsPanel.js / careerMap.js | CARTEIRA | WALLET | |
| jobs.js | 1 moeda / N moedas | 1 coin / N coins | |
| jobsPanel.js | Aceitar serviço | Accept job | Combina com a legenda "E Accept". |
| jobsPanel.js | Repetir serviço | Replay job | Termo de jogo. |
| jobsPanel.js | 🔒 Bloqueado | 🔒 Locked | |
| jobsPanel.js | ✔ Concluído — pode repetir | ✔ Done — you can replay it | |
| jobsPanel.js | ★ ESPECIAL | ★ SPECIAL | |
| jobsPanel.js | Lote de N pedidos / 1 pedido | Batch of N orders / 1 order | |
| jobsPanel.js | 📍 Retirada na/no X | 📍 Pickup at X | |
| jobsPanel.js | 🚶 Retirada a pé na/no X | 🚶 Pickup on foot at X | |
| jobsPanel.js | 🚶 Última parte a pé | 🚶 Last stretch on foot | |
| jobsPanel.js (linha do cargo) | · de bicicleta / de moto / de van / de lancha | · by bike / by scooter / by van / by boat | |
| jobsPanel.js | ↑ ↓ Escolher · E Aceitar · Esc Voltar | ↑ ↓ Choose · E Accept · Esc Back | |
| jobsPanel.js | O frete é pago em moedas quando o serviço é concluído; quem sai no meio não recebe. | You get paid in coins when the job is done. Quit halfway and you get nothing. | Mesma regra, voz de patrão simpático. |
| jobsPanel.js (curto) | Frete pago ao concluir; quem sai no meio não recebe. | Paid on completion; quit halfway, get nothing. | |
| jobsPanel.js | Conclua os 2 serviços, um depois do outro, para liberar o Bairro N. | Finish both jobs, one after the other, to unlock Neighborhood N. | |
| jobsPanel.js | Conclua 2 serviços diferentes para liberar o pedido especial (n/2). | Finish 2 different jobs to unlock the special job (n/2). | |
| jobsPanel.js | Pedido especial liberado! Ele encerra o bairro (e libera o Bairro N). | Special job unlocked! It wraps up this neighborhood (and unlocks Neighborhood N). | |
| jobsPanel.js | ✔ Bairro concluído! Os serviços podem ser repetidos. | ✔ Neighborhood complete! Jobs can be replayed. | |
| jobsPanel.js | ✔ Bairro concluído — o Bairro N já está liberado. Os serviços podem ser repetidos. | ✔ Neighborhood complete — Neighborhood N is already unlocked. Jobs can be replayed. | |
| jobsPanel.js / main.js | Conclua “X” para liberar. | Finish “X” to unlock. | |
| main.js (comanda) | COMANDA · LANCHONETE | ORDER TICKET · DINER | |
| main.js (comanda) | 🍕 Pizza — para Dona Cida: pista. | 🍕 Pizza — for Miss Cida: clue. | Formato de cada linha. |
| main.js (comanda) | Entregue na ordem que quiser. | Deliver them in any order you like. | |
| main.js | Aperte Q ou clique no pedido para trocar. | Press Q or click an order to switch. | |
| main.js | Toque no pedido (ou em “Trocar”) para trocar. | Tap an order (or “Switch”) to switch. | |
| main.js | 🛍️ Pedidos na bag! Confira a comanda antes de sair. | 🛍️ Orders bagged! Check the ticket before you head out. | |
| touch.js / main.js | Trocar pedido / Trocar | Switch order / Switch | |
| main.js | Q: trocar pedido | Q: switch order | |
| main.js | Retirar pedidos | Pick up orders | |
| main.js | Buscar encomenda | Pick up parcel | |
| main.js (oficina) | Buscar … / Entregar … | Pick up … / Deliver … | |
| main.js (caixa do Bairro 1) | Pegar a caixa · Entregar a caixa | Pick up the box · Hand over the box | |
| logic.js | Todos os pedidos entregues! | All orders delivered! | |
| main.js | ✔ Pedido entregue (n/N) · [E] continuar | ✔ Order delivered (n/N) · [E] continue | |
| main.js | ⛽ Abastecendo… glub, glub, glub… | ⛽ Refueling… glug, glug, glug… | Onomatopeia inglesa. |
| main.js | Abastecer | Refuel | |
| main.js | Conversar | Talk | |
| main.js | Entrar na van / Entrar | Get in the van / Get in | Por veículo: Get on the bike / Get in the truck… |
| main.js / touch.js | Descer da van / Descer a pé / Descer | Get out / Get out and walk / Get out | Bicicleta e moto: "Get off". |
| main.js | L: descer / L: descer na laje | L: get out / L: step onto the roof | |
| main.js | Abrir porteira | Open gate | |
| main.js | Atracar | Dock | Mesma palavra da placa ⚓ DOCK HERE. |
| main.js | Assumir o volante | Take the wheel | Expressão idêntica. |
| main.js | 🔑 A chave é sua! Toque em “Assumir o volante”. | 🔑 The keys are yours! Tap “Take the wheel”. | |
| trolley.js | Quem você salva? | Who do you save? | |
| trolley.js / touch.js | E Mudar o trajeto / Mudar o trajeto | E Switch tracks / Switch tracks | Termo do dilema do bonde. |
| main.js | Entrar no Grillby's / Sair | Enter Grillby's / Leave | |
| grillStory.js | Levantar / Sentar | Stand up / Sit down | |
| grillStory.js | Pedir casaco emprestado | Borrow a coat | |
| main.js | Ajudar | Help | |
| main.js | Virar robô | Transform | |
| main.js | Ver o bairro inteiro · Câmera atrás do personagem | View the whole neighborhood · Camera behind the character | |
| main.js | Míssil disparado! | Missile away! | Jargão de filme de ação. |
| talkBox.note | AVISO DO JOGO | GAME NOTICE | |
| talkBox.note | ORIENTAÇÃO DO JOGO | GAME TIP | |
| talkBox.note | NOVO TRABALHO | NEW JOB | |
| matchTimer.js | Batidas: n | Bumps: n | |
| shop.js / touch.js | Buzina | Horn | |
| shop.js | ▶ Ouvir | ▶ Listen | |
| main.js (dicas) | W / ↑: acelerar · S / ↓: frear e ré · A D / ← →: virar · E: entregar | W / ↑: accelerate · S / ↓: brake/reverse · A D / ← →: steer · E: deliver | |
| main.js (dicas) | WASD / Setas: dirigir | WASD / Arrows: drive | |
| main.js (dicas) | C: câmera · C: bairro · T: dica · B: buzina · M: missões | C: camera · C: overview · T: hint · B: horn · M: missions | |
| main.js (dicas) | H: helicóptero · F: míssil | H: helicopter · F: missile | |
| main.js (dicas) | A PÉ · W/S: andar · A/D: virar · botão direito: olhar em volta | ON FOOT · W/S: walk · A/D: turn · right mouse: look around | |
| main.js (dicas) | HELICÓPTERO · W/S: frente e ré · A/D: girar · Espaço: subir · Shift: descer · H: pousar | HELICOPTER · W/S: forward/back · A/D: turn · Space: up · Shift: down · H: land | |
| main.js (dicas) | POUSADO NO PRÉDIO · H: decolar | LANDED ON THE ROOF · H: take off | |
| touch.js | Joystick | Joystick | |
| touch.js (botões) | Câmera · Descer a pé · Helicóptero · Decolar · Pousar · Míssil | Camera · Get out · Helicopter · Take off · Land · Missile | |
| touch.js | Subir / descer · Subir · Descer | Up / Down · Up · Down | |
| touch.js (mapa) | Jogar · Missões | Play · Missions | |
| touch.js | Robô | Robot | |
| touch.js (batalha) | Ação · Bloquear · Refletir · Conduzir · Atrair · Puxar | Action · Block · Reflect · Guide · Attract · Pull | Mesmos verbos da seção 8. |
| touch.js (editor) | Van · A pé · Helicóptero · Pousado · Mapa · Batalha · Robô | Van · On foot · Helicopter · Landed · Map · Battle · Robot | |
| touch.js (editor) | Pousado no terraço de um prédio. · Mapa da Carreira. | Landed on a rooftop. · Career map. | |
| touch.js (editor) | Arraste os controles. · Tela em pé · Tela deitada | Drag the controls. · Portrait · Landscape | |
| touch.js (ajuda) | Arrastar na tela — Girar e inclinar a câmera. | Drag the screen — Orbit and tilt the camera. | |
| touch.js (ajuda) | Tocar no balão — Faz o que ele indica… | Tap the bubble — Does what it says: deliver, get in, talk, refuel… Tap a line to keep the dialogue going. | |
| touch.js (ajuda) | Toca a buzina do veículo (no teclado, B). | Honks the horn (B on a keyboard). | |
| touch.js (ajuda) | Só no Modo Livre. | Free Play only. | |
| settings.js | CONFIGURAÇÕES | SETTINGS | |
| settings.js | Áudio · Música · Efeitos | Audio · Music · Sound effects | |
| settings.js | Tela · Entrar em tela cheia · Sair da tela cheia | Display · Enter fullscreen · Exit fullscreen | |
| settings.js | Tela cheia indisponível aqui | Fullscreen not available here | |
| settings.js | Controles / CONTROLES · Ver controles · Posição dos botões | Controls / CONTROLS · View controls · Button layout | |
| settings.js | Restaurar configurações · RESTAURAR · Restaurar | Restore defaults · RESTORE DEFAULTS · Restore | |
| settings.js | Voltar o volume da música e dos efeitos para 100%? Missões, bairros, história, personalização e idioma não mudam. | Set music and sound effects back to 100%? Missions, neighborhoods, story, customization and language stay as they are. | |
| settings.js | Idioma · Português · English | Language · Português · English | O seletor mostra sempre "Idioma / Language"; cada idioma no próprio nome. |
| settings.js | Revisão de 19/10/2026 | Revision of Oct 19, 2026 | Data sem ambiguidade. |
| settings.js (controles) | W A S D / setas — Dirigir (A/D viram; S freia e dá ré) | W A S D / arrow keys — Drive (A/D steer; S brakes and reverses) | |
| settings.js (controles) | E / Espaço / Enter — Entregar, abastecer no posto, abrir porteiras, conversar e continuar o diálogo; no mapa da Carreira, jogar no bairro | E / Space / Enter — Deliver, refuel at the gas station, open gates, talk and continue dialogue; on the Career map, play the neighborhood | |
| settings.js (controles) | L — Descer da van e andar a pé (van parada); E perto da van volta a dirigir | L — Get out and walk (vehicle stopped); E near the van to drive again | |
| settings.js (controles) | C — Câmera: atrás da van ↔ bairro inteiro | C — Camera: behind the van ↔ whole neighborhood | |
| settings.js (controles) | B — Buzina do veículo (o som escolhido no Shop) | B — Horn (the sound you picked in the Shop) | |
| settings.js (controles) | Botão direito + arrastar — Girar e inclinar a câmera; roda do mouse aproxima; botão do meio volta ao padrão | Right mouse + drag — Orbit and tilt the camera; mouse wheel zooms in; middle button resets it | |
| settings.js (controles) | T ou botão DICA — Seta do céu na casa indicada (1 por entrega) | T or HINT button — Arrow from the sky onto the hinted house (1 per delivery) | |
| settings.js (controles) | M ou botão MISSÕES — Lista de missões (só Modo Carreira) | M or MISSIONS button — Mission list (Career only) | |
| settings.js (controles) | A / D no mapa — Andar pela estrada do mapa (Carreira) | A / D on the map — Travel along the map road (Career) | |
| settings.js (controles) | H — Helicóptero: Espaço sobe, Shift desce, H pousa (só Modo Livre) | H — Helicopter: Space climbs, Shift descends, H lands (Free Play only) | |
| settings.js (controles) | F — Míssil (só Modo Livre) | F — Missile (Free Play only) | |
| settings.js (controles) | Esc ou botão MENU — Pausar a partida (e opções do Modo Livre) | Esc or MENU button — Pause the game (and Free Play options) | |
| settings.js (controles) | Botão ♪ — Pausar / continuar a música | ♪ button — Pause / resume the music | |
| music.js (aria) | Pausar a música · Continuar a música | Pause music · Resume music | |
| shop.js | SHOP · SALDO | SHOP · BALANCE | |
| shop.js | Veículos · Personagem | Vehicles · Character | Abas. |
| shop.js | Trocar veículo | Switch vehicle | |
| shop.js | SEUS VEÍCULOS | YOUR VEHICLES | |
| shop.js | Outros veículos (n) · ▸ Mostrar · ▾ Recolher | Other vehicles (n) · ▸ Show · ▾ Hide | |
| shop.js | Ainda não dirigidos. Dá para experimentar e comprar peças antes de chegar lá; comprar uma peça não libera o veículo nem o bairro na Carreira. | Not driven yet. You can try out and buy parts before you get there; buying a part doesn't unlock the vehicle or the neighborhood in Career. | |
| shop.js | VEÍCULO · VARIANTE DA VAN | VEHICLE · VAN VARIANT | |
| shop.js | AGORA | NOW | Selo do veículo atual. |
| shop.js | Comprar por X | Buy for X | |
| shop.js | Equipar | Equip | |
| shop.js | ✔ Equipado / EQUIPADO | ✔ Equipped / EQUIPPED | |
| shop.js | Grátis / GRÁTIS | Free / FREE | |
| shop.js | ✔ Comprado | ✔ Owned | Termo de loja de jogo. |
| shop.js | Já é seu. | Already yours. | |
| shop.js | Salvar · ✔ Salvo · Salvar cor · Salvar cores · ✔ Salva | Save · ✔ Saved · Save color · Save colors · ✔ Saved | |
| shop.js | Salvo: é o que vale no jogo. | Saved: this is what you'll use in the game. | |
| shop.js | Cor salva: é a que vale no jogo. | Color saved: this is the one you'll see in the game. | |
| shop.js | Grátis. Salve para usar no jogo. | Free. Save it to use it in the game. | |
| shop.js | Faltam X. Seu saldo: Y. A prévia continua disponível. | You need X more. Balance: Y. You can still preview it. | Sem bronca. |
| shop.js | Faltam X para comprar Z. | You need X more for Z. | |
| shop.js | Não deu para comprar agora. | Couldn't buy that right now. | |
| shop.js | Comprado: Z. / Comprado e equipado: Z (−X). | Bought: Z. / Bought and equipped: Z (−X). | |
| shop.js | Ver cargas que cabem | Show cargo that fits | |
| shop.js | Personalizar a Van | Customize the Van | |
| shop.js | Vista lateral · Vista traseira · Traseira em diagonal · Frente em diagonal | Side view · Rear view · Rear 3/4 view · Front 3/4 view | |
| shop.js | Cor escolhida · Código HEX · Usar | Selected color · HEX code · Use | |
| shop.js | Original · Orig. · Cor original de fábrica | Original · Orig. · Factory color | |
| shop.js | Restaurar padrão | Reset to default | |
| shop.js | Aro · Centro · Cor 1 · Cor 2 · Cor do boné | Rim · Hub · Color 1 · Color 2 · Cap color | |
| shop.js | Cores da roda Padrão (grátis) · Cores da Faixa xadrez (grátis) | Standard wheel colors (free) · Checkered Stripe colors (free) | Segue os nomes da seção 6. |
| shop.js | Seu entregador · arraste para girar | Your courier · drag to spin | |
| shop.js | Usa a pintura da van: X vêm da Van. | Uses the van's look: X come from the Van. | Helicóptero e van lunar. |
| shop.js | Não cabe … | Doesn't fit … | |
| shop.js | Esta carga não cabe na caçamba original… Equipe antes uma estrutura em que ela caiba. | This cargo doesn't fit the open bed. Equip a truck bed it fits in first. | |
| lockButton.js | 🔒 SENHA · Desbloquear · Senha incorreta | 🔒 CODE · Unlock · Wrong code | É um código numérico de trapaça. |
| lockButton.js (title) | Desbloquear bairros | Unlock neighborhoods | |
| lockButton.js | Todos os bairros desbloqueados! | All neighborhoods unlocked! | |

## 2. Os 24 bairros e os 4 extras

Cartão do Livre: "NEIGHBORHOOD N" (ou "LEVEL 10") em cima + o nome abaixo, sem "Bairro". Mapa, missões e balões: "Neighborhood N · Name".

| id/arquivo | Português | English | Observação |
|---|---|---|---|
| NAMES[0] / LEVEL_NAMES[0] | Bairro Raízes / Raízes | Roots | Dado pelo dono: origem, a casa do começo. |
| NAMES[1] | Bairro Horizontes / Horizontes | Horizons | O bairro que se abre (maior, com praça). |
| NAMES[2] | Bairro Constância / Constância | Steadfast | Persistência diante das obras; soa como nome de lugar ("Constancy" é dicionário). |
| NAMES[3] | Bairro Veredas / Veredas | Byways | Caminhos menores ("highways and byways"): o bairro dos desvios. |
| NAMES[4] | Bairro Ofício / Ofício | Craft | O ofício que se domina (série Raízes → … → Ápice). |
| NAMES[5] | Bairro Mirante / Mirante | Lookout | Ponto alto (o terraço do prédio 87); mesma palavra da placa MIRANTE da Cachoeira, como no original. |
| NAMES[6] | Bairro Altitude / Altitude | Altitude | Mantém a subida Lookout → Altitude → Apex. |
| NAMES[7] | Bairro Ápice / Ápice | Apex | O topo (prédios de 9 andares). |
| NAMES[8] | Bairro Encostas / Encostas | Terraces | Bairro em patamares; não colide com "The Hill" (13). |
| NAMES[9] / LEVEL_NAMES[9] | Veneza | Venice | Cartão: LEVEL 10 · Venice. |
| NAMES[10] | Bairro Travessia / Travessia | Crossing | Canal, pontes, lados leste/oeste. |
| NAMES[11] | Bairro Trilhos / Trilhos | Railside | Nome de lugar natural (como Riverside); serve à placa da estação. |
| NAMES[12] | Bairro Morro / Morro | The Hill | Mantém a imagem da comunidade no morro, sem rótulo pejorativo. |
| NAMES[13] | Bairro Fluxo / Fluxo | Flow | O fluxo da avenida. |
| NAMES[14] | Bairro Colheita / Colheita | Harvest | |
| NAMES[15] | Bairro Nevasca / Nevasca | Snowdrift | Os montes de neve que o limpa-neve tira e voltam; evita a marca "Blizzard" e é mais aconchegante. |
| NAMES[16] | Bairro Jardins / Jardins | Gardens | Condomínio "The Gardens". |
| NAMES[17] | Bairro Modernista / Modernista | Modernist | |
| NAMES[18] | Bairro Penumbra / Penumbra | Half-Light | Penumbra = meia-luz; "penumbra" em inglês soa técnico (astronomia). |
| NAMES[19] / LEVEL_NAMES[19] | Lua | The Moon | Com artigo, como se diz em inglês. |
| NAMES[20] | Bairro Operário / Operário | Workers' Row | Casas geminadas em fileira ("row houses") e oficinas. |
| NAMES[21] | Bairro Bosque / Bosque | Grove | Nome usual de bairro (Maple Grove). |
| NAMES[22] | Bairro Cachoeira / Cachoeira | The Falls | "Waterfall" colidiria com a música da Lua (Toby Fox). |
| NAMES[23] | Bairro Medieval / Medieval | Medieval Quarter | "Quarter" = bairro de cidade antiga; onde faltar espaço, "Medieval". |
| levelSelect.js (TITLE) | BAIRRO N / NÍVEL 10 | NEIGHBORHOOD N / LEVEL 10 | |
| XTITLES[0] | Rigidez | Rigidity | A estátua de vidro paralisada na pose. |
| XTITLES[1] | Maledicência | Slander | Falar mal dos outros ("malediction" é falso cognato: maldição). |
| XTITLES[2] | Covardia | Cowardice | |
| XTITLES[3] | Sacrifício | Sacrifice | A vela quase consumida. |
| levelSelect.js (janela "i", título) | Além das entregas | Beyond the Deliveries | Ecoa a frase do texto ("look beyond the deliveries"). |
| levelSelect.js (janela, antes, §1) | Se você concluiu os 24 bairros, pode ficar tranquilo: a jornada principal está completa. | If you've finished all 24 neighborhoods, rest easy: the main journey is complete. | |
| levelSelect.js (janela, antes, §2) | Os próximos quatro níveis pertencem exclusivamente à história secundária. São extras opcionais para quem, ao longo do caminho, decidiu olhar além das entregas e acompanhar os pequenos detalhes. | The next four levels belong only to the side story. They're optional extras for those who, along the way, chose to look beyond the deliveries and follow the little details. | |
| levelSelect.js (janela, antes, §3) | Você não precisa completá-los para considerar sua jornada de entregador concluída. Mas, para quem quiser descobrir um pouco mais, a história ainda continua. | You don't need to complete them to call your courier journey finished. But for anyone who wants to find out a little more, the story isn't over yet. | |
| levelSelect.js (janela, depois, §1) | Se você completou as cinco missões de cada um dos 24 bairros, sua jornada de entregador está completa. | If you've completed all five missions in each of the 24 neighborhoods, your courier journey is complete. | |
| levelSelect.js (janela, depois, §2) | Os quatro níveis seguintes pertencem exclusivamente à história secundária e agora estão disponíveis para você. | The next four levels belong only to the side story, and they're open to you now. | |
| levelSelect.js (janela, depois, §3) | Eles são extras opcionais e não são necessários para concluir o jogo principal. São a continuação do caminho que você escolheu acompanhar além das entregas. | They're optional extras, not needed to finish the main game. They continue the path you chose to follow beyond the deliveries. | |
| geral | História secundária | Side story | |

## 3. Empresas, cargos, veículos, destinos e funções

| id/arquivo | Português | English | Observação |
|---|---|---|---|
| jobsPanel.js BRAND.bike | Entregas do bairro | Neighborhood Deliveries | Marca do 1º emprego. |
| jobsPanel.js BRAND.moto | BiteHop | BiteHop | Regra fixa. |
| jobsPanel.js BRAND.van | Correio Ipê | Ipê Post | Formato de correio ("Canada Post"); mantém o ipê do logotipo. |
| jobs.js ROLE_NAME.bike | Entregador de bairro | Neighborhood Courier | |
| jobs.js ROLE_NAME.moto | Entregador do BiteHop | BiteHop Rider | Termo real de app de comida. |
| jobs.js ROLE_NAME.van | Carteiro do Correio Ipê | Ipê Post Carrier | "Mail carrier" encurtado pelo "Post". |
| jobs.js vehicleWord | bicicleta / moto / van / lancha | bike / scooter / van / boat | Palavra curta nos textos. |
| jobs.js CARGO.carta | Cartas | Letters | |
| jobs.js CARGO.leite | Leite | Milk | |
| jobs.js CARGO.comida | Comida | Food | |
| jobs.js CARGO.encomenda | Encomendas | Parcels | |
| shopCatalog VEHICLES.bike | Bicicleta | Bike | |
| shopCatalog VEHICLES.moto | Moto BiteHop | BiteHop Scooter | O modelo é uma scooter urbana (🛵). |
| shopCatalog VEHICLES.van | Van | Van | |
| shopCatalog VEHICLES.heli | Helicóptero | Helicopter | |
| shopCatalog VEHICLES.hover | Van lunar | Moon Van | |
| shopCatalog VEHICLES.pickup | Caminhonete | Pickup Truck | No texto corrido: "the truck" (0.1). |
| shopCatalog VEHICLES.sled | Trenó | Sled | Trenó de entregas com corda e barra de direção; "sleigh" lembra Papai Noel. |
| shopCatalog VEHICLES.boat | Lancha | Motorboat | No texto corrido: "the boat". |
| shopCatalog VEHICLES.cart | Carruagem | Carriage | Carroça de 2 rodas com boleia; mantém o tom do original. |
| shopCatalog where | Carreira, Bairros 1 a 3 | Career, Neighborhoods 1–3 | |
| shopCatalog where | Carreira, Bairros 4 a 6 | Career, Neighborhoods 4–6 | |
| shopCatalog where | Carreira a partir do Bairro 7 e Modo Livre | Career from Neighborhood 7 on, and Free Play | |
| shopCatalog where | Modo Livre (tecla H) | Free Play (H key) | |
| shopCatalog where | Bairro 20 — Lua | Neighborhood 20 — The Moon | |
| shopCatalog where | Bairro 15 — Colheita | Neighborhood 15 — Harvest | |
| shopCatalog where | Bairro 16 — Nevasca | Neighborhood 16 — Snowdrift | |
| shopCatalog where | Nível 10 — Veneza | Level 10 — Venice | |
| shopCatalog where | Bairro 24 — Medieval | Neighborhood 24 — Medieval Quarter | |
| main.js (textos do veículo) | da van / da caminhonete / do trenó / da carruagem / da lancha | the van / the truck / the sled / the carriage / the boat | |
| main.js (B7) | Seu Jair, supervisor do Correio Ipê | Mr. Jair, Ipê Post supervisor | |
| main.js (B3) | a recrutadora do BiteHop | the BiteHop recruiter | |
| data.js REF.house | a casa | the house | Destino. |
| data.js REF.shop | o prédio | the building | |
| data.js REF.oficina | a oficina (mecânica do Operário) | the garage | |
| data.js REF.borracharia | a borracharia | the tire shop | |
| data.js REF.mercadinho | o mercadinho (Operário) | the corner store | Genérico para os 5 mercadinhos de nomes diferentes. |
| data.js REF.padaria | a padaria | the bakery | |
| data.js REF.ferraria | a ferraria | the smithy | Registro medieval. |
| data.js REF.taverna | a taverna | the tavern | |
| data.js REF.tecelagem | a oficina de tecidos | the weaver's | Igual à placa WEAVER'S. |
| data.js REF.store | a loja | the shop | |
| data.js REF.ware | o galpão | the warehouse | |
| data.js REF.module | o módulo | the module | Lua. |
| data.js REF.barn | o celeiro | the barn | |
| data.js REF.bar | o bar | the bar | Grillby's. |
| data.js REF.lanchonete | a lanchonete | the diner | Igual ao letreiro DINER. |
| data.js REF.sorveteria | a sorveteria | the ice cream shop | |
| logic.js speaker (prédios 'mod') | Porteiro do Ed. X / Porteira do Ed. X | Concierge at The X | Vale para os dois gêneros. |
| logic.js WSH_ROLE.mech | Mecânico | Mechanic | |
| logic.js WSH_ROLE.tire | Borracheiro | Tire guy | Coloquial e simpático (não há palavra única). |
| logic.js WSH_ROLE.tools | Balconista | Clerk | |
| logic.js WSH_ROLE.market | Atendente | Cashier | |
| logic.js MDS_ROLE | Barista do café · Padeira · Florista · Livreiro · Atendente da ótica · Atendente do mercado | Café barista · Baker · Florist · Bookseller · Optician · Market clerk | |
| logic.js (retirada) | frentista do posto · garçom do Caffè · fiscal do bonde | Gas station attendant · Caffè waiter · Trolley inspector | |

## 4. Serviços da Carreira (JOBS) e comida

Nome em **negrito** no texto final; a descrição vem depois do travessão. ★ = serviço especial.

| id/arquivo | Português | English | Observação |
|---|---|---|---|
| JOBS cartasManha (B1) | Cartas da manhã — Cartas na cesta da bicicleta. Siga as pistas dos moradores até o destinatário. | **Morning Mail** — Letters in the bike basket. Follow the residents' tips to the recipient. | Manhã de bairro. |
| JOBS leiteFresco (B1) | Leite fresco — Garrafas de leite ainda geladas. Pergunte aos vizinhos até achar a casa certa. | **Milk Run** — Milk bottles, still cold. Ask the neighbors until you find the right house. | "Milk run" = leite + rotina de entrega. |
| JOBS cartasPraca (B2) | Cartas da praça — A correspondência é para uma das casas em volta da praça. | **Plaza Post** — The mail is for one of the houses around the plaza. | |
| JOBS leiteVizinhanca (B2) | Leite da vizinhança — Um pedido de leite lá no fundo do bairro, longe da entrada. | **The Milky Way** — A milk order way, way at the back of the neighborhood, far from the entrance. | Leite + "way out back". |
| JOBS cartasDesvio (B3) | Cartas com desvio — O bairro está em obras: contorne as barreiras para entregar as cartas. | **Detour Mail** — The neighborhood is under construction: find a way around the barriers to deliver the letters. | |
| JOBS leiteAlmoco (B3) | Leite antes do almoço — Leite para o almoço de um morador. Desvie das obras e chegue a tempo. | **Milk Before Lunch** — Milk for a resident's lunch. Dodge the roadwork and get there in time. | |
| JOBS lanches (B4) | Lanches da Lanchonete — Dois pedidos saindo da chapa. Retire tudo na Lanchonete e entregue a cada cliente. | **Off the Griddle** — Two orders hot off the griddle. Pick it all up at the Diner and get each one to its customer. | "Saindo da chapa" vira o nome. |
| JOBS cafeTarde (B4) | Café da tarde da Padaria — Quitutes fresquinhos para o café da tarde de dois clientes. | **Bakery Coffee Break** — Fresh-baked treats for two customers' afternoon coffee. | Mantém o "café". |
| JOBS pastelCaldo (B4) | Pastel e caldo de cana — Pastel crocante e caldo de cana gelado, para clientes diferentes. | **Pastel & Cane Juice** — A crispy fried pastel and an ice-cold sugarcane juice, for different customers. | Combo de feira; "fried" explica o pastel. |
| JOBS aniversario (B4 ★) | Pedido de aniversário — O bolo e os docinhos de uma festa. Cuidado com o glacê! | **Birthday Bash** — The cake and party sweets for a birthday. Mind the frosting! | |
| JOBS pizza (B5) | Noite da pizza — Três pedidos saindo do forno. Entregue cada um ao cliente certo. | **Pizza Night** — Three orders hot out of the oven. Get each one to the right customer. | |
| JOBS padaria (B5) | Encomendas da Padaria — Sonho, pão e bolo para três casas diferentes. | **Bakery Run** — A cream donut, French rolls and a cake for three different houses. | |
| JOBS sorvetes (B5) | Sorvetes da Sorveteria — Só dois pedidos, mas corra antes que derretam! | **Before It Melts** — Only two orders, but hurry before they melt! | A urgência vira o nome. |
| JOBS rush (B5 ★) | Hora do rush — O pedido grande do dia: três clientes com fome esperando. | **Rush Hour** — The big order of the day: three hungry customers waiting. | |
| JOBS marmitas (B6) | Marmitas da Dona Cotinha — A Dona Cotinha cozinha em casa e entrega pelo portão. Leve o almoço de três clientes. | **Miss Cotinha's Lunchboxes** — Miss Cotinha cooks at home and hands the food over her gate. Take lunch to three customers. | |
| JOBS sopa (B6) | Sopa de inverno — Sopa quentinha e pão caseiro para os dias frios. | **Soup Weather** — Piping-hot soup and homemade bread for chilly days. | Expressão real de frio gostoso. |
| JOBS feijoada (B6) | Feijoada de sábado — Feijoada caprichada e a couve com farofa, para dois clientes no sábado. | **Saturday Feijoada** — A hearty feijoada and collards with farofa, for two Saturday customers. | |
| JOBS almocoPredio (B6 ★) | Almoço do prédio — Três marmitas para moradores dos prédios. Haja elevador! | **High-Rise Lunch** — Three lunchboxes for apartment residents. Hope the elevator works! | |
| JOBS predios (B7) | Encomendas dos prédios — Uma encomenda para um morador dos prédios residenciais. | **Apartment Parcels** — A parcel for someone in the apartment buildings. | |
| JOBS malote (B7) | Malote do comércio — O malote de um dos comércios do bairro. | **Shop Mailbag** — The mailbag for one of the neighborhood's shops. | |
| JOBS registradas (B7) | Cartas registradas — Cartas que precisam ser entregues em mãos, numa das casas. | **Signature Required** — Letters that must be handed over in person, at one of the houses. | O que define a carta registrada. |
| JOBS transito (B7 ★) | Atravessando o trânsito — O destinatário mora do outro lado de um engarrafamento. Ache o caminho! | **Jam Session** — The recipient lives on the other side of a traffic jam. Find a way through! | Engarrafamento (jam) + a música das buzinas. |
| JOBS casas (B8) | Encomendas para casas — Encomendas para uma das casas entre os prédios. | **House Calls** — A parcel for one of the houses among the high-rises. | |
| JOBS alto (B8) | Entrega no alto — Uma encomenda para os prédios de nove andares. | **Sky-High Delivery** — A parcel for the nine-story buildings. | |
| JOBS lojas (B8) | Reposição das lojas — Mercadoria para repor o estoque de um comércio. | **Restock Run** — Goods to restock one of the shops. | |
| JOBS posto (B8 ★) | Coleta no posto — Busque uma encomenda com o frentista do posto e depois ache o destinatário. | **Pickup at the Pump** — Grab a parcel from the gas station attendant, then find the recipient. | |
| JOBS baixa (B9) | Parte baixa — Uma encomenda para a parte baixa do bairro. | **Lower Town** — A parcel for the lower part of the neighborhood. | Nome de lugar. |
| JOBS alta (B9) | Parte alta — Suba a ladeira: o destinatário mora no alto. | **Upper Town** — Up the slope: the recipient lives at the top. | Par com Lower Town. |
| JOBS ladeira (B9) | Perto da ladeira — O destinatário mora perto de uma das ladeiras. | **By the Slope** — The recipient lives near one of the slopes. | |
| JOBS escadaria (B9 ★) | Pela escadaria — A casa fica junto da escadaria: a última parte é a pé. | **Take the Stairs** — The house is right by the stairway: the last stretch is on foot. | |
| JOBS canal (B10) | Encomendas pelo canal — Navegue pelos canais e siga as pistas dos moradores. | **Canal Post** — Cruise the canals and follow the residents' tips. | |
| JOBS rialto (B10) | Perto da Rialto — O destinatário mora perto da Ponte de Rialto. | **By the Rialto** — The recipient lives near the Rialto Bridge. | |
| JOBS cafe (B10) | Perto do café — Uma encomenda para uma casa perto do café. | **Café Corner** — A parcel for a house near the café. | |
| JOBS caffe (B10 ★) | Encomenda do Caffè — Atraque, busque a encomenda a pé no Caffè e depois ache o destinatário. | **Caffè Pickup** — Dock, walk to the Caffè for the parcel, then find the recipient. | "Caffè" italiano, como a placa. |
| JOBS oeste (B11) | Lado oeste — Uma encomenda para o lado oeste do canal. | **West Side** — A parcel for the west side of the canal. | Igual à placa. |
| JOBS leste (B11) | Lado leste — Uma encomenda para o lado leste do canal. | **East Side** — A parcel for the east side of the canal. | Igual à placa. |
| JOBS galpoes (B11) | Galpões — Uma carga para um dos galpões do bairro. | **Warehouse Drop** — A load for one of the neighborhood's warehouses. | |
| JOBS gemeas (B11 ★) | As gêmeas — A encomenda é para uma das casas gêmeas. Confira o lado do canal! | **Double Trouble** — The parcel is for one of the twin houses. Check which side of the canal! | Expressão clássica para gêmeos. |
| JOBS paradas (B12) | Perto das paradas — O destinatário mora perto de uma parada do bonde. | **Trolley Stop Drop** — The recipient lives near a trolley stop. | |
| JOBS galpoesLinha (B12) | Galpões da linha — Uma carga para um dos galpões perto dos trilhos. | **Trackside Warehouses** — A load for one of the warehouses by the tracks. | |
| JOBS casasTrilhos (B12) | Casas entre os trilhos — Uma encomenda para uma das casas do bairro. | **Between the Tracks** — A parcel for one of the neighborhood's houses. | |
| JOBS coletaParada (B12 ★) | Coleta na parada — Busque a encomenda a pé numa parada do bonde e depois ache o destinatário. | **Next Stop: Pickup** — Walk to a trolley stop for the parcel, then find the recipient. | Voz de anúncio de bonde. |
| jobs.js PICK / logic.js SHOP_LABEL | Lanchonete / na Lanchonete | Diner / at the Diner | |
| jobs.js PICK | Padaria / na Padaria | Bakery / at the Bakery | |
| jobs.js PICK | Sorveteria / na Sorveteria | Ice Cream Shop / at the Ice Cream Shop | |
| logic.js SHOP_LABEL[36] | Mercadinho / no Mercadinho | Mini Mart / at the Mini Mart | Igual ao letreiro do prédio 36. |
| jobs.js PICK | Dona Cotinha / no portão da Dona Cotinha | Miss Cotinha / at Miss Cotinha's gate | |
| jobs.js pickup | Posto / com o frentista do posto | Gas Station / from the gas station attendant | |
| jobs.js pickup | Caffè / na porta do Caffè (da praça nordeste/sudoeste) | Caffè / at the Caffè door (on the northeast/southwest square) | |
| jobs.js pickup | Parada do bonde / numa parada do bonde / na Parada Oeste | Trolley Stop / at a trolley stop / at the West Stop | Nome da parada como na placa (seção 7). |
| jobs.js (rótulo) | Pedidos | Orders | |
| jobs.js ITEM.burger | X-burguer | Cheeseburger | O "X" (= queijo) não funciona em inglês. |
| jobs.js ITEM.fries | Batata frita | Fries | Plural. |
| jobs.js ITEM.cheeseBread | Pão de queijo | Cheese bread | |
| jobs.js ITEM.cornCake | Bolo de fubá | Cornmeal cake | |
| jobs.js ITEM.pastel | Pastel | Pastel | Nome do prato, como feijoada e açaí; o serviço explica "fried". |
| jobs.js ITEM.cane | Caldo de cana | Sugarcane juice | |
| jobs.js ITEM.bdayCake | Bolo confeitado | Frosted cake | Mantém o glacê. |
| jobs.js ITEM.sweets | Docinhos | Party sweets | Plural. |
| jobs.js ITEM.pizza | Pizza | Pizza | |
| jobs.js ITEM.soda | Refrigerante | Soda | |
| jobs.js ITEM.sonho | Sonho | Cream donut | O sonho brasileiro é o doce de creme. |
| jobs.js ITEM.bread | Pão francês | French roll | |
| jobs.js ITEM.cake | Bolo | Cake | |
| jobs.js ITEM.acai | Açaí | Açaí bowl | Como é vendido fora do Brasil. |
| jobs.js ITEM.popsicle | Picolé | Popsicle | |
| jobs.js ITEM.lunchbox | Marmita | Lunchbox | |
| jobs.js ITEM.juice | Suco | Juice | |
| jobs.js ITEM.soup | Sopa | Soup | |
| jobs.js ITEM.homeBread | Pão caseiro | Homemade bread | |
| jobs.js ITEM.feijoada | Feijoada | Feijoada | |
| jobs.js ITEM.pizzaCal | Pizza de calabresa | Pepperoni pizza | O sabor "de sempre" de cada país; adaptação, não tradução. |
| jobs.js ITEM.pizzaCheese | Pizza de queijo | Cheese pizza | |
| jobs.js ITEM.boxChicken | Marmita de frango | Chicken lunchbox | |
| jobs.js ITEM.boxBeef | Marmita de carne | Beef lunchbox | |
| jobs.js ITEM.boxFish | Marmita de peixe | Fish lunchbox | |
| jobs.js ITEM.boxVeg | Marmita vegetariana | Veggie lunchbox | |
| jobs.js ITEM.soupVeg | Sopa de legumes | Vegetable soup | |
| jobs.js ITEM.soupGreen | Caldo verde | Kale soup | O que o caldo verde é. |
| jobs.js ITEM.kale | Couve com farofa | Collards & farofa | Par da feijoada; diferencia da sopa de couve. |
| names.js ITEM_EN | Pedido | Order | Item genérico. |

## 5. Missões (nome e regra resumida)

`descFor` troca "van" pela palavra do veículo nos Bairros 1–6. Em inglês o verbo também muda: **get off** (bike/scooter) e
**get out of** (van). Nas descrições, "dica" = a pista = **clue**.

| id/arquivo | Português | English | Observação |
|---|---|---|---|
| B1 firstDelivery | Primeira entrega — Faça uma entrega em qualquer casa. | **First Knock** — Make a delivery at any house. | A primeira porta da carreira. |
| B1 rightAddress | Endereço certo — Conclua uma partida entregando na casa correta. | **Right Address** — Finish a round by delivering to the right house. | Conversa com a marca. |
| B1 lap | Volta no bairro — Contorne todo o bairro pelas ruas externas antes de concluir a partida. | **Around the Block** — Circle the whole neighborhood on the outer streets before finishing the round. | Expressão exata. |
| B1 wrongAddress | Endereço errado — Faça uma entrega em uma casa diferente da indicada pela dica. | **Wrong Address** — Deliver to a house other than the one the clue points to. | Par com Right Address. |
| B1 noRush | Sem pressa — Passe 10 minutos na mesma partida. | **No Rush** — Spend 10 minutes in the same round. | |
| B2 biggerHood | Bairro maior — Conclua uma partida no Bairro 2. | **Moving Up** — Finish a round in Neighborhood 2. | Subir para um bairro maior. |
| B2 plaza | Conheça a praça — Saia da van e entre na praça central. | **Plaza Stroll** — Get off your bike and walk into the central plaza. | |
| B2 noHint | Sem ajuda — Conclua uma partida sem usar o botão de dica. | **Look Ma, No Hints** — Finish a round without using the hint button. | Orgulho de fazer sozinho. |
| B2 fast | Entrega rápida — Conclua uma partida em até 3 minutos. | **Speedy Delivery** — Finish a round within 3 minutes. | Bordão aconchegante de entregador. |
| B2 noBump | Sem esbarrar — Conclua uma partida sem bater em casas, árvores ou postes. | **Not a Scratch** — Finish a round without hitting houses, trees or lampposts. | |
| B3 twoDetours | Dois desvios — Vá de um lado ao outro de uma barreira e retorne usando um caminho diferente. | **There and Back Again** — Get from one side of a barrier to the other and come back a different way. | Ida e volta por caminhos diferentes. |
| B3 stubborn | Barreira teimosa — Bata três vezes na mesma barreira, afastando-se entre as batidas. | **Hardheaded** — Bump the same barrier three times, backing off between bumps. | Quem é o teimoso: você ou a barreira? |
| B3 allBars | Teste de resistência — Bata em todas as barreiras da partida. | **Stress Test** — Bump every barrier in the round. | |
| B3 offRoute | Fora da rota — Faça entregas em duas casas diferentes, ambas fora das indicações das dicas. | **Off the Beaten Path** — Deliver to two different houses, neither one pointed out by the clues. | |
| B3 careful | Cuidado com as barreiras — Conclua uma partida sem bater em nenhuma barreira. | **Mind the Barriers** — Finish a round without hitting a single barrier. | Tom de placa ("Mind the gap"). |
| B4 fuelStop | Parada para abastecer — Abasteça a van entre duas entregas. | **Pit Stop** — Refuel between two deliveries. | |
| B4 reversePark | Estacione de ré — Estacione diante de um prédio comercial, com a traseira voltada para a entrada, e desça da van. | **Back It In** — Park in front of a commercial building with your rear facing the entrance, then get off. | O que o instrutor diria. |
| B4 reverse | Marcha à ré — Percorra de ré uma rua inteira, de um cruzamento ao seguinte. | **Moonwalk** — Drive a whole street in reverse, from one intersection to the next. | Andar para trás com estilo. |
| B4 lookStop | Olhe antes de seguir — Pare por 3 segundos antes de atravessar três cruzamentos diferentes. | **Look Both Ways** — Stop for 3 seconds before crossing three different intersections. | Lição de criança. |
| B4 quick | Entrega próxima — Faça duas entregas consecutivas com até 45 segundos entre elas. | **Back-to-Back** — Make two deliveries in a row, no more than 45 seconds apart. | |
| B5 twoStops | Duas paradas — Abasteça entre entregas em dois momentos diferentes da mesma partida. | **Double Pit Stop** — Refuel between deliveries at two different points in the same round. | Par com Pit Stop. |
| B5 revTurn | Curva de ré — Faça uma curva em um cruzamento dirigindo de ré. | **Reverse Turn** — Turn at an intersection while driving in reverse. | |
| B5 uTurn | Meia-volta — Faça um retorno de 180° em um cruzamento, sem usar a marcha à ré. | **U-Turn** — Make a 180° turn at an intersection without reversing. | Termo exato de direção. |
| B5 walkLap | Uma volta a pé — Saia da van e contorne uma quadra inteira a pé antes de concluir a partida. | **Stretch Your Legs** — Get off and walk all the way around a block before finishing the round. | O motivo de sair do veículo. |
| B5 fiveLaps | Cinco voltas — Dê cinco voltas completas ao redor da mesma quadra, na mesma partida. | **Running in Circles** — Drive five full laps around the same block in one round. | |
| B6 colors | Confundi as cores — Ao receber uma dica que envolva um telhado vermelho, entregue em qualquer casa com um telhado azul, ou vice-versa. | **Red, Blue, Who Knew?** — When the clue mentions a red roof, deliver to any house with a blue roof, or the other way around. | A desculpa de quem trocou as cores. |
| B6 tourist | Turista do bairro — Passe pela mesma rua 5 vezes antes de concluir a partida. | **Local Tourist** — Drive down the same street 5 times before finishing the round. | Turista no próprio bairro. |
| B6 houseOrBuilding | Casa ou prédio? — Quando a dica indicar um prédio, entregue propositalmente em uma casa. | **Close Enough** — When the clue points to a building, deliver to a house on purpose. | |
| B6 eight | Oito no asfalto — Contorne duas quadras diagonalmente vizinhas, formando um oito com a van. | **Figure Eight** — Circle two diagonally neighboring blocks, drawing an eight. | |
| B6 forgot | Esqueci uma coisa — Após uma entrega falsa, volte à entrada do bairro antes de fazer outra entrega. | **Wait, I Forgot Something** — After a wrong delivery, go back to the neighborhood entrance before making another one. | |
| B7 wrongFountain | Fonte errada — Quando a dica indicar uma casa com fonte pequena, entregue propositalmente em outra casa que também tenha uma fonte. | **Any Fountain Will Do** — When the clue points to a house with a small fountain, deliver on purpose to another house that has one too. | |
| B7 nextDoor | Não era aqui? — Faça uma entrega em uma das 4 casas imediatamente ao lado daquela indicada pela dica. | **Must Be Next Door** — Deliver to one of the 4 houses right next to the one the clue points to. | A dúvida virando certeza. |
| B7 stuck | Preso no trânsito — Fique parado por 15 segundos atrás de um pequeno trânsito antes de pegar o desvio. | **Stuck in Traffic** — Sit still for 15 seconds behind a small traffic jam before taking the detour. | |
| B7 backOff | Melhor recuar — Diante de um caminhão bloqueando a rua, recue até o cruzamento anterior sem virar a van. | **Better Back Up** — Facing a truck blocking the road, back up to the previous intersection without turning the van. | Recuar = dar ré. |
| B7 noTouch | Sem encostar — Conclua uma partida sem encostar nos carros dos pequenos trânsitos nem nos caminhões. | **Keep Your Distance** — Finish a round without touching the cars in the small jams or the trucks. | |
| MISSIONS 8–24 (PLACEHOLDER) | MISSÃO — Descrição breve da missão. | MISSION — Short mission description. | Marcador neutro. |

## 6. Shop: categorias, opções grátis, itens pagos, plaquinhas e personagem

Itens pagos: **Nome — descrição**. Os 64 itens somam **8,910 coins**.

| id/arquivo | Português | English | Observação |
|---|---|---|---|
| SLOTS.paint | Pintura | Paint | |
| SLOTS.detail | Detalhe | Trim | Termo de carro para faixas e acabamentos. |
| SLOTS.wheel | Rodas | Wheels | |
| SLOTS.cargo | Carga | Cargo | |
| SLOTS.decal | Estampas | Decals | |
| SLOTS.sound | Buzina | Horn | |
| SLOTS.plate | Plaquinhas | Signs | Cobre placa, etiqueta e tabuleta. |
| SLOTS.basket | Cesta | Basket | |
| SLOTS.bag | Mochila | Bag | A bag térmica. |
| SLOTS.bed | Estrutura da caçamba | Truck Bed | Evita "bed frame" (cama). |
| SLOTS.runners | Patins | Runners | Termo de trenó. |
| SLOTS.deck | Convés | Deck | |
| SLOTS.cartWheel | Rodas de carruagem | Carriage Wheels | |
| SLOTS.skids | Patins de pouso | Landing Skids | |
| SLOTS.float | Flutuação | Hover | |
| shop.js SLOT_DESC.paint | A cor principal do veículo. Qualquer cor é grátis. | The vehicle's main color. Any color is free. | |
| shop.js SLOT_DESC.detail | A cor dos detalhes (faixas, teto e acabamentos). Qualquer cor é grátis. | The trim color (stripes, roof and accents). Any color is free. | |
| shop.js SLOT_DESC.wheel | As rodas da van. A Padrão tem as cores do aro e do centro editáveis (grátis). | The van's wheels. Standard lets you change the rim and hub colors (free). | |
| shop.js SLOT_DESC.decal | Desenhos nas laterais, diferentes em cada lado. O nome ADRESS continua sempre legível. | Side art, different on each side. The ADRESS name always stays readable. | |
| shop.js SLOT_DESC.sound | A buzina que você toca dirigindo (tecla B ou o botão Buzina). Só muda o seu som: ninguém na rua reage. | The horn you honk while driving (B key or the Horn button). Only your sound changes: nobody on the street reacts. | |
| shop.js SLOT_DESC.basket | A cesta presa ao guidão. | The basket on the handlebars. | |
| shop.js SLOT_DESC.bag | A mochila térmica das entregas. | The insulated delivery bag. | |
| shop.js SLOT_DESC.bed | A estrutura da caçamba. A carga é escolhida à parte, em Carga. | The truck bed setup. Cargo is picked separately, under Cargo. | |
| shop.js SLOT_DESC.runners | Os patins do trenó. Os rastros na neve continuam iguais. | The sled's runners. The tracks in the snow stay the same. | |
| shop.js SLOT_DESC.deck | O acabamento do convés. Combina com qualquer estampa. | The deck finish. Goes with any decal. | |
| shop.js SLOT_DESC.cartWheel | As rodas raiadas da carruagem. | The carriage's spoked wheels. | |
| shop.js SLOT_DESC.skids | Os patins de pouso, só na forma de voo. Voltando à forma terrestre, a van fica como é. | The landing skids, only in flight mode. Back on the ground, the van looks as usual. | |
| shop.js SLOT_DESC.float | O que fica sob a carroceria, no vão que já existe. Altura e sombra continuam iguais. | What sits under the body, in the existing gap. Height and shadow stay the same. | |
| shop.js CARGO_DESC.van | A carga do teto. | The roof cargo. | |
| shop.js CARGO_DESC.pickup | A carga da caçamba. Uma carga nova substitui as caixas originais e as cintas. | The cargo in the bed. New cargo replaces the original boxes and straps. | |
| shop.js CARGO_DESC.sled | A carga atrás do banco. Só aparecem as que cabem no trenó. | The cargo behind the seat. Only cargo that fits the sled is shown. | |
| shop.js CARGO_DESC.cart | A carga atrás da boleia. Só aparecem as que cabem na carruagem. | The cargo behind the driver's seat. Only cargo that fits the carriage is shown. | |
| shop.js PLATE_DESC.van | Uma placa metálica atrás do teto, para quem vem atrás. | A metal plate at the back of the roof, for whoever's behind you. | |
| shop.js PLATE_DESC.moto | Uma etiqueta na mochila, para quem vem atrás. | A tag on the bag, for whoever's behind you. | |
| shop.js PLATE_DESC.cart | Uma tabuleta de madeira atrás, para quem vem atrás. | A wooden board at the back, for whoever's behind you. | |
| shop.js BED_WHERE | na caçamba original · na Madeira de sítio · sob a lona da Feira livre | in the open bed · with the Barnwood Sides · under the Farmers' Market canopy | Segue os nomes abaixo. |
| shop.js CHAR_CATS.caps | Bonés — O modelo e a cor do boné (uma cor só para o boné inteiro). Grátis. | **Caps** — The cap's style and color (one color for the whole cap). Free. | |
| shop.js CHAR_CATS.shirt | Camisas — A cor da camisa. Grátis. | **Shirts** — The shirt color. Free. | |
| shop.js CHAR_CATS.pants | Calças — A cor da calça. Grátis. | **Pants** — The pants color. Free. | |
| shop.js CHAR_CATS.shoes | Sapatos — A cor dos sapatos. Grátis. | **Shoes** — The shoe color. Free. | |
| shop.js CHAR_CATS.skin | Tom de pele — O tom de pele do entregador. | **Skin Tone** — Your courier's skin tone. | |
| driver.js CAP_MODELS[0] | Clássico — Copa arredondada e aba curva. | **Classic** — Rounded crown, curved brim. | |
| driver.js CAP_MODELS[1] | Aba reta — Copa um pouco mais alta e aba plana. | **Flat Brim** — Slightly taller crown, flat brim. | |
| driver.js CAP_MODELS[2] | Trucker — Frente estruturada e traseira de tela. | **Trucker** — Structured front, mesh back. | |
| driver.js CAP_MODELS[3] | Esportivo — Baixo, ajustado à cabeça, com aba curva. | **Sporty** — Low, snug fit, curved brim. | "Sport" já é a roda 1. |
| driver.js CAP_MODELS[4] | Cinco painéis — Copa mais baixa e levemente quadrada, aba curta. | **Five-Panel** — Lower, slightly boxy crown, short brim. | |
| driver.js CAP_MODELS[5] | Virado para trás — O clássico com a aba para trás. | **Backwards** — The classic, brim to the back. | |
| FREE paint | Cor original — A cor de fábrica do veículo. Qualquer outra cor também é grátis. | **Original Color** — The vehicle's factory color. Any other color is free too. | |
| FREE detail | Detalhe original — A cor de fábrica dos detalhes. Qualquer outra cor também é grátis. | **Original Trim** — The factory trim color. Any other color is free too. | |
| FREE wheel:0 | Padrão — A roda de sempre. Única com cores editáveis (aro e centro). | **Standard** — The usual wheel. The only one with editable colors (rim and hub). | |
| FREE cargo:orig | Carga original — A carga de sempre do veículo. | **Original Cargo** — The vehicle's usual cargo. | |
| FREE cargo:orig (van) | Caixas — As caixas de entrega de sempre. | **Boxes** — The usual delivery boxes. | |
| FREE cargo:orig (pickup) | Caixas amarradas — As caixas originais da caçamba, presas por cintas. | **Strapped Boxes** — The original boxes in the bed, held by straps. | |
| FREE cargo:orig (sled) | Encomendas amarradas — As encomendas de sempre, amarradas atrás do banco. | **Tied-Down Parcels** — The usual parcels, tied down behind the seat. | |
| FREE cargo:orig (cart) | Caixotes e encomendas — Os caixotes e as encomendas de sempre, atrás da boleia. | **Crates & Parcels** — The usual crates and parcels, behind the driver's seat. | |
| FREE cargo:none | Sem carga — Tira a carga: o veículo fica sem nada em cima. | **No Cargo** — Takes the cargo off: nothing on top. | Opção grátis = clareza. |
| FREE decal:0 | Sem estampa — Só o logotipo ADRESS, sem desenhos. (Lancha: O casco limpo, sem desenhos.) | **No Decal** — Just the ADRESS logo, no art. (Boat: A clean hull, no art.) | |
| FREE sound:orig | Som original — A buzina de fábrica do veículo. | **Original Horn** — The vehicle's factory horn. | |
| FREE sound:orig (descs) | Bi-bi elétrico. · Campainha de bicicleta (a bicicleta já vem com ela). · Bip curto. · Buzina grave. · Guizos. · Apito de barco. · Sino de mão. | Electric beep-beep. · Bike bell (the bike comes with it). · Short beep. · Deep honk. · Sleigh bells. · Boat whistle. · Hand bell. | van · bike · moto · pickup · sled · boat · cart. |
| FREE sound:orig (bike) | Trim-trim (original) | Ring-Ring (original) | |
| FREE plate:null | Sem plaquinha — Nenhuma plaquinha. | **No Sign** — No sign at all. | |
| FREE basket:0 | Cesta de vime — A cesta original, presa ao guidão. | **Wicker Basket** — The original basket, on the handlebars. | |
| FREE bag:0 | Bag BiteHop — A bag térmica original do BiteHop. | **BiteHop Bag** — The original BiteHop insulated bag. | |
| FREE bed:0 | Caçamba original — A caçamba aberta de sempre. | **Open Bed** — The usual open bed. | |
| FREE runners:0 | Patins originais — Os patins curvos de sempre, na cor da pintura. | **Original Runners** — The usual curved runners, in the paint color. | |
| FREE deck:0 | Convés original — O convés de sempre da lancha. | **Original Deck** — The boat's usual deck. | |
| FREE cartWheel:0 | Rodas originais — As rodas de madeira de sempre, com aro de ferro. | **Original Wheels** — The usual wooden wheels with iron rims. | |
| FREE skids:0 | Patins originais — Os patins de pouso de sempre. | **Original Skids** — The usual landing skids. | |
| FREE float:0 | Flutuação original — A van flutuando como sempre, sem peças a mais. | **Original Hover** — The van floating as usual, no extra parts. | |
| wheel:1 (80) | Esportiva — Aro cromado com 5 raios vermelhos. | **Sport** — Chrome rim with 5 red spokes. | |
| wheel:2 (115) | Off-road — Pneu grosso com garras e centro laranja. | **Off-Road** — Chunky lugged tire with an orange hub. | Já era inglês. |
| wheel:3 (100) | Retrô — Faixa branca no pneu e calota cromada. | **Whitewall** — White-striped tire and a chrome hubcap. | O nome do pneu clássico; evita repetir "Retro" da bag. |
| wheel:4 (160) | Turbina — Aletas torcidas em verde-água, como uma turbina. | **Turbine** — Twisted teal fins, like a turbine. | |
| wheel:5 (205) | Neon — Aro escuro com anel de neon ciano brilhando. | **Neon** — Dark rim with a glowing cyan neon ring. | |
| wheel:6 (340) | Dourada — Aro dourado com 6 raios grossos. | **Solid Gold** — Gold rim with 6 thick spokes. | O exagero do item caro. |
| wheel:7 (260) | Arco-íris — Raios em todas as cores, aro branco. | **Rainbow** — Spokes in every color, white rim. | |
| wheel:8 (115) | Rolo de fita — Aro que lembra um rolo de fita de embalagem, com o miolo de papelão à mostra. | **On a Roll** — A rim that looks like a roll of packing tape, cardboard core showing. | Rolo de fita + "estar embalado". |
| cargo:1 (40) | Caixotes de madeira — Embalagens reforçadas, com etiquetas e marcas de transporte. | **Crate Expectations** — Sturdy crates with labels and shipping marks. | Trocadilho com *Great Expectations*. |
| cargo:2 (100) | Mudança — Uma poltrona, um abajur e uma caixa com uma planta saindo. | **Moving Day** — An armchair, a lamp and a box with a plant poking out. | |
| cargo:3 (80) | Eletrodoméstico — Uma geladeira embalada, deitada e presa no teto. | **Chill Ride** — A boxed-up fridge, lying down and strapped on top. | Geladeira = viagem "fresca". |
| cargo:4 (60) | Carga toda remendada — Caixas amassadas, cobertas por quantidades exageradas de fita adesiva. | **Mostly Tape** — Dented boxes under an absurd amount of tape. | É mais fita que caixa. |
| cargo:5 (70) | Pneus novos — Quatro pneus espalhados, alguns ainda parcialmente empilhados. | **Fresh Treads** — Four tires scattered around, some still half-stacked. | |
| cargo:6 (125) | Entrega de brinquedos — Caixas coloridas, com um ursinho enorme espremido entre elas. | **Bear Hug** — Colorful boxes with a giant teddy bear squeezed between them. | O ursinho espremido. |
| cargo:7 (155) | Jardim portátil — Vasos de flores, folhagens e uma pequena árvore. | **Garden to Go** — Flower pots, foliage and a little tree. | Mantém o "portátil"; vale também fora do teto. |
| cargo:8 (140) | Encomenda suspeita — Uma caixa maior, única, marcada “NÃO ABRIR”, com dois olhos espiando por buracos. | **Suspicious Package** — One big box marked “DON'T OPEN”, with two eyes peeking through holes. | Expressão exata. |
| cargo:9 (165) | Excesso de encomendas — Uma torre absurda de caixas, balançando nas curvas. | **Excess Baggage** — An absurd tower of boxes, swaying on every curve. | |
| cargo:10 (50) | Caixa pesada demais — Uma caixinha minúscula que afunda visivelmente o veículo. | **Heavier Than It Looks** — A tiny box that visibly sinks the vehicle. | |
| cargo:11 (215) | Equipamento científico — Uma antena, uma mala metálica e aparelhos com luzes piscando. | **Handle with Science** — An antenna, a metal case and gadgets with blinking lights. | Trocadilho com "Handle with care". |
| cargo:12 (235) | Entrega medieval — Um trono, um escudo e uma espada com etiquetas de destinatário. | **Ye Olde Delivery** — A throne, a shield and a sword with address tags. | |
| cargo:13 (275) | Van dentro da van — Uma miniatura da própria van sendo entregue, com suas próprias caixinhas no teto. | **Special Delivery: Another Van** — A tiny copy of the van itself being delivered, with its own little boxes on top. | Dado pelo dono. |
| cargo:14 (345) | Baú de tesouro — Um baú antigo entreaberto, com moedas aparecendo. | **Treasure Chest** — An old chest left ajar, coins peeking out. | |
| cargo:15 (375) | Encomenda alienígena — Um objeto flutuando alguns centímetros acima da carga, preso por cordas. | **Out-of-This-World Parcel** — An object floating a few inches above the cargo, held by ropes. | Flutua de verdade. |
| cargo:16 (85) | Desta vez, amarraram — Um único envelope preso por quatro cintas enormes. | **That's Not Going Anywhere** — A single envelope held down by four huge straps. | Dado pelo dono. |
| decal:1 (25) | Rota pontilhada — Um caminho tracejado pelas laterais, terminando em um marcador de localização. | **Dotted Route** — A dashed path along the sides, ending in a location pin. | |
| decal:2 (125) | Mapa do bairro — Ruas e quarteirões desenhados como um mapa, contornando “ADRESS”. | **Neighborhood Map** — Streets and blocks drawn like a map around “ADRESS”. | |
| decal:3 (50) | Etiquetas postais — Selos, códigos de barras e carimbos espalhados pela lataria. | **Postmarked** — Stamps, barcodes and postmarks all over the body. | |
| decal:4 (85) | Símbolos de embalagem — “Frágil”, “Este lado para cima” e “Manter seco”, com seus respectivos ícones. | **Handle With Care** — “Fragile”, “This Side Up” and “Keep Dry”, each with its icon. | A frase que esses símbolos dizem. |
| decal:5 (80) | Caixinhas desenhadas — Pequenas caixas abertas e fechadas formando uma estampa. | **Think Inside the Box** — Little open and closed boxes forming a pattern. | |
| decal:6 (135) | Quadrinhos — Desenhos de pacotes com efeitos como “VROOM!” e “BONK!”. | **Comic Strip** — Parcel drawings with sound effects like “VROOM!” and “BONK!”. | |
| decal:7 (40) | Rabiscos do motorista — Desenhos simples de casas, café, caixas e carinhas. | **Driver's Doodles** — Simple drawings of houses, coffee, boxes and little faces. | |
| decal:8 (60) | Marcas de pneu — Rastros diagonais concentrados na parte inferior. | **Tire Tracks** — Diagonal tracks along the lower body. | "Skid marks" tem duplo sentido. |
| decal:9 (120) | Chamas — Labaredas saindo próximas das rodas dianteiras e seguindo pela parte inferior das laterais. | **Hot Rod Flames** — Flames starting near the front wheels and running along the lower sides. | |
| decal:10 (65) | Faixa xadrez — Uma faixa quadriculada junto à parte inferior. As duas cores podem ser escolhidas. | **Checkered Stripe** — A checkered band along the bottom. You pick both colors. | É uma faixa, não bandeira. |
| decal:11 (155) | Montanhas e estrada — Uma paisagem contínua na parte de baixo das laterais. | **Open Road** — A continuous landscape along the lower sides. | |
| decal:12 (115) | Entrega na chuva — Nuvens, gotas e pequenos guarda-chuvas. | **Rain or Shine** — Clouds, raindrops and little umbrellas. | Promessa de entregador. |
| decal:13 (160) | Encomenda aérea — Pequenos paraquedas carregando caixas. | **Airdrop** — Little parachutes carrying boxes. | |
| decal:14 (180) | Asas de entrega — Asas desenhadas nas laterais, uma de cada lado de “ADRESS”. | **Delivery Wings** — Wings painted on the sides, one on each side of “ADRESS”. | |
| decal:15 (195) | Encomendas espaciais — Pequenas caixas orbitando planetas, com estrelas ao redor. | **Parcels in Orbit** — Little boxes orbiting planets, stars all around. | |
| decal:16 (145) | Entrega fantasma — Silhuetas de fantasminhas carregando pacotes. | **Ghost Mail** — Little ghost silhouettes carrying parcels. | |
| decal:17 (170) | Tentáculos — Braços de polvo saindo da parte inferior segurando pequenos pacotes. | **Kraken Express** — Octopus arms reaching up from below, holding little parcels. | |
| decal:18 (220) | Entrega real — Coroas, arabescos dourados e pequenos selos de cera. | **By Royal Decree** — Crowns, gold flourishes and little wax seals. | |
| sound:trim (45) | Trim-trim — Campainha de bicicleta. | **Ring-Ring** — Bike bell. | Onomatopeia inglesa. |
| sound:fom (75) | Fom-fom — Buzina antiga de apertar. | **Honk-Honk** — Old squeeze-bulb horn. | |
| sound:chegou (115) | Chegou! — Campainha de porta de duas notas. | **It's Here!** — Two-note doorbell chime. | O grito de quem recebe a entrega. |
| plate:foimal (35) | FOI MAL | **MY BAD** | 6 ≤ 7. |
| plate:eaqui (50) | É AQUI? | **THIS IT?** ⚠ | Dado pelo dono; 8 vs 7, `fitText` encolhe. |
| plate:javou (65) | JÁ VOU | **ON IT!** | 6 = 6; "já estou indo". Alternativa: COMING! (7, `fitText` encolhe). |
| PLATES desc | Plaquinha “X”: placa metálica na van, etiqueta na mochila da moto, tabuleta de madeira na carruagem. | “X” sign: a metal plate on the van, a tag on the scooter bag, a wooden board on the carriage. | |
| PLATE_DESCS.van | Placa metálica no teto da van. Vale também na moto e na carruagem. | Metal plate on the van roof. Also works on the scooter and the carriage. | |
| PLATE_DESCS.moto | Etiqueta grande na mochila. Vale também na van e na carruagem. | Big tag on the bag. Also works on the van and the carriage. | |
| PLATE_DESCS.cart | Tabuleta de madeira atrás da boleia. Vale também na van e na moto. | Wooden board behind the driver's seat. Also works on the van and the scooter. | |
| basket:1 (25) | Leiteira — Engradado com divisórias para garrafas. | **Milk Crate** — A crate with dividers for bottles. | |
| basket:2 (40) | Mala de carteiro — Bolsa de lona com envelopes sob a aba. | **Mail Satchel** — A canvas bag with envelopes under the flap. | Não colide com "Shop Mailbag". |
| bag:1 (70) | Pizzaria — Bag que lembra caixas de pizza empilhadas. | **Pizza Stack** — A bag that looks like stacked pizza boxes. | |
| bag:2 (90) | Lanchonete retrô — Creme e vermelha, com fechos cromados e símbolo BiteHop. | **Retro Diner** — Cream and red, with chrome latches and the BiteHop logo. | |
| bed:1 (120) | Madeira de sítio — Laterais de tábuas baixas. | **Barnwood Sides** — Low wooden plank sides. | |
| bed:2 (170) | Feira livre — Armação com cobertura de lona listrada. | **Farmers' Market** — A frame with a striped canvas cover. | A feira de rua americana. |
| runners:1 (125) | Madeira curvada — Pontas altas e arredondadas. | **Bentwood** — Tall, rounded tips. | Termo de marcenaria. |
| runners:2 (175) | Lâmina polida — Patins metálicos estreitos. | **Polished Blade** — Narrow metal runners. | |
| deck:1 (170) | Convés envernizado — Madeira escura, borda creme e detalhes de latão. | **Varnished Deck** — Dark wood, cream trim and brass details. | |
| deck:2 (195) | Barco de trabalho — Madeira pintada, corda na proa e defensas laterais. | **Workboat** — Painted wood, rope at the bow and side fenders. | |
| cartWheel:1 (140) | Roda de carroceiro — Madeira escura com aro de ferro. | **Carter's Wheel** — Dark wood with an iron rim. | Carroceiro = carter. |
| cartWheel:2 (225) | Roda de corte — Madeira pintada com filetes dourados. | **Royal Court Wheel** — Painted wood with gold pinstripes. | Corte da realeza (não "cortar"). |
| skids:1 (145) | Resgate — Patins claros com faixas laranjas. | **Rescue** — Light skids with orange stripes. | |
| skids:2 (220) | Expedição — Patins escuros com pequenos estojos laterais. | **Expedition** — Dark skids with small side cases. | |
| float:1 (270) | Anéis de órbita — Arcos luminosos sob a carroceria. | **Orbit Rings** — Glowing arcs under the body. | |
| float:2 (330) | Propulsores de bolso — Quatro pequenos bocais voltados para o chão. | **Pocket Thrusters** — Four little nozzles pointing at the ground. | |

## 7. Placas, letreiros 3D, carimbos e marcas fictícias

n = número de caracteres (EN/PT). Sem marca = cabe; ⚠ = precisa de ajuste ou textura que encolhe.

| id/arquivo | Português | English | Observação |
|---|---|---|---|
| world.js (portal) | VILA ADRESS | ADRESSVILLE | 11 = 11; cidadezinha americana, marca intacta. |
| reader.js / readerClassic.js (jornal, linha grande) | DIÁRIO | GAZETTE | 30 px em 256: cabe. |
| reader.js / readerClassic.js (jornal, linha pequena) | DA VILA ADRESS | ADRESSVILLE | Igual ao portal. |
| world.js (outdoor da saída) | ADRESS / entregas na cidade toda | ADRESS / deliveries all over town ⚠ | 24 vs 23 a 34 px em 512: cabe. |
| world.js | VENDE-SE | FOR SALE | 8 = 8. |
| world.js | ÔNIBUS | BUS | |
| world.js | PIPOCA | POPCORN ⚠ | 7 vs 6; cabe a 56 px em 256. |
| world.js (estação do elevado) | ESTAÇÃO TRILHOS | RAILSIDE STATION ⚠ | 16 vs 15; cabe em 768 a 64 px. Nome do Bairro 12. |
| layout.js (paradas) | PARADA ENTRADA | ENTRANCE STOP | |
| layout.js (paradas) | PARADA DOS GALPÕES | WAREHOUSES STOP | |
| layout.js (paradas) | PARADA OESTE · PARADA LESTE · PARADA SUL | WEST STOP · EAST STOP · SOUTH STOP | |
| layout.js (paradas) | PARADA CENTRO | CENTRAL STOP | |
| train.js (letreiro de destino) | 1  ENTRADA ⇄ GALPÕES | 1  ENTRANCE ⇄ WAREHOUSES | A forma curta tira " STOP" do FIM (no PT tira "PARADA" do começo). |
| terrain.js / canyon.js | LADO LESTE / LADO OESTE | EAST SIDE / WEST SIDE | |
| canyon.js | MIRANTE | LOOKOUT | 7 = 7; mesmo nome do Bairro 6. |
| terrain.js (Veneza) | ⚓ ATRACAR AQUI | ⚓ DOCK HERE | |
| terrain.js | ▼ ENTREGA A PÉ | ▼ ON FOOT ONLY | 14 = 14. |
| terrain.js (Veneza) | PONTE DE RIALTO | RIALTO BRIDGE | |
| terrain.js (Veneza) | CAFFÈ · RISTORANTE | CAFFÈ · RISTORANTE | Italiano de Veneza. |
| terrain.js (Encostas) | ESCADARIA | STAIRS | |
| favela.js | ESCADARIA ▲ | STAIRS ▲ | |
| favela.js | P  VAGAS | P  PARKING ⚠ | 10 vs 8; cabe em 512. Curta: P  PARK. |
| favela.js | MERCADINHO | MINI MART | |
| favelaPlan.js | MOTOTÁXI | MOTOTAXI | 8 = 8; grafia usada em inglês. |
| barriers.js (cavalete) / resident.js | OBRAS | ROAD WORK ⚠ | 9 vs 5: em 256 a 64 px estoura; desenhar a ~38 px ou em 2 linhas (ROAD / WORK). Curta sem ajuste: CLOSED. |
| barriers.js (caminhão) | FRETES | MOVERS | 6 = 6; o caminhão com ajudante descarregando. |
| barriers.js | BURACO | POTHOLE ⚠ | 7 vs 6; cabe a 56 px. |
| traffic.js | TÁXI | TAXI | |
| gas.js | POSTO | GAS | |
| gas.js | ABERTO 24H | OPEN 24H | |
| gas.js | CAFÉ R$ 3 | COFFEE $3 | 9 = 9; a piada do preço de posto. |
| gas.js | CONVENIÊNCIA | CONVENIENCE | |
| gas.js | GASOLINA  5,99 | GAS  5.99 | Ponto decimal. |
| gas.js | ETANOL  3,99 | ETHANOL 3.99 | 12 = 12 (um espaço; `textMesh` limita pela altura, não pela largura). |
| gas.js / van / lancha / veículos / decals | ADRESS | ADRESS | Marca. |
| models/shop.js 32 | PADARIA | BAKERY | |
| models/shop.js 33 | FARMÁCIA | PHARMACY | |
| models/shop.js 34 | RÁDIO E TV | RADIO & TV | |
| models/shop.js 35 | SORVETERIA | ICE CREAM | |
| models/shop.js 36 | MERCADINHO | MINI MART | |
| models/shop.js 37 | PAPELARIA | STATIONERY ⚠ | 10 vs 9; cabe a 60 px em 512. |
| models/shop.js 66 | FLORICULTURA | FLORIST | |
| models/shop.js 67 | LANCHONETE | DINER | Hambúrguer e batata = diner. |
| models/shop.js 68 | BARBEARIA | BARBER | |
| models/shop.js 69 | LAVANDERIA | LAUNDROMAT | Máquinas de lavar animadas. |
| models/shop.js (porta) | ABERTO | OPEN | |
| models/shop.js (lousa) | PÃO QUENTE | HOT BREAD | |
| models/shop.js (lousa) | PRATO DO DIA | DAILY SPECIAL ⚠ | 13 vs 12; a lousa usa 30 px acima de 10 letras. |
| models/shop.js (cartaz) | OFERTA! / é só passar aqui / % | SALE! / just stop by / % | |
| night.js SHOP_NEON 32 | PADARIA · PÃO QUENTE | BAKERY · HOT BREAD | `fit()` encolhe. |
| night.js SHOP_NEON 33 | FARMÁCIA · 24 HORAS | PHARMACY · 24 HOURS | |
| night.js SHOP_NEON 34 | RÁDIO E TV · CONSERTOS | RADIO & TV · REPAIRS | |
| night.js SHOP_NEON 35 | SORVETERIA · SORVETES | ICE CREAM · SCOOPS | Evita repetir ICE CREAM. |
| night.js SHOP_NEON 36 | MERCADINHO · ABERTO | MINI MART · OPEN | |
| night.js SHOP_NEON 37 | PAPELARIA · CADERNOS | STATIONERY · NOTEBOOKS | |
| night.js SHOP_NEON 66 | FLORICULTURA · FLORES | FLORIST · FLOWERS | |
| night.js SHOP_NEON 67 | LANCHONETE · LANCHES | DINER · BURGERS | O que o diner vende. |
| night.js SHOP_NEON 68 | BARBEARIA · CORTE E BARBA | BARBER · CUT & SHAVE | |
| night.js SHOP_NEON 69 | LAVANDERIA · LAVA E SECA | LAUNDROMAT · WASH & DRY | |
| night.js SHOP_NEON (padrão) | ABERTO | OPEN | |
| night.js ADS | ADRESS — Entregas que chegam (quase sempre) | ADRESS — Deliveries that arrive (mostly) | A mesma autoironia, mais curta. |
| night.js ADS | ADRESS — Errou a casa? A gente volta! | ADRESS — Wrong house? We'll be back! | |
| night.js ADS | ADRESS — Quase no endereço certo | ADRESS — Almost the right address | |
| night.js ADS | NEBULA COLA — Gelada como o espaço | NEBULA COLA — Cold as outer space | |
| night.js ADS | PIZZA ROMA — Saindo do forno 24h | PIZZA ROMA — Fresh out of the oven, 24/7 | |
| night.js ADS | CINE ESTRELA — Hoje: O Carteiro Perdido | STAR CINEMA — Tonight: The Lost Mailman | O filme continua sendo piada de entregador. |
| night.js ADS | PANDA SUSHI — Peça já | PANDA SUSHI — Order now | |
| night.js ADS | LUMI TV — Mais cores por pixel | LUMI TV — More color per pixel | |
| night.js ADS | BURGER BOOM — Duplo, triplo, BOOM | BURGER BOOM — Double, triple, BOOM | |
| night.js ADS | SONO BOM — Colchões que abraçam | SOUND SLEEP — Mattresses that hug back | |
| night.js ADS | CAFÉ LUA — Aberto até o sol nascer | MOON CAFÉ — Open till sunrise | |
| night.js ADS | TÁXI JÁ — Chama que a gente vem | TAXI NOW — You call, we come | |
| night.js ADS | BANCO ARCO — Seu dinheiro em boas mãos | ARC BANK — Your money in good hands | |
| night.js ADS | MERCADO BOM PREÇO — Aberto 24 horas | FAIR PRICE MARKET — Open 24 hours | Mesma rede do mercadinho do Operário. |
| night.js ADS | VANS VELOZ — Alugue a sua hoje | SWIFT VANS — Rent yours today | Não colide com "Speedy Delivery". |
| night.js ADS | LAVA-JATO BRILHO — Sua van brilhando | SPARKLE CAR WASH — Your van, sparkling | 16 = 16. |
| night.js (letreiro corrido) | ★ ADRESS: sua encomenda está a caminho ★ PIZZA ROMA 24h ★ NEBULA COLA ★ CINE ESTRELA ★ | ★ ADRESS: your parcel is on its way ★ PIZZA ROMA 24/7 ★ NEBULA COLA ★ STAR CINEMA ★ | |
| garden.js | RESIDENCIAL JARDINS | THE GARDENS | Condomínios americanos usam só o nome. |
| garden.js | CLUBE JARDINS | GARDENS CLUB | |
| garden.js | PORTARIA | GATEHOUSE ⚠ | 9 vs 8; `plate()` ajusta a fonte. |
| garden.js | PEDESTRES | PEDESTRIANS ⚠ | 11 vs 9; `plate()` ajusta. |
| modern.js | RESIDENCIAL MODERNISTA | MODERNIST RESIDENCES | |
| data.js MDS (rótulo) | CAFÉ · PADARIA · FLORES · LIVROS · ÓTICA · MERCADO | CAFÉ · BAKERY · FLOWERS ⚠ · BOOKS · OPTICIAN ⚠ · MARKET | 512 a 64 px: cabem. |
| data.js MDS (nome "Loja X") | Loja CAFÉ · Loja PADARIA · Loja FLORES · Loja LIVROS · Loja ÓTICA · Loja MERCADO | The Café · The Bakery · The Flower Shop · The Bookshop · The Optician's · The Market | |
| data.js SIGNS.mech | AUTO MECÂNICA TONHO | TONHO'S AUTO REPAIR | 19 = 19. |
| data.js SIGNS.mech | MECÂNICA BOA VIAGEM | SAFE TRAVELS AUTO | "Boa viagem" = safe travels. |
| data.js SIGNS.mech | OFICINA DO ZÉ | ZÉ'S GARAGE | |
| data.js SIGNS.mech | MOTOR & CIA | MOTOR & CO. | |
| data.js SIGNS.mech | MECÂNICA DOIS IRMÃOS | TWO BROTHERS AUTO | |
| data.js SIGNS.tire | BORRACHARIA 24H | 24H TIRE SHOP | |
| data.js SIGNS.tire | PNEU BOM | GOOD TIRE ⚠ | 9 vs 8; placa de 1024 px sobra. |
| data.js SIGNS.tire | BORRACHARIA DO VAL | VAL'S TIRES | |
| data.js SIGNS.tire | RODA VIVA | ROLL ON | A roda "viva", sempre girando. |
| data.js SIGNS.tire | PNEUS & RODAS | TIRES & RIMS | 12 ≤ 13. |
| data.js SIGNS.tools | FERRAGENS SÃO JOSÉ | SÃO JOSÉ HARDWARE | Nome próprio fica; 17 ≤ 18. |
| data.js SIGNS.tools | CASA DAS FERRAMENTAS | THE TOOL HOUSE | |
| data.js SIGNS.tools | PARAFUSO DE OURO | THE GOLDEN BOLT | "Screw" tem duplo sentido. |
| data.js SIGNS.tools | FERRAGISTA ÚNICA | ONE & ONLY HARDWARE ⚠ | 18 vs 16; cabe em 1024. |
| data.js SIGNS.tools | TUDO EM AÇO | ALL STEEL | |
| data.js SIGNS.market | MERCADINHO BOM PREÇO | FAIR PRICE MINI MART | 20 = 20. |
| data.js SIGNS.market | EMPÓRIO DA ESQUINA | CORNER EMPORIUM | |
| data.js SIGNS.market | MERCEARIA DONA ROSA | MISS ROSA'S GROCERY | 19 = 19; `speaker()` tira "Miss Rosa" da placa. |
| data.js SIGNS.market | MINIMERCADO SOL | SUNNY MINI MART | |
| data.js SIGNS.market | QUITANDA DO BAIRRO | LOCAL PRODUCE | |
| ware.js | DEPÓSITO | DEPOT | |
| ware.js | ARMAZÉM | STORAGE | 7 = 7. |
| ware.js | TRANSPORTES | TRANSPORT | |
| ware.js | DISTRIBUIDORA | DISTRIBUTION | |
| ware.js | LOGÍSTICA | LOGISTICS | |
| ware.js | CARGAS & CIA | CARGO & CO. | |
| ware.js | EXPEDIÇÃO | SHIPPING | |
| ware.js | ESTOQUE GERAL | GENERAL STOCK | |
| medieval.js | PADARIA | BAKERY | Placa pendurada. |
| medieval.js | FERRARIA | SMITHY | |
| medieval.js | TAVERNA\nDO JAVALI | THE WILD\nBOAR | Nome clássico de pub inglês. |
| medieval.js | TECELAGEM | WEAVER'S | Igual ao REF "the weaver's". |
| grillby.js / grillbyInside.js | GRILLBY'S · OPEN · Grillby's | GRILLBY'S · OPEN · Grillby's | Já em inglês. |
| twoWheel.js (cesta) | LEITE | MILK | |
| twoWheel.js (caixa de pizza) | PIZZA / QUENTINHA | PIZZA / STILL HOT | 9 = 9. |
| twoWheel.js (bag) | BiteHop | BiteHop | Marca. |
| twoWheel.js (placa da moto) | BRASIL / BHP2A26 | BRASIL / BHP2A26 | Não traduzir. |
| racks.js | FRÁGIL | FRAGILE ⚠ | 7 vs 6; cabe a 52 px em 256. |
| racks.js | ESTE LADO · ↑ ESTE LADO · ↑ ↑ | THIS SIDE · ↑ THIS SIDE · ↑ ↑ | Mesmo corte do PT; a seta completa o "up". |
| racks.js | GELADEIRA | FRIDGE | |
| racks.js | NÃO ABRIR | DON'T OPEN ⚠ | 10 vs 9; cabe a 36–40 px. "DO NOT OPEN" estoura. |
| racks.js | AMOSTRAS | SAMPLES | |
| racks.js | 10 t | 10 t | |
| racks.js | PARA: REI ARTUR | TO: KING ARTHUR | 15 = 15. |
| racks.js | SIR LANCELOT | SIR LANCELOT | |
| racks.js | DAMA GUINEVERE | LADY GUINEVERE | 14 = 14. |
| racks.js (envelope) | NÃO DOBRAR / URGENTE | DO NOT BEND ⚠ / URGENT | O carimbo se ajusta ao texto. |
| racks.js (lacre) | A | A | Inicial de ADRESS. |
| wheels.js (rolo de fita) | FRÁGIL | FRAGILE | |
| decals.js (símbolos) | FRÁGIL · ESTE LADO ↑ · MANTER SECO | FRAGILE · THIS SIDE ↑ · KEEP DRY | |
| decals.js (carimbos) | ADRESS · CORREIO · ENTREGA | ADRESS · POST · SHIPPED | |
| decals.js | AIR MAIL · VROOM! · BONK! · POW · ZIP! · N | AIR MAIL · VROOM! · BONK! · POW · ZIP! · N | Já são inglês/universais. |
| reality.js (carimbo) | ENDEREÇO INEXISTENTE | NO SUCH ADDRESS | 15 ≤ 20; a palavra comum, não a marca. |
| reality.js (carimbo) | DEVOLVIDO | RETURNED | |
| reality.js (bola de fita) | DEVOLVER AO REMETENTE | RETURN TO SENDER | |
| reality.js (etiqueta) | DEVOLVIDO / AO REMETENTE | RETURNED / TO SENDER | |
| reality.js (bandeirinha) | Ops. | Oops. ⚠ | 5 vs 4. |

## 8. Efeitos do MENU, chefe, batalha e painel de desenvolvimento

| id/arquivo | Português | English | Observação |
|---|---|---|---|
| menu.js wrongFx boom | Explosão | Explosion | |
| menu.js wrongFx laser | Laser orbital | Orbital Laser | |
| menu.js wrongFx ursa | Ursa Menor | Little Dipper | Nome popular da constelação em inglês. |
| menu.js wrongFx solar | Sistema Solar | Solar System | |
| menu.js wrongFx reality | Devolução da Realidade | Return to Sender: Reality | A realidade devolvida como encomenda; casa com os carimbos. |
| ursa.js (estrelas) | Polaris, Kochab, Pherkad, Yildun, Epsilon, Zeta, Eta | (iguais) | |
| monster.js (barra do chefe) | O DEVORADOR DE BAIRROS | THE NEIGHBORHOOD DEVOURER | |
| main.js (chefe) | Todas as casas foram destruídas… algo despertou! | Every house is destroyed… something has awoken! | |
| main.js (chefe) | O Devorador de Bairros te pegou! A partida recomeça… | The Neighborhood Devourer got you! The round starts over… | |
| battle.js (mecânicas) | Bloquear · Refletir · Conduzir · Atrair · Puxar | Block · Reflect · Guide · Attract · Pull | Verbos curtos de comando. |
| battle.js | REFLETIR aprimorado | Enhanced REFLECT | |
| main.js STORY_STEPS[0] | Nada | Nothing | |
| main.js STORY_STEPS[1] | Conversa na casa do personagem — completa | Talk at the character's house — done | Sem nomear o K. |
| main.js STORY_STEPS[2] | Conversa no terraço — completa | Talk on the rooftop — done | |
| main.js STORY_STEPS[3] | Primeira conversa na igreja — completa | First talk at the church — done | |
| main.js STORY_STEPS[4] | Trolley Problem — completo | Trolley Problem — done | |
| main.js STORY_STEPS[5] | Conversa em Veneza — completa | Talk in Venice — done | |
| main.js STORY_STEPS[6] | Segunda conversa na igreja — completa | Second talk at the church — done | |
| main.js STORY_STEPS[7] | Encontro no Grillby's — completo | Meeting at Grillby's — done | |
| main.js STORY_STEPS[8] | Oficina — Entregar a última peça | Workshop — Deliver the last piece | |
| main.js STORY_STEPS[9] | Oficina no Bairro 24 — completa | Workshop in Neighborhood 24 — done | |
| main.js STORY_STEPS[10] | Apresentação da igreja (Bairro 24) — vista | Church reveal (Neighborhood 24) — seen | É a montagem que revela a igreja. |
| main.js STORY_STEPS[11] | Missa e temporal — completos | Mass and storm — done | |
| main.js STORY_STEPS[12] | Batalha após Sacrifício (teste) | Battle after Sacrifice (test) | Usa o título do extra 4. |
| main.js STORY_STEPS[13] | Batalha — REFLETIR aprimorado (teste) | Battle — Enhanced REFLECT (test) | |
| lockButton.js | PAINEL DE DESENVOLVIMENTO | DEVELOPER PANEL | |
| lockButton.js | História secundária · CHECKPOINTS | Side story · CHECKPOINTS | |
| lockButton.js | Checkpoint aplicado: X | Checkpoint applied: X | |
| lockButton.js | Missões e serviços do Modo Carreira · CARREIRA | Career missions and jobs · CAREER | |
| lockButton.js | Reiniciar missões e serviços · Reiniciar | Reset missions and jobs · Reset | |
| lockButton.js | Reiniciar as missões e os serviços de todos os bairros? Tudo voltará a ficar incompleto e a carteira será zerada. As compras do Shop e o progresso da história secundária serão mantidos. | Reset missions and jobs in every neighborhood? Everything goes back to incomplete and the wallet is emptied. Shop purchases and side-story progress are kept. | |
| lockButton.js | Missões, serviços e carteira reiniciados: só o Bairro 1 está desbloqueado. As compras do Shop foram mantidas. | Missions, jobs and wallet reset: only Neighborhood 1 is unlocked. Shop purchases were kept. | |
| lockButton.js | Selecione os bairros que devem ficar concluídos: todas as missões completas e, nos Bairros 1 a 12, todos os serviços (sem pagamento). | Select the neighborhoods that should be complete: every mission done and, in Neighborhoods 1–12, every job (unpaid). | |
| lockButton.js | Só serviços · Sem missões | Jobs only · No missions | |
| lockButton.js | Todos os bairros liberados para teste (não conclui missões nem serviços) | All neighborhoods unlocked for testing (doesn't complete missions or jobs) | |
| lockButton.js | Todos os bairros liberados para teste. / (liberação de desenvolvimento). | All neighborhoods unlocked for testing. / (developer unlock). | |
| lockButton.js | Liberação de teste desligada: valem só os desbloqueios pelos serviços e pelas missões. | Test unlock off: only unlocks from jobs and missions count. | |
| lockButton.js | Aplicar seleção · Seleção aplicada: N bairros concluídos. · Seleção aplicada: nenhum bairro concluído. | Apply selection · Selection applied: N neighborhoods complete. · Selection applied: no neighborhoods complete. | |
| lockButton.js | Fechar | Close | |

## 9. Honoríficos e nomes dos moradores

Princípio: o bairro continua sendo o mesmo lugar, com o mesmo povo. Os nomes próprios ficam (com acento); muda só o tratamento, para o
equivalente inglês com a MESMA função (respeito carinhoso + primeiro nome). Nomes que são palavras (piadas, prédios, ETs) se traduzem.

| id/arquivo | Português | English | Observação |
|---|---|---|---|
| data.js (bairros comuns) | Seu + nome (Seu Juca, Seu Bené, Seu Tonho) | Mr. + nome (Mr. Juca, Mr. Bené, Mr. Tonho) | Uso carinhoso de vizinho. |
| data.js (bairros comuns) | Dona + nome (Dona Cida, Dona Rosa) | Miss + nome (Miss Cida, Miss Rosa) | Qualquer idade ou estado civil, como "Dona". |
| data.js | Tio Zeca / Tia + nome | Uncle Zeca / Aunt + nome | |
| data.js (pontuais) | Dona Ivone (prédio 87) · Dona Cotinha · Seu Jair | Miss Ivone · Miss Cotinha · Mr. Jair | |
| data.js (Modernista) | Seu Lúcio, Dona Lina, Seu Oscar, Dona Lota, Seu Burle, Dona Tarsila, Seu Heitor… | Mr. Lúcio, Miss Lina, Mr. Oscar, Miss Lota, Mr. Burle, Miss Tarsila, Mr. Heitor… | Homenagem aos modernistas: nomes intactos. |
| data.js (gêmeas, Morro, Colheita, Nevasca, Jardins, Operário, Bosque…) | Seu/Dona + nome | Mr./Miss + nome | Regra geral. |
| data.js (futuristas) | Dr. Orion · Dra. Vega | Dr. Orion · Dr. Vega | "Dr." serve aos dois gêneros. |
| data.js (futuristas) | Seu Nexus · Dona Lyra · Dona Zênite · Dona Ártemis · Dona Íris-7 | Mr. Nexus · Miss Lyra · Miss Zenith · Miss Artemis · Miss Iris-7 | Nome-palavra traduzido. |
| data.js (Veneza) | Signora / Signor + nome (Signora Lucia, Signor Marco) | Signora / Signor + nome (iguais) | O sabor de Veneza. |
| data.js (Lua) | Dona Cratera · Seu Asteroide | Miss Crater · Mr. Asteroid | A piada espacial traduzida. |
| data.js (Lua) | Pipo Estelar · Tilo Cometa · Quarkinho · Bip Bop | Pipo Stellar · Tilo Comet · Quarky · Beep Boop | Só a parte com sentido; ordem nome + epíteto como Ziggy Lunar. |
| data.js (Lua) | Zorp, Blib, Kiki-7, Glorbo, Nix, Lumi, Vega-9, Bzzt, Orbi, Plim, Nebulina, Gruk, Zuzu-3, Fli, Kroonk, Selene-2, Ziggy Lunar, Moxo, Trix, Astro Bel, Gloop, Quasarina, Yuk-12, Tita, Vorb, Lulu Lunar | (iguais) | Já funcionam em inglês. |
| data.js (Medieval) | Seu + nome (Seu Gonçalo) | Goodman + nome (Goodman Gonçalo) | Tratamento de gente comum na época. |
| data.js (Medieval) | Dona + nome (Dona Urraca, Dona Leonor) | Goodwife + nome (Goodwife Urraca, Goodwife Leonor) | Par exato de Goodman. |
| data.js (Medieval) | Mestre + nome (Mestre Bento) | Master + nome (Master Bento) | Mestre de ofício. |
| data.js (Medieval) | Mestra + nome (Mestra Mécia) | Mistress + nome (Mistress Mécia) | Forma histórica correta (como "Mistress Quickly"). |
| data.js (Medieval, comércios) | Mestre Padeiro · Mestre Ferreiro · Mestra Tecelã · Taverneira Joana | Head Baker · Master Smith · Mistress Weaver · Joana the Tavernkeeper | "Master Baker" tem duplo sentido conhecido. |
| data.js (prédios contemporâneos) | Ed. Horizonte · Ed. Aurora · Ed. Prisma · Ed. Vértice · Ed. Atlântico · Ed. Mirante Azul | The Horizon · The Aurora · The Prism · The Vertex · The Atlantic · The Blue Lookout | Prédios em inglês: "The X". |
| data.js (prédios contemporâneos) | Ed. Lumen · Ed. Paralelo · Ed. Ônix · Ed. Brisa · Ed. Quadra · Ed. Zênite | The Lumen · The Parallel · The Onyx · The Breeze · The Quad · The Zenith | |
| data.js (Grillby's, 318) | Grillby's (o bar) | Grillby's (the bar) | |
| data.js 86 / reader / história | K (casa 86) · R | (nunca exibido) | Ver 0.3. |
| logic.js (FEM, `speaker()`) | Gênero por Dona/Signora/Dra./Mestra…; nome da placa por (Dona\|Seu) | Em inglês, reconhecer também Miss / Mr. / Goodwife / Mistress | Senão o atendente da "MISS ROSA'S GROCERY" perde o nome. |

---

## 10. Divergências com o código já convertido

Escolhas feitas por quem já converteu módulos e que diferem deste glossário. Ajustar para o glossário.

| Arquivo | Hoje no código | Final (glossário) | Observação |
|---|---|---|---|
| settings.js · menu.js · main.js · grillStory.js | "Free mode" / "Free Mode" / "(Free)" | Free Play / (Free Play) | Inclui "Visit **Free Mode**…" das notas do jogo. |
| i18n/en/clues.js (`loc:stop*`) · i18n/en/names.js (`Tram Stop`, `at a tram stop`) · i18n/en/talkActs.js (falas do B12) · logic.js (`Tram inspector`) | tram | trolley (trolley stop, Trolley Stop, Trolley inspector) | Amarra com o Trolley Problem. |
| reality.js | NO SUCH NUMBER | NO SUCH ADDRESS | "Inexistente" é o endereço. |
| i18n/en/names.js `HON_MED` | Dona → Dame | Dona → Goodwife | Par de Goodman. |
| i18n/en/names.js `WHOLE` | Tavernkeeper Joana | Joana the Tavernkeeper | |
| i18n/en/names.js `WHOLE` | (Bip Bop sem tradução) | Beep Boop | |
| i18n/en/names.js `bldgEn` | The Horizonte (palavra em português) | The Horizon (tabela da seção 9) | |
| i18n/en/names.js `WSH_SIGN_EN` | TONHO AUTO REPAIR · BOA VIAGEM GARAGE | TONHO'S AUTO REPAIR · SAFE TRAVELS AUTO | |
| i18n/en/names.js `WSH_SIGN_EN` | RODA VIVA · TIRES & WHEELS | ROLL ON · TIRES & RIMS | |
| i18n/en/names.js `WSH_SIGN_EN` | ST. JOSEPH HARDWARE · GOLDEN SCREW · ONE-STOP HARDWARE | SÃO JOSÉ HARDWARE · THE GOLDEN BOLT · ONE & ONLY HARDWARE | |
| i18n/en/names.js `WSH_SIGN_EN` | GOOD PRICE MARKET · SUN MINI MART · NEIGHBORHOOD PRODUCE | FAIR PRICE MINI MART · SUNNY MINI MART · LOCAL PRODUCE | |
| i18n/en/names.js `LABEL_EN` · i18n/en/clues.js (`lanchonete`) · i18n/en/talk.js (exemplo) | Snack Bar / snack bar | Diner / diner | Igual ao letreiro. |
| i18n/en/names.js `LABEL_EN.Mercadinho` | Corner Store | Mini Mart | Retirada no prédio 36 (letreiro MINI MART). O REF genérico do Operário continua "corner store". |
| i18n/en/names.js `ITEM_EN` | Fried pastry · Sausage pizza · Collard greens | Pastel · Pepperoni pizza · Collards & farofa | |
| i18n/en/talk.js · logic.js (comentários) | Ms. Cida | Miss Cida | Só comentário; o código já usa Miss. |
| main.js STORY_STEPS[10] | Church presentation | Church reveal | |

## 11. Mais reinventados (para o dono revisar)

Os nomes que mais se afastaram do literal. Os exemplos dados pelo dono ("That's Not Going Anywhere", "Special Delivery: Another Van",
"THIS IT?") não entram aqui porque já foram aprovados.

| Português | English | O que preserva |
|---|---|---|
| Leite da vizinhança | The Milky Way | O leite e o "lá no fundo" do bairro (*way, way at the back*). |
| Lanches da Lanchonete | Off the Griddle | Os pedidos "saindo da chapa", que viram o nome. |
| Atravessando o trânsito | Jam Session | O engarrafamento (*jam*) e a música das buzinas que toca perto dele. |
| Cartas registradas | Signature Required | O que define a carta registrada: entregar em mãos. |
| As gêmeas | Double Trouble | As casas gêmeas e a confusão de lado do canal. |
| Sopa de inverno | Soup Weather | O frio gostoso de dia de sopa. |
| Caixotes de madeira | Crate Expectations | O caixote (*crate*), com um trocadilho literário. |
| Carga toda remendada | Mostly Tape | O exagero de fita: é mais fita que caixa. |
| Rolo de fita | On a Roll | O rolo de fita literal + "estar embalado". |
| Equipamento científico | Handle with Science | O aviso de embalagem + a ciência. |
| Entrega medieval | Ye Olde Delivery | A época, com humor. |
| Entrega de brinquedos | Bear Hug | O ursinho enorme espremido entre as caixas. |
| Eletrodoméstico | Chill Ride | A geladeira deitada no teto. |
| Caixinhas desenhadas | Think Inside the Box | As caixinhas da estampa. |
| Sem ajuda | Look Ma, No Hints | O orgulho de fazer sem a dica. |
| Dois desvios | There and Back Again | Ida e volta por caminhos diferentes. |
| Confundi as cores | Red, Blue, Who Knew? | A desculpa em primeira pessoa de quem trocou vermelho e azul. |
| Casa ou prédio? | Close Enough | O erro de propósito, dito com cara de paisagem. |
| Marcha à ré | Moonwalk | Andar para trás de propósito (e com estilo). |
| Encostas | Terraces | O bairro em patamares, sem repetir "hill" do Morro. |
| JÁ VOU (plaquinha) | ON IT! | "Já estou indo", com o mesmo tamanho da placa. |
