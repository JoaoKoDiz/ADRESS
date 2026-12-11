// CARRUAGEM DE ENTREGAS do Bairro 24 (Medieval): carroça de duas rodas de madeira (aros de ferro, raios, cubo), caixa de
// tábuas com caixotes e encomendas, boleia com o personagem sentado segurando as rédeas, lampião e varais até um cavalo baio
// (crina e cauda escuras, mancha branca na testa, arreio de couro com coleira, sela de tiro e cilha).
// O cavalo acompanha a condução: passo (4 tempos), trote (diagonais) e galope curto conforme a velocidade, pelo que a carroça
// realmente anda (os cascos não deslizam); vira o corpo, o pescoço e a cabeça para dentro das curvas; para e descansa (cauda,
// orelhas, uma pata de trás folgada depois de um tempo parado); na ré recua devagar, passo a passo.
// Mesmo formato dos outros veículos locais (localVehicles.js). Espaço local: frente = +X, direita = +Z, cima = +Y.
import * as THREE from 'three';
import { mesh, at, dynamic, bakeStatic } from './kit.js';
import { M, PAINT_S, V, clamp, sstep, rod, tube, ball, rbox, cbox, cylZ, buildSeated, poseSeated, stretch, parcel, crate, sack, adressLogo, decal, mKraftDk } from './localVehicles.js';
import { VAN_PAINT_DEFAULT, VAN_DETAIL_DEFAULT, PLATE_TEXT, plateText } from './paint.js';
import { onLangWeak } from '../i18n.js';
import { cargoSlot, cargoShown, shade } from './rideCargo.js';

export const CART = { AX: -1.3, WR: 0.62, WZ: 1.0, HX: 1.74, HS: 1.12, BENCH: 1.42, FOOT: 1.17, SEAT: -0.3 };   // HS: escala do cavalo (o personagem tem a cabeça grande)
// cores
const HC = '#8b5a2e', HC_DK = '#5e3a1d', MANE = '#231710', POINTS = '#2a1d16', HOOF = '#3b3430', BLAZE = '#f1eadc';
const mHorse = M(HC, { roughness: 0.62 }), mHorseDk = M(HC_DK, { roughness: 0.7 }), mMane = M(MANE, { roughness: 0.85 }), mPoints = M(POINTS, { roughness: 0.75 });
const mHoof = M(HOOF, { roughness: 0.6 }), mBlaze = M(BLAZE, { roughness: 0.7 }), mEye = M('#141012', { roughness: 0.2 }), mEyeHi = M('#ffffff', { roughness: 0.3 });
const mLeather = M('#4a2c1b', { roughness: 0.6 }), mLeatherLt = M('#6b4128', { roughness: 0.6 }), mBrass = M('#c9a24a', { roughness: 0.3, metalness: 0.7 });
const mWood = M('#a8794a', { roughness: 0.75 }), mWoodLt = M('#c08f5a', { roughness: 0.75 }), mWoodDk = M('#6e4a2c', { roughness: 0.8 }), mIron = M('#3d4046', { roughness: 0.45, metalness: 0.55 });
const mPennant = new THREE.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.6, side: THREE.DoubleSide });
const mCushion = M('#8e2a24', { roughness: 0.85 }), mLampGlass = M('#ffe6a0', { emissive: '#ffb84a', emissiveIntensity: 0.9, roughness: 0.2 });

