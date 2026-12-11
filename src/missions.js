// Carreira: tela de MISSÕES de um bairro (tecla M perto da maquete no mapa).
// Quase a tela inteira; nas bordas aparece o mapa desfocado. 5 missões por bairro, cada uma com
// nome, descrição, barra de progresso (cinza → verde) e contagem; no canto, quantas das 5 foram concluídas.

// IDIOMAS: nomes e descrições das missões e os nomes dos bairros são loc(pt, en) (src/i18n.js) — quem exibe usa tx().
// Os ids nunca mudam (o progresso salvo é por posição/id). A tela de missões e o botão se redesenham na troca (onLang).
import { JOB_LAST, vehicleWord, vehicleWordEn } from './jobs.js';
import { loc, tx, L, onLang, getLang } from './i18n.js';
import { HOOD_EN, hoodTitle } from './hoodNames.js';

// Missões por fase (nível). id liga a missão à regra em career.js; goal = quanto precisa para concluir.
// Fases sem missões definidas usam o modelo (sem id: não avançam ainda).
const PLACEHOLDER = () => Array.from({ length: 5 }, () => ({ id: null, name: loc('MISSÃO', 'MISSION'), desc: loc('Descrição breve da missão.', 'Short mission description.'), goal: 5 }));
/** Nome de cada bairro (subtítulo), bilíngue: tx(LEVEL_NAMES[i]). O inglês é o de hoodNames.js (glossário, seção 2). */
export const LEVEL_NAMES = ['Raízes', 'Horizontes', 'Constância', 'Veredas', 'Ofício', 'Mirante', 'Altitude', 'Ápice', 'Encostas', 'Veneza', 'Travessia', 'Trilhos', 'Morro', 'Fluxo', 'Colheita', 'Nevasca', 'Jardins', 'Modernista', 'Penumbra', 'Lua', 'Operário', 'Bosque', 'Cachoeira', 'Medieval']   // (mesmos nomes da seleção do Livre; antes 'Veneza' estava no 8, Encostas)
  .map((pt, i) => loc(pt, HOOD_EN[i] || pt));
