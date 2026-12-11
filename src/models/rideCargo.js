// Visual por veículo (Shop por veículo) dos veículos locais e de duas rodas: ajudantes comuns.
//  - materiais de pintura/detalhe POR INSTÂNCIA (cada veículo tem os seus; até o 1º setLook a pintura segue a cor global de
//    PAINT, como antes; depois, só a cor do visual daquele veículo);
//  - a CARGA equipada (bagageiros 1..16 de racks.js) montada na área de carga de cada veículo: escala única por veículo
//    (encolhe só o necessário para caber), apoiada no piso, centrada; o teste de encaixe usa os vértices de verdade das peças
//    (não só a caixa), contra laterais, patins, boleia, caixas de roda e o arco da lona;
//  - o balanço da torre (carga 9) e as animações das cargas (tickRack).
// As listas do que é aceito em cada veículo ficam em cargoFit.js (verificadas peça por peça com placeCargo).
import * as THREE from 'three';
import { buildRack, tickRack } from './racks.js';
import { box, at, dynamic, bakeStatic, disposeTree } from './kit.js';
import { PAINT } from './paint.js';
import { CARGO_FIT } from './cargoFit.js';

// ---------------------------------------------------------------------------------------------------------------- cores
/** Clone do material com a cor ligada à cor global da van (PAINT) até unlinkColor. */
export function linkedPaint(base) { const m = base.clone(); m.color = PAINT.color; return m; }
/** A partir daqui o material tem cor própria (cópia da atual). */
export function unlinkColor(m) { if (m.color === PAINT.color) m.color = m.color.clone(); }
const _hsl = { h: 0, s: 0, l: 0 };
/** Cor `hex` com a luminosidade multiplicada por k (tons de uma mesma tinta). */
export function shade(target, hex, k) {
  target.set(hex); target.getHSL(_hsl); target.setHSL(_hsl.h, _hsl.s, Math.max(0, Math.min(1, _hsl.l * k)));
  return target;
}

// ---------------------------------------------------------------------------------------------------------------- carga
const RACK_Y = 2.30;
const _v = new THREE.Vector3(), _mx = new THREE.Matrix4(), _inv = new THREE.Matrix4();
/** Peça que conta como objeto (brilhos aditivos e sprites não contam: são luz). */
export const solidPart = o => o.isMesh && !o.isSprite && !(o.material && !Array.isArray(o.material) && o.material.blending === THREE.AdditiveBlending);
const shown = (o, root) => { for (let p = o; p && p !== root; p = p.parent) if (p.visible === false) return false; return true; };
/** Vértices (x, y, z seguidos) das peças sólidas de g, no espaço de g. */
export function solidPoints(g) {
  g.updateMatrixWorld(true); _inv.copy(g.matrixWorld).invert();
  const out = [];
  g.traverse(o => {
    if (!solidPart(o) || !shown(o, g)) return;
    const pos = o.geometry.attributes.position; if (!pos) return;
    _mx.multiplyMatrices(_inv, o.matrixWorld);
    for (let i = 0; i < pos.count; i++) { _v.fromBufferAttribute(pos, i).applyMatrix4(_mx); out.push(_v.x, _v.y, _v.z); }
  });
  return new Float32Array(out);
}
/** Como solidPoints, mas juntando várias poses das animações da carga (o objeto alienígena sobe, desce e gira): o encaixe vale
 *  para o ponto mais alto/largo do movimento, não só para o instante em que foi medido. */