// ---------------------------------------------------------------------------------------------------------------------
// o cavalo
const LEG = { up: 0.46, low: 0.44, pas: 0.3 };
function buildLeg(front, sd) {
  // pivô (ombro/quadril) → cotovelo/jarrete → boleto → casco. Cada junta gira em Z (+ = para a frente).
  const top = new THREE.Group(), mid = new THREE.Group(), fet = new THREE.Group();
  top.add(mid); mid.add(fet); mid.position.y = -LEG.up; fet.position.y = -LEG.low;
  if (front) {
    top.add(ball(0.17, mHorse, 0.03, -0.02, 0, 1, 1.35, 0.82));                                // músculo do antebraço
    top.add(at(mesh(new THREE.CylinderGeometry(0.12, 0.085, LEG.up, 14), mHorse), 0, -LEG.up / 2, 0));
    top.add(ball(0.09, mHorse, 0, -LEG.up, 0, 1, 0.9, 0.9));                                     // joelho
  } else {
    top.add(ball(0.23, mHorse, -0.02, 0.02, 0, 1, 1.4, 0.85));                                   // coxa
    top.add(at(mesh(new THREE.CylinderGeometry(0.14, 0.085, LEG.up, 14), mHorse), 0, -LEG.up / 2, 0));
    top.add(ball(0.09, mHorse, -0.025, -LEG.up, 0, 1.25, 0.95, 0.9));                            // jarrete
  }
  mid.add(at(mesh(new THREE.CylinderGeometry(0.068, 0.06, LEG.low, 12), mPoints), 0, -LEG.low / 2, 0));   // canela (escura: "meias" pretas)
  mid.add(ball(0.075, mPoints, 0, -LEG.low, 0, 1.1, 1, 1));                                      // boleto
  fet.add(at(mesh(new THREE.CylinderGeometry(0.062, 0.07, LEG.pas - 0.1, 12), mPoints), 0.012, -(LEG.pas - 0.1) / 2, 0, 0, 0, -0.12));   // quartela
  fet.add(at(mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.11, 16), mHoof), 0.03, -LEG.pas + 0.055, 0));   // casco
  fet.add(at(mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.02, 16), mMane), 0.03, -LEG.pas + 0.115, 0));   // coroa
  return { top, mid, fet, front, sd };
}
function buildHorse() {
  const g = new THREE.Group(); g.name = 'horse';
  const body = dynamic(new THREE.Group()); g.add(body);                                           // tronco (sobe e desce no passo)
  // tronco: barril, peito e anca
  { const b = mesh(new THREE.CapsuleGeometry(0.41, 0.8, 8, 20), mHorse); b.rotation.z = Math.PI / 2; b.scale.set(1, 1, 0.86); b.position.set(-0.02, 1.27, 0); body.add(b); }
  body.add(ball(0.41, mHorse, 0.5, 1.31, 0, 1, 1.04, 0.84));                                     // peito
  body.add(ball(0.43, mHorse, -0.56, 1.34, 0, 1.05, 1.0, 0.88));                                 // anca
  body.add(ball(0.2, mHorse, 0.42, 1.6, 0, 1.4, 0.7, 0.7));                                       // cernelha
  // arreio: sela de tiro, cilha, retranca até a cauda, tirantes e as alças dos varais
  body.add(rbox(0.36, 0.1, 0.62, 0.04, mLeather, 0.3, 1.66, 0, 0.0, 0, -0.05));
  body.add(rbox(0.26, 0.06, 0.4, 0.025, mLeatherLt, 0.3, 1.72, 0));
  { const c = mesh(new THREE.TorusGeometry(0.34, 0.04, 8, 30), mLeather); c.position.set(0.3, 1.28, 0); c.rotation.y = Math.PI / 2; c.scale.set(1, 1.08, 0.94); body.add(c); }   // cilha
  body.add(tube([V(0.12, 1.66, 0), V(-0.4, 1.66, 0), V(-0.86, 1.6, 0), V(-0.98, 1.46, 0)], 0.03, mLeather, 24, 6));   // retranca
  for (const sd of [-1, 1]) {
    body.add(tube([V(-0.98, 1.46, 0), V(-0.95, 1.25, sd * 0.3), V(-0.7, 1.12, sd * 0.36)], 0.025, mLeather, 16, 6));   // rabicho
    body.add(tube([V(0.74, 1.28, sd * 0.3), V(0.3, 1.24, sd * 0.37), V(-0.2, 1.2, sd * 0.37), V(-0.7, 1.14, sd * 0.36)], 0.022, mLeatherLt, 24, 6));   // tirante
    body.add(at(mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 14), mLeather), 0.32, 1.255, sd * 0.487, 0, Math.PI / 2, 0));   // alça do varal (o varal passa por dentro)
    body.add(rod(V(0.32, 1.7, sd * 0.26), V(0.32, 1.31, sd * 0.475), 0.02, mLeather, 6));
  }
  // pescoço, crina, coleira
  const neck = dynamic(new THREE.Group()); neck.position.set(0.66, 1.46, 0); g.add(neck);
  const NA = Math.atan2(0.62, 0.4);                                                               // eixo do pescoço (para cima e para a frente)
  { const n = mesh(new THREE.CylinderGeometry(0.16, 0.27, 0.78, 18), mHorse); n.scale.set(1, 1, 0.74); n.position.set(0.2, 0.31, 0); n.rotation.z = -(Math.PI / 2 - NA); neck.add(n); }
  neck.add(ball(0.27, mHorse, 0.0, 0.0, 0, 1, 1, 0.74));
  for (let i = 0; i < 8; i++) {                                                                   // crina em mechas
    const k = i / 7, x = -0.12 + 0.42 * k, y = 0.18 + 0.58 * k;
    neck.add(ball(0.085, mMane, x - 0.04, y + 0.04, 0, 1.6, 0.8, 0.55).rotateZ(-0.5));
  }
  { const c = mesh(new THREE.TorusGeometry(0.27, 0.075, 10, 26), mLeather); c.position.set(0.1, 0.12, 0); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), V(Math.cos(NA), Math.sin(NA), 0)); neck.add(c);   // coleira
    for (const sd of [-1, 1]) neck.add(rod(V(0.02, -0.12, sd * 0.24), V(0.27, 0.36, sd * 0.2), 0.026, mBrass, 8)); }   // hames de latão
  // cabeça
  const head = dynamic(new THREE.Group()); head.position.set(0.4, 0.62, 0); neck.add(head);
  head.add(ball(0.18, mHorse, 0.02, 0.0, 0, 1.12, 1.0, 0.82));                                    // crânio
  { const f = mesh(new THREE.CylinderGeometry(0.1, 0.145, 0.46, 16), mHorse); f.scale.set(1, 1, 0.82); f.position.set(0.2, -0.16, 0); f.rotation.z = -2.19; head.add(f); }   // (ponta fina para o focinho)   // chanfro
  head.add(ball(0.115, mHorseDk, 0.38, -0.31, 0, 1.15, 1, 0.92));                                 // focinho
  for (const sd of [-1, 1]) {
    head.add(ball(0.03, mEye, 0.46, -0.3, sd * 0.06, 1, 1.3, 0.7));                               // narinas
    head.add(ball(0.04, mEye, 0.08, 0.02, sd * 0.135, 1, 1, 0.6)); head.add(ball(0.012, mEyeHi, 0.1, 0.035, sd * 0.155));   // olhos
    head.add(rbox(0.11, 0.1, 0.02, 0.01, mLeather, 0.08, 0.04, sd * 0.175));                       // antolhos
    const ear = dynamic(new THREE.Group()); ear.position.set(-0.06, 0.15, sd * 0.07); ear.name = sd < 0 ? 'earL' : 'earR'; head.add(ear);
    ear.add(at(mesh(new THREE.ConeGeometry(0.045, 0.17, 10), mHorse), 0, 0.08, 0, sd * 0.2, 0, -0.15));
  }
  head.add(at(mesh(new THREE.BoxGeometry(0.04, 0.34, 0.07), mBlaze), 0.255, -0.085, 0, 0, 0, -2.19));   // mancha branca (listra na frente do chanfro)
  head.add(ball(0.06, mMane, -0.04, 0.17, 0, 1.4, 0.7, 0.8));                                    // topete
  // cabeçada: focinheira, faceiras e argolas do freio (onde as rédeas prendem)
  { const nb = mesh(new THREE.TorusGeometry(0.115, 0.016, 6, 22), mLeather); nb.position.set(0.34, -0.25, 0); nb.rotation.set(0, Math.PI / 2, 0.95); nb.scale.set(1, 1.05, 0.95); head.add(nb); }
  for (const sd of [-1, 1]) head.add(tube([V(-0.05, 0.12, sd * 0.12), V(0.12, -0.05, sd * 0.13), V(0.32, -0.27, sd * 0.11)], 0.014, mLeather, 12, 5));
  const bits = [-1, 1].map(sd => { const o = new THREE.Object3D(); o.position.set(0.38, -0.36, sd * 0.11); head.add(o); head.add(at(mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 14), mBrass), 0.38, -0.36, sd * 0.11)); return o; });
  // cauda (3 juntas)
  const tail = dynamic(new THREE.Group()); tail.position.set(-0.94, 1.48, 0); g.add(tail);
  const tj = [tail];
  for (let i = 0; i < 3; i++) {
    const p = tj[i], L = [0.22, 0.26, 0.28][i], r0 = [0.07, 0.09, 0.1][i], r1 = [0.08, 0.1, 0.06][i];
    p.add(at(mesh(new THREE.CylinderGeometry(r1, r0, L, 12), mMane), 0, -L / 2, 0));
    p.add(ball(r1 * 1.02, mMane, 0, -L, 0));
    const c = dynamic(new THREE.Group()); c.position.y = -L; p.add(c); tj.push(c);
  }
  tail.rotation.z = -0.55;
  // pernas
  const legs = [
    buildLeg(true, -1), buildLeg(true, 1), buildLeg(false, -1), buildLeg(false, 1),               // LF, RF, LH, RH
  ];
  legs[0].top.position.set(0.5, 1.2, -0.19); legs[1].top.position.set(0.5, 1.2, 0.19);
  legs[2].top.position.set(-0.6, 1.2, -0.2); legs[3].top.position.set(-0.6, 1.2, 0.2);
  for (const l of legs) { dynamic(l.top); dynamic(l.mid); dynamic(l.fet); g.add(l.top); }   // (presas ao cavalo, não ao tronco que balança: os cascos ficam no chão)
  // funde as peças de cada parte que se mexe (cada uma vira poucas malhas; as juntas continuam livres)
  for (const o of [body, neck, head, ...tj, ...legs.flatMap(l => [l.top, l.mid, l.fet])]) bakeStatic(o);
  bakeStatic(g);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, body, neck, head, tail, tj, legs, bits, ears: [head.getObjectByName('earL'), head.getObjectByName('earR')] };
}

