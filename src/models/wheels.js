// Modelos de roda da van (Shop → Rodas): 9 modelos, o 0 é o padrão (o 8, Rolo de fita, é o mais novo). Eixo da roda = Z local (como na van).
// Só a roda PADRÃO tem as duas cores editáveis (aro/pneu e centro); as outras têm cores próprias, fixas — cada uma é única.
// As cores da padrão são materiais da VAN (cada van tem os seus: wheelMaterials()); sem eles, os compartilhados de antes (setWheelColors).
import * as THREE from 'three';
import { mat, box, cyl, sphere, torus, at, bakeStatic } from './kit.js';
import { L, loc, onLangWeak } from '../i18n.js';

export const WHEEL_R = 0.44, WHEEL_W = 0.36;
export const WHEEL_DEFAULT = { tire: '#1f2023', hub: '#c9ced6' };
/** Materiais compartilhados da roda padrão (Shop → cor do aro e do centro). */
const WM = {
  tire: new THREE.MeshStandardMaterial({ color: WHEEL_DEFAULT.tire, roughness: 0.85, flatShading: true }),
  hub: new THREE.MeshStandardMaterial({ color: WHEEL_DEFAULT.hub, roughness: 0.85, flatShading: true }),
};
export const setWheelColors = c => { if (c && c.tire) WM.tire.color.set(c.tire); if (c && c.hub) WM.hub.color.set(c.hub); };
/** Materiais próprios da roda padrão de uma van (seguem as cores compartilhadas até a van receber um visual: follow = true). */
export function wheelMaterials(follow = true) {
  const m = { tire: WM.tire.clone(), hub: WM.hub.clone() };
  if (follow) { m.tire.color = WM.tire.color; m.hub.color = WM.hub.color; }
  return m;
}

const ax = m => at(m, 0, 0, 0, Math.PI / 2, 0, 0);                        // cilindro com o eixo em Z
const G = (...kids) => { const g = new THREE.Group(); kids.flat().forEach(k => g.add(k)); return g; };
/** n raios que saem do centro (comprimento len), cada um com a cor colorOf(i). Planos em XY, espessura `depth` em Z. */
const spokes = (n, len, thick, depth, colorOf, off = 0, r0 = 0, twist = 0) => Array.from({ length: n }, (_, i) => {
  const a = off + (i / n) * Math.PI * 2, g = new THREE.Group();
  const s = at(box(len, thick, depth, colorOf(i)), r0 + len / 2, 0, 0, twist, 0, 0);
  g.add(s); g.rotation.z = a; return g;
});
const glowMat = c => mat(c, { emissive: c, emissiveIntensity: 1.3 });