function cargoPoints(rack) {
  const an = rack.userData.anims;
  if (!an || !an.length) return solidPoints(rack);
  const parts = [];
  for (const t of [0, 1.366, 2.05, 2.73, 3.42, 4.1, 4.78, 5.46, 0.68]) { tickRack(rack, t); parts.push(solidPoints(rack)); }
  tickRack(rack, 0);
  const out = new Float32Array(parts.reduce((n, a) => n + a.length, 0));
  let o = 0; for (const a of parts) { out.set(a, o); o += a.length; }
  return out;
}
const bounds = P => {
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { const v = P[i + k]; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
  return { min: mn, max: mx };
};

/** Trilhos de amarração no piso (carga 16: os ganchos das cintas prendem neles, como nos trilhos do teto da van). */
function tieRails(rack) {
  const M = '#3a3d44';
  for (const sz of [-1, 1]) {
    rack.add(at(box(2.42, 0.05, 0.06, M), -0.88, 2.44, sz * 0.8));
    for (const x of [-1.95, -0.88, 0.2]) rack.add(at(box(0.07, 0.14, 0.07, M), x, RACK_Y + 0.07, sz * 0.8));
  }
}

/**
 * Monta a carga `i` (1..16) numa área de carga. area: { x0, x1, zw, y (piso), s (escala do veículo), sMin, ok(x, y, z),
 * check?(x, y, z), checkWhy?, turn? }. turn = { [i]: true }: a carga i entra girada meia-volta (o que é alto fica longe do
 * personagem; ex.: a antena do Equipamento científico no trenó). ok = restrição por vértice que pode encolher a carga (caixas de roda). check = restrição que NÃO
 * encolhe: a carga fica na escala achada sem ela e, se a violar, não cabe (ex.: a lona da Feira livre — a carga não muda de
 * tamanho conforme a estrutura da caçamba). mats = { paint, detail } para a mini van (carga 13).
 * Retorna { group, rack, scale, fits, reason, min, max (espaço do veículo), squat, sway }.
 */
export function placeCargo(i, area, mats = {}) {
  const rack = buildRack(i, mats); rack.name = 'ride-cargo-rack';
  if (i === 16) tieRails(rack);
  const turn = !!(area.turn && area.turn[i]);
  const P = cargoPoints(rack);
  if (turn) for (let k = 0; k < P.length; k += 3) { P[k] = -P[k]; P[k + 2] = -P[k + 2]; }   // (meia-volta em y: x → −x, z → −z)
  const b = bounds(P);
  const cx = (b.min[0] + b.max[0]) / 2, cz = (b.min[2] + b.max[2]) / 2, by = b.min[1];
  const ax = (area.x0 + area.x1) / 2;
  const fitsAt = s => {
    for (let k = 0; k < P.length; k += 3) {
      const X = ax + s * (P[k] - cx), Y = area.y + s * (P[k + 1] - by), Z = s * (P[k + 2] - cz);
      if (X < area.x0 || X > area.x1 || Z < -area.zw || Z > area.zw) return false;
      if (area.ok && !area.ok(X, Y, Z)) return false;
    }
    return true;
  };
  let s = area.s, fits = true, reason = '';
  if (!fitsAt(s)) {
    if (!fitsAt(area.sMin)) { fits = false; s = area.sMin; reason = area.why ? area.why(P, cx, by, cz, ax, area.sMin) : 'não cabe na área de carga'; }
    else { let lo = area.sMin, hi = area.s; for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2; if (fitsAt(m)) lo = m; else hi = m; } s = lo; }
  }
  if (fits && area.check) {
    for (let k = 0; k < P.length; k += 3) {
      const X = ax + s * (P[k] - cx), Y = area.y + s * (P[k + 1] - by), Z = s * (P[k + 2] - cz);
      if (!area.check(X, Y, Z)) { fits = false; reason = area.checkWhy || 'não cabe'; break; }
    }
  }
  // brilho no chão da carga alienígena: fica rente ao piso novo
  rack.traverse(o => { if (o.isMesh && !o.isSprite && o.material && o.material.blending === THREE.AdditiveBlending && o.geometry.type === 'PlaneGeometry') o.position.y = by + 0.012; });
  const group = dynamic(new THREE.Group()); group.name = 'ride-cargo';
  if (turn) rack.rotation.y = Math.PI;
  rack.position.set(-cx, -by, -cz); group.add(rack);
  group.scale.setScalar(s); group.position.set(ax, area.y, 0);
  bakeStatic(group);
  const min = [ax + s * (b.min[0] - cx), area.y, s * (b.min[2] - cz)], max = [ax + s * (b.max[0] - cx), area.y + s * (b.max[1] - by), s * (b.max[2] - cz)];
  return { group, rack, scale: s, fits, reason, min, max, squat: (rack.userData.squat || 0) * s, sway: group.getObjectByName('sway') || null };
}