// ---------------------------------------------------------------------------------------------------------------------
// a carroça
function cartWheel() {
  const g = new THREE.Group(), R = CART.WR;
  { const f = mesh(new THREE.TorusGeometry(R - 0.07, 0.05, 10, 40), mWood); f.scale.z = 1.25; g.add(f); }         // cambotas
  { const t = mesh(new THREE.TorusGeometry(R - 0.018, 0.024, 6, 48), mIron); t.scale.z = 2.6; g.add(t); }          // aro de ferro
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.add(rod(V(Math.cos(a) * 0.1, Math.sin(a) * 0.1, 0.03), V(Math.cos(a) * (R - 0.1), Math.sin(a) * (R - 0.1), 0), 0.02, mWoodLt, 8, 0.026)); }   // raios
  const hub = [[0, -0.12], [0.07, -0.12], [0.1, -0.08], [0.11, 0.0], [0.1, 0.07], [0.07, 0.12], [0.0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
  { const h = mesh(new THREE.LatheGeometry(hub, 20), mWoodDk); h.rotation.x = Math.PI / 2; g.add(h); }
  for (const z of [-0.07, 0.07]) g.add(at(mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 20), mIron), 0, 0, z));
  g.add(cylZ(0.04, 0.3, mIron, 0, 0, 0, 12));
  bakeStatic(g); return g;
}
const mWheelDk = M('#4b3320', { roughness: 0.8 }), mWheelDkHub = M('#36251a', { roughness: 0.85 }), mIronDk = M('#2d3035', { roughness: 0.55, metalness: 0.5 });
const mLacquer = M('#7a1f2b', { roughness: 0.35 }), mLacquerDk = M('#5a1620', { roughness: 0.4 }), mGold = M('#d9b04a', { roughness: 0.28, metalness: 0.8 });
/** 1 Roda de carroceiro: madeira escura e grossa, aro de ferro largo com cravos, 10 raios robustos e cubo com cintas de ferro. */
function cartWheelCarter() {
  const g = new THREE.Group(), R = CART.WR;
  { const f = mesh(new THREE.TorusGeometry(R - 0.075, 0.056, 10, 40), mWheelDk); f.scale.z = 1.3; g.add(f); }
  { const t = mesh(new THREE.TorusGeometry(R - 0.02, 0.026, 6, 48), mIronDk); t.scale.z = 3.0; g.add(t); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; for (const z of [-0.06, 0.06]) g.add(at(mesh(new THREE.SphereGeometry(0.014, 8, 6), mIron), Math.cos(a) * (R - 0.02), Math.sin(a) * (R - 0.02), z)); }   // cravos
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; g.add(rod(V(Math.cos(a) * 0.11, Math.sin(a) * 0.11, 0.03), V(Math.cos(a) * (R - 0.11), Math.sin(a) * (R - 0.11), 0), 0.027, mWheelDk, 8, 0.034)); }
  const hub = [[0, -0.13], [0.08, -0.13], [0.115, -0.08], [0.125, 0.0], [0.115, 0.08], [0.08, 0.13], [0.0, 0.13]].map(([x, y]) => new THREE.Vector2(x, y));
  { const h = mesh(new THREE.LatheGeometry(hub, 20), mWheelDkHub); h.rotation.x = Math.PI / 2; g.add(h); }
  for (const z of [-0.09, -0.03, 0.03, 0.09]) g.add(at(mesh(new THREE.TorusGeometry(0.115, 0.014, 6, 20), mIronDk), 0, 0, z));
  g.add(cylZ(0.045, 0.3, mIronDk, 0, 0, 0, 12));
  bakeStatic(g); return g;
}
/** 2 Roda de corte: madeira laqueada (vinho) com filetes dourados nos raios e no aro, cubo dourado e calota. */
function cartWheelCourt() {
  const g = new THREE.Group(), R = CART.WR;
  { const f = mesh(new THREE.TorusGeometry(R - 0.07, 0.048, 10, 44), mLacquer); f.scale.z = 1.25; g.add(f); }
  for (const z of [-0.058, 0.058]) g.add(at(mesh(new THREE.TorusGeometry(R - 0.07, 0.007, 6, 60), mGold), 0, 0, z));          // filetes no aro
  { const t = mesh(new THREE.TorusGeometry(R - 0.018, 0.022, 6, 48), mIron); t.scale.z = 2.6; g.add(t); }
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    g.add(rod(V(c * 0.1, s * 0.1, 0.03), V(c * (R - 0.1), s * (R - 0.1), 0), 0.018, mLacquer, 8, 0.024));
    for (const z of [-1, 1]) g.add(rod(V(c * 0.13, s * 0.13, 0.027 + z * 0.021), V(c * (R - 0.13), s * (R - 0.13), z * 0.017), 0.0045, mGold, 4));   // filetes dourados (nas duas faces do raio)
  }
  const hub = [[0, -0.12], [0.07, -0.12], [0.1, -0.08], [0.11, 0.0], [0.1, 0.07], [0.07, 0.12], [0.0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
  { const h = mesh(new THREE.LatheGeometry(hub, 20), mLacquerDk); h.rotation.x = Math.PI / 2; g.add(h); }
  for (const z of [-0.075, 0.075]) g.add(at(mesh(new THREE.TorusGeometry(0.105, 0.013, 6, 22), mGold), 0, 0, z));
  for (const z of [-1, 1]) g.add(at(mesh(new THREE.SphereGeometry(0.06, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mGold), 0, 0, z * 0.12, z * Math.PI / 2, 0, 0));   // calotas
  g.add(cylZ(0.04, 0.3, mIron, 0, 0, 0, 12));
  bakeStatic(g); return g;
}
/** Área de carga: o piso da caixa, entre a tábua de trás e o encosto da boleia, dentro das laterais. */
const CART_AREA = { x0: -2.26, x1: -0.66, zw: 0.76, y: 0.98 + 0.035, s: 0.72, sMin: 0.5 };
/**
 * Tabuleta de madeira (letras pintadas em creme) presa atrás do encosto da boleia, do lado vazio (o personagem vai sentado do
 * lado esquerdo), virada para trás. Fica acima da carga e abaixo da linha em que o cavalo aparece por cima do painel: entra na
 * câmera do jogo já com a carruagem parada no início (o braço da câmera encurtado no portão deixa a traseira fora do quadro) e
 * continua legível andando, sem tapar a carga, o ADRESS da traseira, o personagem nem o cavalo.
 */
const SIGN = { W: 0.88, H: 0.34, x: -0.635, z: 0.56, y: 1.70 };   // (de z 0,12 a 1,0: não passa do plano das rodas; atrás fica a área da carga, x ≤ −0,66)
const SIGN_FONT = px => `900 ${px}px "Arial Black", "Trebuchet MS", "Segoe UI", "DejaVu Sans", Arial, sans-serif`;
function signTexture(id) {
  const W = 640, H = Math.round(W * SIGN.H / SIGN.W);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  drawSign(c, id);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (PLATE_TEXT[id]) onLangWeak(t, tt => { drawSign(tt.image, id); tt.needsUpdate = true; });   // (troca de idioma: mesma textura)
  return t;
}
/** Desenha a tabuleta `id` no canvas c (no idioma atual). */
function drawSign(c, id) {
  const text = plateText(id), W = c.width, H = c.height, g = c.getContext('2d');
  g.clearRect(0, 0, W, H);
  const rr = (x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
  const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, '#8f5f33'); lg.addColorStop(0.5, '#7f5229'); lg.addColorStop(1, '#6a421c');
  g.fillStyle = lg; rr(0, 0, W, H, 20); g.fill();
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 34; i++) {                                                                // veios
    const y = 6 + r() * (H - 12); g.strokeStyle = `rgba(52,30,12,${0.12 + r() * 0.18})`; g.lineWidth = 1 + r() * 2.5;
    g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * (2 + r() * 3)); g.stroke();
  }
  g.lineWidth = 12; g.strokeStyle = '#4f3014'; rr(6, 6, W - 12, H - 12, 15); g.stroke();
  for (const [x, y] of [[26, 26], [W - 26, 26], [26, H - 26], [W - 26, H - 26]]) { g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(x - 2, y - 2, 3.5, 0, 7); g.fill(); }   // pregos
  // letras no maior corpo que cabe na altura (acento incluído); só as letras são condensadas na largura (até 0,47), o espaço
  // entre as palavras fica normal; se ainda não couber, o corpo diminui
  const top = 26, bot = H - 26, boxH = bot - top, boxW = W - 92, words = text.split(' '), GAP = 0.2, KMIN = 0.47;
  const fit = px => { g.font = SIGN_FONT(px); const ws = words.map(t => g.measureText(t).width), sum = ws.reduce((a, b) => a + b, 0); return { ws, sum, k: (boxW - GAP * px * (words.length - 1)) / sum }; };
  g.font = SIGN_FONT(300); let m = g.measureText(text);
  let px = Math.floor(300 * boxH / ((m.actualBoundingBoxAscent || 222) + (m.actualBoundingBoxDescent || 0))), f = fit(px);
  if (f.k < KMIN) { px = Math.floor(boxW / (f.sum / px * KMIN + GAP * (words.length - 1))); f = fit(px); }
  g.font = SIGN_FONT(px); m = g.measureText(text);
  const a = m.actualBoundingBoxAscent || px * 0.74, d = m.actualBoundingBoxDescent || 0, k = Math.min(1, f.k);
  const y0 = top + (boxH - (a + d)) / 2 + a, total = f.ws.reduce((x, w) => x + w * k, 0) + GAP * px * (words.length - 1);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  for (const [dx, dy, col] of [[3, 3, 'rgba(30,18,8,.5)'], [0, 0, '#f6e7c4']]) {                // sombra da tinta, depois a tinta
    let x = (W - total) / 2; g.fillStyle = col;
    words.forEach((t, i) => { g.save(); g.translate(x + dx, y0 + dy); g.scale(k, 1); g.fillText(t, 0, 0); g.restore(); x += f.ws[i] * k + GAP * px; });
  }
}
function buildTabuleta(id) {
  const g = new THREE.Group(); g.name = 'cart-plate';
  const { W, H, x, z, y } = SIGN;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: signTexture(id), roughness: 0.8 }));
  face.position.set(x - 0.0215, y, z); face.rotation.y = -Math.PI / 2; g.add(face);
  g.add(rbox(0.04, H, W, 0.012, mWoodDk, x, y, z));
  // duas cantoneiras de ferro aparafusadas no encosto seguram a tabuleta (a parte de fora passa da ponta do encosto)
  for (const zz of [z - W / 2 + 0.12, Math.min(0.68, z + W / 2 - 0.12)]) {
    g.add(cbox(0.06, 0.025, 0.04, mIron, x + 0.035, y - 0.06, zz));
    g.add(cbox(0.012, 0.11, 0.04, mIron, x + 0.06, y - 0.03, zz, 0, 0, 0.12));
    g.add(at(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 8), mIron), x - 0.0205, y - 0.06, zz, 0, 0, Math.PI / 2));   // parafuso (frente)
  }
  bakeStatic(g);
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
  return g;
}
function buildCartModel(mats = { boardA: mWood, boardB: mWoodLt, cushion: mCushion, rail: mWoodDk }) {
  const root = new THREE.Group(); root.name = 'cart';
  const cartG = new THREE.Group(); root.add(cartG);                                                // a carroça (balança de leve nas molas)
  const { AX, WR, WZ, BENCH, FOOT } = CART, FLOOR = 0.98;
  // chassi: longarinas que viram os varais
  for (const sd of [-1, 1]) {
    cartG.add(tube([V(-2.36, 0.9, sd * 0.56), V(-0.4, 0.9, sd * 0.56), V(0.4, 0.98, sd * 0.56), V(1.3, 1.2, sd * 0.55), V(2.1, 1.39, sd * 0.545), V(2.5, 1.42, sd * 0.545), V(2.62, 1.43, sd * 0.545)], 0.045, mWoodDk, 70, 10));
    cartG.add(ball(0.05, mIron, 2.62, 1.43, sd * 0.545));
  }
  cartG.add(cbox(0.14, 0.12, 2 * WZ + 0.1, mWoodDk, AX, WR, 0));                                   // eixo
  for (const sd of [-1, 1]) cartG.add(rod(V(AX, WR + 0.05, sd * 0.56), V(AX - 0.2, 0.88, sd * 0.56), 0.035, mIron, 8));   // feixe de molas
  // caixa de tábuas
  cartG.add(rbox(2.04, 0.07, 1.64, 0.02, mWood, -1.3, FLOOR, 0));
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) cartG.add(rbox(2.04, 0.11, 0.05, 0.015, i % 2 ? mats.boardB : mats.boardA, -1.3, FLOOR + 0.1 + i * 0.12, sd * 0.81));
  for (let i = 0; i < 3; i++) cartG.add(rbox(0.05, 0.11, 1.64, 0.015, i % 2 ? mats.boardB : mats.boardA, -2.31, FLOOR + 0.1 + i * 0.12, 0));
  for (const sd of [-1, 1]) for (const x of [-2.3, -1.88, -0.72, -0.32]) cartG.add(rbox(0.07, 0.44, 0.07, 0.015, mWoodDk, x, FLOOR + 0.18, sd * 0.84));   // fueiros
  for (const sd of [-1, 1]) cartG.add(rbox(2.1, 0.04, 0.1, 0.015, mats.rail, -1.3, FLOOR + 0.42, sd * 0.83));   // borda
  cartG.add(decal(adressLogo(), 0.9, 0.34, -2.34, FLOOR + 0.22, 0, 1).rotateY(-Math.PI / 2));     // ADRESS na traseira
  // flâmula laranja da ADRESS na quina direita da boleia (balança com o vento da corrida)
  cartG.add(rod(V(-0.12, BENCH - 0.05, 0.8), V(-0.12, BENCH + 0.95, 0.8), 0.016, mWoodDk, 6));
  const flag = dynamic(new THREE.Group()); flag.position.set(-0.12, BENCH + 0.95, 0.8); cartG.add(flag);
  { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-0.5, -0.1); sh.lineTo(0, -0.24); sh.closePath(); const f = mesh(new THREE.ShapeGeometry(sh), mPennant); flag.add(f);
    const l = decal(adressLogo(), 0.3, 0.11, -0.2, -0.1, 0.002, 1); l.scale.set(1, 1, 1); flag.add(l); }
  // boleia: banco com almofada, encosto baixo, apoio dos pés e o painel da frente
  cartG.add(rbox(0.46, 0.08, 1.56, 0.025, mWoodDk, -0.32, BENCH - 0.06, 0));
  cartG.add(rbox(0.42, 0.07, 1.32, 0.03, mats.cushion, -0.32, BENCH, 0));
  for (const sd of [-1, 1]) cartG.add(rbox(0.42, BENCH - FLOOR, 0.07, 0.015, mWoodDk, -0.32, (BENCH + FLOOR) / 2 - 0.05, sd * 0.74));
  cartG.add(rbox(0.06, 0.26, 1.5, 0.02, mWood, -0.58, BENCH + 0.15, 0, 0, 0, 0.12));
  cartG.add(rbox(0.5, 0.05, 1.5, 0.015, mWood, -0.02, FOOT - 0.03, 0, 0, 0, -0.18));               // apoio dos pés (inclinado)
  cartG.add(rbox(0.05, 0.36, 1.5, 0.015, mWoodLt, 0.24, FOOT + 0.08, 0, 0, 0, -0.2));              // painel
  for (const sd of [-1, 1]) cartG.add(rod(V(0.0, FLOOR - 0.02, sd * 0.56), V(0.0, FOOT - 0.05, sd * 0.56), 0.03, mWoodDk, 8));
  cartG.add(rod(V(-0.22, 0.6, -0.9), V(-0.22, 0.95, -0.84), 0.018, mIron, 6)); cartG.add(rbox(0.16, 0.025, 0.12, 0.01, mIron, -0.22, 0.6, -0.92));   // estribo
  // lampião na quina da boleia (lado esquerdo) e a buzina de chifre (pendurada)
  cartG.add(rod(V(-0.12, BENCH - 0.05, -0.8), V(-0.12, BENCH + 0.62, -0.8), 0.022, mIron, 8));
  const lamp = dynamic(new THREE.Group()); lamp.position.set(-0.12, BENCH + 0.58, -0.86); cartG.add(lamp);
  lamp.add(cbox(0.13, 0.02, 0.13, mIron, 0, -0.03, 0)); lamp.add(cbox(0.1, 0.15, 0.1, mLampGlass, 0, -0.12, 0)); lamp.add(cbox(0.13, 0.02, 0.13, mIron, 0, -0.205, 0));
  lamp.add(at(mesh(new THREE.ConeGeometry(0.09, 0.08, 4), mIron), 0, 0.02, 0, 0, Math.PI / 4, 0));
  // carga: caixotes, encomendas, saco e um barrilzinho
  const cargo = dynamic(new THREE.Group()); cargo.name = 'cargo'; cartG.add(cargo);   // (a carga original: fica escondida quando outra é equipada)
  const F = FLOOR + 0.035, put = (o, x, z, ry = 0, y = F) => { o.position.set(x, y, z); o.rotation.y = ry; cargo.add(o); return o; };
  put(crate(0.62, 0.48, 0.62), -1.9, -0.4, 0.03);
  put(parcel(0.56, 0.44, 0.6), -1.9, 0.38, -0.06);
  put(parcel(0.44, 0.32, 0.46, mKraftDk), -1.88, -0.38, 0.12, F + 0.48);
  put(parcel(0.5, 0.42, 0.52), -1.15, -0.4, -0.04);
  put(sack(0.5, 0.18), -1.14, 0.42, 0.05);
  { const b = new THREE.Group(); b.add(at(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.46, 18), mWood), 0, 0.23, 0)); for (const y of [0.06, 0.4]) b.add(at(mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.035, 18), mIron), 0, y, 0)); b.add(ball(0.22, mWood, 0, 0.23, 0, 1.02, 0.85, 1.02)); put(b, -0.75, 0.42); }
  // rodas (giram)
  const wheels = [-1, 1].map(sd => { const w = new THREE.Group(); w.position.set(AX, WR, sd * WZ); const m = cartWheel(); m.name = 'wheel-0'; w.add(m); root.add(w); return w; });
  // o personagem na boleia, as rédeas
  const rider = buildSeated(0.9); cartG.add(dynamic(rider.group));
  const reins = [0, 1, 2, 3].map(() => { const m = mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 5, 1), mLeather); cartG.add(dynamic(m)); return m; });
  bakeStatic(cargo); bakeStatic(cartG);
  const horse = buildHorse(); horse.g.position.set(CART.HX, 0, 0); horse.g.scale.setScalar(CART.HS); root.add(horse.g);
  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  rider.group.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
  for (const o of [...reins, horse.head, flag, lamp]) o.traverse(m => { if (m.isMesh) m.castShadow = false; });   // (peças finas/pequenas: sem sombra própria)
  return { root, cartG, wheels, rider, reins, horse, lamp, cargo, flag };
}