/** Bairro 18: espaço reservado para níveis futuros (não dá para jogar; não travam o desbloqueio do 20). */
export const RESERVED = [];   // (18 = Modernista, 21 = Operário, 22 = Bosque, 23 = Cachoeira; nenhum reservado agora)   // (o 17 é Jardins, o 19 é o Penumbra)
export const MISSIONS = [
  // Na Carreira, cumprir o objetivo só deixa a missão PENDENTE; ela é salva quando a mesma partida termina com a entrega
  // certa (career.js). Abandonar/reiniciar/fechar descarta o que foi cumprido naquela tentativa.
  [
    { id: 'firstDelivery', name: loc('Primeira entrega', 'First Knock'), desc: loc('Faça uma entrega em qualquer casa.', 'Make a delivery at any house.'), goal: 1 },
    { id: 'rightAddress', name: loc('Endereço certo', 'Right Address'), desc: loc('Conclua uma partida entregando na casa correta.', 'Finish a round by delivering to the right house.'), goal: 1 },
    { id: 'lap', name: loc('Volta no bairro', 'Around the Block'), desc: loc('Contorne todo o bairro pelas ruas externas antes de concluir a partida.', 'Circle the whole neighborhood on the outer streets before finishing the round.'), goal: 1 },
    { id: 'wrongAddress', name: loc('Endereço errado', 'Wrong Address'), desc: loc('Faça uma entrega em uma casa diferente da indicada pela dica.', 'Deliver to a house other than the one the clue points to.'), goal: 1 },
    { id: 'noRush', name: loc('Sem pressa', 'No Rush'), desc: loc('Passe 10 minutos na mesma partida.', 'Spend 10 minutes in the same round.'), goal: 1 },
  ],
  [
    { id: 'biggerHood', name: loc('Bairro maior', 'Moving Up'), desc: loc('Conclua uma partida no Bairro 2.', 'Finish a round in Neighborhood 2.'), goal: 1 },
    { id: 'plaza', name: loc('Conheça a praça', 'Plaza Stroll'), desc: loc('Saia da van e entre na praça central.', 'Get off your bike and walk into the central plaza.'), goal: 1 },
    { id: 'noHint', name: loc('Sem ajuda', 'Look Ma, No Hints'), desc: loc('Conclua uma partida sem usar o botão de dica.', 'Finish a round without using the hint button.'), goal: 1 },
    { id: 'fast', name: loc('Entrega rápida', 'Speedy Delivery'), desc: loc('Conclua uma partida em até 3 minutos.', 'Finish a round within 3 minutes.'), goal: 1 },
    { id: 'noBump', name: loc('Sem esbarrar', 'Not a Scratch'), desc: loc('Conclua uma partida sem bater em casas, árvores ou postes.', 'Finish a round without hitting houses, trees or lampposts.'), goal: 1 },
  ],
  [
    { id: 'twoDetours', name: loc('Dois desvios', 'There and Back Again'), desc: loc('Vá de um lado ao outro de uma barreira e retorne usando um caminho diferente.', 'Get from one side of a barrier to the other and come back a different way.'), goal: 1 },
    { id: 'stubborn', name: loc('Barreira teimosa', 'Hardheaded'), desc: loc('Bata três vezes na mesma barreira, afastando-se entre as batidas.', 'Bump the same barrier three times, backing off between bumps.'), goal: 1 },
    { id: 'allBars', name: loc('Teste de resistência', 'Stress Test'), desc: loc('Bata em todas as barreiras da partida.', 'Bump every barrier in the round.'), goal: 1 },
    { id: 'offRoute', name: loc('Fora da rota', 'Off the Beaten Path'), desc: loc('Faça entregas em duas casas diferentes, ambas fora das indicações das dicas.', 'Deliver to two different houses, neither one pointed out by the clues.'), goal: 1 },
    { id: 'careful', name: loc('Cuidado com as barreiras', 'Mind the Barriers'), desc: loc('Conclua uma partida sem bater em nenhuma barreira.', 'Finish a round without hitting a single barrier.'), goal: 1 },
  ],
  [
    { id: 'fuelStop', name: loc('Parada para abastecer', 'Pit Stop'), desc: loc('Abasteça a van entre duas entregas.', 'Refuel between two deliveries.'), goal: 1 },
    { id: 'reversePark', name: loc('Estacione de ré', 'Back It In'), desc: loc('Estacione diante de um prédio comercial, com a traseira voltada para a entrada, e desça da van.', 'Park in front of a commercial building with your rear facing the entrance, then get off.'), goal: 1 },
    { id: 'reverse', name: loc('Marcha à ré', 'Moonwalk'), desc: loc('Percorra de ré uma rua inteira, de um cruzamento ao seguinte.', 'Drive a whole street in reverse, from one intersection to the next.'), goal: 1 },
    { id: 'lookStop', name: loc('Olhe antes de seguir', 'Look Both Ways'), desc: loc('Pare por 3 segundos antes de atravessar três cruzamentos diferentes.', 'Stop for 3 seconds before crossing three different intersections.'), goal: 1 },
    { id: 'quick', name: loc('Entrega próxima', 'Back-to-Back'), desc: loc('Faça duas entregas consecutivas com até 45 segundos entre elas.', 'Make two deliveries in a row, no more than 45 seconds apart.'), goal: 1 },
  ],
  [
    { id: 'twoStops', name: loc('Duas paradas', 'Double Pit Stop'), desc: loc('Abasteça entre entregas em dois momentos diferentes da mesma partida.', 'Refuel between deliveries at two different points in the same round.'), goal: 1 },
    { id: 'revTurn', name: loc('Curva de ré', 'Reverse Turn'), desc: loc('Faça uma curva em um cruzamento dirigindo de ré.', 'Turn at an intersection while driving in reverse.'), goal: 1 },
    { id: 'uTurn', name: loc('Meia-volta', 'U-Turn'), desc: loc('Faça um retorno de 180° em um cruzamento, sem usar a marcha à ré.', 'Make a 180° turn at an intersection without reversing.'), goal: 1 },
    { id: 'walkLap', name: loc('Uma volta a pé', 'Stretch Your Legs'), desc: loc('Saia da van e contorne uma quadra inteira a pé antes de concluir a partida.', 'Get off and walk all the way around a block before finishing the round.'), goal: 1 },
    { id: 'fiveLaps', name: loc('Cinco voltas', 'Running in Circles'), desc: loc('Dê cinco voltas completas ao redor da mesma quadra, na mesma partida.', 'Drive five full laps around the same block in one round.'), goal: 1 },
  ],
  [
    { id: 'colors', name: loc('Confundi as cores', 'Red, Blue, Who Knew?'), desc: loc('Ao receber uma dica que envolva um telhado vermelho, entregue em qualquer casa com um telhado azul, ou vice-versa.', 'When the clue mentions a red roof, deliver to any house with a blue roof, or the other way around.'), goal: 1 },
    { id: 'tourist', name: loc('Turista do bairro', 'Local Tourist'), desc: loc('Passe pela mesma rua 5 vezes antes de concluir a partida.', 'Drive down the same street 5 times before finishing the round.'), goal: 1 },
    { id: 'houseOrBuilding', name: loc('Casa ou prédio?', 'Close Enough'), desc: loc('Quando a dica indicar um prédio, entregue propositalmente em uma casa.', 'When the clue points to a building, deliver to a house on purpose.'), goal: 1 },
    { id: 'eight', name: loc('Oito no asfalto', 'Figure Eight'), desc: loc('Contorne duas quadras diagonalmente vizinhas, formando um oito com a van.', 'Circle two diagonally neighboring blocks, drawing an eight.'), goal: 1 },
    { id: 'forgot', name: loc('Esqueci uma coisa', 'Wait, I Forgot Something'), desc: loc('Após uma entrega falsa, volte à entrada do bairro antes de fazer outra entrega.', 'After a wrong delivery, go back to the neighborhood entrance before making another one.'), goal: 1 },
  ],
  [
    { id: 'wrongFountain', name: loc('Fonte errada', 'Any Fountain Will Do'), desc: loc('Quando a dica indicar uma casa com fonte pequena, entregue propositalmente em outra casa que também tenha uma fonte.', 'When the clue points to a house with a small fountain, deliver on purpose to another house that has one too.'), goal: 1 },
    { id: 'nextDoor', name: loc('Não era aqui?', 'Must Be Next Door'), desc: loc('Faça uma entrega em uma das 4 casas imediatamente ao lado daquela indicada pela dica.', 'Deliver to one of the 4 houses right next to the one the clue points to.'), goal: 1 },
    { id: 'stuck', name: loc('Preso no trânsito', 'Stuck in Traffic'), desc: loc('Fique parado por 15 segundos atrás de um pequeno trânsito antes de pegar o desvio.', 'Sit still for 15 seconds behind a small traffic jam before taking the detour.'), goal: 1 },
    { id: 'backOff', name: loc('Melhor recuar', 'Better Back Up'), desc: loc('Diante de um caminhão bloqueando a rua, recue até o cruzamento anterior sem virar a van.', 'Facing a truck blocking the road, back up to the previous intersection without turning the van.'), goal: 1 },
    { id: 'noTouch', name: loc('Sem encostar', 'Keep Your Distance'), desc: loc('Conclua uma partida sem encostar nos carros dos pequenos trânsitos nem nos caminhões.', 'Finish a round without touching the cars in the small jams or the trucks.'), goal: 1 },
  ],
  PLACEHOLDER(),   // Bairro 8 (como o 7, em 8×8)
  PLACEHOLDER(),   // Bairro 9 (Encostas)
  PLACEHOLDER(),   // Nível 10 (Veneza)
  PLACEHOLDER(),   // Bairro 11 (Travessia)
  PLACEHOLDER(),   // Bairro 12 (Trilhos)
  PLACEHOLDER(),   // Bairro 13 (Morro)
  PLACEHOLDER(),   // Bairro 14 (Fluxo)
  PLACEHOLDER(),   // Bairro 15 (Colheita)
  PLACEHOLDER(),   // Bairro 16 (Nevasca)
  PLACEHOLDER(),   // Bairro 17 (Jardins)
  PLACEHOLDER(),   // Bairro 18 (Modernista)
  PLACEHOLDER(),   // Bairro 19 (Penumbra)
  PLACEHOLDER(),   // Bairro 20 (Lua)
  PLACEHOLDER(),   // Bairro 21 (Operário)
  PLACEHOLDER(),   // Bairro 22 (Bosque)
  PLACEHOLDER(),   // Bairro 23 (Cachoeira)
  PLACEHOLDER(),   // Bairro 24 (Medieval)
];

