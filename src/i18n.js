// Idiomas do jogo: português do Brasil ('pt', padrão) e inglês ('en').
// A escolha fica em Configurações → Idioma / Language (e no MENU da partida) e é salva em ADRESS_LANG_KEY.
// Trocar o idioma NÃO reinicia nada: cada módulo que mostra texto se inscreve com onLang() e se redesenha.
//
// Como escrever textos bilíngues:
//   L('Jogar', 'Play')            → escolhe agora (use dentro de funções de desenho, que rodam de novo na troca)
//   loc('Jogar', 'Play')          → valor "preso" aos dois idiomas, resolvido depois com tx(v) (pode ser guardado)
//   tx(v)                         → string normal fica igual; loc(...) → texto do idioma atual; função → tx(f())
//   onLang(fn)                    → fn(lang) a cada troca; devolve a função para cancelar
//   localizeDom(root)             → elementos com data-en="…" (e data-en-title, data-en-aria-label, data-en-placeholder)
//                                   alternam entre o texto original (português) e o inglês; chame de novo na troca
//   fmtInt(n)                     → 8.910 (pt) / 8,910 (en)
// Identificadores salvos (itens, bairros, serviços, checkpoints) NUNCA dependem do idioma: só os nomes exibidos.
export const ADRESS_LANG_KEY = 'adress.lang.v1';
export const LANGS = ['pt', 'en'];

let lang = 'pt';
try { const v = localStorage.getItem(ADRESS_LANG_KEY); if (v === 'en' || v === 'pt') lang = v; } catch (e) { /* sem armazenamento: português */ }

const subs = new Set();
const docLang = () => { try { document.documentElement.lang = lang === 'en' ? 'en' : 'pt-BR'; } catch (e) { /* */ } };
docLang();

export const getLang = () => lang;
export const isEN = () => lang === 'en';

/** Troca o idioma (salva e avisa todos os inscritos, na ordem de inscrição). */
export function setLang(l) {
  if ((l !== 'pt' && l !== 'en') || l === lang) return;
  lang = l;
  try { localStorage.setItem(ADRESS_LANG_KEY, l); } catch (e) { /* */ }
  docLang();
  for (const f of [...subs]) { try { f(lang); } catch (e) { console.error('[i18n]', e); } }
}

/** fn(lang) a cada troca de idioma. Devolve a função que cancela a inscrição. */
export function onLang(fn) { subs.add(fn); return () => subs.delete(fn); }

/** Como onLang, mas sem segurar `target` na memória: quando ele for coletado, a inscrição some sozinha.
 *  fn(target, lang) só é chamada enquanto o alvo existir (ex.: texturas com texto de cenários que já foram descartados). */
export function onLangWeak(target, fn) {
  const ref = typeof WeakRef !== 'undefined' ? new WeakRef(target) : { deref: () => target };
  const h = l => { const t = ref.deref(); if (!t) { subs.delete(h); return; } fn(t, l); };
  subs.add(h);
  return () => subs.delete(h);
}

/** Escolhe agora entre o português e o inglês. */
export const L = (pt, en) => (lang === 'en' && en !== undefined ? en : pt);

const LOC = Symbol('loc');
/** Valor bilíngue para guardar e resolver depois com tx(). Os dois lados podem ser texto, lista de falas etc. */
export const loc = (pt, en) => ({ [LOC]: true, pt, en });
/** É um valor que muda com o idioma (loc(...) ou função)? */
export const isLoc = v => typeof v === 'function' || !!(v && typeof v === 'object' && v[LOC]);
/** Resolve um valor bilíngue no idioma atual (ou em `l`). Texto comum volta igual. */
export function tx(v, l = lang) {
  if (v == null) return v;
  if (typeof v === 'function') return tx(v(l), l);
  if (typeof v === 'object' && v[LOC]) return l === 'en' && v.en !== undefined ? v.en : v.pt;
  return v;
}

/** Textos fixos em HTML: <span data-en="Play">Jogar</span>. Guarda o português em data-pt na 1ª passada. */
const ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
export function localizeDom(root) {
  if (!root || !root.querySelectorAll) return;
  const els = [...(root.matches && root.matches('[data-en]') ? [root] : []), ...root.querySelectorAll('[data-en]')];
  for (const el of els) {
    if (!el.hasAttribute('data-pt')) el.setAttribute('data-pt', el.innerHTML);
    const html = lang === 'en' ? el.getAttribute('data-en') : el.getAttribute('data-pt');
    if (el.innerHTML !== html) el.innerHTML = html;
  }
  for (const a of ATTRS) {
    const sel = `[data-en-${a}]`;
    const list = [...(root.matches && root.matches(sel) ? [root] : []), ...root.querySelectorAll(sel)];
    for (const el of list) {
      if (!el.hasAttribute(`data-pt-${a}`)) el.setAttribute(`data-pt-${a}`, el.getAttribute(a) || '');
      el.setAttribute(a, lang === 'en' ? el.getAttribute(`data-en-${a}`) : el.getAttribute(`data-pt-${a}`));
    }
  }
}

/** Número inteiro com separador de milhar do idioma (8.910 / 8,910). */
export const fmtInt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : '.');
/** Escolhe singular/plural: plural(n, '1 entrega', 'n entregas') — os textos já vêm no idioma certo. */
export const plural = (n, one, many) => (Math.abs(n) === 1 ? one : many);

// ganchos de teste
if (typeof window !== 'undefined') window.ADRESS_I18N = { getLang, setLang, tx, L };
