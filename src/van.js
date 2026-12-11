// A van de entregas: modelo 3D (laranja, bem visível) + física de direção portada da versão 2D (escala 1/10).
// Espaço local do modelo: frente = +X, lado direito = +Z, cima = +Y. No mundo: object.rotation.y = −heading.
import * as THREE from 'three';
import { SOLIDS, BOUNDS, VAN_START, TERRAIN } from './layout.js';
import { mat, mesh, box, cyl, at, group, dynamic, bakeStatic } from './models/kit.js';
import { buildWheel, wheelMaterials, WHEEL_R, WHEEL_W, WHEEL_DEFAULT } from './models/wheels.js';
import { buildRack, tickRack } from './models/racks.js';
import { registerVan } from './models/vanLook.js';
import { PAINT, setVanPaint, getVanPaint, VAN_PAINT_DEFAULT, VAN_DETAIL_DEFAULT, paintMaterial, detailMaterial, plateTexture } from './models/paint.js';
import { decalTexture, DECAL_CHECK_DEFAULT } from './models/decals.js';
import { buildBody, BODY } from './models/driver.js';
import { createRide } from './models/twoWheel.js';
import { createLocal } from './models/localVehicles.js';
import { createCart } from './models/horseCart.js';

// ---------- Física ----------
// Perfis por veículo (cada van criada tem o seu; a van continua exatamente como era). Campos:
//  MAX, ACC, DEC, TURN: controle pela tela (visão geral). MAX_REVERSE, BRAKE, STEER: controle estilo carro (câmera atrás).
//  CAR_ACC, CAR_BRAKE, REV_ACC, CAR_COAST, CAR_ROLL: aceleração/frenagem suaves (van: 0 → 21 em ~2 s; freio de 21 → 0 em ~1,3 s).
//  CORNER: virando acima disso perde velocidade aos poucos (curvas mais fáceis). GRIP: velocidade em que a direção responde inteira.
//  R, OFFS: círculos de colisão ao longo do eixo. TF/TB/TL, TW/TT: pontos e medidas para a inclinação do chão (rodas).
//  foot/side/reach: medidas para o personagem a pé (walker.js). height/length/width: tamanho (balão, câmera). cam: escala da câmera.
// Duas rodas: R ≥ 0,65 (diâmetro maior que o vão de 0,7 entre um cavalete e o lote: não dá para contornar por dentro).
const PROFILES = {
  van: { MAX: 21, ACC: 2.2, DEC: 3.5, TURN: 4.6, MAX_REVERSE: 8, BRAKE: 30, STEER: 2.6, CAR_ACC: 10, CAR_BRAKE: 16, REV_ACC: 8, CAR_COAST: 1.8, CAR_ROLL: 2.5,
    CORNER: 11, GRIP: 5, R: 1.25, OFFS: [-1.5, 0, 1.5], TF: 1.5, TB: -1.45, TL: 1.1, TW: 2.95, TT: 2.2,
    foot: 2.5, side: [3.4, 4.2, 5.0], reach: 5.6, height: 2.6, length: 4.8, width: 2.6, cam: 1 },
  bike: { MAX: 12.5, ACC: 2.6, DEC: 3.2, TURN: 5.4, MAX_REVERSE: 2.2, BRAKE: 24, STEER: 3.1, CAR_ACC: 5.4, CAR_BRAKE: 13, REV_ACC: 2.6, CAR_COAST: 1.25, CAR_ROLL: 1.6,
    CORNER: 9.5, GRIP: 2.5, R: 0.65, OFFS: [-0.42, 0.42], TF: 0.6, TB: -0.6, TL: 0, TW: 1.2, TT: 0,
    foot: 0.8, side: [1.4, 1.9, 2.5], reach: 2.6, height: 2.3, length: 1.8, width: 0.7, cam: 0.72 },
  moto: { MAX: 18.5, ACC: 2.5, DEC: 3.6, TURN: 5.0, MAX_REVERSE: 2.2, BRAKE: 27, STEER: 2.9, CAR_ACC: 8.4, CAR_BRAKE: 16, REV_ACC: 2.6, CAR_COAST: 1.5, CAR_ROLL: 2.0,
    CORNER: 10.5, GRIP: 3, R: 0.68, OFFS: [-0.5, 0.5], TF: 0.66, TB: -0.56, TL: 0, TW: 1.22, TT: 0,
    foot: 0.85, side: [1.45, 1.95, 2.55], reach: 2.7, height: 2.25, length: 1.95, width: 0.75, cam: 0.8 },
  // ---- veículos locais (só no bairro deles, no lugar da van): caminhonete (15), trenó (16), carruagem (24); a van pairando (20) ----
  //  footSeg/footW: a pé, o veículo é uma cápsula (segmento ao longo do eixo + raio) em vez do círculo da van.
  //  door: porta/degrau para descer e subir andando (null = monta direto, como a bicicleta). hatch: escotilha do míssil.
  //  heli: deslocamento das peças do helicóptero. ICE: quanto o gelo pega (trenó: quase nada, a direção continua firme).
  pickup: { MAX: 22.5, ACC: 2.4, DEC: 3.5, TURN: 5.0, MAX_REVERSE: 8.5, BRAKE: 30, STEER: 2.85, CAR_ACC: 11.5, CAR_BRAKE: 17, REV_ACC: 8.5, CAR_COAST: 1.8, CAR_ROLL: 2.5,
    CORNER: 12, GRIP: 4.5, R: 1.12, OFFS: [-1.55, 0, 1.6], TF: 1.5, TB: -1.45, TL: 0.9, TW: 2.95, TT: 1.8,
    foot: 2.4, footSeg: [-1.6, 1.7], footW: 1.12, side: [2.9, 3.6, 4.4], reach: 4.8, height: 2.3, length: 5.5, width: 2.3, cam: 0.98,
    door: { fwd: 0.26, lat: 1.36, wrap: 1.75, back: -3.15, front: 3.25 }, hatch: [0.06, 2.07], heli: { x: 0.45, y: -0.3 } },
  sled: { MAX: 19, ACC: 2.6, DEC: 2.6, TURN: 5.2, MAX_REVERSE: 3.5, BRAKE: 22, STEER: 3.0, CAR_ACC: 8.5, CAR_BRAKE: 13, REV_ACC: 3.5, CAR_COAST: 1.2, CAR_ROLL: 1.8,
    CORNER: 11, GRIP: 3, R: 0.82, OFFS: [-1.12, 0.46], TF: 0.95, TB: -1.5, TL: 0.6, TW: 2.45, TT: 1.2, ICE: 0.15,
    foot: 1.2, footSeg: [-1.3, 0.75], footW: 0.82, side: [1.7, 2.3, 3.0], reach: 3.2, height: 2.2, length: 3.35, width: 1.45, cam: 0.86,
    door: null, hatch: [-1.0, 1.16], heli: { x: -0.2, y: -0.95 } },
  cart: { MAX: 15.5, ACC: 2.0, DEC: 3.2, TURN: 4.2, MAX_REVERSE: 3.0, BRAKE: 24, STEER: 2.5, CAR_ACC: 6.5, CAR_BRAKE: 14, REV_ACC: 2.2, CAR_COAST: 1.6, CAR_ROLL: 2.2,
    CORNER: 10, GRIP: 4, R: 1.05, OFFS: [-1.5, -0.2, 1.1, 2.3], TF: 2.1, TB: -1.3, TL: 0.9, TW: 3.4, TT: 1.8,
    foot: 2.6, footSeg: [-1.5, 2.6], footW: 1.1, side: [2.3, 2.9, 3.6], reach: 4.2, height: 2.95, length: 5.6, width: 2.2, cam: 1.16,
    door: { fwd: -0.3, lat: 1.36, wrap: 1.65, back: -2.85, front: 3.55 }, hatch: [-1.45, 1.66], heli: { x: -0.9, y: -0.3 } },
};
PROFILES.van.door = { fwd: 0.75, lat: 1.45, wrap: 1.95, back: -3.1, front: 3.2 };   // (a van de sempre: os mesmos números do passo pela porta)
PROFILES.van.hatch = [-0.2, 2.33];
PROFILES.hover = { ...PROFILES.van, hover: true };     // Bairro 20 (Lua): a mesma van, sem rodas, pairando (mesma física)
const HOVER_LIFT = 0.16;                               // a van pairando: quanto a carroceria sobe (sem as rodas, a base fica a ~0,58 do chão)
export const VEHICLES = Object.keys(PROFILES);
const MAX_STEP = 0.5;                        // deslocamento máximo por subpasso (evita atravessar obstáculos)

