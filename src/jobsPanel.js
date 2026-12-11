// Carreira, Bairros 1–12: PAINEL DE SERVIÇOS (E perto de um bairro aberto no mapa). Mostra o cargo, a carteira e os
// serviços do bairro (nome, descrição, pedidos do lote com ícones, frete e estado); o jogador escolhe um e a partida começa.
// Teclado: ↑↓ (ou W/S, ←→/A/D) escolhem, E/Enter/Espaço aceitam, Esc volta. Mouse/toque: toque seleciona, "Aceitar" começa.
// Com o painel aberto nenhuma tecla chega ao jogo (o mapa fica parado atrás).
// IDIOMAS: tudo é desenhado no idioma atual (L/tx) e o painel se redesenha na troca (onLang), no mesmo bairro, com o mesmo
// serviço selecionado e a mesma rolagem; os ouvintes ficam nos elementos fixos (lista por delegação), nada é recriado.
import { JOBS, CARGO, ROLE_NAME, vehicleFor, vehicleWordIn, isJobLevel, formatMoney, formatCoins, coinWord, itemName, JOB_LAST } from './jobs.js';
import { LEVEL_NAMES } from './missions.js';
import { L, tx, onLang } from './i18n.js';
import { hoodTitle, hoodLabel } from './hoodNames.js';

