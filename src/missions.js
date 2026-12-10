// Carreira: tela de MISSÕES de um bairro (tecla M perto da maquete no mapa).
// Quase a tela inteira; nas bordas aparece o mapa desfocado. 5 missões por bairro, cada uma com
// nome, descrição, barra de progresso (cinza → verde) e contagem; no canto, quantas das 5 foram concluídas.

import { JOB_LAST, vehicleWord } from './jobs.js';

// Missões por fase (nível). id liga a missão à regra em career.js; goal = quanto precisa para concluir.
// Fases sem missões definidas usam o modelo (sem id: não avançam ainda).
const PLACEHOLDER = () => Array.from({ length: 5 }, () => ({ id: null, name: 'MISSÃO', desc: 'Descrição breve da missão.', goal: 5 }));
export const LEVEL_NAMES = ['Raízes', 'Horizontes', 'Constância', 'Veredas', 'Ofício', 'Mirante', 'Altitude', 'Ápice', 'Encostas', 'Veneza', 'Travessia', 'Trilhos', 'Morro', 'Fluxo', 'Colheita', 'Nevasca', 'Jardins', 'Modernista', 'Penumbra', 'Lua', 'Operário', 'Bosque', 'Cachoeira', 'Medieval'];   // (mesmos nomes da seleção do Livre; antes 'Veneza' estava no 8, Encostas)
/** Bairro 18: espaço reservado para níveis futuros (não dá para jogar; não travam o desbloqueio do 20). */
export const RESERVED = [];   // (18 = Modernista, 21 = Operário, 22 = Bosque, 23 = Cachoeira; nenhum reservado agora)   // (o 17 é Jardins, o 19 é o Penumbra)
export const MISSIONS = [
  // Na Carreira, cumprir o objetivo só deixa a missão PENDENTE; ela é salva quando a mesma partida termina com a entrega
  // certa (career.js). Abandonar/reiniciar/fechar descarta o que foi cumprido naquela tentativa.
  [
    { id: 'firstDelivery', name: 'Primeira entrega', desc: 'Faça uma entrega em qualquer casa.', goal: 1 },
    { id: 'rightAddress', name: 'Endereço certo', desc: 'Conclua uma partida entregando na casa correta.', goal: 1 },
    { id: 'lap', name: 'Volta no bairro', desc: 'Contorne todo o bairro pelas ruas externas antes de concluir a partida.', goal: 1 },
    { id: 'wrongAddress', name: 'Endereço errado', desc: 'Faça uma entrega em uma casa diferente da indicada pela dica.', goal: 1 },
    { id: 'noRush', name: 'Sem pressa', desc: 'Passe 10 minutos na mesma partida.', goal: 1 },
  ],
  [
    { id: 'biggerHood', name: 'Bairro maior', desc: 'Conclua uma partida no Bairro 2.', goal: 1 },
    { id: 'plaza', name: 'Conheça a praça', desc: 'Saia da van e entre na praça central.', goal: 1 },
    { id: 'noHint', name: 'Sem ajuda', desc: 'Conclua uma partida sem usar o botão de dica.', goal: 1 },
    { id: 'fast', name: 'Entrega rápida', desc: 'Conclua uma partida em até 3 minutos.', goal: 1 },
    { id: 'noBump', name: 'Sem esbarrar', desc: 'Conclua uma partida sem bater em casas, árvores ou postes.', goal: 1 },
  ],
  [
    { id: 'twoDetours', name: 'Dois desvios', desc: 'Vá de um lado ao outro de uma barreira e retorne usando um caminho diferente.', goal: 1 },
    { id: 'stubborn', name: 'Barreira teimosa', desc: 'Bata três vezes na mesma barreira, afastando-se entre as batidas.', goal: 1 },
    { id: 'allBars', name: 'Teste de resistência', desc: 'Bata em todas as barreiras da partida.', goal: 1 },
    { id: 'offRoute', name: 'Fora da rota', desc: 'Faça entregas em duas casas diferentes, ambas fora das indicações das dicas.', goal: 1 },
    { id: 'careful', name: 'Cuidado com as barreiras', desc: 'Conclua uma partida sem bater em nenhuma barreira.', goal: 1 },
  ],
  [
    { id: 'fuelStop', name: 'Parada para abastecer', desc: 'Abasteça a van entre duas entregas.', goal: 1 },
    { id: 'reversePark', name: 'Estacione de ré', desc: 'Estacione diante de um prédio comercial, com a traseira voltada para a entrada, e desça da van.', goal: 1 },
    { id: 'reverse', name: 'Marcha à ré', desc: 'Percorra de ré uma rua inteira, de um cruzamento ao seguinte.', goal: 1 },
    { id: 'lookStop', name: 'Olhe antes de seguir', desc: 'Pare por 3 segundos antes de atravessar três cruzamentos diferentes.', goal: 1 },
    { id: 'quick', name: 'Entrega próxima', desc: 'Faça duas entregas consecutivas com até 45 segundos entre elas.', goal: 1 },
  ],
  [
    { id: 'twoStops', name: 'Duas paradas', desc: 'Abasteça entre entregas em dois momentos diferentes da mesma partida.', goal: 1 },
    { id: 'revTurn', name: 'Curva de ré', desc: 'Faça uma curva em um cruzamento dirigindo de ré.', goal: 1 },
    { id: 'uTurn', name: 'Meia-volta', desc: 'Faça um retorno de 180° em um cruzamento, sem usar a marcha à ré.', goal: 1 },
    { id: 'walkLap', name: 'Uma volta a pé', desc: 'Saia da van e contorne uma quadra inteira a pé antes de concluir a partida.', goal: 1 },
    { id: 'fiveLaps', name: 'Cinco voltas', desc: 'Dê cinco voltas completas ao redor da mesma quadra, na mesma partida.', goal: 1 },
  ],
  [
    { id: 'colors', name: 'Confundi as cores', desc: 'Ao receber uma dica que envolva um telhado vermelho, entregue em qualquer casa com um telhado azul, ou vice-versa.', goal: 1 },
    { id: 'tourist', name: 'Turista do bairro', desc: 'Passe pela mesma rua 5 vezes antes de concluir a partida.', goal: 1 },
    { id: 'houseOrBuilding', name: 'Casa ou prédio?', desc: 'Quando a dica indicar um prédio, entregue propositalmente em uma casa.', goal: 1 },
    { id: 'eight', name: 'Oito no asfalto', desc: 'Contorne duas quadras diagonalmente vizinhas, formando um oito com a van.', goal: 1 },
    { id: 'forgot', name: 'Esqueci uma coisa', desc: 'Após uma entrega falsa, volte à entrada do bairro antes de fazer outra entrega.', goal: 1 },
  ],
  [
    { id: 'wrongFountain', name: 'Fonte errada', desc: 'Quando a dica indicar uma casa com fonte pequena, entregue propositalmente em outra casa que também tenha uma fonte.', goal: 1 },
    { id: 'nextDoor', name: 'Não era aqui?', desc: 'Faça uma entrega em uma das 4 casas imediatamente ao lado daquela indicada pela dica.', goal: 1 },
    { id: 'stuck', name: 'Preso no trânsito', desc: 'Fique parado por 15 segundos atrás de um pequeno trânsito antes de pegar o desvio.', goal: 1 },
    { id: 'backOff', name: 'Melhor recuar', desc: 'Diante de um caminhão bloqueando a rua, recue até o cruzamento anterior sem virar a van.', goal: 1 },
    { id: 'noTouch', name: 'Sem encostar', desc: 'Conclua uma partida sem encostar nos carros dos pequenos trânsitos nem nos caminhões.', goal: 1 },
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
.mission.done .mission-name::after { content: '✔ concluída'; margin-left: .6em; padding: .1em .55em; border-radius: 999px; background: #3c9d55; color: #fff;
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
    set(on, label) {
      if (on !== shown) { shown = on; btn.classList.toggle('on', on); }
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
        <button type="button" class="missions-close">✕ Fechar (M)</button>
      </div>
      <div class="missions-list"></div>
    </div>`;
  document.body.appendChild(el);
  const title = el.querySelector('.missions-title'), count = el.querySelector('.missions-count'), list = el.querySelector('.missions-list');
  const closeBtn = el.querySelector('.missions-close');
  closeBtn.tabIndex = -1;
  closeBtn.addEventListener('mousedown', e => e.preventDefault());
  closeBtn.addEventListener('click', () => close());

  let open = false;
  // Bairros 1–6 da Carreira são jogados de bicicleta/moto (o serviço define o veículo): as descrições dizem o veículo certo
  const descFor = (i, d) => (i <= 5 ? d.replace(/Saia da van/g, 'Desça da van').replace(/\bvan\b/g, vehicleWord(i)) : d);
  function render(i) {
    const ms = MISSIONS[i], prog = store.progress[i];
    title.textContent = `MISSÕES · ${i === 9 ? 'NÍVEL' : 'BAIRRO'} ${i + 1}${LEVEL_NAMES[i] ? ' — ' + LEVEL_NAMES[i].toUpperCase() : ''}`;
    count.textContent = `${ms.filter((m, k) => prog[k] >= m.goal).length}/${ms.length}`;
    if (ms.every(m => !m.id)) {                                   // bairro ainda sem missões definidas (modelo vazio): explica em vez de mostrar 5 linhas genéricas
      // (Bairros 1–11: o próximo abre pelos serviços; do 12 em diante, só pelas missões; o último bairro não tem "próximo")
      const tail = i < JOB_LAST ? '. Enquanto isso, conclua os serviços deste bairro para liberar o próximo.' : i < MISSIONS.length - 1 ? '; até lá, o próximo bairro continua bloqueado.' : '.';
      list.innerHTML = '<div class="missions-none"><b>Missões em preparação</b>Este bairro ainda não tem missões. Elas serão adicionadas em breve' + tail + '</div>';
      return;
    }
    list.innerHTML = ms.map((m, k) => {
      const p = prog[k] || 0;
      const pct = Math.max(0, Math.min(100, p / m.goal * 100));
      const pend = p < m.goal && store.isPending && store.isPending(i, k);   // cumprida nesta partida: falta terminar com a entrega certa
      return `<div class="mission${p >= m.goal ? ' done' : ''}">
        <div class="mission-name">${m.name}</div>
        <div class="mission-desc">${descFor(i, m.desc)}</div>
        <div class="mission-row"><div class="mission-bar"><div class="mission-fill" style="width:${pct}%"></div></div>
        <div class="mission-num">${Math.min(p, m.goal)}/${m.goal}</div></div>
        ${pend ? '<div class="mission-pend">Pendente: conclua esta partida com a entrega certa para salvar.</div>' : ''}
      </div>`;
    }).join('');
  }
  function close() { open = false; el.classList.remove('open'); }
  addEventListener('keydown', e => { if (open && e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); close(); } }, true);   // Esc fecha a lista (e não abre o MENU por baixo)

  return {
    /** Abre as missões do bairro i (0..4). */
    open(i) { render(i); open = true; el.classList.add('open'); },
    close,
    get isOpen() { return open; },
  };
}