export const WHEEL_MODELS = [
  { name: loc('Padrão', 'Standard'), desc: loc('A roda de sempre. Única com cores editáveis (aro e centro).', 'The usual wheel. The only one with editable colors (rim and hub).'),
    build: (m = WM) => G(ax(cyl(WHEEL_R, WHEEL_R, WHEEL_W, m.tire, 12)), ax(cyl(0.22, 0.22, WHEEL_W + 0.04, m.hub, 6))) },
  { name: loc('Esportiva', 'Sport'), desc: loc('Aro cromado com 5 raios vermelhos.', 'Chrome rim with 5 red spokes.'),
    build: () => G(ax(cyl(0.44, 0.44, 0.3, '#1f2023', 18)), ax(cyl(0.34, 0.34, 0.34, '#d9dde3', 20)), ax(cyl(0.29, 0.29, 0.36, '#2b2d33', 20)),
      spokes(5, 0.27, 0.07, 0.38, () => '#e3262e', 0.3), ax(cyl(0.09, 0.09, 0.4, '#e3262e', 12))) },
  { name: loc('Off-road', 'Off-Road'), desc: loc('Pneu grosso com garras e centro laranja.', 'Chunky lugged tire with an orange hub.'),
    build: () => G(ax(cyl(0.4, 0.4, 0.42, '#1b1b1e', 14)),
      Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return at(box(0.1, 0.09, 0.44, '#3a3328'), Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0, 0, 0, a); }),
      ax(cyl(0.2, 0.2, 0.46, '#ff7a1a', 8)), ax(cyl(0.08, 0.08, 0.5, '#2b2d33', 6))) },
  { name: loc('Retrô', 'Whitewall'), desc: loc('Faixa branca no pneu e calota cromada.', 'White-striped tire and a chrome hubcap.'),
    build: () => G(ax(cyl(0.44, 0.44, 0.3, '#1f2023', 22)), ax(cyl(0.37, 0.37, 0.32, '#f4efe3', 22)), ax(cyl(0.29, 0.29, 0.33, '#1f2023', 22)),
      [-1, 1].map(s => { const d = sphere(0.22, '#e4e8ee', 14, 8); d.scale.set(1, 1, 0.45); d.position.z = s * 0.15; return d; })) },
  { name: loc('Turbina', 'Turbine'), desc: loc('Aletas torcidas em verde-água, como uma turbina.', 'Twisted teal fins, like a turbine.'),
    build: () => G(ax(cyl(0.44, 0.44, 0.32, '#1f2023', 18)), ax(cyl(0.34, 0.34, 0.34, '#2b2d33', 20)),
      spokes(8, 0.29, 0.045, 0.34, () => '#19b5b0', 0, 0.04, 0.7), ax(cyl(0.1, 0.1, 0.38, '#19b5b0', 10))) },
  { name: loc('Neon', 'Neon'), desc: loc('Aro escuro com anel de neon ciano brilhando.', 'Dark rim with a glowing cyan neon ring.'),
    build: () => G(ax(cyl(0.44, 0.44, 0.3, '#15171c', 20)), ax(cyl(0.34, 0.34, 0.33, '#0d0f13', 20)),
      [-1, 1].map(s => at(torus(0.28, 0.03, glowMat('#19e3ff'), 6, 28), 0, 0, s * 0.17)), ax(cyl(0.11, 0.11, 0.36, glowMat('#19e3ff'), 12))) },
  { name: loc('Dourada', 'Solid Gold'), desc: loc('Aro dourado com 6 raios grossos.', 'Gold rim with 6 thick spokes.'),
    build: () => G(ax(cyl(0.44, 0.44, 0.3, '#1f2023', 18)), ax(cyl(0.34, 0.34, 0.34, '#e8c24a', 22)), ax(cyl(0.26, 0.26, 0.35, '#7a5c14', 20)),
      spokes(6, 0.26, 0.1, 0.37, () => '#e8c24a', 0.2), ax(cyl(0.11, 0.11, 0.4, '#f1d36b', 8))) },
  { name: loc('Arco-íris', 'Rainbow'), desc: loc('Raios em todas as cores, aro branco.', 'Spokes in every color, white rim.'),
    build: () => G(ax(cyl(0.44, 0.44, 0.3, '#1f2023', 18)), ax(cyl(0.34, 0.34, 0.34, '#f2f2f2', 22)),
      spokes(6, 0.3, 0.12, 0.37, i => ['#e3262e', '#ff7a1a', '#efbf2a', '#3c9d55', '#3a78d4', '#8a55c4'][i]), ax(cyl(0.08, 0.08, 0.4, '#f2f2f2', 10))) },
  { name: loc('Rolo de fita', 'On a Roll'), desc: loc('Um rolo de fita de embalagem no lugar do pneu, com o miolo de papelão à mostra.', 'A roll of packing tape where the tire should be, cardboard core showing.'),
    build: () => tapeRoll() },
];

