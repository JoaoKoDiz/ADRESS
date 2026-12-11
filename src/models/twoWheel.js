// Veículos de duas rodas da Carreira, com o personagem montado:
//  - BICICLETA de entregas do bairro (Bairros 1–3): quadro baixo de passeio, cesta de vime presa ao guidão (cartas ou
//    garrafas de leite, conforme setCargo), para-lamas creme, protetor de corrente, selim de molas, campainha, farol e descanso.
//  - MOTO do BiteHop (Bairros 4–6): scooter urbana vermelho-alaranjada (#E8431E) com assoalho, escudo das pernas, farol no
//    guidão, retrovisores, escapamento, placa e a bag térmica do BiteHop atrás (tampa que abre, faixa creme, logotipo).
// O personagem é o mesmo buildBody do jogador (cores e boné do Shop; na moto, capacete do BiteHop no lugar do boné), na
// escala do personagem a pé (0,9): pés nos pedais (IK seguindo o pedivela) ou no assoalho, mãos no guidão (IK seguindo a
// direção), tronco inclinado, cabeça olhando à frente. Parado, apoia o pé esquerdo no chão na ponta do pé; sem ninguém
// montado, fica no descanso (pezinho), levemente inclinado.
// Espaço local: frente = +X, direita = +Z, cima = +Y; origem no chão, no meio entre as rodas (como a van).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mat, mesh, at, dynamic, bakeStatic } from './kit.js';
import { PAINT, VAN_PAINT_DEFAULT, PLATE_TEXT, plateText } from './paint.js';
import { L, onLangWeak } from '../i18n.js';
import { linkedPaint, unlinkColor } from './rideCargo.js';
import { buildBody, BODY } from './driver.js';
import { solveLeg } from '../gait.js';

const SC = 0.9;                                    // escala do personagem (a mesma do personagem a pé)
const L1 = 0.25, L2 = 0.22;                        // coxa e canela (unidades do corpo)
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const ss = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

// ---- cores e materiais (lisos) ----
export const BITEHOP = '#E8431E', BITEHOP_CREAM = '#FFF3D6';
const M = (c, o = {}) => mat(c, { flatShading: false, ...o });
const mTire = M('#232428', { roughness: 0.95 }), mTread = M('#2e3036', { roughness: 0.9 });
const mRim = M('#cfd5dc', { roughness: 0.3, metalness: 0.6 }), mChrome = M('#e8ecf1', { roughness: 0.22, metalness: 0.75 });
const mBlack = M('#2b2c31', { roughness: 0.65 }), mDark = M('#45484f', { roughness: 0.6 }), mGrip = M('#3a2c24', { roughness: 0.8 });
const mCream = M('#f3e6c8', { roughness: 0.6 }), mLeather = M('#6b4128', { roughness: 0.55 }), mLeatherDk = M('#4a2c1b', { roughness: 0.6 });
const mWicker = M('#c99a5c', { roughness: 0.9 }), mWickerDk = M('#9a6a38', { roughness: 0.9 }), mWickerLt = M('#dbb277', { roughness: 0.9 });
const mBH = M(BITEHOP, { roughness: 0.42 }), mBHdk = M('#b9351a', { roughness: 0.5 }), mBHcream = M(BITEHOP_CREAM, { roughness: 0.55 });
const mSeat = M('#2d2623', { roughness: 0.6 }), mSeatSeam = M('#463a33', { roughness: 0.6 });
const mLamp = M('#fff6c8', { emissive: '#ffe9a0', emissiveIntensity: 0.9, roughness: 0.2 });
const mTail = M('#e0262a', { emissive: '#b0101a', emissiveIntensity: 0.5, roughness: 0.3 });
const mAmber = M('#ffab2e', { emissive: '#d77a00', emissiveIntensity: 0.35, roughness: 0.3 });
const mGlass = M('#bcd7ee', { roughness: 0.08, metalness: 0.4 });
const mLining = M('#c3c9d0', { roughness: 0.35, metalness: 0.5, side: THREE.BackSide });
const mKraft = M('#c79a64', { roughness: 0.85 }), mKraftDk = M('#a77a48', { roughness: 0.85 }), mTape = M('#e8d29e', { roughness: 0.6 });
const mPizza = M('#f3ead8', { roughness: 0.8 }), mCup = M('#fbf6ec', { roughness: 0.5 }), mCupLid = M('#f2f6f8', { roughness: 0.2 });
// quadro da bicicleta: a cor é a MESMA instância de cor da tinta da van (Shop → Pintura), sem facetas
const mFrame = new THREE.MeshStandardMaterial({ roughness: 0.42, metalness: 0.08 });
mFrame.color = PAINT.color;

const UP = new THREE.Vector3(0, 1, 0);
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
/** Tubo liso por uma curva (Catmull-Rom). */
function tube(pts, r, m, seg = 40, rad = 12) {
  return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), seg, r, rad, false), m);
}
/** Cilindro de a até b. */
function rod(a, b, r, m, rad = 12, r2 = r) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const o = mesh(new THREE.CylinderGeometry(r2, r, len, rad, 1), m);
  o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(UP, d.normalize());
  return o;
}
const ball = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(new THREE.SphereGeometry(r, 20, 14), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; };
/** Cilindro com o eixo em Z. */
const cylZ = (r, len, m, x, y, z, seg = 24, r2 = r) => { const o = mesh(new THREE.CylinderGeometry(r2, r, len, seg), m); o.rotation.x = Math.PI / 2; o.position.set(x, y, z); return o; };
/** Fita curva de verdade: pontos do arco de raio R (em volta de Z), de a0 a a1 (rad, a partir de +X), largura ±w em Z. */
function ribbon(R, a0, a1, w, m, seg = 32, thick = 0) {
  const pos = [], nor = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const a = a0 + (a1 - a0) * i / seg, c = Math.cos(a), s = Math.sin(a);
    for (const z of [-w, w]) { pos.push(R * c, R * s, z); nor.push(c, s, 0); }
    if (thick) for (const z of [-w, w]) { pos.push((R - thick) * c, (R - thick) * s, z); nor.push(-c, -s, 0); }
  }
  const st = thick ? 4 : 2;
  for (let i = 0; i < seg; i++) {
    const a = i * st, b = (i + 1) * st;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
    if (thick) idx.push(a + 2, a + 3, b + 2, a + 3, b + 3, b + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return mesh(g, m);
}
/** Perfil lateral (x, y) extrudado em Z (centrado), com chanfro arredondado. */
function sideShape(draw, depth, bevel, m, seg = 4) {
  const s = new THREE.Shape(); draw(s);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, depth - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.9, bevelSegments: seg, curveSegments: 14 });
  g.translate(0, 0, -(depth - 2 * bevel) / 2); g.computeVertexNormals();
  return mesh(g, m);
}

// ---------------------------------------------------------------------------------------------------------------------
// texturas (canvas): logotipo do BiteHop, envelopes e a placa
function canvasTex(w, h, draw, relang = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  // relang: o desenho tem texto (L(...)); a cada troca de idioma ele é refeito na mesma textura
  if (relang) onLangWeak(t, tt => { const g = tt.image.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h); tt.needsUpdate = true; });
  return t;
}
/** Raminho do logotipo (caule curvo + 3 folhas), desenhado em (x, y) com altura h. */
function sprig(g, x, y, h, col) {
  g.save(); g.translate(x, y); g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round';
  g.lineWidth = h * 0.085;
  g.beginPath(); g.moveTo(0, h * 0.5); g.quadraticCurveTo(h * 0.05, 0, h * 0.32, -h * 0.42); g.stroke();
  const leaf = (lx, ly, a, s) => { g.save(); g.translate(lx, ly); g.rotate(a); g.beginPath(); g.ellipse(0, 0, h * 0.2 * s, h * 0.085 * s, 0, 0, Math.PI * 2); g.fill(); g.restore(); };
  leaf(h * 0.3, -h * 0.5, -0.95, 1.05); leaf(h * 0.2, -h * 0.1, -0.25, 0.95); leaf(-h * 0.1, -h * 0.02, -2.5, 0.9);
  g.restore();
}
const LOGO_FONT = '"Trebuchet MS", "Segoe UI", "Arial Rounded MT Bold", sans-serif';
/** "BiteHop" + raminho, em `fg`, sobre fundo `bg` (null = transparente). */
function logoTex(w, h, fg, bg = null, pad = 0.08) {
  return canvasTex(w, h, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    let fs = h * 0.74; g.font = `bold ${fs}px ${LOGO_FONT}`;
    const sw = h * 0.62, gap = h * 0.08, tw = g.measureText('BiteHop').width, room = w * (1 - 2 * pad) - sw - gap;
    const k = Math.min(1, room / tw);
    const total = sw + gap + tw * k, x0 = (w - total) / 2;
    sprig(g, x0 + sw * 0.35, h * 0.52, h * 0.62, fg);
    g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.save(); g.translate(x0 + sw + gap, h * 0.54); g.scale(k, 1); g.fillText('BiteHop', 0, 0); g.restore();
  });
}
let LOGO_RED = null, LOGO_CREAM = null;
const logoRed = () => LOGO_RED || (LOGO_RED = logoTex(512, 128, BITEHOP));
const logoCream = () => LOGO_CREAM || (LOGO_CREAM = logoTex(512, 128, BITEHOP_CREAM));
const decalMats = new Map();                                      // (um material por textura, reaproveitado)
const decal = (tex, w, h) => {
  let m = decalMats.get(tex);
  if (!m) decalMats.set(tex, m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
};

let ENV_TEX = null;
/** 3 envelopes diferentes (material da frente): papel creme/branco, selo, linhas do endereço; um com a borda do correio aéreo. */
function envelopeTextures() {
  if (ENV_TEX) return ENV_TEX;
  const make = (paper, air, stamp) => canvasTex(256, 176, (g, w, h) => {
    g.fillStyle = paper; g.fillRect(0, 0, w, h);
    if (air) { g.save(); g.beginPath(); g.rect(0, 0, w, h); g.rect(10, 10, w - 20, h - 20); g.clip('evenodd');
      for (let i = -h; i < w + h; i += 22) { g.fillStyle = (i / 22) % 2 ? '#c8282d' : '#2c4fa0'; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 11, 0); g.lineTo(i + 11 - h, h); g.lineTo(i - h, h); g.fill(); }
      g.restore(); }
    g.fillStyle = stamp; g.fillRect(w - 62, 20, 40, 46);                       // selo
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.setLineDash([3, 3]); g.lineWidth = 3; g.strokeRect(w - 62, 20, 40, 46); g.setLineDash([]);
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(w - 55, 28, 26, 22);
    g.strokeStyle = 'rgba(40,40,60,0.55)'; g.lineWidth = 2; g.beginPath(); g.arc(w - 72, 52, 16, 0, Math.PI * 2); g.stroke();   // carimbo
    g.fillStyle = '#5b5f70'; for (let i = 0; i < 3; i++) g.fillRect(70, 96 + i * 20, 120 - i * 18, 7);   // endereço
  });
  ENV_TEX = [make('#fbf5e6', false, '#2f8f5b'), make('#ffffff', true, '#d2452c'), make('#f4e7cc', false, '#3a6bc4')]
    .map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }));                               // (materiais das frentes, reaproveitados)
  return ENV_TEX;
}
/** Envelope que funde com o resto (bakeStatic): miolo creme + as 2 faces impressas em planos à parte (mesma aparência
 *  da caixa com 6 materiais, que desenhava cada face numa chamada separada). Espessura em x, altura em y, largura em z. */
function envelope(th, h, w, face) {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(th, h, w), mCream));
  for (const s of [-1, 1]) {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), face);
    pl.position.x = s * (th / 2 + 0.0006); pl.rotation.y = s * Math.PI / 2; g.add(pl);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
  return g;
}
/** Troca, num grupo de cartas, as caixas com 6 materiais (uma chamada por face) por envelope() / miolo + face impressa
 *  e funde tudo: mesma aparência, poucas chamadas de desenho. Só as faces ±x (em pé) e +y (maço deitado) são impressas. */
