// Caixa de diálogo no estilo Undertale/Deltarune (sem pixel art e sem retrato): o texto aparece aos poucos,
// uma fala por vez. A 1ª tecla completa a fala que está aparecendo; a seguinte passa para a próxima.
// Cada fala é uma lista de trechos: 'texto' ou { b: 'texto em negrito' } (o negrito aparece já durante a digitação)
// ou { p: segundos } (pausa no meio da fala: o texto já mostrado fica, nada é exibido).
// Modo automático (show(..., { auto: true })): não precisa apertar E; cada fala completa fica na tela um tempo de leitura
// proporcional ao tamanho e passa sozinha.
import { tx, onLang } from './i18n.js';
// Idiomas: show/note/warn aceitam as falas como loc(pt, en) (ou uma função do idioma). Cada fala/trecho também pode
// ser loc. A troca de idioma com a caixa aberta redesenha a MESMA fala (mesmo índice, mesmo progresso proporcional),
// sem chamar de novo onAdvance/cb: as duas versões têm sempre o mesmo número de falas.
const segOf = p => (p && typeof p === 'object' && 'b' in p ? { b: String(tx(p.b)) } : p && typeof p === 'object' && 'p' in p ? p : String(tx(p)));
const lineOf = l => [].concat(tx(l)).map(segOf);
const linesOf = ls => [].concat(tx(ls) || []).map(lineOf);
const CPS = 38;                               // letras por segundo
const READ = (n) => Math.min(7.5, 1.4 + n * 0.055);   // modo automático: tempo de leitura depois de completa (s)
const textLen = line => line.reduce((n, p) => n + (typeof p === 'string' ? p.length : p.b ? p.b.length : 0), 0);
// Cadência da digitação: depois de uma pontuação seguida de mais texto, a escrita respira um pouco (como quem fala),
// a menos que o roteiro já tenha uma pausa [...] logo ali. Vírgula: um instante; ponto: um pouco mais; reticências: mais.
const BEAT = { ',': 0.1, ';': 0.12, ':': 0.12, '.': 0.28, '!': 0.28, '?': 0.32, '…': 0.4 };
/** Pausas de uma fala: as do roteiro ({ p }, think = true) e as da pontuação (k = fator; 0 desliga), em ordem. */
function linePauses(line, k = 1) {
  let full = '', at = 0; const out = [];
  for (const p of line) {
    if (typeof p === 'string' || p.b) { const s = typeof p === 'string' ? p : p.b; full += s; at += s.length; }
    else if (p && p.p) out.push({ at, d: p.p, think: true });
  }
  if (k > 0) for (let i = 0; i < full.length - 2; i++) {
    let d = BEAT[full[i]]; if (!d || full[i + 1] !== ' ') continue;
    if (full[i] === '.' && full[i - 1] === '.' && full[i - 2] === '.') d = BEAT['…'];             // "..." = reticências
    if (out.some(q => q.think && q.at >= i + 1 && q.at <= i + 2)) continue;                        // a pausa do roteiro já está aqui
    out.push({ at: i + 1, d: d * k, think: false });
  }
  return out.sort((a, b) => a.at - b.at);
}
/** Duração de uma fala no modo automático (digitação + pausas + leitura), em segundos. */
export function lineDuration(line, opts = {}) {
  line = lineOf(line);
  const n = textLen(line);
  return n / (opts.cps || CPS) + linePauses(line, opts.beat ?? 1).reduce((t, q) => t + q.d, 0) + READ(n);
}