const CSS = `
.missions { position: fixed; inset: 0; z-index: 25; display: none;
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); background: rgba(27,36,24,.3);
  font-family: "Trebuchet MS","Segoe UI",system-ui,sans-serif; }
.missions.open { display: block; }
.missions-panel { position: absolute; inset: 6vh 6vw; display: flex; flex-direction: column; gap: clamp(10px, 1.6vh, 18px);
  padding: clamp(16px, 2.4vh, 28px) clamp(18px, 2.4vw, 36px); box-sizing: border-box; overflow: auto;
  background: #fff3d6; border: 4px solid #ff7a1a; border-radius: 22px; box-shadow: 0 8px 0 rgba(168,72,11,.3), 0 18px 50px rgba(0,0,0,.35); color: #3a2a1a; }
.missions-head { display: flex; align-items: center; gap: 14px; }
.missions-title { flex: 1; font-weight: 900; font-size: clamp(22px, 2.4vw, 36px); letter-spacing: .06em; color: #e8661a; }
.missions-count { padding: .35em .9em; border-radius: 999px; background: #ffe2b8; font-weight: 800; font-size: clamp(15px, 1.4vw, 21px); color: #5a3c1e; }
.missions-close { padding: .45em 1em; border: 3px solid #fff; border-radius: 999px; background: #3a2a1a; color: #fff3d6; cursor: pointer;
  font: 800 clamp(13px, 1.1vw, 16px) "Trebuchet MS","Segoe UI",system-ui,sans-serif; }
@media (max-width: 560px) { .missions-head { flex-wrap: wrap; } .missions-title { flex: 1 0 100%; font-size: 20px; } .missions-close { white-space: nowrap; } }
.missions-list { flex: 1; display: flex; flex-direction: column; justify-content: space-around; gap: clamp(8px, 1.4vh, 16px); }
.mission { display: flex; flex-direction: column; gap: 4px; }
.mission-name { font-weight: 900; font-size: clamp(18px, 1.8vw, 26px); }
.mission-desc { font-weight: 400; font-size: clamp(14px, 1.25vw, 18px); color: #6b5a40; }
.mission-row { display: flex; align-items: center; gap: 14px; margin-top: 4px; }
.mission-bar { flex: 1; height: clamp(14px, 1.8vh, 20px); border-radius: 999px; background: #bdb6a8; overflow: hidden; }
.mission-fill { height: 100%; width: 0%; background: #3c9d55; border-radius: 999px; }
.mission-num { min-width: 3.2em; text-align: right; font-weight: 800; font-size: clamp(14px, 1.25vw, 18px); color: #5a3c1e; }
.mission-pend { font-weight: 700; font-size: clamp(12px, 1.05vw, 15px); color: #c2570c; }
.missions-none { margin: auto; max-width: 34em; padding: 1.2em 1.4em; border: 3px dashed #e6cc98; border-radius: 16px; text-align: center;
  font-size: clamp(15px, 1.3vw, 19px); line-height: 1.5; color: #6b5a40; }
.missions-none b { display: block; margin-bottom: .35em; font-size: 1.2em; font-weight: 900; color: #3a2a1a; }
.mission.done .mission-name::after { content: attr(data-done); margin-left: .6em; padding: .1em .55em; border-radius: 999px; background: #3c9d55; color: #fff;
  font-size: .55em; font-weight: 800; letter-spacing: .04em; vertical-align: .25em; }
.mission.done .mission-num { color: #2e8048; }
/* tela baixa (celular deitado): painel maior e mais compacto, sem cortar a lista */
@media (max-height: 500px) {
  .missions-panel { inset: 3vh 3vw; padding: 12px 18px; gap: 8px; }
  .missions-title { font-size: 20px; }
  .missions-list { justify-content: flex-start; gap: 8px; }
  .mission { gap: 1px; }
  .mission-name { font-size: 16px; }
  .mission-desc { font-size: 13px; }
  .mission-row { margin-top: 2px; }
  .mission-bar { height: 10px; }
  .missions-list { justify-content: center; }
  .mission { display: grid; grid-template-columns: minmax(0, 1fr) minmax(130px, 30%); column-gap: 18px; align-items: center; }
  .mission-name, .mission-desc, .mission-pend { grid-column: 1; }
  .mission-row { grid-column: 2; grid-row: 1 / span 2; margin-top: 0; }
}
`;