function flattenLetters(g) {
  for (const o of [...g.children]) {
    if (!o.isMesh || !Array.isArray(o.material) || !o.geometry.parameters) continue;
    const m = o.material, { width: W, height: H, depth: D } = o.geometry.parameters;
    let e;
    if (m[0] !== mCream && m[1] !== mCream && m[2] === mCream) e = envelope(W, H, D, m[0]);
    else if (m[2] !== mCream && m[0] === mCream && m[1] === mCream) {
      e = new THREE.Group(); e.add(new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mCream));
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), m[2]); pl.rotation.x = -Math.PI / 2; pl.position.y = H / 2 + 0.0006; e.add(pl);
    } else continue;
    e.position.copy(o.position); e.quaternion.copy(o.quaternion); e.scale.copy(o.scale);
    g.remove(o); o.geometry.dispose(); g.add(e);
  }
  return bakeStatic(g);
}
let PLATE_TEX = null;
const plateTex = () => PLATE_TEX || (PLATE_TEX = canvasTex(256, 84, (g, w, h) => {      // placa no padrão Mercosul
  g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1c3f94'; g.fillRect(0, 0, w, 20);
  g.fillStyle = '#ffffff'; g.font = `bold 14px ${LOGO_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BRASIL', w / 2, 11);
  g.fillStyle = '#1b1b1f'; g.font = `bold 46px ${LOGO_FONT}`; g.fillText('BHP2A26', w / 2, 54);
  g.strokeStyle = '#1b1b1f'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
}));

// ---------------------------------------------------------------------------------------------------------------------
// rodas
/** Roda de bicicleta (plano XY, eixo em Z): pneu, aro, 18 raios cruzados e cubo. */
function bikeWheel(R) {
  const g = new THREE.Group(), tr = 0.028;
  g.add(mesh(new THREE.TorusGeometry(R - tr, tr, 12, 48), mTire));
  g.add(mesh(new THREE.TorusGeometry(R - tr * 2.05, 0.011, 8, 48), mRim));
  g.add(cylZ(0.024, 0.11, mChrome, 0, 0, 0, 16));
  for (const s of [-1, 1]) g.add(cylZ(0.034, 0.012, mChrome, 0, 0, s * 0.04, 18));      // flanges
  const Ri = R - tr * 2.1;
  for (let i = 0; i < 18; i++) {
    const a = i / 18 * Math.PI * 2, s = i % 2 ? 1 : -1, ah = a + s * 0.35;
    g.add(rod(V(Math.cos(ah) * 0.03, Math.sin(ah) * 0.03, s * 0.04), V(Math.cos(a) * Ri, Math.sin(a) * Ri, s * 0.004), 0.0032, mChrome, 4));
  }
  bakeStatic(g); return g;
}
/** Roda pequena e larga da scooter: pneu gordo, aro de liga com 5 raios e cubo. */
function motoWheel(R) {
  const g = new THREE.Group(), tr = 0.062;
  const t = mesh(new THREE.TorusGeometry(R - tr, tr, 14, 44), mTire); t.scale.z = 0.95; g.add(t);
  for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2; g.add(at(mesh(new THREE.BoxGeometry(0.03, 0.012, 0.1), mTread), Math.cos(a) * (R - 0.004), Math.sin(a) * (R - 0.004), 0, 0, 0, a + Math.PI / 2)); }
  g.add(cylZ(R - tr * 1.55, 0.085, mRim, 0, 0, 0, 30));                                   // aro
  g.add(cylZ(R - tr * 1.75, 0.092, mDark, 0, 0, 0, 30));                                  // fundo escuro do aro
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; g.add(at(mesh(new THREE.BoxGeometry(R - tr * 1.8, 0.03, 0.1), mRim), Math.cos(a) * (R - tr * 1.8) / 2, Math.sin(a) * (R - tr * 1.8) / 2, 0, 0, 0, a)); }
  g.add(cylZ(0.04, 0.11, mChrome, 0, 0, 0, 18));
  bakeStatic(g); return g;
}

// ---------------------------------------------------------------------------------------------------------------------
// BICICLETA
const BK = {
  RW: 0.29, F: V(0.58, 0.29), R: V(-0.62, 0.29), BB: V(-0.04, 0.255), CR: 0.095, PZ: 0.215,
  H0: V(0.47, 0.5), TILT: 0.349,                 // pivô da direção (coroa do garfo) e inclinação do eixo (rad, a partir da vertical)
};
const BASKET = { x0: 0.405, x1: 0.745, z: 0.19, y0: 0.64, h: 0.17 };   // cesta (coordenadas da bicicleta)
function buildBikeModel(mats = { frame: mFrame, cream: mCream }) {
  const g = new THREE.Group(); g.name = 'bike';
  const mFrame = mats.frame, mCream = mats.cream;                         // (pintura e detalhe desta bicicleta)
  const u = V(-Math.sin(BK.TILT), Math.cos(BK.TILT));                      // eixo da direção (para cima)
  const H = t => BK.H0.clone().addScaledVector(u, t);
  // ---- quadro baixo (de passeio, "de padeiro") ----
  g.add(rod(H(0), H(0.19), 0.032, mFrame, 16));                                                          // caixa de direção
  g.add(tube([H(0.04), V(0.36, 0.42), V(0.2, 0.31), V(0.04, 0.262), V(BK.BB.x + 0.01, BK.BB.y + 0.005)], 0.027, mFrame));   // tubo principal curvo
  const st = t => BK.BB.clone().add(V(-0.34 * t, 0.94 * t));
  g.add(tube([H(0.155), V(0.3, 0.52), V(0.12, 0.42), V(-0.03, 0.385), st(0.17)], 0.019, mFrame));        // 2º tubo (curva dupla)
  g.add(rod(BK.BB, st(0.245), 0.024, mFrame, 14));                                                       // tubo do selim
  g.add(cylZ(0.04, 0.085, mFrame, BK.BB.x, BK.BB.y, 0, 18));                                             // movimento central
  for (const s of [-1, 1]) {
    g.add(rod(V(BK.BB.x, BK.BB.y, s * 0.03), V(BK.R.x, BK.R.y, s * 0.058), 0.012, mFrame, 10));         // garfo traseiro (baixo)
    g.add(rod(V(st(0.2).x, st(0.2).y, s * 0.02), V(BK.R.x + 0.01, BK.R.y + 0.01, s * 0.058), 0.011, mFrame, 10));   // (alto)
    g.add(at(mesh(new THREE.BoxGeometry(0.05, 0.035, 0.012), mFrame), BK.R.x + 0.012, BK.R.y, s * 0.06));   // ponteira
  }
  // canote e selim de molas (couro)
  const post = st(0.245), seatC = V(-0.175, 0.535);
  g.add(rod(post, V(post.x - 0.012, 0.5), 0.013, mChrome, 10));
  g.add(at(mesh(new THREE.BoxGeometry(0.11, 0.012, 0.05), mChrome), seatC.x - 0.01, 0.502, 0));        // trilhos
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) g.add(at(mesh(new THREE.TorusGeometry(0.016, 0.0045, 6, 14), mChrome), seatC.x - 0.065, 0.497 + k * 0.009, s * 0.055, Math.PI / 2, 0, 0));   // molas
  const saddle = new THREE.Shape();
  saddle.moveTo(0.13, 0); saddle.bezierCurveTo(0.13, 0.03, 0.06, 0.04, 0.0, 0.07); saddle.bezierCurveTo(-0.06, 0.12, -0.13, 0.12, -0.13, 0);
  saddle.bezierCurveTo(-0.13, -0.12, -0.06, -0.12, 0.0, -0.07); saddle.bezierCurveTo(0.06, -0.04, 0.13, -0.03, 0.13, 0);
  const sg = new THREE.ExtrudeGeometry(saddle, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.016, bevelSegments: 4, curveSegments: 16 });
  sg.rotateX(-Math.PI / 2); sg.computeVertexNormals();                                                   // (forma vista de cima; altura em Y)
  const sad = mesh(sg, mLeather); sad.position.set(seatC.x, 0.515, 0); g.add(sad);
  g.add(at(mesh(new THREE.BoxGeometry(0.2, 0.006, 0.16), mLeatherDk), seatC.x - 0.02, 0.511, 0));
  // para-lama traseiro + refletor, protetor de corrente
  { const f = ribbon(BK.RW + 0.035, Math.PI * 0.42, Math.PI * 1.12, 0.032, mCream, 30, 0.004); f.position.copy(BK.R); f.material = mCream; g.add(f);
    g.add(at(mesh(new THREE.BoxGeometry(0.012, 0.04, 0.05), mTail), BK.R.x - BK.RW - 0.02, BK.R.y + 0.12, 0));
    for (const s of [-1, 1]) g.add(rod(V(BK.R.x, BK.R.y, s * 0.058), V(BK.R.x - 0.2, BK.R.y + 0.21, s * 0.034), 0.005, mChrome, 6)); }
  { const cg = sideShape(s => {
      s.moveTo(BK.BB.x + 0.11, BK.BB.y + 0.06); s.quadraticCurveTo(BK.BB.x + 0.11, BK.BB.y - 0.1, BK.BB.x, BK.BB.y - 0.1);
      s.lineTo(BK.R.x + 0.06, BK.R.y - 0.045); s.quadraticCurveTo(BK.R.x - 0.02, BK.R.y, BK.R.x + 0.06, BK.R.y + 0.045);
      s.lineTo(BK.BB.x, BK.BB.y + 0.1); s.quadraticCurveTo(BK.BB.x + 0.11, BK.BB.y + 0.1, BK.BB.x + 0.11, BK.BB.y + 0.06);
    }, 0.03, 0.01, mCream, 3);
    cg.position.z = 0.105; g.add(cg); }
  // ---- direção (garfo, roda da frente, para-lama, guidão, cesta): gira em volta do eixo inclinado ----
  const steerTilt = new THREE.Group(); steerTilt.position.copy(BK.H0); steerTilt.rotation.z = BK.TILT; g.add(steerTilt);
  const steer = dynamic(new THREE.Group()); steerTilt.add(steer);
  const sp = new THREE.Group(); sp.name = 'steer-parts';                    // montado em coordenadas da bicicleta, depois preso à direção
  for (const s of [-1, 1]) sp.add(tube([V(0.47, 0.5, s * 0.052), V(0.515, 0.4, s * 0.054), V(0.56, 0.32, s * 0.056), V(BK.F.x, BK.F.y, s * 0.056)], 0.014, mFrame, 16, 10));
  sp.add(at(mesh(new THREE.BoxGeometry(0.05, 0.03, 0.13), mFrame), 0.47, 0.5, 0, 0, 0, BK.TILT));      // coroa
  sp.add(tube([H(0.19), H(0.27), V(0.372, 0.84), V(0.38, 0.915)], 0.013, mChrome, 16, 10));            // mesa alta (pescoço de ganso)
  const bar = [V(0.268, 0.968, -0.33), V(0.305, 0.958, -0.255), V(0.36, 0.94, -0.15), V(0.385, 0.925, -0.04), V(0.385, 0.925, 0.04), V(0.36, 0.94, 0.15), V(0.305, 0.958, 0.255), V(0.268, 0.968, 0.33)];
  sp.add(tube(bar, 0.011, mChrome, 48, 10));                                                            // guidão de passeio (volta para o ciclista)
  const grips = [];
  for (const s of [-1, 1]) {
    const a = V(0.307, 0.957, s * 0.252), b = V(0.265, 0.969, s * 0.335);
    sp.add(rod(a, b, 0.019, mGrip, 14)); sp.add(ball(0.02, mGrip, b.x, b.y, b.z));
    const gp = new THREE.Object3D(); gp.position.lerpVectors(a, b, 0.5); gp.name = s < 0 ? 'grip-L' : 'grip-R'; sp.add(gp); grips.push(gp);
  }
  sp.add(ball(0.026, mChrome, 0.33, 0.975, -0.19, 1, 0.75, 1)); sp.add(rod(V(0.33, 0.95, -0.19), V(0.33, 0.965, -0.19), 0.008, mChrome, 8));   // campainha
  sp.add(ribbon(BK.RW + 0.03, -0.15, Math.PI * 0.82, 0.03, mCream, 28, 0.004).translateX(BK.F.x).translateY(BK.F.y));   // para-lama da frente
  // cesta de vime (no guidão, apoiada em duas hastes até o eixo da frente)
  const BW = BASKET;
  const bx = (BW.x0 + BW.x1) / 2, bl = BW.x1 - BW.x0;
  const bq = dynamic(new THREE.Group()); bq.name = 'basket-0'; sp.add(bq);     // a cesta de vime (trocável: Shop → Cesta)
  bq.add(at(mesh(new THREE.BoxGeometry(bl, 0.016, 2 * BW.z), mWickerDk), bx, BW.y0, 0));
  const wall = (len, along) => {                                                                       // parede trançada: montantes + 4 tramas alternadas
    const w = new THREE.Group(), n = Math.max(3, Math.round(len / 0.045));
    for (let i = 0; i <= n; i++) w.add(at(mesh(new THREE.BoxGeometry(0.012, BW.h, 0.012), mWickerDk), -len / 2 + len * i / n, BW.h / 2, 0));
    for (let k = 0; k < 5; k++) w.add(at(mesh(new THREE.BoxGeometry(len, 0.026, 0.008), k % 2 ? mWicker : mWickerLt), 0, 0.02 + k * 0.034, (k % 2 ? 1 : -1) * 0.002));
    if (along === 'z') w.rotation.y = Math.PI / 2;
    return w;
  };
  for (const s of [-1, 1]) { const w = wall(bl, 'x'); w.position.set(bx, BW.y0, s * BW.z); bq.add(w); const v = wall(2 * BW.z, 'z'); v.position.set(s > 0 ? BW.x1 : BW.x0, BW.y0, 0); bq.add(v); }
  { const top = BW.y0 + BW.h + 0.006, r = 0.011;                                                         // borda redonda
    for (const s of [-1, 1]) { bq.add(rod(V(BW.x0, top, s * BW.z), V(BW.x1, top, s * BW.z), r, mWickerDk, 8)); bq.add(rod(V(s > 0 ? BW.x1 : BW.x0, top, -BW.z), V(s > 0 ? BW.x1 : BW.x0, top, BW.z), r, mWickerDk, 8)); }
    for (const x of [BW.x0, BW.x1]) for (const s of [-1, 1]) bq.add(ball(r, mWickerDk, x, top, s * BW.z)); }
  for (const s of [-1, 1]) {
    sp.add(rod(V(BW.x1 - 0.03, BW.y0 - 0.005, s * 0.13), V(BK.F.x, BK.F.y, s * 0.062), 0.006, mChrome, 6));   // hastes
    sp.add(rod(V(0.385, 0.925, s * 0.06), V(BW.x0, BW.y0 + BW.h - 0.02, s * 0.06), 0.007, mChrome, 6));     // suporte no guidão
  }
  sp.add(cylZ(0.034, 0.05, mChrome, BW.x1 + 0.03, BW.y0 + 0.05, 0, 18).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2));   // farol (aponta para +X)
  { const lens = mesh(new THREE.CircleGeometry(0.029, 20), mLamp); lens.position.set(BW.x1 + 0.056, BW.y0 + 0.05, 0); lens.rotation.y = Math.PI / 2; sp.add(lens); }
  const cargo = dynamic(new THREE.Group()); cargo.name = 'cargo'; cargo.position.set(bx, BW.y0 + 0.008, 0); sp.add(cargo);
  // roda da frente (pivô no eixo)
  const wf = dynamic(new THREE.Group()); wf.position.copy(BK.F); wf.add(bikeWheel(BK.RW)); sp.add(wf);
  g.updateMatrixWorld(true); steer.updateMatrixWorld(true);
  for (const c of [...sp.children]) steer.attach(c);
  bakeStatic(steer); bakeStatic(bq);
  // ---- pedivela (coroa à direita) ----
  const crank = dynamic(new THREE.Group()); crank.position.copy(BK.BB); g.add(crank);
  crank.add(mesh(new THREE.TorusGeometry(0.085, 0.007, 6, 36), mChrome).translateZ(0.068));
  crank.add(cylZ(0.08, 0.006, mDark, 0, 0, 0.068, 30));
  for (let i = 0; i < 5; i++) crank.add(at(mesh(new THREE.BoxGeometry(0.012, 0.07, 0.006), mChrome), Math.sin(i * 1.2566) * 0.035, Math.cos(i * 1.2566) * 0.035, 0.074, 0, 0, -i * 1.2566));
  const pedals = [];
  for (const s of [1, -1]) {                                                                             // [0] direito (sobe em c = 0), [1] esquerdo
    const arm = at(mesh(new THREE.BoxGeometry(0.02, BK.CR + 0.03, 0.014), mChrome), 0, s * BK.CR / 2, s * 0.095);
    crank.add(arm);
    const p = dynamic(new THREE.Group()); p.position.set(0, s * BK.CR, s * 0.1); crank.add(p);
    p.add(rod(V(0, 0, 0), V(0, 0, s * 0.07), 0.006, mChrome, 6));
    p.add(at(mesh(new THREE.BoxGeometry(0.085, 0.022, 0.09), mBlack), 0, 0, s * 0.115));
    for (const k of [-1, 1]) p.add(at(mesh(new THREE.BoxGeometry(0.016, 0.026, 0.092), mAmber), k * 0.044, 0, s * 0.115));   // refletores
    pedals.push(p);
  }
  // ---- descanso lateral (esquerda) ----
  const kick = dynamic(new THREE.Group()); kick.position.set(BK.BB.x - 0.09, 0.245, -0.06); g.add(kick);
  kick.add(rod(V(0, 0, 0), V(0, -0.24, 0), 0.009, mChrome, 8)); kick.add(ball(0.012, mBlack, 0, -0.24, 0, 1.4, 0.6, 1.4));
  // roda de trás
  const wr = dynamic(new THREE.Group()); wr.position.copy(BK.R); wr.add(bikeWheel(BK.RW)); g.add(wr);
  bakeStatic(g);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return {
    object: g, RW: BK.RW, wheels: [wf, wr], steer, crank, pedals, kick, grips, cargo, baskets: [bq],

    kickRest: { x: 0, z: -1.5 }, kickDown: { x: 0.33, z: 0.22 },
  };
}

// cestas alternativas (Shop → Cesta), montadas em coordenadas da bicicleta no mesmo lugar da de vime
const mGalv = M('#b4bcc5', { roughness: 0.32, metalness: 0.7 }), mGalvDk = M('#8c949e', { roughness: 0.4, metalness: 0.6 });
const mCanvas = M('#a99463', { roughness: 0.92 }), mCanvasDk = M('#7f6c43', { roughness: 0.95 }), mBrass = M('#c9a24a', { roughness: 0.3, metalness: 0.7 });
let ENAMEL = null;
/** Plaquinha esmaltada "LEITE" (creme, borda azul) para as laterais do engradado. */
const enamelMat = () => ENAMEL || (ENAMEL = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1, map: canvasTex(256, 96, (g, w, h) => {
  g.fillStyle = '#2c4fa0'; g.beginPath(); if (g.roundRect) g.roundRect(0, 0, w, h, 22); else g.rect(0, 0, w, h); g.fill();
  g.fillStyle = '#fbf5e6'; g.beginPath(); if (g.roundRect) g.roundRect(8, 8, w - 16, h - 16, 16); else g.rect(8, 8, w - 16, h - 16); g.fill();
  g.fillStyle = '#2c4fa0'; g.font = `bold 66px ${LOGO_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L('LEITE', 'MILK'), w / 2, h / 2 + 3);
}, true) }));
/** 1 Leiteira: engradado de arame galvanizado com divisórias (3 × 2 lugares para garrafas) e a plaquinha esmaltada nas laterais. */
function buildCrateBasket() {
  const g = new THREE.Group(); g.name = 'basket-1';
  const B = BASKET, Hc = 0.19, x0 = B.x0, x1 = B.x1, z = B.z, y0 = B.y0, bx = (x0 + x1) / 2;
  g.add(at(mesh(new THREE.BoxGeometry(x1 - x0, 0.012, 2 * z), mGalvDk), bx, y0, 0));                                       // fundo
  for (const yy of [y0 + 0.006, y0 + 0.065, y0 + 0.125, y0 + Hc]) {                                                        // aros em volta
    const r = yy === y0 + Hc ? 0.011 : 0.0055;
    for (const s of [-1, 1]) { g.add(rod(V(x0, yy, s * z), V(x1, yy, s * z), r, mGalv, 8)); g.add(rod(V(s > 0 ? x1 : x0, yy, -z), V(s > 0 ? x1 : x0, yy, z), r, mGalv, 8)); }
  }
  for (const x of [x0, x1]) for (const s of [-1, 1]) { g.add(rod(V(x, y0, s * z), V(x, y0 + Hc, s * z), 0.009, mGalv, 8)); g.add(ball(0.012, mGalv, x, y0 + Hc, s * z)); }
  const n = 8;
  for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n; for (const s of [-1, 1]) g.add(rod(V(x, y0, s * z), V(x, y0 + Hc, s * z), 0.0035, mGalv, 5)); }
  for (let i = 1; i < 8; i++) { const zz = -z + 2 * z * i / 8; for (const x of [x0, x1]) g.add(rod(V(x, y0, zz), V(x, y0 + Hc, zz), 0.0035, mGalv, 5)); }
  // divisórias: 2 transversais (entre as 3 colunas) e 1 longitudinal
  for (const x of [bx - 0.055, bx + 0.055]) {
    g.add(rod(V(x, y0 + Hc - 0.025, -z), V(x, y0 + Hc - 0.025, z), 0.005, mGalv, 6));
    g.add(rod(V(x, y0 + 0.07, -z), V(x, y0 + 0.07, z), 0.004, mGalv, 6));
    for (let k = 0; k < 5; k++) { const zz = -z + 2 * z * (k + 0.5) / 5; g.add(rod(V(x, y0, zz), V(x, y0 + Hc - 0.025, zz), 0.003, mGalv, 4)); }
  }
  g.add(rod(V(x0, y0 + Hc - 0.025, 0), V(x1, y0 + Hc - 0.025, 0), 0.005, mGalv, 6));
  g.add(rod(V(x0, y0 + 0.07, 0), V(x1, y0 + 0.07, 0), 0.004, mGalv, 6));
  for (let k = 0; k < 4; k++) { const x = x0 + (x1 - x0) * (k + 0.5) / 4; g.add(rod(V(x, y0, 0), V(x, y0 + Hc - 0.025, 0), 0.003, mGalv, 4)); }
  // alças vazadas nas laterais e a plaquinha esmaltada
  for (const s of [-1, 1]) {
    g.add(at(mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 18, Math.PI), mGalv), bx, y0 + Hc - 0.035, s * (z + 0.004), 0, 0, 0));
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06), enamelMat()); pl.position.set(bx, y0 + 0.09, s * (z + 0.008)); if (s < 0) pl.rotation.y = Math.PI; g.add(pl);
  }
  bakeStatic(g);
  return { group: g, top: Hc, kind: 1 };
}
/** 2 Mala de carteiro: bolsa de lona com costuras, aba com tiras de couro e fivelas, envelopes aparecendo sob a aba. */
function buildMailBasket() {
  const g = new THREE.Group(); g.name = 'basket-2';
  const B = BASKET, Hm = 0.2, x0 = B.x0 + 0.005, x1 = B.x1 - 0.005, z = B.z - 0.01, y0 = B.y0, bx = (x0 + x1) / 2, L = x1 - x0;
  g.add(at(mesh(new RoundedBoxGeometry(L, Hm, 2 * z, 3, 0.04), mCanvas), bx, y0 + Hm / 2, 0));
  g.add(at(mesh(new RoundedBoxGeometry(L + 0.006, 0.045, 2 * z + 0.006, 2, 0.02), mCanvasDk), bx, y0 + 0.022, 0));          // fundo reforçado
  for (const s of [-1, 1]) {                                                                                                 // costuras e argolas da alça
    g.add(at(mesh(new THREE.BoxGeometry(L - 0.04, 0.006, 0.004), mCanvasDk), bx, y0 + Hm - 0.03, s * (z + 0.001)));
    g.add(at(mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 14), mBrass), x0 + 0.03, y0 + Hm - 0.01, s * (z + 0.004)));
    g.add(at(mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 14), mBrass), x1 - 0.03, y0 + Hm - 0.01, s * (z + 0.004)));
  }
  // envelopes por dentro (aparecem na frente, entre a aba e a bolsa)
  const tex = envelopeTextures();
  for (let i = 0; i < 4; i++) {
    const f = tex[i % 3];
    const e = envelope(0.004, 0.16, 0.22, f);
    e.position.set(x1 - 0.05 - i * 0.03, y0 + Hm - 0.06, (i % 2 ? 1 : -1) * 0.04 + (i - 1.5) * 0.02); e.rotation.set(0, 0, -0.18 + i * 0.05);
    g.add(e);
  }
  bakeStatic(g);
  // aba: dobradiça na aresta de trás (do lado do ciclista); fechada, cobre o topo e desce um pouco pela frente
  const flap = dynamic(new THREE.Group()); flap.position.set(x0 + 0.01, y0 + Hm + 0.006, 0); g.add(flap);
  const FL = L - 0.005;
  flap.add(at(mesh(new RoundedBoxGeometry(FL, 0.016, 2 * z + 0.02, 2, 0.007), mCanvas), FL / 2, 0, 0));
  flap.add(at(mesh(new RoundedBoxGeometry(0.016, 0.09, 2 * z + 0.02, 2, 0.007), mCanvas), FL + 0.002, -0.042, 0));
  flap.add(at(mesh(new THREE.BoxGeometry(FL - 0.02, 0.004, 2 * z + 0.026), mCanvasDk), FL / 2 - 0.004, 0.009, 0));           // costura de borda
  for (const s of [-1, 1]) {                                                                                                 // tiras de couro e fivelas
    flap.add(at(mesh(new THREE.BoxGeometry(FL * 0.6, 0.006, 0.03), mLeather), FL * 0.72, 0.01, s * 0.09));
    flap.add(at(mesh(new THREE.BoxGeometry(0.006, 0.11, 0.03), mLeather), FL + 0.012, -0.05, s * 0.09));
    flap.add(at(mesh(new THREE.TorusGeometry(0.016, 0.004, 6, 4), mBrass), FL + 0.016, -0.085, s * 0.09, 0, Math.PI / 2, Math.PI / 4));
  }
  bakeStatic(flap);
  return { group: g, top: Hm, kind: 2, flap };
}

