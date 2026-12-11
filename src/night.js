// Nível 19 (Bairro Penumbra): o bairro do Fluxo (10×10, avenida central, trânsito) sempre à noite.
//  - luz: céu escuro, lua azulada, ambiente mínimo; asfalto "molhado" (mais liso e escuro) com reflexos coloridos simples no chão;
//  - postes nas esquinas dos lotes, vitrines acesas nas lojas, letreiros nas lojas e painéis luminosos (marcas fictícias e ADRESS):
//    grandes na avenida e no cruzamento central (paredes de trás/laterais dos prédios e outdoors nas pracinhas), poucos nas ruas
//    menores; alguns alternam 2–3 anúncios devagar ou têm um letreiro correndo. Nunca na frente/topo das construções (pistas).
//  - apagões: de tempos em tempos uma região (3×3 regiões) apaga postes, anúncios e vitrines por ~8 s e volta aos poucos;
//  - faróis da van (2 luzes) e uma luz fraca em volta do personagem a pé.
import * as THREE from 'three';
import { GRID, LOT, WALK, slotOrigin, GAS_LIST, WARE_LIST, FLUX } from './layout.js';
import { HOUSES } from './data.js';
import { disposeTree, relangTexture } from './models/kit.js';
import { L } from './i18n.js';

const ADS = [
  { t: 'ADRESS', s: 'Entregas que chegam (quase sempre)', se: 'Deliveries that arrive (mostly)', sv: 'Arrives (mostly)', bg: ['#ff7a1a', '#c84a00'], fg: '#fff3d6', sym: 'box' },
  { t: 'ADRESS', s: 'Errou a casa? A gente volta!', se: 'Wrong house? We\'ll be back!', sv: 'We\'ll be back!', bg: ['#2b1a0e', '#5a3010'], fg: '#ff9a3a', sym: 'van' },
  { t: 'NEBULA COLA', s: 'Gelada como o espaço', se: 'Cold as outer space', sv: 'Cold as space', bg: ['#d81e3a', '#7a0a1e'], fg: '#ffffff', sym: 'star' },
  { t: 'PIZZA ROMA', s: 'Saindo do forno 24h', se: 'Fresh out of the oven, 24/7', sv: 'Oven-fresh 24/7', bg: ['#f2c14a', '#c8602a'], fg: '#3a1a0a', sym: 'pizza' },
  { t: 'CINE ESTRELA', s: 'Hoje: O Carteiro Perdido', te: 'STAR CINEMA', se: 'Tonight: The Lost Mailman', sv: 'The Lost Mailman', bg: ['#2a1a5a', '#0a0a2a'], fg: '#ffd84a', sym: 'star' },
  { t: 'PANDA SUSHI', s: 'Peça já', se: 'Order now', bg: ['#1a1a1a', '#3a3a3a'], fg: '#ffffff', sym: 'circle' },
  { t: 'LUMI TV', s: 'Mais cores por pixel', se: 'More color per pixel', sv: 'More color/pixel', bg: ['#1aa8c8', '#0a4a8a'], fg: '#ffffff', sym: 'tv' },
  { t: 'BURGER BOOM', s: 'Duplo, triplo, BOOM', se: 'Double, triple, BOOM', sv: '2x, 3x, BOOM', bg: ['#ffcf3a', '#e8541a'], fg: '#4a1a0a', sym: 'circle' },
  { t: 'SONO BOM', s: 'Colchões que abraçam', te: 'SOUND SLEEP', se: 'Mattresses that hug back', sv: 'Beds that hug back', bg: ['#6a4ac8', '#2a1a6a'], fg: '#f4ecff', sym: 'moon' },
  { t: 'CAFÉ LUA', s: 'Aberto até o sol nascer', te: 'MOON CAFÉ', se: 'Open till sunrise', bg: ['#4a2a1a', '#1a0a04'], fg: '#ffd9a0', sym: 'moon' },
  { t: 'TÁXI JÁ', s: 'Chama que a gente vem', te: 'TAXI NOW', se: 'You call, we come', bg: ['#f4d020', '#c8a000'], fg: '#1a1a1a', sym: 'circle' },
  { t: 'BANCO ARCO', s: 'Seu dinheiro em boas mãos', te: 'ARC BANK', se: 'Your money in good hands', sv: 'In good hands', bg: ['#1a7a5a', '#0a3a2a'], fg: '#e8fff4', sym: 'arc' },
  { t: 'ADRESS', s: 'Quase no endereço certo', se: 'Almost the right address', sv: 'Right-ish address', bg: ['#ff7a1a', '#7a2a00'], fg: '#ffffff', sym: 'van' },
  { t: 'MERCADO BOM PREÇO', s: 'Aberto 24 horas', te: 'FAIR PRICE MARKET', se: 'Open 24 hours', bg: ['#2a8a3a', '#0a4a1a'], fg: '#fff8c0', sym: 'circle' },
  { t: 'VANS VELOZ', s: 'Alugue a sua hoje', te: 'SWIFT VANS', se: 'Rent yours today', bg: ['#2a4ac8', '#0a1a6a'], fg: '#ffffff', sym: 'van' },
  { t: 'LAVA-JATO BRILHO', s: 'Sua van brilhando', te: 'SPARKLE CAR WASH', se: 'Your van, sparkling', sv: 'Sparkling vans', bg: ['#1ac8c8', '#0a6a7a'], fg: '#ffffff', sym: 'star' },
];
// Neon de cada comércio: o mesmo nome do letreiro do prédio (models/shop.js), numa cor própria, e um símbolo do ramo no letreiro
// lateral. (Antes o neon era sorteado e contradizia o comércio: "SORVETES" numa barbearia.)
const SHOP_NEON = {
  32: { name: 'PADARIA', col: '#ffb35c', pic: 'bread', word: 'PÃO QUENTE', en: 'BAKERY', wordEn: 'HOT BREAD' },
  33: { name: 'FARMÁCIA', col: '#3dff8a', pic: 'cross', word: '24 HORAS', en: 'PHARMACY', wordEn: '24 HOURS' },
  34: { name: 'RÁDIO E TV', col: '#b98aff', pic: 'tv', word: 'CONSERTOS', en: 'RADIO & TV', wordEn: 'REPAIRS' },
  35: { name: 'SORVETERIA', col: '#ff8ae0', pic: 'cone', word: 'SORVETES', en: 'ICE CREAM', wordEn: 'SCOOPS' },
  36: { name: 'MERCADINHO', col: '#ffd84a', pic: 'cart', word: 'ABERTO', en: 'MINI MART', wordEn: 'OPEN' },
  37: { name: 'PAPELARIA', col: '#7aa4ff', pic: 'pencil', word: 'CADERNOS', en: 'STATIONERY', wordEn: 'NOTEBOOKS' },
  66: { name: 'FLORICULTURA', col: '#c9ff4a', pic: 'flower', word: 'FLORES', en: 'FLORIST', wordEn: 'FLOWERS' },
  67: { name: 'LANCHONETE', col: '#ff7a3a', pic: 'burger', word: 'LANCHES', en: 'DINER', wordEn: 'BURGERS' },
  68: { name: 'BARBEARIA', col: '#ff4a4a', pic: 'scissors', word: 'CORTE E BARBA', en: 'BARBER', wordEn: 'CUT & SHAVE' },
  69: { name: 'LAVANDERIA', col: '#6ad8ff', pic: 'shirt', word: 'LAVA E SECA', en: 'LAUNDROMAT', wordEn: 'WASH & DRY' },
};
const SHOP_NEON_FALLBACK = { name: 'ABERTO', col: '#ffd84a', pic: 'cart', word: 'ABERTO', en: 'OPEN', wordEn: 'OPEN' };

