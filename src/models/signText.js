// Placas e letreiros do cenário em dois idiomas.
// signTexture(loc('OBRAS', 'ROAD\nWORK'), opções) é igual a textTexture (models/kit.js) — o português sai desenhado exatamente
// como antes —, mas em inglês a letra encolhe quando o texto passaria da largura (ou da altura, com '\n' = várias linhas).
// A textura se redesenha na troca de idioma (mesmo objeto: malhas assadas por bakeStatic continuam valendo).
import * as THREE from 'three';
import { tx, isLoc, isEN, loc } from '../i18n.js';
import { relangTexture } from './kit.js';

export { loc };

/** Desenha `s` centralizado em (cx, cy) com a fonte `font`, encolhendo até caber em maxW × maxH ('\n' = várias linhas). */
export function fillFit(g, s, cx, cy, maxW, maxH, font, lineK = 1.04) {
  const lines = String(s).split('\n');
  const m = font.match(/(\d+(?:\.\d+)?)px/);
  let px = m ? +m[1] : 64;
  const fontAt = p => font.replace(/\d+(?:\.\d+)?px/, `${Math.max(6, Math.floor(p))}px`);
  g.font = fontAt(px);
  const widest = () => Math.max(...lines.map(l => g.measureText(l).width));
  let w = widest();
  if (w > maxW) { px *= maxW / w; g.font = fontAt(px); w = widest(); }
  const tall = px * lineK * lines.length;
  if (maxH && tall > maxH) { px *= maxH / tall; g.font = fontAt(px); }
  const lh = px * lineK;
  lines.forEach((l, i) => g.fillText(l, cx, cy + (i - (lines.length - 1) / 2) * lh));
}

/** Como textTexture, com o inglês ajustado à placa. `fit` = fração da largura que o texto pode ocupar.
 *  `font` também pode ser uma função do texto já resolvido (fonte que depende do tamanho do texto de cada idioma). */
export function signTexture(text, { width = 512, height = 128, bg = '#8a5a36', fg = '#fff3d6', font = 'bold 64px "Trebuchet MS", sans-serif', fit = 0.92, fitH = 0.92 } = {}) {
  const c = document.createElement('canvas');
  c.width = width; c.height = height;
  const draw = cv => {
    const x = cv.getContext('2d');
    x.clearRect(0, 0, width, height);
    x.fillStyle = bg; x.fillRect(0, 0, width, height);
    const s = String(tx(text)), f = typeof font === 'function' ? font(s) : font;
    x.fillStyle = fg; x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (!isEN()) { x.fillText(s, width / 2, height / 2 + 4); return; }   // português: igual a textTexture
    fillFit(x, s, width / 2, height / 2 + 4, width * fit, height * fitH, f);
  };
  draw(c);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (isLoc(text)) relangTexture(t, draw);
  return t;
}

/** CanvasTexture desenhada à mão que se redesenha na troca de idioma: draw(canvas) usa L()/tx() lá dentro. */
export function langCanvas(width, height, draw, { anisotropy } = {}) {
  const c = document.createElement('canvas'); c.width = width; c.height = height;
  draw(c);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (anisotropy) t.anisotropy = anisotropy;
  return relangTexture(t, draw);
}
