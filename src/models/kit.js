// Kit de modelagem compartilhado: materiais com cache, primitivas e "assar" (merge) de partes estáticas.
// Estilo: low-poly acolhedor, cores chapadas (flatShading), sombras suaves.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { tx, isLoc, onLangWeak } from '../i18n.js';

const matCache = new Map();
/** Material padrão (cacheado por cor+opções). Use sempre isto para que o merge por material funcione. */
export function mat(color, opts = {}) {
  const key = color + '|' + JSON.stringify(opts);
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, flatShading: true, ...opts });
    matCache.set(key, m);
  }
  return m;
}

const geoCache = new Map();
function cachedGeo(key, make) {
  let g = geoCache.get(key);
  if (!g) { g = make(); geoCache.set(key, g); }
  return g;
}

/** Libera geometrias e materiais próprios de um grupo que saiu de cena (os do cache do kit e as texturas ficam). */
export function disposeTree(root) {
  const geos = new Set(geoCache.values()), mats = new Set(matCache.values());
  root.traverse(o => {
    if (o.geometry && !o.isSprite && !geos.has(o.geometry) && !o.geometry.userData.keep) o.geometry.dispose();   // (keep: compartilhado por quem criou)
    for (const m of Array.isArray(o.material) ? o.material : o.material ? [o.material] : []) if (!mats.has(m) && !m.userData.keep) m.dispose();
  });
}

/** Cria um Mesh com sombra. `material` pode ser uma cor (string) ou um THREE.Material. */
export function mesh(geometry, material, opts) {
  const m = new THREE.Mesh(geometry, typeof material === 'string' ? mat(material, opts) : material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// Primitivas centradas na origem (como as geometrias do three.js).
export const box = (w, h, d, color, opts) =>
  mesh(cachedGeo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), color, opts);
export const cyl = (rTop, rBottom, h, color, seg = 12, opts) =>
  mesh(cachedGeo(`c${rTop},${rBottom},${h},${seg}`, () => new THREE.CylinderGeometry(rTop, rBottom, h, seg)), color, opts);
export const sphere = (r, color, wSeg = 12, hSeg = 8, opts) =>
  mesh(cachedGeo(`s${r},${wSeg},${hSeg}`, () => new THREE.SphereGeometry(r, wSeg, hSeg)), color, opts);
export const cone = (r, h, color, seg = 12, opts) =>
  mesh(cachedGeo(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), color, opts);
export const torus = (r, tube, color, rSeg = 8, tSeg = 20, opts) =>
  mesh(cachedGeo(`t${r},${tube},${rSeg},${tSeg}`, () => new THREE.TorusGeometry(r, tube, rSeg, tSeg)), color, opts);

/** Posiciona (e opcionalmente rotaciona) um objeto; retorna o próprio objeto. */
export function at(obj, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  obj.position.set(x, y, z);
  obj.rotation.set(rx, ry, rz);
  return obj;
}

/** Cria um Group com os filhos informados. */
export function group(...children) {
  const g = new THREE.Group();
  children.forEach(c => c && g.add(c));
  return g;
}

/** Marca um objeto como animado: bakeStatic() não o funde e ele continua acessível para update(). */
export function dynamic(obj) { obj.userData.dynamic = true; return obj; }

/**
 * Funde todos os meshes estáticos de `root` em um mesh por material (reduz draw calls drasticamente).
 * - Objetos marcados com dynamic() (e seus descendentes) são preservados como estão.
 * - Filhos de meshes estáticos são religados ao avô antes da remoção (mantendo a transformação).
 * - Chame depois de montar tudo; a transformação do próprio root é preservada.
 */
export function bakeStatic(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map();
  const toRemove = [];
  const isDynamic = o => { for (let p = o; p && p !== root; p = p.parent) if (p.userData.dynamic) return true; return false; };
  root.traverse(o => {
    if (o === root || !o.isMesh || isDynamic(o)) return;
    const mtl = o.material;
    if (Array.isArray(mtl) || mtl.transparent) return; // mantém transparentes/multimaterial separados
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    const keepUv = !!mtl.map && g.attributes.uv;                  // materiais com textura (pedregulho, placas) mantêm o UV
    const keepCol = !!mtl.vertexColors && g.attributes.color;      // malhas com cor por vértice (vcMerge) mantêm a cor
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && !(keepUv && k === 'uv') && !(keepCol && k === 'color')) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    g.morphAttributes = {};
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!buckets.has(mtl)) buckets.set(mtl, []);
    buckets.get(mtl).push(g);
    toRemove.push(o);
  });
  for (const o of toRemove) {
    const parent = o.parent;
    for (const c of [...o.children]) parent.attach(c);
    parent.remove(o);
  }
  for (const [mtl, geos] of buckets) {
    const merged = mergeGeometries(geos, false);
    geos.forEach(g => g.dispose());
    if (!merged) continue;
    const m = new THREE.Mesh(merged, mtl);
    m.castShadow = true;
    m.receiveShadow = true;
    m.userData.baked = true;
    root.add(m);
  }
  return root;
}

/** Textura de texto (placas, letreiros). */
/** Textura com um texto centralizado (placas). `text` pode ser bilíngue (loc('OBRAS', 'ROAD WORK') ou função):
 *  aí a textura se redesenha sozinha quando o idioma muda (mesmo objeto: malhas assadas continuam valendo). */