const ORANGE = '#ff7a1a';
const CSS = `
.jobs { position: fixed; inset: 0; z-index: 25; display: none; align-items: center; justify-content: center;
  backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); background: rgba(27,36,24,.32);
  font-family: "Trebuchet MS","Segoe UI",system-ui,sans-serif; color: #3a2a1a; user-select: none; }
.jobs.open { display: flex; }
.jobs-panel { position: relative; width: min(980px, 92vw); max-height: 92vh; box-sizing: border-box; display: flex; flex-direction: column;
  gap: clamp(8px, 1.4vh, 14px); padding: clamp(14px, 2.2vh, 24px) clamp(16px, 2.2vw, 30px);
  background: #fff3d6; border: 4px solid ${ORANGE}; border-radius: 22px; box-shadow: 0 8px 0 rgba(168,72,11,.3), 0 18px 50px rgba(0,0,0,.35);
  animation: jobsIn .22s ease-out; }
@keyframes jobsIn { from { transform: translateY(14px) scale(.98); opacity: 0; } to { transform: none; opacity: 1; } }
/* cabeçalho: marca do cargo, bairro, carteira */
.jobs-head { display: flex; align-items: center; gap: clamp(10px, 1.4vw, 18px); }
.jobs-brand { flex: none; display: flex; align-items: center; gap: .45em; padding: .38em .85em .38em .5em; border-radius: 14px;
  font-weight: 900; font-size: clamp(15px, 1.35vw, 20px); letter-spacing: .01em; white-space: nowrap; box-shadow: 0 3px 0 rgba(0,0,0,.18); }
.jobs-brand svg { width: 1.9em; height: 1.9em; flex: none; }
.jobs-brand.bike { background: ${ORANGE}; color: #fff8ea; }
.jobs-brand.moto { background: #e8431e; color: #fff3d6; font-style: italic; }
.jobs-brand.van { background: #f2c21b; color: #1f4e8c; }
.jobs-titles { flex: 1; min-width: 0; }
.jobs-title { font-weight: 900; font-size: clamp(20px, 2.1vw, 32px); letter-spacing: .05em; color: #e8661a; line-height: 1.1; }
.jobs-role { margin-top: .15em; font-weight: 700; font-size: clamp(13px, 1.15vw, 17px); color: #6b5a40; }
.jobs-wallet { flex: none; display: flex; flex-direction: column; align-items: flex-end; padding: .35em .95em; border-radius: 14px;
  background: #3a2a1a; color: #fff3d6; box-shadow: 0 3px 0 #1d140c; }
.jobs-wallet span { font-size: clamp(10px, .85vw, 12px); font-weight: 800; letter-spacing: .12em; opacity: .8; }
.jobs-wallet b { font-size: clamp(18px, 1.7vw, 26px); font-weight: 900; color: #ffd45c; line-height: 1.1; white-space: nowrap; }
.jobs-wallet b small { font-size: .58em; font-weight: 800; letter-spacing: .03em; color: #ffe9b0; }
/* objetivo do bairro */
.jobs-goal { display: flex; align-items: center; gap: .7em; padding: .5em .9em; border-radius: 12px; background: #ffe7bf;
  font-weight: 700; font-size: clamp(13px, 1.15vw, 17px); color: #5a3c1e; }
.jobs-goal.done { background: #d8efd9; color: #22643a; }
.jobs-dots { flex: none; display: flex; gap: 5px; }
.jobs-dots i { width: 13px; height: 13px; border-radius: 50%; background: #fff8ea; border: 2px solid #d9a35a; box-sizing: border-box; }
.jobs-dots i.on { background: #3c9d55; border-color: #2e8048; }
.jobs-dots i.sp { border-radius: 3px; transform: rotate(45deg) scale(.92); }
.jobs-dots i.sp.on { background: #f2b01b; border-color: #b67a00; }
/* lista de serviços */
.jobs-list { flex: 1 1 auto; min-height: 0; overflow: auto; display: grid; gap: clamp(7px, 1.1vh, 12px); padding: 7px; margin: -7px;
  overscroll-behavior: contain; }
.job-card { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: clamp(10px, 1.2vw, 16px);
  width: 100%; box-sizing: border-box; padding: clamp(9px, 1.3vh, 14px) clamp(12px, 1.3vw, 18px); text-align: left; cursor: pointer;
  background: #fffaf0; border: 3px solid #ecd3a3; border-radius: 16px; color: inherit; font: inherit;
  box-shadow: 0 3px 0 rgba(168,120,60,.22); transition: transform .12s, border-color .12s, box-shadow .12s; }
.job-card:hover { transform: translateY(-1px); }
.job-card.sel { border-color: ${ORANGE}; box-shadow: 0 0 0 3px rgba(255,122,26,.28), 0 6px 16px rgba(0,0,0,.16); z-index: 1; }
.job-ico { position: relative; width: clamp(42px, 3.8vw, 58px); height: clamp(42px, 3.8vw, 58px); border-radius: 14px; display: grid; place-items: center;
  font-size: clamp(22px, 2.1vw, 32px); background: #ffe2b8; box-shadow: inset 0 -3px 0 rgba(0,0,0,.08); }
.job-name { font-weight: 900; font-size: clamp(16px, 1.5vw, 22px); line-height: 1.15; }
.job-desc { margin-top: .2em; font-weight: 400; font-size: clamp(13px, 1.08vw, 16px); color: #6b5a40; line-height: 1.3; }
.job-meta { display: flex; flex-wrap: wrap; gap: 5px 6px; margin-top: .45em; }
.job-chip { display: inline-flex; align-items: center; gap: .3em; padding: .16em .6em; border-radius: 999px; background: #fff; border: 2px solid #ecd3a3;
  font-weight: 700; font-size: clamp(12px, .98vw, 14px); color: #5a3c1e; white-space: nowrap; }
.job-chip.where { background: #fff3d6; border-style: dashed; }
.job-chip.lotn { background: #e8431e; border-color: #e8431e; color: #fff3d6; }
.job-state { margin-top: .4em; font-weight: 800; font-size: clamp(12px, 1vw, 14px); }
.job-fee { display: flex; flex-direction: column; align-items: center; min-width: 4.6em; padding: .3em .6em; border-radius: 12px; background: #fff3d6; border: 2px solid #ecd3a3; }
.job-fee small { font-size: clamp(9px, .8vw, 11px); font-weight: 800; letter-spacing: .14em; color: #8a6a44; }
.job-fee b { font-size: clamp(17px, 1.6vw, 24px); font-weight: 900; color: #2e8048; white-space: nowrap; line-height: 1.1; }
.job-fee small.u { letter-spacing: .04em; font-weight: 700; }
/* estados */
.job-card.done .job-state { color: #2e8048; }
.job-card.done .job-ico::after { content: '✔'; position: absolute; top: -7px; right: -7px; width: 20px; height: 20px; border-radius: 50%;
  display: grid; place-items: center; background: #3c9d55; color: #fff; font-size: 12px; font-weight: 900; border: 2px solid #fffaf0; }
.job-card.locked { cursor: not-allowed; background: #efe9dc; border-style: dashed; border-color: #cbbfa6; box-shadow: none; }
.job-card.locked .job-ico { filter: grayscale(1); opacity: .55; }
.job-card.locked .job-name, .job-card.locked .job-desc, .job-card.locked .job-meta { opacity: .62; }
.job-card.locked .job-fee b { color: #8a8070; }
.job-card.locked .job-state { color: #8a5a20; }
.job-card.locked.sel { border-color: #b9a98a; box-shadow: 0 0 0 3px rgba(150,130,100,.25); }
.job-card.special:not(.locked) { background: linear-gradient(100deg, #fff6dc 0%, #fffaf0 55%); border-color: #f2b01b; }
.job-card.special:not(.locked).sel { border-color: ${ORANGE}; }
.job-card.special .job-ico { background: #ffd45c; }
.job-tag { display: inline-block; margin-left: .45em; padding: .1em .55em; border-radius: 999px; background: #f2b01b; color: #3a2a1a; font-size: .58em;
  font-weight: 900; letter-spacing: .08em; vertical-align: .22em; }
.job-card.locked .job-tag { background: #cbbfa6; }
.job-card.shake { animation: jobShake .35s; }
@keyframes jobShake { 20%, 60% { transform: translateX(-7px); } 40%, 80% { transform: translateX(7px); } }
/* rodapé */
.jobs-foot { display: flex; align-items: center; gap: 12px; }
.jobs-note { flex: 1; min-width: 0; font-size: clamp(12px, 1vw, 14px); font-weight: 600; color: #8a6a44; }
.jobs-note .keys b { display: inline-block; min-width: 1.35em; text-align: center; color: #fff; background: ${ORANGE}; border-radius: 5px; padding: .02em .32em; margin: 0 .1em; font-weight: 900; }
.jobs-note .pay { display: block; margin-top: .15em; }
.jobs-note .sh { display: none; }
.jobs-btn { flex: none; padding: .5em 1.25em; border-radius: 999px; cursor: pointer; font: 900 clamp(14px, 1.25vw, 18px) "Trebuchet MS","Segoe UI",system-ui,sans-serif;
  border: 3px solid #fff; box-shadow: 0 4px 0 rgba(0,0,0,.25); white-space: nowrap; }
.jobs-back { background: #3a2a1a; color: #fff3d6; }
.jobs-go { background: ${ORANGE}; color: #fff; box-shadow: 0 4px 0 #a8480b; padding-left: 1.6em; padding-right: 1.6em; }
.jobs-go:disabled { background: #b9b3a9; box-shadow: 0 4px 0 #8c867c; cursor: not-allowed; }
.jobs-btn:not(:disabled):hover { filter: brightness(1.08); }
body.jobs-on .cmap-prompt, body.jobs-on .cmap-wallet { visibility: hidden; }
body.jobs-on .back-btn { display: none !important; }   /* o painel tem o próprio Voltar (o fixo cobria a marca no celular) */
.job-chip .sh { display: none; }
body.touch-on .jobs-note .keys { display: none; }
body.touch-on .jobs-btn { min-height: 44px; }
/* celular em pé */
@media (max-width: 600px) {
  .jobs-panel { width: calc(100vw - 16px); max-height: calc(100vh - 16px); max-height: calc(100dvh - 16px); padding: 12px 12px 12px; border-radius: 18px; gap: 9px; }
  .jobs-head { flex-wrap: wrap; gap: 8px 10px; }
  .jobs-titles { order: 3; flex: 1 0 100%; }
  .jobs-brand { font-size: 14px; }
  .jobs-wallet { margin-left: auto; padding: .25em .8em; }
  .jobs-wallet b { font-size: 19px; }
  .jobs-title { font-size: 20px; }
  .jobs-role { font-size: 13px; }
  .jobs-goal { font-size: 13px; padding: .45em .7em; }
  .job-card { grid-template-columns: auto minmax(0, 1fr) auto; gap: 8px; padding: 9px 10px; align-items: start; }
  .job-ico { width: 38px; height: 38px; font-size: 20px; border-radius: 11px; }
  .job-fee { padding: .12em .45em; min-width: 0; }
  .job-fee small { font-size: 9px; letter-spacing: .1em; }
  .job-name { font-size: 15.5px; }
  .job-desc { font-size: 12.5px; }
  .job-meta { gap: 4px; margin-top: .35em; }
  .job-chip { font-size: 11.5px; padding: .1em .5em; }
  .job-chip .lg, .jobs-note .lg { display: none; }
  .job-chip .sh, .jobs-note .sh { display: inline; }
  .job-state { font-size: 12px; margin-top: .3em; }
  .job-fee b { font-size: 15px; }
  .jobs-foot { flex-wrap: wrap; gap: 8px; }
  .jobs-note { flex: 1 0 100%; font-size: 12px; }
  .jobs-btn { flex: 1; font-size: 15px; }
  .jobs-go { flex: 2; }
}
/* tela baixa (celular deitado): 2 colunas, tudo mais compacto */
@media (max-height: 520px) {
  .jobs-panel { width: min(980px, calc(100vw - 20px)); max-height: calc(100vh - 12px); max-height: calc(100dvh - 12px); padding: 8px 14px; gap: 6px; border-width: 3px; border-radius: 16px; }
  .jobs-head { gap: 10px; }
  .jobs-titles { order: 0; flex: 1; }
  .jobs-brand { font-size: 13px; padding: .25em .7em .25em .4em; }
  .jobs-title { font-size: 18px; }
  .jobs-role { display: none; }                    /* (a marca já diz o cargo) */
  .jobs-wallet { padding: .15em .75em; }
  .jobs-wallet b { font-size: 17px; }
  .jobs-goal { font-size: 12px; padding: .26em .7em; }
  .jobs-list { grid-template-columns: 1fr 1fr; gap: 6px; }
  .job-card { grid-template-columns: auto minmax(0, 1fr) auto; gap: 8px; padding: 5px 9px; border-radius: 13px; align-items: start; }
  .job-ico { width: 34px; height: 34px; font-size: 18px; border-radius: 10px; }
  .job-fee { grid-column: auto; flex-direction: column; align-items: center; padding: .15em .4em; min-width: 3.6em; }
  .job-fee b { font-size: 15px; }
  .job-name { font-size: 14px; }
  .job-desc { font-size: 12px; display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
  .job-meta { margin-top: .3em; gap: 3px 4px; }
  .job-chip .lg, .jobs-note .lg { display: none; }
  .job-chip .sh, .jobs-note .sh { display: inline; }
  .job-chip { font-size: 11px; padding: .08em .45em; }
  .job-state { margin-top: .25em; font-size: 11px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }   /* (o objetivo no topo já explica) */
  .jobs-foot { flex-wrap: nowrap; }
  .jobs-note { flex: 1; font-size: 11px; }
  .jobs-btn { flex: none; font-size: 14px; padding: .35em 1em; min-height: 0; }
  .jobs-go { flex: none; }
}
@media (max-height: 520px) and (max-width: 600px) { .jobs-list { grid-template-columns: 1fr; } }
`;