export function createTalkBox(stage) {
  const el = document.createElement('div');
  el.className = 'talkbox';
  el.innerHTML = '<div class="talkbox-text"></div><div class="talkbox-next">E ▸</div>';
  const css = document.createElement('style');
  css.textContent = `
    .talkbox { position: absolute; left: 50%; bottom: 4%; transform: translateX(-50%); width: min(820px, 88%);
      min-height: clamp(84px, 16vh, 120px); box-sizing: border-box; padding: clamp(14px, 2.6vh, 22px) clamp(18px, 3vw, 30px) clamp(24px, 3.6vh, 30px);
      background: #FFF3D6; color: #000; border: clamp(4px, .6vh, 5px) solid #FF7A1A; border-radius: 18px; box-shadow: 0 6px 0 rgba(0,0,0,.18);
      font: 600 clamp(16px, min(2.9vw, 4.4vh), 23px)/1.45 system-ui, 'Segoe UI', Roboto, sans-serif; z-index: 40; display: none; pointer-events: none; }
    @media (max-width: 560px) { .talkbox { width: calc(100% - 24px); bottom: 3%; } }
    /* celular (em pé ou deitado): os botões MENU/♪/DICA ficam no rodapé; a caixa sobe para não tampá-los
       (nas cenas que escondem esses botões — dilema do bonde, níveis extras — ela continua embaixo) */
    @media (max-width: 560px), (max-height: 500px) { body:not(.title-on):not(.extra-on) .talkbox { bottom: calc(env(safe-area-inset-bottom, 0px) + 58px); } }
    .talkbox-text b { font-weight: 900; }
    .talkbox-next { position: absolute; right: 18px; bottom: 8px; font-size: 14px; font-weight: 700; color: #FF7A1A;
      opacity: 0; animation: talkbox-blink 1s steps(2, start) infinite; }
    .talkbox.done .talkbox-next { opacity: .85; }
    .talkbox.auto .talkbox-next { display: none; }
    .gamewarn { position: absolute; left: 50%; top: 13%; transform: translateX(-50%); width: min(620px, 88%); box-sizing: border-box;
      padding: 10px 22px; background: rgba(28,20,14,.86); color: #fff3d6; border: 3px solid #ff5a3a; border-radius: 12px; z-index: 42;
      display: none; pointer-events: none; font: 700 clamp(15px, min(2.5vw, 3.8vh), 19px)/1.4 system-ui, 'Segoe UI', Roboto, sans-serif; text-align: center; }
    .gamewarn b { color: #ffb08a; font-weight: 900; }
    @keyframes talkbox-blink { to { visibility: hidden; } }
    .gamenote { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); width: min(560px, 86%);
      box-sizing: border-box; padding: 18px 26px 30px; background: #FFF3D6; color: #000; border: 4px solid #FF7A1A;
      border-radius: 14px; box-shadow: 0 10px 30px rgba(0,0,0,.35); z-index: 41; display: none; pointer-events: none;
      font: 600 clamp(16px, min(2.7vw, 4.2vh), 21px)/1.45 system-ui, 'Segoe UI', Roboto, sans-serif; text-align: center; }
    .gamenote-label { display: inline-block; margin-bottom: 10px; padding: 3px 12px; border-radius: 999px; background: #FF7A1A;
      color: #fff; font-size: 13px; font-weight: 800; letter-spacing: .12em; }
    .gamenote-text b { font-weight: 900; }
    .gamenote-ok { position: absolute; right: 16px; bottom: 7px; font-size: 14px; font-weight: 700; color: #FF7A1A; }
    .fade-black { position: absolute; inset: 0; background: #000; opacity: 0; pointer-events: none; z-index: 60; transition-property: opacity; transition-timing-function: linear; }`;
  document.head.appendChild(css);
  stage.appendChild(el);
  const textEl = el.querySelector('.talkbox-text');
  // aviso da interface (não é fala de personagem): cartão central com o rótulo, texto inteiro de uma vez
  const note = document.createElement('div');
  note.className = 'gamenote';
  note.innerHTML = '<div class="gamenote-label"></div><div class="gamenote-text"></div><div class="gamenote-ok">E ▸ OK</div>';
  stage.appendChild(note);
  let noteCb = null;
  // tela preta para transições (fade com duração própria)
  const black = document.createElement('div'); black.className = 'fade-black'; stage.appendChild(black);
  // aviso do jogo (contagem etc.), separado da caixa de fala
  const warnEl = document.createElement('div'); warnEl.className = 'gamewarn'; stage.appendChild(warnEl);

  let lines = [], src = null, hintSrc = null, idx = 0, shown = 0, total = 0, onDone = null, open = false;
  let noteSrc = null, warnSrc = null;
  let auto = false, onAdvance = null, pauses = [], pauseLeft = 0, hold = 0, cps = CPS, beatK = 1, thinkNow = false;
  const segs = () => lines[idx].filter(p => typeof p === 'string' || p.b).map(p => typeof p === 'string' ? { t: p, b: false } : { t: p.b, b: true });
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function render() {
    let left = Math.floor(shown), html = '';
    for (const sg of segs()) {
      if (left <= 0) break;
      const part = esc(sg.t.slice(0, left)); left -= sg.t.length;
      html += sg.b ? `<b>${part}</b>` : part;
    }
    textEl.innerHTML = html;
    el.classList.toggle('done', shown >= total);
  }
  function startLine() {
    shown = 0; total = segs().reduce((n, s) => n + s.t.length, 0); pauseLeft = 0; hold = 0; thinkNow = false;
    pauses = linePauses(lines[idx], beatK);                      // pausas: posição (em letras) e duração (roteiro + pontuação)
    render();
  }
  function drawNote() {
    if (!noteSrc) return;
    note.querySelector('.gamenote-label').textContent = tx(noteSrc.label);
    note.querySelector('.gamenote-text').innerHTML = lineOf(noteSrc.parts).map(p => typeof p === 'string' ? esc(p) : p.b != null ? `<b>${esc(p.b)}</b>` : '').join('');
  }
  // troca de idioma: a mesma fala, no mesmo ponto (proporcional), sem repetir eventos
  onLang(() => {
    if (open && src) {
      const nl = linesOf(src);
      if (nl.length === lines.length) {
        const frac = total ? shown / total : 1, wasDone = shown >= total;
        lines = nl;
        total = segs().reduce((n, s) => n + s.t.length, 0);
        shown = wasDone ? total : Math.min(total, Math.round(frac * total));
        pauses = linePauses(lines[idx], beatK).filter(q => q.at > shown);
        render();
      }
      el.querySelector('.talkbox-next').textContent = tx(hintSrc) || 'E ▸';
    }
    if (noteCb && noteSrc) drawNote();
    if (warnSrc && warnEl.style.display !== 'none') {
      warnEl.innerHTML = lineOf(warnSrc).map(p => typeof p === 'string' ? esc(p) : p.b != null ? `<b>${esc(p.b)}</b>` : '').join('');
    }
  });
  function next() {
    if (++idx < lines.length) { startLine(); onAdvance && onAdvance(idx); return; }
    open = false; el.style.display = 'none';
    const cb = onDone; onDone = null; cb && cb();
  }

  return {
    get open() { return open; },
    /** Mostra as falas (lista de listas de trechos); cb quando a última termina. */
    show(ls, cb, opts = {}) {
      src = ls; lines = linesOf(ls); idx = 0; onDone = cb; open = true; auto = !!opts.auto; onAdvance = opts.onAdvance || null;
      cps = opts.cps || CPS; beatK = opts.beat ?? 1;            // ritmo próprio de uma cena (ex.: a figura, mais lenta)
      hintSrc = opts.hint || null;
      el.querySelector('.talkbox-next').textContent = tx(hintSrc) || 'E ▸';
      el.classList.toggle('auto', auto); el.style.display = 'block'; startLine();
    },
    get index() { return idx; },
    /** Parado numa pausa [...] do roteiro (quem fala está pensando): os gestos podem reagir. */
    get thinking() { return open && pauseLeft > 0 && thinkNow; },
    /** Quanto da fala atual já apareceu (0..1). */
    get progress() { return open && total ? Math.min(1, shown / total) : 1; },
    /** Tecla de avançar: completa a fala ou passa para a próxima. */
    press() {
      if (!open || auto) return;
      if (shown < total) { shown = total; pauses = []; pauseLeft = 0; thinkNow = false; render(); return; }
      next();
    },
    update(dt) {
      if (!open) return;
      if (pauseLeft > 0) { pauseLeft -= dt; return; }                 // pausa dentro da fala: o texto fica parado
      thinkNow = false;
      if (shown < total) {
        let to = Math.min(total, shown + dt * cps);
        if (pauses.length && to >= pauses[0].at && shown <= pauses[0].at) { to = pauses[0].at; const q = pauses.shift(); pauseLeft = q.d; thinkNow = q.think; }
        shown = to; render(); return;
      }
      if (auto && (hold += dt) >= READ(total)) next();               // completa: tempo de leitura e passa sozinha
    },
    /** Aviso do jogo (sem ser fala de personagem); null esconde. Trechos como nas falas. */
    warn(parts) {
      warnSrc = parts || null;
      if (!parts) { warnEl.style.display = 'none'; return; }
      warnEl.innerHTML = lineOf(parts).map(p => typeof p === 'string' ? esc(p) : p.b != null ? `<b>${esc(p.b)}</b>` : '').join('');
      warnEl.style.display = 'block';
    },
    hide() { open = false; el.style.display = 'none'; onDone = null; note.style.display = 'none'; noteCb = null; warnEl.style.display = 'none'; noteSrc = warnSrc = null; },
    get noteOpen() { return !!noteCb; },
    /** Aviso da interface: rótulo + texto (trechos como nas falas); cb quando o jogador confirma (pressNote). */
    note(label, parts, cb) {
      noteSrc = { label, parts }; drawNote();
      note.style.display = 'block'; noteCb = cb;
    },
    pressNote() { if (!noteCb) return; const cb = noteCb; noteCb = null; note.style.display = 'none'; cb(); },
    /** Tela preta: vai até `to` (0..1) em `ms` milissegundos; cb ao terminar. */
    fadeBlack(to, ms, cb) {
      if (ms <= 0) { black.style.transitionDuration = '0ms'; black.style.opacity = String(to); if (cb) setTimeout(cb, 0); return; }   // corte seco
      black.style.transitionDuration = ms + 'ms';
      requestAnimationFrame(() => { black.style.opacity = String(to); });
      setTimeout(() => cb && cb(), ms + 30);
    },
  };
}
