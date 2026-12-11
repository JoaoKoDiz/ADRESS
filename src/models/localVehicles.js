// Veículos locais (só dentro do bairro, no Livre e na Carreira, no lugar da van):
//  - CAMINHONETE rural (Bairro 15, Colheita): cabine com o motorista à vista pela janela, caçamba aberta com encomendas presas
//    por cintas, para-choque de impulsão, pneus de terra, para-lamas de plástico e um pouco de barro. Mesma tinta da van (Shop).
//  - TRENÓ de entregas (Bairro 16, Nevasca): patins curvos (pintados com a tinta da van), assoalho de ripas, o personagem sentado
//    na frente com os pés na barra de direção e a corda nas mãos, encomendas atrás amarradas, lampião e flâmula. Os patins deixam
//    dois rastros curtos na neve (nunca no asfalto limpo), que somem sozinhos.
//  - a CARRUAGEM com o cavalo (Bairro 24) fica em horseCart.js (usa os ajudantes daqui).
// Mesmo formato de createRide (twoWheel.js): object, tick(dt, s), reset(on), setRider(on), setCargo(c), cargoWorld(out), jolt(k),
// mais detach() (tira da cena o que não é filho do veículo: rastros) e riderCap (boné do personagem: regra da igreja).
// Espaço local: frente = +X, direita = +Z, cima = +Y; origem no chão, no meio do veículo (como a van).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mat, mesh, at, dynamic, bakeStatic } from './kit.js';
import { PAINT, VAN_PAINT_DEFAULT, VAN_DETAIL_DEFAULT } from './paint.js';
import { linkedPaint, unlinkColor, cargoSlot, cargoShown } from './rideCargo.js';
import { buildBody } from './driver.js';
import { solveLeg } from '../gait.js';
import { solveArm } from './twoWheel.js';
import { TERRAIN, SNOWV } from '../layout.js';

export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const sstep = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const UP = new THREE.Vector3(0, 1, 0);

// ---- materiais (lisos) ----
export const M = (c, o = {}) => mat(c, { flatShading: false, ...o });
/** Tinta da van (Shop → Pintura), lisa: a mesma instância de cor do material da van. */
export const PAINT_S = new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05 });
PAINT_S.color = PAINT.color;
export const mKraft = M('#c79a64', { roughness: 0.85 }), mKraftDk = M('#a77a48', { roughness: 0.85 }), mTape = M('#e8d29e', { roughness: 0.6 });
export const mCream = M('#fff3dc', { roughness: 0.6 });