const angleDiff = (a, b) => {
  let d = a - b;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

// ---------- Modelo ----------
const ORANGE = '#ff7a1a', ORANGE_DARK = '#d95f0a', CREAM = '#fff3dc', GLASS = '#2b4a6e', GLASS_HI = '#6f9cc8';
const DARK = '#3a3d44', TIRE = '#1f2023', HUB = '#c9ced6', CARD = '#c98a4a', TAPE = '#f3d9a6';
export { setVanPaint, getVanPaint, VAN_PAINT_DEFAULT };
const BODY_W = 2.5, BEVEL = 0.14;
const SIDE_Z = BODY_W / 2;                   // face lateral da carroceria
const WHEELS = [[1.5, 1], [1.5, -1], [-1.45, 1], [-1.45, -1]];

// Perfil lateral da carroceria (x, y): traseira alta, para-brisa inclinado, capô curto.
const PROFILE = [[-2.4, 0.42], [2.4, 0.42], [2.4, 1.16], [2.2, 1.34], [1.55, 1.44], [0.85, 2.22], [-2.4, 2.22]];

/** Logotipo pintado nas laterais: caixinha de papelão + "ADRESS" sobre o laranja da carroceria. */
function logoTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  // (sem fundo: a tinta da carroceria aparece por trás)
  // faixa creme arredondada
  g.fillStyle = CREAM;
  g.beginPath();
  if (g.roundRect) g.roundRect(10, 58, 492, 140, 52); else g.rect(10, 58, 492, 140);
  g.fill();
  // caixinha
  g.fillStyle = CARD; g.fillRect(34, 84, 100, 88);
  g.fillStyle = TAPE; g.fillRect(76, 84, 16, 88); g.fillRect(34, 118, 100, 14);
  g.strokeStyle = '#8a5a2e'; g.lineWidth = 6; g.strokeRect(34, 84, 100, 88);
  // texto (encolhe se a fonte for mais larga que o espaço)
  g.fillStyle = '#e8661a';
  g.font = 'bold 96px "Trebuchet MS", "Segoe UI", sans-serif';
  g.textAlign = 'left'; g.textBaseline = 'middle';
  const w = g.measureText('ADRESS').width, sc = Math.min(1, 340 / w);
  g.save(); g.translate(150, 130); g.scale(sc, 1); g.fillText('ADRESS', 0, 0); g.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function bodyGeometry() {
  const s = new THREE.Shape();
  PROFILE.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const depth = BODY_W - 2 * BEVEL;
  const g = new THREE.ExtrudeGeometry(s, {
    depth, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelOffset: -BEVEL, bevelSegments: 2,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

// Janela lateral da cabine (perfil x, y): vão de verdade na lataria, com vidro, interior escuro e o motorista lá dentro.
// (fica dentro da parte plana da lateral: a coluna até o para-brisa e a faixa até o teto ficam inteiras, fora do chanfro)
const WIN = [[0.55, 1.5], [1.24, 1.5], [0.79, 2.0], [0.55, 2.0]];
/** Refaz as duas faces laterais da carroceria com o vão das janelas (o resto da geometria, chanfros incluídos, fica igual). */
function withWindows(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, ZC = SIDE_Z, keep = [], cap = [];
  for (let i = 0; i < p.length; i += 9) {
    const on = z => Math.abs(Math.abs(z) - ZC) < 2e-3;
    if (on(p[i + 2]) && on(p[i + 5]) && on(p[i + 8]) && p[i + 2] > 0 && p[i + 5] > 0 && p[i + 8] > 0) { for (let k = 0; k < 9; k++) cap.push(p[i + k]); continue; }
    if (on(p[i + 2]) && on(p[i + 5]) && on(p[i + 8]) && p[i + 2] < 0 && p[i + 5] < 0 && p[i + 8] < 0) continue;     // (refeita espelhando a de +Z)
    for (let k = 0; k < 9; k++) keep.push(p[i + k]);
  }
  // contorno da face (+Z): as arestas que só aparecem uma vez nos triângulos dela, em ordem
  const key = (x, y) => Math.round(x * 1e4) + ',' + Math.round(y * 1e4), cnt = new Map(), pts = new Map();
  for (let i = 0; i < cap.length; i += 9) for (let a = 0; a < 3; a++) {
    const b = (a + 1) % 3, ka = key(cap[i + a * 3], cap[i + a * 3 + 1]), kb = key(cap[i + b * 3], cap[i + b * 3 + 1]);
    pts.set(ka, [cap[i + a * 3], cap[i + a * 3 + 1]]); pts.set(kb, [cap[i + b * 3], cap[i + b * 3 + 1]]);
    const e = ka < kb ? ka + '|' + kb : kb + '|' + ka; cnt.set(e, (cnt.get(e) || 0) + 1);
  }
  const next = new Map();
  for (const [e, c] of cnt) if (c === 1) { const [a, b] = e.split('|'); (next.get(a) || next.set(a, []).get(a)).push(b); (next.get(b) || next.set(b, []).get(b)).push(a); }
  const start = next.keys().next().value, loop = [start];
  for (let prev = null, cur = start; loop.length <= next.size;) {
    const n = next.get(cur).find(k => k !== prev); if (!n || n === start) break;
    loop.push(n); prev = cur; cur = n;
  }
  if (loop.length < 4) return geo;                                   // (não achou o contorno: fica a lataria inteira)
  const shape = new THREE.Shape(loop.map(k => new THREE.Vector2(...pts.get(k))));
  const hole = new THREE.Path(); WIN.forEach(([x, y], i) => (i ? hole.lineTo(x, y) : hole.moveTo(x, y))); hole.closePath();
  shape.holes.push(hole);
  const sg = new THREE.ShapeGeometry(shape).toNonIndexed(), q = sg.attributes.position.array;
  const flip = THREE.ShapeUtils.isClockWise(shape.getPoints()) ? 1 : 0;
  for (let i = 0; i < q.length; i += 9) {
    const tri = [[q[i], q[i + 1]], [q[i + 3], q[i + 4]], [q[i + 6], q[i + 7]]];
    const ord = flip ? [0, 2, 1] : [0, 1, 2], rev = flip ? [0, 1, 2] : [0, 2, 1];
    for (const k of ord) keep.push(tri[k][0], tri[k][1], ZC);           // face +Z (normal para fora)
    for (const k of rev) keep.push(tri[k][0], tri[k][1], -ZC);          // face −Z
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3)); o.computeVertexNormals();
  return o;
}

/** Versão mais leve das peças arredondadas de um personagem pequeno (o motorista visto só pela janela): menos segmentos. */
function lighten(root, skip) {
  const cut = (n, min) => Math.max(min, Math.round(n / 2.4));
  root.traverse(o => {
    if (!o.isMesh || (skip && skip(o))) return;
    const g = o.geometry, q = g.parameters; if (!q) return;
    let n = null;
    if (g.type === 'SphereGeometry') n = new THREE.SphereGeometry(q.radius, cut(q.widthSegments, 8), cut(q.heightSegments, 6), q.phiStart, q.phiLength, q.thetaStart, q.thetaLength);
    else if (g.type === 'CapsuleGeometry') n = new THREE.CapsuleGeometry(q.radius, q.length, cut(q.capSegments, 3), cut(q.radialSegments, 8));
    else if (g.type === 'LatheGeometry') n = new THREE.LatheGeometry(q.points, cut(q.segments, 10), q.phiStart, q.phiLength);
    else if (g.type === 'TubeGeometry') n = new THREE.TubeGeometry(q.path, cut(q.tubularSegments, 8), q.radius, cut(q.radialSegments, 4), q.closed);
    else if (g.type === 'TorusGeometry') n = new THREE.TorusGeometry(q.radius, q.tube, cut(q.radialSegments, 4), cut(q.tubularSegments, 8), q.arc);
    if (n) { g.dispose(); o.geometry = n; }
  });
}

/** Prisma (perfil em x,y extrudado ao longo de z, centrado), p/ janelas laterais que atravessam a carroceria. */
function prism(points, width) {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: false });
  g.translate(0, 0, -width / 2);
  return g;
}

// ---- teto com cavidade de verdade ("Caixa pesada demais"): a face de cima da carroceria e a chapa creme viram uma malha fina, com a depressão deslocada para baixo
const PIT = { cx: -0.85, cz: 0, rx: 0.9, rz: 0.55, depth: 0.34 };
function pitDisp(x, z) {
  const dx = (x - PIT.cx) / PIT.rx, dz = (z - PIT.cz) / PIT.rz, r = Math.hypot(dx, dz);
  if (r < 1) { const t = 1 - r; return -PIT.depth * t * t * (3 - 2 * t); }
  if (r < 1.35) return 0.03 * Math.sin(((r - 1) / 0.35) * Math.PI);               // bordas da lata, levemente amassadas para cima
  return 0;
}
/** Malha de triângulos virados para cima cobrindo [x0,x1]×[z0,z1] em y (+ deslocamento da cavidade). */
function topGrid(out, x0, x1, z0, z1, y, ox, cell = 0.06) {
  const nx = Math.max(1, Math.round((x1 - x0) / cell)), nz = Math.max(1, Math.round((z1 - z0) / cell));
  const H = (i, j) => { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; return [x, y + pitDisp(x + ox, z), z]; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = H(i, j), b = H(i, j + 1), c = H(i + 1, j + 1), d = H(i + 1, j);
    out.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
}
function makePitBody(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(), p = g.attributes.position.array, out = [];
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (let i = 0; i < p.length; i += 9) {
    if (Math.abs(p[i + 1] - 2.22) < 1e-3 && Math.abs(p[i + 4] - 2.22) < 1e-3 && Math.abs(p[i + 7] - 2.22) < 1e-3) {   // triângulo da face de cima (plana, y = 2,22)
      for (const k of [0, 3, 6]) { x0 = Math.min(x0, p[i + k]); x1 = Math.max(x1, p[i + k]); z0 = Math.min(z0, p[i + k + 2]); z1 = Math.max(z1, p[i + k + 2]); }
    } else for (let k = 0; k < 9; k++) out.push(p[i + k]);
  }
  topGrid(out, x0, x1, z0, z1, 2.22, 0);
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); o.computeVertexNormals(); return o;
}
function makePitRoof() {                          // chapa creme 3,0 × 1,95 × 0,08 (centro em x = −0,85, y = 2,26): lados e fundo originais, topo em malha
  const g = new THREE.BoxGeometry(3.0, 0.08, 1.95).toNonIndexed(), p = g.attributes.position.array, out = [];
  for (let i = 0; i < p.length; i += 9) {
    if (p[i + 1] > 0.039 && p[i + 4] > 0.039 && p[i + 7] > 0.039) continue;          // topo (y = +0,04): refeito em malha
    for (let k = 0; k < 9; k++) out.push(p[i + k]);
  }
  topGrid(out, -1.5, 1.5, -0.975, 0.975, 0.04, -0.85);
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); o.computeVertexNormals(); return o;
}