/** A carga c ('orig' | 'none' | 1..16) é aceita no veículo kind (na caminhonete, na estrutura bed)? */
export function cargoAllowed(kind, c, bed = 0) {
  if (c === 'none' || c === null || c === undefined) return true;
  if (c === 'orig') return !(((CARGO_FIT.origBlocked || {})[kind]) || []).includes(bed);
  const L = kind === 'pickup' ? ((CARGO_FIT.pickup || {})[bed] || []) : (CARGO_FIT[kind] || []);
  return Array.isArray(L) && L.includes(c);
}
/** A carga que o veículo mostra de fato: a pedida, se couber; senão a original (ou nenhuma, se nem ela couber). */
export function cargoShown(kind, c, bed = 0) {
  if (c === undefined || c === null) c = 'orig';
  if (cargoAllowed(kind, c, bed)) return c;
  return cargoAllowed(kind, 'orig', bed) ? 'orig' : 'none';
}

/**
 * Slot de carga de um veículo: troca a carga montada (a original fica com o veículo e só é escondida).
 * opts: { parent, orig (grupo da carga original ou null), area(bed) → área, mats() → { paint, detail } }.
 */
export function cargoSlot(opts) {
  let cur = 'orig|', mounted = null, info = null;
  let swR = 0, swVR = 0, swP = 0, swVP = 0;
  const api = {
    get current() { return cur; },
    get info() { return info; },
    get squat() { return info ? info.squat : 0; },
    /** c: 'orig' | 'none' | 1..16; key extra (ex.: a estrutura da caçamba) refaz a montagem quando muda. */
    set(c, key = '') {
      const k = c + '|' + key;
      if (k === cur) return;
      cur = k;
      if (mounted) { opts.parent.remove(mounted); disposeTree(mounted); mounted = null; info = null; }
      if (opts.orig) opts.orig.visible = c === 'orig';
      swR = swVR = swP = swVP = 0;
      if (c === 'orig' || c === 'none') return;
      info = placeCargo(c, opts.area(), opts.mats ? opts.mats() : {});
      mounted = info.group; opts.parent.add(mounted);
      mounted.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    },
    /** Animações da carga (luzes, objeto flutuando) e o balanço da torre (carga 9), como na van. */
    tick(dt, s) {
      if (!info) return;
      tickRack(info.rack, performance.now() / 1000);
      const sw = info.sway; if (!sw || !(dt > 0)) return;
      const speed = s.speed || 0;
      const inR = THREE.MathUtils.clamp(-(s.turnRate || 0) * (speed / 14), -2.2, 2.2) * 38, inP = THREE.MathUtils.clamp(s.accel || 0, -22, 22) * 0.6;
      const h = Math.min(dt, 0.03);
      swVR += (inR - 30 * swR - 1.5 * swVR) * h; swR += swVR * h;
      swVP += (inP - 30 * swP - 1.5 * swVP) * h; swP += swVP * h;
      swR = THREE.MathUtils.clamp(swR, -0.3, 0.3); swP = THREE.MathUtils.clamp(swP, -0.3, 0.3);
      sw.rotation.set(swR, 0, swP);
    },
    reset() { swR = swVR = swP = swVP = 0; if (info && info.sway) info.sway.rotation.set(0, 0, 0); },
  };
  return api;
}
