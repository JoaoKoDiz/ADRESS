// Bagageiros da van (Shop → Bagageiro): o padrão (caixas de entrega) + 16 modelos (o 16, "Desta vez, amarraram", é o mais novo). Nenhum tem cor editável
// (a mini van da "Van dentro da van" usa a pintura e o detalhe da própria van: buildRack(i, { paint, detail })).
// Coordenadas no espaço do corpo da van (frente = +X); a carga fica sobre os trilhos do teto (y ≈ 2,47, x de −2,2 a 0,5, z de −0,85 a 0,85).
import * as THREE from 'three';
import { box, cyl, sphere, cone, torus, at, group, dynamic, mesh } from './kit.js';
import { L, loc, tx, isLoc, onLangWeak } from '../i18n.js';
import { PAINT } from './paint.js';

const Y = 2.30;                                    // teto da van (topo da chapa creme): todas as cargas encostam aqui
const YA = 2.47;                                   // altura dos trilhos (só a encomenda alienígena, que flutua, usa)
const CARD = '#c98a4a', TAPE = '#f3d9a6';

/** Luzes que piscam (Equipamento científico): materiais emissivos registrados aqui; `tickRackBlink(t)` os liga/desliga (t em segundos). */
let curBlink = null, curAnims = null, curOpts = {};  // registros do modelo que está sendo construído (curOpts: pintura/detalhe da van)
/** Anima a carga (luzes que piscam, objetos flutuando). `g` = modelo devolvido por buildRack; t em segundos. */
export function tickRack(g, t) {
  if (!g) return;
  const bl = g.userData.blink, an = g.userData.anims;
  if (bl) for (const b of bl) b.m.emissiveIntensity = Math.sin(t * b.f + b.p) > b.th ? 1.8 : 0.08;
  if (an) for (const f of an) f(t);
}
const glowTexCache = {};
/** Brilho suave (sprite aditivo com gradiente radial). */
function glowSprite(color, size) {
  let tex = glowTexCache[color];
  if (!tex) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, color); gr.addColorStop(0.35, color + 'aa'); gr.addColorStop(1, color + '00');
    x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    tex = glowTexCache[color] = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  }
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sp.scale.set(size, size, 1); return sp;
}
/** Corda entre dois pontos (espaço do corpo da van). */
function rope(a, b, color = '#c9a96a', th = 0.028) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const m = box(len, th, th, color);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize());
  return m;
}
// perfil lateral da carroceria da van (igual ao de van.js), usado na mini van
const PROFILE = [[-2.4, 0.42], [2.4, 0.42], [2.4, 1.16], [2.2, 1.34], [1.55, 1.44], [0.85, 2.22], [-2.4, 2.22]];
function miniVan() {
  const sh = new THREE.Shape();
  PROFILE.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.14, bevelOffset: -0.14, bevelSegments: 2 });
  geo.translate(0, 0, -1.1);
  const P = curOpts.paint || PAINT, DT = curOpts.detail || '#fff3dc';
  const v = group(mesh(geo, P), at(box(3.0, 0.08, 1.95, DT), -0.85, 2.26, 0), at(box(4.5, 0.16, 2.52, DT), -0.05, 0.62, 0),
    at(box(0.3, 0.3, 2.4, '#3a3d44'), 2.42, 0.56, 0), at(box(0.26, 0.28, 2.4, '#3a3d44'), -2.42, 0.56, 0),
    at(box(0.9, 0.55, 2.3, '#2b4a6e'), 0.98, 1.78, 0));                                                         // vidros da cabine
  for (const [x, z] of [[1.5, 1.2], [1.5, -1.2], [-1.45, 1.2], [-1.45, -1.2]]) v.add(at(cyl(0.44, 0.44, 0.36, '#1f2023', 10), x, 0.44, z, Math.PI / 2, 0, 0), at(cyl(0.22, 0.22, 0.4, '#c9ced6', 6), x, 0.44, z, Math.PI / 2, 0, 0));
  for (const sz of [-1, 1]) v.add(at(box(2.6, 0.9, 0.02, '#fff3dc'), -0.93, 1.42, sz * 1.27), at(box(2.0, 0.34, 0.02, '#e8661a'), -0.93, 1.42, sz * 1.285));   // faixa do logotipo
  // caixinhas no teto da mini van
  v.add(at(box(1.35, 0.62, 1.25, '#c98a4a'), -1.25, 2.6, 0.05, 0, 0.12, 0), at(box(0.8, 0.5, 0.75, '#d9a066'), -0.05, 2.55, -0.25, 0, -0.25, 0),
    at(box(1.37, 0.02, 0.24, '#f3d9a6'), -1.25, 2.92, 0.05, 0, 0.12, 0));
  return v;
}

function led(color, f, p, th = 0) {
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.5, roughness: 0.4 });
  curBlink.push({ m, f, p, th });
  return sphere(0.035, m, 8, 6);
}

/** Etiqueta (plano com texto). Fica fora do merge (precisa das UVs). text pode ser loc(pt, en): redesenhada na troca de idioma;
 *  em inglês, uma palavra mais comprida que a etiqueta é condensada na largura (o português sai exatamente como antes). */