// ---------------------------------------------------------------------------------------------------------------------
// andaduras: ângulos de cada perna pela fase do ciclo
const GAITS = {
  walk: { off: [0.25, 0.75, 0.0, 0.5], duty: 0.64, A: 0.3, Ah: 0.28, F: 0.75, stride: 1.7 },       // LF, RF, LH, RH (4 tempos)
  trot: { off: [0.0, 0.5, 0.5, 0.0], duty: 0.44, A: 0.42, Ah: 0.4, F: 1.15, stride: 2.5 },         // diagonais juntas
  canter: { off: [0.32, 0.56, 0.0, 0.3], duty: 0.38, A: 0.55, Ah: 0.5, F: 1.25, stride: 3.9 },     // galope curto (mão direita)
};
const frac = x => x - Math.floor(x);
/** Ângulos [coxa, canela, quartela] de uma perna numa andadura (p = fase 0..1, 0 = o casco toca o chão). */
function legAngles(G, p, front, out) {
  const d = G.duty, A = front ? G.A : G.Ah;
  if (p < d) { const u = p / d; out[0] = A - 2 * A * u; out[1] = 0; out[2] = front ? -0.18 * Math.sin(Math.PI * u) : 0.14 * Math.sin(Math.PI * u); }   // apoio: o casco recua (o boleto cede no meio)
  else {
    const q = (p - d) / (1 - d), e = sstep(q), fl = Math.sin(Math.PI * Math.min(1, q * 1.15)) * G.F;
    out[0] = -A + 2 * A * e;
    if (front) { out[1] = -fl; out[2] = -fl * 0.7; }                                              // joelho dobra para trás, o casco vira
    else { out[1] = fl * 0.9; out[2] = -fl * 0.6; }                                               // jarrete: a canela vem para a frente
  }
  return out;
}