// ---- texturas da poeira (Bairro 21) e da van pairando (Bairro 20) ----
const DUST = '#b8a27c', DUST_RGB = '184,162,124';
let dustSeed = 11;
const drnd = () => (dustSeed = (dustSeed * 16807) % 2147483647) / 2147483647;
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
/** Mancha radial macia (centro → borda), para o brilho dos propulsores e a sombra (ellipse: ocupa o quadro todo). */
function softTex(stops, ellipse = false) {
  return canvasTexture(128, 128, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    for (const [k, c] of stops) r.addColorStop(k, c);
    g.fillStyle = r; g.fillRect(0, 0, w, h); void ellipse;
  });
}
const dustMat = tex => new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
/** Grãos de poeira: n pontinhos com densidade dens(x, y) ∈ 0..1 (coordenadas do canvas). */
function grains(g, W, H, n, dens, a0 = 0.1, a1 = 0.32) {
  for (let i = 0; i < n; i++) {
    const x = drnd() * W, y = drnd() * H, d = dens(x, y);
    if (drnd() > d) continue;
    g.globalAlpha = a0 + drnd() * (a1 - a0); g.beginPath(); g.arc(x, y, 0.7 + drnd() * 1.8, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
}
/** Lateral (x −2,38..2,38; y 0,40..1,12): véu que sobe do chão, auréola em volta das rodas, jatos para trás e grãos. */
function dustSideTex() {
  const W = 1024, H = 156, X0 = -2.38, X1 = 2.38, Y0 = 0.4, Y1 = 1.12, sc = W / (X1 - X0);
  const px = x => (x - X0) * sc, py = y => (Y1 - y) / (Y1 - Y0) * H;
  return canvasTexture(W, H, (g) => {
    const lg = g.createLinearGradient(0, py(0.4), 0, py(0.98));
    lg.addColorStop(0, `rgba(${DUST_RGB},0.72)`); lg.addColorStop(0.3, `rgba(${DUST_RGB},0.45)`); lg.addColorStop(0.65, `rgba(${DUST_RGB},0.14)`); lg.addColorStop(1, `rgba(${DUST_RGB},0)`);
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    g.fillStyle = `rgb(${DUST_RGB})`;
    for (let i = 0; i < 90; i++) {                                                            // borda de cima irregular (nuvens baixas)
      const x = drnd() * W, y = py(0.5 + drnd() * 0.32);
      g.globalAlpha = 0.04 + drnd() * 0.08; g.beginPath(); g.ellipse(x, y, 12 + drnd() * 40, 4 + drnd() * 9, 0, 0, Math.PI * 2); g.fill();
    }
    for (const wx of [1.5, -1.45]) {                                                          // em volta das rodas e um leque para trás (−X)
      const r = g.createRadialGradient(px(wx), py(0.44), 0, px(wx), py(0.44), 0.82 * sc);
      r.addColorStop(0, `rgba(${DUST_RGB},0.58)`); r.addColorStop(0.55, `rgba(${DUST_RGB},0.36)`); r.addColorStop(1, `rgba(${DUST_RGB},0)`);
      g.globalAlpha = 1; g.fillStyle = r; g.fillRect(0, 0, W, H); g.fillStyle = `rgb(${DUST_RGB})`;
      for (let i = 0; i < 26; i++) {
        const a = Math.PI * (0.55 + drnd() * 0.35), L = (0.35 + drnd() * 0.45) * sc, x0 = px(wx - 0.25), y0 = py(0.62);
        g.globalAlpha = 0.05 + drnd() * 0.08; g.save(); g.translate(x0, y0); g.rotate(-a + Math.PI); g.beginPath(); g.ellipse(L / 2, 0, L / 2, 2 + drnd() * 3, 0, 0, Math.PI * 2); g.fill(); g.restore();
      }
    }
    grains(g, W, H, 9000, (x, y) => Math.pow(y / H, 2.2) * 0.9 + Math.max(0, 1 - Math.min(Math.abs(x - px(1.5)), Math.abs(x - px(-1.45))) / (0.7 * sc)) * 0.25 * (y / H));
    g.globalCompositeOperation = 'destination-in';                                           // pontas: some antes do fim da lataria
    const fx = g.createLinearGradient(0, 0, W, 0); fx.addColorStop(0, 'rgba(0,0,0,0)'); fx.addColorStop(0.015, 'rgba(0,0,0,1)'); fx.addColorStop(0.985, 'rgba(0,0,0,1)'); fx.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 1; g.fillStyle = fx; g.fillRect(0, 0, W, H);
  });
}
/** Traseira (z −1,18..1,18; y 0,69..1,31): véu na parte de baixo, mais forte nos cantos (atrás das rodas). */
function dustRearTex() {
  const W = 512, H = 136;
  return canvasTexture(W, H, (g) => {
    const lg = g.createLinearGradient(0, H, 0, 0);
    lg.addColorStop(0, `rgba(${DUST_RGB},0.6)`); lg.addColorStop(0.32, `rgba(${DUST_RGB},0.3)`); lg.addColorStop(0.62, `rgba(${DUST_RGB},0.06)`); lg.addColorStop(1, `rgba(${DUST_RGB},0)`);
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    g.fillStyle = `rgb(${DUST_RGB})`;
    for (const cx of [0.06, 0.94]) { const r = g.createRadialGradient(cx * W, H, 0, cx * W, H, 0.3 * W); r.addColorStop(0, `rgba(${DUST_RGB},0.3)`); r.addColorStop(1, `rgba(${DUST_RGB},0)`); g.fillStyle = r; g.fillRect(0, 0, W, H); }
    g.fillStyle = `rgb(${DUST_RGB})`;
    grains(g, W, H, 4000, (x, y) => Math.pow(y / H, 2.4));
    g.globalCompositeOperation = 'destination-in';
    const fx = g.createLinearGradient(0, 0, W, 0); fx.addColorStop(0, 'rgba(0,0,0,0)'); fx.addColorStop(0.05, 'rgba(0,0,0,1)'); fx.addColorStop(0.95, 'rgba(0,0,0,1)'); fx.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = fx; g.fillRect(0, 0, W, H);
  });
}
/** Banda de rodagem empoeirada (gira com a roda). */
function dustTireTex() {
  return canvasTexture(256, 64, (g, W, H) => {
    g.fillStyle = `rgba(${DUST_RGB},0.42)`; g.fillRect(0, 0, W, H);
    g.fillStyle = '#d2c3a2'; grains(g, W, H, 2200, () => 0.8, 0.08, 0.22);
  });
}
/** Flanco do pneu empoeirado (mais na borda de fora). */
function dustRingTex() {
  return canvasTexture(128, 128, (g, W, H) => {
    const r = g.createRadialGradient(W / 2, H / 2, W * 0.24, W / 2, H / 2, W / 2);
    r.addColorStop(0, `rgba(${DUST_RGB},0.1)`); r.addColorStop(0.75, `rgba(${DUST_RGB},0.32)`); r.addColorStop(1, `rgba(${DUST_RGB},0.45)`);
    g.fillStyle = r; g.fillRect(0, 0, W, H);
    g.fillStyle = '#d2c3a2'; grains(g, W, H, 1200, (x, y) => Math.hypot(x - W / 2, y - H / 2) / (W / 2), 0.06, 0.2);
  });
}

function buildModel(opts = {}) {
  const root = new THREE.Group();
  const body = new THREE.Group();            // tudo que balança sobre a suspensão
  root.add(body);
  // pintura, detalhe (teto e faixa creme) e frisos desta van: materiais só dela. Até receber um visual (setLooks), a pintura segue
  // a cor global de PAINT (setVanPaint: pré-visualização do Shop, vans antigas) — mesma cor, mesmo sombreamento de antes.
  const paintM = paintMaterial(); paintM.color = PAINT.color;
  const detailM = detailMaterial(), seamM = detailMaterial(ORANGE_DARK);
  const wheelM = wheelMaterials(true);

  // carroceria laranja
  // carroceria e chapa do teto são objetos separados (fora do merge) para poder trocar por versões com uma cavidade (Bagageiro "Caixa pesada demais")
  const bodyGeoDefault = withWindows(bodyGeometry());
  const bodyMesh = dynamic(mesh(bodyGeoDefault, paintM));
  body.add(bodyMesh);

  // teto creme (deixa uma borda laranja à vista)
  const roofMesh = dynamic(at(box(3.0, 0.08, 1.95, detailM), -0.85, 2.26, 0));
  const roofGeoDefault = roofMesh.geometry;
  body.add(roofMesh);
  // faixa creme na base das laterais e para-choques
  body.add(at(box(4.5, 0.16, BODY_W + 0.02, detailM), -0.05, 0.62, 0));
  body.add(at(box(0.3, 0.3, BODY_W - 0.1, DARK), 2.42, 0.56, 0));
  body.add(at(box(0.26, 0.28, BODY_W - 0.1, DARK), -2.42, 0.56, 0));

  // para-brisa (ao longo da rampa do perfil)
  const [x0, y0] = PROFILE[4], [x1, y1] = PROFILE[5];
  const len = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
  const nx = Math.cos(ang - Math.PI / 2), ny = Math.sin(ang - Math.PI / 2); // normal para fora (frente/cima)
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, ux = Math.cos(ang), uy = Math.sin(ang);
  body.add(at(box(len - 0.12, 0.05, BODY_W - 0.3, GLASS), mx + nx * 0.012, my + ny * 0.012, 0, 0, 0, ang));
  // reflexos no vidro
  body.add(at(box(0.55, 0.05, 0.14, GLASS_HI), mx + ux * 0.1 + nx * 0.03, my + uy * 0.1 + ny * 0.03, 0.5, 0, 0, ang));
  body.add(at(box(0.32, 0.05, 0.1, GLASS_HI), mx + ux * 0.2 + nx * 0.03, my + uy * 0.2 + ny * 0.03, 0.75, 0, 0, ang));

  // janelas laterais da cabine: vão na lataria, interior escuro (o prisma da janela visto por dentro), vidro claro translúcido
  const cabIn = new THREE.Mesh(prism(WIN, BODY_W - 0.004), new THREE.MeshStandardMaterial({ color: '#2e2b2f', roughness: 0.95, side: THREE.BackSide }));
  cabIn.receiveShadow = true; body.add(dynamic(cabIn));
  const winGeo = new THREE.ShapeGeometry(new THREE.Shape(WIN.map(([a, b]) => new THREE.Vector2(a, b))));
  const glassMat = new THREE.MeshStandardMaterial({ color: '#cfe6fb', roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.3, depthWrite: false });
  const shineMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.32, depthWrite: false });
  const panes = [1, -1].map(sd => {
    const g = new THREE.Group(); g.position.z = sd * (SIDE_Z - 0.035); if (sd < 0) { g.rotation.y = Math.PI; g.scale.x = -1; }
    const pane = new THREE.Mesh(winGeo, glassMat); pane.renderOrder = 1; g.add(pane);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.5), shineMat); sh.position.set(0.9, 1.72, 0.004); sh.rotation.z = -0.62; sh.renderOrder = 1; g.add(sh);   // reflexo
    body.add(dynamic(g)); return g;
  });
  if (opts.openWindow) panes[1].visible = false;                    // tela inicial: a janela do motorista aberta (braço para fora)
  // motorista na cabine (o mesmo personagem do jogador, com as cores do Shop), sentado ao volante; aparece pela janela
  let cab = null, cabHead = null;
  if (opts.driver !== false && opts.look !== false) {
    cab = dynamic(new THREE.Group()); cab.name = 'cab-driver'; body.add(cab);
    const S = 0.42, drv = new THREE.Group();
    drv.position.set(0.74, 1.78 - (BODY.torsoY + 1.2) * S, -0.55); drv.scale.setScalar(S); cab.add(drv);   // centro da cabeça em y = 1,8 (cabe na janela, sob o teto)
    const rig = buildBody(drv);
    for (const l of rig.legs) l.hip.parent.remove(l.hip);              // (pernas ficam escondidas na lataria)
    for (const a of rig.arms) { a.sh.rotation.set(-(a.s || 1) * 0.12, 0, 1.05); a.elbow.rotation.set(0, 0, 0.55); }   // mãos no volante
    cabHead = dynamic(rig.head); rig.head.rotation.order = 'YXZ';
    const slot = rig.head.getObjectByName('cap'); if (slot) dynamic(slot);   // o boné continua trocando de modelo (Shop)
    lighten(drv, o => { for (let q = o; q; q = q.parent) if (q === slot) return true; return false; });   // (visto só pela janela: menos triângulos)
    bakeStatic(rig.head); bakeStatic(drv);
    const wheel = mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 18), DARK); wheel.position.set(1.02, 1.52, -0.55); wheel.rotation.set(0, Math.PI / 2, 0.5); cab.add(wheel);
    cab.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  }
  // linha da porta e maçaneta
  for (const s of [1, -1]) {
    body.add(at(box(0.05, 1.5, 0.02, seamM), 0.42, 1.3, s * (SIDE_Z + 0.005)));
    body.add(at(box(0.22, 0.07, 0.04, DARK), 0.2, 1.3, s * (SIDE_Z + 0.01)));
  }
  // porta traseira dupla
  body.add(at(box(0.02, 1.45, 0.05, seamM), -2.405, 1.4, 0));

  // faróis, lanternas, grade
  const headMat = mat('#fff7b0', { emissive: '#fff2a0', emissiveIntensity: 0.55 });
  const tailMat = mat('#e0262a', { emissive: '#b0101a', emissiveIntensity: 0.35 });
  for (const s of [1, -1]) {
    body.add(at(mesh(new THREE.BoxGeometry(0.08, 0.3, 0.5), headMat), 2.42, 0.98, s * 0.78));
    body.add(at(mesh(new THREE.BoxGeometry(0.08, 0.5, 0.26), tailMat), -2.42, 1.12, s * 0.98));
  }
  body.add(at(box(0.06, 0.2, 0.9, DARK), 2.42, 0.98, 0));

  // retrovisores
  for (const s of [1, -1]) {
    body.add(at(box(0.08, 0.06, 0.2, DARK), 1.45, 1.52, s * (SIDE_Z + 0.08)));
    body.add(at(mesh(new THREE.BoxGeometry(0.16, 0.34, 0.12), paintM), 1.42, 1.62, s * (SIDE_Z + 0.2)));
    body.add(at(box(0.04, 0.26, 0.09, GLASS_HI), 1.34, 1.62, s * (SIDE_Z + 0.2)));
  }

  // bagageiro com encomendas (lê bem de cima)
  for (const s of [1, -1]) {
    body.add(at(box(2.7, 0.07, 0.07, DARK), -0.85, 2.44, s * 0.8));
    for (const x of [-2.0, 0.3]) body.add(at(box(0.07, 0.16, 0.07, DARK), x, 2.34, s * 0.8));
  }
  // carga do teto (Shop → Bagageiro): grupo próprio, fora do merge do corpo, para poder trocar de modelo
  const rack = dynamic(new THREE.Group());
  body.add(rack);
  // i = modelo de racks.js (0 = Caixas, a carga original) ou null = sem carga; a mini van usa a pintura e o detalhe desta van
  const setRack = i => { while (rack.children.length) rack.remove(rack.children[0]); if (i === null) return; const m = buildRack(i, { paint: paintM, detail: detailM }); m.name = 'rack-model'; rack.add(m); bakeStatic(rack); };
  setRack(0);

  // logotipo nas laterais (textura: fica fora do merge para manter as UVs)
  const logoMat = new THREE.MeshStandardMaterial({ map: logoTexture(), roughness: 0.85, transparent: true });
  const logoGeo = new THREE.PlaneGeometry(2.62, 1.31);
  for (const s of [1, -1]) {
    const p = dynamic(at(new THREE.Mesh(logoGeo, logoMat), -0.93, 1.42, s * (SIDE_Z + 0.006), 0, s > 0 ? 0 : Math.PI, 0));
    p.receiveShadow = true;
    body.add(p);
  }

  // estampas (Shop → Estampas): um plano transparente por lado, por cima do logotipo (que nunca é trocado nem coberto, salvo pelas asas)
  const decals = [1, -1].map(s => {
    const m = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const p = dynamic(at(new THREE.Mesh(new THREE.PlaneGeometry(4.8, 1.8), m), 0, 1.3, s * (SIDE_Z + 0.013), 0, s > 0 ? 0 : Math.PI, 0));
    p.visible = false; p.renderOrder = 2; body.add(p); return p;
  });

  bakeStatic(body);

  // rodas (giram com a distância percorrida)
  const wheels = [];
  for (const [x, s] of WHEELS) {
    const pivot = new THREE.Group();
    pivot.position.set(x, WHEEL_R, s * (SIDE_Z - WHEEL_W / 2 + 0.07));
    pivot.add(buildWheel(0, wheelM));
    root.add(pivot);
    wheels.push(pivot);
  }
  return { root, body, wheels, setRack, decals, bodyMesh, roofMesh, bodyGeoDefault, roofGeoDefault, cab, cabHead, paintM, detailM, seamM, wheelM };
}