/** Botão "MISSÕES (x/5)" no canto superior direito da área do jogo (fora da barra do topo). */
export function createMissionsButton(stageEl, onClick) {
  const style = document.createElement('style');
  style.textContent = `
.missions-btn { position: absolute; right: clamp(10px, 1.4vw, 20px); top: clamp(10px, 1.6vh, 18px); z-index: 3; display: none;
  padding: .5em 1.2em; border: 3px solid #fff; border-radius: 999px; background: #e8661a; color: #fff;
  font: 800 clamp(13px, 1.05vw, 17px) "Trebuchet MS","Segoe UI",system-ui,sans-serif; letter-spacing: .05em;
  box-shadow: 0 4px 0 #a8480b, 0 8px 18px rgba(0,0,0,.28); cursor: pointer; user-select: none; }
.missions-btn:hover { filter: brightness(1.08); }
.missions-btn.on { display: block; }`;
  document.head.appendChild(style);
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'missions-btn'; btn.tabIndex = -1;
  btn.addEventListener('mousedown', e => e.preventDefault());   // não rouba o foco do teclado
  btn.addEventListener('click', () => { btn.blur(); onClick(); });
  stageEl.appendChild(btn);
  let shown = false, text = '';
  return {
    /** label pode ser texto ou loc(...) (resolvido agora; o main.js chama a cada quadro, então a troca de idioma aparece na hora). */
    set(on, label) {
      if (on !== shown) { shown = on; btn.classList.toggle('on', on); }
      label = tx(label);
      if (on && label !== text) { text = label; btn.textContent = label; }
    },
  };
}