export function createCart() {
  // pintura (tábuas da caixa, em dois tons) e detalhe (almofada e borda) só desta carruagem; a mini van (carga 13) usa a tinta da van
  const mats = { boardA: mWood.clone(), boardB: mWoodLt.clone(), cushion: mCushion.clone(), rail: mWoodDk.clone(), van: mWood.clone(), vanDetail: mWood.clone() };
  mats.van.color.set(VAN_PAINT_DEFAULT); mats.vanDetail.color.set(VAN_DETAIL_DEFAULT);
  const Vm = buildCartModel(mats), H = Vm.horse, R = Vm.rider;
  const root = Vm.root;
  let wheelI = 0, plate = null, plateG = null, sq = 0;
  const slot = cargoSlot({ parent: Vm.cartG, orig: Vm.cargo, area: () => CART_AREA, mats: () => ({ paint: mats.van, detail: mats.vanDetail }) });
  function setWheels(i) {
    if (i === wheelI) return;
    for (const w of Vm.wheels) {
      const cur = w.getObjectByName('wheel-' + wheelI); if (cur) cur.visible = false;
      let nw = w.getObjectByName('wheel-' + i);
      if (!nw) { nw = i === 1 ? cartWheelCarter() : cartWheelCourt(); nw.name = 'wheel-' + i; nw.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); w.add(nw); }
      nw.visible = true;
    }
    wheelI = i;
  }
  function setPlate(id) {
    id = id || null; if (id === plate) return; plate = id;
    if (plateG) { Vm.cartG.remove(plateG); plateG.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } }); plateG = null; }
    if (id) { plateG = buildTabuleta(id); Vm.cartG.add(plateG); }
  }
  /** Visual salvo: { paint, detail, cartWheel (0 original, 1 Roda de carroceiro, 2 Roda de corte), cargo, plate }. */
  function setLook(lv, o = {}) {
    lv = lv || {};
    if (lv.paint) { mats.boardA.color.set(lv.paint); shade(mats.boardB.color, lv.paint, 1.16); } else { mats.boardA.color.set('#a8794a'); mats.boardB.color.set('#c08f5a'); }
    if (lv.detail) { mats.cushion.color.set(lv.detail); shade(mats.rail.color, lv.detail, 0.8); } else { mats.cushion.color.set('#8e2a24'); mats.rail.color.set('#6e4a2c'); }
    mats.van.color.set(lv.paint || VAN_PAINT_DEFAULT); mats.vanDetail.color.set(lv.detail || VAN_DETAIL_DEFAULT);
    setWheels(Number.isInteger(lv.cartWheel) && lv.cartWheel >= 0 && lv.cartWheel <= 2 ? lv.cartWheel : 0);
    slot.set(o.force ? (lv.cargo === undefined ? 'orig' : lv.cargo) : cargoShown('cart', lv.cargo));
    sq = slot.squat;
    setPlate(lv.plate);
  }
  let riderOn = true, phase = 0, amt = 0, vS = 0, wG = 0, tG = 0, cG = 1, spin = 0, t = 0, yaw = 0, yawV = 0, neckYaw = 0, idleT = 0, swish = 0, swishV = 0, earT = 0;
  let onStep = null, tilt = 0, flap = 0, pull = 0;
  const lastP = [0, 0, 0, 0], A3 = [0, 0, 0], B3 = [0, 0, 0], C3 = [0, 0, 0];
  const SEAT = CART.SEAT;                                                                          // (sentado do lado esquerdo da boleia, o do estribo: de trás, o cavalo aparece ao lado)
  const pel = V(-0.32, CART.BENCH + 0.035 + 0.13, SEAT), feet = [V(0, 0, 0), V(0, 0, 0)], hands = [V(0, 0, 0), V(0, 0, 0)];
  const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _m = new THREE.Vector3();
  // as rédeas: da mão até a argola do freio, com uma barriga no meio
  function reinsUpdate() {
    root.updateMatrixWorld(true);
    for (let i = 0; i < 2; i++) {
      R.rig.arms[i].wrist.getWorldPosition(_p); Vm.cartG.worldToLocal(_p);
      H.bits[i].getWorldPosition(_q); Vm.cartG.worldToLocal(_q);
      _m.lerpVectors(_p, _q, 0.45); _m.y -= 0.16 + 0.1 * (1 - amt);
      stretch(Vm.reins[i * 2], _p, _m); stretch(Vm.reins[i * 2 + 1], _m, _q);
    }
  }
  function poseRider(turn) {
    for (let i = 0; i < 2; i++) {
      const sd = i ? 1 : -1;
      feet[i].set(-0.06, CART.FOOT + 0.115, SEAT + sd * 0.17);
      const pull = clamp(-sd * turn * 0.18, -0.08, 0.16);                                         // puxa a rédea do lado da curva
      hands[i].set(-0.02 - pull * 0.6, CART.BENCH + 0.36 + pull * 0.2, SEAT + sd * 0.16);
    }
    poseSeated(R, { pelvis: pel, tilt: -0.1, lean: 0.16 + 0.04 * amt, side: -turn * 0.04, twist: -turn * 0.05, head: { yaw: -clamp(turn * 0.15, -0.5, 0.5), pitch: 0.05 },
      feet, footPitch: 0.35, hands, pole: { x: -0.3, y: -0.9, z: 0.6 }, wrist: 0.5 });
  }
  function tick(dt, s) {
    if (!(dt > 0)) return;
    t += dt;
    const moved = s.moved || 0, speed = s.speed || 0, turnRate = s.turnRate || 0;
    vS += (Math.abs(speed) - vS) * Math.min(1, dt * 3);
    // rodas
    spin = (spin - moved / CART.WR) % (Math.PI * 2);
    for (const w of Vm.wheels) w.rotation.z = spin;
    // andadura: ritmo pela distância andada; pesos das andaduras pela velocidade
    const goalAmt = Math.min(1, vS / 0.8);
    amt += (goalAmt - amt) * Math.min(1, dt * (goalAmt > amt ? 6 : 3));
    const back = speed < -0.05;
    const tw = back ? 0 : sstep((vS - 3.2) / 3), cw = back ? 0 : sstep((vS - 10.5) / 2.5);
    wG = 1 - tw; tG = tw * (1 - cw); cG = tw * cw;
    const stride = GAITS.walk.stride * wG + GAITS.trot.stride * (1 + 0.035 * Math.max(0, vS - 4)) * tG + GAITS.canter.stride * cG;
    phase += moved / stride;
    // pernas
    const legs = H.legs;
    for (let i = 0; i < 4; i++) {
      const L = legs[i], f = L.front;
      let a0 = 0, a1 = 0, a2 = 0;
      for (const [G, w] of [[GAITS.walk, wG], [GAITS.trot, tG], [GAITS.canter, cG]]) {
        if (w < 1e-3) continue;
        legAngles(G, frac(phase + G.off[i]), f, A3);
        a0 += A3[0] * w; a1 += A3[1] * w; a2 += A3[2] * w;
      }
      // casco tocando o chão (som): a fase da andadura dominante passou pelo 0
      const Gd = wG >= tG && wG >= cG ? GAITS.walk : tG >= cG ? GAITS.trot : GAITS.canter;
      const p = frac(phase + Gd.off[i]);
      if (amt > 0.35 && Math.abs(moved) > 1e-4 && (back ? p > lastP[i] + 0.5 : p < lastP[i] - 0.5) && onStep) onStep('hoof', Math.min(1, 0.35 + vS / 14), f);
      lastP[i] = p;
      // parado: pernas retas; depois de um tempo, uma pata de trás folgada (descanso)
      const rest = !f && i === 3 ? sstep((idleT - 3.5) / 1.2) : 0;
      B3[0] = f ? 0 : -0.18 + rest * 0.12; B3[1] = f ? 0 : 0.25 + rest * 0.35; B3[2] = f ? 0 : -0.07 - rest * 0.5;   // (trás: jarrete dobrado para trás)
      L.top.rotation.z = B3[0] * (1 - amt) + (a0 + (f ? 0 : -0.15)) * amt; L.mid.rotation.z = B3[1] * (1 - amt) + (a1 + (f ? 0 : 0.2)) * amt; L.fet.rotation.z = B3[2] * (1 - amt) + a2 * amt;
    }
    if (amt > 0.05) idleT = 0; else idleT += dt;
    // tronco: trote sobe e desce 2× por ciclo, galope balança 1×; passo quase nada
    const ph2 = phase * Math.PI * 2;
    const bob = amt * (wG * 0.012 * Math.cos(2 * ph2) + tG * 0.05 * Math.abs(Math.cos(ph2)) + cG * 0.07 * Math.sin(ph2));
    H.body.position.y = bob - amt * tG * 0.03 + 0.008 * Math.sin(t * 1.6) * (1 - amt);
    // arrancada: o cavalo se inclina para a frente contra a coleira e abaixa a cabeça; freada: senta um pouco para trás, cabeça alta
    pull += (clamp((s.accel || 0) * 0.12, -0.8, 1) * (speed >= 0 ? 1 : -0.5) - pull) * Math.min(1, dt * 4);
    H.body.rotation.z = amt * cG * 0.06 * Math.cos(ph2) - 0.035 * pull;
    // curva: o cavalo vira o corpo para dentro (um pouco) e o pescoço/cabeça mais
    const tr = amt > 0.05 ? clamp(turnRate, -2.2, 2.2) : 0;
    const h = Math.min(dt, 0.04);
    yawV += ((-tr * 0.085 - yaw) * 60 - yawV * 14) * h; yaw += yawV * h;
    H.g.rotation.y = yaw;
    neckYaw += (-tr * 0.2 - neckYaw) * Math.min(1, dt * 5);
    const nod = amt * (wG * 0.07 * Math.sin(2 * ph2 + 0.6) + tG * 0.025 * Math.sin(2 * ph2) + cG * 0.12 * Math.sin(ph2 + 1)) + (1 - amt) * 0.03 * Math.sin(t * 0.9);
    H.neck.rotation.set(0, neckYaw, -0.06 - nod - 0.05 * cG - 0.12 * pull);
    H.head.rotation.set(0, neckYaw * 0.7, 0.18 + nod * 0.6 + 0.12 * (1 - amt) * Math.max(0, Math.sin(t * 0.21)));   // parado, às vezes abaixa a cabeça
    // cauda: balança com o passo e, parado, espanta mosca de vez em quando
    swishV += ((Math.sin(t * 0.7) > 0.93 && amt < 0.2 ? 5 : 0) - swish * 20 - swishV * 3) * h; swish += swishV * h;
    H.tail.rotation.set(clamp(swish * 0.35 + 0.12 * amt * Math.sin(ph2), -0.7, 0.7), 0, -0.55 + 0.25 * amt * cG + 0.15 * amt * tG);
    for (let k = 1; k < H.tj.length - 1; k++) H.tj[k].rotation.set(clamp(swish * 0.25, -0.5, 0.5), 0, -0.12 + 0.05 * Math.sin(t * 1.3 + k));
    earT += dt; for (let k = 0; k < 2; k++) if (H.ears[k]) H.ears[k].rotation.z = 0.25 * Math.max(0, Math.sin(earT * 0.8 + k * 2.1)) ** 8 - 0.1 * amt;
    // carroça: balança de leve; lampião pendurado
    tilt += (clamp(-(s.accel || 0) * 0.002, -0.02, 0.02) - tilt) * Math.min(1, dt * 5);
    Vm.cartG.rotation.set((s.roll || 0) * 0.6 + 0.004 * amt * Math.sin(ph2 * 2), 0, tilt + 0.003 * amt * Math.sin(ph2 * 2) + sq * 0.1);
    Vm.cartG.position.y = -sq * 0.35;                                                               // (carga pesada demais: a caixa afunda nas molas)
    slot.tick(dt, s);
    Vm.lamp.rotation.z = clamp(-(s.accel || 0) * 0.02, -0.35, 0.35) * 0.4 + 0.05 * amt * Math.sin(ph2);
    flap += dt * (2.5 + vS * 0.7); Vm.flag.rotation.y = 0.18 * Math.sin(flap) + clamp(-turnRate * 0.15, -0.4, 0.4); Vm.flag.rotation.x = 0.06 * Math.sin(flap * 1.6);
    R.group.visible = riderOn;
    if (riderOn) poseRider(tr);
    reinsUpdate();
    for (const m of Vm.reins) m.visible = riderOn;
  }
  function reset(on = riderOn) {
    riderOn = on; amt = 0; vS = 0; yaw = yawV = 0; neckYaw = 0; tilt = 0; idleT = 0; swish = swishV = 0; pull = 0;
    H.g.rotation.y = 0; Vm.cartG.rotation.set(0, 0, 0);
    tick(1 / 60, { moved: 0, speed: 0, turnRate: 0 });
  }
  reset(true);
  return {
    object: root, kind: 'cart',
    tick, reset,
    setRider(on) { riderOn = !!on; R.group.visible = riderOn; for (const m of Vm.reins) m.visible = riderOn; if (riderOn) { poseRider(0); reinsUpdate(); } },
    get riderOn() { return riderOn; },
    setCargo() {}, setLook,
    cargoWorld(out) { Vm.cartG.updateWorldMatrix(true, false); return Vm.cartG.localToWorld(out.set(-1.3, 1.6, 0)); },
    get _look() { return { cartWheel: wheelI, cargo: slot.current, info: slot.info, plate, mats }; },
    get cargoArea() { return CART_AREA; },
    jolt() {},
    detach() {},
    /** Som dos cascos: fn('hoof', força 0..1, frente). */
    set onStep(fn) { onStep = fn; },
    get riderCap() { return R.cap; },
    get gait() { return { walk: wG, trot: tG, canter: cG, amt }; },
    get horseYaw() { return yaw; },
    get _model() { return Vm; },
  };
}