// ---------- API ----------
export function createVan(scene, opts) {
  const { root, body, wheels, setRack, decals, bodyMesh, roofMesh, bodyGeoDefault, roofGeoDefault, cab, cabHead, paintM, detailM, seamM, wheelM } = buildModel(opts || {});
  let headYaw = 0;
  let decalModel = 0;
  root.name = 'van';
  scene.add(root);

  // veículo desta instância: perfil de física/colisão e, nas duas rodas, o modelo com o personagem montado (criado na 1ª vez)
  let P = PROFILES.van, vkind = 'van', hullHidden = false, ride = null, cabOn = true, cargo = null;
  const rides = {};
  const vanBody = () => vkind === 'van' || vkind === 'hover';   // (a carroceria da van: a van e a van pairando)
  let hov = null, hovG = 0, hovV = 0, vt = 0;          // van pairando: peças de baixo + sombra, altura do chão suavizada, relógio da oscilação
  let dust = null, dustOn = false, sfx = null;         // poeira (Bairro 21); som dos veículos locais (cascos)
  let lastSteer = null, lastDrive = 0;              // volante e acelerador do último quadro (guidão e pedalada)
  let x = VAN_START.x, z = VAN_START.z, heading = VAN_START.heading, speed = 0;
  let spin = 0, roll = 0, pitch = 0, prevSpeed = 0;
  // carroceria sobre molas (2ª ordem: assenta com um balanço curto, sem estalos quando a van para de repente)
  let rollV = 0, pitchV = 0, sus = 0, susV = 0, fresh = false;
  // terreno (ladeiras, rampas, pontes): inclinação pelas 4 rodas (frente/trás e lados), suavizada; groundY = altura média
  let tPitch = 0, tRoll = 0, groundY = 0;
  root.rotation.order = 'YZX';                       // gira (direção), depois inclina para a frente/trás e por último de lado
  // torre de caixas (Bagageiro "Excesso de encomendas"): pêndulo amortecido que balança nas curvas, freadas e arrancadas
  let sway = null, swR = 0, swVR = 0, swP = 0, swVP = 0;
  let squat = 0, rackModel = null, pitBody = null, pitRoof = null;   // bagageiro pesado demais: a van afunda nas rodas e o teto ganha uma cavidade
  const setRoofPit = on => {
    bodyMesh.geometry = on ? (pitBody = pitBody || makePitBody(bodyGeoDefault)) : bodyGeoDefault;
    roofMesh.geometry = on ? (pitRoof = pitRoof || makePitRoof()) : roofGeoDefault;
  };
  const findSway = () => {
    rackModel = body.getObjectByName('rack-model');
    setRoofPit(!!(rackModel && rackModel.userData.pit));
    sway = body.getObjectByName('sway') || null; swR = swVR = swP = swVP = 0;
    const m = body.getObjectByName('rack-model');
    squat = (m && m.userData.squat) || 0; sync();
  };

  /** Inclinação do chão sob as rodas: [frente/trás, lados, altura média]. */
  const TILT = [0, 0, 0];
  let tiltX = NaN, tiltZ = NaN, tiltH = NaN, tiltFn = null;
  function groundTilt() {
    if (TERRAIN.kind === 'flat') { TILT[0] = TILT[1] = 0; TILT[2] = 0; return TILT; }
    if (x === tiltX && z === tiltZ && heading === tiltH && TERRAIN.h === tiltFn && TERRAIN.kind !== 'moon') return TILT;   // (mesmo ponto no mesmo quadro; na Lua o chão gira por baixo)
    tiltX = x; tiltZ = z; tiltH = heading; tiltFn = TERRAIN.h;
    const fx = Math.cos(heading), fz = Math.sin(heading), H = TERRAIN.h;
    const at2 = (a, l) => H(x + fx * a + fz * l, z + fz * a - fx * l);      // a: ao longo da van; l: para a esquerda (+)
    const fl = at2(P.TF, P.TL), fr = at2(P.TF, -P.TL), bl = at2(P.TB, P.TL), br = at2(P.TB, -P.TL);
    TILT[0] = THREE.MathUtils.clamp(Math.atan2((fl + fr) - (bl + br), 2 * P.TW), -0.45, 0.45);
    TILT[1] = P.TT ? THREE.MathUtils.clamp(Math.atan2((fl + bl) - (fr + br), 2 * P.TT), -0.3, 0.3) : 0;   // (duas rodas: não inclinam de lado com o chão)
    TILT[2] = Math.max((fl + fr + bl + br) / 4, H(x, z) - 0.05);
    return TILT;
  }
  function sync() {
    // ladeiras, rampas e pontes: acompanha o chão (altura e inclinação, para a frente e de lado)
    groundY = P.hover ? hovG : lowG ? simY : TERRAIN.kind === 'flat' ? TERRAIN.h(x, z) : groundTilt()[2];
    root.position.set(x, groundY, z);
    root.rotation.set(tRoll, -heading, tPitch);
    if (vkind === 'hover') {                                     // pairando: a carroceria sobe e oscila devagar; a sombra fica no chão
      const bob = 0.045 * Math.sin(vt * 2.1) + 0.014 * Math.sin(vt * 5.3 + 1);
      body.position.y = -squat + sus + HOVER_LIFT + bob;
      if (hov) {
        hov.shadow.material.opacity = 0.5 - bob * 1.6; hov.shadow.scale.setScalar(1 + bob * 0.5);
        if (curFloat === 0) hov.glow.forEach((m, i) => { m.material.opacity = 0.32 + 0.1 * Math.sin(vt * 7 + i * 1.7); });
        else if (hov.anim[curFloat]) hov.anim[curFloat](vt);
      }
    } else body.position.y = -squat + sus;
    body.rotation.set(roll, 0, pitch);
    for (let i = 0; i < wheels.length; i++) wheels[i].rotation.z = spin;
  }
  /** Molas da carroceria (roll/pitch/altura) rumo aos alvos; também usada parada (settle), sem trancos. */
  function springs(dt, rollGoal, pitchGoal) {
    const h = Math.min(dt, 0.04);
    rollV += ((rollGoal - roll) * 150 - rollV * 15) * h; roll += rollV * h;
    pitchV += ((pitchGoal - pitch) * 150 - pitchV * 15) * h; pitch += pitchV * h;
    susV += (-sus * 170 - susV * 13) * h; sus += susV * h;
    roll = THREE.MathUtils.clamp(roll, -0.09, 0.09); pitch = THREE.MathUtils.clamp(pitch, -0.07, 0.07); sus = THREE.MathUtils.clamp(sus, -0.12, 0.08);
  }

  /** Empurra os 3 círculos para fora dos lotes e da sebe (3 iterações). Retorna true se encostou em algo. */
  let ghostList = null;              // voando alto: só o que é mais alto que o helicóptero (prédios altos, igreja)
  let ghost = false;                 // "van imparável" (menu): atravessa tudo
  const touched = new Set();         // sólidos em que a van encostou neste quadro (contador de batidas do Bairro 2)
  function collide() {
    let hit = false;
    const moon = TERRAIN.kind === 'moon';
    const R = P.R, OFFS = P.OFFS;
    const lo = BOUNDS.min + R, hi = BOUNDS.max - R, hiZ = BOUNDS.zMax - R;
    for (let it = 0; it < 3; it++) {
      for (let k = 0; k < OFFS.length; k++) {
        const c = Math.cos(heading), s = Math.sin(heading);
        let cx = x + c * OFFS[k], cz = z + s * OFFS[k];
        const L = ghost ? ghostList : SOLIDS;
        for (let i = 0; L && i < L.length; i++) {
          const b = L[i];
          if (cx < b.x0 - R || cx > b.x1 + R || cz < b.z0 - R || cz > b.z1 + R) continue;
          if (b.r) {                                                  // obstáculo redondo (Órbita)
            const dx = cx - b.cx, dz = cz - b.cz, d = Math.hypot(dx, dz), m = b.r + R;
            if (d >= m) continue;
            const ux = d > 1e-6 ? dx / d : 1, uz = d > 1e-6 ? dz / d : 0;
            x += ux * (m - d); z += uz * (m - d); cx += ux * (m - d); cz += uz * (m - d); hit = true; touched.add(b); continue;
          }
          const px = Math.max(b.x0, Math.min(cx, b.x1)), pz = Math.max(b.z0, Math.min(cz, b.z1));
          const dx = cx - px, dz = cz - pz, d = Math.hypot(dx, dz);
          let mx = 0, mz = 0;
          if (d > 1e-6) {
            if (d >= R) continue;
            mx = dx / d * (R - d); mz = dz / d * (R - d);
          } else {
            // centro dentro do retângulo: sai pelo lado mais próximo
            const l = cx - b.x0, r = b.x1 - cx, t = cz - b.z0, bt = b.z1 - cz;
            const m = Math.min(l, r, t, bt);
            if (m === l) mx = -(l + R); else if (m === r) mx = r + R; else if (m === t) mz = -(t + R); else mz = bt + R;
          }
          x += mx; z += mz; cx += mx; cz += mz; hit = true; touched.add(b);
        }
        if (moon) continue;                                         // Órbita: a lua não tem borda
        if (cx < lo) { x += lo - cx; hit = true; }
        if (cx > hi) { x -= cx - hi; hit = true; }
        if (cz < lo) { z += lo - cz; hit = true; }
        if (cz > hiZ) { z -= cz - hiZ; hit = true; }
      }
    }
    return hit;
  }

  /**
   * Controle estilo carro (usado com a câmera atrás da van): W acelera, S freia e depois dá ré,
   * A/D viram o volante (só vira andando; em ré a direção se inverte, como num carro de verdade).
   */
  let forceSpeed = null;
  // Gelo (Nível 16): iceFn(x, z) → 0..1. Sobre o gelo a aderência cai aos poucos (iceK): freia e acelera menos, a direção
  // de movimento demora a seguir a frente (desliza nas curvas) e nas descidas ela embala. Fora do gelo volta ao normal.
  let iceFn = null, iceK = 0, moveAngle = VAN_START.heading;
  const iceAmt = () => (P.ICE === undefined ? iceK : iceK * P.ICE);
  // Gravidade baixa (Nível 17): a altura da van tem velocidade própria; saindo de uma subida/degrau ela dá um saltinho e cai devagar
  let lowG = false, simY = 0, vy = 0, lastG = 0;
  function driveCar(dt, axis) {
    const { MAX, MAX_REVERSE, STEER, CAR_ACC, CAR_BRAKE, REV_ACC, CAR_COAST, CAR_ROLL } = P, CORNER_SPEED = P.CORNER;
    const throttle = axis ? -axis.z : 0, steer = axis ? axis.x : 0;
    lastSteer = steer; lastDrive = forceSpeed !== null ? 1 : throttle;
    const iceK = iceAmt();                                           // (o trenó quase não sente o gelo: P.ICE)
    const BRK = CAR_BRAKE * (1 - 0.65 * iceK), ACCL = CAR_ACC * (1 - 0.45 * iceK);
    if (throttle > 0) {
      if (speed < 0) speed = Math.min(0, speed + BRK * dt);
      else if (speed > MAX) speed = Math.max(MAX, speed - (speed - MAX) * Math.min(1, 0.9 * dt));   // acima do máximo (saiu da condução automática): volta aos poucos
      else speed = Math.min(MAX, speed + ACCL * dt);
    } else if (throttle < 0) {
      if (speed > 0.5) speed = Math.max(0, speed - BRK * dt);
      else speed = Math.max(-MAX_REVERSE, speed - REV_ACC * dt);
    } else {
      // solto: desacelera devagar (resistência proporcional + atrito de rolagem)
      const v = Math.max(0, Math.abs(speed) - (Math.abs(speed) * CAR_COAST + CAR_ROLL) * (1 - 0.7 * iceK) * dt);
      speed = v < 0.3 ? 0 : Math.sign(speed) * v;
    }
    if (steer && speed > CORNER_SPEED) speed -= (speed - CORNER_SPEED) * Math.min(1, 2.5 * (1 - 0.6 * iceK) * dt);
    if (iceK > 0.01 && TERRAIN.kind !== 'flat') {                    // descida congelada: embala
      const c0 = Math.cos(heading), s0 = Math.sin(heading), g = (TERRAIN.h(x + c0 * 1.8, z + s0 * 1.8) - TERRAIN.h(x - c0 * 1.8, z - s0 * 1.8)) / 3.6;
      speed = Math.max(-MAX_REVERSE, Math.min(MAX * 1.15, speed - 9 * g * iceK * dt));
    }
    // quanto mais rápido, mais a direção responde (até um limite); parado não gira
    if (forceSpeed !== null) speed = forceSpeed;                     // condução automática (cena): velocidade imposta
    const grip = Math.min(1, Math.abs(speed) / P.GRIP) * Math.sign(speed);
    heading = angleDiff(heading + steer * STEER * grip * dt, 0);
  }

  function update(dt, axis, scheme = 'screen') {
    touched.clear();
    if (dt <= 0) return;
    const { MAX, ACC, DEC, TURN, BRAKE } = P;
    const oldX = x, oldZ = z, oldHeading = heading;
    if (scheme !== 'car') { lastSteer = null; lastDrive = axis && (axis.x || axis.z) ? 1 : 0; }
    if (scheme === 'car') {
      driveCar(dt, axis);
    } else if (speed < 0) {
      // voltou para o controle pela tela no meio de uma ré: primeiro para
      speed = Math.min(0, speed + BRAKE * dt);
    } else if (axis && (axis.x || axis.z)) {
      const d = angleDiff(Math.atan2(axis.z, axis.x), heading);
      heading += Math.sign(d) * Math.min(Math.abs(d), TURN * dt);
      heading = angleDiff(heading, 0);
      const target = MAX * Math.max(0.25, Math.cos(d));
      speed += (target - speed) * Math.min(1, ACC * dt);
    } else {
      speed -= speed * Math.min(1, DEC * dt);
      if (speed < 0.3) speed = 0;
    }

    // movimento em subpassos + colisões (speed < 0 = ré)
    let hit = false;
    const dist = speed * dt;
    const n = Math.max(1, Math.ceil(Math.abs(dist) / MAX_STEP));
    const iceNow = iceFn ? iceFn(x, z) : 0;
    iceK += (iceNow - iceK) * Math.min(1, (iceNow > iceK ? 3 : 2) * dt);   // entra e sai do gelo aos poucos
    if (iceK < 0.01) { iceK = 0; moveAngle = heading; }
    else moveAngle = angleDiff(moveAngle + angleDiff(heading, moveAngle) * Math.min(1, (14 - 12.2 * iceAmt()) * dt), 0);   // desliza
    const c = Math.cos(moveAngle), s = Math.sin(moveAngle);
    if (lowG) {                                                      // gravidade baixa: cai devagar, pula de leve nas cristas
      const g0 = TERRAIN.h(x, z);
      vy -= 4.2 * dt; simY += vy * dt;
      if (simY <= g0) { const gv = (g0 - lastG) / dt; simY = g0; vy = Math.min(2.2, Math.max(0, gv)); }
      lastG = g0;
    }
    for (let i = 0; i < n; i++) {
      x += c * dist / n;
      z += s * dist / n;
      if (collide()) hit = true;
    }
    if (P.hover) {                                                   // pairando: segue o chão (pontes) com uma mola, sem pulos nem raspar
      const g0 = TERRAIN.h(x, z), h = Math.min(dt, 0.04);
      hovV += ((g0 - hovG) * 90 - hovV * 16) * h; hovG += hovV * h;
      if (hovG < g0 - 0.1) { hovG = g0 - 0.1; hovV = Math.max(0, hovV); }
    }
    vt += dt;
    // encostou: a velocidade passa a ser a que sobrou ao longo da frente (independe da taxa de quadros:
    // de frente contra o muro para; raspando de lado quase não perde velocidade)
    if (hit) {
      const along = ((x - oldX) * c + (z - oldZ) * s) / dt, sg = Math.sign(speed);
      speed = sg * Math.min(Math.abs(speed), Math.max(0, sg * along));
    }

    // rodas: giram conforme o deslocamento real ao longo da frente
    const moved = (x - oldX) * c + (z - oldZ) * s;
    spin = (spin - moved / WHEEL_R) % (Math.PI * 2);

    // charme: a carroceria inclina para fora nas curvas e empina/abaixa ao acelerar/frear (molas: assenta com um balanço curto)
    const turnRate = angleDiff(heading, oldHeading) / dt;
    const accel = (speed - prevSpeed) / dt;
    prevSpeed = speed;
    const rollGoal = P.hover ? THREE.MathUtils.clamp(turnRate * (speed / MAX) * 0.05, -0.08, 0.08)   // pairando: inclina um pouco PARA DENTRO da curva
      : THREE.MathUtils.clamp(-turnRate * (speed / MAX) * 0.035, -0.07, 0.07);
    const pitchGoal = THREE.MathUtils.clamp(accel * 0.0035, -0.045, 0.045);
    springs(dt, rollGoal, pitchGoal);
    fresh = true;
    if (cabHead) { headYaw += (THREE.MathUtils.clamp(-turnRate * 0.3, -0.45, 0.45) - headYaw) * (1 - Math.exp(-5 * dt)); cabHead.rotation.y = headYaw; }   // o motorista olha para onde a van vira
    if (root.position.y > groundY + 0.25) {                        // no ar (helicóptero; heli.update pôs a altura): não copia a inclinação do chão lá embaixo
      const kt = 1 - Math.exp(-4 * dt); tPitch -= tPitch * kt; tRoll -= tRoll * kt;
    } else if (TERRAIN.kind !== 'flat' && !lowG) {                 // inclinação do chão: segue as rodas, sem saltos de um quadro
      const T = groundTilt(), kt = 1 - Math.exp(-14 * dt);
      tPitch += (T[0] - tPitch) * kt; tRoll += (T[1] - tRoll) * kt;
    } else if (lowG && TERRAIN.kind !== 'flat') {
      const T = groundTilt();
      if (P.hover) { const kt = 1 - Math.exp(-6 * dt); tPitch += (T[0] - tPitch) * kt; tRoll += (T[1] - tRoll) * kt; }   // (pairando: suave)
      else { tPitch = T[0]; tRoll = 0; }
    } else { tPitch = 0; tRoll = 0; }
    if (ride) ride.tick(dt, { moved, speed, turnRate, accel, steer: lastSteer, drive: lastDrive, riderOn: cabOn, roll, pitch, sus, heading });
    tickRack(rackModel, performance.now() / 1000);
    if (sway) {
      const inR = THREE.MathUtils.clamp(-turnRate * (speed / MAX), -2.2, 2.2) * 38, inP = THREE.MathUtils.clamp(accel, -22, 22) * 0.6;
      const h = Math.min(dt, 0.03);
      swVR += (inR - 30 * swR - 1.5 * swVR) * h; swR += swVR * h;
      swVP += (inP - 30 * swP - 1.5 * swVP) * h; swP += swVP * h;
      swR = THREE.MathUtils.clamp(swR, -0.3, 0.3); swP = THREE.MathUtils.clamp(swP, -0.3, 0.3);
      sway.rotation.set(swR, 0, swP);
    }
    sync();
  }

  function teleport(nx, nz, nh) {
    x = nx; z = nz; heading = angleDiff(nh, 0); moveAngle = heading; iceK = 0; simY = lastG = hovG = TERRAIN.h(nx, nz); vy = 0; hovV = 0;
    speed = 0; prevSpeed = 0; roll = 0; pitch = 0; rollV = pitchV = sus = susV = 0; swR = swVR = swP = swVP = 0; if (sway) sway.rotation.set(0, 0, 0);
    const T = groundTilt(); tPitch = T[0]; tRoll = lowG ? 0 : T[1];
    if (ride) ride.reset(cabOn);
    sync();
  }

  /** Mostra a van, a bicicleta ou a moto (e a lancha esconde o casco: hideHull). */
  function applyVis() {
    const vanOn = !hullHidden && vkind === 'van';
    body.visible = vanOn || (!hullHidden && vkind === 'hover'); for (const w of wheels) w.visible = vanOn;
    if (ride) ride.object.visible = !hullHidden;
    if (hov) { hov.pods.visible = hov.shadow.visible = !hullHidden && vkind === 'hover'; }
    if (dust) { const on = dustOn && vanOn; dust.group.visible = on; for (const w of dust.wheels) w.visible = on; }
  }
  /** Van pairando (Bairro 20): 4 propulsores no lugar das rodas (brilho fraco embaixo) e uma sombra macia logo abaixo. */
  function buildHover() {
    const pods = new THREE.Group(); pods.name = 'hover-pods'; body.add(pods);
    const f0 = new THREE.Group(); f0.name = 'float-0'; pods.add(f0);           // flutuador 0 (original): os 4 propulsores redondos
    const shell = new THREE.MeshStandardMaterial({ color: '#3a3d44', roughness: 0.45, metalness: 0.35 });
    const ringM = new THREE.MeshStandardMaterial({ color: '#bff4ff', emissive: '#7fe6ff', emissiveIntensity: 1.1, roughness: 0.3 });
    const glowTex = softTex([[0, 'rgba(180,245,255,1)'], [0.35, 'rgba(120,225,255,0.55)'], [1, 'rgba(120,225,255,0)']]);
    const glow = [];
    for (const [wx, s] of WHEELS) {
      const g = new THREE.Group(); g.position.set(wx, 0.36, s * (SIDE_Z - 0.42)); f0.add(g);
      g.add(at(mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.14, 28), shell), 0, 0, 0));
      g.add(at(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 24), shell), 0, -0.075, 0));
      g.add(at(mesh(new THREE.TorusGeometry(0.26, 0.026, 8, 32), ringM), 0, -0.075, 0, Math.PI / 2, 0, 0));
      const gl = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.32 }));
      gl.rotation.x = Math.PI / 2; gl.position.y = -0.1; gl.renderOrder = 2; g.add(gl); glow.push(gl);
    }
    pods.traverse(o => { if (o.isMesh && o.material !== glow[0].material) o.castShadow = false; });
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 3.1), new THREE.MeshBasicMaterial({ map: softTex([[0, 'rgba(0,0,0,0.95)'], [0.55, 'rgba(0,0,0,0.55)'], [1, 'rgba(0,0,0,0)']], true), transparent: true, depthWrite: false, opacity: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = 0.075; sh.renderOrder = 1; sh.name = 'hover-shadow'; root.add(sh);   // (acima das faixas e plataformas pintadas no chão)
    hov = { pods, shadow: sh, glow, floats: [f0, null, null], anim: [null, null, null] };
    setFloat(curFloat);
  }
  // ---- flutuadores da van pairando (Shop → Van pairando): cabem no mesmo vão embaixo da carroceria (entre o chão e a base, y 0,42) ----
  /** 1 — Anéis de órbita: dois anéis luminosos girando sob os eixos, com contas que orbitam e um brilho no chão. */
  function buildOrbitRings() {
    const g = new THREE.Group(); g.name = 'float-1';
    const mount = new THREE.MeshStandardMaterial({ color: '#2f3238', roughness: 0.4, metalness: 0.5 });
    const glowTex = softTex([[0, 'rgba(200,190,255,1)'], [0.4, 'rgba(150,170,255,0.5)'], [1, 'rgba(150,170,255,0)']]);
    const cols = [['#c9f7ff', '#5fe0ff'], ['#e4d6ff', '#a98bff']];
    const rings = [], glows = [];
    for (const [wx, k] of [[1.5, 0], [-1.45, 1]]) {
      const r = new THREE.Group(); r.position.set(wx, 0.26, 0); g.add(r);
      r.add(at(mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.17, 16), mount), 0, 0.09, 0));                   // haste presa à base
      r.add(at(mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 20), mount), 0, 0.0, 0));
      const [c1, c2] = cols[k];
      const outerM = new THREE.MeshStandardMaterial({ color: c1, emissive: c2, emissiveIntensity: 1.25, roughness: 0.3 });
      const innerM = new THREE.MeshStandardMaterial({ color: c2, emissive: c1, emissiveIntensity: 0.9, roughness: 0.3 });
      const spin = new THREE.Group(); r.add(spin);
      const outer = mesh(new THREE.TorusGeometry(0.78, 0.034, 10, 64), outerM); outer.rotation.x = Math.PI / 2; outer.scale.set(1, 1.42, 1); spin.add(outer);   // oval: mais largo de lado
      const inner = new THREE.Group(); r.add(inner);
      const im = mesh(new THREE.TorusGeometry(0.46, 0.022, 8, 48), innerM); im.rotation.x = Math.PI / 2; inner.add(im);
      for (let i = 0; i < 6; i++) {                                                                       // raios finos do anel de dentro
        const a = i * Math.PI / 3; inner.add(at(mesh(new THREE.BoxGeometry(0.3, 0.012, 0.012), innerM), Math.cos(a) * 0.29, 0, Math.sin(a) * 0.29, 0, -a, 0));
      }
      const beads = new THREE.Group(); spin.add(beads);
      const bm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; beads.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), bm), Math.cos(a) * 0.78, 0, Math.sin(a) * 0.78 * 1.42)); }
      const gl = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4 }));
      gl.rotation.x = Math.PI / 2; gl.scale.set(0.95, 1.3, 1); gl.position.y = -0.12; gl.renderOrder = 2; r.add(gl);
      rings.push({ r, spin, inner }); glows.push(gl);
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });
    const anim = t => rings.forEach((q, i) => {
      q.spin.rotation.y = t * (i ? -0.9 : 0.9); q.inner.rotation.y = t * (i ? 1.6 : -1.6);
      q.r.rotation.x = 0.06 * Math.sin(t * 1.7 + i); q.r.rotation.z = 0.05 * Math.sin(t * 1.3 + i * 2);
      glows[i].material.opacity = 0.36 + 0.1 * Math.sin(t * 5 + i * 1.9);
    });
    return { g, anim };
  }
  /** 2 — Propulsores de bolso: 4 bocais pequenos apontando para baixo, com a chama azulada tremulando. */
  function buildPocketJets() {
    const g = new THREE.Group(); g.name = 'float-2';
    const metal = new THREE.MeshStandardMaterial({ color: '#9aa3ad', roughness: 0.32, metalness: 0.75 });
    const dark = new THREE.MeshStandardMaterial({ color: '#25272c', roughness: 0.6, metalness: 0.3 });
    const brass = new THREE.MeshStandardMaterial({ color: '#d9a441', roughness: 0.35, metalness: 0.7 });
    const jetTex = canvasTexture(32, 128, (c, W, H) => {
      const lg = c.createLinearGradient(0, 0, 0, H);
      lg.addColorStop(0, 'rgba(120,190,255,0)'); lg.addColorStop(0.45, 'rgba(110,190,255,0.55)'); lg.addColorStop(0.85, 'rgba(210,240,255,0.95)'); lg.addColorStop(1, 'rgba(255,255,255,1)');
      c.fillStyle = lg; c.fillRect(0, 0, W, H);
    });
    const glowTex = softTex([[0, 'rgba(180,225,255,1)'], [0.35, 'rgba(120,190,255,0.5)'], [1, 'rgba(120,190,255,0)']]);
    const jets = [], glows = [];
    for (const [wx, s] of WHEELS) {
      const n = new THREE.Group(); n.position.set(wx, 0, s * (SIDE_Z - 0.38)); g.add(n);
      n.add(at(mesh(new THREE.BoxGeometry(0.34, 0.04, 0.3), dark), 0, 0.405, 0));                          // placa presa embaixo da base
      n.add(at(mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.08, 18), dark), 0, 0.35, 0));
      n.add(at(mesh(new THREE.CylinderGeometry(0.085, 0.13, 0.15, 20, 1, true), metal), 0, 0.235, 0));       // bocal (abre para baixo)
      n.add(at(mesh(new THREE.TorusGeometry(0.128, 0.014, 8, 24), brass), 0, 0.16, 0, Math.PI / 2, 0, 0));    // aro do bocal
      n.add(at(mesh(new THREE.CircleGeometry(0.115, 20), dark), 0, 0.3, 0, Math.PI / 2, 0, 0));               // fundo escuro lá dentro
      const jet = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 18, 1, true), new THREE.MeshBasicMaterial({ map: jetTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      jet.rotation.x = Math.PI; jet.position.y = 0.16 - 0.15; jet.renderOrder = 2; n.add(jet); jets.push(jet);
      const gl = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.3 }));
      gl.rotation.x = Math.PI / 2; gl.position.y = -0.08; gl.renderOrder = 2; n.add(gl); glows.push(gl);
    }
    g.traverse(o => { if (o.isMesh) o.castShadow = false; });
    const anim = t => jets.forEach((j, i) => {
      const f = 0.86 + 0.1 * Math.sin(t * 31 + i * 2.3) + 0.06 * Math.sin(t * 57 + i);
      j.scale.set(1, f, 1); j.position.y = 0.16 - 0.15 * f;
      glows[i].material.opacity = 0.26 + 0.08 * Math.sin(t * 23 + i * 1.3);
    });
    return { g, anim };
  }
  /** Flutuador da van pairando: 0 original, 1 anéis de órbita, 2 propulsores de bolso (criado na 1ª vez). */
  function setFloat(f) {
    curFloat = f === 1 || f === 2 ? f : 0;
    if (!hov) return;
    if (!hov.floats[curFloat]) { const b = curFloat === 1 ? buildOrbitRings() : buildPocketJets(); hov.pods.add(b.g); hov.floats[curFloat] = b.g; hov.anim[curFloat] = b.anim; }
    hov.floats.forEach((g, i) => { if (g) g.visible = i === curFloat; });
  }
  /** Poeira leve (Bairro 21): por cima da pintura, embaixo das laterais (soleiras, em volta e atrás das rodas), na parte de baixo
   *  da traseira, nos para-choques e nos pneus. Transparente: a cor, as estampas e o ADRESS continuam à vista. */
  function buildDust() {
    const group = new THREE.Group(); group.name = 'van-dust'; body.add(group);
    const sideM = dustMat(dustSideTex()), rearM = dustMat(dustRearTex()), bumpM = new THREE.MeshStandardMaterial({ color: DUST, roughness: 1, transparent: true, opacity: 0.32, depthWrite: false });
    for (const s of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(4.76, 0.72), sideM); p.position.set(0, 0.76, s * (SIDE_Z + 0.027)); if (s < 0) { p.rotation.y = Math.PI; p.scale.x = -1; } p.renderOrder = 3; group.add(p); }
    { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.36, 0.62), rearM); p.position.set(-2.4 - 0.018, 1.0, 0); p.rotation.y = -Math.PI / 2; p.renderOrder = 3; group.add(p); }
    group.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.31, BODY_W - 0.07), bumpM), -2.42, 0.56, 0));
    { const f = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.16, BODY_W - 0.07), bumpM); f.position.set(2.42, 0.48, 0); group.add(f); }
    const tireM = dustMat(dustTireTex()), ringM2 = dustMat(dustRingTex());
    dust = { group, wheels: [], tireM, ringM: ringM2 };
    dustWheels();
  }
  function dustWheels() {
    if (!dust) return;
    dust.wheels.forEach(w => w.parent && w.parent.remove(w)); dust.wheels.length = 0;
    wheels.forEach((p, i) => {
      // medidas da roda no espaço do pivô (o Box3 do mundo aumentaria com a direção da van)
      p.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(p.matrixWorld).invert(), bb = new THREE.Box3(), tb = new THREE.Box3(), m = new THREE.Matrix4();
      p.children[0].traverse(o => { if (!o.isMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); tb.copy(o.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld)); bb.union(tb); });
      const sz = bb.getSize(new THREE.Vector3()), r = Math.min(0.5, Math.max(sz.x, sz.y) / 2), w = Math.min(0.5, sz.z);
      const g = new THREE.Group(); g.name = 'wheel-dust';
      const t = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.006, r + 0.006, w * 0.96, 28, 1, true), dust.tireM); t.rotation.x = Math.PI / 2; t.renderOrder = 3; g.add(t);
      const s = WHEELS[i][1], rg = new THREE.Mesh(new THREE.RingGeometry(r * 0.52, r - 0.01, 32), dust.ringM); rg.position.z = s * (w / 2 + 0.004); if (s < 0) rg.rotation.y = Math.PI; rg.renderOrder = 3; g.add(rg);
      p.add(g); dust.wheels.push(g);
    });
  }
  /** Constrói o veículo local na 1ª vez. */
  function makeRide(kind) {
    const r = kind === 'bike' || kind === 'moto' ? createRide(kind) : kind === 'cart' ? createCart() : createLocal(kind);
    r.onStep = (...a) => { if (sfx) sfx(...a); };
    return r;
  }
  /** Troca o veículo desta instância: física, colisão e modelo. Mantém posição e direção; para (velocidade 0) e zera as animações. */
  function setVehicle(kind) {
    if (!PROFILES[kind]) kind = 'van';
    if (kind === vkind) { applyVis(); return; }                    // (mesmo veículo: só garante o que aparece)
    vkind = kind; P = PROFILES[kind];
    if (ride) { if (ride.detach) ride.detach(); root.remove(ride.object); ride = null; }   // (fora de uso, sai da cena: a van fica como era)
    if (kind !== 'van' && kind !== 'hover') {
      ride = rides[kind] || (rides[kind] = makeRide(kind));
      root.add(ride.object); ride.setCargo(cargo);
      if (looks && ride.setLook) ride.setLook(looks[kind] || null);   // (o visual salvo daquele veículo, se o modelo souber aplicar)
    }
    if (kind === 'hover' && !hov) buildHover();
    hovG = TERRAIN.h(x, z); hovV = 0;
    speed = 0; prevSpeed = 0; lastSteer = null; lastDrive = 0;
    if (cab) cab.visible = cabOn && vanBody();
    collide(); touched.clear();
    applyVis();
    if (ride) ride.reset(cabOn);
    tiltX = NaN; sync();
  }

  // ---------------------------------------------------------------- visual salvo (Shop por veículo)
  // looks = { van, heli, hover, bike, moto, pickup, sled, boat, cart } (vehicleLooks.js). A van (e a van pairando) usa looks.van
  // (+ looks.hover.float); os outros veículos recebem o deles em ride.setLook. Sem setLooks, a van segue as cores globais de antes.
  let looks = null, onLooksFn = null, linked = true, audioRef = null;
  let curWheel = 0, curCargo = 'orig', curFloat = 0, curPlate = null, plateSign = null, decalKey = '0', curChecks = null;
  const _hsl = { h: 0, s: 0, l: 0 };
  function unlink() {                                   // a partir do 1º visual recebido, as cores são só desta van
    if (!linked) return;
    paintM.color = paintM.color.clone(); wheelM.tire.color = wheelM.tire.color.clone(); wheelM.hub.color = wheelM.hub.color.clone();
    linked = false;
  }
  function setWheels(m) {
    curWheel = m;
    wheels.forEach(p => { while (p.children.length) p.remove(p.children[0]); p.add(buildWheel(m, wheelM)); });
    if (dust) { dustWheels(); applyVis(); }
  }
  function drawDecals(m) {
    decalModel = m;
    decals.forEach((p, k) => {
      const t = decalTexture(m, k === 0 ? 1 : -1, curChecks), mt = p.material;
      if (mt.map) mt.map.dispose();
      mt.map = t; mt.needsUpdate = true; p.visible = !!t;
    });
  }
  /** Placa metálica (FOI MAL / É AQUI? / JÁ VOU) num suporte na ponta de trás do teto, inclinada para quem vem atrás (câmera). */
  function buildPlateSign() {
    const g = dynamic(new THREE.Group()); g.name = 'plate-sign'; body.add(g);
    const W = 1.5, H = 0.47, TILT = 0.6;
    const frame = new THREE.MeshStandardMaterial({ color: '#4c5259', roughness: 0.45, metalness: 0.6 });
    const pole = new THREE.MeshStandardMaterial({ color: '#2b2d33', roughness: 0.6, metalness: 0.4 });
    const piv = new THREE.Group(); piv.position.set(-2.33, 2.4, 0); piv.rotation.z = -TILT; g.add(piv);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ roughness: 0.38, metalness: 0.35 }));
    face.position.set(-0.018, H / 2 + 0.03, 0); face.rotation.y = -Math.PI / 2; face.receiveShadow = true; piv.add(face);
    const back = mesh(new THREE.BoxGeometry(0.03, H + 0.05, W + 0.05), frame); back.position.set(0, H / 2 + 0.03, 0); piv.add(back);
    piv.add(at(mesh(new THREE.BoxGeometry(0.06, 0.05, W - 0.1), pole), 0.02, 0.02, 0));                    // travessa de baixo
    for (const z of [-0.5, 0.5]) {                                                                         // pés presos ao teto
      g.add(at(mesh(new THREE.BoxGeometry(0.05, 0.3, 0.05), pole), -2.2, 2.42, z, 0, 0, -0.42));
      g.add(at(mesh(new THREE.BoxGeometry(0.16, 0.03, 0.12), pole), -2.16, 2.315, z));
    }
    g.userData.face = face;
    return g;
  }
  function setPlate(id) {
    curPlate = id || null;
    if (!curPlate) { if (plateSign) plateSign.visible = false; return; }
    if (!plateSign) plateSign = buildPlateSign();
    const mt = plateSign.userData.face.material; if (mt.map) mt.map.dispose();
    mt.map = plateTexture(curPlate, 'metal'); mt.needsUpdate = true; plateSign.visible = true;
  }
  /** Aplica o visual da van (pintura, detalhe, roda e cores, carga, estampa, plaquinha). Só refaz o que mudou. */
  function applyVanLook(lv) {
    lv = lv || {};
    unlink();
    paintM.color.set(lv.paint || VAN_PAINT_DEFAULT);
    if (lv.paint) { seamM.color.set(lv.paint); seamM.color.getHSL(_hsl); seamM.color.setHSL(_hsl.h, _hsl.s, _hsl.l * 0.8); }   // friso: a pintura um pouco mais escura
    else seamM.color.set(ORANGE_DARK);
    detailM.color.set(lv.detail || VAN_DETAIL_DEFAULT);
    wheelM.tire.color.set(lv.wheelTire || WHEEL_DEFAULT.tire); wheelM.hub.color.set(lv.wheelHub || WHEEL_DEFAULT.hub);
    const w = Number.isInteger(lv.wheel) ? lv.wheel : 0;
    if (w !== curWheel) setWheels(w);
    const c = lv.cargo === undefined ? 'orig' : lv.cargo;
    if (c !== curCargo) { curCargo = c; setRack(c === 'none' ? null : c === 'orig' ? 0 : c); findSway(); }
    curChecks = { a: lv.checkA || DECAL_CHECK_DEFAULT.a, b: lv.checkB || DECAL_CHECK_DEFAULT.b };
    const d = Number.isInteger(lv.decal) ? lv.decal : 0, key = d + (d ? '|' + curChecks.a + curChecks.b : '');
    if (key !== decalKey) { decalKey = key; drawDecals(d); }
    if ((lv.plate || null) !== curPlate) setPlate(lv.plate);
  }

  teleport(VAN_START.x, VAN_START.z, VAN_START.heading);

  const _cp = new THREE.Vector3();
  const api = {
    object: root,
    /** Grupo da carroceria (balança na suspensão / afunda com o bagageiro pesado): porta, janelas e cabine. */
    body,
    /** Sólidos (caixas de SOLIDS) em que a van encostou na última atualização. */
    get touched() { return touched; },
    /** Folga entre a van (seus 3 círculos) e a caixa b: ≤ 0 = encostada. */
    gapTo(b) {
      const c = Math.cos(heading), s = Math.sin(heading), R = P.R; let g = Infinity;
      for (const o of P.OFFS) { const cx = x + c * o, cz = z + s * o, px = Math.max(b.x0, Math.min(cx, b.x1)), pz = Math.max(b.z0, Math.min(cz, b.z1)); g = Math.min(g, Math.hypot(cx - px, cz - pz) - R); }
      return g;
    },
    get x() { return x; },
    get z() { return z; },
    get heading() { return heading; },
    get speed() { return speed; },
    get maxSpeed() { return P.MAX; },
    reset() { teleport(VAN_START.x, VAN_START.z, VAN_START.heading); },
    /** Para a van. A carroceria não "estala" para a posição neutra: assenta nas molas (settle). */
    stop() {
      if (Math.abs(speed) > 0.3) pitchV -= Math.sign(speed) * Math.min(0.5, Math.abs(speed) * 0.06);   // parada seca: o nariz mergulha um pouco
      speed = 0; prevSpeed = 0; sync();
    },
    /** Chame todo quadro (heli.update faz isso): se a van não andou neste quadro, as molas continuam assentando. */
    settle(dt) {
      if (fresh) { fresh = false; return; }
      if (!(dt > 0)) return;
      springs(dt, 0, 0);
      if (ride) ride.tick(dt, { moved: 0, speed, turnRate: 0, accel: 0, steer: 0, drive: 0, riderOn: cabOn, roll, pitch, sus, heading });
      vt += dt;
      sync();
    },
    /** O motorista desce ou sobe (side: +1 lado do motorista, −1 o outro): a carroceria cede um pouco para aquele lado. */
    jolt(side = 1, k = 1) { susV -= 0.55 * k; rollV -= side * 0.5 * k; if (ride) ride.jolt(side * k); },   // (+1 = esquerda/motorista, −Z)
    /** Motorista na cabine (ou montado na bicicleta/moto): some quando o personagem desce (e volta quando ele sobe). */
    setCabDriver(on) { cabOn = !!on; if (cab) cab.visible = cabOn && vanBody(); if (ride) ride.setRider(cabOn); },
    get cabDriver() { return vanBody() ? !!(cab && cab.visible) : cabOn; },
    /** Boné do personagem ao volante (cabine da van ou veículo local): a regra "sem boné dentro da igreja". */
    get driverCap() { return vanBody() ? (cab ? cab.getObjectByName('cap') : null) : ride && ride.riderCap ? ride.riderCap : null; },
    /** Poeira na van (só no Bairro 21). */
    setDust(on) { dustOn = !!on; if (dustOn && !dust) buildDust(); applyVis(); },
    get dust() { return dustOn && vkind === 'van'; },
    /** Sons dos veículos locais (cascos do cavalo): fn(evento, força, …). */
    set onSound(fn) { sfx = fn; },
    /** O modelo do veículo já foi montado (a 1ª montagem compila os materiais, ainda no fade). */
    isBuilt(kind) { return kind === 'van' ? true : kind === 'hover' ? !!hov : !!rides[kind]; },
    /** Passo pela porta/degrau ao descer e subir: { fwd, lat, wrap, back, front } ou null (monta direto). */
    get door() { return P.door || null; },
    /** Onde fica a escotilha do míssil (x, y no veículo) e o deslocamento das peças do helicóptero. */
    get hatch() { const h = P.hatch || PROFILES.van.hatch; return vkind === 'hover' ? [h[0], h[1] + HOVER_LIFT] : h; },
    get heliFit() { return P.heli || null; },
    /** Folga entre o ponto (x, z) e o veículo visto a pé (≤ 0 = dentro): círculo da van ou cápsula dos veículos locais. */
    footDist(px, pz) {
      if (!P.footSeg) return Math.hypot(px - x, pz - z) - P.foot;
      const c = Math.cos(heading), s = Math.sin(heading), lx = (px - x) * c + (pz - z) * s, ly = -(px - x) * s + (pz - z) * c;
      const cl = Math.max(P.footSeg[0], Math.min(P.footSeg[1], lx));
      return Math.hypot(lx - cl, ly) - P.footW;
    },
    /** Pairando (Lua): altura da base da carroceria acima do chão neste quadro (testes). */
    get hoverGap() { return vkind === 'hover' ? body.position.y + 0.42 - 0.07 : 0; },
    // ---- veículo (Carreira: bicicleta nos Bairros 1–3, moto do BiteHop nos 4–6, van depois) ----
    setVehicle,
    /** Esconde o casco (van, bicicleta ou moto) — a lancha de Veneza usa a física da van com outro modelo. */
    hideHull(on) { hullHidden = !!on; applyVis(); },
    get hullHidden() { return hullHidden; },
    /** 'van' | 'bike' | 'moto'. */
    get vehicle() { return vkind; },
    /** Raio dos círculos de colisão e onde ficam ao longo do eixo. */
    get radius() { return P.R; },
    get offs() { return P.OFFS; },
    /** A pé (walker.js): raio do veículo como obstáculo, distâncias ao lado para descer e alcance do E para subir. */
    get footR() { return P.foot; },
    get sideDist() { return P.side; },
    get reach() { return P.reach; },
    /** Tamanho (balão do E, enquadramento) e escala da câmera atrás do veículo. */
    get height() { return P.height; },
    get length() { return P.length; },
    get width() { return P.width; },
    get camScale() { return P.cam; },
    /** Ponto do mundo de onde sai a carga entregue ({ x, y, z, r }: r = afastamento para o lado do morador). Van: como antes. */
    cargoPoint() {
      if (ride && !hullHidden) { const p = ride.cargoWorld(_cp); return { x: p.x, y: p.y, z: p.z, r: vkind === 'bike' ? 0.22 : 0.3, kind: cargo ? cargo.kind : null }; }   // (kind: o que chega às mãos do morador — cartas, leite, comida)
      return { x, y: root.position.y + 1.6, z, r: 1.35 };
    },
    /** Carga visível: { kind: 'carta'|'leite'|'comida'|'encomenda'|null, n, open } — cartas ou garrafas de leite na cesta da
     *  bicicleta; pedidos dentro da bag da moto (open: tampa aberta). A van não muda. null esvazia. */
    setCargo(c) { cargo = c ? { kind: c.kind || null, n: c.n === undefined ? 1 : c.n, open: !!c.open } : null; if (ride) ride.setCargo(cargo); },
    /** Onde o personagem fica ao lado do veículo para montar/descer (side: +1 esquerda, −1 direita). */
    doorPoint(side = 1) {
      const fx = Math.cos(heading), fz = Math.sin(heading);
      if (vkind === 'van') return { x: x + fx * 0.75 + side * fz * 1.45, z: z + fz * 0.75 - side * fx * 1.45 };
      if (P.door) return { x: x + fx * P.door.fwd + side * fz * P.door.lat, z: z + fz * P.door.fwd - side * fx * P.door.lat };
      const d = P.side[0], b = -0.15;
      return { x: x + fx * b + side * fz * d, z: z + fz * b - side * fx * d };
    },
    /** Move sem física (ex.: o mapa da Carreira levando o veículo pela estrada), animando rodas, pedalada e inclinação. */
    glide(dt, nx, nz, nh) {
      if (!(dt > 0)) { teleport(nx, nz, nh); return; }
      const c = Math.cos(heading), s = Math.sin(heading), moved = (nx - x) * c + (nz - z) * s, turnRate = angleDiff(nh, heading) / dt, sp = moved / dt;
      const accel = (sp - speed) / dt;
      x = nx; z = nz; heading = angleDiff(nh, 0); moveAngle = heading; speed = sp; prevSpeed = sp;
      spin = (spin - moved / WHEEL_R) % (Math.PI * 2);
      if (ride) ride.tick(dt, { moved, speed: sp, turnRate, accel, steer: null, drive: Math.abs(sp) > 0.05 ? 1 : 0, riderOn: cabOn, roll, pitch, sus, heading });
      vt += dt;
      tiltX = NaN; fresh = true; sync();
    },
    /** Altura do chão sob a van (média das rodas nas ladeiras). */
    get groundY() { return groundY; },
    /** Condução automática: impõe a velocidade (null devolve ao jogador; acima do máximo ela cai aos poucos). */
    setForceSpeed(v) { forceSpeed = v; },
    /** Gelo: fn(x, z) → 0..1 (null = sem gelo). */
    setIce(fn) { iceFn = fn; iceK = 0; moveAngle = heading; },
    get iceLevel() { return iceK; },
    /** Gravidade baixa (Órbita). */
    setLowGravity(on) { lowG = !!on; simY = lastG = TERRAIN.h(x, z); vy = 0; sync(); },
    get lowGravity() { return lowG; },
    get simY() { return P.hover ? hovG : lowG ? simY : TERRAIN.h(x, z); },   // (pairando: a altura da mola — main.js aplica isto na Lua; sem os saltinhos)
    setGhost(v, list = null) { ghost = !!v; ghostList = ghost ? list : null; },
    /** Troca o modelo das rodas (Shop): 0 = padrão. */
    /** Troca a carga do teto (Shop): 0 = caixas. */
    setRackModel(m) { curCargo = m ? m : 'orig'; setRack(m); findSway(); },
    /** Estampa da lateral (Shop): 0 = sem estampa. */
    setDecalModel(m) {
      decalModel = m; decalKey = m + (m && curChecks ? '|' + curChecks.a + curChecks.b : '');
      decals.forEach((p, k) => {
        const t = decalTexture(m, k === 0 ? 1 : -1, curChecks), mt = p.material;
        if (mt.map) mt.map.dispose();
        mt.map = t; mt.needsUpdate = true; p.visible = !!t;
      });
    },
    /** Redesenha a estampa atual (ex.: depois de trocar as cores do xadrez). */
    refreshDecal() { if (decalModel) this.setDecalModel(decalModel); },
    /** Só para a pré-visualização do Shop: balança a torre de caixas sozinha (a van lá não anda). */
    /** Fora da direção (diálogo, a pé, etc.): a torre vai parando sozinha, sem ficar torta. */
    relax(dt) {
      tickRack(rackModel, performance.now() / 1000);
      if (!sway) return;
      const h = Math.min(dt, 0.03);
      swVR += (-30 * swR - 3 * swVR) * h; swR += swVR * h; swVP += (-30 * swP - 3 * swVP) * h; swP += swVP * h;
      sway.rotation.set(swR, 0, swP);
    },
    swayDemo(t) { tickRack(rackModel, t); if (sway) sway.rotation.set(Math.sin(t * 2.1) * 0.13, 0, Math.sin(t * 1.5) * 0.09); },
    setWheelModel(m) { setWheels(m); },
    /** Gira a van (usado no voo de helicóptero, que vira mesmo parado). */
    turn(d) { heading = angleDiff(heading + d, 0); sync(); },
    teleport,
    update,
    /** (testes) a bicicleta/moto em uso. */
    get _ride() { return ride; },
    // ---- visual salvo (Shop por veículo) ----
    /** Recebe todos os visuais ({ van, heli, hover, bike, moto, pickup, sled, boat, cart }) e aplica ao veículo atual; os outros
     *  recebem o deles ao entrar em uso (setVehicle). A van recebe sempre o dela (fica pronta para a próxima troca). */
    setLooks(all) {
      looks = all || null;
      if (!looks) return;
      applyVanLook(looks.van);
      setFloat(looks.hover ? looks.hover.float : 0);
      if (ride && ride.setLook) ride.setLook(looks[vkind] || null);
      if (onLooksFn) { try { onLooksFn(looks); } catch (e) { console.error(e); } }
    },
    /** O último objeto de visuais recebido (null = ainda nenhum). */
    get looks() { return looks; },
    /** Avisado a cada setLooks (ex.: main.js reaplica o visual da lancha). */
    set onLooks(fn) { onLooksFn = fn; },
    /** Material de pintura desta van (o helicóptero pinta a cauda com ele). */
    get paintMaterial() { return paintM; },
    /** Saída de som (main.js passa o audio): usada pela buzina. */
    set audio(a) { audioRef = a; },
    /** Buzina do veículo atual (kind força outro: 'heli' no ar, 'boat' na lancha). Toca o som equipado; devolve true se tocou. */
    horn(kind) {
      if (!audioRef || !audioRef.horn) return false;
      const k = kind || vkind, L = looks || {};
      const own = k === 'van' || k === 'heli' || k === 'hover' ? L.van : L[k];   // (helicóptero e van pairando herdam a buzina da van)
      return audioRef.horn((own && own.sound) || 'orig', k);
    },
    /** (testes) o que está aplicado na van. */
    get _look() { return { wheel: curWheel, cargo: curCargo, decal: decalModel, plate: curPlate, float: curFloat, paint: '#' + paintM.color.getHexString(), detail: '#' + detailM.color.getHexString(), linked }; },
  };
  if (!(opts && opts.look === false)) registerVan(api);   // recebe o visual salvo no Shop (a van de pré-visualização do Shop não)
  return api;
}