// ---- primitivas ----
/** Cilindro de a até b. */
export function rod(a, b, r, m, rad = 12, r2 = r) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const o = mesh(new THREE.CylinderGeometry(r2, r, len, rad, 1), m);
  o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize());
  return o;
}
/** Tubo liso por uma curva (Catmull-Rom). */
export function tube(pts, r, m, seg = 40, rad = 10, tension = 'centripetal') {
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, tension), seg, r, rad, false), m);
}
export const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 20, 14), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };
export const rbox = (w, h, d, r, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => at(mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2) * 0.999), m), x, y, z, rx, ry, rz);
export const cbox = (w, h, d, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => at(mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, rx, ry, rz);
/** Cilindro com o eixo em Z. */
export const cylZ = (r, len, m, x, y, z, seg = 24, r2 = r) => { const o = mesh(new THREE.CylinderGeometry(r2, r, len, seg), m); o.rotation.x = Math.PI / 2; o.position.set(x, y, z); return o; };
/** Cilindro com o eixo em X. */
export const cylX = (r, len, m, x, y, z, seg = 24, r2 = r) => { const o = mesh(new THREE.CylinderGeometry(r2, r, len, seg), m); o.rotation.z = -Math.PI / 2; o.position.set(x, y, z); return o; };
/** Arco (casca de cilindro em volta de Z) de raio R, de a0 a a1 (rad, a partir de +X), largura w em Z; espessura thick para dentro. */
export function arcShell(R, a0, a1, w, m, seg = 28, thick = 0.03) {
  const pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const a = a0 + (a1 - a0) * i / seg, c = Math.cos(a), s = Math.sin(a);
    for (const r of [R, R - thick]) for (const z of [-w / 2, w / 2]) pos.push(r * c, r * s, z);
  }
  for (let i = 0; i < seg; i++) {
    const A = i * 4, B = (i + 1) * 4;
    idx.push(A, B, A + 1, A + 1, B, B + 1);                      // fora
    idx.push(A + 2, A + 3, B + 2, A + 3, B + 3, B + 2);          // dentro
    idx.push(A, A + 2, B, A + 2, B + 2, B);                      // borda −Z
    idx.push(A + 1, B + 1, A + 3, A + 3, B + 1, B + 3);          // borda +Z
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return mesh(g, m);
}
/** Perfil lateral (x, y) extrudado em Z (centrado), com chanfro arredondado que não aumenta o contorno. */
export function sideShape(draw, depth, bevel, m, seg = 3, curve = 16) {
  const s = new THREE.Shape(); draw(s);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, depth - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: curve });
  g.translate(0, 0, -(depth - 2 * bevel) / 2); g.computeVertexNormals();
  return mesh(g, m);
}
/** Faixa plana (cinta) por uma polilinha no plano YZ, com a largura ao longo de X. */
export function band(pts, w, m, thick = 0.012) {
  const pos = [], idx = [];
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    const ty = q.y - o.y, tz = q.z - o.z, L = Math.hypot(ty, tz) || 1, ny = tz / L, nz = -ty / L;   // normal "para fora" no plano YZ
    for (const dx of [-w / 2, w / 2]) for (const k of [0, 1]) pos.push(p.x + dx, p.y + ny * thick * k, p.z + nz * thick * k);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const A = i * 4, B = (i + 1) * 4;
    idx.push(A + 1, B + 1, A + 3, A + 3, B + 1, B + 3, A, A + 2, B, A + 2, B + 2, B, A, B, A + 1, A + 1, B, B + 1, A + 2, A + 3, B + 2, A + 3, B + 3, B + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return mesh(g, m);
}
export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const decalMat = tex => new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
/** Plano com textura transparente (decalque), virado para +Z (sd = 1) ou −Z (sd = −1). */
export function decal(mat, w, h, x, y, z, sd = 1) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); p.position.set(x, y, z); if (sd < 0) p.rotation.y = Math.PI;
  p.renderOrder = 2; p.receiveShadow = true; return p;
}
const LOGO_FONT = '"Trebuchet MS", "Segoe UI", sans-serif';
let LOGO = null;
/** Logotipo ADRESS (faixa creme + caixinha + nome), como o da van, para portas e tampas. */
export function adressLogo() {
  if (LOGO) return LOGO;
  const t = canvasTex(512, 192, (g) => {
    g.fillStyle = '#fff3dc'; g.beginPath(); if (g.roundRect) g.roundRect(8, 26, 496, 140, 52); else g.rect(8, 26, 496, 140); g.fill();
    g.fillStyle = '#c98a4a'; g.fillRect(34, 52, 100, 88); g.fillStyle = '#f3d9a6'; g.fillRect(76, 52, 16, 88); g.fillRect(34, 86, 100, 14);
    g.strokeStyle = '#8a5a2e'; g.lineWidth = 6; g.strokeRect(34, 52, 100, 88);
    g.fillStyle = '#e8661a'; g.font = `bold 96px ${LOGO_FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle';
    const w = g.measureText('ADRESS').width, sc = Math.min(1, 340 / w);
    g.save(); g.translate(150, 98); g.scale(sc, 1); g.fillText('ADRESS', 0, 0); g.restore();
  });
  return (LOGO = decalMat(t));
}

// ---------------------------------------------------------------------------------------------------------------------
// encomendas (caixas de papelão com fita), caixote de madeira, saco
export function parcel(w, h, d, m = mKraft) {
  const g = new THREE.Group();
  g.add(rbox(w, h, d, 0.02, m, 0, h / 2, 0));
  g.add(cbox(w + 0.004, 0.004, Math.min(0.09, d * 0.22), mTape, 0, h + 0.001, 0));
  g.add(cbox(Math.min(0.09, w * 0.22), h * 0.32, d + 0.004, mTape, 0, h - h * 0.16, 0));
  g.add(cbox(w * 0.32, h * 0.2, 0.003, mCream, -w * 0.12, h * 0.45, d / 2 + 0.002));               // etiqueta
  return g;
}
const mWood = M('#a8794a', { roughness: 0.8 }), mWoodDk = M('#7a5432', { roughness: 0.85 }), mSack = M('#d8c59a', { roughness: 0.95 }), mTwine = M('#cdb27a', { roughness: 0.9 });
export function crate(w, h, d) {
  const g = new THREE.Group(), n = 3;
  g.add(cbox(w - 0.04, h - 0.04, d - 0.04, mWoodDk, 0, h / 2, 0));
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const y = 0.05 + (h - 0.1) * (i + 0.5) / n;
    g.add(cbox(w, (h - 0.1) / n - 0.025, 0.025, mWood, 0, y, s * (d / 2 - 0.012)));
    g.add(cbox(0.025, (h - 0.1) / n - 0.025, d, mWood, s * (w / 2 - 0.012), y, 0));
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(cbox(0.05, h, 0.05, mWoodDk, sx * (w / 2 - 0.02), h / 2, sz * (d / 2 - 0.02)));
  return g;
}
export function sack(len, r) {
  const g = new THREE.Group();
  const b = mesh(new THREE.CapsuleGeometry(r, len, 6, 16), mSack); b.rotation.z = Math.PI / 2; b.scale.set(0.7, 1, 1); b.position.y = r * 0.7; g.add(b);
  g.add(at(mesh(new THREE.TorusGeometry(r * 0.35, 0.012, 6, 14), mTwine), len / 2 + r * 0.55, r * 0.7, 0, 0, Math.PI / 2, 0));
  return g;
}

// ---------------------------------------------------------------------------------------------------------------------
// o personagem sentado (o mesmo buildBody do jogador: cores e boné do Shop)
const _t = new THREE.Vector3(), _w = new THREE.Vector3(), _pole = new THREE.Vector3();
export function buildSeated(S, { legs = true } = {}) {
  const group = new THREE.Group(); group.name = 'ride-rider';
  const body = new THREE.Group(); body.scale.setScalar(S); group.add(body);
  const rig = buildBody(body);
  if (!legs) for (const l of rig.legs) l.hip.parent.remove(l.hip);
  const cap = rig.head.getObjectByName('cap');
  if (legs) {                                                    // articulado: funde as peças de cada junta (menos chamadas de desenho); o boné continua trocando
    const joints = [rig.pelvis, rig.torso, rig.head, ...rig.legs.flatMap(l => [l.hip, l.knee, l.foot]), ...rig.arms.flatMap(a => [a.sh, a.elbow, a.wrist])].filter(Boolean);
    for (const j of joints) dynamic(j);
    if (cap) dynamic(cap);
    for (const j of joints) bakeStatic(j);
  }
  group.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
  return { group, body, rig, S, cap };
}
/** Perna até o alvo do tornozelo (mundo), com a inclinação do pé fp (rad, no referencial do veículo). (como em twoWheel.js) */
function legTo(R, l, target, fp, tilt) {
  _t.copy(target); R.rig.pelvis.worldToLocal(_t); _t.sub(l.hip.position);
  const a = Math.atan2(-_t.z, -_t.y), py = -Math.hypot(_t.y, _t.z);
  const [th, bend] = solveLeg(0.25, 0.22, _t.x, py);
  l.hip.rotation.set(a, 0, th); l.knee.rotation.set(0, 0, -bend);
  if (l.foot) l.foot.rotation.set(-a * 0.6, 0, fp - tilt - th + bend);
}
/**
 * Pose sentada no referencial do veículo (o grupo do personagem fica na origem do veículo, sem rotação):
 * o.pelvis (centro da bacia), o.tilt (bacia; + = para trás), o.lean (tronco para a frente), o.side (tronco de lado),
 * o.twist (giro do tronco), o.head { yaw, pitch }, o.feet [esq, dir] (tornozelos) + o.footPitch, o.hands [esq, dir] (punhos)
 * + o.pole (cotovelos: x para trás, y para baixo, z para fora), o.wrist (dobra das mãos). Sem pés/mãos: pernas/braços parados.
 */
export function poseSeated(R, o) {
  const { rig, S } = R, { pelvis, torso, legs, arms, head } = rig;
  pelvis.position.set(o.pelvis.x / S, o.pelvis.y / S, o.pelvis.z / S);
  pelvis.rotation.set(0, 0, o.tilt || 0);
  torso.rotation.set(o.side || 0, o.twist || 0, -(o.lean || 0));
  const hd = o.head || {};
  head.rotation.set(hd.roll || 0, hd.yaw || 0, hd.pitch || 0);
  R.group.updateMatrixWorld(true);
  const par = R.group;
  if (o.feet) for (let i = 0; i < 2; i++) { if (!legs[i] || !legs[i].hip.parent) continue; _w.copy(o.feet[i]); par.localToWorld(_w); legTo(R, legs[i], _w, o.footPitch || 0, o.tilt || 0); }
  if (o.hands) {
    for (let i = 0; i < 2; i++) {
      const a = arms[i], s = a.s || (i ? 1 : -1);
      _w.copy(o.hands[i]); par.localToWorld(_w); torso.worldToLocal(_w);
      const p = o.pole || { x: -0.5, y: -0.7, z: 0.5 };
      _pole.set(p.x, p.y, s * p.z);
      solveArm(a, _w, _pole);
      if (a.wrist) a.wrist.rotation.set(0, 0, o.wrist === undefined ? 0.25 : o.wrist);
    }
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// CAMINHONETE RURAL
const PK = { WR: 0.47, WW: 0.34, XF: 1.5, XR: -1.45, TZ: 0.9, HW: 1.02, BELT: 1.37, ROOF: 1.97 };
const mTire = M('#232428', { roughness: 0.95 }), mRimC = M('#e9e2cf', { roughness: 0.4, metalness: 0.2 });
const mChrome = M('#e2e6ea', { roughness: 0.22, metalness: 0.75 }), mSteel = M('#33363c', { roughness: 0.5, metalness: 0.35 }), mBlack = M('#26282c', { roughness: 0.7 });
const mPlastic = M('#2f3136', { roughness: 0.75 }), mBedLiner = M('#3b3d42', { roughness: 0.9 }), mSeat = M('#4a3a30', { roughness: 0.8 });
const mHead = M('#fff7c8', { emissive: '#ffefa8', emissiveIntensity: 0.6, roughness: 0.2 }), mAux = M('#ffe08a', { emissive: '#ffc94a', emissiveIntensity: 0.35, roughness: 0.25 });
const mTail = M('#e0262a', { emissive: '#b0101a', emissiveIntensity: 0.45, roughness: 0.3 }), mAmber = M('#ffab2e', { emissive: '#d77a00', emissiveIntensity: 0.3, roughness: 0.3 });
const mStrap = M('#ff7a1a', { roughness: 0.6 }), mBuckle = M('#4a4d53', { roughness: 0.35, metalness: 0.6 }), mMilk = M('#cfd6dd', { roughness: 0.3, metalness: 0.55 });
const GLASS = new THREE.MeshStandardMaterial({ color: '#cfe6fb', roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.26, depthWrite: false });
const GLASS_DK = new THREE.MeshStandardMaterial({ color: '#2b4a6e', roughness: 0.1, metalness: 0.2 });
const CAB_IN = new THREE.MeshStandardMaterial({ color: '#2e2b2f', roughness: 0.95, side: THREE.BackSide });

let MUD = null;
/** Barro discreto na parte de baixo das laterais: respingos atrás das rodas e ao longo da soleira (o vão das rodas fica limpo). */
function mudMat() {
  if (MUD) return MUD;
  const W = 1024, H = 128, X0 = -2.56, X1 = 2.56, Y0 = 0.56, Y1 = 1.12;
  const px = x => (x - X0) / (X1 - X0) * W, py = y => (Y1 - y) / (Y1 - Y0) * H, pr = r => r / (X1 - X0) * W;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const t = canvasTex(W, H, (g) => {
    const blob = (x, y, r, a) => { g.globalAlpha = a; g.beginPath(); g.ellipse(px(x), py(y), pr(r) * (0.8 + rnd() * 0.5), pr(r) * (0.6 + rnd() * 0.4), rnd() * 3, 0, Math.PI * 2); g.fill(); };
    const lg = g.createLinearGradient(0, py(Y0), 0, py(0.86));                              // faixa suave na soleira
    lg.addColorStop(0, 'rgba(110,84,54,0.42)'); lg.addColorStop(0.45, 'rgba(110,84,54,0.16)'); lg.addColorStop(1, 'rgba(110,84,54,0)');
    g.fillStyle = lg; g.fillRect(px(-2.46), 0, px(2.46) - px(-2.46), H);
    g.fillStyle = '#6e5436';
    for (let i = 0; i < 120; i++) { const x = -2.46 + rnd() * 4.92, y = Y0 + Math.pow(rnd(), 2.6) * 0.26; blob(x, y, 0.01 + rnd() * 0.022, 0.12 + rnd() * 0.25); }   // respingos na soleira
    for (const ax of [PK.XF, PK.XR]) {                                                       // atrás de cada roda (para trás = −X): mancha suave + respingos
      const r0 = g.createRadialGradient(px(ax - 0.55), py(0.62), 0, px(ax - 0.55), py(0.62), pr(0.55));
      r0.addColorStop(0, 'rgba(110,84,54,0.34)'); r0.addColorStop(1, 'rgba(110,84,54,0)'); g.fillStyle = r0; g.globalAlpha = 1; g.fillRect(0, 0, W, H); g.fillStyle = '#6e5436';
      for (let i = 0; i < 70; i++) {
        const a = Math.PI * (0.2 + rnd() * 0.6), r = 0.64 + Math.pow(rnd(), 1.8) * 0.28, back = rnd() < 0.8 ? -1 : 1;
        const x = ax + back * Math.abs(Math.cos(a)) * r * (1 + rnd() * 0.25), y = 0.47 + Math.sin(a) * r * 0.7;
        blob(x, y, 0.008 + rnd() * 0.024, 0.12 + rnd() * 0.3);
      }
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out';                       // vão das rodas sem barro
    for (const ax of [PK.XF, PK.XR]) { g.beginPath(); g.arc(px(ax), py(0.47), pr(0.62), 0, Math.PI * 2); g.fill(); }
  });
  return (MUD = decalMat(t));
}

/** Roda da caminhonete (eixo em Z): pneu de terra arredondado com garras, aro de aço creme, cubo cromado. */
function pickupWheel() {
  const g = new THREE.Group(), R = PK.WR, W = PK.WW;
  const prof = [];
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + Math.PI * i / 12; prof.push(new THREE.Vector2(R - 0.07 + Math.cos(a) * 0.07, Math.sin(a) * W / 2)); }
  prof.unshift(new THREE.Vector2(0.27, -W / 2 + 0.02)); prof.push(new THREE.Vector2(0.27, W / 2 - 0.02));
  const tire = mesh(new THREE.LatheGeometry(prof, 36), mTire); tire.rotation.x = Math.PI / 2; g.add(tire);
  for (let i = 0; i < 20; i++) {                                                           // garras alternadas (chevron)
    const a = i / 20 * Math.PI * 2, s = i % 2 ? 1 : -1;
    g.add(at(mesh(new THREE.BoxGeometry(0.1, 0.035, W * 0.46), mTire), Math.cos(a) * (R - 0.005), Math.sin(a) * (R - 0.005), s * W * 0.2, 0, s * 0.35, a + Math.PI / 2));
  }
  g.add(cylZ(0.275, W - 0.06, mRimC, 0, 0, 0, 28));
  for (const s of [-1, 1]) {
    g.add(cylZ(0.2, 0.02, mTire, 0, 0, s * (W / 2 - 0.035), 28));                          // fundo do aro
    g.add(cylZ(0.17, 0.03, mRimC, 0, 0, s * (W / 2 - 0.02), 28));
    g.add(cylZ(0.075, 0.06, mChrome, 0, 0, s * (W / 2 - 0.0), 20));
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; g.add(cylZ(0.016, 0.03, mChrome, Math.cos(a) * 0.115, Math.sin(a) * 0.115, s * (W / 2 - 0.005), 8)); }
  }
  bakeStatic(g); return g;
}

function buildPickupModel(mats = { paint: PAINT_S, cream: mCream }) {
  const pm = mats.paint, dm = mats.cream;                                                    // (pintura e detalhe desta caminhonete)
  const root = new THREE.Group(); root.name = 'pickup';
  const bodyG = new THREE.Group(); root.add(bodyG);                                       // tudo que balança nas molas
  const { WR, XF, XR, HW, BELT, ROOF } = PK;
  // ---- casco: capô + parte de baixo da cabine (com o vão da roda da frente) ----
  const archPts = (s, cx, r) => { const t0 = Math.asin((0.6 - WR) / r); for (let i = 0; i <= 14; i++) { const a = Math.PI - t0 - (Math.PI - 2 * t0) * i / 14; s.lineTo(cx + r * Math.cos(a), WR + r * Math.sin(a)); } };
  bodyG.add(sideShape(s => {
    s.moveTo(-0.46, 0.6); archPts(s, XF, 0.6); s.lineTo(2.42, 0.6); s.quadraticCurveTo(2.52, 0.6, 2.52, 0.72); s.lineTo(2.52, 1.17);
    s.quadraticCurveTo(2.5, 1.3, 2.36, 1.31); s.lineTo(0.92, BELT); s.lineTo(-0.46, BELT); s.lineTo(-0.46, 0.6);
  }, 2 * HW, 0.07, pm));
  bodyG.add(rbox(1.3, 0.05, 1.1, 0.02, pm, 1.7, 1.335, 0, 0, 0, 0.035));             // vinco do capô
  for (const s of [-1, 1]) bodyG.add(cbox(1.45, 0.012, 0.012, mPlastic, 1.66, 1.338, s * 0.6, 0, 0, 0.035));
  // ---- caçamba (laterais com o vão da roda de trás, piso, tampa) ----
  for (const sd of [-1, 1]) {
    const w = sideShape(s => { s.moveTo(-2.52, 0.6); archPts(s, XR, 0.6); s.lineTo(-0.52, 0.6); s.lineTo(-0.52, 1.36); s.lineTo(-2.52, 1.36); s.lineTo(-2.52, 0.6); }, 0.08, 0.025, pm);
    w.position.z = sd * (HW - 0.04); bodyG.add(w);
    bodyG.add(rbox(2.02, 0.05, 0.13, 0.02, dm, -1.52, 1.385, sd * (HW - 0.045)));          // friso creme na borda
    bodyG.add(rbox(1.08, 0.22, 0.3, 0.05, pm, XR, 1.0, sd * (HW - 0.22)));               // caixa da roda (por dentro)
    bodyG.add(at(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16), mBlack), -0.85, 1.15, sd * (HW + 0.002), Math.PI / 2, 0, 0));   // tampa do tanque
  }
  bodyG.add(cbox(2.0, 0.06, 1.92, mBedLiner, -1.52, 0.9, 0));                                 // piso
  for (let i = -3; i <= 3; i++) bodyG.add(cbox(1.96, 0.025, 0.05, mBedLiner, -1.52, 0.94, i * 0.24));   // nervuras
  bodyG.add(cbox(0.08, 0.76, 2 * HW - 0.02, pm, -0.5, 0.98, 0));                         // parede da frente da caçamba
  bodyG.add(rbox(0.08, 0.76, 2 * HW, 0.025, pm, -2.5, 0.98, 0));                         // tampa traseira
  bodyG.add(rbox(0.04, 0.05, 0.36, 0.015, mBlack, -2.545, 1.24, 0));                          // puxador
  bodyG.add(decal(adressLogo(), 0.98, 0.37, -2.545, 0.94, 0, 1).rotateY(-Math.PI / 2));
  for (const s of [-1, 1]) bodyG.add(rbox(0.06, 0.34, 0.12, 0.02, mTail, -2.53, 1.14, s * (HW - 0.08)));   // lanternas
  bodyG.add(rbox(0.22, 0.16, 2.02, 0.04, mSteel, -2.64, 0.56, 0));                            // para-choque de degrau
  bodyG.add(cbox(0.2, 0.06, 0.12, mSteel, -2.8, 0.5, 0)); bodyG.add(ball(0.045, mChrome, -2.88, 0.56, 0));   // engate
  // ---- cabine: teto, colunas, vidros, interior escuro ----
  const WIN = [[-0.36, BELT + 0.02], [0.88, BELT + 0.02], [0.5, ROOF - 0.04], [-0.36, ROOF - 0.04]];
  { const s = new THREE.Shape(); WIN.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 2 * HW - 0.08, bevelEnabled: false }); g.translate(0, 0, -(HW - 0.04));
    const cabIn = new THREE.Mesh(g, CAB_IN); cabIn.receiveShadow = true; bodyG.add(dynamic(cabIn));
    const wg = new THREE.ShapeGeometry(s);
    for (const sd of [-1, 1]) { const p = new THREE.Mesh(wg, GLASS); p.position.z = sd * (HW - 0.035); p.renderOrder = 1; bodyG.add(dynamic(p)); } }
  bodyG.add(rbox(1.02, 0.09, 2 * HW + 0.02, 0.04, dm, 0.06, ROOF + 0.02, 0));            // teto creme (como o da van)
  bodyG.add(rbox(0.9, 0.04, 2 * HW - 0.2, 0.015, pm, 0.06, ROOF - 0.03, 0));
  for (const sd of [-1, 1]) {
    bodyG.add(rod(V(0.9, BELT, sd * (HW - 0.05)), V(0.5, ROOF - 0.02, sd * (HW - 0.06)), 0.05, pm, 10));   // coluna A
    bodyG.add(rbox(0.12, ROOF - BELT + 0.02, 0.08, 0.025, pm, -0.4, (ROOF + BELT) / 2, sd * (HW - 0.045)));   // coluna B
    bodyG.add(cbox(0.015, BELT - 0.62, 0.01, mPlastic, -0.38, (BELT + 0.62) / 2, sd * (HW + 0.004)));   // vincos da porta
    bodyG.add(cbox(0.015, BELT - 0.66, 0.01, mPlastic, 0.9, (BELT + 0.66) / 2, sd * (HW + 0.004)));
    bodyG.add(rbox(0.2, 0.05, 0.04, 0.015, mBlack, -0.12, 1.24, sd * (HW + 0.012)));          // maçaneta
    bodyG.add(decal(adressLogo(), 0.86, 0.32, 0.26, 0.98, sd * (HW + 0.006), sd));            // logotipo na porta
    bodyG.add(decal(mudMat(), 5.12, 0.56, 0, 0.84, sd * (HW + 0.009), sd));                     // barro
    bodyG.add(cbox(0.06, 0.05, 0.2, mBlack, 0.76, 1.5, sd * (HW + 0.08)));                    // retrovisor
    bodyG.add(rbox(0.14, 0.26, 0.11, 0.03, pm, 0.74, 1.6, sd * (HW + 0.2)));
    bodyG.add(cbox(0.02, 0.2, 0.08, GLASS_DK, 0.665, 1.6, sd * (HW + 0.2)));
    bodyG.add(rbox(1.25, 0.06, 0.2, 0.025, mSteel, 0.24, 0.54, sd * (HW + 0.08)));            // estribo
    // para-lamas de plástico (frente e trás)
    for (const ax of [XF, XR]) { const f = arcShell(0.66, 0.12, Math.PI - 0.12, 0.26, mPlastic, 26, 0.05); f.position.set(ax, WR, sd * (HW + 0.02)); bodyG.add(f); }
    // caixas de roda escuras (por dentro do vão)
    { const f = arcShell(0.6, 0.15, Math.PI - 0.15, 2 * HW - 0.5, mBlack, 22, 0.02); f.position.set(XF, WR, 0); bodyG.add(f); }
    // (atrás, o arco inteiro só junto da roda, dentro da caixa da roda; no meio só as pontas baixas, para não furar o piso da
    //  caçamba: antes uma lombada preta aparecia na caçamba vazia)
    { const f = arcShell(0.6, 0.15, Math.PI - 0.15, 0.07, mBlack, 22, 0.02); f.position.set(XR, WR, sd * 0.735); bodyG.add(f); }
    for (const [a0, a1] of [[0.15, 0.7], [Math.PI - 0.7, Math.PI - 0.15]]) { const f = arcShell(0.6, a0, a1, 0.7, mBlack, 5, 0.02); f.position.set(XR, WR, sd * 0.35); bodyG.add(f); }
  }
  bodyG.add(rbox(0.06, ROOF - BELT, 2 * HW - 0.02, 0.02, pm, -0.43, (ROOF + BELT) / 2 - 0.02, 0));   // traseira da cabine
  bodyG.add(cbox(0.012, 0.4, 1.3, GLASS_DK, -0.465, BELT + 0.29, 0));                         // vidro de trás
  // para-brisa
  { const a = V(0.9, BELT + 0.02), b = V(0.5, ROOF - 0.03), len = a.distanceTo(b), ang = Math.atan2(b.y - a.y, b.x - a.x);
    const p = at(new THREE.Mesh(new THREE.BoxGeometry(len, 0.02, 2 * HW - 0.16), GLASS), (a.x + b.x) / 2 + 0.01, (a.y + b.y) / 2, 0, 0, 0, ang); p.renderOrder = 1; bodyG.add(dynamic(p));
    for (const s of [-1, 1]) bodyG.add(cbox(0.42, 0.015, 0.02, mBlack, 0.88, BELT + 0.06, s * 0.35, 0, s * 0.35, 0.1)); }   // limpadores
  // painel, banco e volante (vistos pelas janelas)
  bodyG.add(cbox(0.3, 0.16, 2 * HW - 0.14, mBlack, 0.72, BELT - 0.02, 0));
  bodyG.add(rbox(0.5, 0.12, 1.8, 0.05, mSeat, -0.08, 1.0, 0));
  bodyG.add(rbox(0.12, 0.56, 1.8, 0.05, mSeat, -0.3, 1.32, 0, 0, 0, -0.08));
  { const w = mesh(new THREE.TorusGeometry(0.12, 0.018, 8, 22), mBlack); w.position.set(0.2, 1.36, -0.46); w.rotation.set(0, Math.PI / 2, 0.55); bodyG.add(w);
    bodyG.add(rod(V(0.2, 1.36, -0.46), V(0.62, 1.24, -0.46), 0.022, mBlack, 8)); }
  // ---- frente: grade, faróis redondos, para-choque de impulsão ----
  bodyG.add(rbox(0.06, 0.4, 1.12, 0.02, mBlack, 2.535, 0.98, 0));
  for (let i = 0; i < 4; i++) bodyG.add(cbox(0.03, 0.035, 1.08, mChrome, 2.57, 0.84 + i * 0.09, 0));
  for (const s of [-1, 1]) {
    bodyG.add(cylX(0.13, 0.05, mChrome, 2.54, 1.02, s * 0.76, 24)); bodyG.add(cylX(0.105, 0.06, mHead, 2.55, 1.02, s * 0.76, 24));
    bodyG.add(rbox(0.04, 0.07, 0.16, 0.015, mAmber, 2.54, 0.8, s * 0.78));
  }
  bodyG.add(rbox(0.2, 0.2, 2.06, 0.05, mSteel, 2.6, 0.64, 0));                                // para-choque
  bodyG.add(tube([V(2.66, 0.72, -0.62), V(2.74, 1.06, -0.6), V(2.76, 1.26, -0.5), V(2.76, 1.3, 0), V(2.76, 1.26, 0.5), V(2.74, 1.06, 0.6), V(2.66, 0.72, 0.62)], 0.05, mSteel, 60, 10));   // impulsão
  for (const s of [-1, 1]) { bodyG.add(rod(V(2.66, 0.72, s * 0.22), V(2.76, 1.27, s * 0.22), 0.04, mSteel, 10)); bodyG.add(rod(V(2.76, 1.0, s * 0.6), V(2.76, 1.0, s * 0.22), 0.035, mSteel, 10)); }
  bodyG.add(rbox(0.16, 0.1, 1.0, 0.03, mSteel, 2.66, 0.5, 0, 0, 0, 0.25));                    // protetor de baixo
  for (const s of [-1, 1]) { bodyG.add(cylX(0.085, 0.1, mSteel, 2.78, 1.4, s * 0.36, 18)); bodyG.add(cylX(0.068, 0.11, mAux, 2.8, 1.4, s * 0.36, 18)); bodyG.add(cbox(0.04, 0.1, 0.04, mSteel, 2.77, 1.33, s * 0.36)); }   // faróis auxiliares
  // chassi (visto entre as rodas)
  for (const s of [-1, 1]) bodyG.add(cbox(4.7, 0.14, 0.1, mBlack, 0, 0.5, s * 0.52));
  bodyG.add(cbox(0.18, 0.12, 0.9, mBlack, -2.1, 0.46, 0.3)); bodyG.add(cylX(0.04, 1.3, mSteel, -1.6, 0.42, 0.62, 10));   // escapamento
  // ---- carga presa na caçamba (y do piso = 0.93) ----
  const cargo = dynamic(new THREE.Group()); cargo.name = 'cargo'; bodyG.add(cargo);   // (a carga original: fica escondida quando outra é equipada)
  const F = 0.93;
  const put = (o, x, z, ry = 0, y = F) => { o.position.set(x, y, z); o.rotation.y = ry; cargo.add(o); return o; };
  put(parcel(0.62, 0.5, 0.72), -2.02, -0.46, 0.04);
  put(parcel(0.42, 0.3, 0.44, mKraftDk), -2.04, -0.42, -0.12, F + 0.5);
  put(parcel(0.56, 0.44, 0.58), -2.0, 0.42, -0.05);
  put(crate(0.62, 0.5, 0.64), -1.24, -0.44, 0.02);
  put(sack(0.6, 0.2), -1.26, 0.44, 0.1);
  { const c = new THREE.Group(), pr = [[0.0, 0], [0.17, 0.0], [0.18, 0.04], [0.18, 0.36], [0.15, 0.44], [0.1, 0.5], [0.1, 0.58], [0.12, 0.6], [0.0, 0.62]].map(([x, y]) => new THREE.Vector2(x, y));
    c.add(mesh(new THREE.LatheGeometry(pr, 24), mMilk)); c.add(cbox(0.02, 0.06, 0.26, mMilk, 0, 0.52, 0)); put(c, -0.78, 0.6); put(c.clone(), -0.78, 0.2); }
  // cintas laranja por cima da carga, presas no friso
  for (const [x, top] of [[-2.0, 1.45], [-1.24, 1.45]]) {
    const yA = x < -1.6 ? F + 0.82 : F + 0.53, yB = x < -1.6 ? F + 0.46 : F + 0.44;
    cargo.add(band([V(x, 1.37, -(HW - 0.06)), V(x, yA - 0.05, -0.86), V(x, yA + 0.01, -0.74), V(x, yA + 0.01, -0.12), V(x, yB + 0.01, 0.12), V(x, yB + 0.01, 0.74), V(x, yB - 0.05, 0.86), V(x, 1.37, HW - 0.06)], 0.07, mStrap));
    cargo.add(rbox(0.1, 0.12, 0.08, 0.02, mBuckle, x, (1.37 + yB) / 2 + 0.03, 0.9));
    void top;
  }
  // ---- motorista na cabine (o personagem, menor, visto pela janela; pernas escondidas) ----
  const drv = buildSeated(0.44, { legs: false });
  bodyG.add(dynamic(drv.group));
  poseSeated(drv, { pelvis: V(-0.02, 1.13, -0.46), tilt: -0.08, lean: 0.06, hands: [V(0.15, 1.36, -0.56), V(0.15, 1.36, -0.36)], pole: { x: -0.4, y: -0.8, z: 0.35 } });
  const cabHead = dynamic(drv.rig.head); drv.rig.head.rotation.order = 'YXZ';
  if (drv.cap) dynamic(drv.cap);
  bakeStatic(drv.body);
  // ---- rodas (frente esterça) ----
  const wheels = [], steer = [];
  for (const [ax, sd] of [[XF, 1], [XF, -1], [XR, 1], [XR, -1]]) {
    const piv = new THREE.Group(); piv.position.set(ax, WR, sd * PK.TZ); root.add(piv);
    const spin = new THREE.Group(); piv.add(spin); spin.add(pickupWheel());
    wheels.push(spin); if (ax === XF) steer.push(piv);
  }
  bakeStatic(cargo); bakeStatic(bodyG);
  root.traverse(o => { if (o.isMesh && o.material !== GLASS && o.material !== CAB_IN) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, bodyG, wheels, steer, cargo, drv, cabHead };
}


// ---- estruturas da caçamba (Shop → Caçamba) e a área de carga ----
const mBedWood = M('#b08150', { roughness: 0.8 }), mBedWoodLt = M('#c8996a', { roughness: 0.78 }), mBedWoodDk = M('#7a5432', { roughness: 0.85 });
const mFrameTube = M('#5d636b', { roughness: 0.4, metalness: 0.55 });
/** 1 Madeira de sítio: laterais baixas de tábuas (2 por lado) em fueiros encaixados na borda, e a tábua da frente junto à cabine. */
function buildBedWood() {
  const g = new THREE.Group(); g.name = 'bed-1';
  const y0 = 1.41, xs = [-2.43, -1.84, -1.2, -0.6], len = 1.98, xc = -1.515;
  for (const sd of [-1, 1]) {
    for (const x of xs) {
      g.add(rbox(0.065, 0.42, 0.065, 0.012, mBedWoodDk, x, y0 + 0.17, sd * 0.995));                             // fueiro
      g.add(cbox(0.1, 0.05, 0.1, mSteel, x, y0 - 0.005, sd * 0.995));                                          // encaixe na borda
    }
    for (const [k, y] of [[0, y0 + 0.09], [1, y0 + 0.25]]) {
      g.add(rbox(len, 0.12, 0.035, 0.01, k ? mBedWoodLt : mBedWood, xc, y, sd * 0.955));
      for (const x of xs) g.add(ball(0.012, mSteel, x, y, sd * 0.935));                                          // pregos
    }
  }
  for (const [k, y] of [[0, y0 + 0.09], [1, y0 + 0.25]]) g.add(rbox(0.035, 0.12, 1.9, 0.01, k ? mBedWoodLt : mBedWood, -0.53, y, 0));   // frente
  bakeStatic(g);
  return g;
}
const FEIRA = { y0: 2.05, apex: 0.27, zr: 0.97, x0: -2.5, x1: -0.54 };
/** Altura da lona da Feira livre na posição z (arco elíptico). */
const feiraArch = z => FEIRA.y0 + FEIRA.apex * Math.sqrt(Math.max(0, 1 - (z / FEIRA.zr) ** 2));
let STRIPES = null, VALANCE = null;
const stripeMat = () => STRIPES || (STRIPES = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, map: canvasTex(256, 64, (g, w, h) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff3dc' : '#e8661a'; g.fillRect(i * w / 8, 0, w / 8, h); }
  g.fillStyle = 'rgba(0,0,0,0.06)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
}) }), STRIPES.map.wrapS = THREE.RepeatWrapping, STRIPES);   // (as listras se repetem por toda a lona: u vai de 0 a 3)
const valanceMat = () => VALANCE || (VALANCE = new THREE.MeshStandardMaterial({ roughness: 0.85, side: THREE.DoubleSide, transparent: true, alphaTest: 0.5, map: canvasTex(512, 64, (g, w, h) => {
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 2 ? '#fff3dc' : '#e8661a';
    g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 32, h * 0.6); g.arc(i * 32 + 16, h * 0.6, 16, 0, Math.PI); g.closePath(); g.fill();
  }
}) }));
/** 2 Feira livre: armação de tubos com lona listrada em arco por cima e o babado recortado nas bordas (laterais e traseira abertas). */
function buildBedFeira() {
  const g = new THREE.Group(); g.name = 'bed-2';
  const { y0, zr, x0, x1 } = FEIRA, xs = [-2.43, -1.5, -0.58];
  for (const x of xs) {
    const pts = []; for (let i = 0; i <= 16; i++) { const z = -zr + 2 * zr * i / 16; pts.push(V(x, feiraArch(z) - 0.02, z)); }
    g.add(tube(pts, 0.022, mFrameTube, 32, 8));                                                                 // arco
    for (const sd of [-1, 1]) { g.add(rod(V(x, 1.4, sd * 0.955), V(x, y0 - 0.02, sd * zr), 0.024, mFrameTube, 8)); g.add(cbox(0.08, 0.05, 0.08, mSteel, x, 1.415, sd * 0.955)); }
  }
  g.add(rod(V(xs[0], y0 + FEIRA.apex - 0.02, 0), V(xs[2], y0 + FEIRA.apex - 0.02, 0), 0.02, mFrameTube, 8));      // cumeeira
  for (const sd of [-1, 1]) g.add(rod(V(xs[0], y0 - 0.02, sd * zr), V(xs[2], y0 - 0.02, sd * zr), 0.018, mFrameTube, 8));
  // lona: superfície em arco (listras ao longo do comprimento)
  const NZ = 24, pos = [], uv = [], idx = [];
  for (let j = 0; j <= NZ; j++) {
    const z = -zr - 0.03 + 2 * (zr + 0.03) * j / NZ, y = feiraArch(Math.min(zr, Math.abs(z)) * Math.sign(z)) + 0.012;
    for (const [i, x] of [[0, x0], [1, x1]]) { pos.push(x, y, z); uv.push(j / NZ * 3, i); }
  }
  for (let j = 0; j < NZ; j++) { const a = j * 2, b = a + 2; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); cg.setIndex(idx); cg.computeVertexNormals();
  const canvas = new THREE.Mesh(cg, stripeMat()); g.add(canvas);
  // babado: nas laterais e na traseira
  for (const sd of [-1, 1]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 0.16), valanceMat()); v.position.set((x0 + x1) / 2, y0 - 0.07, sd * (zr + 0.035)); g.add(v); }
  { const v = new THREE.Mesh(new THREE.PlaneGeometry(2 * zr + 0.06, 0.16), valanceMat()); v.position.set(x0, y0 - 0.07, 0); v.rotation.y = Math.PI / 2; g.add(v); }
  { const sh = new THREE.Shape(); sh.moveTo(-zr - 0.03, y0); for (let i = 0; i <= 16; i++) { const z = -zr + 2 * zr * i / 16; sh.lineTo(z, feiraArch(z) + 0.012); } sh.lineTo(zr + 0.03, y0); sh.lineTo(zr + 0.03, y0 - 0.02); sh.lineTo(-zr - 0.03, y0 - 0.02); sh.closePath();
    const f = new THREE.Mesh(new THREE.ShapeGeometry(sh), stripeMat()); f.rotation.y = Math.PI / 2; f.position.x = x1 + 0.005; g.add(f); }   // fecha a frente (junto à cabine)
  bakeStatic(g);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
/** Área de carga da caçamba (estrutura bed): piso das nervuras, entre a tampa e a parede da frente, sem entrar nas caixas de
 *  roda. A escala da carga é a mesma nas 3 estruturas (a da caçamba aberta); na Feira livre ela só é aceita se, nesse tamanho,
 *  ficar toda por baixo da lona (com 5 cm de folga) — nada encolhe para caber. */
function pickupArea(bed) {
  const a = { x0: -2.44, x1: -0.56, zw: 0.92, y: 0.953, s: 0.8, sMin: 0.6,
    ok: (x, y, z) => !(x > -2.01 && x < -0.89 && y < 1.13 && Math.abs(z) > 0.63) };
  if (bed === 2) { a.check = (x, y, z) => y <= feiraArch(Math.min(Math.abs(z), FEIRA.zr)) - 0.05; a.checkWhy = 'passa da lona da Feira livre'; }
  return a;
}

function createPickup() {
  const mats = { paint: linkedPaint(PAINT_S), cream: mCream.clone() };   // (pintura e detalhe só desta caminhonete)
  const Vm = buildPickupModel(mats);
  const root = Vm.root;
  let spin = 0, steerA = 0, headYaw = 0, riderOn = true, bed = 0, sq = 0;
  const beds = [null, null, null];
  const slot = cargoSlot({ parent: Vm.bodyG, orig: Vm.cargo, area: () => pickupArea(bed), mats: () => ({ paint: mats.paint, detail: mats.cream }) });
  function setBed(i) {
    if (i === bed) return;
    if (beds[bed]) beds[bed].visible = false;
    if (i && !beds[i]) { beds[i] = dynamic(i === 1 ? buildBedWood() : buildBedFeira()); Vm.bodyG.add(beds[i]); }
    if (beds[i]) beds[i].visible = true;
    bed = i;
  }
  /** Visual salvo: { paint, detail, bed (0 original, 1 Madeira de sítio, 2 Feira livre), cargo ('orig' | 'none' | 1..16) }. */
  function setLook(lv, o = {}) {
    lv = lv || {};
    unlinkColor(mats.paint);
    mats.paint.color.set(lv.paint || VAN_PAINT_DEFAULT);
    mats.cream.color.set(lv.detail || VAN_DETAIL_DEFAULT);
    setBed(Number.isInteger(lv.bed) && lv.bed >= 0 && lv.bed <= 2 ? lv.bed : 0);
    const c = o.force ? (lv.cargo === undefined ? 'orig' : lv.cargo) : cargoShown('pickup', lv.cargo, bed);
    slot.set(c, 'b' + bed);
    sq = slot.squat;
  }
  function tick(dt, s) {
    if (!(dt > 0)) return;
    spin = (spin - (s.moved || 0) / PK.WR) % (Math.PI * 2);
    for (const w of Vm.wheels) w.rotation.z = spin;
    const goal = s.steer !== null && s.steer !== undefined ? clamp(s.steer, -1, 1) * 0.5 : clamp(1.6 * (s.turnRate || 0) / Math.max(Math.abs(s.speed || 0), 2), -0.5, 0.5);
    steerA += (goal - steerA) * (1 - Math.exp(-9 * dt));
    for (const p of Vm.steer) p.rotation.y = -steerA;
    Vm.bodyG.rotation.set(s.roll || 0, 0, (s.pitch || 0) + sq * 0.12); Vm.bodyG.position.y = (s.sus || 0) - sq * 0.45;   // (carga pesada demais: a traseira afunda)
    slot.tick(dt, s);
    headYaw += (clamp(-(s.turnRate || 0) * 0.3, -0.45, 0.45) - headYaw) * (1 - Math.exp(-5 * dt));
    Vm.cabHead.rotation.y = headYaw;
  }
  function reset(on = riderOn) { riderOn = on; spin = 0; steerA = 0; headYaw = 0; Vm.bodyG.rotation.set(0, 0, sq * 0.12); Vm.bodyG.position.y = -sq * 0.45; slot.reset(); for (const p of Vm.steer) p.rotation.y = 0; Vm.drv.group.visible = on; Vm.cabHead.rotation.y = 0; }
  reset(true);
  return {
    object: root, kind: 'pickup',
    tick, reset,
    setRider(on) { riderOn = !!on; Vm.drv.group.visible = riderOn; },
    get riderOn() { return riderOn; },
    setCargo() {}, setLook,
    cargoWorld(out) { Vm.bodyG.updateWorldMatrix(true, false); return Vm.bodyG.localToWorld(out.set(-1.5, 1.55, 0)); },
    jolt() {},
    detach() {},
    get riderCap() { return Vm.drv.cap; },
    get _model() { return Vm; },
    get _look() { return { bed, cargo: slot.current, info: slot.info, mats, beds }; },
    /** (testes) área de carga da estrutura atual. */
    get cargoArea() { return pickupArea(bed); },
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// TRENÓ DE ENTREGAS
const SL = { RZ: 0.6, DECK: 0.44, SEAT: 0.55, BAR: 0.86, HIP: 0.42 };
const mRunnerSteel = M('#c9d0d8', { roughness: 0.25, metalness: 0.7 }), mSledWood = M('#b98250', { roughness: 0.7 }), mSledWoodDk = M('#8a5a34', { roughness: 0.75 });
const mBarEnd = M('#d33a2c', { roughness: 0.5 }), mRope = M('#d9c49a', { roughness: 0.9 }), mLampGlass = M('#ffe6a0', { emissive: '#ffb84a', emissiveIntensity: 0.9, roughness: 0.2 });
const mPennant = new THREE.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.6, side: THREE.DoubleSide });
let BLANKET = null;
const blanketMat = () => BLANKET || (BLANKET = new THREE.MeshStandardMaterial({ roughness: 0.9, map: canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#fff3dc'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff7a1a'; for (const y of [18, 54, 90]) g.fillRect(0, y, w, 12);
  g.fillStyle = 'rgba(160,70,20,0.35)'; for (const x of [22, 70, 106]) g.fillRect(x, 0, 6, h);
}) }));

function buildSledModel(mats = { paint: PAINT_S, end: mBarEnd, blanket: blanketMat() }) {
  const root = new THREE.Group(); root.name = 'sled';
  const g = new THREE.Group(); root.add(g);
  const RZ = SL.RZ, PAINT_S = mats.paint, mBarEnd = mats.end;              // (pintura e detalhe deste trenó)
  // patins (madeira pintada com a tinta da van) com a ponta curva e a lâmina de aço por baixo (trocáveis: Shop → Patins)
  const run0 = dynamic(new THREE.Group()); run0.name = 'runners-0'; g.add(run0);
  for (const sd of [-1, 1]) {
    const z = sd * RZ;
    run0.add(tube([V(-2.0, 0.17, z), V(-1.92, 0.075, z), V(-1.66, 0.06, z), V(0.6, 0.06, z), V(0.98, 0.08, z), V(1.2, 0.18, z), V(1.3, 0.36, z), V(1.24, 0.54, z), V(1.1, 0.6, z), V(0.99, 0.52, z)], 0.05, PAINT_S, 100, 10));
    run0.add(tube([V(-1.94, 0.07, z), V(-1.66, 0.03, z), V(0.6, 0.03, z), V(0.98, 0.05, z), V(1.18, 0.15, z), V(1.27, 0.3, z)], 0.025, mRunnerSteel, 80, 8));
    for (const x of [-1.6, -0.9, -0.15, 0.6]) run0.add(rod(V(x, 0.08, z), V(x, SL.DECK - 0.04, z * 0.95), 0.034, mSledWoodDk, 10));   // montantes
    run0.add(ball(0.05, mSledWoodDk, 0.99, 0.52, z));
  }
  for (const x of [-1.6, -0.9, -0.15, 0.6]) g.add(rbox(0.09, 0.06, 2 * RZ + 0.1, 0.02, mSledWoodDk, x, SL.DECK - 0.05, 0));   // travessas
  for (let i = 0; i < 6; i++) { const z = -RZ + 0.03 + i * (2 * RZ - 0.06) / 5; g.add(rbox(2.82, 0.05, 0.19, 0.018, mSledWood, -0.45, SL.DECK, z)); }   // ripas do assoalho
  // grade baixa em volta da carga (atrás do assento)
  for (const sd of [-1, 1]) {
    g.add(rod(V(-1.84, SL.DECK + 0.3, sd * (RZ + 0.02)), V(-0.24, SL.DECK + 0.3, sd * (RZ + 0.02)), 0.025, mSledWoodDk, 8));
    for (const x of [-1.82, -1.3, -0.78, -0.26]) g.add(rod(V(x, SL.DECK, sd * (RZ + 0.02)), V(x, SL.DECK + 0.31, sd * (RZ + 0.02)), 0.02, mSledWoodDk, 8));
  }
  g.add(rod(V(-1.84, SL.DECK + 0.3, -RZ - 0.02), V(-1.84, SL.DECK + 0.3, RZ + 0.02), 0.025, mSledWoodDk, 8));
  // travessa entre as pontas curvas, com a plaquinha ADRESS
  run0.add(rod(V(1.2, 0.5, -RZ), V(1.2, 0.5, RZ), 0.03, mSledWoodDk, 10));
  run0.add(decal(adressLogo(), 0.66, 0.25, 1.24, 0.5, 0, 1).rotateY(Math.PI / 2));
  bakeStatic(run0);
  // assento: manta dobrada (creme com listras laranja)
  g.add(rbox(0.62, 0.11, 1.02, 0.05, mats.blanket, SL.HIP - 0.06, SL.DECK + 0.075, 0));
  // lampião (traseira esquerda) e flâmula (traseira direita)
  g.add(rod(V(-1.9, SL.DECK, -RZ), V(-1.9, 1.38, -RZ), 0.02, mSledWoodDk, 8));
  g.add(rod(V(-1.9, 1.36, -RZ), V(-1.78, 1.36, -RZ), 0.015, mSteel, 6));
  const lamp = dynamic(new THREE.Group()); lamp.position.set(-1.76, 1.2, -RZ); g.add(lamp);
  lamp.add(cbox(0.1, 0.02, 0.1, mSteel, 0, 0.14, 0)); lamp.add(cbox(0.085, 0.13, 0.085, mLampGlass, 0, 0.065, 0)); lamp.add(cbox(0.11, 0.02, 0.11, mSteel, 0, -0.005, 0));
  g.add(rod(V(-1.9, SL.DECK, RZ), V(-1.9, 1.62, RZ), 0.012, mSledWoodDk, 6));
  const flag = new THREE.Group(); flag.position.set(-1.9, 1.62, RZ); g.add(dynamic(flag));
  { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-0.42, -0.08); sh.lineTo(0, -0.2); sh.closePath(); const f = mesh(new THREE.ShapeGeometry(sh), mPennant); f.castShadow = true; flag.add(f); }
  // barra de direção (gira com A/D); os pés apoiam nas pontas
  const bar = dynamic(new THREE.Group()); bar.position.set(SL.BAR, SL.DECK + 0.04, 0); g.add(bar);
  bar.add(rbox(0.09, 0.06, 1.0, 0.025, mSledWoodDk, 0, 0.03, 0));
  for (const sd of [-1, 1]) bar.add(rbox(0.1, 0.07, 0.14, 0.025, mBarEnd, 0, 0.035, sd * 0.47));
  bar.add(cylX(0.035, 0.02, mSteel, 0, 0.07, 0, 12).rotateZ(Math.PI / 2));
  const barEnds = [new THREE.Object3D(), new THREE.Object3D()]; barEnds[0].position.set(0.02, 0.07, -0.44); barEnds[1].position.set(0.02, 0.07, 0.44); bar.add(...barEnds);
  // carga: caixas amarradas atrás do assento
  const cargo = dynamic(new THREE.Group()); cargo.name = 'cargo'; g.add(cargo);   // (a carga original: fica escondida quando outra é equipada)
  const D = SL.DECK + 0.025;
  const put = (o, x, z, ry = 0, y = D) => { o.position.set(x, y, z); o.rotation.y = ry; cargo.add(o); return o; };
  put(parcel(0.56, 0.42, 0.52), -1.52, -0.28, -0.04);
  put(sack(0.5, 0.17), -1.52, 0.3, 0.06);
  put(parcel(0.58, 0.46, 0.52), -0.98, -0.28, 0.05);
  put(parcel(0.52, 0.4, 0.5, mKraftDk), -0.98, 0.3, -0.06);
  put(parcel(0.44, 0.36, 0.44), -0.42, -0.24, -0.08);
  put(crate(0.42, 0.34, 0.46), -0.42, 0.3, 0.04);
  put(parcel(0.4, 0.28, 0.4, mKraftDk), -0.95, -0.12, 0.2, D + 0.46);
  // cordas por cima das caixas, presas na grade
  for (const x of [-1.52, -1.0, -0.42]) {
    const top = x < -1.2 ? D + 0.43 : x < -0.7 ? D + 0.47 : D + 0.4;
    cargo.add(tube([V(x, SL.DECK + 0.3, -(RZ + 0.02)), V(x, top - 0.02, -0.46), V(x, top + 0.02, -0.1), V(x, top + 0.02, 0.1), V(x, top - 0.02, 0.46), V(x, SL.DECK + 0.3, RZ + 0.02)], 0.015, mRope, 40, 6));
  }
  cargo.add(tube([V(-1.84, SL.DECK + 0.3, 0), V(-1.5, D + 0.45, 0.02), V(-1.0, D + 0.5, 0.02), V(-0.42, D + 0.42, 0.0), V(-0.24, SL.DECK + 0.3, 0.0)], 0.015, mRope, 50, 6));
  // o personagem sentado na manta, pés na barra e a corda de direção nas mãos
  const rider = buildSeated(0.9);
  g.add(dynamic(rider.group));
  // corda de direção: das pontas da barra até as mãos (refeita a cada quadro)
  const ropes = [0, 1].map(() => { const m = mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6, 1), mRope); m.castShadow = true; g.add(dynamic(m)); return m; });
  bakeStatic(cargo); bakeStatic(g);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  rider.group.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
  return { root, g, bar, barEnds, flag, cargo, rider, ropes, lamp, runners: [run0] };
}
// ---- patins alternativos (mesma bitola RZ: os rastros não mudam) ----
const mBentWood = M('#c4925a', { roughness: 0.62 }), mBentWoodDk = M('#9a6a3a', { roughness: 0.7 }), mPolish = M('#f1f4f7', { roughness: 0.22, metalness: 0.5 });
/** 1 Madeira curvada: patins grossos de madeira natural com as pontas bem altas que enrolam para trás (voluta), sapata de ferro
 *  por baixo e montantes pintados (a pintura do trenó). */
function buildRunnersWood(paint) {
  const g = new THREE.Group(); g.name = 'runners-1';
  const RZ = SL.RZ;
  for (const sd of [-1, 1]) {
    const z = sd * RZ;
    g.add(tube([V(-2.06, 0.3, z), V(-2.0, 0.16, z), V(-1.86, 0.08, z), V(-1.6, 0.065, z), V(0.6, 0.065, z), V(1.0, 0.1, z), V(1.28, 0.3, z), V(1.42, 0.62, z), V(1.4, 0.86, z), V(1.24, 0.98, z), V(1.07, 0.92, z), V(1.04, 0.79, z), V(1.14, 0.73, z), V(1.22, 0.8, z)], 0.058, mBentWood, 140, 12));
    g.add(tube([V(-1.98, 0.13, z), V(-1.86, 0.035, z), V(-1.6, 0.022, z), V(0.6, 0.022, z), V(1.0, 0.055, z), V(1.26, 0.24, z)], 0.02, mSteel, 80, 8));   // sapata de ferro
    g.add(ball(0.06, mBentWood, -2.06, 0.3, z));
    for (const x of [-1.6, -0.9, -0.15, 0.6]) g.add(rod(V(x, 0.1, z), V(x, SL.DECK - 0.04, z * 0.95), 0.034, paint, 10));   // montantes pintados
    for (const x of [-1.6, -0.9, -0.15, 0.6]) g.add(cbox(0.09, 0.03, 0.1, mBentWoodDk, x, 0.115, z));                 // calços
  }
  g.add(rod(V(1.4, 0.62, -RZ), V(1.4, 0.62, RZ), 0.032, paint, 10));                                                    // travessa da frente
  g.add(decal(adressLogo(), 0.66, 0.25, 1.44, 0.62, 0, 1).rotateY(Math.PI / 2));
  bakeStatic(g);
  return g;
}
/** 2 Lâmina polida: patins de aço polido estreitos e altos (lâmina), com a ponta em gancho; trilho de cima e montantes pintados. */
function buildRunnersSteel(paint) {
  const g = new THREE.Group(); g.name = 'runners-2';
  const RZ = SL.RZ;
  const path = [[-1.96, 0.16], [-1.88, 0.06], [-1.7, 0.035], [0.6, 0.035], [0.95, 0.05], [1.17, 0.14], [1.29, 0.32], [1.28, 0.5], [1.18, 0.58], [1.08, 0.53]];
  const curve = new THREE.CatmullRomCurve3(path.map(([x, y]) => V(x, y, 0)), false, 'centripetal');
  const N = 120, pts = curve.getSpacedPoints(N);
  for (const sd of [-1, 1]) {
    const z = sd * RZ, pos = [], idx = [];
    for (let i = 0; i <= N; i++) {                                                                                       // lâmina: fita alta e fina (seção em losango)
      const p = pts[i], q = pts[Math.min(N, i + 1)], r = pts[Math.max(0, i - 1)], tx = q.x - r.x, ty = q.y - r.y, L = Math.hypot(tx, ty) || 1, nx = -ty / L, ny = tx / L;
      const h = 0.085;
      pos.push(p.x - nx * 0.012, p.y - ny * 0.012, z, p.x + nx * h / 2, p.y + ny * h / 2, z - 0.011, p.x + nx * h, p.y + ny * h, z, p.x + nx * h / 2, p.y + ny * h / 2, z + 0.011);
    }
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = a + 4, d = b + 4; idx.push(a, c, b, b, c, d); }
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals();
    g.add(mesh(bg, mPolish));
    g.add(tube(path.slice(0, 7).map(([x, y], i) => V(x, y + (i < 3 ? 0.1 : 0.095), z)), 0.022, paint, 90, 8));     // trilho pintado por cima da lâmina
    for (const x of [-1.6, -0.9, -0.15, 0.6]) g.add(rod(V(x, 0.12, z), V(x, SL.DECK - 0.04, z * 0.95), 0.03, paint, 10));   // montantes
    g.add(ball(0.035, mPolish, 1.08, 0.53, z));
  }
  g.add(rod(V(1.2, 0.5, -RZ), V(1.2, 0.5, RZ), 0.028, paint, 10));
  g.add(decal(adressLogo(), 0.66, 0.25, 1.24, 0.5, 0, 1).rotateY(Math.PI / 2));
  bakeStatic(g);
  return g;
}
/** Área de carga do trenó: assoalho atrás do assento, dentro da grade baixa e sem passar dos patins. */
const SLED_AREA = { x0: -1.8, x1: -0.14, zw: 0.58, y: SL.DECK + 0.025, s: 0.7, sMin: 0.5, turn: { 11: true } };   // (11: a antena fica atrás, longe do personagem)
const blanketTex = new Map();
/** Manta do assento com as listras na cor do detalhe (null = a original). */
function blanketMap(hex) {
  if (!hex) return blanketMat().map;
  if (blanketTex.has(hex)) return blanketTex.get(hex);
  const t = canvasTex(128, 128, (g, w, h) => {
    g.fillStyle = '#fff3dc'; g.fillRect(0, 0, w, h);
    g.fillStyle = hex; for (const y of [18, 54, 90]) g.fillRect(0, y, w, 12);
    g.fillStyle = 'rgba(60,30,10,0.3)'; for (const x of [22, 70, 106]) g.fillRect(x, 0, 6, h);
  });
  blanketTex.set(hex, t); return t;
}

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3();
/** Estica o cilindro unitário m entre a e b (coordenadas do pai). */
export function stretch(m, a, b) {
  _d.subVectors(b, a); const L = _d.length();
  m.position.copy(a).addScaledVector(_d, 0.5); m.scale.set(1, Math.max(1e-3, L), 1); m.quaternion.setFromUnitVectors(UP, _d.normalize());
}

// rastros dos patins: duas faixas no chão (mundo) que somem pela idade e pela distância; só onde há neve
const TRAIL_N = 64, TRAIL_LIFE = 3.2, TRAIL_LEN = 9, TRAIL_W = 0.13;
function snowAt(x, z) {
  const V2 = SNOWV;
  if (!V2) return false;
  const hw = 4.25;
  for (const r of V2.ramps) if (x > r.x0 - 0.3 && x < r.x1 + 0.3 && z > r.z0 - 0.3 && z < r.z1 + 0.3) return false;   // ladeira: asfalto
  for (const s of V2.segs) {
    if (s.type === 'cut') continue;                                                         // atalho: neve batida (deixa rastro)
    const [ax, az] = s.a, [bx, bz] = s.b, dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2));
    if (Math.hypot(x - ax - dx * t, z - az - dz * t) < hw) return false;                   // asfalto limpo (e os discos dos cruzamentos)
  }
  return V2.iceAt(x, z) < 0.05;
}
function createTrail() {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(2 * TRAIL_N * 2 * 3), col = new Float32Array(2 * TRAIL_N * 2 * 4), idx = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < TRAIL_N - 1; i++) { const A = (r * TRAIL_N + i) * 2, B = A + 2; idx.push(A, B, A + 1, A + 1, B, B + 1); }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 4)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  m.frustumCulled = false; m.renderOrder = 1; m.name = 'sled-trail';
  const pts = [[], []];                                                                    // por patim: { x, y, z, nx, nz, t, snow }
  let t = 0;
  const C = [0.55, 0.62, 0.72];                                                            // neve compactada (um pouco mais escura e azulada)
  return {
    object: m,
    clear() { pts[0].length = pts[1].length = 0; this.draw(); },
    /** p: [{x,y,z}, {x,y,z}] pontos de contato dos patins; nx/nz: lado (normal da direção). */
    push(dt, p, nx, nz, moving) {
      t += dt;
      for (let r = 0; r < 2; r++) {
        const L = pts[r], last = L[L.length - 1];
        if (moving && (!last || Math.hypot(p[r].x - last.x, p[r].z - last.z) > 0.22)) {
          L.push({ x: p[r].x, y: p[r].y, z: p[r].z, nx, nz, t, snow: snowAt(p[r].x, p[r].z) });
          if (L.length > TRAIL_N) L.shift();
        }
        while (L.length && t - L[0].t > TRAIL_LIFE) L.shift();
      }
      this.draw(p);
    },
    draw(head) {
      for (let r = 0; r < 2; r++) {
        const L = pts[r];
        let acc = 0;
        for (let i = 0; i < TRAIL_N; i++) {
          const k = L.length - 1 - i, q = L[k], v = (r * TRAIL_N + i) * 2;
          if (!q) { for (const j of [v, v + 1]) col[j * 4 + 3] = 0; continue; }
          const prev = i === 0 ? (head ? head[r] : q) : L[k + 1];
          acc += Math.hypot(q.x - prev.x, q.z - prev.z);
          const age = (t - q.t) / TRAIL_LIFE, fade = q.snow ? Math.max(0, 1 - age) * Math.max(0, 1 - acc / TRAIL_LEN) * Math.min(1, acc / 0.5) : 0;
          for (let sdi = 0; sdi < 2; sdi++) {
            const j = v + sdi, sd = sdi ? 1 : -1;
            pos[j * 3] = q.x + q.nx * sd * TRAIL_W / 2; pos[j * 3 + 1] = q.y + 0.03; pos[j * 3 + 2] = q.z + q.nz * sd * TRAIL_W / 2;
            col[j * 4] = C[0]; col[j * 4 + 1] = C[1]; col[j * 4 + 2] = C[2]; col[j * 4 + 3] = 0.78 * fade;
          }
        }
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true;
    },
    get count() { return pts[0].length; },
    get visibleCount() { let n = 0; for (const L of pts) for (const q of L) if (q.snow) n++; return n; },
  };
}

function createSled() {
  const mats = { paint: linkedPaint(PAINT_S), end: mBarEnd.clone(), blanket: blanketMat().clone() };   // (pintura e detalhe só deste trenó)
  const Vm = buildSledModel(mats);
  const root = Vm.root, R = Vm.rider, trail = createTrail();
  let steer = 0, riderOn = true, t = 0, lean = 0, leanV = 0, flap = 0, swing = 0, swingV = 0, push = 0, runI = 0, sq = 0;
  const slot = cargoSlot({ parent: Vm.g, orig: Vm.cargo, area: () => SLED_AREA, mats: () => ({ paint: mats.paint, detail: mats.end }) });
  function setRunners(i) {
    if (i === runI) return;
    if (!Vm.runners[i]) { const r = dynamic(i === 1 ? buildRunnersWood(mats.paint) : buildRunnersSteel(mats.paint)); r.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); Vm.g.add(r); Vm.runners[i] = r; }
    Vm.runners[runI].visible = false; Vm.runners[i].visible = true; runI = i;
  }
  /** Visual salvo: { paint, detail, runners (0 original, 1 Madeira curvada, 2 Lâmina polida), cargo }. */
  function setLook(lv, o = {}) {
    lv = lv || {};
    unlinkColor(mats.paint);
    mats.paint.color.set(lv.paint || VAN_PAINT_DEFAULT);
    mats.end.color.set(lv.detail || '#d33a2c');
    const map = blanketMap(lv.detail || null); if (mats.blanket.map !== map) { mats.blanket.map = map; mats.blanket.needsUpdate = true; }
    setRunners(Number.isInteger(lv.runners) && lv.runners >= 0 && lv.runners <= 2 ? lv.runners : 0);
    slot.set(o.force ? (lv.cargo === undefined ? 'orig' : lv.cargo) : cargoShown('sled', lv.cargo));
    sq = slot.squat; Vm.g.position.y = -sq * 0.15;                                          // (carga pesada demais: afunda um pouco na neve)
  }
  const feet = [V(0, 0, 0), V(0, 0, 0)], hands = [V(0, 0, 0), V(0, 0, 0)], pel = V(0.2, 0, 0), endW = [V(0, 0, 0), V(0, 0, 0)];
  const cp = [new THREE.Vector3(), new THREE.Vector3()], _q = new THREE.Vector3();
  function pose(dt) {
    // bacia na manta; tronco inclina para dentro nas curvas; pés nas pontas da barra (giram com ela); mãos na corda
    pel.set(SL.HIP, SL.DECK + 0.13 + 0.13, 0);
    const c = Math.cos(steer), s = Math.sin(steer);
    for (let i = 0; i < 2; i++) {
      const sd = i ? 1 : -1, ez = sd * 0.3;
      feet[i].set(SL.BAR - 0.08 - ez * s, SL.DECK + 0.17, ez * c);   // (a barra gira com −steer: a ponta da direita vai para trás numa curva à direita)
      hands[i].set(SL.HIP + 0.34 + sd * 0.04 * s, SL.DECK + 0.52, sd * 0.2);
    }
    poseSeated(R, { pelvis: pel, tilt: -0.12, lean: 0.1 + push * 0.05, side: -lean * 0.8, twist: -steer * 0.25, head: { yaw: -steer * 0.6, pitch: 0.05, roll: lean * 0.4 },
      feet, footPitch: 0.5, hands, pole: { x: -0.2, y: -0.9, z: 0.5 }, wrist: 0.5 });
    // corda: da ponta da barra até a mão
    Vm.g.updateMatrixWorld(true);
    for (let i = 0; i < 2; i++) {
      Vm.barEnds[i].getWorldPosition(endW[i]); Vm.g.worldToLocal(endW[i]);
      R.rig.arms[i].wrist.getWorldPosition(_q); Vm.g.worldToLocal(_q);
      stretch(Vm.ropes[i], endW[i], _q);
    }
  }
  function tick(dt, s) {
    if (!(dt > 0)) return;
    t += dt;
    const speed = s.speed || 0;
    const goal = s.steer !== null && s.steer !== undefined ? clamp(s.steer, -1, 1) * 0.42 : clamp(1.4 * (s.turnRate || 0) / Math.max(Math.abs(speed), 2), -0.42, 0.42);
    steer += (goal - steer) * (1 - Math.exp(-10 * dt));
    Vm.bar.rotation.y = -steer;
    // o corpo inclina para dentro da curva (e o trenó, só um pouco, sobre os patins)
    const goalL = clamp(0.022 * (s.turnRate || 0) * Math.abs(speed), -0.3, 0.3);
    const h = Math.min(dt, 0.04);
    leanV += ((goalL - lean) * 70 - leanV * 13) * h; lean += leanV * h;
    Vm.g.rotation.x = lean * 0.25;
    Vm.g.rotation.z = (s.pitch || 0) * 0.6;
    push += ((s.drive > 0 ? 1 : 0) - push) * Math.min(1, dt * 4);
    // flâmula tremula com o vento da velocidade
    flap += dt * (3 + Math.abs(speed) * 0.6);
    Vm.flag.rotation.y = 0.15 * Math.sin(flap) + clamp(-(s.turnRate || 0) * 0.15, -0.4, 0.4);
    Vm.flag.rotation.x = 0.08 * Math.sin(flap * 1.7);
    swingV += (-(s.accel || 0) * 0.02 - swing * 40 - swingV * 4) * h; swing += swingV * h;
    Vm.lamp.rotation.z = clamp(swing, -0.4, 0.4);
    slot.tick(dt, s);
    R.group.visible = riderOn; for (const m of Vm.ropes) m.visible = riderOn;   // (sem o personagem, a corda não fica no ar)
    if (riderOn) pose(dt);
    // rastros: pontos de contato dos patins (meio da parte reta), no mundo
    if (root.parent && root.parent.parent) {
      const sc = root.parent.parent;                                                        // (o veículo está na cena do bairro)
      if (trail.object.parent !== sc) sc.add(trail.object);
      root.updateWorldMatrix(true, false);
      for (let i = 0; i < 2; i++) { cp[i].set(-1.4, 0.0, (i ? 1 : -1) * SL.RZ); root.localToWorld(cp[i]); cp[i].y = TERRAIN.h(cp[i].x, cp[i].z); }
      const hd = s.heading || 0;
      const vp = root.parent.position, air = vp.y - TERRAIN.h(vp.x, vp.z) > 0.3;          // (no ar, de helicóptero: sem rastro lá embaixo)
      trail.push(dt, cp, -Math.sin(hd), Math.cos(hd), Math.abs(speed) > 0.4 && !air);
    }
  }
  function reset(on = riderOn) {
    riderOn = on; steer = 0; lean = leanV = 0; swing = swingV = 0; push = 0; Vm.bar.rotation.y = 0; Vm.g.rotation.set(0, 0, 0); slot.reset();
    R.group.visible = on; for (const m of Vm.ropes) m.visible = on; if (on) pose(0);
    trail.clear();
  }
  reset(true);
  return {
    object: root, kind: 'sled',
    tick, reset,
    setRider(on) { riderOn = !!on; R.group.visible = riderOn; for (const m of Vm.ropes) m.visible = riderOn; if (riderOn) pose(0); },
    get riderOn() { return riderOn; },
    setCargo() {}, setLook,
    cargoWorld(out) { Vm.g.updateWorldMatrix(true, false); return Vm.g.localToWorld(out.set(-0.95, SL.DECK + 0.6, 0)); },
    get _look() { return { runners: runI, cargo: slot.current, info: slot.info, mats }; },
    get cargoArea() { return SLED_AREA; },
    jolt(k = 1) { leanV -= 0.5 * k; },
    detach() { if (trail.object.parent) trail.object.parent.remove(trail.object); trail.clear(); },
    get riderCap() { return R.cap; },
    get trail() { return trail; },
    get _model() { return Vm; },
  };
}

/** Caminhonete ou trenó (a carruagem fica em horseCart.js). */
export function createLocal(kind) {
  return kind === 'sled' ? createSled() : createPickup();
}
