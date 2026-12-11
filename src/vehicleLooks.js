// Visual salvo de cada veículo (Shop por veículo) — sem three.
// Chave adress.shop.v2 = { v: 1, last, driven: [...], looks: { van, heli, hover, bike, moto, pickup, sled, boat, cart } }.
// Os padrões são a aparência ORIGINAL de hoje (idêntica em jogo). As cores do personagem continuam em adress.shop.v1 e o boné em
// adress.shop.equip.v1 (sem mudança).
// Migração única (quando adress.shop.v2 ainda não existe): pintura/cores da roda/xadrez de adress.shop.v1 e roda/bagageiro/estampa
// de adress.shop.equip.v1 → looks.van. As chaves antigas NÃO são apagadas.
// last (último veículo dirigido) e driven (veículos já dirigidos): semente = save novo → 'bike'; save antigo com dados do Shop ou
// da Carreira → 'van'; moto se o evento BiteHop já aconteceu; van se o do Correio Ipê aconteceu.
// Equipar só o que é grátis ou comprado é responsabilidade do Shop (as compras ficam com a carteira, em jobs.js).
export const LOOKS_KEY = 'adress.shop.v2';
const OLD_COLORS = 'adress.shop.v1', OLD_EQUIP = 'adress.shop.equip.v1';
const CAREER_KEY = 'adress.career.v1', JOBS_KEY = 'adress.career.jobs.v1';

export const KINDS = ['van', 'heli', 'hover', 'bike', 'moto', 'pickup', 'sled', 'boat', 'cart'];
/** Cores de fábrica copiadas dos modelos (models/paint.js, wheels.js, decals.js), para não depender de three. */
export const ORIGINAL = { vanPaint: '#ff7a1a', wheelTire: '#1f2023', wheelHub: '#c9ced6', checkA: '#1b1b1f', checkB: '#f2f2f2' };
const common = () => ({ paint: null, detail: null, sound: 'orig' });
const deepFreeze = o => { for (const v of Object.values(o)) if (v && typeof v === 'object') deepFreeze(v); return Object.freeze(o); };
/** Padrões = aparência original de hoje. paint/detail null = cor original; sound 'orig' = buzina de fábrica;
 *  cargo 'orig' = carga original | 'none' = sem carga | 1..16 (racks.js); plate null | 'foimal' | 'eaqui' | 'javou'.
 *  heli e hover herdam da van pintura, detalhe, estampa, carga, placa e buzina (só guardam a peça própria). */
export const DEFAULT_LOOKS = deepFreeze({
  van: { ...common(), wheel: 0, wheelTire: ORIGINAL.wheelTire, wheelHub: ORIGINAL.wheelHub, cargo: 'orig', decal: 0, checkA: ORIGINAL.checkA, checkB: ORIGINAL.checkB, plate: null },
  heli: { skids: 0 },
  hover: { float: 0 },
  bike: { ...common(), basket: 0 },
  moto: { ...common(), bag: 0, plate: null },
  pickup: { ...common(), bed: 0, cargo: 'orig' },
  sled: { ...common(), runners: 0, cargo: 'orig' },
  boat: { ...common(), deck: 0, decal: 0, checkA: ORIGINAL.checkA, checkB: ORIGINAL.checkB },
  cart: { ...common(), cartWheel: 0, cargo: 'orig', plate: null },
});

// ---- validação de cada campo (valor inválido → padrão) ----
const normHex = s => {
  if (typeof s !== 'string') return undefined;
  let h = s.trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(h)) h = h.split('').map(c => c + c).join('');
  return /^[0-9a-f]{6}$/i.test(h) ? '#' + h.toLowerCase() : undefined;
};
const intIn = (a, b) => v => (Number.isInteger(v) && v >= a && v <= b ? v : undefined);
const oneOf = list => v => (list.includes(v) ? v : undefined);
const hexOrNull = v => (v === null ? null : normHex(v));
const FIELD = {
  paint: hexOrNull, detail: hexOrNull,
  sound: oneOf(['orig', 'trim', 'fom', 'chegou']),
  wheel: intIn(0, 8), decal: intIn(0, 18),
  wheelTire: normHex, wheelHub: normHex, checkA: normHex, checkB: normHex,
  cargo: v => (v === 'orig' || v === 'none' ? v : intIn(1, 16)(v)),
  plate: v => (v === null ? null : oneOf(['foimal', 'eaqui', 'javou'])(v)),
  basket: intIn(0, 2), bag: intIn(0, 2), bed: intIn(0, 2), runners: intIn(0, 2), deck: intIn(0, 2),
  cartWheel: intIn(0, 2), skids: intIn(0, 2), float: intIn(0, 2),
};
/** Junta patch ao look do veículo validando campo a campo (campos que o veículo não tem são ignorados). */
function merge(kind, base, patch) {
  const out = { ...base };
  if (!patch || typeof patch !== 'object') return out;
  for (const k of Object.keys(DEFAULT_LOOKS[kind])) {
    if (!(k in patch)) continue;
    const v = FIELD[k](patch[k]);
    if (v !== undefined) out[k] = v;
  }
  return out;
}
const fresh = () => Object.fromEntries(KINDS.map(k => [k, { ...DEFAULT_LOOKS[k] }]));

// ---- leitura segura do navegador ----
const read = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } };
const has = key => { try { return localStorage.getItem(key) !== null; } catch (e) { return false; } };