// ---- Rolo de fita: a fita (banda impressa + camadas nas laterais), o tubo de papelão (miolo) e o cubo da roda lá dentro ----
const TAPE_R0 = 0.27, CORE_R0 = 0.2, TAPE_HW = 0.17, CORE_HW = 0.19;
let tapeMats = null;
function canvasTex(w, h, draw, relang = false) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (relang) onLangWeak(t, tt => { const g = tt.image.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h); tt.needsUpdate = true; });   // (texto: refeito na troca de idioma)
  return t;
}
function tapeMaterials() {
  if (tapeMats) return tapeMats;
  // banda de rodagem: fita parda brilhante com "FRÁGIL" impresso em vermelho (gira com a roda)
  const tread = canvasTex(1024, 128, (g, W, H) => {
    const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, '#b8782f'); lg.addColorStop(0.18, '#d9a253'); lg.addColorStop(0.5, '#e7b768'); lg.addColorStop(0.82, '#d39a4a'); lg.addColorStop(1, '#a96c2a');
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,240,205,.35)'; g.fillRect(0, H * 0.3, W, H * 0.06);                // reflexo da fita
    g.font = '900 58px "Trebuchet MS", "DejaVu Sans", Arial, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
    const word = L('FRÁGIL', 'FRAGILE'), kx = L(1, Math.min(1, 212 / g.measureText(word).width));   // (em inglês: condensa para caber antes da bolinha)
    for (let k = 0; k < 4; k++) {
      const x = (k + 0.5) * W / 4;
      g.fillStyle = 'rgba(150,26,20,.88)'; g.save(); g.translate(x, H / 2 + 4); g.scale(kx, 1); g.fillText(word, 0, 0); g.restore();
      g.fillStyle = 'rgba(150,26,20,.75)'; g.beginPath(); g.arc(x + W / 8, H / 2, 7, 0, 7); g.fill();
    }
    g.strokeStyle = 'rgba(90,52,16,.35)'; g.lineWidth = 3; for (const y of [3, H - 3]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  }, true);
  // laterais da fita: as voltas (anéis finos), mais claras na borda de fora
  const side = canvasTex(256, 256, (g, W) => {
    const c = W / 2, r0 = (TAPE_R0 / WHEEL_R) * c;
    const rg = g.createRadialGradient(c, c, r0, c, c, c); rg.addColorStop(0, '#b07230'); rg.addColorStop(0.5, '#d89b4c'); rg.addColorStop(1, '#ecbd70');
    g.fillStyle = rg; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let rad = r0 + 1.5; rad < c - 1; rad += 1.4 + r() * 1.6) { g.strokeStyle = `rgba(${r() < 0.5 ? '90,50,14' : '255,230,180'},${0.1 + r() * 0.16})`; g.lineWidth = 0.8 + r() * 0.8; g.beginPath(); g.arc(c, c, rad, 0, 7); g.stroke(); }
    g.strokeStyle = 'rgba(255,236,196,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(c, c, c - 1.5, 0, 7); g.stroke();
  });
  // lateral do tubo de papelão: capa de fora, ondulado no meio e capa de dentro
  const core = canvasTex(256, 256, (g, W) => {
    const c = W / 2, ri = (CORE_R0 / TAPE_R0) * c;
    g.fillStyle = '#b98550'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill();
    g.fillStyle = '#a5723f'; g.beginPath(); g.arc(c, c, c - 7, 0, 7); g.fill();
    g.fillStyle = '#c99761'; g.beginPath(); g.arc(c, c, ri + 6, 0, 7); g.fill();
    const mid = (c - 7 + ri + 6) / 2, amp = (c - 7 - ri - 6) / 2 - 1.5;                       // a onda do papelão (miolo corrugado)
    g.strokeStyle = '#7d5228'; g.lineWidth = 2.6; g.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.02) { const rr = mid + amp * Math.sin(a * 46); const x = c + Math.cos(a) * rr, y = c + Math.sin(a) * rr; a ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    g.strokeStyle = 'rgba(70,44,20,.6)'; g.lineWidth = 2; for (const rr of [c - 1.5, c - 7, ri + 6, ri + 1]) { g.beginPath(); g.arc(c, c, rr, 0, 7); g.stroke(); }
  });
  const coreOut = canvasTex(256, 32, (g, W, H) => { g.fillStyle = '#b98550'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(80,50,20,.25)'; for (let x = 0; x < W; x += 9) g.fillRect(x, 0, 2, H); });
  tapeMats = {
    tread: new THREE.MeshStandardMaterial({ map: tread, roughness: 0.32, metalness: 0.02 }),
    side: new THREE.MeshStandardMaterial({ map: side, roughness: 0.38, metalness: 0.02 }),
    core: new THREE.MeshStandardMaterial({ map: core, roughness: 0.95 }),
    coreOut: new THREE.MeshStandardMaterial({ map: coreOut, roughness: 0.95 }),
    coreIn: new THREE.MeshStandardMaterial({ color: '#6e4a28', roughness: 1, side: THREE.BackSide }),
    hub: new THREE.MeshStandardMaterial({ color: '#33363c', roughness: 0.7 }),
    cap: new THREE.MeshStandardMaterial({ color: '#c9ced6', roughness: 0.35, metalness: 0.5 }),
    tab: new THREE.MeshStandardMaterial({ color: '#d7a04f', roughness: 0.35, side: THREE.DoubleSide }),
  };
  return tapeMats;
}
function tapeRoll() {
  const M = tapeMaterials(), g = new THREE.Group();
  const tread = new THREE.Mesh(new THREE.CylinderGeometry(WHEEL_R, WHEEL_R, 2 * TAPE_HW, 48, 1, true), M.tread);
  g.add(ax(tread));
  for (const s of [1, -1]) {
    const f = new THREE.Mesh(new THREE.RingGeometry(TAPE_R0, WHEEL_R, 48, 1), M.side); f.position.z = s * TAPE_HW; if (s < 0) f.rotation.y = Math.PI; g.add(f);
    const c = new THREE.Mesh(new THREE.RingGeometry(CORE_R0, TAPE_R0, 40, 1), M.core); c.position.z = s * CORE_HW; if (s < 0) c.rotation.y = Math.PI; g.add(c);
  }
  g.add(ax(new THREE.Mesh(new THREE.CylinderGeometry(TAPE_R0 + 0.002, TAPE_R0 + 0.002, 2 * CORE_HW, 40, 1, true), M.coreOut)));   // (a parte do tubo que sai da fita)
  g.add(ax(new THREE.Mesh(new THREE.CylinderGeometry(CORE_R0, CORE_R0, 2 * CORE_HW, 40, 1, true), M.coreIn)));                 // por dentro do tubo
  g.add(ax(cyl(CORE_R0 - 0.005, CORE_R0 - 0.005, 0.2, M.hub, 20)));                                                          // o cubo da roda, mais para dentro
  for (const s of [1, -1]) {
    g.add(at(cyl(0.075, 0.09, 0.05, M.cap, 14), 0, 0, s * 0.115, Math.PI / 2, 0, 0));
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; g.add(at(cyl(0.022, 0.022, 0.03, M.cap, 6), Math.cos(a) * 0.13, Math.sin(a) * 0.13, s * 0.105, Math.PI / 2, 0, 0)); }
  }
  // a ponta da fita, solta, levantando um pouco da banda (no referencial girado: +X = para fora, +Y = ao longo da banda)
  const tw = new THREE.Group(); tw.rotation.z = 0.9;
  const tg = new THREE.Group(); tg.position.set(WHEEL_R + 0.006, 0.02, 0); tg.rotation.z = 0.3;
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.2, 0.3), M.tab); flap.position.y = 0.1; tg.add(flap);
  tw.add(tg); g.add(tw);
  return bakeStatic(g);                                   // (peças fixas na roda: uma malha por material, 18 → 8 por roda)
}

/** Roda `i` (0 = padrão), pronta para colocar num pivô. `mats` = materiais próprios da roda padrão (wheelMaterials()). */
export function buildWheel(i = 0, mats) {
  const m = WHEEL_MODELS[i] || WHEEL_MODELS[0];
  const g = m.build(mats || WM);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