function label(text, w, h, bg, fg, px) {
  const W = 256, H = Math.round(256 * h / w);
  const draw = cv => {
    const x = cv.getContext('2d'), str = String(tx(text));
    x.clearRect(0, 0, W, H); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    x.fillStyle = fg; x.font = `bold ${px}px "Trebuchet MS", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const k = L(1, Math.min(1, (W * 0.94) / x.measureText(str).width));
    x.save(); x.translate(W / 2, H / 2 + 4); x.scale(k, 1); x.fillText(str, 0, 0); x.restore();
  };
  const c = document.createElement('canvas'); c.width = W; c.height = H; draw(c);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (isLoc(text)) onLangWeak(t, tt => { draw(tt.image); tt.needsUpdate = true; });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }));
  return dynamic(m);
}

/** Caixote de madeira reforçado (origem no centro da base). */
function crate(w, h, d) {
  const WOOD = '#b98b57', DARK = '#6f4a28', g = group();
  g.add(at(box(w, h, d, WOOD), 0, h / 2, 0));
  for (const k of [1, 2]) g.add(at(box(w + 0.012, 0.016, d + 0.012, DARK), 0, (h * k) / 3, 0));                   // juntas das tábuas
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.add(at(box(0.09, h + 0.02, 0.09, DARK), sx * w / 2, h / 2, sz * d / 2));   // quinas reforçadas
  for (const yy of [0.04, h - 0.04]) {
    for (const sz of [-1, 1]) g.add(at(box(w + 0.02, 0.08, 0.09, DARK), 0, yy, sz * d / 2));
    for (const sx of [-1, 1]) g.add(at(box(0.09, 0.08, d + 0.02, DARK), sx * w / 2, yy, 0));
  }
  const L = Math.hypot(w, h) * 0.9, a = Math.atan2(h, w);
  for (const sz of [-1, 1]) g.add(at(box(L, 0.07, 0.04, DARK), 0, h / 2, sz * (d / 2 + 0.02), 0, 0, sz * a));   // travessa em X (frente e fundo)
  const L2 = Math.hypot(d, h) * 0.9, a2 = Math.atan2(h, d);
  for (const sx of [-1, 1]) g.add(at(box(0.04, 0.07, L2, DARK), sx * (w / 2 + 0.02), h / 2, 0, sx * a2, 0, 0));    // e nas laterais
  // etiquetas e marcas de transporte
  const f = label(loc('FRÁGIL', 'FRAGILE'), Math.min(0.5, w * 0.6), 0.2, '#f4efe3', '#c0281e', 52); f.position.set(0, h * 0.72, d / 2 + 0.05); g.add(f);
  const t = label('↑ ↑', Math.min(0.45, w * 0.5), 0.24, '#f4efe3', '#2b2d33', 70); t.rotation.x = -Math.PI / 2; t.position.set(0, h + 0.005, 0); g.add(t);
  const s = label(loc('ESTE LADO', 'THIS SIDE'), 0.5, 0.16, '#f4efe3', '#2b2d33', 44); s.rotation.y = Math.PI / 2; s.position.set(w / 2 + 0.05, h * 0.35, 0); g.add(s);
  g.add(at(box(0.16, 0.1, 0.02, '#d8473a'), -w * 0.3, h * 0.35, d / 2 + 0.02));                                   // etiqueta de despacho
  return g;
}


/** Gerador pseudo-aleatório determinístico (a carga remendada sempre sai igual). */
const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

/** Caixa amassada e coberta de fita adesiva por todos os lados (origem no centro da base). */
function patchedBox(w, h, d, seed) {
  const r = rng(seed), g = group();
  g.add(at(box(w, h, d, '#b57a3e'), 0, h / 2, 0));
  g.add(at(box(w * 0.45, 0.06, d * 0.45, '#9a6a36'), w * 0.28, h + 0.01, d * 0.28, -0.12, 0.3, -0.35));        // tampa afundada/amassada num canto
  for (const [x, y, z, sx, sy] of [[-w * 0.25, h * 0.55, d / 2 + 0.011, 0.4, 0.35], [w * 0.2, h * 0.3, -d / 2 - 0.011, 0.3, 0.3]]) g.add(at(box(w * sx, h * sy, 0.02, '#8a5a2e'), x, y, z));   // amassados nas faces
  g.add(at(box(0.02, h * 0.4, d * 0.4, '#8a5a2e'), w / 2 + 0.011, h * 0.5, d * 0.1));
  let n = 0;
  const tape = () => (n++ % 3 === 0 ? '#aeb4bb' : n % 3 === 1 ? '#e8d3a0' : '#d9b97a');
  for (let i = 0; i < 13; i++) {                                                                                 // fita demais: tiras cruzadas em cima e dando a volta
    const e = 0.004 * (i + 1), wd = 0.09 + r() * 0.07, c = tape();
    if (i % 3 === 0) {                                                                                           // volta completa em torno da caixa (em X)
      const px = (r() - 0.5) * w * 0.8;
      g.add(at(box(wd, 0.012, d + 0.02, c), px, h + e, 0), at(box(wd, h + 0.02, 0.012, c), px, h / 2, d / 2 + e), at(box(wd, h + 0.02, 0.012, c), px, h / 2, -d / 2 - e));
    } else if (i % 3 === 1) {                                                                                    // volta completa em torno da caixa (em Z)
      const pz = (r() - 0.5) * d * 0.8;
      g.add(at(box(w + 0.02, 0.012, wd, c), 0, h + e, pz), at(box(0.012, h + 0.02, wd, c), w / 2 + e, h / 2, pz), at(box(0.012, h + 0.02, wd, c), -w / 2 - e, h / 2, pz));
    } else {                                                                                                     // tira diagonal torta em cima
      g.add(at(box(Math.max(w, d) * 0.95, 0.012, wd, c), (r() - 0.5) * 0.2, h + e, (r() - 0.5) * 0.2, 0, (r() < 0.5 ? 1 : -1) * (0.5 + r() * 0.5), 0));
    }
  }
  for (const [x, z] of [[-w * 0.3, -d * 0.2], [w * 0.25, d * 0.3]]) g.add(at(box(0.22, 0.014, 0.16, '#e3a52a'), x, h + 0.07, z, 0, r() * 2, 0));   // remendos amarelos
  return g;
}

/** Ursinho de pelúcia enorme (origem no chão, sentado). */
function bear() {
  const FUR = '#a8693a', LIGHT = '#d9a56a', g = group();
  const body = sphere(0.55, FUR, 14, 10); body.scale.set(0.95, 1.05, 0.8); body.position.y = 0.55; g.add(body);
  g.add(at(sphere(0.34, LIGHT, 12, 8), 0.12, 0.5, 0.0));                                                          // barriga
  const head = sphere(0.42, FUR, 14, 10); head.position.set(0.05, 1.3, 0); g.add(head);
  g.add(at(sphere(0.17, FUR, 8, 6), -0.05, 1.68, 0.3), at(sphere(0.17, FUR, 8, 6), -0.05, 1.68, -0.3));              // orelhas
  g.add(at(sphere(0.1, LIGHT, 8, 6), -0.05, 1.68, 0.3), at(sphere(0.1, LIGHT, 8, 6), -0.05, 1.68, -0.3));
  const muzzle = sphere(0.19, LIGHT, 10, 8); muzzle.scale.set(1, 0.8, 1.15); muzzle.position.set(0.38, 1.2, 0); g.add(muzzle);
  g.add(at(sphere(0.06, '#2b1a10', 8, 6), 0.55, 1.26, 0), at(sphere(0.045, '#111111', 8, 6), 0.38, 1.4, 0.15), at(sphere(0.045, '#111111', 8, 6), 0.38, 1.4, -0.15));   // nariz e olhos
  for (const s of [-1, 1]) {                                                                                      // braços e pernas espremidos para os lados/frente
    g.add(at(sphere(0.2, FUR, 10, 8), 0.05, 0.85, s * 0.62));
    g.add(at(sphere(0.23, FUR, 10, 8), 0.5, 0.2, s * 0.32), at(sphere(0.13, LIGHT, 8, 6), 0.72, 0.2, s * 0.32));
  }
  g.add(at(box(0.1, 0.14, 0.4, '#d8473a'), 0.05, 1.0, 0, 0, 0, 0.1));                                             // laço no pescoço
  return g;
}

/** Caixa colorida de brinquedo com fita (origem no centro da base). */
function toyBox(w, h, d, color, ribbon = '#ffffff') {
  return group(at(box(w, h, d, color), 0, h / 2, 0), at(box(w + 0.02, 0.012, 0.1, ribbon), 0, h + 0.005, 0), at(box(0.1, 0.012, d + 0.02, ribbon), 0, h + 0.006, 0),
    at(box(w + 0.02, h + 0.02, 0.1, ribbon), 0, h / 2, 0), at(sphere(0.07, ribbon, 8, 6), 0.06, h + 0.08, 0), at(sphere(0.07, ribbon, 8, 6), -0.06, h + 0.08, 0));
}

export const RACK_MODELS = [
  { name: loc('Caixas', 'Boxes'), desc: loc('As caixas de entrega de sempre.', 'The usual delivery boxes.'),
    build() {
      const pkg = group(at(box(1.35, 0.62, 1.25, CARD), 0, 0.31, 0), at(box(1.37, 0.02, 0.24, TAPE), 0, 0.625, 0), at(box(0.24, 0.02, 1.27, TAPE), 0, 0.625, 0), at(box(1.37, 0.62, 0.24, TAPE), 0, 0.31, 0));
      const pkg2 = group(at(box(0.8, 0.5, 0.75, '#d9a066'), 0, 0.25, 0), at(box(0.82, 0.02, 0.18, TAPE), 0, 0.505, 0), at(box(0.82, 0.5, 0.18, TAPE), 0, 0.25, 0));
      return group(at(pkg, -1.25, Y, 0.05, 0, 0.12, 0), at(pkg2, -0.05, Y, -0.25, 0, -0.25, 0));
    } },
  { name: loc('Caixotes de madeira', 'Crate Expectations'), desc: loc('Embalagens reforçadas, com etiquetas e marcas de transporte.', 'Sturdy crates with labels and shipping marks.'),
    build() {
      return group(at(crate(1.2, 0.75, 1.1), -1.45, Y, 0.02, 0, 0.08, 0), at(crate(0.85, 0.65, 0.85), -0.15, Y, -0.28, 0, -0.2, 0), at(crate(0.6, 0.45, 0.6), -1.5, Y + 0.75, 0.1, 0, 0.35, 0));
    } },
  { name: loc('Mudança', 'Moving Day'), desc: loc('Uma poltrona, um abajur e uma caixa com uma planta saindo.', 'An armchair, a lamp and a box with a plant poking out.'),
    build() {
      const chair = group(
        at(box(0.9, 0.26, 0.85, '#9b3d2e'), 0, 0.24, 0), at(box(0.62, 0.14, 0.7, '#b34a38'), 0.06, 0.43, 0), at(box(0.18, 0.66, 0.85, '#9b3d2e'), -0.36, 0.6, 0),
        at(box(0.78, 0.3, 0.14, '#8a3326'), 0.02, 0.5, 0.36), at(box(0.78, 0.3, 0.14, '#8a3326'), 0.02, 0.5, -0.36));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) chair.add(at(cyl(0.05, 0.04, 0.12, '#3a2a1a', 6), sx * 0.38, 0.06, sz * 0.34));
      const lamp = group(at(cyl(0.2, 0.22, 0.05, '#3a3d44', 12), 0, 0.025, 0), at(cyl(0.03, 0.03, 1.0, '#cfd6dd', 6), 0, 0.55, 0), at(cyl(0.2, 0.31, 0.36, '#f6e7c0', 14), 0, 1.15, 0));
      lamp.rotation.z = -Math.PI / 2;                                                                  // abajur deitado
      const plant = group(at(box(0.75, 0.5, 0.7, CARD), 0, 0.25, 0), at(box(0.77, 0.02, 0.18, TAPE), 0, 0.505, 0));
      for (const [px, pz, ph] of [[0, 0, 0.7], [-0.15, 0.1, 0.5], [0.15, -0.1, 0.55]]) {
        plant.add(at(cyl(0.025, 0.03, ph, '#3f8f3a', 5), px, 0.5 + ph / 2, pz));
        const leaf = sphere(0.22, '#4fa848', 8, 6); leaf.scale.set(1, 0.45, 1); leaf.position.set(px, 0.5 + ph, pz); plant.add(leaf);
      }
      return group(at(chair, -1.45, Y, 0.08, 0, 0.18, 0), at(lamp, -0.75, Y + 0.31, 0.62, 0, 0.1, 0), at(plant, -0.05, Y, -0.22, 0, -0.15, 0));
    } },
  { name: loc('Eletrodoméstico', 'Chill Ride'), desc: loc('Uma geladeira embalada, deitada e presa no teto.', 'A boxed-up fridge, lying down and strapped on top.'),
    build() {
      const fr = group(at(box(1.95, 0.78, 0.82, '#f3f4f2'), 0, 0.39, 0));
      for (const sx of [-1, 1]) fr.add(at(box(0.12, 0.72, 0.78, '#e2e6ea'), sx * 0.99, 0.39, 0));       // cantoneiras de isopor
      for (const x of [-0.5, 0.5]) {                                                                   // cintas de fixação
        fr.add(at(box(0.08, 0.03, 0.86, '#e3262e'), x, 0.8, 0));
        for (const sz of [-1, 1]) fr.add(at(box(0.08, 0.82, 0.03, '#e3262e'), x, 0.39, sz * 0.43));
        fr.add(at(box(0.14, 0.05, 0.1, '#2b2d33'), x, 0.82, 0.2));                                     // catraca
      }
      fr.add(at(box(0.5, 0.012, 0.22, '#f4efe3'), 0.1, 0.785, -0.22));
      const l1 = label(loc('GELADEIRA', 'FRIDGE'), 0.62, 0.2, '#f4efe3', '#2b2d33', 46); l1.rotation.x = -Math.PI / 2; l1.position.set(0.05, 0.792, -0.2); fr.add(l1);
      const l2 = label(loc('↑ ESTE LADO', '↑ THIS SIDE'), 0.5, 0.16, '#f4efe3', '#c0281e', 40); l2.rotation.x = -Math.PI / 2; l2.position.set(-0.62, 0.792, 0.16); fr.add(l2);
      return group(at(fr, -0.9, Y, 0, 0, 0.04, 0));
    } },
  { name: loc('Carga toda remendada', 'Mostly Tape'), desc: loc('Caixas amassadas, cobertas por quantidades exageradas de fita adesiva.', 'Dented boxes under an absurd amount of tape.'),
    build() {
      return group(at(patchedBox(1.25, 0.62, 1.1, 11), -1.4, Y, 0.0, 0, 0.1, 0), at(patchedBox(0.85, 0.56, 0.8, 23), -0.25, Y, -0.25, 0, -0.3, 0),
        at(patchedBox(0.6, 0.42, 0.6, 37), -1.35, Y + 0.62, 0.05, -0.1, 0.4, 0.12));
    } },
  { name: loc('Pneus novos', 'Fresh Treads'), desc: loc('Quatro pneus espalhados pelo teto, alguns ainda parcialmente empilhados.', 'Four tires scattered across the roof, some still half-stacked.'),
    build() {
      const tire = (x, y, z, rx = Math.PI / 2, rz = 0) => group(at(torus(0.33, 0.17, '#1f2023', 10, 24), x, y, z, rx, 0, rz), at(torus(0.38, 0.022, '#e9e6df', 6, 24), x, y + 0.165 * Math.cos(rx - Math.PI / 2), z, rx, 0, rz));
      return group(
        tire(-1.7, Y + 0.17, 0.16), tire(-1.63, Y + 0.51, 0.1, Math.PI / 2, 0.03),                      // dois empilhados, o de cima meio torto
        tire(-0.75, Y + 0.17, -0.42),                                                                    // um deitado sozinho
        tire(-0.35, Y + 0.36, 0.22, Math.PI / 2 - 0.33, 0.05));                                          // e um escorado de lado, apoiado no teto e no vizinho
    } },
  { name: loc('Entrega de brinquedos', 'Bear Hug'), desc: loc('Caixas coloridas, com um ursinho enorme espremido entre elas.', 'Colorful boxes with a giant teddy bear squeezed between them.'),
    build() {
      return group(at(toyBox(0.7, 0.55, 0.7, '#e3262e'), -1.75, Y, -0.3, 0, 0.1, 0), at(toyBox(0.7, 0.7, 0.7, '#3a78d4'), -1.7, Y, 0.45, 0, -0.1, 0),
        at(toyBox(0.62, 0.5, 0.7, '#efbf2a'), 0.05, Y, -0.38, 0, -0.15, 0), at(toyBox(0.6, 0.62, 0.6, '#3c9d55'), 0.05, Y, 0.38, 0, 0.12, 0),
        at(toyBox(0.5, 0.4, 0.5, '#8a55c4'), -1.72, Y + 0.7, 0.45, 0, 0.5, 0.06), at(bear(), -0.85, Y, 0.02, 0, -0.1, 0));
    } },
  { name: loc('Jardim portátil', 'Garden to Go'), desc: loc('Vasos de flores, folhagens e uma pequena árvore.', 'Flower pots, foliage and a little tree.'),
    build() {
      const g = group();
      const pot = (x, z, r, h) => {
        const p = group(at(cyl(r, r * 0.72, h, '#b8582f', 10), 0, h / 2, 0), at(cyl(r * 1.1, r * 1.05, 0.07, '#c9683a', 10), 0, h, 0), at(cyl(r * 0.95, r * 0.95, 0.02, '#4b3320', 10), 0, h + 0.03, 0));
        p.position.set(x, Y, z); g.add(p); return h + 0.04;
      };
      const flowers = (x, z, r, h, color, n = 4) => {
        const base = Y + pot(x, z, r, h);
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2, fx = x + Math.cos(a) * r * 0.45, fz = z + Math.sin(a) * r * 0.45, fh = 0.35 + (i % 3) * 0.1;
          g.add(at(cyl(0.015, 0.018, fh, '#3f8f3a', 5), fx, base + fh / 2, fz), at(sphere(0.1, color, 8, 6), fx, base + fh + 0.04, fz), at(sphere(0.05, '#ffd23a', 6, 4), fx, base + fh + 0.1, fz));
          g.add(at(sphere(0.07, '#4fa848', 6, 4), fx + 0.07, base + 0.12, fz), at(sphere(0.07, '#4fa848', 6, 4), fx - 0.07, base + 0.1, fz));
        }
      };
      const leaves = (x, z, r, h, color) => {
        const base = Y + pot(x, z, r, h);
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.add(at(cone(0.1, 0.55 + (i % 2) * 0.15, color, 5), x + Math.cos(a) * r * 0.4, base + 0.3, z + Math.sin(a) * r * 0.4, Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35)); }
      };
      // pequena árvore num vaso grande
      pot(-1.65, 0.05, 0.36, 0.42);
      g.add(at(cyl(0.05, 0.08, 0.95, '#6b4526', 7), -1.65, Y + 0.9, 0.05), at(sphere(0.5, '#3f8f3a', 10, 8), -1.65, Y + 1.55, 0.05), at(sphere(0.34, '#57a84a', 9, 7), -1.45, Y + 1.8, 0.2), at(sphere(0.3, '#4fa848', 9, 7), -1.9, Y + 1.7, -0.1));
      flowers(-0.95, 0.5, 0.26, 0.3, '#e3262e');
      flowers(-0.95, -0.5, 0.24, 0.28, '#efbf2a');
      leaves(-0.4, 0.55, 0.25, 0.3, '#2f8a3a');
      flowers(-0.35, -0.5, 0.25, 0.3, '#e86aa0', 5);
      flowers(0.1, 0.05, 0.3, 0.34, '#8a55c4', 5);
      leaves(-0.95, 0.0, 0.22, 0.26, '#4fa848');
      return g;
    } },
  { name: loc('Encomenda suspeita', 'Suspicious Package'), desc: loc('Uma caixa maior, única, marcada “NÃO ABRIR”, com dois olhos espiando por buracos.', 'One big box marked “DON\'T OPEN”, with two eyes peeking through holes.'),
    build() {
      const b = group(at(box(1.5, 1.0, 1.25, '#a56a36'), 0, 0.5, 0));
      for (const x of [-0.45, 0.2]) b.add(at(box(0.1, 1.02, 1.27, '#e8d3a0'), x, 0.5, 0), at(box(0.1, 0.012, 1.27, '#e8d3a0'), x, 1.005, 0));    // fitas
      b.add(at(box(1.52, 0.012, 0.12, '#e8d3a0'), 0, 1.008, 0));
      const top = label(loc('NÃO ABRIR', 'DON\'T OPEN'), 1.15, 0.42, '#f4efe3', '#c0281e', 40); top.rotation.x = -Math.PI / 2; top.position.set(-0.1, 1.012, 0.25); b.add(top);
      const side = label(loc('NÃO ABRIR', 'DON\'T OPEN'), 0.95, 0.34, '#f4efe3', '#c0281e', 36); side.position.set(-0.1, 0.38, 0.635); b.add(side);
      const side2 = label(loc('NÃO ABRIR', 'DON\'T OPEN'), 0.95, 0.34, '#f4efe3', '#c0281e', 36); side2.rotation.y = Math.PI; side2.position.set(0.1, 0.38, -0.635); b.add(side2);
      const flat = (r, h, c, x, y, z) => at(cyl(r, r, h, c, 20), x, y, z, 0, 0, Math.PI / 2);           // disco fino com o eixo em X (visto de frente = 2D)
      for (const z of [-0.28, 0.28]) {                                                                 // dois furinhos na frente; os olhos são "desenhos" achatados lá dentro
        b.add(flat(0.19, 0.02, '#0a0a0a', 0.755, 0.68, z));                                            // o furo (escuro)
        b.add(flat(0.145, 0.004, '#fbfbf7', 0.7655, 0.68, z));                                         // branco do olho (dentro do furo, rente à parede)
        b.add(flat(0.07, 0.004, '#111111', 0.7695, 0.69, z + 0.05));                                   // pupila, olhando de lado
        b.add(flat(0.022, 0.004, '#ffffff', 0.7735, 0.715, z + 0.075));                                // brilho
        b.add(at(box(0.004, 0.045, 0.3, '#2b2d33'), 0.768, 0.915, z + (z < 0 ? 0.03 : -0.03), (z < 0 ? 1 : -1) * 0.35, 0, 0));   // sobrancelha desconfiada (achatada)
      }
      return group(at(b, -0.85, Y, 0, 0, 0.04, 0));
    } },
  { name: loc('Excesso de encomendas', 'Excess Baggage'), desc: loc('Uma torre absurda de caixas, balançando nas curvas.', 'An absurd tower of boxes, swaying on every curve.'),
    build() {
      const tower = dynamic(group());                                  // pivô na base: a van o balança nas curvas, freadas e arrancadas
      tower.name = 'sway';
      const cols = ['#c98a4a', '#d9a066', '#b57a3e', '#e0b27a', '#c98a4a', '#d9a066', '#b57a3e', '#e0b27a', '#c98a4a', '#d9a066'];
      const dims = [[1.4, 0.55, 1.2], [1.2, 0.5, 1.1], [1.3, 0.55, 1.0], [1.0, 0.5, 1.0], [1.1, 0.55, 0.9], [0.9, 0.5, 0.85], [0.8, 0.5, 0.8], [0.7, 0.45, 0.7], [0.6, 0.42, 0.6], [0.45, 0.4, 0.45]];
      let y = 0;
      dims.forEach(([w, h, d], i) => {
        const c = group(at(box(w, h, d, cols[i]), 0, h / 2, 0), at(box(w + 0.02, h + 0.02, 0.1, TAPE), 0, h / 2, 0), at(box(0.1, 0.012, d + 0.02, TAPE), 0, h + 0.006, 0));
        c.position.set(Math.sin(i * 1.7) * 0.1, y, Math.cos(i * 2.3) * 0.08); c.rotation.y = Math.sin(i * 2.9) * 0.22;
        tower.add(c); y += h;
      });
      tower.add(at(box(0.05, y * 0.98, 0.03, '#3a3d44'), 0.0, y / 2, 0.62 - 0.0));                         // corda esticada na frente
      tower.position.set(-1.0, Y, 0);
      return group(tower);
    } },
  { name: loc('Caixa pesada demais', 'Heavier Than It Looks'), desc: loc('Uma caixinha minúscula que afunda visivelmente o teto da van.', 'A tiny box that visibly sinks the van roof.'),
    build() {
      const g = group(), floor = Y - 0.34;                                                              // fundo da cavidade
      g.add(at(box(0.28, 0.24, 0.28, CARD), -0.85, floor + 0.12, 0, 0, 0.5, 0), at(box(0.3, 0.012, 0.07, TAPE), -0.85, floor + 0.246, 0, 0, 0.5, 0));
      const t = label('10 t', 0.2, 0.1, '#f4efe3', '#c0281e', 56); t.rotation.x = -Math.PI / 2; t.rotation.z = 0.5; t.position.set(-0.85, floor + 0.252, 0); g.add(t);
      g.userData.pit = true;                                                                             // a van troca o teto por um com uma cavidade de verdade
      g.userData.squat = 0.14;                                                                           // e afunda um pouco nas rodas
      return g;
    } },
  { name: loc('Equipamento científico', 'Handle with Science'), desc: loc('Uma antena, uma mala metálica e aparelhos com luzes piscando.', 'An antenna, a metal case and gadgets with blinking lights.'),
    build() {
      const g = group();
      // mala metálica
      const c = group(at(box(1.0, 0.32, 0.6, '#c9ced6'), 0, 0.16, 0), at(box(1.02, 0.02, 0.62, '#9aa1a9'), 0, 0.2, 0), at(box(1.02, 0.02, 0.62, '#9aa1a9'), 0, 0.1, 0));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.add(at(box(0.09, 0.34, 0.09, '#6f757d'), sx * 0.5, 0.16, sz * 0.3));
      for (const x of [-0.25, 0.25]) c.add(at(box(0.1, 0.07, 0.04, '#e8c24a'), x, 0.2, 0.31));
      c.add(at(box(0.3, 0.04, 0.08, '#2b2d33'), 0, 0.34, 0));
      const lb = label(loc('AMOSTRAS', 'SAMPLES'), 0.4, 0.14, '#efbf2a', '#2b2d33', 40); lb.rotation.x = -Math.PI / 2; lb.position.set(0.15, 0.322, 0.1); c.add(lb);
      g.add(at(c, -1.55, Y, 0.38, 0, 0.1, 0));
      // aparelhos com luzes piscando
      const dev = group(at(box(0.85, 0.28, 0.58, '#2b2d33'), 0, 0.14, 0), at(box(0.72, 0.24, 0.5, '#3a3f4a'), 0, 0.4, 0.02));
      [['#ff3b30', 3.1, 0], ['#3cff6b', 2.3, 1], ['#ffb02e', 4.1, 2], ['#19e3ff', 1.7, 3], ['#ff3b30', 5.3, 4]].forEach(([col, f, p], i) => {
        const l = led(col, f, p); l.position.set(-0.28 + i * 0.14, 0.535, 0.2); dev.add(l);
      });
      for (const x of [-0.2, 0.2]) dev.add(at(cyl(0.07, 0.07, 0.03, '#c9ced6', 12), x, 0.532, -0.08), at(box(0.015, 0.012, 0.06, '#e3262e'), x, 0.55, -0.08));
      dev.add(at(box(0.24, 0.012, 0.14, '#0d3a22'), 0.2, 0.527, 0.0));
      const l2 = led('#3cff6b', 6, 1.3, -0.2); l2.position.set(0.4, 0.2, 0.3); dev.add(l2);
      g.add(at(dev, -1.1, Y, -0.35, 0, -0.1, 0));
      const spec = group(at(cyl(0.2, 0.22, 0.55, '#d9dde3', 14), 0, 0.28, 0), at(cyl(0.21, 0.21, 0.05, '#2b2d33', 14), 0, 0.5, 0));
      for (let i = 0; i < 4; i++) { const l = led(['#ff3b30', '#3cff6b', '#19e3ff', '#ffb02e'][i], 2 + i * 0.9, i * 1.5); const a = i * Math.PI / 2; l.position.set(Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2); spec.add(l); }
      g.add(at(spec, -0.35, Y, -0.38));
      // antena parabólica com mastro, tripé e farol
      const an = group();
      for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; an.add(at(cyl(0.025, 0.03, 0.8, '#6f757d', 5), Math.cos(a) * 0.22, 0.34, Math.sin(a) * 0.22, Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4)); }
      an.add(at(cyl(0.04, 0.05, 1.4, '#cfd6dd', 6), 0, 0.85, 0));
      const dish = group(at(cyl(0.5, 0.12, 0.1, '#e9eef2', 18), 0, 0, 0), at(cyl(0.02, 0.02, 0.35, '#6f757d', 5), 0, 0.2, 0), at(sphere(0.05, '#ffb02e', 6, 4), 0, 0.38, 0));
      dish.position.set(0.04, 1.5, 0); dish.rotation.z = -0.6; an.add(dish);
      an.add(at(cyl(0.012, 0.012, 1.3, '#cfd6dd', 4), 0.2, 1.3, 0.1));
      const bc = led('#ff3b30', 3.4, 0, 0.3); bc.scale.setScalar(1.6); bc.position.set(0.2, 1.97, 0.1); an.add(bc);
      g.add(at(an, -0.05, Y + 0.045, 0.25));                                                              // pernas do tripé apoiadas no teto
      return g;
    } },
  { name: loc('Entrega medieval', 'Ye Olde Delivery'), desc: loc('Um trono, um escudo e uma espada com etiquetas de destinatário.', 'A throne, a shield and a sword with address tags.'),
    build() {
      const GOLD = '#e8c24a', WOOD = '#6b4526', g = group();
      const th = group(
        at(box(0.9, 0.3, 0.9, WOOD), 0, 0.3, 0), at(box(0.7, 0.12, 0.72, '#a8231f'), 0.04, 0.51, 0),           // assento e almofada vermelha
        at(box(0.18, 1.25, 0.9, WOOD), -0.36, 0.95, 0), at(box(0.2, 0.1, 0.94, GOLD), -0.36, 1.58, 0),
        at(box(0.8, 0.3, 0.12, WOOD), 0.02, 0.62, 0.45), at(box(0.8, 0.3, 0.12, WOOD), 0.02, 0.62, -0.45),    // braços
        at(box(0.9, 0.04, 0.96, GOLD), 0, 0.46, 0), at(box(0.04, 1.25, 0.92, GOLD), -0.28, 0.95, 0));
      for (const z of [-0.4, 0, 0.4]) th.add(at(cone(0.12, 0.3, GOLD, 4), -0.36, 1.75, z), at(sphere(0.05, '#e3262e', 6, 4), -0.36, 1.93, z));   // pontas da coroa do encosto
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) th.add(at(box(0.1, 0.18, 0.1, WOOD), sx * 0.4, 0.09, sz * 0.4));
      const tg = label(loc('PARA: REI ARTUR', 'TO: KING ARTHUR'), 0.42, 0.18, '#f4efe3', '#2b2d33', 28); tg.position.set(0.1, 0.62, 0.52); th.add(tg);
      g.add(at(th, -0.7, Y, 0.0, 0, 0, 0));                                                              // trono no meio do teto
      // escudo em pé, encostado no braço direito do trono (a borda de cima toca o braço)
      const sh = group(at(cyl(0.42, 0.42, 0.06, '#2e5fa8', 22), 0, 0.03, 0), at(cyl(0.45, 0.45, 0.04, GOLD, 22), 0, 0.02, 0),
        at(box(0.62, 0.012, 0.1, GOLD), 0, 0.066, 0), at(box(0.1, 0.012, 0.62, GOLD), 0, 0.067, 0), at(sphere(0.1, GOLD, 10, 8), 0, 0.08, 0));
      const t2 = label('SIR LANCELOT', 0.34, 0.14, '#f4efe3', '#2b2d33', 28); t2.rotation.x = -Math.PI / 2; t2.position.set(0.0, 0.1, 0.27); sh.add(t2);
      const tilt = 0.3;                                                                                  // quanto o escudo está inclinado para trás
      sh.rotation.x = Math.PI / 2 - tilt; sh.rotation.y = 0;
      sh.position.set(-0.7, Y + 0.45 * Math.cos(tilt) + 0.03, 0.51 + 0.45 * Math.sin(tilt) + 0.03);
      g.add(sh);
      // espada em pé, com o punho no teto e a lâmina escorada no encosto do trono
      const sw = group(at(sphere(0.06, GOLD, 8, 6), 0, 0, 0), at(cyl(0.032, 0.032, 0.3, '#5a2f16', 8), 0.18, 0, 0, 0, 0, Math.PI / 2), at(box(0.06, 0.05, 0.44, GOLD), 0.36, 0, 0),
        at(box(1.2, 0.025, 0.1, '#d9dde3'), 0.98, 0, 0), at(box(1.2, 0.012, 0.025, '#9aa1a9'), 0.98, 0.016, 0), at(cone(0.05, 0.2, '#d9dde3', 4), 1.68, 0, 0, 0, 0, -Math.PI / 2));
      const t3 = label(loc('DAMA GUINEVERE', 'LADY GUINEVERE'), 0.4, 0.13, '#f4efe3', '#2b2d33', 26); t3.rotation.x = -Math.PI / 2; t3.rotation.z = Math.PI / 2; t3.position.set(0.95, 0.02, 0); sw.add(t3);
      sw.rotation.z = Math.PI / 2 - 0.42; sw.rotation.y = -0.15;
      sw.position.set(-1.38, Y + 0.07, -0.25);
      g.add(sw);
      return g;
    } },
  { name: loc('Van dentro da van', 'Special Delivery: Another Van'), desc: loc('Uma miniatura da própria van sendo entregue, com suas próprias caixinhas no teto.', 'A tiny copy of the van itself being delivered, with its own little boxes on top.'),
    build() {
      const mv = miniVan();
      mv.scale.setScalar(0.4);
      return group(at(mv, -0.85, Y, 0, 0, 0, 0));
    } },
  { name: loc('Baú de tesouro', 'Treasure Chest'), desc: loc('Um baú antigo entreaberto, com moedas aparecendo.', 'An old chest left ajar, coins peeking out.'),
    build() {
      const WOOD = '#6b4526', IRON = '#3a3d44', ch = group();
      const gold = new THREE.MeshStandardMaterial({ color: '#f1c93b', emissive: '#ffb400', emissiveIntensity: 0.4, roughness: 0.35, metalness: 0.6, flatShading: true });
      ch.add(at(box(1.1, 0.55, 0.7, WOOD), 0, 0.275, 0), at(box(1.04, 0.02, 0.64, '#2a1a0e'), 0, 0.555, 0));
      for (const y of [0.14, 0.28, 0.42]) ch.add(at(box(1.11, 0.012, 0.71, '#4d3119'), 0, y, 0));
      for (const x of [-0.36, 0.36]) ch.add(at(box(0.1, 0.57, 0.72, IRON), x, 0.285, 0));                      // cintas de ferro
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) ch.add(at(box(0.12, 0.14, 0.12, IRON), sx * 0.52, 0.5, sz * 0.32));
      ch.add(at(box(0.16, 0.2, 0.04, '#f1c93b'), 0, 0.46, 0.355), at(box(0.05, 0.08, 0.05, '#2a1a0e'), 0, 0.44, 0.38));   // fechadura
      // moedas empilhadas dentro e algumas caídas na frente
      const r = rng(7);
      for (let i = 0; i < 46; i++) {
        const a = r() * Math.PI * 2, rad = Math.sqrt(r()) * 0.4, x = Math.cos(a) * rad * 1.15, z = Math.sin(a) * rad * 0.75;
        const hgt = 0.56 + (0.2 * Math.max(0, 1 - rad / 0.45)) + r() * 0.04;
        ch.add(at(cyl(0.07, 0.07, 0.016, gold, 10), x, hgt, z, (r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7));
      }
      ch.add(at(sphere(0.07, '#e3262e', 8, 6), 0.2, 0.78, -0.05), at(sphere(0.06, '#3a78d4', 8, 6), -0.25, 0.74, 0.1), at(box(0.28, 0.02, 0.05, '#f1c93b'), 0.0, 0.82, 0.05, 0.3, 0.8, 0.2));   // gemas e um colar dourado
      for (const [x, z, a] of [[0.3, 0.55, 0.2], [0.05, 0.62, 1.1], [-0.3, 0.5, 0.6], [0.5, 0.66, 0.3], [-0.15, 0.7, 0.9]]) ch.add(at(cyl(0.07, 0.07, 0.016, gold, 10), x, 0.01, z, 0, a, 0));
      // tampa abaulada, aberta para trás, com as cintas de ferro acompanhando a curva da tampa
      const arch = (ro, ri, depth) => {
        const sh = new THREE.Shape(); sh.moveTo(-ro, 0); sh.absarc(0, 0, ro, Math.PI, 0, true);
        if (ri) { sh.lineTo(ri, 0); sh.absarc(0, 0, ri, 0, Math.PI, false); } sh.lineTo(-ro, 0);
        const lg = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false }); lg.translate(0, 0, -depth / 2); lg.rotateY(-Math.PI / 2); lg.translate(0, 0, 0.35); return lg;
      };
      const lid = group(mesh(arch(0.35, 0, 1.1), WOOD));
      for (const x of [-0.36, 0.36]) { const band = mesh(arch(0.365, 0.34, 0.1), IRON); band.position.x = x; lid.add(band); }
      lid.add(at(box(1.12, 0.04, 0.03, '#4d3119'), 0, 0.02, 0.7));                                              // borda de madeira da frente da tampa
      lid.position.set(0, 0.55, -0.35); lid.rotation.x = -1.2;
      ch.add(lid);
      // brilho amarelo do tesouro (cresce e diminui) + moedas que cintilam
      const halo = glowSprite('#ffd24a', 1.8); halo.position.set(0, 0.85, 0.0); ch.add(halo);
      const g = group(at(ch, -0.85, Y, 0.0, 0, 0.12, 0));
      const hw = new THREE.Vector3(-0.85, Y + 0.85, 0.0);
      g.add(halo); halo.position.copy(hw);
      curAnims.push(t => {
        const k = 0.5 + 0.5 * Math.sin(t * 2.2);
        halo.material.opacity = 0.35 + 0.55 * k; halo.scale.setScalar(1.5 + 0.7 * k); gold.emissiveIntensity = 0.25 + 0.7 * k;
      });
      return g;
    } },
  { name: loc('Encomenda alienígena', 'Out-of-This-World Parcel'), desc: loc('Um objeto flutuando alguns centímetros acima do bagageiro, preso por cordas.', 'An object floating a few inches above the rack, held by ropes.'),
    build() {
      const g = group();
      const alien = dynamic(group());                                    // flutua e gira devagar
      const hull = sphere(0.42, '#2b2f3a', 14, 10, { metalness: 0.5, roughness: 0.35 }); hull.scale.set(1, 1.25, 1); alien.add(hull);
      const gm = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4, roughness: 0.4 });
      const glow = gm('#6dff5a'), glow2 = gm('#c46bff');
      for (const [y, rr] of [[-0.25, 0.4], [0.05, 0.43], [0.35, 0.34]]) alien.add(at(torus(rr, 0.03, glow, 6, 28), 0, y, 0, Math.PI / 2, 0, 0));
      alien.add(at(sphere(0.14, glow2, 10, 8), 0.36, 0.1, 0), at(sphere(0.07, glow, 8, 6), 0, 0.75, 0));
      const Y0 = YA + 0.12 + 0.5;                                        // altura de repouso do centro (alguns centímetros acima do bagageiro)
      alien.position.set(-0.85, Y0, 0);
      g.add(alien);
      // brilho verde pulsando (no objeto e projetado no teto)
      const halo = glowSprite('#6dff5a', 2.2); halo.position.set(-0.85, Y0 + 0.1, 0); g.add(halo);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: halo.material.map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      pool.rotation.x = -Math.PI / 2; pool.position.set(-0.85, Y + 0.012, 0); g.add(dynamic(pool));
      // 4 cordas: ficam esticadas quando o objeto sobe e afrouxam (caem em curva) quando ele desce
      const SEG = 8, anchors = [], locals = [], ropes = [];
      for (const [ax, lx] of [[-1.55, -0.3], [-0.15, 0.3]]) for (const sz of [-1, 1]) {
        anchors.push(new THREE.Vector3(ax, 2.44, sz * 0.8)); locals.push([lx, 0.12, sz * 0.2]);
        const r = dynamic(group()); for (let k = 0; k < SEG; k++) r.add(box(1, 0.028, 0.028, '#c9a96a')); g.add(r); ropes.push(r);
        g.add(at(box(0.07, 0.06, 0.07, '#3a3d44'), ax, 2.44, sz * 0.8));
      }
      const AMP = 0.09, topY = Y0 + 2 * AMP;
      const attach = (i, ay, yaw) => { const [lx, ly, lz] = locals[i], c = Math.cos(yaw), s = Math.sin(yaw); return new THREE.Vector3(-0.85 + lx * c + lz * s, ay + ly, lz * c - lx * s); };
      const L0 = anchors.map((a, i) => a.distanceTo(attach(i, topY, 0)));   // comprimento das cordas: esticadas no ponto mais alto
      const A = new THREE.Vector3(), B = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Vector3(), dir = new THREE.Vector3(), ex = new THREE.Vector3(1, 0, 0);
      const update = t => {
        const y = Y0 + AMP + AMP * Math.sin(t * 1.15), yaw = t * 0.45;       // sobe e desce devagar (~5,5 s por ciclo) e gira
        alien.position.y = y; alien.rotation.y = yaw;
        halo.position.y = y + 0.1;
        const k = 0.5 + 0.5 * Math.sin(t * 2.4);
        halo.material.opacity = 0.3 + 0.5 * k; halo.scale.setScalar(1.9 + 0.7 * k); pool.material.opacity = 0.18 + 0.4 * k; glow.emissiveIntensity = 1.0 + 1.2 * k;
        glow2.emissiveIntensity = 1.3 + 0.8 * Math.sin(t * 2.1 + 1);
        ropes.forEach((r, i) => {
          A.copy(anchors[i]); B.copy(attach(i, y, yaw));
          const dist = A.distanceTo(B), slack = Math.max(0, L0[i] - dist), sag = Math.min(0.32, Math.sqrt(slack) * 0.9);
          P.copy(A);
          for (let k2 = 0; k2 < SEG; k2++) {
            const t1 = (k2 + 1) / SEG, t0 = k2 / SEG;
            Q.lerpVectors(A, B, t1); Q.y -= sag * 4 * t1 * (1 - t1);
            if (k2 === 0) { P.lerpVectors(A, B, 0); }
            const seg = r.children[k2]; dir.subVectors(Q, P); const len = dir.length() || 1e-4;
            seg.position.copy(P).addScaledVector(dir, 0.5); seg.scale.x = len; seg.quaternion.setFromUnitVectors(ex, dir.divideScalar(len));
            P.copy(Q);
          }
        });
      };
      update(0); curAnims.push(update);
      return g;
    } },
  { name: loc('Desta vez, amarraram', 'That\'s Not Going Anywhere'), desc: loc('Um único envelope preso por quatro cintas enormes.', 'A single envelope held down by four huge straps.'),
    build() { return strappedEnvelope(); } },
];

// ---- "Desta vez, amarraram": um envelope pardo estufado, preso ao teto por quatro cintas de catraca exageradas ----
const ENV = { x0: -2.04, x1: 0.28, hz: 0.72, t: 0.11, puff: 0.27 }, STRAPS = [-1.72, -1.15, -0.58, -0.02], STRAP_W = 0.3;
let envTex = null, strapTex = null;
function canvasT(w, h, draw, relang = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (relang) onLangWeak(t, tt => { const g = tt.image.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h); tt.needsUpdate = true; });   // (carimbos: refeitos na troca de idioma)
  return t;
}
/** Verso do envelope visto de cima (largura do canvas = lateral da van, altura = comprimento; a frente da van fica em cima). */
function envelopeTexture() {
  if (envTex) return envTex;
  envTex = canvasT(640, 1040, (g, W, H) => {
    const lg = g.createLinearGradient(0, 0, W, H); lg.addColorStop(0, '#dcb985'); lg.addColorStop(1, '#cfa66c');
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,80,40' : '255,240,210'},${0.05 + r() * 0.08})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }   // fibras do papel
    // borda de correio aéreo (listras vermelhas e azuis em diagonal)
    const band = 26; let k = 0;
    const stripe = (x, y, w, h, horiz) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let p = -H; p < W + H; p += 44, k++) { g.fillStyle = k % 2 ? '#2f5fa8' : '#c8322a'; g.beginPath(); if (horiz) { g.moveTo(p, y); g.lineTo(p + 22, y); g.lineTo(p + 22 - h, y + h); g.lineTo(p - h, y + h); } else { g.moveTo(x, p); g.lineTo(x + w, p - w); g.lineTo(x + w, p - w + 22); g.lineTo(x, p + 22); } g.fill(); } g.restore(); };
    stripe(0, 0, W, band, true); stripe(0, H - band, W, band, true); stripe(0, 0, band, H, false); stripe(W - band, 0, band, H, false);
    // dobras do verso: as duas abas laterais (triângulos mais escuros) e a aba de cima com a ponta no meio
    const cx = W / 2, cy = H * 0.56;
    g.fillStyle = 'rgba(120,78,34,.16)';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(cx, cy); g.lineTo(0, H); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(W, 0); g.lineTo(cx, cy); g.lineTo(W, H); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,236,200,.18)'; g.beginPath(); g.moveTo(0, H); g.lineTo(cx, cy); g.lineTo(W, H); g.closePath(); g.fill();
    g.fillStyle = 'rgba(150,100,48,.22)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(cx, cy + 18); g.closePath(); g.fill();   // sombra da aba
    g.fillStyle = '#d7b07a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(cx, cy); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(96,60,24,.55)'; g.lineWidth = 4; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(4, 4); g.lineTo(cx, cy); g.lineTo(W - 4, 4); g.stroke();
    g.lineWidth = 3; g.beginPath(); g.moveTo(4, H - 4); g.lineTo(cx - 40, cy + 70); g.moveTo(W - 4, H - 4); g.lineTo(cx + 40, cy + 70); g.stroke();
    // lacre de cera vermelho na ponta da aba
    g.fillStyle = '#a3201b'; g.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.2) { const rr = 52 + Math.sin(a * 5) * 6 + (r() - 0.5) * 4; const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; a ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.fill(); g.fillStyle = '#c42d25'; g.beginPath(); g.arc(cx, cy, 38, 0, 7); g.fill();
    g.strokeStyle = '#7d1612'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, 28, 0, 7); g.stroke();
    g.fillStyle = '#7d1612'; g.font = '900 34px "Trebuchet MS", "DejaVu Sans", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('A', cx, cy + 2);
    // carimbos: NÃO DOBRAR (vermelho) e URGENTE (azul), tortos
    const stamp = (txt, x, y, rot, col, px) => {
      g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 0.82; g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 6;
      g.font = `900 ${px}px "Trebuchet MS", "DejaVu Sans", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(txt).width + 34; g.strokeRect(-w / 2, -px * 0.75, w, px * 1.5); g.fillText(txt, 0, 3); g.restore();
    };
    stamp(L('NÃO DOBRAR', 'DO NOT BEND'), W * 0.5, H * 0.84, -0.12, '#c0281e', 60);
    stamp(L('URGENTE', 'URGENT'), W * 0.32, H * 0.22, 0.16, '#24508f', 46);
  }, true);
  return envTex;
}
function strapTexture() {
  if (strapTex) return strapTex;
  strapTex = canvasT(64, 256, (g, W, H) => {
    g.fillStyle = '#ffcc1c'; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 6) { g.fillStyle = 'rgba(170,105,0,.13)'; g.fillRect(0, y, W, 2); }                // trama da fita
    g.fillStyle = '#c97a00'; g.fillRect(0, 0, 6, H); g.fillRect(W - 6, 0, 6, H);
    g.strokeStyle = 'rgba(90,50,0,.6)'; g.lineWidth = 2; g.setLineDash([7, 5]);
    for (const x of [10, W - 10]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }                    // costura
  });
  strapTex.wrapT = THREE.RepeatWrapping;
  return strapTex;
}
/** Altura do topo estufado do envelope em (x, z) (as cintas apertam). */
function envTop(x, z) {
  const L = ENV.x1 - ENV.x0, u = (x - (ENV.x0 + ENV.x1) / 2) / (L / 2), w = z / ENV.hz;
  const edge = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), 5)) * Math.max(0, 1 - Math.pow(Math.abs(w), 3.2)));   // (almofadado: cheio no meio, fecha nas bordas)
  let pinch = 0; for (const xs of STRAPS) pinch = Math.max(pinch, Math.exp(-Math.pow((x - xs) / 0.2, 2)));
  return Y + ENV.t + ENV.puff * edge * (1 - 0.62 * pinch);
}
function strappedEnvelope() {
  const g = group(), L = ENV.x1 - ENV.x0, xc = (ENV.x0 + ENV.x1) / 2;
  // base (bordas do envelope) e o topo estufado em malha, com o verso desenhado
  g.add(at(box(L, ENV.t - 0.004, 2 * ENV.hz, '#c9a066'), xc, Y + (ENV.t - 0.004) / 2, 0));
  const NX = 60, NZ = 28, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NZ; j++) {
    const x = ENV.x0 + L * i / NX, z = -ENV.hz + 2 * ENV.hz * j / NZ;
    pos.push(x, envTop(x, z), z); uv.push(j / NZ, i / NX);
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = i * (NZ + 1) + j, b = a + NZ + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); tg.setIndex(idx); tg.computeVertexNormals();
  g.add(dynamic(new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ map: envelopeTexture(), roughness: 0.92 }))));
  // as quatro cintas: passam por cima do envelope (seguindo o estufado), descem até o trilho e prendem nele com um gancho
  const sm = new THREE.MeshStandardMaterial({ map: strapTexture(), roughness: 0.7 }), RZ = 0.8, RY = 2.44;
  const METAL = '#8d949c', DARKM = '#3a3d44';
  STRAPS.forEach((xs, k) => {
    const pts = [];
    pts.push([RZ + 0.05, RY - 0.02]);                                                              // por fora do trilho (gancho)
    pts.push([RZ - 0.02, RY + 0.045]);
    for (let j = 0; j <= 24; j++) { const z = ENV.hz - 2 * ENV.hz * j / 24; pts.push([z, envTop(xs, z) + 0.022]); }
    pts.push([-RZ + 0.02, RY + 0.045]); pts.push([-RZ - 0.05, RY - 0.02]);
    const P = [], U = [], I = []; let acc = 0;
    pts.forEach(([z, y], j) => {
      if (j) acc += Math.hypot(z - pts[j - 1][0], y - pts[j - 1][1]);
      for (const sx of [-1, 1]) { P.push(xs + sx * STRAP_W / 2, y, z); U.push(sx < 0 ? 0 : 1, acc * 2.2); }
      if (j) { const a = (j - 1) * 2, b = j * 2; I.push(a, b, a + 1, a + 1, b, b + 1); }
    });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I); geo.computeVertexNormals();
    const st = dynamic(new THREE.Mesh(geo, sm)); g.add(st);
    const under = st.clone(); under.material = new THREE.MeshStandardMaterial({ color: '#b97f0c', roughness: 0.8, side: THREE.BackSide }); g.add(dynamic(under));
    for (const sz of [-1, 1]) {                                                                    // gancho em J abraçando o trilho
      g.add(at(box(STRAP_W * 0.7, 0.05, 0.09, METAL), xs, RY + 0.055, sz * (RZ + 0.0)));
      g.add(at(box(STRAP_W * 0.7, 0.12, 0.035, METAL), xs, RY - 0.005, sz * (RZ + 0.06)));
      g.add(at(box(STRAP_W * 0.7, 0.035, 0.08, METAL), xs, RY - 0.06, sz * (RZ + 0.03)));
    }
    // catraca enorme em cima (alternando o lado) com a alavanca e o punho vermelho
    const bz = k % 2 ? -0.4 : 0.4, by = envTop(xs, bz) + 0.014;
    const rk = group(at(box(STRAP_W + 0.08, 0.06, 0.3, DARKM), 0, 0.03, 0), at(cyl(0.055, 0.055, STRAP_W + 0.14, METAL, 12), 0, 0.075, -0.07, 0, 0, Math.PI / 2),
      at(box(0.045, 0.045, 0.36, METAL), -STRAP_W / 2 - 0.02, 0.1, 0.05, -0.18, 0, 0), at(box(0.045, 0.045, 0.36, METAL), STRAP_W / 2 + 0.02, 0.1, 0.05, -0.18, 0, 0),
      at(box(STRAP_W + 0.08, 0.06, 0.08, '#d8312a'), 0, 0.135, 0.22));
    const slope = Math.atan2(envTop(xs, bz + 0.05) - envTop(xs, bz - 0.05), 0.1);                   // acompanha a curva do envelope
    rk.position.set(xs, by, bz); rk.rotation.set(k % 2 ? slope : -slope, k % 2 ? Math.PI : 0, 0, 'YXZ'); g.add(rk);
    // a sobra da cinta enrolada ao lado da catraca
    g.add(at(cyl(0.07, 0.07, STRAP_W * 0.92, '#e0a215', 14), xs + (k % 2 ? 0.0 : 0.0), envTop(xs, bz * 1.38) + 0.03, bz * 1.38, 0, 0, Math.PI / 2));
  });
  // etiqueta de endereço pendurada na última cinta

  return g;
}

/** Bagageiro `i` (0 = padrão): grupo no espaço do corpo da van. Traz userData.blink / anims (usados por tickRack), pit e squat quando o modelo pede. */
export function buildRack(i = 0, opts = {}) {
  curBlink = []; curAnims = []; curOpts = opts || {};
  const g = (RACK_MODELS[i] || RACK_MODELS[0]).build();
  g.userData.blink = curBlink; g.userData.anims = curAnims; curBlink = null; curAnims = null; curOpts = {};
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