export function textTexture(text, { width = 512, height = 128, bg = '#8a5a36', fg = '#fff3d6', font = 'bold 64px "Trebuchet MS", sans-serif' } = {}) {
  const c = document.createElement('canvas');
  c.width = width; c.height = height;
  const draw = (cv) => {
    const x = cv.getContext('2d');
    x.clearRect(0, 0, width, height);
    x.fillStyle = bg; x.fillRect(0, 0, width, height);
    x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(String(tx(text)), width / 2, height / 2 + 4);
  };
  draw(c);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (isLoc(text)) onLangWeak(t, tt => { draw(tt.image); tt.needsUpdate = true; });
  return t;
}

/** Para canvases desenhados à mão (fillText próprio): chama draw(canvas) agora e de novo a cada troca de idioma,
 *  marcando a textura para subir de novo. Use com a CanvasTexture já criada: relangTexture(tex, cv => desenhar(cv)). */
export function relangTexture(tex, draw) {
  onLangWeak(tex, t => { draw(t.image); t.needsUpdate = true; });
  return tex;
}

// ---- personagens com superfície suave: mais segmentos nas formas arredondadas e sombreamento suave (sem facetas).
// As caixas continuam caixas (o estilo simples do jogo); só esferas, cilindros, cones, toros, cápsulas e tornos mudam.
const upCache = new WeakMap(), smCache = new WeakMap();
const segUp = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.round(n * 2)));
function upGeo(g) {
  if (upCache.has(g)) return upCache.get(g);
  const p = g.parameters; let n = g;
  if (p) switch (g.type) {
    case 'SphereGeometry': n = new THREE.SphereGeometry(p.radius, segUp(p.widthSegments, 18, 32), segUp(p.heightSegments, 12, 22), p.phiStart, p.phiLength, p.thetaStart, p.thetaLength); break;
    case 'CylinderGeometry': n = new THREE.CylinderGeometry(p.radiusTop, p.radiusBottom, p.height, segUp(p.radialSegments, 18, 32), p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength); break;
    case 'ConeGeometry': n = new THREE.ConeGeometry(p.radius, p.height, segUp(p.radialSegments, 16, 28), p.heightSegments, p.openEnded, p.thetaStart, p.thetaLength); break;
    case 'TorusGeometry': n = new THREE.TorusGeometry(p.radius, p.tube, segUp(p.radialSegments, 8, 16), segUp(p.tubularSegments, 20, 40), p.arc); break;
    case 'CapsuleGeometry': n = new THREE.CapsuleGeometry(p.radius, p.length ?? p.height, segUp(p.capSegments, 6, 12), segUp(p.radialSegments, 14, 28)); break;
    case 'LatheGeometry': n = new THREE.LatheGeometry(p.points, segUp(p.segments, 20, 40), p.phiStart, p.phiLength); break;
  }
  upCache.set(g, n); return n;
}
function smoothMat(m) {
  if (!m || Array.isArray(m) || !m.flatShading) return m;
  if (!smCache.has(m)) { const c = m.clone(); c.flatShading = false; c.needsUpdate = true; smCache.set(m, c); }
  return smCache.get(m);
}
/** Deixa um personagem liso: troca geometrias arredondadas por versões com mais segmentos e materiais facetados pela versão suave.
 *  Chamar antes de bakeStatic. Peças com userData.keepFacets ficam como estão. */
export function smoothCharacter(root) {
  root.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh || o.userData.keepFacets) return;
    o.geometry = upGeo(o.geometry); o.material = smoothMat(o.material);
  });
  return root;
}

/** Funde um grupo (montado com as primitivas do kit) num único Mesh com cor por vértice: 1 desenho para um personagem
 *  pequeno ou peça animada inteira. A transformação do próprio grupo entra no resultado (monte-o na origem). */
export function vcMerge(group, opts = {}) {
  group.updateMatrixWorld(true);
  const parts = [];
  group.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(o.matrixWorld);
    const n = g.attributes.position.count, c = o.material.color, arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    parts.push(g);
  });
  const m = new THREE.Mesh(mergeGeometries(parts, false), mat('#ffffff', { vertexColors: true, ...opts }));
  parts.forEach(p => p.dispose());
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/** Tira de `group` as peças "simples" (cor lisa: sem textura, sem brilho próprio, sem transparência, fora de partes
 *  animadas) e devolve uma malha só com cor por vértice (vcMerge), ou null. O que sobra continua em `group`. Serve para
 *  enfeites com muitas cores pequenas (vitrines, mercadoria), que senão virariam um desenho por cor. */
export function mergePlain(group) {
  group.updateMatrixWorld(true);
  const list = [];
  group.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return;
    for (let p = o; p && p !== group; p = p.parent) if (p.userData.dynamic) return;
    const m = o.material;
    if (Array.isArray(m) || m.map || m.transparent || m.vertexColors || (m.emissive && m.emissive.getHex() !== 0)) return;
    list.push(o);
  });
  if (!list.length) return null;
  const plain = new THREE.Group();
  for (const o of list) plain.attach(o);
  return vcMerge(plain);
}
