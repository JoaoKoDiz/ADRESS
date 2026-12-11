// Visual salvo dos veículos aplicado a todas as vans do jogo (partida, tela inicial, mapa da Carreira).
// O visual de cada veículo fica em vehicleLooks.js (adress.shop.v2). Cada van que se registra recebe o objeto inteiro de visuais
// por v.setLooks(looks) (que aplica ao veículo atual dela) e recebe de novo a cada mudança. Enquanto a van não tiver setLooks,
// vale o comportamento antigo (applyLook: roda, bagageiro e estampa da van).
// O boné do personagem continua aqui, em adress.shop.equip.v1 (Shop → Bonés). Os campos antigos wheel/rack/decal desse save ficam
// como estavam (são a fonte da migração única para adress.shop.v2 e das compras herdadas em jobs.js); não são mais regravados.
import { WHEEL_MODELS } from './wheels.js';
import { RACK_MODELS } from './racks.js';
import { DECALS } from './decals.js';
import { CAP_MODELS, setCapModel } from './driver.js';
import { getLook, getLooks, setLook, onChange } from '../vehicleLooks.js';

const KEY = 'adress.shop.equip.v1';
const LIMIT = { wheel: WHEEL_MODELS.length, rack: RACK_MODELS.length, decal: DECALS.length, cap: CAP_MODELS.length };
let stored = {};                                                // o que está gravado em adress.shop.equip.v1 (fica como está)
export const look = { wheel: 0, rack: 0, decal: 0, cap: 0 };   // cap: boné do personagem (Shop → Bonés)
try {
  const s = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (s && typeof s === 'object') {
    stored = s;
    if (Number.isInteger(s.cap) && s.cap >= 0 && s.cap < LIMIT.cap) look.cap = s.cap;
  }
} catch (e) { /* ignora */ }
// roda, carga e estampa da van: as do visual salvo (vehicleLooks)
function syncFromLooks() {
  const v = getLook('van');
  if (!v) return;
  look.wheel = v.wheel < LIMIT.wheel ? v.wheel : 0;
  look.rack = Number.isInteger(v.cargo) && v.cargo < LIMIT.rack ? v.cargo : 0;
  look.decal = v.decal < LIMIT.decal ? v.decal : 0;
}
syncFromLooks();
setCapModel(look.cap);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ ...stored, cap: look.cap })); } catch (e) { /* ignora */ } };
const vans = new Set();

/** Aplica o visual salvo a uma van sem setLooks (0 = padrão: não precisa fazer nada). */
export function applyLook(v) {
  if (look.wheel) v.setWheelModel(look.wheel);
  if (look.rack) v.setRackModel(look.rack);
  if (look.decal) v.setDecalModel(look.decal);
}
export function registerVan(v) {
  vans.add(v);
  if (typeof v.setLooks === 'function') v.setLooks(getLooks());
  else applyLook(v);
}
// mudou o visual salvo de algum veículo: todas as vans registradas recebem de novo
// (vans antigas, sem setLooks, recebem a troca direto em equip)
onChange(() => {
  syncFromLooks();
  const all = getLooks();
  vans.forEach(v => { if (typeof v.setLooks === 'function') v.setLooks(all); });
});
/** Equipa e salva: kind = 'wheel' | 'rack' | 'decal' (van) | 'cap' (boné); i = índice do modelo.
 *  Roda/bagageiro/estampa vão para o visual da van (vehicleLooks); o boné continua em adress.shop.equip.v1. */
export function equip(kind, i) {
  if (kind === 'cap') { look.cap = i; save(); setCapModel(i); return; }
  const patch = kind === 'wheel' ? { wheel: i } : kind === 'rack' ? { cargo: i ? i : 'orig' } : kind === 'decal' ? { decal: i } : null;
  if (!patch) return;
  look[kind] = i;
  setLook('van', patch);                                       // (avisa onChange → vans com setLooks)
  const fn = { wheel: 'setWheelModel', rack: 'setRackModel', decal: 'setDecalModel' }[kind];
  vans.forEach(v => { if (typeof v.setLooks !== 'function') v[fn](i); });
}
/** As cores do xadrez mudaram: redesenha a estampa equipada nas vans. */
export function refreshDecals() { vans.forEach(v => v.refreshDecal()); }