/** Migração única: cores do Shop antigo + itens equipados → looks.van. */
function migrateVan() {
  const van = { ...DEFAULT_LOOKS.van };
  const c = read(OLD_COLORS), e = read(OLD_EQUIP);
  if (c && typeof c === 'object') {
    const p = normHex(c.paint);
    if (p && p !== ORIGINAL.vanPaint) van.paint = p;
    for (const [from, to] of [['wheelTire', 'wheelTire'], ['wheelHub', 'wheelHub'], ['decalCheckA', 'checkA'], ['decalCheckB', 'checkB']]) {
      const h = normHex(c[from]); if (h) van[to] = h;
    }
  }
  if (e && typeof e === 'object') {
    if (Number.isInteger(e.wheel) && e.wheel >= 1 && e.wheel <= 7) van.wheel = e.wheel;            // (o Shop antigo tinha 8 rodas: 0..7)
    if (Number.isInteger(e.rack) && e.rack >= 1 && e.rack <= 15) van.cargo = e.rack;              // (16 bagageiros: 0 = Caixas)
    if (Number.isInteger(e.decal) && e.decal >= 1 && e.decal <= 18) van.decal = e.decal;
  }
  return van;
}
/** Há save de antes do Shop por veículo (Shop antigo ou progresso na Carreira)? */
function oldSave() {
  if (has(OLD_COLORS) || has(OLD_EQUIP)) return true;
  const c = read(CAREER_KEY);
  if (Array.isArray(c) && c.some(row => Array.isArray(row) && row.some(v => +v > 0))) return true;
  const j = read(JOBS_KEY);
  if (j && typeof j === 'object' && ((+j.wallet || 0) > 0 || (j.done && Object.values(j.done).some(v => Array.isArray(v) && v.length)))) return true;
  return false;
}
/** Veículos conquistados na Carreira (eventos do cargo salvos por jobs.js). */
function conquered() {
  const j = read(JOBS_KEY), ev = (j && j.events) || {};
  const out = ['bike'];
  if (ev.bitehop && ev.bitehop.granted) out.push('moto');
  if (ev.ipe && ev.ipe.granted) out.push('van');
  return out;
}

let S = null;                                  // { v, last, driven, looks }
let saveOk = true;
function save() {
  try { localStorage.setItem(LOOKS_KEY, JSON.stringify(S)); saveOk = true; } catch (e) { saveOk = false; }
}
function load() {
  const raw = read(LOOKS_KEY);
  if (raw && typeof raw === 'object' && raw.looks && typeof raw.looks === 'object') {
    const looks = fresh();
    for (const k of KINDS) looks[k] = merge(k, looks[k], raw.looks[k]);
    const driven = Array.isArray(raw.driven) ? [...new Set(raw.driven.filter(k => KINDS.includes(k)))] : ['bike'];
    if (!driven.includes('bike')) driven.unshift('bike');
    S = { v: 1, last: KINDS.includes(raw.last) ? raw.last : driven[driven.length - 1] || 'bike', driven, looks };
    return;
  }
  // 1ª vez com o Shop por veículo: semente + migração do Shop antigo (uma vez só, gravada já)
  const old = oldSave(), conq = conquered();
  const driven = [...new Set(['bike', ...conq, ...(old ? ['van'] : [])])];
  const looks = fresh();
  looks.van = migrateVan();
  S = { v: 1, last: old || conq.includes('van') ? 'van' : conq.includes('moto') ? 'moto' : 'bike', driven, looks };
  save();
}
const state = () => { if (!S) load(); return S; };
// carrega já (no início do jogo, antes de qualquer outro módulo gravar algo), para a semente ver o save como estava
state();

const listeners = new Set();
const emit = (kind, look) => { for (const fn of [...listeners]) { try { fn(kind, look); } catch (e) { console.error(e); } } };
const copy = o => JSON.parse(JSON.stringify(o));

/** Visual salvo de um veículo (cópia). */
export function getLook(kind) { const s = state(); return s.looks[kind] ? copy(s.looks[kind]) : null; }
/** Todos os visuais (cópia): { van, heli, hover, bike, moto, pickup, sled, boat, cart }. */
export function getLooks() { return copy(state().looks); }
/** Muda e salva o visual de um veículo (campos validados; os inválidos são ignorados). Avisa quem ouve onChange.
 *  Devolve o look salvo (cópia). */
export function setLook(kind, patch) {
  const s = state();
  if (!s.looks[kind]) return null;
  const next = merge(kind, s.looks[kind], patch);
  if (JSON.stringify(next) === JSON.stringify(s.looks[kind])) return copy(next);
  s.looks[kind] = next; save();
  emit(kind, copy(next));
  return copy(next);
}
/** fn(kind, look) a cada setLook; devolve a função que cancela. */
export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
/** Marca o veículo como já dirigido (Livre ou Carreira). */
export function markDriven(kind) {
  const s = state();
  if (!KINDS.includes(kind) || s.driven.includes(kind)) return;
  s.driven.push(kind); save();
}
/** Último veículo dirigido (o Shop abre nele). Também marca como dirigido. */
export function setLast(kind) {
  const s = state();
  if (!KINDS.includes(kind)) return;
  const was = s.last, known = s.driven.includes(kind);
  s.last = kind;
  if (!known) s.driven.push(kind);
  if (was !== kind || !known) save();
}
export const last = () => state().last;
/** Veículos já dirigidos (cópia). */
export const driven = () => state().driven.slice();
/** Veículos que o Shop destaca: dirigidos + conquistados na Carreira (bicicleta sempre; moto e van pelos eventos do cargo). */
export const known = () => [...new Set([...state().driven, ...conquered()])];
/** O visual foi gravado no navegador? */
export const looksSaved = () => saveOk;
/** Relê do navegador (testes). */
export function reloadLooks() { S = null; state(); }
