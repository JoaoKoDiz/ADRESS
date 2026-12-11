// Tinta da van (Shop → Pintura). PAINT é o material "global" de antes (setVanPaint/getVanPaint continuam valendo para quem ainda
// não recebeu um visual próprio): cada van criada tem os SEUS materiais de pintura e de detalhe (paintMaterial/detailMaterial) que
// seguem a cor de PAINT até receber setLooks(); daí em diante usam a cor do visual daquele veículo.
// Também aqui: as plaquinhas (FOI MAL / É AQUI? / JÁ VOU), desenhadas num canvas — placa metálica na van, etiqueta na mochila da
// moto, tabuleta de madeira na carruagem (plateCanvas / plateTexture servem a todos).
import * as THREE from 'three';
import { loc, tx, onLangWeak } from '../i18n.js';

export const VAN_PAINT_DEFAULT = '#ff7a1a';
export const VAN_DETAIL_DEFAULT = '#fff3dc';            // creme da faixa e do teto da van (o "detalhe")
export const PAINT = new THREE.MeshStandardMaterial({ color: VAN_PAINT_DEFAULT, roughness: 0.85, flatShading: true });
export const setVanPaint = hex => PAINT.color.set(hex);
export const getVanPaint = () => '#' + PAINT.color.getHexString();
/** Material de pintura próprio de um veículo (mesmo sombreamento do PAINT). */
export const paintMaterial = (hex = VAN_PAINT_DEFAULT) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.85, flatShading: true });
/** Material do detalhe (o mesmo que kit.mat(creme) faria, mas só deste veículo). */
export const detailMaterial = (hex = VAN_DETAIL_DEFAULT) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.85, metalness: 0, flatShading: true });

// ------------------------------------------------------------------ plaquinhas
// (em inglês: curtas e em maiúsculas, como o original; a fonte se ajusta à largura)
export const PLATE_TEXT = { foimal: loc('FOI MAL', 'MY BAD'), eaqui: loc('É AQUI?', 'THIS IT?'), javou: loc('JÁ VOU', 'ON IT!') };
/** Texto da plaquinha `id` no idioma atual (ou o próprio texto, se não for um id conhecido). */
export const plateText = id => (PLATE_TEXT[id] ? tx(PLATE_TEXT[id]) : String(id || ''));
export const PLATE_IDS = Object.keys(PLATE_TEXT);
const FONT = '"Trebuchet MS", "Segoe UI", "DejaVu Sans", Arial, sans-serif';
const rr = (g, x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); };
/** Texto ajustado à largura (encolhe só na horizontal se precisar). */
function fitText(g, text, cx, cy, maxW, px, weight = 900) {
  g.font = `${weight} ${px}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width, k = Math.min(1, maxW / w);
  g.save(); g.translate(cx, cy); g.scale(k, 1); g.fillText(text, 0, 0); g.restore();
}
/**
 * Canvas da plaquinha `id` ('foimal' | 'eaqui' | 'javou', ou um texto qualquer) no estilo:
 *  'metal' — placa metálica escovada com borda escura e rebites (van; 512 × 160);
 *  'tag'   — etiqueta adesiva de papel com cantos arredondados e furo de pendurar (mochila da moto; 512 × 192);
 *  'wood'  — tabuleta de madeira com veios e letras pintadas (carruagem; 512 × 176).
 * As proporções do canvas são as do objeto: a placa da van tem 1,6 × 0,5; a etiqueta 1 × 0,375; a tabuleta 1 × 0,344.
 */
export function plateCanvas(id, style = 'metal', into = null) {
  const text = plateText(id);
  const c = into || document.createElement('canvas'), g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  if (style === 'tag') {
    c.width = 512; c.height = 192;
    g.fillStyle = '#fff6df'; rr(g, 6, 6, 500, 180, 30); g.fill();
    g.lineWidth = 8; g.strokeStyle = '#e8661a'; rr(g, 14, 14, 484, 164, 24); g.stroke();
    g.fillStyle = '#d9c8a8'; g.beginPath(); g.arc(52, 96, 15, 0, 7); g.fill();            // furo do cordão
    g.fillStyle = '#7a6448'; g.beginPath(); g.arc(52, 96, 8, 0, 7); g.fill();
    g.fillStyle = '#2b1f17'; fitText(g, text, 280, 100, 380, 92);
  } else if (style === 'wood') {
    c.width = 512; c.height = 176;
    const lg = g.createLinearGradient(0, 0, 0, 176); lg.addColorStop(0, '#9a6a3c'); lg.addColorStop(0.5, '#8a5c32'); lg.addColorStop(1, '#74491f');
    g.fillStyle = lg; rr(g, 0, 0, 512, 176, 18); g.fill();
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26; i++) {                                                          // veios
      const y = 8 + r() * 160; g.strokeStyle = `rgba(60,34,14,${0.12 + r() * 0.18})`; g.lineWidth = 1 + r() * 2.5;
      g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * (2 + r() * 3)); g.stroke();
    }
    g.lineWidth = 10; g.strokeStyle = '#5b3818'; rr(g, 5, 5, 502, 166, 14); g.stroke();
    for (const x of [30, 482]) { g.fillStyle = '#3a2a1a'; g.beginPath(); g.arc(x, 88, 9, 0, 7); g.fill(); g.fillStyle = '#c9a24a'; g.beginPath(); g.arc(x - 2, 86, 4, 0, 7); g.fill(); }   // pregos
    g.fillStyle = 'rgba(30,18,8,.45)'; fitText(g, text, 259, 95, 400, 96);                   // sombra da tinta
    g.fillStyle = '#f6e7c4'; fitText(g, text, 256, 92, 400, 96);
  } else {
    c.width = 512; c.height = 160;
    const lg = g.createLinearGradient(0, 0, 0, 160); lg.addColorStop(0, '#eef1f4'); lg.addColorStop(0.45, '#cfd5dc'); lg.addColorStop(1, '#aeb6bf');
    g.fillStyle = '#4a4f57'; rr(g, 0, 0, 512, 160, 20); g.fill();                             // borda escura
    g.fillStyle = lg; rr(g, 10, 10, 492, 140, 14); g.fill();
    let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(255,255,255,${0.06 + r() * 0.1})`; g.lineWidth = 1; const y = 12 + r() * 136; g.beginPath(); g.moveTo(12, y); g.lineTo(500, y + (r() - 0.5) * 2); g.stroke(); }   // escovado
    g.lineWidth = 4; g.strokeStyle = 'rgba(40,46,56,.55)'; rr(g, 22, 20, 468, 120, 10); g.stroke();   // friso
    for (const [x, y] of [[36, 34], [476, 34], [36, 126], [476, 126]]) {                    // rebites
      g.fillStyle = '#6d747d'; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = '#f4f6f8'; g.beginPath(); g.arc(x - 2, y - 2, 3.2, 0, 7); g.fill();
    }
    g.fillStyle = '#1f2a44'; fitText(g, text, 256, 84, 400, 88);
  }
  return c;
}
/** Textura (sRGB) da plaquinha. */
export function plateTexture(id, style = 'metal') {
  const t = new THREE.CanvasTexture(plateCanvas(id, style)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (PLATE_TEXT[id]) onLangWeak(t, tt => { plateCanvas(id, style, tt.image); tt.needsUpdate = true; });   // (troca de idioma: redesenha na mesma textura)
  return t;
}