// marcas (SVG embutido): entregador de bairro (bicicleta), BiteHop (raminho), Correio Ipê (flor de ipê)
const BRAND = {
  bike: { name: () => L('Entregas do bairro', 'Neighborhood Deliveries'), svg: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff8ea"/>
    <g fill="none" stroke="#c2570c" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="11.5" cy="24.5" r="6"/><circle cx="28.5" cy="24.5" r="6"/>
    <path d="M11.5 24.5 17 15h9l2.5 9.5M17 15l5 9.5h-10.5M24 11h4"/></g><path d="M23 10h7l-1.6 4.5h-4z" fill="#e8661a"/></svg>` },
  moto: { name: 'BiteHop', svg: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#fff3d6"/>
    <path d="M20 32c0-8 1-13 6-18" fill="none" stroke="#2e8048" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M26 14c-1-5 3-8 8-8 0 5-3 9-8 8z" fill="#3c9d55"/><path d="M21.5 22c-4.5-1-7-4.5-6.5-9 4 .5 7 3.5 6.5 9z" fill="#5bb86f"/>
    <circle cx="20" cy="32" r="2.4" fill="#e8431e"/></svg>` },
  van: { name: () => L('Correio Ipê', 'Ipê Post'), svg: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#1f4e8c"/>
    <g fill="#f2c21b">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="20" cy="11.5" rx="5.2" ry="7.5" transform="rotate(${a} 20 20)"/>`).join('')}</g>
    <circle cx="20" cy="20" r="3.6" fill="#b8860b"/></svg>` },
};
const VEH_ICON = { bike: '🚲', moto: '🛵', van: '🚐' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const TITLE = l => hoodTitle(l);                    // "BAIRRO 3" / "NEIGHBORHOOD 3" (o 10: "NÍVEL 10" / "LEVEL 10")

/** jobs = createJobs(); onPick(l, id): serviço aceito (o painel já fechou); onClose(): o jogador voltou sem escolher. */
export function createJobsPanel(jobs, { onPick = () => {}, onClose = () => {} } = {}) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const el = document.createElement('div');
  el.className = 'jobs';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<div class="jobs-panel">
      <div class="jobs-head"><div class="jobs-brand"></div><div class="jobs-titles"><div class="jobs-title"></div><div class="jobs-role"></div></div>
        <div class="jobs-wallet"><span></span><b></b></div></div>
      <div class="jobs-goal"></div>
      <div class="jobs-list"></div>
      <div class="jobs-foot"><div class="jobs-note"><span class="keys"></span>
          <span class="pay"><span class="lg"></span><span class="sh"></span></span></div>
        <button type="button" class="jobs-btn jobs-back"></button><button type="button" class="jobs-btn jobs-go"></button></div>
    </div>`;
  document.body.appendChild(el);
  const $ = s => el.querySelector(s);
  const brandEl = $('.jobs-brand'), titleEl = $('.jobs-title'), roleEl = $('.jobs-role'), walletEl = $('.jobs-wallet b');
  const goalEl = $('.jobs-goal'), listEl = $('.jobs-list'), backBtn = $('.jobs-back'), goBtn = $('.jobs-go');
  /** Textos fixos do painel (rótulos, rodapé, botão Voltar) no idioma atual. */
  function paintStatic() {
    el.setAttribute('aria-label', L('Serviços do bairro', 'Neighborhood jobs'));
    $('.jobs-wallet span').textContent = L('CARTEIRA', 'WALLET');
    $('.jobs-note .keys').innerHTML = L('<b>↑</b><b>↓</b> Escolher · <b>E</b> Aceitar · <b>Esc</b> Voltar', '<b>↑</b><b>↓</b> Choose · <b>E</b> Accept · <b>Esc</b> Back');
    $('.jobs-note .pay .lg').textContent = L('O frete é pago em moedas quando o serviço é concluído; quem sai no meio não recebe.', 'You get paid in coins when the job is done. Quit halfway and you get nothing.');
    $('.jobs-note .pay .sh').textContent = L('Frete pago ao concluir; quem sai no meio não recebe.', 'Paid on completion; quit halfway, get nothing.');
    backBtn.textContent = L('← Voltar', '← Back');
  }
  paintStatic();
  for (const b of [backBtn, goBtn]) { b.tabIndex = -1; b.addEventListener('mousedown', e => e.preventDefault()); }
  backBtn.addEventListener('click', () => cancel());
  goBtn.addEventListener('click', () => choose());
  el.addEventListener('mousedown', e => { if (e.target === el) e.preventDefault(); });
  el.addEventListener('click', e => { if (e.target === el) cancel(); });   // clique fora do painel = voltar

  let open = false, level = -1, entries = [], sel = 0, openedAt = 0;

  function cardHtml(e, i) {
    const j = e.job, cargo = CARGO[j.cargo] || CARGO.encomenda;
    const icon = j.icon || (j.kind === 'lot' && j.items ? j.items[0].icon : cargo.icon);
    const chips = [];
    if (j.kind === 'lot') {
      const nOrd = j.items.length;
      chips.push(`<span class="job-chip lotn">${nOrd === 1 ? L('1 pedido', '1 order') : L(`<span class="lg">Lote de </span>${nOrd} pedidos`, `<span class="lg">Batch of </span>${nOrd} orders`)}</span>`);
      const counts = new Map();
      for (const it of j.items) { const c = counts.get(it.n) || { it, n: 0 }; c.n++; counts.set(it.n, c); }
      for (const { it, n } of counts.values()) chips.push(`<span class="job-chip">${it.icon} ${esc(itemName(it))}${n > 1 ? ' ×' + n : ''}</span>`);
    } else chips.push(`<span class="job-chip">${cargo.icon} ${esc(tx(cargo.n))}</span>`);
    if (j.pickup) {
      const where = esc(tx(j.pickup.where || j.pickup.label || '')), label = esc(tx(j.pickup.label || ''));
      chips.push(`<span class="job-chip where">${j.pickup.foot ? '🚶' : '📍'} <span class="lg">${L(`Retirada ${j.pickup.foot ? 'a pé ' : ''}`, `Pickup ${j.pickup.foot ? 'on foot ' : ''}`)}${where}</span><span class="sh">${label}</span></span>`);
    }
    if (j.foot) chips.push(`<span class="job-chip where">🚶 ${L('<span class="lg">Última parte </span>a pé', '<span class="lg">Last stretch </span>on foot')}</span>`);
    const state = e.state === 'done' ? L('✔ Concluído — pode repetir', '✔ Done — you can replay it') : e.state === 'locked' ? '🔒 ' + esc(tx(e.reason)) : '';
    return `<button type="button" tabindex="-1" class="job-card ${e.state}${j.special ? ' special' : ''}${i === sel ? ' sel' : ''}" data-i="${i}">
      <div class="job-ico">${icon}</div>
      <div class="job-main"><div class="job-name">${esc(tx(j.name))}${j.special ? `<span class="job-tag">${L('★ ESPECIAL', '★ SPECIAL')}</span>` : ''}</div>
        <div class="job-desc">${esc(tx(j.desc))}</div><div class="job-meta">${chips.join('')}</div>
        ${state ? `<div class="job-state">${state}</div>` : ''}</div>
      <div class="job-fee" title="${esc(formatMoney(j.fee))}"><small>${L('FRETE', 'PAY')}</small><b>${formatCoins(j.fee)}</b><small class="u">${coinWord(j.fee)}</small></div>
    </button>`;
  }
  function goalHtml(l) {
    const p = jobs.progress(l), nx = l + 1 <= 23 ? nx9(l + 1) : '';
    let dots = '';
    if (p.special) dots = Array.from({ length: p.need }, (_, k) => `<i class="${k < Math.min(p.normals, p.need) ? 'on' : ''}"></i>`).join('') + `<i class="sp${p.specialDone ? ' on' : ''}"></i>`;
    else dots = JOBS[l].map(j => `<i class="${jobs.isDone(l, j.id) ? 'on' : ''}"></i>`).join('');
    let text;
    if (p.done) text = l === JOB_LAST ? L('✔ Bairro concluído! Os serviços podem ser repetidos.', '✔ Neighborhood complete! Jobs can be replayed.')
      : L(`✔ Bairro concluído — o ${nx} já está liberado. Os serviços podem ser repetidos.`, `✔ Neighborhood complete — ${nx} is already unlocked. Jobs can be replayed.`);
    else if (!p.special) text = L(`Conclua os 2 serviços, um depois do outro, para liberar o ${nx}.`, `Finish both jobs, one after the other, to unlock ${nx}.`);
    else if (p.normals < p.need) text = L(`Conclua 2 serviços diferentes para liberar o pedido especial (${p.normals}/2).`, `Finish 2 different jobs to unlock the special job (${p.normals}/2).`);
    else text = l === JOB_LAST ? L('Pedido especial liberado! Ele encerra o bairro.', 'Special job unlocked! It wraps up this neighborhood.')
      : L(`Pedido especial liberado! Ele encerra o bairro e libera o ${nx}.`, `Special job unlocked! It wraps up this neighborhood and unlocks ${nx}.`);
    goalEl.classList.toggle('done', p.done);
    return `<span class="jobs-dots">${dots}</span><span>${text}</span>`;
  }
  const nx9 = n => hoodLabel(n);                     // "Bairro N" / "Nível 10" · "Neighborhood N" / "Level 10" (n = índice)

  function render() {
    const l = level, kind = vehicleFor(l), B = BRAND[kind];
    brandEl.className = 'jobs-brand ' + kind;
    brandEl.innerHTML = B.svg + `<span>${esc(tx(B.name))}</span>`;
    titleEl.textContent = `${TITLE(l)}${LEVEL_NAMES[l] ? ' · ' + tx(LEVEL_NAMES[l]).toUpperCase() : ''}`;
    roleEl.textContent = `${VEH_ICON[kind]} ${tx(ROLE_NAME[kind])} · ${L('de', 'by')} ${vehicleWordIn(l)}`;
    walletEl.innerHTML = `${formatCoins(jobs.wallet)} <small>${coinWord(jobs.wallet)}</small>`;
    entries = jobs.list(l);
    if (sel >= entries.length) sel = 0;
    goalEl.innerHTML = goalHtml(l);
    const top = listEl.scrollTop;
    listEl.innerHTML = entries.map(cardHtml).join('');
    listEl.scrollTop = top;                            // (redesenho na troca de idioma/carteira: a lista fica onde estava)
    paintSel(false);
  }
  function paintSel(scroll = true) {
    listEl.querySelectorAll('.job-card').forEach((c, i) => c.classList.toggle('sel', i === sel));
    const e = entries[sel];
    goBtn.disabled = !e || e.state === 'locked';
    goBtn.textContent = !e ? L('Aceitar serviço', 'Accept job') : e.state === 'locked' ? L('🔒 Bloqueado', '🔒 Locked') : e.state === 'done' ? L('Repetir serviço', 'Replay job') : L('Aceitar serviço', 'Accept job');
    const c = listEl.children[sel];
    if (scroll && c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest' });
  }
  listEl.addEventListener('mousedown', e => e.preventDefault());   // não rouba o foco do teclado
  listEl.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('.job-card');
    if (!c) return;
    const i = +c.dataset.i;
    if (i === sel && e.detail >= 2) { choose(); return; }        // duplo clique aceita
    sel = i; paintSel();
    if (entries[i] && entries[i].state === 'locked') shake(c);
  });
  function shake(c) { c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); }
  function firstSel() {
    let k = entries.findIndex(e => e.state === 'open');            // o primeiro disponível ainda não concluído
    if (k < 0) k = entries.findIndex(e => e.state !== 'locked');
    return Math.max(0, k);
  }
  function close() {
    if (!open) return;
    open = false; el.classList.remove('open'); document.body.classList.remove('jobs-on');
  }
  function cancel() { if (!open) return; close(); onClose(); }
  /** Aceita o serviço selecionado (bloqueado: só sacode e mostra o motivo). */
  function choose() {
    if (!open) return false;
    const e = entries[sel];
    if (!e) return false;
    if (e.state === 'locked') { const c = listEl.children[sel]; if (c) shake(c); return false; }
    const l = level, id = e.job.id;
    close();
    onPick(l, id);
    return true;
  }
  function nav(dy) {
    if (!open || !dy || !entries.length) return;
    sel = (sel + (dy > 0 ? 1 : -1) + entries.length) % entries.length;
    paintSel();
  }
  // teclado: com o painel aberto, nenhuma tecla chega ao jogo (fase de captura)
  addEventListener('keydown', e => {
    if (!open || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.code;
    e.stopImmediatePropagation();
    if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(k)) { e.preventDefault(); nav(-1); }
    else if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(k)) { e.preventDefault(); nav(1); }
    else if (['KeyE', 'Enter', 'NumpadEnter', 'Space'].includes(k)) {
      e.preventDefault();
      if (!e.repeat && performance.now() - openedAt > 180) choose();   // (o E que abriu o painel, segurado, não aceita sozinho)
    } else if (k === 'Escape') { e.preventDefault(); cancel(); }
    else if (k === 'Tab') e.preventDefault();
  }, true);
  // (keyup passa: uma tecla segurada antes de abrir o painel precisa ser solta também para o jogo)
  // troca de idioma: textos fixos sempre; com o painel aberto, o mesmo bairro e o mesmo serviço selecionado no outro idioma
  onLang(() => { paintStatic(); if (open) render(); else paintSel(false); });

  return {
    /** Abre os serviços do bairro l (0..11). Devolve false se o bairro não tem serviços. */
    open(l) {
      if (!isJobLevel(l)) return false;
      level = l; entries = jobs.list(l); sel = firstSel();
      render();
      open = true; openedAt = performance.now();
      el.classList.add('open'); document.body.classList.add('jobs-on');
      listEl.scrollTop = 0; paintSel();
      return true;
    },
    close,
    get isOpen() { return open; },
    get level() { return level; },
    /** id do serviço selecionado. */
    get selected() { return entries[sel] ? entries[sel].job.id : null; },
    /** Seleciona pelo id (testes e toque). */
    select(id) { const k = entries.findIndex(e => e.job.id === id); if (k >= 0) { sel = k; paintSel(); } return k >= 0; },
    nav,
    choose,
    /** Redesenha (carteira/estados mudaram com o painel aberto). */
    refresh() { if (open) render(); },
  };
}
