// MENU (botão no canto inferior esquerdo ou tecla Esc): pausa a partida e mostra as opções do Modo Livre. A escolha fica salva no navegador.
// Também troca o idioma (PT/EN) sem sair da partida (i18n.js; o painel se redesenha na hora).
import { L, getLang, setLang, onLang } from './i18n.js';
const CSS = `
.menu-btn { position: absolute; left: clamp(10px, 1.4vw, 20px); bottom: clamp(10px, 1.6vh, 20px); z-index: 3;
  padding: .6em 1.4em; border: 3px solid #fff; border-radius: 999px; background: #3a2a1a; color: #fff3d6;
  font: 700 clamp(13px, 1.05vw, 17px) "Trebuchet MS","Segoe UI",system-ui,sans-serif; letter-spacing: .08em;
  box-shadow: 0 4px 0 #1d140c, 0 8px 18px rgba(0,0,0,.28); cursor: pointer; user-select: none; }
.menu-btn:hover { filter: brightness(1.15); }
.menu-panel { position: absolute; left: clamp(10px, 1.4vw, 20px); bottom: calc(clamp(10px, 1.6vh, 20px) + 3.6em); z-index: 4;
  width: min(400px, calc(100% - 2 * clamp(10px, 1.4vw, 20px))); padding: 14px 18px 16px; border-radius: 16px; background: #fff3d6; border: 4px solid #ff7a1a; color: #3a2a1a;
  font: 15px "Trebuchet MS","Segoe UI",system-ui,sans-serif; box-shadow: 0 5px 0 rgba(168,72,11,.3), 0 12px 30px rgba(0,0,0,.3); display: none;
  max-height: calc(100% - 2 * clamp(10px, 1.6vh, 20px) - 3.8em); overflow-y: auto; box-sizing: border-box; }   /* telas baixas/estreitas: rola em vez de ser cortado */
body.title-on .menu-panel { display: none; }
body.on-map .menu-btn, body.on-map .menu-panel { visibility: hidden; }
.menu-panel.open { display: block; }
.menu-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 10px; }
.menu-panel h3 { margin: 0; font-size: 19px; font-weight: 900; color: #e8661a; letter-spacing: .08em; }
.menu-go { padding: .4em 1.05em; border: 3px solid #fff3d6; border-radius: 999px; background: #ff7a1a; color: #fff; cursor: pointer;
  font: 800 14px "Trebuchet MS","Segoe UI",system-ui,sans-serif; box-shadow: 0 0 0 2px #ff7a1a, 0 3px 0 #a8480b; white-space: nowrap; }
.menu-go:hover { filter: brightness(1.08); }
.menu-sec { margin: 4px 0 2px; font-size: 12px; font-weight: 900; letter-spacing: .1em; color: #8a5a2e; text-transform: uppercase; }
.menu-sec small { font-weight: 700; letter-spacing: .02em; text-transform: none; color: #a88b66; }
.menu-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; cursor: pointer; user-select: none; padding: 6px 0; font-weight: 700; }
.menu-sw { width: 46px; height: 26px; border-radius: 13px; background: #b9ae98; position: relative; flex: none; transition: background .15s; }
.menu-sw::after { content: ""; position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: left .15s; }
.menu-row.on .menu-sw { background: #e3262e; }
.menu-row.on .menu-sw::after { left: 23px; }
.menu-fx { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 10px; padding: 2px 0 8px 14px; font-size: 14px; color: #6a5a40; }
.menu-fx .seg { display: flex; flex-wrap: wrap; border: 2px solid #3a2a1a; border-radius: 12px; overflow: hidden; flex: 1 1 220px; }
.menu-fx .seg span { flex: 1 1 auto; text-align: center; padding: 4px 10px; cursor: pointer; user-select: none; font-weight: 700; font-size: 13px; color: #3a2a1a; background: #fff; }
.menu-fx .seg span:hover { background: #ffe9c6; }
.menu-fx .seg span.on { background: #e3262e; color: #fff; }
.menu-fx.off { opacity: .45; }
.menu-keys { display: flex; flex-wrap: wrap; gap: 5px 12px; margin-top: 10px; padding-top: 10px; border-top: 2px dashed #e6cc98; font-size: 13px; color: #7a6446; line-height: 1.5; }
.menu-keys span { white-space: nowrap; }
body.touch-on .menu-keys { display: none; }   /* toque: não há teclado */
/* celular em pé: os créditos da música ficam logo acima do MENU — o painel abre acima deles (sem cobrir nem ser coberto) */
@media (max-width: 560px) { .menu-panel { bottom: calc(clamp(10px, 1.6vh, 20px) + 3.6em + 50px); max-height: calc(100% - 2 * clamp(10px, 1.6vh, 20px) - 3.8em - 50px); } }
.menu-lang { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 10px; padding-top: 10px; border-top: 2px dashed #e6cc98; font-size: 13px; font-weight: 700; color: #6a5a40; }
.menu-lang .seg { display: flex; border: 2px solid #3a2a1a; border-radius: 12px; overflow: hidden; }
.menu-lang .seg span { padding: 4px 12px; cursor: pointer; user-select: none; font-weight: 800; font-size: 13px; color: #3a2a1a; background: #fff; }
.menu-lang .seg span.on { background: #ff7a1a; color: #fff; }
.menu-keys kbd { display: inline-grid; place-items: center; min-width: 1.55em; height: 1.55em; padding: 0 .3em; margin-right: .3em; border-radius: .36em;
  background: #f1dcb0; color: #6b4a26; box-shadow: inset 0 -.14em 0 rgba(150,104,52,.32); font: 800 .85em "Trebuchet MS","Segoe UI",system-ui,sans-serif; }
`;