/** store: { progress[nível][missão] } (career.js). */
export function createMissions(store) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const el = document.createElement('div');
  el.className = 'missions';
  el.innerHTML = `
    <div class="missions-panel">
      <div class="missions-head">
        <div class="missions-title">MISSÕES</div>
        <div class="missions-count">0/5</div>
        <button type="button" class="missions-close"></button>
      </div>
      <div class="missions-list"></div>
    </div>`;
  document.body.appendChild(el);
  const title = el.querySelector('.missions-title'), count = el.querySelector('.missions-count'), list = el.querySelector('.missions-list');
  const closeBtn = el.querySelector('.missions-close');
  closeBtn.tabIndex = -1;
  closeBtn.addEventListener('mousedown', e => e.preventDefault());
  closeBtn.addEventListener('click', () => close());

  let open = false, shownLevel = -1;
  // Bairros 1–6 da Carreira são jogados de bicicleta/moto (o serviço define o veículo): as descrições dizem o veículo certo
  // (o inglês já vem escrito com o verbo certo — "Get off your bike" —; a troca só pega um "van" que sobrar)
  const descFor = (i, d) => {
    const s = tx(d);
    if (i > 5) return s;
    return getLang() === 'en' ? s.replace(/\bvan\b/g, vehicleWordEn(i)) : s.replace(/Saia da van/g, 'Desça da van').replace(/\bvan\b/g, vehicleWord(i));
  };
  const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  function render(i) {
    const ms = MISSIONS[i], prog = store.progress[i];
    shownLevel = i;
    closeBtn.textContent = L('✕ Fechar (M)', '✕ Close (M)');
    title.textContent = `${L('MISSÕES', 'MISSIONS')} · ${hoodTitle(i)}${LEVEL_NAMES[i] ? ' — ' + tx(LEVEL_NAMES[i]).toUpperCase() : ''}`;
    count.textContent = `${ms.filter((m, k) => prog[k] >= m.goal).length}/${ms.length}`;
    if (ms.every(m => !m.id)) {                                   // bairro ainda sem missões definidas (modelo vazio): explica em vez de mostrar 5 linhas genéricas
      // (Bairros 1–11: o próximo abre pelos serviços; do 12 em diante, só pelas missões; o último bairro não tem "próximo")
      const tail = i < JOB_LAST ? L('. Enquanto isso, conclua os serviços deste bairro para liberar o próximo.', ". In the meantime, finish this neighborhood's jobs to unlock the next one.")
        : i < MISSIONS.length - 1 ? L('; até lá, o próximo bairro continua bloqueado.', '; until then, the next neighborhood stays locked.') : '.';
      list.innerHTML = `<div class="missions-none"><b>${L('Missões em preparação', 'Missions on the way')}</b>${L('Este bairro ainda não tem missões. Elas serão adicionadas em breve', "This neighborhood has no missions yet. They'll be added soon")}${esc(tail)}</div>`;
      return;
    }
    list.innerHTML = ms.map((m, k) => {
      const p = prog[k] || 0;
      const pct = Math.max(0, Math.min(100, p / m.goal * 100));
      const pend = p < m.goal && store.isPending && store.isPending(i, k);   // cumprida nesta partida: falta terminar com a entrega certa
      return `<div class="mission${p >= m.goal ? ' done' : ''}">
        <div class="mission-name" data-done="${L('✔ concluída', '✔ done')}">${esc(tx(m.name))}</div>
        <div class="mission-desc">${esc(descFor(i, m.desc))}</div>
        <div class="mission-row"><div class="mission-bar"><div class="mission-fill" style="width:${pct}%"></div></div>
        <div class="mission-num">${Math.min(p, m.goal)}/${m.goal}</div></div>
        ${pend ? `<div class="mission-pend">${L('Pendente: conclua esta partida com a entrega certa para salvar.', 'Pending: finish this round with the right delivery to save it.')}</div>` : ''}
      </div>`;
    }).join('');
  }
  function close() { open = false; el.classList.remove('open'); }
  // troca de idioma com a lista aberta: redesenha o mesmo bairro, no mesmo ponto da rolagem
  onLang(() => {
    if (!open || shownLevel < 0) return;
    const panel = el.querySelector('.missions-panel'), top = panel.scrollTop;
    render(shownLevel);
    panel.scrollTop = top;
  });
  addEventListener('keydown', e => { if (open && e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); } }, true);   // Esc fecha a lista (e não abre o MENU por baixo)

  return {
    /** Abre as missões do bairro i (0..4). */
    open(i) { render(i); open = true; el.classList.add('open'); },
    close,
    get isOpen() { return open; },
  };
}