const texCache = new Map();
function adTexture(ad, vertical) {
  const key = ad.t + ad.s + (vertical ? 'v' : 'h');
  if (texCache.has(key)) return texCache.get(key);
  const w = vertical ? 256 : 512, h = vertical ? 512 : 256, c = document.createElement('canvas'); c.width = w; c.height = h;
  drawAd(c, ad, vertical);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texCache.set(key, t);
  return relangTexture(t, cv => drawAd(cv, ad, vertical));                                     // (redesenha na troca de idioma)
}
/** Desenha o anúncio no idioma atual (marca e frase: ad.t/ad.s em português, ad.te/ad.se em inglês; sv = frase curta do painel em pé). */
function drawAd(c, ad, vertical) {
  const w = c.width, h = c.height, g = c.getContext('2d');
  g.clearRect(0, 0, w, h); g.shadowBlur = 0;
  const T = L(ad.t, ad.te || ad.t), S = L(ad.s, ad.se || ad.s);
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, ad.bg[0]); gr.addColorStop(1, ad.bg[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = ad.fg; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = ad.fg; g.strokeStyle = ad.fg; g.lineWidth = 7;
  const sx = vertical ? w / 2 : 90, sy = vertical ? 130 : h / 2, R = 50;                       // símbolo simples
  g.beginPath();
  if (ad.sym === 'star') { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? R * 0.45 : R; g.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } g.closePath(); g.fill(); }
  else if (ad.sym === 'box') { g.fillRect(sx - R, sy - R * 0.7, R * 2, R * 1.4); g.fillStyle = ad.bg[1]; g.fillRect(sx - 8, sy - R * 0.7, 16, R * 1.4); }
  else if (ad.sym === 'van') { g.fillRect(sx - R, sy - R * 0.5, R * 1.5, R); g.fillRect(sx + R * 0.5, sy - R * 0.2, R * 0.6, R * 0.7); g.fillStyle = ad.bg[1]; for (const dx of [-R * 0.55, R * 0.6]) { g.beginPath(); g.arc(sx + dx, sy + R * 0.55, 13, 0, 7); g.fill(); } }
  else if (ad.sym === 'pizza') { g.moveTo(sx, sy - R); g.lineTo(sx + R * 0.9, sy + R * 0.7); g.lineTo(sx - R * 0.9, sy + R * 0.7); g.closePath(); g.fill(); }
  else if (ad.sym === 'tv') { g.strokeRect(sx - R, sy - R * 0.7, R * 2, R * 1.3); g.moveTo(sx - 20, sy - R * 1.1); g.lineTo(sx, sy - R * 0.7); g.lineTo(sx + 20, sy - R * 1.1); g.stroke(); }
  else if (ad.sym === 'moon') { g.arc(sx, sy, R, 0, 7); g.fill(); g.fillStyle = ad.bg[0]; g.beginPath(); g.arc(sx + 22, sy - 12, R * 0.85, 0, 7); g.fill(); }
  else if (ad.sym === 'arc') { g.arc(sx, sy + R * 0.5, R, Math.PI, 0); g.stroke(); }
  else { g.arc(sx, sy, R * 0.8, 0, 7); g.fill(); }
  g.fillStyle = ad.fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  const fit = (txt, max, size) => { let s = size; do { g.font = `900 ${s}px "Trebuchet MS", sans-serif`; s -= 2; } while (g.measureText(txt).width > max && s > 12); };
  if (vertical) {
    const words = T.split(' '), SV = L(S, ad.sv || S);
    words.forEach((wd, i) => { fit(wd, w - 40, 64); g.fillText(wd, w / 2, 260 + i * 66); });
    fit(SV, w - 30, 24); g.font = g.font.replace('900', '700'); g.fillText(SV.length > 18 ? SV.slice(0, 18) + '…' : SV, w / 2, 460);
  } else {
    fit(T, w - 200, 76); g.fillText(T, (w + 150) / 2, h / 2 - 28);
    fit(S, w - 200, 30); g.font = g.font.replace('900', '700'); g.fillText(S, (w + 150) / 2, h / 2 + 46);
  }
}
function signTexture(n, col) {
  const key = 'sign' + n.name + col; if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  drawSign(c, n, col);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; texCache.set(key, t);
  return relangTexture(t, cv => drawSign(cv, n, col));
}
function drawSign(c, n, col) {
  const g = c.getContext('2d'), txt = L(n.name, n.en || n.name);
  g.clearRect(0, 0, 512, 96); g.shadowBlur = 0;
  g.fillStyle = '#120a14'; g.fillRect(0, 0, 512, 96); g.shadowColor = col; g.shadowBlur = 18; g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 5;
  g.strokeRect(9, 9, 494, 78); g.textAlign = 'center'; g.textBaseline = 'middle';
  let px = 62; do { g.font = `900 ${px}px "Trebuchet MS", sans-serif`; px -= 2; } while (g.measureText(txt).width > 450 && px > 20);   // (nomes longos cabem)
  g.fillText(txt, 256, 50);
}
/** Letreiro lateral do comércio: símbolo do ramo em neon e uma palavra embaixo (vertical, 256 × 512). */
function picTexture(n) {
  const key = 'pic' + n.pic + n.col; if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  drawPic(c, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; texCache.set(key, t);
  return relangTexture(t, cv => drawPic(cv, n));
}
function drawPic(c, n) {
  const g = c.getContext('2d'), word = L(n.word, n.wordEn || n.word);
  g.clearRect(0, 0, 256, 512); g.shadowBlur = 0;
  g.fillStyle = '#120a14'; g.fillRect(0, 0, 256, 512);
  g.shadowColor = n.col; g.shadowBlur = 20; g.strokeStyle = n.col; g.fillStyle = n.col; g.lineWidth = 10; g.lineJoin = g.lineCap = 'round';
  g.strokeRect(12, 12, 232, 488);
  const X = 128, Y = 200, P = () => g.beginPath();
  switch (n.pic) {
    case 'bread': P(); g.ellipse(X, Y, 84, 46, 0, 0, 7); g.stroke(); for (const dx of [-36, 0, 36]) { P(); g.moveTo(X + dx - 14, Y - 22); g.lineTo(X + dx + 14, Y + 18); g.stroke(); } break;
    case 'cross': g.fillRect(X - 26, Y - 80, 52, 160); g.fillRect(X - 80, Y - 26, 160, 52); break;
    case 'tv': g.strokeRect(X - 80, Y - 50, 160, 110); P(); g.moveTo(X - 40, Y - 110); g.lineTo(X, Y - 52); g.lineTo(X + 40, Y - 110); g.stroke(); P(); g.arc(X + 56, Y + 30, 9, 0, 7); g.fill(); break;
    case 'cone': P(); g.moveTo(X - 50, Y - 10); g.lineTo(X, Y + 110); g.lineTo(X + 50, Y - 10); g.closePath(); g.stroke(); P(); g.arc(X, Y - 40, 50, Math.PI * 0.95, Math.PI * 2.05); g.closePath(); g.stroke(); break;
    case 'cart': P(); g.moveTo(X - 100, Y - 70); g.lineTo(X - 70, Y - 70); g.lineTo(X - 44, Y + 40); g.lineTo(X + 76, Y + 40); g.lineTo(X + 92, Y - 40); g.lineTo(X - 58, Y - 40); g.stroke(); for (const dx of [-30, 56]) { P(); g.arc(X + dx, Y + 72, 15, 0, 7); g.stroke(); } break;
    case 'pencil': g.save(); g.translate(X, Y); g.rotate(-0.6); g.strokeRect(-24, -100, 48, 150); P(); g.moveTo(-24, 50); g.lineTo(0, 100); g.lineTo(24, 50); g.stroke(); g.restore(); break;
    case 'flower': for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; P(); g.arc(X + Math.cos(a) * 44, Y - 20 + Math.sin(a) * 44, 28, 0, 7); g.stroke(); } P(); g.arc(X, Y - 20, 18, 0, 7); g.fill(); P(); g.moveTo(X, Y + 30); g.lineTo(X, Y + 120); g.stroke(); break;
    case 'burger': P(); g.arc(X, Y - 10, 80, Math.PI, 0); g.closePath(); g.stroke(); P(); g.moveTo(X - 88, Y + 22); for (let k = 0; k <= 8; k++) g.lineTo(X - 88 + k * 22, Y + 22 + (k % 2 ? 12 : 0)); g.stroke(); g.strokeRect(X - 84, Y + 46, 168, 34); break;
    case 'scissors': for (const dy of [-1, 1]) { P(); g.arc(X - 50, Y + dy * 46, 28, 0, 7); g.stroke(); P(); g.moveTo(X - 26, Y + dy * 30); g.lineTo(X + 96, Y - dy * 40); g.stroke(); } break;
    case 'shirt': P(); g.moveTo(X - 40, Y - 80); g.lineTo(X - 96, Y - 44); g.lineTo(X - 72, Y - 6); g.lineTo(X - 52, Y - 20); g.lineTo(X - 52, Y + 90); g.lineTo(X + 52, Y + 90); g.lineTo(X + 52, Y - 20); g.lineTo(X + 72, Y - 6); g.lineTo(X + 96, Y - 44); g.lineTo(X + 40, Y - 80); g.quadraticCurveTo(X, Y - 46, X - 40, Y - 80); g.stroke(); break;
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  let px = 46; do { g.font = `900 ${px}px "Trebuchet MS", sans-serif`; px -= 2; } while (g.measureText(word).width > 210 && px > 16);
  g.fillText(word, X, 410);
}
function tickerTexture() {
  const key = 'ticker'; if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas'); c.width = 1024; c.height = 64;
  const draw = cv => {                                                                          // (redesenha na troca de idioma)
    const g = cv.getContext('2d');
    g.fillStyle = '#0a0a0a'; g.fillRect(0, 0, 1024, 64); g.fillStyle = '#ffb02a'; g.font = '900 40px "Trebuchet MS", sans-serif'; g.textBaseline = 'middle';
    g.fillText(L('★ ADRESS: sua encomenda está a caminho ★ PIZZA ROMA 24h ★ NEBULA COLA ★ CINE ESTRELA ★',
      '★ ADRESS: your parcel is on its way ★ PIZZA ROMA 24/7 ★ NEBULA COLA ★ STAR CINEMA ★'), 10, 34);
  };
  draw(c);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(0.5, 1); texCache.set(key, t);
  return relangTexture(t, draw);
}
function glowTex() {
  if (texCache.has('glow')) return texCache.get('glow');
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; texCache.set('glow', t); return t;
}

const REGIONS = 9;
const BLADE_GEO = new THREE.PlaneGeometry(1.3, 2.6); BLADE_GEO.userData.keep = true;
const WIN_GEO = new THREE.PlaneGeometry(1.0, 0.9);
const regionOf = (x, z, M) => Math.min(2, Math.floor(x / M * 3)) * 3 + Math.min(2, Math.floor(z / M * 3));

export function createNight() {
  let world = null, root = null, M = 1, t = 0;
  const regions = [...Array(REGIONS)].map(() => ({ k: 1, mats: [], sprites: [] }));
  let blackout = null, nextBlackout = 14;
  const panels = [];                                 // { mats:[…], ads, cur, timer, mesh }
const POLE_GEO = new THREE.CylinderGeometry(0.11, 0.14, 5.6, 6), POLE_MAT = new THREE.MeshStandardMaterial({ color: '#3a3d46', roughness: 0.6 });
  const BULB_GEO = new THREE.SphereGeometry(0.36, 8, 6); POLE_GEO.userData.keep = POLE_MAT.userData.keep = BULB_GEO.userData.keep = true;
  const camBoxes = [];
  const poles = [];                                  // postes da composição atual (main.js: obstáculos de quem anda a pé)
  const lights = [];                                 // fontes de luz (postes, painéis, letreiros): as mais perto viram luz de verdade
  const pool = [...Array(12)].map(() => new THREE.PointLight('#ffffff', 0, 34, 1.3));   // poucas luzes dinâmicas (sempre as mesmas 12)
  let ticker = null;
  // faróis da van e luz do personagem (criados uma vez; só ligados no Penumbra)
  const heads = [], walkLight = new THREE.PointLight('#ffe2b0', 6, 9, 1.6);
  walkLight.visible = false;

  const winMats = {};                               // janelas acesas: 1 material por região e cor (apagam juntas)
  const winMat = (r, c) => winMats[r + c] || (winMats[r + c] = reg(r, new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 0.85 })));
  const reg = (r, m) => { regions[r].mats.push(m); m.userData.base = (m.color && m.color.clone()) || null; m.userData.op = m.opacity; return m; };

  function addLamp(x, z) {
    poles.push({ x0: x - 0.15, x1: x + 0.15, z0: z - 0.15, z1: z + 0.15, r: 0.15, cx: x, cz: z });   // (colisão a pé)
    const r = regionOf(x, z, M), pole = new THREE.Mesh(POLE_GEO, POLE_MAT);   // (geometria/material únicos para todos os postes)
    pole.position.set(x, 2.8, z); root.add(pole);
    const bulb = new THREE.Mesh(BULB_GEO, reg(r, new THREE.MeshBasicMaterial({ color: '#ffe0a0', toneMapped: false })));
    bulb.position.set(x, 5.25, z); root.add(bulb);
    const sp = new THREE.Sprite(reg(r, new THREE.SpriteMaterial({ map: glowTex(), color: '#ffc870', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.8 })));
    sp.scale.setScalar(4.2); sp.position.copy(bulb.position); root.add(sp);
    groundGlow(x, z, '#ffc878', 17, 0.6, r);                          // poça de luz na rua e na calçada
    groundGlow(x, z, '#fff0c8', 6, 0.5, r);
    lights.push({ x, y: 5, z, c: '#ffd59a', i: 30, r });
  }
  const glowMats = new Map(), glowGeos = new Map();                // (poças iguais na mesma região dividem material; tamanhos iguais, geometria)
  function groundGlow(x, z, col, size, op, r, sx = 1, sz = 1) {           // reflexo simples no asfalto molhado
    const gk = size * sx + 'x' + size * sz, mk = r + '|' + col + '|' + op;
    let geo = glowGeos.get(gk); if (!geo) { geo = new THREE.PlaneGeometry(size * sx, size * sz); geo.userData.keep = true; glowGeos.set(gk, geo); }
    let gm = glowMats.get(mk);
    if (!gm) { gm = reg(r, new THREE.MeshBasicMaterial({ map: glowTex(), color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); glowMats.set(mk, gm); }
    const m = new THREE.Mesh(geo, gm);
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.05, z); root.add(m);
  }
  /** Painel luminoso: plano com 1–3 anúncios (alternam devagar) virado para (nx, nz). */
  function addPanel(x, y, z, w, h, nx, nz, ads, vertical) {
    const r = regionOf(x, z, M), mat = reg(r, new THREE.MeshBasicMaterial({ map: adTexture(ads[0], vertical), toneMapped: false }));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = Math.atan2(nx, nz); root.add(m);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.2), new THREE.MeshStandardMaterial({ color: '#1a1c22', roughness: 0.7 }));
    frame.position.set(x - nx * 0.12, y, z - nz * 0.12); frame.rotation.y = m.rotation.y; root.add(frame);
    if (ads.length > 1) panels.push({ mat, ads, vertical, r, cur: 0, timer: 5 + Math.random() * 4, fade: 0 });
    const gx = x + nx * (h * 0.4 + 3), gz = z + nz * (h * 0.4 + 3);
    groundGlow(gx, gz, ads[0].bg[0], Math.max(w, 6) * 1.6, 0.45, r, Math.abs(nz) > 0.5 ? 1.3 : 0.8, Math.abs(nz) > 0.5 ? 0.8 : 1.3);   // reflexo no asfalto
    lights.push({ x: x + nx * 3, y, z: z + nz * 3, c: ads[0].bg[0], i: 22 + w * h, r });
    return m;
  }
  /** Letreiro perpendicular à fachada (visível de quem passa pela rua), com braço de apoio. `ad` = anúncio ou textura pronta. */
  function addBlade(x, y, z, ad, r) {
    const mat = reg(r, new THREE.MeshBasicMaterial({ map: ad.isTexture ? ad : adTexture(ad, true), toneMapped: false }));
    for (const ry of [Math.PI / 2, -Math.PI / 2]) {                 // duas faces (texto legível dos dois lados, nunca espelhado)
      const m = new THREE.Mesh(BLADE_GEO, mat); m.position.set(x + Math.sin(ry) * 0.02, y, z); m.rotation.y = ry; root.add(m);
    }
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.6), new THREE.MeshStandardMaterial({ color: '#2a2d34' })); arm.position.set(x, y + 1.35, z - 0.2); root.add(arm);
    lights.push({ x, y, z: z + 1, c: ad.isTexture ? ad.userData.col : ad.bg[0], i: 8, r });
  }
  /** Marquise iluminada sobre a entrada (luz quente por baixo e no chão). */
  function addMarquee(x, z, w, r) {
    // (usa a marquise que o prédio já tem: 3,4 × 1,6, y 2,62..2,82 — antes uma caixa extra atravessava a sacada do 1º andar)
    const lit = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, 1.2), reg(r, new THREE.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false }))); lit.rotation.x = Math.PI / 2; lit.position.set(x, 2.605, z + 0.8); root.add(lit);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, 0.06), reg(r, new THREE.MeshBasicMaterial({ color: '#ffd070', toneMapped: false }))); edge.position.set(x, 2.72, z + 1.63); root.add(edge);
    groundGlow(x, z + 2.5, '#ffd090', 9, 0.5, r, 1.3, 0.8);
    lights.push({ x, y: 2.6, z: z + 2, c: '#ffd59a', i: 14, r });
  }
  const pickAds = (n, rnd) => { const out = []; while (out.length < n) { const a = ADS[Math.floor(rnd() * ADS.length)]; if (!out.includes(a)) out.push(a); } return out; };

  return {
    poles, camBoxes,
    /** Prepara um mundo do Penumbra (uma vez): luzes da noite e asfalto molhado. */
    setup(w) {
      world = w; const sc = w.scene;
      sc.background = new THREE.Color('#0c1428'); if (sc.fog) sc.fog.color.set('#0c1428');
      if (w.sunLight) { w.sunLight.intensity = 1.25; w.sunLight.color.set('#a8bcff'); }
      const hemi = sc.children.find(o => o.isHemisphereLight); if (hemi) { hemi.intensity = 1.9; hemi.color.set('#8a9ad0'); hemi.groundColor.set('#3a3644'); }   // ambiente azulado: fachadas, portas e pistas legíveis
      const sun = sc.getObjectByName('sun'); if (sun) sun.visible = false;
      if (w.setNight) w.setNight(true);                                  // arredores: janelas acesas, postes e faróis (world.js)
      sc.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString() === '5d6470') { o.material = o.material.clone(); o.material.color.set('#3a404c'); o.material.roughness = 0.2; o.material.metalness = 0.35; } });
      // grama de fora do bairro (e do parque em volta): à noite ela recua — antes ficava verde-clara como de dia, mais clara
      // que o próprio bairro (os gramados dos lotes continuam como estão: são parte das pistas)
      const GRASS_OUT = new Set(['7fb158', '79ab53', '86b85e', '669347']), night = new THREE.Color('#14202e'), dark = new Map();
      sc.traverse(o => {
        if (!o.isMesh || !o.material || !o.material.color || !GRASS_OUT.has(o.material.color.getHexString())) return;
        let m = dark.get(o.material); if (!m) { m = o.material.clone(); m.color.multiplyScalar(0.42).lerp(night, 0.25); dark.set(o.material, m); }
        o.material = m;
      });
      // estrelinhas
      const N = 500, p = new Float32Array(N * 3); let s = 9; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < N; i++) { const v = new THREE.Vector3(rnd() - 0.5, rnd() * 0.6 + 0.15, rnd() - 0.5).normalize().multiplyScalar(1200); p.set([v.x + 100, v.y, v.z + 100], i * 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      const stars = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false })); stars.frustumCulled = false; sc.add(stars);
    },
    /** Monta postes, vitrines, letreiros e painéis para a composição da partida (game.layout). */
    layout(w, game, MAPW) {
      world = w; M = MAPW;
      if (root) { if (root.parent) root.parent.remove(root); disposeTree(root); }   // (a composição anterior sai da memória)
      root = new THREE.Group(); root.name = 'night'; w.scene.add(root);
      for (const k in winMats) delete winMats[k];
      regions.forEach(r => { r.mats.length = 0; r.k = 1; }); panels.length = 0; lights.length = 0; poles.length = 0; glowMats.clear(); camBoxes.length = 0;
      for (const l of pool) w.scene.add(l); blackout = null; nextBlackout = 12 + Math.random() * 8;
      let sd = 31; const rnd = () => (sd = (sd * 16807 + 7) % 2147483647) / 2147483647;
      const skip = new Set([...GAS_LIST.flatMap(g => g.slots), ...WARE_LIST.flatMap(g => g.slots)]);
      const mid = Math.floor(GRID / 2), ROW = FLUX ? FLUX.row : 5;
      for (let s = 0; s < GRID * GRID; s++) {
        const r = Math.floor(s / GRID), c = s % GRID; if (r === ROW) continue;
        const o = slotOrigin(s);
        if (!skip.has(s)) { addLamp(o.x - WALK * 0.5, o.z - WALK * 0.5); addLamp(o.x + LOT * 0.22, o.z + LOT + WALK * 0.5); }   // postes: esquina do lote e na calçada da frente (longe do portão)
        const h = game.layout[s], H = h >= 0 ? HOUSES[h] : null;
        const nearAve = r === ROW - 1 || r === ROW + 1, central = nearAve && (c === mid - 1 || c === mid);
        if (FLUX && FLUX.parks.includes(s) && (r === ROW + 1 || r === ROW - 2 || r === ROW + 2)) {                    // outdoor grande na pracinha
          const dir = r < ROW ? 1 : -1, z = o.z + (dir > 0 ? LOT - 3 : 3), x = o.x + LOT / 2;
          for (const dx of [-3.4, 3.4]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 7, 6), new THREE.MeshStandardMaterial({ color: '#2a2d34' })); pl.position.set(x + dx, 3.5, z); root.add(pl); }
          camBoxes.push([x - 5.8, z - 0.6, x + 5.8, z + 0.6, 11.6]);       // (a câmera não fica atrás do painel)
          addPanel(x, 8.8, z, 11, 5.4, 0, dir, pickAds(r === ROW + 1 ? 3 : 2, rnd), false);
        }
        if (!H || skip.has(s)) continue;
        if (H.kind === 'shop') {                                                           // vitrine acesa + letreiro na fachada
          const rg = regionOf(o.x + 8.6, o.z + 9, M);
          const vit = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 2.6), reg(rg, new THREE.MeshBasicMaterial({ color: '#ffd28a', transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
          vit.position.set(o.x + 8.6, 1.5, o.z + 8.66); root.add(vit); vit.material.opacity = vit.material.userData.op = 0.6;
          const nn = SHOP_NEON[h] || SHOP_NEON_FALLBACK, pt = picTexture(nn); pt.userData.col = nn.col;
          addBlade(o.x + 13.6, 4.4, o.z + 9.2, pt, rg);                                     // letreiro lateral: o símbolo do ramo
          lights.push({ x: o.x + 8.6, y: 2, z: o.z + 11, c: '#ffc880', i: 10, r: rg });
          // neon por cima do letreiro do prédio (mesmo nome, mesmo lugar: entre o toldo e as janelas de cima, sem cobri-las)
          const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.86), reg(rg, new THREE.MeshBasicMaterial({ map: signTexture(nn, nn.col), toneMapped: false })));
          sg.position.set(o.x + 8.6, 0.12 + 3.2 + 0.9, o.z + 8.67); root.add(sg);
          groundGlow(o.x + 8.6, o.z + LOT + 2, '#ffc070', 11, 0.45, rg, 1.4, 0.8);
        } else if (H.kind === 'house') {                                                   // casas: luz da entrada, caminho iluminado e algumas janelas acesas
          const rg = regionOf(o.x + 8.6, o.z + 10, M);
          const lampM = new THREE.Sprite(reg(rg, new THREE.SpriteMaterial({ map: glowTex(), color: '#ffcf80', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9 })));
          lampM.scale.setScalar(1.8); lampM.position.set(o.x + 9.6, 2.5, o.z + 8.7); root.add(lampM);
          groundGlow(o.x + 8.6, o.z + 11, '#ffd090', 9, 0.42, rg, 0.9, 1.4);
          for (const wx of [5.7, 11.5]) if (rnd() < 0.55) { const pl = new THREE.Mesh(WIN_GEO, winMat(rg, '#ffd890')); pl.position.set(o.x + wx, 1.42, o.z + 8.65); pl.scale.set(1.2, 1.1, 1); root.add(pl); }
        } else if (H.kind === 'apt') {                                                     // prédios: painéis nas paredes de trás/laterais
          const top = 2.8 * 5 + 0.12, cx = o.x + 8.6, rg = regionOf(cx, o.z + 9, M);
          addMarquee(cx, o.z + 8.5, 3.4, rg);                                                // marquise da entrada
          const WC = ['#ffd890', '#fff0c0', '#ffb870', '#cfe2ff'];
          for (let f = 1; f < 5; f++) for (const wx of [3.4 + 1.9, 8.6, 13.8 - 1.9]) if (rnd() < (nearAve ? 0.55 : 0.35)) {   // janelas acesas (irregulares)
            const wm = winMat(rg, WC[Math.floor(rnd() * 4)]), pl = new THREE.Mesh(WIN_GEO, wm); pl.position.set(o.x + wx, 0.12 + f * 2.8 + 1.45, o.z + 8.63); root.add(pl);
          }
          if (r === ROW + 1) addPanel(cx, top * 0.6, o.z + 1.2 - 0.06, 10, 5.6, 0, -1, pickAds(1 + Math.floor(rnd() * 3), rnd), false);   // parede de trás, virada para a avenida
          if (nearAve && rnd() < 0.55) addPanel(o.x + (c < mid ? 13.0 : 4.2), 2.8 * 2.6, o.z + 8.5 + 1.2, 1.5, 6.2, 0, 1, pickAds(1, rnd), true);   // vertical na fachada (2 andares, na quina)
          if ((nearAve && rnd() < 0.7) || central || (!nearAve && rnd() < 0.18)) {
            const east = c < mid, x = o.x + (east ? 13.8 + 0.12 : 3.4 - 0.12);
            addPanel(x, top * 0.55, o.z + 4.85, central ? 5.6 : 4, central ? 10 : 7, east ? 1 : -1, 0, pickAds(central ? 3 : 1, rnd), true);
            if (central) { const x2 = o.x + (east ? 3.4 - 0.12 : 13.8 + 0.12); addPanel(x2, top * 0.55, o.z + 4.85, 5.6, 10, east ? -1 : 1, 0, pickAds(2, rnd), true); }
          }
        }
      }
      // letreiro correndo no cruzamento central (um só)
      const so = slotOrigin((ROW + 1) * GRID + mid - 1), tm = new THREE.MeshBasicMaterial({ map: tickerTexture(), toneMapped: false });
      ticker = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.1), reg(regionOf(so.x + LOT, so.z, M), tm)); ticker.position.set(so.x + LOT + 0.1, 3.4, so.z - 0.6); ticker.rotation.y = Math.PI;
      for (const dx of [-7.2, 7.2]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.4, 6), new THREE.MeshStandardMaterial({ color: '#2a2d34' })); pl.position.set(so.x + LOT + 0.1 + dx, 1.7, so.z - 0.6); root.add(pl); }
      root.add(ticker);
    },
    /** Liga/desliga os faróis da van e a luz do personagem (só no Penumbra). */
    attach(van, walker, on) {
      if (!heads.length) {
        for (const s of [-1, 1]) {
          const l = new THREE.SpotLight('#fff2d0', 60, 34, 0.5, 0.55, 1.2); l.position.set(2.0, 1.1, s * 0.75); l.target.position.set(14, -0.6, s * 1.2);
          van.object.add(l); van.object.add(l.target); heads.push(l);
          const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#fff2c0', blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })); g.scale.setScalar(1.1); g.position.set(2.25, 1.0, s * 0.72); van.object.add(g); heads.push(g);
        }
        walker.object.add(walkLight); walkLight.position.set(0, 2.4, 0);
      }
      heads.forEach(h => { h.visible = on; }); walkLight.visible = on;
    },
    update(dt, px = 0, pz = 0) {
      if (!root) return;
      t += dt;
      if ((this._lt = (this._lt || 0) - dt) <= 0) {                   // a cada 0,25 s: as 8 fontes mais perto viram luzes de verdade
        this._lt = 0.25;
        const near = lights.map(l => ({ l, d: (l.x - px) ** 2 + (l.z - pz) ** 2 })).sort((a, b) => a.d - b.d).slice(0, pool.length);
        pool.forEach((p, k) => { const n = near[k]; if (!n) { p.userData.src = null; return; } p.position.set(n.l.x, n.l.y, n.l.z); p.color.set(n.l.c); p.userData.src = n.l; });
      }
      for (const p of pool) { const s = p.userData.src; p.intensity = s ? s.i * regions[s.r].k : 0; }   // (apagão: some junto com a região)
      // apagões: uma região por vez, ~8 s apagada, volta aos poucos (2 s); intervalo de 18–30 s
      if (!blackout) { nextBlackout -= dt; if (nextBlackout <= 0) blackout = { r: Math.floor(Math.random() * REGIONS), t: 0 }; }
      else { blackout.t += dt; if (blackout.t > 11) { blackout = null; nextBlackout = 18 + Math.random() * 12; } }
      regions.forEach((R, i) => {
        let k = 1;
        if (blackout && blackout.r === i) { const b = blackout.t; k = b < 0.4 ? 1 - b / 0.4 * 0.95 : b < 8.4 ? 0.05 + (Math.random() < 0.004 ? 0.2 : 0) : Math.min(1, 0.05 + (b - 8.4) / 2.2); }
        if (Math.abs(k - R.k) < 0.001) return; R.k = k;
        for (const m of R.mats) { if (m.userData.base) m.color.copy(m.userData.base).multiplyScalar(k); if (m.transparent) m.opacity = m.userData.op * k; }
      });
      for (const p of panels) {                                   // alternância lenta (escurece, troca, acende)
        p.timer -= dt;
        if (p.timer <= 0 && !p.fade) p.fade = 0.0001;
        if (p.fade) { p.fade += dt; if (p.fade > 0.35 && p.fade - dt <= 0.35) { p.cur = (p.cur + 1) % p.ads.length; p.mat.map = adTexture(p.ads[p.cur], p.vertical); } if (p.fade > 0.7) { p.fade = 0; p.timer = 6 + Math.random() * 4; } }
        const dim = p.fade ? Math.abs(p.fade - 0.35) / 0.35 : 1, base = p.mat.userData.base;
        if (base) p.mat.color.copy(base).multiplyScalar(dim * regions[p.r].k);   // (junto com o apagão da região)
      }
      if (ticker) ticker.material.map.offset.x = (t * 0.04) % 1;
    },
    get blackoutRegion() { return blackout ? blackout.r : -1; },
    forceBlackout(r = 4) { blackout = { r, t: 0 }; },
  };
}