export function createMenu(stageEl) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  let explodeWrong = true, unstoppable = false, wrongFx = 'boom';   // wrongFx: 'boom' (explosão) | 'laser' (laser orbital) | 'ursa' (Ursa Menor) | 'solar' (Sistema Solar) | 'reality' (Devolução da Realidade)
  try { const v = localStorage.getItem('adress.wrongFx'); if (v === 'laser' || v === 'ursa' || v === 'solar' || v === 'reality') wrongFx = v; } catch (e) { /* ignora */ }
  try { unstoppable = localStorage.getItem('adress.unstoppable') === '1'; } catch (e) { /* ignora */ }
  try { const v = localStorage.getItem('adress.explodeWrong'); if (v !== null) explodeWrong = v === '1'; } catch (e) { /* ignora */ }

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'menu-btn'; btn.tabIndex = -1; btn.textContent = 'MENU';
  const panel = document.createElement('div');
  panel.className = 'menu-panel';
  // pausa: a partida espera enquanto o painel está aberto (main.js); as opções valem só no Modo Livre (na Carreira não há destruição)
  const html = () => `<div class="menu-head"><h3>${L('PAUSA', 'PAUSED')}</h3><button type="button" class="menu-go" tabindex="-1">${L('Continuar ▸', 'Resume ▸')}</button></div>
    <div class="menu-sec">${L('Opções', 'Options')} <small>${L('— só no Modo Livre', '— Free Play only')}</small></div>
    <div class="menu-row" data-opt="explode"><span>${L('Casa explode na entrega errada', 'Wrong delivery blows up the house')}</span><span class="menu-sw"></span></div>
    <div class="menu-fx"><span>${L('Efeito', 'Effect')}</span><span class="seg"><span data-fx="boom">${L('Explosão', 'Explosion')}</span><span data-fx="laser">${L('Laser orbital', 'Orbital Laser')}</span><span data-fx="ursa">${L('Ursa Menor', 'Little Dipper')}</span><span data-fx="solar">${L('Sistema Solar', 'Solar System')}</span><span data-fx="reality">${L('Devolução da Realidade', 'Return to Sender: Reality')}</span></span></div>
    <div class="menu-row" data-opt="ghost"><span>${L('Van imparável (atravessa e destrói tudo)', 'Unstoppable van (plows through everything)')}</span><span class="menu-sw"></span></div>
    <div class="menu-lang"><span>Idioma / Language</span><span class="seg"><span data-lang="pt" lang="pt-BR">Português</span><span data-lang="en" lang="en">English</span></span></div>
    <div class="menu-keys"><span><kbd>F</kbd>${L('míssil (Livre)', 'missile (Free Play)')}</span><span><kbd>H</kbd>${L('helicóptero (Livre)', 'helicopter (Free Play)')}</span><span><kbd>T</kbd>${L('dica', 'hint')}</span><span><kbd>C</kbd>${L('câmera', 'camera')}</span><span><kbd>M</kbd>${L('missões (Carreira)', 'missions (Career)')}</span><span><kbd>Esc</kbd>${L('continuar', 'resume')}</span></div>`;
  panel.innerHTML = html();
  const paint = () => {
    panel.querySelector('[data-opt="explode"]').classList.toggle('on', explodeWrong);
    panel.querySelector('[data-opt="ghost"]').classList.toggle('on', unstoppable);
    panel.querySelector('.menu-fx').classList.toggle('off', !explodeWrong);
    panel.querySelectorAll('[data-fx]').forEach(b => b.classList.toggle('on', b.dataset.fx === wrongFx));
    panel.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === getLang()));
  };
  // cliques por delegação (o painel é redesenhado na troca de idioma)
  panel.addEventListener('click', e => {
    const fx = e.target.closest('[data-fx]'), opt = e.target.closest('[data-opt]'), lg = e.target.closest('[data-lang]');
    if (e.target.closest('.menu-go')) { panel.classList.remove('open'); return; }   // Continuar: fecha a pausa
    if (fx) { wrongFx = fx.dataset.fx; paint(); try { localStorage.setItem('adress.wrongFx', wrongFx); } catch (e2) { /* ignora */ } return; }
    if (lg) { setLang(lg.dataset.lang); return; }
    if (opt && opt.dataset.opt === 'ghost') { unstoppable = !unstoppable; paint(); try { localStorage.setItem('adress.unstoppable', unstoppable ? '1' : '0'); } catch (e2) { /* ignora */ } return; }
    if (opt && opt.dataset.opt === 'explode') { explodeWrong = !explodeWrong; paint(); try { localStorage.setItem('adress.explodeWrong', explodeWrong ? '1' : '0'); } catch (e2) { /* ignora */ } }
  });
  onLang(() => { panel.innerHTML = html(); paint(); });
  paint();

  let canOpen = () => true;                                         // (main.js: só durante a partida)
  const toggle = () => { if (document.body.classList.contains('extra-on') || (!panel.classList.contains('open') && !canOpen())) { panel.classList.remove('open'); return; } panel.classList.toggle('open'); };   // nos níveis extras o MENU não existe
  for (const el of [btn, panel]) el.addEventListener('mousedown', e => e.preventDefault()); // não rouba o foco do teclado
  btn.addEventListener('click', () => { btn.blur(); toggle(); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && !e.repeat) toggle(); });   // (segurar Esc não fica abrindo e fechando)
  stageEl.appendChild(btn);
  stageEl.appendChild(panel);

  return { setGate(fn) { canOpen = fn; }, close() { panel.classList.remove('open'); }, get isOpen() { return panel.classList.contains('open'); }, get explodeWrong() { return explodeWrong; }, get unstoppable() { return unstoppable; }, get wrongFx() { return wrongFx; } };
}