// ---------------------------------------------------------------------------------------------------------------------
// MOTO (scooter do BiteHop)
const MO = { RW: 0.2, F: V(0.66, 0.2), R: V(-0.56, 0.2), H0: V(0.52, 0.62), TILT: 0.32, FLOOR: 0.27 };
function buildBag() {
  const g = new THREE.Group(); g.name = 'bitehop-bag';
  const W = 0.48, D = 0.5, Hb = 0.42, rr = 0.05, t = 0.03;                // corpo: x × z, altura (sem a tampa)
  // corpo aberto em cima (paredes com cantos arredondados), forro térmico prateado por dentro
  const ring = new THREE.Shape(), hole = new THREE.Path();
  const rrect = (p, w, d, r) => { p.moveTo(-w / 2 + r, -d / 2); p.lineTo(w / 2 - r, -d / 2); p.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r); p.lineTo(w / 2, d / 2 - r); p.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2); p.lineTo(-w / 2 + r, d / 2); p.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r); p.lineTo(-w / 2, -d / 2 + r); p.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2); };
  rrect(ring, W, D, rr); rrect(hole, W - 2 * t, D - 2 * t, rr * 0.6); ring.holes.push(hole);
  const wg = new THREE.ExtrudeGeometry(ring, { depth: Hb - 0.02, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 3, curveSegments: 10 });
  wg.rotateX(-Math.PI / 2); wg.translate(0, 0.01, 0); wg.computeVertexNormals();
  g.add(mesh(wg, mBH));
  g.add(at(mesh(new RoundedBoxGeometry(W - 0.01, 0.03, D - 0.01, 2, 0.012), mBHdk), 0, 0.012, 0));                       // fundo
  g.add(at(mesh(new THREE.BoxGeometry(W - 2 * t - 0.004, Hb - 0.03, D - 2 * t - 0.004), mLining), 0, Hb / 2 + 0.01, 0));   // forro (só o lado de dentro aparece)
  // faixa creme em volta + logotipo nas laterais e atrás
  const bandY = Hb * 0.5, BO = 0.024;                                                                 // (as paredes têm chanfro: a faixa fica um pouco para fora)
  g.add(at(mesh(new RoundedBoxGeometry(W + 2 * BO, 0.13, D + 2 * BO, 3, 0.03), mBHcream), 0, bandY, 0));
  const lr = logoRed();
  for (const s of [-1, 1]) { const p = decal(lr, 0.44, 0.11); p.position.set(0, bandY, s * (D / 2 + BO + 0.002)); p.rotation.y = s > 0 ? 0 : Math.PI; g.add(p); }
  { const p = decal(lr, 0.44, 0.11); p.position.set(-W / 2 - BO - 0.002, bandY, 0); p.rotation.y = -Math.PI / 2; g.add(p); }
  { const p = decal(lr, 0.44, 0.11); p.position.set(W / 2 + BO + 0.002, bandY, 0); p.rotation.y = Math.PI / 2; g.add(p); }
  // alças laterais e tiras que prendem no bagageiro
  for (const s of [-1, 1]) {
    g.add(at(mesh(new RoundedBoxGeometry(0.2, 0.026, 0.014, 2, 0.006), mBlack), 0, Hb - 0.07, s * (D / 2 + 0.012)));   // alça reta
    for (const x of [-0.09, 0.09]) g.add(at(mesh(new THREE.BoxGeometry(0.03, 0.04, 0.012), mBlack), x, Hb - 0.07, s * (D / 2 + 0.006)));
    for (const x of [-0.13, 0.13]) g.add(at(mesh(new THREE.BoxGeometry(0.04, 0.1, 0.008), mBlack), x, 0.04, s * (D / 2 + 0.006)));
  }
  // tampa (dobradiça na aresta de trás): abre levantando a frente
  const hinge = dynamic(new THREE.Group()); hinge.position.set(-W / 2 + 0.005, Hb, 0); g.add(hinge);
  const lid = new THREE.Group(); lid.position.set(W / 2 - 0.005, 0, 0); hinge.add(lid);
  lid.add(at(mesh(new RoundedBoxGeometry(W + 0.016, 0.075, D + 0.016, 3, 0.03), mBH), 0, 0.03, 0));
  lid.add(at(mesh(new THREE.BoxGeometry(W - 0.02, 0.012, D - 0.02), mLining), 0, -0.004, 0));                          // forro da tampa
  lid.add(at(mesh(new THREE.BoxGeometry(W + 0.018, 0.012, D + 0.018), mBlack), 0, -0.005, 0));                         // zíper
  { const p = decal(logoCream(), 0.36, 0.09); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.069, 0); lid.add(p); }   // logotipo no topo
  lid.add(ribbon(0.06, 0.25, Math.PI - 0.25, 0.03, mBHcream, 12, 0.01).translateY(0.04));                              // alça de mão
  g.add(at(mesh(new THREE.BoxGeometry(W - 2 * t - 0.01, 0.012, D - 2 * t - 0.01), M('#d4d9df', { roughness: 0.35, metalness: 0.5 })), 0, 0.17, 0));   // divisória (prateleira)
  const food = dynamic(new THREE.Group()); food.name = 'cargo'; food.position.set(0, 0.176, 0); g.add(food);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { group: g, hinge, food, H: Hb + 0.07, back: { x: -W / 2 - BO - 0.006, y: Hb / 2 + 0.01, w: D - 0.04, h: Hb - 0.03 } };
}
// ---- mochilas alternativas (Shop → Mochila): mesma base (tampa que abre, prateleira e os pedidos dentro) ----
/** Paredes abertas em cima (retângulo arredondado com furo), da base y0 até y0 + h. */
function bagWalls(W, D, h, rr, t, m, y0 = 0) {
  const ring = new THREE.Shape(), hole = new THREE.Path();
  const rrect = (p, w, d, r) => { p.moveTo(-w / 2 + r, -d / 2); p.lineTo(w / 2 - r, -d / 2); p.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r); p.lineTo(w / 2, d / 2 - r); p.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2); p.lineTo(-w / 2 + r, d / 2); p.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r); p.lineTo(-w / 2, -d / 2 + r); p.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2); };
  rrect(ring, W, D, rr); rrect(hole, W - 2 * t, D - 2 * t, Math.max(0.004, rr - t)); ring.holes.push(hole);
  const bev = Math.min(0.008, h * 0.2);
  const wg = new THREE.ExtrudeGeometry(ring, { depth: Math.max(0.002, h - 2 * bev), bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.8, bevelSegments: 2, curveSegments: 8 });
  wg.rotateX(-Math.PI / 2); wg.translate(0, y0 + bev, 0); wg.computeVertexNormals();
  return mesh(wg, m);
}
const mPizzaBox = M('#efe6d2', { roughness: 0.85 }), mPizzaKraft = M('#d4b27c', { roughness: 0.88 }), mPizzaRed = M('#c8322b', { roughness: 0.6 });
let PIZZA_SIDE = null, PIZZA_TOP = null;
/** Impressão das laterais das caixas de pizza (transparente: vale para as duas cores de papelão). */
const pizzaSide = () => PIZZA_SIDE || (PIZZA_SIDE = canvasTex(512, 96, (g, w, h) => {
  g.fillStyle = '#c8322b'; g.fillRect(0, 6, w, 7); g.fillRect(0, h - 13, w, 7);
  g.font = `bold 58px ${LOGO_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PIZZA', w / 2, h / 2 + 2);
  g.beginPath(); g.arc(90, h / 2, 16, 0, 7); g.fill(); g.beginPath(); g.arc(w - 90, h / 2, 16, 0, 7); g.fill();
}));
/** Tampa da caixa de cima: pizza estilizada no círculo vermelho, "QUENTINHA" e o raminho do BiteHop. */
const pizzaTop = () => PIZZA_TOP || (PIZZA_TOP = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#c8322b'; g.beginPath(); g.arc(w / 2, h / 2, 104, 0, 7); g.fill();
  g.fillStyle = '#f6d58a'; g.beginPath(); g.arc(w / 2, h / 2 - 8, 70, 0, 7); g.fill();
  g.fillStyle = '#d9573a'; for (const [x, y] of [[-30, -30], [26, -36], [-6, 2], [34, 10], [-34, 22], [8, -60]]) { g.beginPath(); g.arc(w / 2 + x, h / 2 - 8 + y, 11, 0, 7); g.fill(); }
  g.strokeStyle = '#b07a2c'; g.lineWidth = 5; for (const a of [0, 1.05, 2.1]) { g.beginPath(); g.moveTo(w / 2 - 70 * Math.cos(a), h / 2 - 8 - 70 * Math.sin(a)); g.lineTo(w / 2 + 70 * Math.cos(a), h / 2 - 8 + 70 * Math.sin(a)); g.stroke(); }
  g.fillStyle = '#fff3d6'; g.font = `bold 30px ${LOGO_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L('QUENTINHA', 'STILL HOT'), w / 2, h / 2 + 78);
}, true));
const printMats = new Map();
const printMat = tex => { let m = printMats.get(tex); if (!m) printMats.set(tex, m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); return m; };
/** 1 Pizzaria: a bag parece uma pilha de 4 caixas de pizza (papelão branco e pardo, levemente desalinhadas); a caixa de cima é a tampa. */
function buildBagPizza() {
  const g = new THREE.Group(); g.name = 'bitehop-bag-pizza';
  const W = 0.5, D = 0.52, Hb = 0.42, n = 4, hs = Hb / n, t = 0.03;
  const tw = [0.02, -0.025, 0.015, -0.01], off = [[0.006, 0.004], [-0.005, -0.006], [0.004, -0.003], [-0.003, 0.005]];
  for (let i = 0; i < n; i++) {
    const w = bagWalls(W, D, hs - 0.004, 0.012, t, i % 2 ? mPizzaKraft : mPizzaBox, 0.002); w.position.set(off[i][0], i * hs, off[i][1]); w.rotation.y = tw[i]; g.add(w);
    for (const [sx, sz, ry, len] of [[0, 1, 0, W], [0, -1, Math.PI, W], [-1, 0, -Math.PI / 2, D], [1, 0, Math.PI / 2, D]]) {      // "PIZZA" impresso em volta
      const p = new THREE.Mesh(new THREE.PlaneGeometry(len * 0.92, hs * 0.78), printMat(pizzaSide()));
      const lx = sx * (W / 2 + 0.0095), lz = sz * (D / 2 + 0.0095), c = Math.cos(tw[i]), sn = Math.sin(tw[i]);
      p.position.set(off[i][0] + lx * c + lz * sn, i * hs + hs / 2, off[i][1] - lx * sn + lz * c); p.rotation.y = ry + tw[i]; g.add(p);
    }
  }
  g.add(at(mesh(new THREE.BoxGeometry(W - 0.01, 0.02, D - 0.01), mPizzaKraft), 0, 0.01, 0));
  g.add(at(mesh(new THREE.BoxGeometry(W - 2 * t - 0.03, Hb - 0.03, D - 2 * t - 0.03), mLining), 0, Hb / 2 + 0.01, 0));
  // tampa = caixa de cima (dobradiça atrás), com a pizza estampada e a alça
  const hinge = dynamic(new THREE.Group()); hinge.position.set(-W / 2 + 0.005, Hb, 0); g.add(hinge);
  const lid = new THREE.Group(); lid.position.set(W / 2 - 0.005, 0, 0); lid.rotation.y = 0.012; hinge.add(lid);
  lid.add(at(mesh(new RoundedBoxGeometry(W + 0.012, 0.07, D + 0.012, 2, 0.008), mPizzaBox), 0, 0.03, 0));
  lid.add(at(mesh(new THREE.BoxGeometry(W - 0.02, 0.012, D - 0.02), mLining), 0, -0.004, 0));
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.4), printMat(pizzaTop())); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.067, 0); lid.add(p); }
  for (const [sx, sz, ry, len] of [[0, 1, 0, W], [0, -1, Math.PI, W], [-1, 0, -Math.PI / 2, D]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(len * 0.9, 0.05), printMat(pizzaSide())); p.position.set(sx * (W / 2 + 0.008), 0.03, sz * (D / 2 + 0.008)); p.rotation.y = ry; lid.add(p);
  }
  lid.add(ribbon(0.06, 0.25, Math.PI - 0.25, 0.03, mPizzaRed, 12, 0.01).translateY(0.04));
  for (const s of [-1, 1]) for (const x of [-0.13, 0.13]) g.add(at(mesh(new THREE.BoxGeometry(0.04, 0.1, 0.008), mBlack), x, 0.04, s * (D / 2 + 0.018)));   // tiras do bagageiro
  g.add(at(mesh(new THREE.BoxGeometry(W - 2 * t - 0.03, 0.012, D - 2 * t - 0.03), M('#d4d9df', { roughness: 0.35, metalness: 0.5 })), 0, 0.17, 0));
  const food = dynamic(new THREE.Group()); food.name = 'cargo'; food.position.set(0, 0.176, 0); g.add(food);
  g.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
  return { group: g, hinge, food, H: Hb + 0.07, back: { x: -W / 2 - 0.012, y: Hb / 2 + 0.01, w: D - 0.04, h: Hb - 0.03 } };
}
const mRetroCream = M('#f4e9cf', { roughness: 0.4 }), mRetroRed = M('#c62f2b', { roughness: 0.38 }), mRetroRedDk = M('#9d2320', { roughness: 0.45 });
let RETRO_BADGE = null;
/** Selo redondo do BiteHop (vermelho com o raminho creme). */
const retroBadge = () => RETRO_BADGE || (RETRO_BADGE = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#c62f2b'; g.beginPath(); g.arc(w / 2, h / 2, 120, 0, 7); g.fill();
  g.strokeStyle = '#f4e9cf'; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, h / 2, 104, 0, 7); g.stroke();
  sprig(g, w / 2 - 22, h / 2 - 4, 120, '#f4e9cf');
  g.fillStyle = '#f4e9cf'; g.font = `bold 34px ${LOGO_FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BiteHop', w / 2, h / 2 + 70);
}));
/** 2 Lanchonete retrô: creme com a barra e a tampa vermelhas, cantos bem arredondados, fechos e cantoneiras cromados, selo do BiteHop. */
function buildBagRetro() {
  const g = new THREE.Group(); g.name = 'bitehop-bag-retro';
  const W = 0.48, D = 0.5, Hb = 0.42, rr = 0.09, t = 0.03;
  g.add(bagWalls(W, D, Hb - 0.13, rr, t, mRetroCream, 0.13));
  g.add(bagWalls(W + 0.004, D + 0.004, 0.13, rr, t, mRetroRed, 0));                                                       // barra vermelha de baixo
  g.add(at(mesh(new RoundedBoxGeometry(W - 0.02, 0.03, D - 0.02, 2, 0.012), mRetroRedDk), 0, 0.012, 0));
  g.add(at(mesh(new THREE.BoxGeometry(W - 2 * t - 0.02, Hb - 0.03, D - 2 * t - 0.02), mLining), 0, Hb / 2 + 0.01, 0));
  for (const y of [0.13, Hb - 0.012]) {                                                                                   // frisos cromados
    for (const s of [-1, 1]) { g.add(at(mesh(new THREE.BoxGeometry(W - 2 * rr + 0.02, 0.012, 0.012), mChrome), 0, y, s * (D / 2 + 0.008))); g.add(at(mesh(new THREE.BoxGeometry(0.012, 0.012, D - 2 * rr + 0.02), mChrome), s * (W / 2 + 0.008), y, 0)); }
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(ball(0.03, mChrome, sx * (W / 2 - rr * 0.35), Hb - 0.02, sz * (D / 2 - rr * 0.35), 1, 0.7, 1));   // cantoneiras
  for (const s of [-1, 1]) {
    const p = new THREE.Mesh(new THREE.CircleGeometry(0.1, 32), new THREE.MeshStandardMaterial({ map: retroBadge(), roughness: 0.4 })); p.position.set(0, 0.25, s * (D / 2 + 0.011)); if (s < 0) p.rotation.y = Math.PI; g.add(p);   // selo nas laterais (fora do chanfro da parede)
    for (const x of [-0.12, 0.12]) {                                                                                       // fechos de alavanca
      g.add(at(mesh(new RoundedBoxGeometry(0.05, 0.07, 0.014, 2, 0.005), mChrome), x, Hb - 0.05, s * (D / 2 + 0.013)));
      g.add(at(mesh(new RoundedBoxGeometry(0.035, 0.03, 0.012, 2, 0.004), mChrome), x, Hb + 0.012, s * (D / 2 + 0.014)));
    }
  }
  { const p = decal(logoRed(), 0.4, 0.1); p.position.set(-W / 2 - 0.009, 0.24, 0); p.rotation.y = -Math.PI / 2; g.add(p); }   // nome atrás
  const hinge = dynamic(new THREE.Group()); hinge.position.set(-W / 2 + 0.005, Hb, 0); g.add(hinge);
  const lid = new THREE.Group(); lid.position.set(W / 2 - 0.005, 0, 0); hinge.add(lid);
  lid.add(at(mesh(new RoundedBoxGeometry(W + 0.016, 0.08, D + 0.016, 4, 0.035), mRetroRed), 0, 0.032, 0));
  lid.add(at(mesh(new THREE.BoxGeometry(W - 0.02, 0.012, D - 0.02), mLining), 0, -0.004, 0));
  lid.add(at(mesh(new RoundedBoxGeometry(W - 0.06, 0.012, D - 0.06, 2, 0.02), mRetroCream), 0, 0.072, 0));                 // tampo creme
  { const p = decal(logoRed(), 0.32, 0.08); p.rotation.x = -Math.PI / 2; p.position.set(0, 0.0795, 0); lid.add(p); }
  lid.add(ribbon(0.06, 0.25, Math.PI - 0.25, 0.022, mChrome, 12, 0.012).translateY(0.05));                               // alça cromada
  for (const s of [-1, 1]) for (const x of [-0.13, 0.13]) g.add(at(mesh(new THREE.BoxGeometry(0.04, 0.1, 0.008), mBlack), x, 0.04, s * (D / 2 + 0.012)));
  g.add(at(mesh(new THREE.BoxGeometry(W - 2 * t - 0.01, 0.012, D - 2 * t - 0.01), M('#d4d9df', { roughness: 0.35, metalness: 0.5 })), 0, 0.17, 0));
  const food = dynamic(new THREE.Group()); food.name = 'cargo'; food.position.set(0, 0.176, 0); g.add(food);
  g.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
  return { group: g, hinge, food, H: Hb + 0.08, back: { x: -W / 2 - 0.006, y: Hb / 2 + 0.01, w: D - 0.12, h: Hb - 0.06 } };
}
// ---- plaquinha da moto: etiqueta larga presa atrás da mochila, com o texto numa linha só (legível de trás, na câmera do jogo) ----
// A moto aparece pequena na câmera normal (~50 px por metro a 1280×720 andando, ~23 no celular deitado). Em altura a etiqueta não
// pode crescer: o topo fica abaixo da aresta da tampa aberta e a borda de baixo acima da lanterna. Por isso ela é mais larga que
// a mochila (até ~0,5 de cada lado, dentro do raio de colisão da moto ali atrás) e o texto vai numa linha que ocupa a altura
// toda, em letras pesadas condensadas só na largura (em duas linhas as letras ficavam com metade da altura).
const TAG_W = 1.0, TAG_H = 0.5;                                              // tamanho da etiqueta (m)
const TAG_KMIN = 0.47;                                                       // condensação máxima da largura das letras
const tagTexCache = new Map();
function tagTexture(id) {
  if (tagTexCache.has(id)) return tagTexCache.get(id);
  const t = canvasTex(1024, Math.round(1024 * TAG_H / TAG_W), (g, w, h) => {
    const text = plateText(id);
    const rr = (x, y, ww, hh, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, ww, hh, r); else g.rect(x, y, ww, hh); };
    g.fillStyle = '#fff6df'; rr(3, 3, w - 6, h - 6, 34); g.fill();
    g.lineWidth = 12; g.strokeStyle = '#e8661a'; rr(12, 12, w - 24, h - 24, 26); g.stroke();
    // maior corpo de letra que cabe na altura (acento incluído); só as letras são condensadas na largura para caber (até
    // TAG_KMIN; se ainda assim não couber, o corpo diminui) — o espaço entre as palavras fica com a largura normal
    const FONT = px => `900 ${px}px "Arial Black", "Trebuchet MS", "Segoe UI", "DejaVu Sans", Arial, sans-serif`;
    const top = 24, bot = h - 24, boxH = bot - top, boxW = w - 52, words = text.split(' '), GAP = 0.2;
    g.fillStyle = '#2b1f17'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    const fit = px => { g.font = FONT(px); const ws = words.map(s => g.measureText(s).width), sum = ws.reduce((x, y) => x + y, 0), gap = GAP * px * (words.length - 1); return { ws, gap, k: (boxW - gap) / sum }; };
    g.font = FONT(400); let m = g.measureText(text);
    let px = Math.floor(400 * boxH / ((m.actualBoundingBoxAscent || 296) + (m.actualBoundingBoxDescent || 0))), f = fit(px);
    if (f.k < TAG_KMIN) { const sum = f.ws.reduce((x, y) => x + y, 0) / px; px = Math.floor(boxW / (sum * TAG_KMIN + GAP * (words.length - 1))); f = fit(px); }
    g.font = FONT(px); m = g.measureText(text);
    const a = m.actualBoundingBoxAscent || px * 0.74, d = m.actualBoundingBoxDescent || 0, k = Math.min(1, f.k);
    const y0 = top + (boxH - (a + d)) / 2 + a, total = f.ws.reduce((x, y) => x + y * k, 0) + f.gap;
    let x = (w - total) / 2;
    words.forEach((s, i) => { g.save(); g.translate(x, y0); g.scale(k, 1); g.fillText(s, 0, 0); g.restore(); x += f.ws[i] * k + GAP * px; });
  }, !!PLATE_TEXT[id]);
  t.anisotropy = 8; tagTexCache.set(id, t); return t;
}
/** Etiqueta (com a placa fina de plástico por trás e as presilhas) para a face de trás b da mochila; null = nenhuma. */
function buildTag(id, b) {
  const g = new THREE.Group(); g.name = 'bag-tag';
  const w = TAG_W, h = TAG_H, topY = b.y + b.h / 2 - 0.022, y = topY - h / 2;   // (topo abaixo da aresta da tampa aberta)
  const tex = tagTexture(id);                                                    // (adesivo refletivo: um pouco de brilho próprio, o texto fica nítido na sombra)
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.32 }));
  face.position.set(b.x - 0.011, y, 0); face.rotation.y = -Math.PI / 2; g.add(face);
  g.add(at(mesh(new RoundedBoxGeometry(0.01, h + 0.014, w + 0.014, 2, 0.004), mBlack), b.x - 0.005, y, 0));
  for (const z of [-1, 1]) g.add(at(mesh(new RoundedBoxGeometry(0.024, 0.06, 0.04, 2, 0.007), mBlack), b.x - 0.008, topY + 0.004, z * Math.min(w / 2 - 0.05, b.w / 2 - 0.03)));   // presilhas (prendem a borda de cima, na mochila)
  g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
  return g;
}

function buildMotoModel(mats = { body: mBH, cream: mBHcream }) {
  const g = new THREE.Group(); g.name = 'moto';
  const mBH = mats.body, mBHcream = mats.cream;                           // (pintura e detalhe desta moto; a bag e o capacete são do BiteHop)
  // ---- carenagem traseira (cofre do motor), assoalho, escudo das pernas ----
  const rear = sideShape(s => {
    s.moveTo(-0.03, 0.235); s.lineTo(-0.03, 0.37); s.quadraticCurveTo(-0.035, 0.43, -0.12, 0.43);
    s.lineTo(-0.6, 0.435); s.quadraticCurveTo(-0.82, 0.44, -0.875, 0.355); s.quadraticCurveTo(-0.9, 0.29, -0.81, 0.275);
    s.lineTo(-0.7, 0.28); s.quadraticCurveTo(-0.56, 0.33, -0.42, 0.28); s.lineTo(-0.16, 0.22); s.quadraticCurveTo(-0.05, 0.2, -0.03, 0.235);
  }, 0.36, 0.05, mBH, 5);
  g.add(rear);
  g.add(sideShape(s => {                                                                                 // faixa creme na lateral
    s.moveTo(-0.16, 0.345); s.lineTo(-0.66, 0.36); s.quadraticCurveTo(-0.76, 0.36, -0.8, 0.33); s.lineTo(-0.66, 0.335); s.lineTo(-0.16, 0.325); s.closePath();
  }, 0.372, 0.004, mBHcream, 1));
  for (const s of [-1, 1]) { const p = decal(logoCream(), 0.3, 0.075); p.position.set(-0.42, 0.39, s * 0.181); p.rotation.y = s > 0 ? 0 : Math.PI; g.add(p); }
  g.add(at(mesh(new RoundedBoxGeometry(0.4, 0.05, 0.44, 3, 0.02), mBH), 0.13, 0.245, 0));                     // assoalho
  for (let i = 0; i < 4; i++) g.add(at(mesh(new RoundedBoxGeometry(0.3, 0.012, 0.035, 1, 0.005), mBlack), 0.13, 0.272, -0.15 + i * 0.1));   // borrachas
  const shield = sideShape(s => {
    s.moveTo(0.27, 0.225); s.lineTo(0.4, 0.225); s.quadraticCurveTo(0.5, 0.42, 0.495, 0.62); s.quadraticCurveTo(0.49, 0.8, 0.45, 0.865);
    s.lineTo(0.385, 0.865); s.quadraticCurveTo(0.41, 0.6, 0.3, 0.3); s.closePath();
  }, 0.42, 0.06, mBH, 5);
  g.add(shield);
  g.add(sideShape(s => { s.moveTo(0.36, 0.33); s.quadraticCurveTo(0.43, 0.56, 0.42, 0.8); s.lineTo(0.39, 0.8); s.quadraticCurveTo(0.39, 0.56, 0.33, 0.35); s.closePath(); }, 0.3, 0.012, mBHcream, 2));   // painel creme (porta-luvas)
  { const p = decal(logoCream(), 0.26, 0.065); p.position.set(0.505, 0.56, 0); p.rotation.set(0, Math.PI / 2, 0); p.rotateX(-0.08); g.add(p); }   // logotipo na frente
  g.add(cylZ(0.012, 0.02, mAmber, 0.49, 0.7, 0.16, 10).rotateX(Math.PI / 2).rotateZ(Math.PI / 2)); g.add(cylZ(0.012, 0.02, mAmber, 0.49, 0.7, -0.16, 10).rotateX(Math.PI / 2).rotateZ(Math.PI / 2));   // piscas da frente
  // banco (dois tons) e alça do garupa
  g.add(sideShape(s => {
    s.moveTo(-0.6, 0.43); s.lineTo(-0.06, 0.43); s.quadraticCurveTo(-0.03, 0.43, -0.04, 0.46); s.quadraticCurveTo(-0.08, 0.495, -0.2, 0.5);
    s.quadraticCurveTo(-0.32, 0.5, -0.38, 0.485); s.quadraticCurveTo(-0.52, 0.505, -0.6, 0.48); s.closePath();
  }, 0.3, 0.035, mSeat, 5));
  g.add(at(mesh(new THREE.BoxGeometry(0.5, 0.012, 0.304), mSeatSeam), -0.33, 0.445, 0));
  // bagageiro (grade preta) com a bag
  for (const s of [-1, 1]) {
    g.add(rod(V(-0.46, 0.555, s * 0.16), V(-0.9, 0.555, s * 0.16), 0.012, mBlack, 8));
    g.add(rod(V(-0.5, 0.44, s * 0.15), V(-0.5, 0.555, s * 0.16), 0.012, mBlack, 8)); g.add(rod(V(-0.8, 0.42, s * 0.14), V(-0.84, 0.555, s * 0.16), 0.012, mBlack, 8));
  }
  for (const x of [-0.46, -0.6, -0.75, -0.9]) g.add(rod(V(x, 0.555, -0.16), V(x, 0.555, 0.16), 0.01, mBlack, 8));
  const bag = buildBag(); bag.group.position.set(-0.68, 0.567, 0); g.add(dynamic(bag.group));
  // lanterna, piscas, placa
  g.add(at(mesh(new RoundedBoxGeometry(0.05, 0.06, 0.2, 2, 0.018), mTail), -0.885, 0.37, 0));
  for (const s of [-1, 1]) g.add(at(mesh(new RoundedBoxGeometry(0.04, 0.035, 0.05, 2, 0.012), mAmber), -0.86, 0.37, s * 0.15));
  g.add(at(mesh(new THREE.BoxGeometry(0.04, 0.05, 0.12), mBlack), -0.86, 0.27, 0));
  { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.07), new THREE.MeshStandardMaterial({ map: plateTex(), roughness: 0.5 }));
    pl.position.set(-0.884, 0.25, 0); pl.rotation.set(0, -Math.PI / 2, 0); pl.rotateX(0.15); g.add(pl);
    g.add(at(mesh(new THREE.BoxGeometry(0.008, 0.08, 0.22), mBlack), -0.878, 0.25, 0, 0, 0, -0.15)); }
  // motor/balança (esquerda) e escapamento (direita)
  g.add(at(mesh(new RoundedBoxGeometry(0.36, 0.13, 0.09, 3, 0.03), mDark), -0.44, 0.2, -0.14));
  g.add(tube([V(-0.12, 0.13, 0.04), V(-0.24, 0.12, 0.14), V(-0.4, 0.17, 0.19)], 0.018, mChrome, 16, 8));
  g.add(cylZ(0.056, 0.3, mDark, -0.56, 0.2, 0.2, 18).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2 - 0.12));
  g.add(cylZ(0.058, 0.18, mChrome, -0.52, 0.195, 0.205, 18).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2 - 0.12));
  g.add(cylZ(0.03, 0.05, mBlack, -0.72, 0.22, 0.2, 14).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2 - 0.12));
  // ---- direção: para-lama da frente, garfo, carenagem do guidão com farol, guidão, retrovisores, painel ----
  const steerTilt = new THREE.Group(); steerTilt.position.copy(MO.H0); steerTilt.rotation.z = MO.TILT; g.add(steerTilt);
  const steer = dynamic(new THREE.Group()); steerTilt.add(steer);
  const sp = new THREE.Group();
  { const fg = ribbon(MO.RW + 0.04, -0.2, Math.PI * 0.88, 0.085, mBH, 30, 0.01); fg.position.copy(MO.F); sp.add(fg);
    for (const s of [-1, 1]) sp.add(ribbon(MO.RW + 0.04, -0.2, Math.PI * 0.88, 0.01, mBH, 30, 0.06).translateX(MO.F.x).translateY(MO.F.y).translateZ(s * 0.08)); }
  for (const s of [-1, 1]) sp.add(rod(V(MO.F.x, MO.F.y, s * 0.075), V(0.56, 0.55, s * 0.07), 0.018, mDark, 10));
  sp.add(rod(V(0.56, 0.55), V(0.44, 0.9), 0.03, mDark, 12));                                            // coluna (escondida no escudo)
  sp.add(at(mesh(new RoundedBoxGeometry(0.22, 0.11, 0.24, 3, 0.045), mBH), 0.42, 0.93, 0, 0, 0, -0.12));   // carenagem do guidão
  sp.add(cylZ(0.058, 0.04, mChrome, 0.535, 0.925, 0, 24).rotateX(-Math.PI / 2).rotateZ(Math.PI / 2));      // aro do farol
  { const lens = mesh(new THREE.CircleGeometry(0.05, 24), mLamp); lens.position.set(0.557, 0.925, 0); lens.rotation.y = Math.PI / 2; sp.add(lens); }
  { const dial = mesh(new THREE.CircleGeometry(0.04, 20), mBHcream); dial.position.set(0.335, 0.985, 0); dial.rotation.set(0, -Math.PI / 2, 0); dial.rotateX(-0.9); sp.add(dial);
    sp.add(at(mesh(new THREE.BoxGeometry(0.004, 0.003, 0.03), mBlack), 0.333, 0.987, 0.005, 0, 0, 0.6)); }
  sp.add(rod(V(0.36, 0.95, -0.27), V(0.36, 0.95, 0.27), 0.012, mChrome, 10));                          // guidão
  const grips = [];
  for (const s of [-1, 1]) {
    const a = V(0.355, 0.95, s * 0.215), b = V(0.35, 0.952, s * 0.325);
    sp.add(rod(a, b, 0.021, mBlack, 14)); sp.add(ball(0.022, mDark, b.x, b.y, b.z));
    sp.add(rod(V(0.375, 0.955, s * 0.21), V(0.43, 0.945, s * 0.31), 0.006, mChrome, 6));               // manete
    const gp = new THREE.Object3D(); gp.position.lerpVectors(a, b, 0.5); gp.name = s < 0 ? 'grip-L' : 'grip-R'; sp.add(gp); grips.push(gp);
    const mr = V(0.33, 1.14, s * 0.245);                                                                // retrovisor (haste por dentro das mãos)
    sp.add(tube([V(0.37, 0.96, s * 0.15), V(0.36, 1.05, s * 0.19), mr], 0.007, mChrome, 12, 6));
    const head = mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.022, 22), mDark); head.position.copy(mr); head.rotation.set(0, 0, Math.PI / 2); head.rotateX(s * 0.25); sp.add(head);
    const glass = mesh(new THREE.CircleGeometry(0.041, 20), mGlass); glass.position.set(mr.x - 0.012, mr.y, mr.z); glass.rotation.y = -Math.PI / 2 + s * 0.25; sp.add(glass);
  }
  const wf = dynamic(new THREE.Group()); wf.position.copy(MO.F); wf.add(motoWheel(MO.RW)); sp.add(wf);
  g.updateMatrixWorld(true); steer.updateMatrixWorld(true);
  for (const c of [...sp.children]) steer.attach(c);
  bakeStatic(steer);
  // descanso lateral (esquerda)
  const kick = dynamic(new THREE.Group()); kick.position.set(-0.08, 0.19, -0.14); g.add(kick);
  kick.add(rod(V(0, 0, 0), V(0, -0.19, 0), 0.011, mDark, 8)); kick.add(ball(0.016, mBlack, 0, -0.19, 0, 1.5, 0.6, 1.3));
  const wr = dynamic(new THREE.Group()); wr.position.copy(MO.R); wr.add(motoWheel(MO.RW)); g.add(wr);
  bakeStatic(g);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return {
    object: g, RW: MO.RW, wheels: [wf, wr], steer, crank: null, pedals: null, kick, grips, bag,
    cargo: bag.food,
    kickRest: { x: 0, z: -1.45 }, kickDown: { x: 0.28, z: 0.18 },
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// capacete do BiteHop (aberto, com pala curta, listra creme e o logotipo atrás) para a cabeça de raio r (rosto para +X)
function buildHelmet(r) {
  const g = new THREE.Group(); g.name = 'helmet';
  const R = r * 1.1;
  g.add(mesh(new THREE.SphereGeometry(R, 44, 18, 0, Math.PI * 2, 0, 1.03), mBH));                       // calota
  g.add(mesh(new THREE.SphereGeometry(R, 44, 14, -1.95, 3.9, 1.0, 0.98), mBH));                          // nuca e laterais (rosto livre)
  { const e = mesh(new THREE.TorusGeometry(R * Math.sin(1.97), r * 0.035, 8, 44, 3.9), mBHdk);           // borda de baixo
    e.rotation.set(Math.PI / 2, 0, Math.PI - 1.95); e.position.y = R * Math.cos(1.97); g.add(e); }
  { const e = mesh(new THREE.TorusGeometry(R * Math.sin(1.02), r * 0.035, 8, 44, 2 * 1.2), mBHdk);       // borda da testa
    e.rotation.set(Math.PI / 2, 0, -1.2); e.position.y = R * Math.cos(1.02); g.add(e); }
  // listra creme da testa à nuca
  { const s = ribbon(R * 1.006, 0.42, Math.PI - 0.62, r * 0.13, mBHcream, 40); g.add(s); }               // (termina acima do logotipo da nuca)
  // pala curta
  { const sh = new THREE.Shape(), a = 0.9, ri = R * Math.sin(1.02) * 0.9, ro = ri + r * 0.3;
    for (let i = 0; i <= 20; i++) { const t = -a + 2 * a * i / 20; (i ? sh.lineTo.bind(sh) : sh.moveTo.bind(sh))(ri * Math.cos(t), ri * Math.sin(t)); }
    for (let i = 20; i >= 0; i--) { const t = -a + 2 * a * i / 20, e = ri + (ro - ri) * Math.cos(t / a * Math.PI / 2) ** 0.8; sh.lineTo(e * Math.cos(t), e * Math.sin(t)); }
    const pg = new THREE.ExtrudeGeometry(sh, { depth: r * 0.05, bevelEnabled: true, bevelThickness: r * 0.025, bevelSize: r * 0.02, bevelSegments: 3, curveSegments: 8 });
    pg.rotateX(Math.PI / 2); pg.translate(-ri, 0, 0); pg.computeVertexNormals();                    // (gira em volta da raiz, na borda da calota)
    const p = mesh(pg, mBHcream); p.position.set(ri, R * Math.cos(1.02) + r * 0.03, 0); p.rotation.z = -0.12; g.add(p); }
  // jugular (fita até embaixo do queixo)
  for (const s of [-1, 1]) g.add(tube([V(-0.02 * r, -0.3 * R, s * 0.95 * R * Math.sin(1.9)), V(0.32 * r, -0.72 * r, s * 0.62 * r), V(0.5 * r, -0.9 * r, s * 0.2 * r), V(0.52 * r, -0.93 * r, 0)], r * 0.026, mBlack, 16, 6));
  { const p = decal(logoCream(), r * 0.66, r * 0.165); p.position.set(-R - r * 0.025, r * 0.02, 0); p.rotation.y = -Math.PI / 2; g.add(p); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
  return g;
}

// ---------------------------------------------------------------------------------------------------------------------
// carga visível: cartas ou garrafas de leite na cesta; pedidos dentro da bag
function buildLetters(n) {
  const g = new THREE.Group(), tex = envelopeTextures();
  if (n <= 0) return g;
  const base = Math.min(3, Math.ceil(n / 4));                                                            // maço deitado (amarrado com barbante)
  for (let i = 0; i < base; i++) {
    const m = [mCream, mCream, tex[i % 3], mCream, mCream, mCream];
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.012, 0.18), m); e.position.set(0.01 * (i % 2), 0.007 + i * 0.013, 0.01 * ((i + 1) % 2)); e.rotation.y = (i - 1) * 0.12; g.add(e);
  }
  g.add(at(mesh(new THREE.BoxGeometry(0.006, base * 0.013 + 0.004, 0.19), mWickerDk), 0, base * 0.0065, 0));
  const up = Math.min(7, n), h0 = base * 0.013 + 0.004;
  for (let i = 0; i < up; i++) {                                                                        // em pé, um pouco abertos em leque
    const f = tex[(i + 1) % 3];
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.15, 0.22), [f, f, mCream, mCream, mCream, mCream]);
    const x = -0.12 + (i + 0.5) * (0.26 / up);
    e.position.set(x, h0 + 0.075, ((i * 37) % 7 - 3) * 0.006); e.rotation.set(((i * 13) % 5 - 2) * 0.03, 0, 0.14 - i * 0.04);
    g.add(e);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
let BOTTLE = null;
function bottleGeos() {
  if (BOTTLE) return BOTTLE;
  const prof = [[0, 0], [0.04, 0], [0.043, 0.006], [0.043, 0.11], [0.04, 0.13], [0.027, 0.155], [0.023, 0.172], [0.026, 0.178], [0.026, 0.186], [0, 0.186]];
  const glass = new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), 28);
  const milk = new THREE.LatheGeometry([[0, 0.006], [0.038, 0.006], [0.0395, 0.012], [0.0395, 0.11], [0.036, 0.13], [0.024, 0.15], [0, 0.152]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
  const cap = new THREE.CylinderGeometry(0.029, 0.029, 0.014, 24);
  BOTTLE = { glass, milk, cap, mGlass: new THREE.MeshStandardMaterial({ color: '#e9f4f8', roughness: 0.06, metalness: 0.1, transparent: true, opacity: 0.38, depthWrite: false }),
    mMilk: M('#fbfaf5', { roughness: 0.45 }), caps: ['#2a6fd1', '#d93a32', '#2f9d5c', '#d6a922'].map(c => M(c, { roughness: 0.35, metalness: 0.35 })) };
  return BOTTLE;
}
function buildBottles(n) {
  const g = new THREE.Group(), B = bottleGeos(), k = Math.min(6, n);
  for (let i = 0; i < k; i++) {
    const row = i % 2, col = Math.floor(i / 2), b = new THREE.Group();
    b.position.set(-0.1 + col * 0.1, 0, (row ? 1 : -1) * 0.055 + (col % 2 ? 0.012 : -0.012));
    b.rotation.set(((i * 7) % 3 - 1) * 0.04, i * 0.7, ((i * 5) % 3 - 1) * 0.04);
    const gl = new THREE.Mesh(B.glass, B.mGlass); gl.renderOrder = 2; b.add(gl);
    b.add(mesh(B.milk, B.mMilk)); b.add(at(mesh(B.cap, B.caps[i % 4]), 0, 0.19, 0));
    g.add(b);
  }
  g.traverse(o => { if (o.isMesh && o.material !== B.mGlass) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
/** Caixinhas de papel pardo (encomendas) na cesta da bicicleta. */
function buildParcels(n) {
  const g = new THREE.Group(), k = Math.min(2, n);
  for (let i = 0; i < k; i++) {
    const b = at(mesh(new RoundedBoxGeometry(0.2, 0.11, 0.15, 1, 0.008), i % 2 ? mKraftDk : mKraft), (i - 0.5) * 0.08, i * 0.11 + 0.055, 0, 0, i * 0.3, 0);
    g.add(b);
    g.add(at(mesh(new THREE.BoxGeometry(0.2, 0.004, 0.03), mTape), b.position.x, b.position.y + 0.057, 0, 0, i * 0.3, 0));
  }
  return g;
}
/** Pedidos do BiteHop dentro da bag (vistos com a tampa aberta): caixa de pizza, saco de papel e copo com tampa e canudo. */
function buildFood(n) {
  const g = new THREE.Group(), k = Math.min(3, n);
  if (k >= 1) {                                                                                          // caixa de pizza com o selo
    g.add(at(mesh(new RoundedBoxGeometry(0.3, 0.05, 0.3, 2, 0.008), mPizza), 0.02, 0.025, -0.02, 0, 0.12, 0));
    g.add(at(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.004, 24), mBH), 0.02, 0.052, -0.02));
    const l = decal(logoCream(), 0.09, 0.024); l.rotation.set(-Math.PI / 2, 0, 0.12); l.position.set(0.02, 0.055, -0.02); g.add(l);
  }
  if (k >= 2) {                                                                                          // saco de papel dobrado
    const b = new THREE.Group(); b.position.set(-0.08, 0.05, 0.1); b.rotation.y = -0.35; g.add(b);
    b.add(at(mesh(new RoundedBoxGeometry(0.17, 0.17, 0.11, 1, 0.01), mKraft), 0, 0.085, 0));
    b.add(at(mesh(new THREE.BoxGeometry(0.168, 0.05, 0.04), mKraftDk), 0, 0.18, 0, 0.25, 0, 0));
    b.add(at(mesh(new THREE.BoxGeometry(0.06, 0.06, 0.004), mBH), 0, 0.1, 0.057));
  }
  if (k >= 3) {                                                                                          // copo com tampa e canudo
    const c = new THREE.Group(); c.position.set(0.1, 0.05, 0.11); g.add(c);
    c.add(at(mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.14, 24), mCup), 0, 0.07, 0));
    c.add(at(mesh(new THREE.CylinderGeometry(0.0505, 0.0465, 0.04, 24), mBH), 0, 0.075, 0));
    c.add(at(mesh(new THREE.SphereGeometry(0.052, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), mCupLid), 0, 0.14, 0, 0, 0, 0));
    c.add(rod(V(0, 0.15, 0), V(0.02, 0.25, 0.012), 0.007, mBH, 8));
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// ---------------------------------------------------------------------------------------------------------------------
// o personagem montado
function buildRider(kind) {
  const g = new THREE.Group(); g.name = 'ride-rider';
  const body = new THREE.Group(); body.scale.setScalar(SC); g.add(body);
  const rig = buildBody(body);
  const cap = rig.head.getObjectByName('cap'), skull = cap && cap.parent;
  let helmet = null;
  if (kind === 'moto' && skull) { cap.visible = false; helmet = buildHelmet(cap.userData.r || 0.5); skull.add(helmet); }   // capacete no lugar do boné
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; } });
  return { group: g, body, rig, cap, helmet };
}

// IK do braço (ombro → cotovelo → punho) no espaço do tronco, com o cotovelo para o lado do polo. Retorna a dobra do cotovelo.
const _S = new THREE.Vector3(), _E = new THREE.Vector3(), _P = new THREE.Vector3(), _u = new THREE.Vector3(), _w = new THREE.Vector3();
const _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _fd = new THREE.Vector3();
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _zz = new THREE.Vector3(0, 0, 1);
export function solveArm(a, W, pole) {
  const A1 = BODY.upperArm, A2 = BODY.foreArm;
  _S.copy(a.sh.position);
  _u.subVectors(W, _S); let d = _u.length(); d = clamp(d, 0.08, (A1 + A2) * 0.999); _u.normalize();
  _P.copy(pole).addScaledVector(_u, -pole.dot(_u)).normalize();
  const ca = (A1 * A1 + d * d - A2 * A2) / (2 * A1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  _E.copy(_S).addScaledVector(_u, A1 * ca).addScaledVector(_P, A1 * sa);
  _w.copy(_S).addScaledVector(_u, d);
  _y.subVectors(_S, _E).normalize();
  _fd.subVectors(_w, _E).normalize();
  _x.copy(_fd).addScaledVector(_y, -_fd.dot(_y));
  if (_x.lengthSq() < 1e-8) _x.set(1, 0, 0).addScaledVector(_y, -_y.x);
  _x.normalize(); _z.crossVectors(_x, _y);
  _q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
  const bend = Math.atan2(_fd.dot(_x), -_fd.dot(_y));
  a.sh.quaternion.copy(_q);
  a.elbow.rotation.set(0, 0, bend);
  return bend;
}
/** Orientação da mão no guidão (espaço do veículo): dedos para a frente e um pouco para baixo, palma sobre o punho, polegar para dentro. */
const _hq = [new THREE.Quaternion(), new THREE.Quaternion()];
{
  const f = new THREE.Vector3(1, -0.32, 0).normalize(), y = f.clone().negate();
  [-1, 1].forEach((s, i) => {
    const x = new THREE.Vector3(0, 0, -s); x.addScaledVector(y, -x.dot(y)).normalize();
    const z = new THREE.Vector3().crossVectors(x, y);
    _hq[i].setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  });
}
const HAND_F = new THREE.Vector3(1, -0.32, 0).normalize();

// ---------------------------------------------------------------------------------------------------------------------
/**
 * Bicicleta ou moto com o personagem: object (grupo para pôr na raiz da van), tick(dt, s) a cada quadro, reset(), setRider(on),
 * setCargo({ kind, n, open }), cargoWorld(out) (ponto do mundo de onde sai a carga), jolt(k).
 * s: { moved (andado no quadro, + à frente), speed, turnRate (rad/s), steer (−1..1 do volante, ou null = pela curva), drive
 *      (acelerador: >0 pedala/acelera, 0 solto, <0 freia/ré), riderOn }
 */
export function createRide(kind) {
  const bike = kind === 'bike';
  // pintura e detalhe só deste veículo (bicicleta: quadro = tinta da van até o 1º visual; moto: carenagem do BiteHop)
  const mats = bike ? { frame: linkedPaint(mFrame), cream: mCream.clone() } : { body: mBH.clone(), cream: mBHcream.clone() };
  const Vm = bike ? buildBikeModel(mats) : buildMotoModel(mats);
  const root = new THREE.Group(); root.name = 'ride-' + kind;
  const leanG = new THREE.Group(); root.add(leanG);                  // inclinação em volta da linha das rodas no chão
  const pitchG = new THREE.Group(); leanG.add(pitchG);               // mergulho na freada / empinada na arrancada (bem pouco)
  pitchG.add(Vm.object);
  const Rd = buildRider(kind); pitchG.add(Rd.group);
  const { pelvis, torso, legs, arms, head } = Rd.rig;
  // altura do assento: o topo da geometria do selim/banco
  const seatTop = bike ? 0.552 : 0.525;
  // pose montado (mundo do veículo): bacia (centro), pés, mãos
  const C = bike ? {
    seat: V(-0.17, seatTop + 0.13), hipTilt: -0.16, lean: 0.24,
    standShift: V(0.0, -0.035, -0.07), standLean: -0.2, parkLean: -0.135,
    ground: V(-0.14, 0, -0.44),
  } : {
    seat: V(-0.13, seatTop + 0.125), hipTilt: -0.1, lean: 0.14,
    floor: V(0.085, MO.FLOOR, 0.15),
    standShift: V(0.0, -0.02, -0.055), standLean: -0.16, parkLean: -0.11,
    ground: V(0.02, 0, -0.43),
  };
  // estado
  let lean = 0, leanV = 0, pitch = 0, steer = 0, crank = Math.PI / 2, stand = 1, park = 0, riderOn = true, t = 0, paddle = 0;
  let spinF = 0, spinR = 0, lid = 0, lidGoal = 0, pedalAmt = 0, speedS = 0, bagShake = 0, bagV = 0;
  let cargoKey = '', lastCargo = null, basketI = 0, bagI = 0, plateId = null, tag = null, flap = 0, flapGoal = 0.12;
  const bags = [Vm.bag];                                             // (mochilas já construídas: 0 = a do BiteHop)
  let basketXf = null;
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), W = new THREE.Vector3(), hd = new THREE.Vector3(), pole = new THREE.Vector3();
  const ankle = [new THREE.Vector3(), new THREE.Vector3()], fPitch = [0, 0];
  const qT = new THREE.Quaternion(), qTi = new THREE.Quaternion(), qV = new THREE.Quaternion(), qE = new THREE.Quaternion(), qB = new THREE.Quaternion(), qH = new THREE.Quaternion();

  // ponto de apoio do pé (bola do pé) → tornozelo, com o pé inclinado fp (rad; + = ponta para cima)
  const BALL_X = 0.063, BALL_Y = -0.144;
  const ankleFrom = (out, px, py, pz, fp) => out.set(px - (BALL_X * Math.cos(fp) - BALL_Y * Math.sin(fp)), py - (BALL_X * Math.sin(fp) + BALL_Y * Math.cos(fp)), pz);

  function solveLegTo(l, target, fp, pelvisTilt) {
    // alvo do tornozelo (mundo) → espaço da bacia → relativo à junta do quadril (unidades do corpo)
    tmp.copy(target); pelvis.worldToLocal(tmp); tmp.sub(l.hip.position);
    const a = Math.atan2(-tmp.z, -tmp.y), py = -Math.hypot(tmp.y, tmp.z);
    const [th, bend] = solveLeg(L1, L2, tmp.x, py);
    l.hip.rotation.set(a, 0, th); l.knee.rotation.set(0, 0, -bend);
    if (l.foot) l.foot.rotation.set(-a * 0.6, 0, fp - pelvisTilt - th + bend);
  }

  /** Pose do personagem (depois de girar direção, pedivela e inclinação). */
  function poseRider(dt) {
    const st = ss(stand);
    // bacia: no selim; parado escorrega um pouco para o lado do pé que apoia
    const px = C.seat.x + C.standShift.x * st, py = C.seat.y + C.standShift.y * st, pz = C.standShift.z * st;
    const pedal = bike ? pedalAmt : 0;
    pelvis.position.set(px / SC, py / SC, pz / SC);
    pelvis.rotation.set(0.035 * Math.sin(crank) * pedal, 0, C.hipTilt);
    const leanF = C.lean + 0.06 * clamp(speedS / 12, 0, 1) - 0.06 * st;
    torso.rotation.set(-lean * 0.22 + 0.02 * Math.sin(crank) * pedal + 0.06 * st, -steer * 0.25, -(leanF + C.hipTilt));
    torso.scale.y = 1 + 0.011 * Math.sin(t * 2.2) * (0.4 + 0.6 * st);                       // respiração
    head.rotation.set(-lean * 0.5 - 0.06 * st, -steer * 0.55, leanF * 0.85);
    root.updateMatrixWorld(true);
    // pernas
    if (bike) {
      for (let i = 0; i < 2; i++) {
        const sgn = i ? -1 : 1, c = crank + (i ? Math.PI : 0);
        const ppx = BK.BB.x + BK.CR * Math.sin(c), ppy = BK.BB.y + BK.CR * Math.cos(c);
        fPitch[i] = -0.1 + 0.2 * Math.cos(c - 0.6);                                                    // tornozelo trabalha um pouco
        ankleFrom(ankle[i], ppx, ppy + 0.013, sgn * BK.PZ, fPitch[i]); pitchG.localToWorld(ankle[i]);
      }
    } else {
      for (let i = 0; i < 2; i++) { fPitch[i] = 0.04; ankleFrom(ankle[i], C.floor.x, C.floor.y + 0.005, (i ? -1 : 1) * C.floor.z, fPitch[i]); pitchG.localToWorld(ankle[i]); }
    }
    if (st > 0.001) {                                                                                 // pé esquerdo no chão, na ponta do pé (ré: "remando")
      const gx = C.ground.x + 0.1 * Math.sin(paddle), gfp = -0.55;
      ankleFrom(tmp2, gx, 0.003, C.ground.z, gfp); root.localToWorld(tmp2);
      ankle[1].lerp(tmp2, st); ankle[1].y += 0.09 * Math.sin(Math.PI * st);                         // (o pé faz um arco ao descer/subir)
      fPitch[1] += (gfp - fPitch[1]) * st;
    }
    for (let i = 0; i < 2; i++) solveLegTo(legs[i === 0 ? 1 : 0], ankle[i], fPitch[i], C.hipTilt);   // legs[0] = esquerda (−Z), legs[1] = direita
    // braços: mãos nos punhos do guidão (palma por cima do punho, dedos à frente; o punho do braço fica atrás da mão)
    torso.getWorldQuaternion(qT); qTi.copy(qT).invert(); pitchG.getWorldQuaternion(qV);
    for (let i = 0; i < 2; i++) {
      const a = arms[i], s = a.s || (i ? 1 : -1), k = s < 0 ? 0 : 1, gp = Vm.grips[k];
      W.set(0, 0.048, 0).applyQuaternion(qV).add(tmp.setFromMatrixPosition(gp.matrixWorld)); torso.worldToLocal(W);   // centro da mão: logo acima do punho
      hd.copy(HAND_F).applyQuaternion(qV).applyQuaternion(qTi);
      W.addScaledVector(hd, -0.1);                                                                       // (o meio da luva fica 0,1 à frente do punho)
      pole.set(-0.4, -0.6, s * 0.7);
      const bend = solveArm(a, W, pole);
      if (a.wrist) {                                                                                     // mão: orientação fixa no guidão
        qE.copy(qT).multiply(a.sh.quaternion).multiply(qB.setFromAxisAngle(_zz, bend));
        a.wrist.quaternion.copy(qE.invert()).multiply(qH.copy(qV).multiply(_hq[k]));
      }
    }
  }

  function tick(dt, s) {
    if (!(dt > 0)) return;
    t += dt;
    const moved = s.moved || 0, speed = s.speed || 0, on = s.riderOn !== false;
    speedS += (Math.abs(speed) - speedS) * Math.min(1, dt * 4);
    // rodas
    spinF = (spinF - moved / Vm.RW) % (Math.PI * 2); spinR = spinF;
    Vm.wheels[0].rotation.z = spinF; Vm.wheels[1].rotation.z = spinR;
    // direção: segue o volante (A/D), ou a curva que a moto/bicicleta está fazendo
    const maxS = 0.55 - 0.3 * clamp(Math.abs(speed) / 14, 0, 1);
    const goalS = s.steer !== null && s.steer !== undefined ? clamp(s.steer, -1, 1) * maxS : clamp(1.2 * (s.turnRate || 0) / Math.max(Math.abs(speed), 1.5), -maxS, maxS);
    steer += (goalS - steer) * (1 - Math.exp(-10 * dt));
    Vm.steer.rotation.y = -steer;
    // parado com alguém montado: apoia o pé; sem ninguém: descanso
    const drive = s.drive || 0;
    const standGoal = on && ((Math.abs(speed) < 0.6 && drive <= 0) || speed < -0.2) ? 1 : 0;
    stand += (standGoal - stand) * (1 - Math.exp(-(standGoal > stand ? 7 : 10) * dt));
    if (speed < -0.2) paddle += moved * 9;
    else paddle *= Math.exp(-6 * dt);
    const parkGoal = !on && Math.abs(speed) < 0.3 ? 1 : 0;
    park += (parkGoal - park) * (1 - Math.exp(-(parkGoal > park ? 4.5 : 9) * dt));
    // inclinação: para dentro da curva andando; parado, para o lado do pé (ou do descanso)
    const dyn = clamp(0.026 * (s.turnRate || 0) * Math.abs(speed), -0.42, 0.42);
    const goalL = on ? dyn * (1 - ss(stand)) + C.standLean * ss(stand) : C.parkLean * ss(park);
    const h = Math.min(dt, 0.04);
    leanV += ((goalL - lean) * 60 - leanV * 13) * h; lean += leanV * h;
    leanG.rotation.x = lean;
    pitch += (clamp(-(s.accel || 0) * 0.0018, -0.025, 0.02) - pitch) * Math.min(1, dt * 6);
    pitchG.rotation.z = pitch;
    // descanso
    const kd = ss(park);
    Vm.kick.rotation.set(Vm.kickRest.x + (Vm.kickDown.x - Vm.kickRest.x) * kd, 0, Vm.kickRest.z + (Vm.kickDown.z - Vm.kickRest.z) * kd);
    // pedivela: pedala acelerando; solto, os pedais ficam nivelados (parado: o direito à frente, pronto para sair)
    if (bike) {
      const pedalling = on && drive > 0 && speed > -0.05 && stand < 0.5;
      pedalAmt += ((pedalling ? 1 : 0) - pedalAmt) * Math.min(1, dt * 6);
      if (pedalling) crank += Math.max(0.02 * dt * 6, Math.max(0, moved) / Vm.RW / 2.5);
      else {                                                                                             // pedais nivelados (parado: o direito à frente)
        const per = stand > 0.5 ? 2 * Math.PI : Math.PI, tgt = Math.PI / 2 + Math.round((crank - Math.PI / 2) / per) * per;
        crank += (tgt - crank) * Math.min(1, dt * 3.5);
      }
      crank = crank % (Math.PI * 4);
      Vm.crank.rotation.z = -crank;
      for (const p of Vm.pedals) p.rotation.z = crank;
      const bk = Vm.baskets[basketI];
      if (bk && bk.userData.flap) { flap += (flapGoal - flap) * Math.min(1, dt * 5); bk.userData.flap.rotation.z = flap; }
    } else {
      // bag balança de leve com as acelerações
      bagV += (-(s.accel || 0) * 0.004 - bagShake * 90 - bagV * 9) * h; bagShake += bagV * h;
      Vm.bag.group.rotation.z = clamp(bagShake, -0.03, 0.03);
      lid += (lidGoal - lid) * Math.min(1, dt * 5);
      Vm.bag.hinge.rotation.z = ss(lid) * 1.75;
    }
    Rd.group.visible = on;
    if (on) poseRider(dt);
  }

  function reset(on = riderOn) {
    riderOn = on; lean = on ? C.standLean : C.parkLean; leanV = 0; pitch = 0; steer = 0; stand = on ? 1 : 0; park = on ? 0 : 1; paddle = 0;
    pedalAmt = 0; speedS = 0; crank = Math.PI / 2; bagShake = bagV = 0; lid = lidGoal;
    leanG.rotation.x = lean; pitchG.rotation.z = 0; Vm.steer.rotation.y = 0;
    if (Vm.crank) { Vm.crank.rotation.z = -crank; for (const p of Vm.pedals) p.rotation.z = crank; }
    const kd = on ? 0 : 1; Vm.kick.rotation.set(Vm.kickRest.x + (Vm.kickDown.x - Vm.kickRest.x) * kd, 0, Vm.kickRest.z + (Vm.kickDown.z - Vm.kickRest.z) * kd);
    if (Vm.bag) Vm.bag.hinge.rotation.z = ss(lid) * 1.75;
    Rd.group.visible = on;
    if (on) poseRider(0);
  }

  function setCargo(c) {
    lastCargo = c || null;
    const k = c && c.kind ? c.kind : null, n = c && k ? Math.max(0, c.n === undefined ? 1 : c.n | 0) : 0;
    lidGoal = !bike && c && c.open ? 1 : 0;
    const key = k + ':' + n + (bike ? ':b' + basketI : ':g' + bagI);
    if (key === cargoKey) return;
    cargoKey = key;
    const slot = Vm.cargo;
    while (slot.children.length) { const o = slot.children[0]; slot.remove(o); o.traverse(x => { if (x.isMesh && x.geometry && !x.geometry.userData.keep && x.geometry !== (BOTTLE && BOTTLE.glass) && x.geometry !== (BOTTLE && BOTTLE.milk) && x.geometry !== (BOTTLE && BOTTLE.cap)) x.geometry.dispose(); }); }
    if (bike) flapGoal = !k || n <= 0 ? 0.12 : k === 'carta' ? 0.55 : 1.35;     // (mala de carteiro: a aba abre para mostrar a carga)
    if (!k || n <= 0) return;
    if (bike) slot.add(basketCargo(k, n));
    else slot.add(buildFood(n));
  }
  /** Carga do serviço arrumada na cesta atual: vime (como sempre), engradado (garrafas nas divisórias, cartas em pé nos
   *  lugares, encomendas por cima) ou mala de carteiro (por dentro, aparecendo pela aba aberta). */
  function basketCargo(k, n) {
    const make = () => k === 'carta' ? buildLetters(n) : k === 'leite' ? buildBottles(n) : buildParcels(n);
    if (basketI === 0) return make();
    const bx = (BASKET.x0 + BASKET.x1) / 2;
    if (basketI === 1) {
      if (k === 'leite') {
        const g = buildBottles(n);
        g.children.forEach((b, i) => { const col = Math.floor(i / 2), row = i % 2; b.position.set(-0.11 + col * 0.11, 0.004, (row ? 1 : -1) * 0.095); b.rotation.set(0, i * 0.7, 0); });
        return g;
      }
      if (k === 'carta') {
        const g = new THREE.Group(), tex = envelopeTextures(), m = Math.min(6, n);
        for (let i = 0; i < m; i++) {
          const col = i % 3, row = Math.floor(i / 3) % 2, f = tex[(i + 1) % 3];
          const e = envelope(0.004, 0.2, 0.15, f);
          e.position.set(-0.11 + col * 0.11 + ((i * 7) % 3 - 1) * 0.012, 0.106, (row ? 1 : -1) * 0.095); e.rotation.set(((i * 5) % 3 - 1) * 0.05, 0, ((i * 3) % 5 - 2) * 0.06);
          g.add(e);
        }
        return bakeStatic(g);
      }
      const g = make(); g.position.y = 0.19; return g;                                  // encomendas em cima do engradado
    }
    const g = k === 'carta' ? flattenLetters(make()) : make();                           // mala: por dentro, apoiada no que já está lá
    g.position.y = k === 'carta' ? 0.07 : k === 'leite' ? 0.035 : 0.06;
    if (k !== 'carta') g.position.x = -0.02;
    return g;
  }
  /** Troca a cesta (0 vime, 1 Leiteira, 2 Mala de carteiro): constrói na 1ª vez, no mesmo lugar e preso à direção. */
  function setBasket(i) {
    if (i === basketI) return;
    const cur = Vm.baskets[basketI];
    if (!basketXf) { const b0 = Vm.baskets[0]; basketXf = { p: b0.position.clone(), q: b0.quaternion.clone() }; }
    if (!Vm.baskets[i]) {
      const r = i === 1 ? buildCrateBasket() : buildMailBasket();
      const g = dynamic(r.group); g.userData.flap = r.flap || null;
      g.position.copy(basketXf.p); g.quaternion.copy(basketXf.q);
      g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      Vm.steer.add(g); Vm.baskets[i] = g;
    }
    if (cur) cur.visible = false;
    Vm.baskets[i].visible = true;
    basketI = i; flap = flapGoal = 0.12;
    if (Vm.baskets[i].userData.flap) Vm.baskets[i].userData.flap.rotation.z = flap;
    cargoKey = ''; setCargo(lastCargo);
    if (Vm.baskets[i].userData.flap) { flap = flapGoal; Vm.baskets[i].userData.flap.rotation.z = flap; }
  }
  /** Troca a mochila da moto (0 BiteHop, 1 Pizzaria, 2 Lanchonete retrô): a tampa e os pedidos continuam funcionando. */
  function setBag(i) {
    if (i === bagI) return;
    const old = Vm.bag;
    for (const o of [...old.food.children]) { old.food.remove(o); o.traverse(x => { if (x.isMesh && x.geometry) x.geometry.dispose(); }); }
    if (!bags[i]) {
      const b = i === 1 ? buildBagPizza() : buildBagRetro();
      b.group.position.copy(old.group.position); dynamic(b.group); bags[i] = b;
    }
    Vm.object.remove(old.group); Vm.object.add(bags[i].group);
    if (tag) { tag.parent && tag.parent.remove(tag); tag = null; }
    Vm.bag = bags[i]; Vm.cargo = bags[i].food; bagI = i;
    Vm.bag.hinge.rotation.z = ss(lid) * 1.75; Vm.bag.group.rotation.z = old.group.rotation.z;
    cargoKey = ''; setCargo(lastCargo);
    setTag(plateId, true);
  }
  /** Plaquinha da moto = etiqueta na traseira da mochila. */
  function setTag(id, force = false) {
    id = id || null;
    if (id === plateId && !force) return;
    plateId = id;
    if (tag) { tag.parent && tag.parent.remove(tag); tag.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); tag = null; }
    if (id) { tag = buildTag(id, Vm.bag.back); Vm.bag.group.add(tag); }
  }
  /** Visual salvo (Shop por veículo). bike: { paint, detail, basket }; moto: { paint, detail, bag, plate }. null = original. */
  function setLook(lv) {
    lv = lv || {};
    if (bike) {
      unlinkColor(mats.frame);
      mats.frame.color.set(lv.paint || VAN_PAINT_DEFAULT);
      mats.cream.color.set(lv.detail || '#f3e6c8');
      setBasket(Number.isInteger(lv.basket) && lv.basket >= 0 && lv.basket <= 2 ? lv.basket : 0);
    } else {
      mats.body.color.set(lv.paint || BITEHOP);
      mats.cream.color.set(lv.detail || BITEHOP_CREAM);
      setBag(Number.isInteger(lv.bag) && lv.bag >= 0 && lv.bag <= 2 ? lv.bag : 0);
      setTag(lv.plate || null);
    }
  }

  reset(true);
  return {
    object: root, kind, rider: Rd.group, model: Vm.object,
    tick, reset,
    setRider(on) { riderOn = !!on; Rd.group.visible = riderOn; },
    get riderOn() { return riderOn; },
    setCargo, setLook,
    /** Ponto (mundo) de onde sai a carga entregue: o meio da cesta ou o topo da bag. */
    cargoWorld(out) {
      const o = bike ? Vm.cargo : Vm.bag.group;
      o.updateWorldMatrix(true, false);
      return o.localToWorld(out.set(0, bike ? 0.1 : Vm.bag.H, 0));
    },
    jolt(k = 1) { leanV -= 0.6 * k; },
    get lean() { return lean; }, get stand() { return stand; }, get park() { return park; }, get crank() { return crank; }, get steer() { return steer; }, get lid() { return lid; },
    get _rig() { return Rd.rig; }, get _model() { return Vm; },
    get _look() { return { basket: basketI, bag: bagI, plate: plateId, flap, tag, mats }; },
  };
}
