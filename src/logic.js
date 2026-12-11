// Lógica das rodadas, independente de renderização.
import { HOUSES, PHRASE, REF, NARRATOR, TALK } from './data.js';
import { GRID, MAP, SPOTS, MOONV, VENICE, CANAL, doorPoint, slotY } from './layout.js';
import { getLang, loc, tx, isLoc } from './i18n.js';
import * as E from './i18n/en/talk.js';

const rand = n => Math.floor(Math.random() * n);

/** Casas por rodada: 4 entregas erradas + a certa. */
export const ROUTE_LEN = 5;
export const pick = a => a[rand(a.length)];
export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function subsets(arr, k, start = 0, cur = [], out = []) {
  if (cur.length === k) { out.push(cur.slice()); return out; }
  for (let i = start; i < arr.length; i++) { cur.push(arr[i]); subsets(arr, k, i + 1, cur, out); cur.pop(); }
  return out;
}
const ALL = [...Array(16).keys()];   // casas do bairro padrão (4×4)
// Etiquetas de lugar (Bairros 9 e 10: 'loc:*', 'side:*'), que dependem do lote da partida: { casa: [etiquetas] }
let PLACE = {};
export const setPlaceTags = m => { PLACE = m || {}; };
const isPlace = t => t.startsWith('loc:') || t.startsWith('side:');
let FORCE_SIDE = false;                            // Cachoeira: toda pista diz o lado (Leste/Oeste)
export const setForceSide = on => { FORCE_SIDE = !!on; };
let DROP = null;                                   // Nevasca: características que não valem neste bairro
let PHR = null;                                    // Nevasca: frases trocadas (ex.: varal congelado)
export const setPhraseOverride = m => { PHR = m || null; };
export const setDroppedTags = list => { DROP = list && list.length ? new Set(list) : null; };
const tagsOf = h => { const t = PLACE[h] ? HOUSES[h].tags.concat(PLACE[h]) : HOUSES[h].tags; return DROP ? t.filter(x => !DROP.has(x)) : t; };
/** true se o conjunto de características `s` descreve apenas a casa `h` entre as casas `pool` do bairro. */
export const isUnique = (h, s, pool = ALL) => pool.every(o => o === h || !s.every(t => tagsOf(o).includes(t)));

/** Menor combinação de características que identifica só a casa h (às vezes cor + objeto, por variedade).
 *  Sempre tem ao menos uma característica visível; as de lugar às vezes entram mesmo sem precisar. */
export function makeClue(h, pool = ALL) {
  const tags = tagsOf(h), visual = s => s.some(t => !isPlace(t)) && (!FORCE_SIDE || !tags.some(t => t.startsWith('side:')) || s.some(t => t.startsWith('side:')));
  for (let k = 1; k <= tags.length; k++) {
    const opts = subsets(tags, k).filter(s => visual(s) && isUnique(h, s, pool));
    if (!opts.length) continue;
    if (!opts.some(s => s.some(isPlace)) && Math.random() < 0.35) {
      const withPlace = subsets(tags, k + 1).filter(s => visual(s) && s.some(isPlace) && isUnique(h, s, pool));
      if (withPlace.length) return pick(withPlace);
    }
    if (k === 1 && Math.random() < 0.4) {
      const withColor = subsets(tags, 2).filter(s => s[0].startsWith('roof:') && isUnique(h, s, pool));
      if (withColor.length) return pick(withColor);
    }
    return pick(opts);
  }
  throw new Error('Casa sem pista única: ' + h);
}

/** Como makeClue, mas a pista sempre inclui a característica `tag` (ex.: 'roof:red'); continua única no bairro. */
export function makeClueWith(h, pool, tag) {
  const tags = tagsOf(h);
  if (!tags.includes(tag)) return makeClue(h, pool);
  for (let k = 1; k <= tags.length; k++) { const opts = subsets(tags, k).filter(s => s.includes(tag) && s.some(t => !isPlace(t)) && isUnique(h, s, pool)); if (opts.length) return pick(opts); }   // (sempre com algo visível: uma etiqueta de lugar sozinha não é pista)
  return makeClue(h, pool);
}

/** Chave de REF do destino h (casa ou prédio). */
const refKey = h => { const H = HOUSES[h]; if (H.kind === 'farm') return H.type === 'barn' ? 'barn' : H.type === 'shed' ? 'ware' : 'house';
  if (H.kind === 'mvs') return { bakery: 'padaria', smithy: 'ferraria', tavern: 'taverna', textile: 'tecelagem' }[H.shopKey];   // Medieval
  if (H.kind === 'wsh') return H.wtype === 'mech' ? 'oficina' : H.wtype === 'tire' ? 'borracharia' : H.wtype === 'market' ? 'mercadinho' : 'store';   // Operário
  if (H.kind === 'moon') return 'module'; if (H.grill) return 'bar';   // Órbita: "o módulo"   // Colheita: casa, celeiro ou galpão
  return H.kind === 'house' || H.kind === 'ven' || H.kind === 'fav' || H.kind === 'gard' || H.kind === 'mdh' || H.kind === 'row' || H.kind === 'mvh' ? 'house' : H.kind === 'mds' ? 'store' : H.kind === 'ware' ? 'ware' : 'shop'; };   // prédios (comercial ou residencial): "o prédio"
/** Artigos e preposições para falar do destino h (casa ou prédio). */
export const ref = h => REF[refKey(h)];
/** O mesmo em inglês: { a: 'the house', A: 'The house', n: 'house', da, na } (o galpão da roça vira "the shed"). */
export const refEn = h => { const H = HOUSES[h], k = H.kind === 'farm' && H.type === 'shed' ? 'shed' : refKey(h); return E.REF_EN[k] || (warnEn('REF.' + k), E.REF_EN.house); };
/** ref no idioma l. */
export const refIn = (h, l = getLang()) => (l === 'en' ? refEn(h) : ref(h));

export function phrase(tags) {
  const p = tags.filter(t => !isPlace(t)).map(t => (PHR && PHR[t] != null ? tx(PHR[t], 'pt') : null) || PHRASE[t]);
  const where = tags.filter(isPlace).map(t => ', ' + PHRASE[t]).join('');   // lugar no fim: "…, no Lado Leste"
  return (p.length === 1 ? p[0] : p.slice(0, -1).join(', ') + ' e ' + p[p.length - 1]) + where;
}
/** A mesma pista inteira em inglês ("a blue roof, a chimney and a flamingo in the yard, on the East Side"). */
export function phraseEn(tags) {
  const one = t => {
    if (PHR && PHR[t] != null) { const v = PHR[t]; if (isLoc(v)) return tx(v, 'en'); if (E.PHRASE_OVERRIDE_EN[v]) return E.PHRASE_OVERRIDE_EN[v]; warnEn('override:' + v); }
    return E.PHRASE_EN[t] || (warnEn('PHRASE.' + t), PHRASE[t]);
  };
  return E.joinEn(tags.filter(t => !isPlace(t)).map(one)) + tags.filter(isPlace).map(t => ', ' + one(t)).join('');
}
/** phrase no idioma l. */
export const phraseIn = (tags, l = getLang()) => (l === 'en' ? phraseEn(tags) : phrase(tags));

// ---- inglês das falas: as tabelas de src/i18n/en são espelhos das portuguesas; o que faltar sai em português (aviso 1×) ----
const warned = new Set();
function warnEn(key) { const t = String(key).split('.')[0]; if (warned.has(t)) return; warned.add(t); try { console.warn('[i18n] inglês ausente (' + key + ' e talvez outros de ' + t + '): usando o português'); } catch (e) { /* */ } }   // (1 aviso por tabela)
/** Item português usado no lugar do inglês: funções ficam marcadas para serem chamadas com os argumentos em PORTUGUÊS (nunca mistura). */
const ptOnly = x => { if (typeof x !== 'function') return x; const g = (...a) => x(...a); g.ptFallback = x; return g; };
/** Espelho de uma lista portuguesa: o item i da inglesa (ou o português, se faltar). Sempre com o mesmo tamanho. */
const mir = (pt, en, key) => (pt || []).map((x, i) => { const y = en && en[i]; if (y == null || typeof y !== typeof x) { warnEn(key); return ptOnly(x); } return y; });
/** Chama um modelo inglês com os argumentos ingleses (ou o português de reserva com os portugueses). */
const callE = (f, ptArgs, enArgs) => (typeof f !== 'function' ? f : f.ptFallback ? f.ptFallback(...ptArgs) : f(...enArgs));
const dig = (o, ...ks) => { for (const k of ks) { if (o == null) return undefined; o = o[k]; } return o; };
const cap1En = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

// ---------------------------------------------------------------------------------------------------------------------
// Falas dos moradores na entrega. Cada morador ganha, na partida, um temperamento (direto, distraído, falante,
// brincalhão, ocupado ou desconfiado) e uma atividade do cotidiano (o que ele estava fazendo quando a campainha tocou;
// de preferência ligada a algo que o quintal/fachada dele realmente tem). Tudo o que ele diz na partida combina com os
// dois. A fala = reação pessoal curta + a informação, que vem SEMPRE de phrase(pista) e ref(destino). Relação de lugar
// (quadra da frente, outro lado do canal, longe…) só entra quando é calculada das posições reais dos lotes.
// ---------------------------------------------------------------------------------------------------------------------
// nome + fala: até 2 linhas no computador e no celular deitado; no celular em pé (tela estreita), mais curta
const limit = () => (typeof window !== 'undefined' && window.innerWidth > 0 && window.innerWidth < 600 ? 126 : 150);
/** Comentário da DICA: até onde nome + fala podem ir sem a barra ganhar uma linha (o HUD reduz a fonte até a mínima; medido
 *  na barra real: celular em pé 360 px → 131, 390 → 144; celular deitado → 148; janela de 600 px → 148, 640 → 153, 700 → 168,
 *  800 → 197, 1000 ou mais → 250; aqui com 1–3 de folga e no máximo 200). Assim o morador comenta mesmo quando a pista é
 *  longa; se nem o mais curto couber, entra a versão bem curta (HIT_TINY) assim mesmo: o comentário nunca fica de fora. */
const HIT_W = [[600, 146], [640, 151], [700, 165], [800, 194], [1000, 240]];
const hitMax = () => {
  if (typeof window === 'undefined' || !(window.innerWidth > 0)) return 172;
  const w = window.innerWidth, h = window.innerHeight || 800;
  if (w < 600) return Math.min(143, 130 + (w - 360) * 0.43);
  if (h <= 560 && w > h) return 147;
  let i = 1; while (i < HIT_W.length - 1 && w > HIT_W[i][0]) i++;
  const [x0, y0] = HIT_W[i - 1], [x1, y1] = HIT_W[i];
  return Math.min(200, Math.floor(y0 + (y1 - y0) * Math.max(0, Math.min(1, (w - x0) / (x1 - x0)))));
};
const FEM = /^(Dona|Signora|Dra\.|Mestra|Taverneira|Porteira|Padeira|Florista|Atendente da|Balconista)\b/;
const SMALL = new Set(['de', 'do', 'da', 'dos', 'das', 'e', 'em']);
const titleCase = s => s.toLowerCase().split(' ').map((w, i) => (/\d/.test(w) ? w.toUpperCase() : i && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
const WSH_ROLE = { mech: 'Mecânico', tire: 'Borracheiro', tools: 'Balconista', market: 'Atendente' };
const MDS_ROLE = { cafe: 'Barista do café', bakery: 'Padeira', flowers: 'Florista', books: 'Livreiro', optic: 'Atendente da ótica', market: 'Atendente do mercado' };
/** Quem atende a porta (prédios contemporâneos: a portaria; oficinas e lojas: quem está no balcão). */
export function speaker(h) {
  const H = HOUSES[h];
  if (H.kind === 'mod') return (h % 2 ? 'Porteira do ' : 'Porteiro do ') + H.name;
  if (H.kind === 'wsh') { const t = titleCase(H.sign || H.name), w = `${WSH_ROLE[H.wtype] || 'Atendente'} (${t})`, who = t.match(/\b(Dona|Seu) \S+/); return w.length <= 28 ? w : who ? who[0] : WSH_ROLE[H.wtype] || 'Atendente'; }   // (nome longo: a pessoa da placa, senão a função)
  if (H.kind === 'mds') return MDS_ROLE[H.shopKey] || H.name;
  return H.name;
}
const SMALL_EN = new Set(['of', 'the', 'and', '&']);
const titleEn = s => s.toLowerCase().split(' ').map((w, i) => (/\d/.test(w) ? w.toUpperCase() : i && SMALL_EN.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(' ');
/** speaker(h) em inglês (honoríficos e funções adaptados; nomes próprios ficam). */
export function speakerEn(h) {
  const H = HOUSES[h];
  if (H.kind === 'mod') return 'Concierge at ' + E.bldgEn(H.name);
  if (H.kind === 'wsh') {
    const t = titleEn(E.WSH_SIGN_EN[H.sign || H.name] || H.sign || H.name), role = E.WSH_ROLE_EN[H.wtype] || 'Clerk', w = `${role} (${t})`, who = t.match(/\b(Miss|Mr\.) [^\s']+/);
    return w.length <= 30 ? w : who ? who[0] : role;
  }
  if (H.kind === 'mds') return E.MDS_ROLE_EN[H.shopKey] || H.name;
  return E.nameEn(H.name, H.kind);
}
const voiceOf = h => { const k = HOUSES[h].kind; return k === 'ven' ? 'ven' : k === 'moon' ? 'moon' : k === 'mvh' || k === 'mvs' ? 'med' : 'base'; };
/** Grupos de atividades do morador da casa h no bairro lv (o 1º é o geral; os outros dão o jeito do bairro). */
function actGroups(h, lv) {
  const H = HOUSES[h], L = TALK.LEVEL[lv] || {};
  switch (H.kind) {
    case 'house': return L.house || ['home'];
    case 'apt': case 'fut': return L.apt || ['apt'];
    case 'shop': return L.shop || ['shop'];
    case 'ware': return L.ware || ['ware'];
    case 'mod': return L.mod || ['portaria'];
    case 'farm': return [H.type === 'house' ? 'farm' : 'celeiro'];
    case 'mds': return ['mds:' + H.shopKey];
    case 'wsh': return ['wsh:' + H.wtype];
    case 'mvs': return ['mvs:' + H.shopKey];
    case 'mvh': return ['med'];
    default: return [H.kind];                       // ven, fav, moon, gard, mdh, row
  }
}
/** Atividade ligada a uma característica real da casa (ex.: girassóis → regando os girassóis). */
function featAct(tag, lv) {
  const own = (TALK.LEVEL[lv] || {}).feat, F = TALK.FEAT;
  for (const set of own ? [F[own], F.base] : [F.base]) {
    if (!set) continue;
    if (set[tag]) return set[tag];
    for (let k = tag.lastIndexOf(':'); k > 0; k = tag.lastIndexOf(':', k - 1)) {   // chaves de prefixo: 'gflow:' vale para 'gflow:red'
      const key = tag.slice(0, k + 1);
      if (key !== tag && set[key]) return set[key];
    }
  }
  return null;
}
const sideOf = h => { const t = (PLACE[h] || []).find(x => x.startsWith('side:')); return t ? t.slice(5) : null; };
/** Par da casa gêmea (Travessia), se o outro estiver no bairro desta partida. */
function twinOf(h, layout, slotOf) {
  const H = HOUSES[h], o = H.twin != null ? H.twin : HOUSES.findIndex(x => x.twin === h);
  return o >= 0 && slotOf[o] != null && layout[slotOf[o]] === o ? o : -1;
}

/** Relação de lugar entre a casa visitada a e o próximo destino b, calculada dos lotes reais (ou null). */
function whereIs(game, a, b) {
  if (MOONV || a == null || b == null) return null;                     // Lua: a esfera gira por baixo; sem relação
  const sa = game.slotOf[a], sb = game.slotOf[b];
  if (sa == null || sb == null || sa < 0 || sb < 0) return null;
  const A = sideOf(a), B = sideOf(b);
  if (CANAL && A && B && A !== B) return CANAL.canyon ? 'bridge' : 'cross';
  const pa = doorPoint(sa), pb = doorPoint(sb), d = Math.hypot(pa.x - pb.x, pa.z - pb.z);
  const flat = Math.abs(slotY(sa) - slotY(sb)) < 0.5;
  if (!SPOTS && !VENICE) {                                                // grade: cada lote é uma quadra; a frente das casas dá para o sul (+Z)
    const ra = Math.floor(sa / GRID), ca = sa % GRID, rb = Math.floor(sb / GRID), cb = sb % GRID;
    if (flat && ca === cb && rb === ra + 1) return 'front';
    if (flat && ca === cb && rb === ra - 1) return 'back';
    if (flat && ra === rb && Math.abs(ca - cb) === 1) return 'beside';
  } else if (SPOTS && flat && d < 11) return 'near';
  if (CANAL && !CANAL.canyon && A && A === B) return 'same';
  if (d > 0.6 * MAP) return 'far';
  return null;
}
const REL_P = { front: 0.85, back: 0.85, beside: 0.85, near: 0.85, cross: 0.8, bridge: 0.8, same: 0.5, far: 0.45 };

/** Escolhe uma alternativa ainda não usada por este morador (se todas já foram, qualquer uma menos a última dita). */
function choose(alts, used) {
  if (!alts || !alts.length) return null;
  let pool = used ? alts.filter(a => !used.has(a)) : alts;
  if (!pool.length) { let last = null; for (const u of used) if (alts.includes(u)) last = u; pool = alts.length > 1 ? alts.filter(a => a !== last) : alts; }
  const s = pick(pool);
  if (used) { used.delete(s); used.add(s); }   // (o Set guarda a ordem: a última dita fica no fim)
  return s;
}
const OPENERS = ['Desculpa a demora, tava ', 'Atendi correndo: tava ', 'Atendi pingando: tava ', 'Você me pegou ', 'Eu estava '];
/** Versão curta de uma reação ("Desculpa a demora, tava regando…" → "Tava regando…"), usada só quando falta espaço. */
const shortReact = x => { const o = OPENERS.find(q => x.startsWith(q)); return o ? 'Tava ' + x.slice(o.length) : x; };
const OPENERS_EN = ['Sorry it took me a sec, I was ', 'Ran to the door: I was ', 'Answered dripping wet: I was ', 'You caught me ', 'I was '];
const shortReactEn = x => { const o = OPENERS_EN.find(q => x.startsWith(q)); return o ? 'I was ' + x.slice(o.length) : x; };
/** Junta as partes da fala; se passar do limite, troca pelas alternativas mais curtas e depois tira as opcionais.
 *  Devolve { pt, en }: o português sai exatamente como sempre (mesmos sorteios); o inglês usa as MESMAS escolhas (o item de
 *  mesmo índice de part.en) e encurta do mesmo jeito, só que com as listas inglesas (sem sortear nada). */
function fit(name, parts, used, nameEn = name) {
  const max = limit() - name.length - 4;
  const P = parts.filter(p => p && p.alts && p.alts.length);
  const ch = P.map(p => choose(p.alts, used));   // (nem a reação nem o modelo se repetem logo em seguida no mesmo morador)
  const ix = ch.map((c, i) => P[i].alts.indexOf(c));
  const total = () => ch.reduce((s, c) => s + (c ? c.length + 1 : 0), 0) - 1;
  const idx = pri => P.map((p, i) => i).filter(i => P[i].pri === pri);
  for (const i of [2, 0, 1].flatMap(idx)) { if (total() <= max) break; const s = P[i].alts.map(P[i].pri === 1 ? shortReact : x => x).reduce((m, x) => (x.length < m.length ? x : m)); if (s.length < ch[i].length) ch[i] = s; }   // 1º encurta: lugar, informação, reação
  for (const i of [2, 1].flatMap(idx)) { if (total() <= max) break; ch[i] = null; }                                                                 // depois tira: lugar, reação
  for (const i of idx(3)) { if (total() <= max) break; const s = P[i].alts.reduce((m, x) => (x.length < m.length ? x : m)); if (s.length < ch[i].length) ch[i] = s; }   // comentário da DICA: encurta por último
  const roomy = () => total() <= Math.max(max, hitMax() - name.length - 4);                                                       // (o comentário pode passar do limite até o que ainda cabe na barra, hitMax)
  for (const i of idx(3)) { if (roomy()) break; if (P[i].tiny && P[i].tiny.length < ch[i].length) ch[i] = P[i].tiny; }   // último recurso: a versão bem curta, que entra sempre (no celular estreito, com pista longa, a barra pode ganhar uma linha)
  return { pt: ch.filter(Boolean).join(' '), en: fitEn(nameEn, P, ix) };
}
/** A mesma fala em inglês: as escolhas do português (índices ix) e o mesmo jeito de encurtar, com o texto e o limite inglês. */
function fitEn(name, P, ix) {
  const max = limit() - name.length - 4;
  const A = P.map(p => (p.en && p.en.length === p.alts.length ? p.en : p.alts));
  const ch = A.map((a, i) => a[ix[i]]);
  const total = () => ch.reduce((s, c) => s + (c ? c.length + 1 : 0), 0) - 1;
  const idx = pri => P.map((p, i) => i).filter(i => P[i].pri === pri);
  const tinyOf = i => (P[i].tinyEn != null ? P[i].tinyEn : P[i].tiny);
  for (const i of [2, 0, 1].flatMap(idx)) { if (total() <= max) break; const s = A[i].map(P[i].pri === 1 ? shortReactEn : x => x).reduce((m, x) => (x.length < m.length ? x : m)); if (s.length < ch[i].length) ch[i] = s; }
  for (const i of [2, 1].flatMap(idx)) { if (total() <= max) break; ch[i] = null; }
  for (const i of idx(3)) { if (total() <= max) break; const s = A[i].reduce((m, x) => (x.length < m.length ? x : m)); if (s.length < ch[i].length) ch[i] = s; }
  for (const i of idx(0)) { if (total() <= max) break; const s = P[i].bareEn; if (s && s.length < ch[i].length) ch[i] = s; }   // (a informação inglesa costuma ser mais longa: fica só ela, sem a moldura do modelo)
  const roomy = () => total() <= Math.max(max, hitMax() - name.length - 4);
  for (const i of idx(3)) { if (roomy()) break; const t = tinyOf(i); if (t && t.length < ch[i].length) ch[i] = t; }
  return ch.filter(Boolean).join(' ');   // ({o} só existe nos itens em português usados como reserva: o chamador troca pelo gênero, como no português)
}
/** Reação à DICA (pri 3, sempre antes da resposta): palavras para a construção do morador. */
const HIT_OWN = new Set(['house', 'ven', 'fav', 'gard', 'mdh', 'row', 'mvh']);
function hitWords(h) {
  const H = HOUSES[h], k = H.kind || 'house';
  if (k === 'fav') return { casa: 'a minha casa', no: 'na minha laje', tel: 'minha laje', o: 'a laje' };   // Morro: casas de laje
  if (HIT_OWN.has(k) || (k === 'farm' && H.type === 'house')) return { casa: 'a minha casa', no: 'no meu telhado', tel: 'meu telhado', o: 'o telhado' };
  return { casa: ref(h).a, no: 'no telhado', tel: 'o telhado', o: 'o telhado' };                           // prédio, loja, oficina, celeiro, módulo…
}
function hitWordsEn(h) {
  const H = HOUSES[h], k = H.kind || 'house';
  if (k === 'fav') return { casa: 'my house', no: 'on my rooftop', tel: 'my rooftop', o: 'the rooftop' };
  if (HIT_OWN.has(k) || (k === 'farm' && H.type === 'house')) return { casa: 'my house', no: 'on my roof', tel: 'my roof', o: 'the roof' };
  return { casa: refEn(h).a, no: 'on the roof', tel: 'the roof', o: 'the roof' };
}

// ---------------------------------------------------------------------------------------------------------------------
// Carreira (Bairros 1–12): SERVIÇOS dentro da partida (game.startJob). Sem serviço (Modo Livre, Bairros 13–24) nada
// disto roda. Itens dos lotes: { n: 'Pizza', a: 'a pizza', icon: '🍕' } (jobs.js; 'N' também vale).
// ---------------------------------------------------------------------------------------------------------------------
const lower1 = s => s.charAt(0).toLowerCase() + s.slice(1);
const cap1 = s => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const COLD = /refrigerante|caldo de cana|suco|açaí|picolé|sorvete|milk/i;
const HOT = /pizza|marmita|sopa|caldo verde|feijoada|pastel|burguer|batata|pão|esfiha|lanche/i;
const PLURAL_W = { pão: 'pães', pastel: 'pastéis', francês: 'franceses', 'x-burguer': 'x-búrgueres', mel: 'méis' };
const pluralWord = w => PLURAL_W[w] || (/[aeiouáéíóúâêôãõ]$/i.test(w) ? w + 's' : /[rzs]$/i.test(w) ? w + 'es' : /l$/i.test(w) ? w.slice(0, -1) + 'is' : w);
/** "pizza" → "pizzas", "batata frita" → "batatas fritas", "pão de queijo" → "pães de queijo". */
function pluralName(n) {
  const ws = n.split(' '), de = ws.findIndex(w => w === 'de' || w === 'do' || w === 'da');
  return ws.map((w, i) => (de < 0 || i < de ? pluralWord(w) : w)).join(' ');
}
const NUM_F = ['', 'uma', 'duas', 'três', 'quatro', 'cinco'], NUM_M = ['', 'um', 'dois', 'três', 'quatro', 'cinco'];
/** Palavras para falar de um item do pedido (gênero e número saem do artigo de 'a': "a pizza", "o x-burguer", "os docinhos"). */
export function itemWords(it) {
  it = it || {};
  const N = cap1(tx(it.n || it.N, 'pt') || 'Pedido'), a = tx(it.a, 'pt') || 'o ' + lower1(N);
  const art = a.split(' ')[0].toLowerCase(), f = art[0] === 'a', pl = art.length > 1, n = a.slice(art.length + 1);
  const end = (f ? 'a' : 'o') + (pl ? 's' : ''), mine = (f ? 'minha' : 'meu') + (pl ? 's' : '');
  return { N, n, a, art, f, pl, end, icon: it.icon || '', da: 'd' + art + ' ' + n, esse: (f ? 'essa' : 'esse') + (pl ? 's' : '') + ' ' + n,
    mine, meu: mine + ' ' + n, temp: (COLD.test(n) ? 'geladinh' : HOT.test(n) ? 'quentinh' : 'fresquinh') + end, chegou: pl ? 'chegaram' : 'chegou', ta: pl ? 'tão' : 'tá' };
}
/** "as duas pizzas e o refrigerante" (itens iguais viram um só, com o número). */
export function itemList(items) {
  const groups = [];
  for (const it of items || []) { const w = itemWords(it), g = groups.find(x => x.w.n === w.n); if (g) g.c++; else groups.push({ w, c: 1 }); }
  const parts = groups.map(({ w, c }) => (c === 1 || w.pl ? w.a : `${w.f ? 'as' : 'os'} ${(w.f ? NUM_F : NUM_M)[c] || c} ${pluralName(w.n)}`));
  return parts.length < 2 ? parts[0] || '' : parts.slice(0, -1).join(', ') + ' e ' + parts[parts.length - 1];
}
/** itemWords em inglês (mesmos campos, com sentido inglês; ver src/i18n/en/talk.js). O nome inglês vem do próprio item
 *  (it.en = { n, pl } ou it.n/it.N = loc), senão da tabela ITEM_EN pelo nome português. */
export function itemWordsEn(it) {
  it = it || {};
  const pt = itemWords(it), raw = it.n || it.N;
  const en = (it.en && it.en.n ? it.en : null) || (isLoc(raw) && tx(raw, 'en') ? { n: tx(raw, 'en'), pl: !!(it.en && it.en.pl) } : null) || E.ITEM_EN[pt.N] || (warnEn('ITEM.' + pt.N), { n: pt.N });
  const N = en.N || cap1(en.n), n = en.N ? en.n : N.charAt(0).toLowerCase() + N.slice(1), pl = !!en.pl;   // (en.N: nome com maiúscula própria, ex. "French roll")
  const temp = COLD.test(pt.n) ? 'ice-cold' : HOT.test(pt.n) ? 'hot' : 'fresh';
  return { N, n, a: 'the ' + n, da: 'the ' + n, art: 'the', f: false, pl, end: '', icon: pt.icon, esse: (pl ? 'these ' : 'this ') + n, mine: 'mine', meu: 'my ' + n,
    temp, chegou: 'got here', ta: pl ? 'are' : 'is', is: pl ? 'are' : 'is', was: pl ? 'were' : 'was', it: pl ? 'they' : 'it', its: pl ? "they're" : "it's", ptN: pt.n };
}
const NUM_EN = ['', 'one', 'two', 'three', 'four', 'five'];
/** "the two pizzas and the soda". */
export function itemListEn(items) {
  const groups = [];
  for (const it of items || []) { const w = itemWordsEn(it), g = groups.find(x => x.w.ptN === w.ptN); if (g) g.c++; else groups.push({ w, c: 1 }); }
  return E.joinEn(groups.map(({ w, c }) => (c === 1 || w.pl ? w.a : `the ${NUM_EN[c] || c} ${E.pluralEn(w.n)}`)));
}
/** itemWords / itemList no idioma l. */
export const itemWordsIn = (it, l = getLang()) => (l === 'en' ? itemWordsEn(it) : itemWords(it));
export const itemListIn = (items, l = getLang()) => (l === 'en' ? itemListEn(items) : itemList(items));
/** Lojas que vendem comida (se a do serviço não veio na composição, a retirada vai para outra destas). */
const SHOP_FOOD = [67, 32, 35, 36], SHOP_LABEL = { 32: 'Padaria', 35: 'Sorveteria', 36: 'Mercadinho', 67: 'Lanchonete' };
/** Nome de quem entrega na retirada (lojas: "Dona Odete (Lanchonete)"). */
const pickupWho = (pk, base) => (pk.type === 'shop' && pk.label && (base + ' (' + pk.label + ')').length <= 28 ? base + ' (' + pk.label + ')' : base);
const pickupWhoEn = (pk, base) => (pk.type === 'shop' && pk.labelEn && (base + ' (' + pk.labelEn + ')').length <= 30 ? base + ' (' + pk.labelEn + ')' : base);
const PICKUP_WHO_DEF = { gas: 'Gas station attendant', cafe: 'Caffè waiter', stop: 'Trolley inspector' };
/** Palavra do veículo do serviço (todas femininas: "da bicicleta", "da moto", "da van", "da lancha"). */
const VEH_WORD = { bike: 'bicicleta', moto: 'moto', van: 'van', boat: 'lancha', lancha: 'lancha', bicicleta: 'bicicleta' };
const vehWordOf = (job, opts) => VEH_WORD[opts.vehicle] || (job.level === 9 ? 'lancha' : job.level <= 2 ? 'bicicleta' : job.level <= 5 ? 'moto' : 'van');
/** A palavra inglesa do veículo (o motor troca "van" por ela nas falas inglesas). */
const VEH_EN = { bicicleta: 'bike', moto: 'scooter', van: 'van', lancha: 'boat', pickup: 'truck', sled: 'sled', cart: 'carriage' };   // (caminhonete = "truck" no texto corrido: glossário 0.1)
const vanTo = w => s => s.replace(/\b([Vv])an\b/g, (m, c) => (c === 'V' ? w.charAt(0).toUpperCase() + w.slice(1) : w));
/** Reserva, se CARGO_SWAP_EN ainda não existir: "package" vira "letter"/"milk". */
const SWAP_DEF_EN = {
  carta: [[/\bpackages\b/g, 'letters'], [/\bPackages\b/g, 'Letters'], [/\bpackage\b/g, 'letter'], [/\bPackage\b/g, 'Letter']],
  leite: [[/\bpackages\b/g, 'milk'], [/\bPackages\b/g, 'Milk'], [/\bpackage\b/g, 'milk'], [/\bPackage\b/g, 'Milk']],
};
/** makeSwap em inglês (mesmas decisões: carga do serviço e veículo). */
function makeSwapEn(cargo, vehPt) {
  let base = dig(E.CARGO_SWAP_EN, cargo);
  if (!base && TALK.CARGO_SWAP[cargo]) { warnEn('CARGO_SWAP.' + cargo); base = SWAP_DEF_EN[cargo]; }
  const rules = (base || []).map(([re, to]) => s => s.replace(re, to));
  if (vehPt !== 'van') rules.push(vanTo(VEH_EN[vehPt] || vehPt));
  return rules.length ? s => rules.reduce((t, f) => f(t), s) : null;
}
/** Troca de palavras nas falas de sempre conforme o serviço (carta/garrafa; bicicleta/moto/lancha). */
function makeSwap(cargo, veh) {
  const rules = (TALK.CARGO_SWAP[cargo] || []).slice();
  if (veh !== 'van') rules.push([/\b(da|a|na|de) van\b/g, `$1 ${veh}`]);
  return rules.length ? s => rules.reduce((t, [re, to]) => t.replace(re, to), s) : null;
}
/** Etiqueta do que é entregue numa cadeia ("Carta para a casa com …"). */
const CHAIN_LABEL = (job, lv) => job.cargo === 'carta' ? (lv >= 6 ? '✉️ Carta registrada' : '✉️ Carta') : job.cargo === 'leite' ? '🥛 Leite'
  : job.cargo === 'comida' ? '🍱 Pedido' : '📦 Encomenda do Correio Ipê';
const CHAIN_LABEL_EN = (job, lv) => job.cargo === 'carta' ? (lv >= 6 ? '✉️ Registered letter' : '✉️ Letter') : job.cargo === 'leite' ? '🥛 Milk'
  : job.cargo === 'comida' ? '🍱 Order' : '📦 Ipê Post package';

/** Atividade do morador em inglês: o trio de ACTS_EN / FEAT_EN / TWIN_EN na mesma posição do trio português (mapa montado
 *  na 1ª vez; FEAT pode reaproveitar trios de ACTS pela referência — vale o primeiro inglês encontrado). */
let ACT_EN = null;
function actEnOf(trio) {
  if (!ACT_EN) {
    ACT_EN = new Map();
    const add = (p, e) => { if (p && (!ACT_EN.has(p) || !ACT_EN.get(p))) ACT_EN.set(p, e || null); };
    for (const g in TALK.ACTS) (TALK.ACTS[g] || []).forEach((t, i) => add(t, dig(E.ACTS_EN, g, i)));
    for (const set in TALK.FEAT) for (const tag in TALK.FEAT[set]) add(TALK.FEAT[set][tag], dig(E.FEAT_EN, set, tag));
    add(TALK.TWIN, E.TWIN_EN);
  }
  return ACT_EN.get(trio) || (warnEn('ACTS'), null);
}

export class Game {
  constructor() {
    this.delivered = 0;
    this.setNeighborhood(ALL, ALL, 16);
  }

  /**
   * Define o bairro: `pool` = casas presentes, `slots` = lotes que recebem casa, `slotCount` = total de lotes
   * (lotes sem casa, como os da praça, ficam com -1 em layout). Começa uma rodada nova.
   */
  setNeighborhood(pool, slots, slotCount, fixed = null) {
    this.candidates = pool.slice();           // casas que podem entrar no bairro
    this.fixed = fixed || {};                 // { lote: casa } que nunca mudam (ex.: a casa do canto do Bairro 1)
    this.slots = slots.slice();
    this.slotCount = slotCount;
    this.prevRoute = null;
    this.prevPerm = null;
    this.newRound();
  }

  /** Embaralha as casas nos lotes e sorteia uma nova rota de ROUTE_LEN casas (4 erradas + a certa). */
  newRound() {
    this.clearJob();                          // (o serviço da Carreira é montado de novo por startJob depois da composição)
    const fixedHouses = Object.values(this.fixed);
    const free = this.slots.filter(s => !(s in this.fixed));
    let perm;
    do { perm = shuffle(this.candidates.filter(h => !fixedHouses.includes(h))).slice(0, free.length); }
    while (this.prevPerm && perm.every((v, i) => v === this.prevPerm[i]));
    this.layout = Array(this.slotCount).fill(-1);   // layout[lote] = índice da casa (-1 = sem casa)
    this.slotOf = [];                               // slotOf[casa] = lote
    for (const s in this.fixed) { this.layout[s] = this.fixed[s]; this.slotOf[this.fixed[s]] = +s; }
    free.forEach((s, i) => { this.layout[s] = perm[i]; this.slotOf[perm[i]] = s; });
    if (this.arrange) this.arrange(this.layout, free);   // ex.: Bairro 10 põe as casas gêmeas em lados opostos do canal
    this.layout.forEach((h, s) => { if (h >= 0) this.slotOf[h] = s; });
    setPlaceTags(this.placeTags ? this.placeTags(this.layout) : null);
    this.pool = this.layout.filter(h => h >= 0 && !HOUSES[h].noDelivery);   // destinos desta partida (as fixas também entram; o Grillby's não é destino)

    const len = ROUTE_LEN;
    let route;
    for (let tries = 0; tries < 50; tries++) {
      route = shuffle(this.pool.slice()).slice(0, len);
      const p = this.prevRoute;
      if (!p || (route[len - 1] !== p[p.length - 1] && route[0] !== p[0])) break;
    }
    this.route = route;                       // rota planejada; o último é o destinatário
    this.clues = route.map(h => makeClue(h, this.pool));   // clues[i] descreve route[i]
    if (this.ensure) this.ensure(this, this.pool);           // garantias do bairro (ex.: Bairro 6)
    this.step = 0;                            // índice da casa indicada atualmente
    this.hintByNarrator = false;
    this.hintHits = new Set();                // casas que a seta da DICA realmente atingiu nesta partida (o morador comenta uma vez)
    this.hitNow = -1;
    this.visits = new Map();                  // visitas a cada casa nesta entrega
    this.people = new Map();                  // moradores desta partida: temperamento, atividade, falas já usadas
    this.usedActs = new Set();
    this.tempers = [];
    this.prevPerm = perm;
    this.prevRoute = route.slice();
  }

  /**
   * Modo Livre: nova encomenda no MESMO mapa (sem embaralhar as casas), com rota sorteada
   * só entre as casas disponíveis (`available`, ex.: as que não foram destruídas).
   */
  newDelivery(available) {
    this.clearJob();
    const pool = available.slice();
    const len = Math.min(pool.length, ROUTE_LEN);
    let route;
    for (let tries = 0; tries < 50; tries++) {
      route = shuffle(pool.slice()).slice(0, len);
      const p = this.prevRoute;
      if (!p || (route[len - 1] !== p[p.length - 1] && route[0] !== p[0])) break;
    }
    this.route = route;
    this.clues = route.map(h => makeClue(h, this.pool));
    if (this.ensure) this.ensure(this, pool);
    this.step = 0;
    this.hintByNarrator = false;
    this.visits = new Map();                  // (os moradores continuam os mesmos: lembram de você)
    this.prevRoute = route.slice();
  }

  get recipient() { return this.route[this.route.length - 1]; }

  // ===================================================================================================================
  // Reação à DICA: o main registra a casa no impacto da seta (hint.onLand). Na próxima tentativa de entrega ALI (visit),
  // o morador comenta antes da resposta de sempre, na mesma fala, e o registro daquela casa some. Vizinhos não reagem.
  // newRound (partida nova) apaga tudo; newDelivery (Livre, próxima encomenda na mesma partida) mantém.
  // ===================================================================================================================
  /** Fora dos serviços: o veículo local troca a palavra nas falas de sempre ("lembro da van" → "lembro do trenó"); com a van
   *  (e nos menus) nada muda. Os serviços da Carreira têm a própria troca (jobSwap). */
  setVehicle(kind) {
    const w = { pickup: 'caminhonete', sled: 'trenó', cart: 'carruagem' }[kind], masc = kind === 'sled';
    this.vehSwap = w ? s => s.replace(/\b(da|a|na|de) van\b/g, (m, p) => (masc ? { da: 'do', a: 'o', na: 'no', de: 'de' }[p] : p) + ' ' + w) : null;
    this.vehSwapEn = w ? vanTo(VEH_EN[kind]) : null;
  }
  markHintHit(h) { if (h != null && h >= 0 && HOUSES[h]) this.hintHits.add(h); }
  clearHintHits() { this.hintHits.clear(); this.hitNow = -1; }
  /** Comentário do morador da casa h sobre a seta (parte da fala, pri 3), só se a seta acertou esta casa e esta é a visita. */
  hitPart(h, P) {
    if (h == null || h < 0 || this.hitNow !== h || !P) return null;
    const V = TALK.HIT[P.voice] || TALK.HIT.base, L = (V[P.t] && V[P.t].length ? V[P.t] : TALK.HIT.base[P.t]) || TALK.HIT.base.direto, w = hitWords(h);
    const TV = TALK.HIT_TINY[P.voice] || TALK.HIT_TINY.base, tiny = TV[P.t] || TALK.HIT_TINY.base[P.t] || null;
    const alts = L.map(f => (typeof f === 'function' ? f(w) : f));
    this.hitAlts = tiny ? alts.concat(tiny) : alts;   // (visit confere qual entrou)
    // inglês: a mesma lista (mesma voz/temperamento de onde o português veio) e o mesmo índice
    const vk = TALK.HIT[P.voice] ? P.voice : 'base', path = V[P.t] && V[P.t].length ? [vk, P.t] : TALK.HIT.base[P.t] ? ['base', P.t] : ['base', 'direto'], wE = hitWordsEn(h);
    const en = mir(L, dig(E.HIT_EN, ...path), 'HIT.' + path.join('.')).map(f => callE(f, [w], [wE]));
    const tk = TALK.HIT_TINY[P.voice] ? P.voice : 'base', tp = TV[P.t] ? [tk, P.t] : ['base', P.t];
    let tinyEn = tiny == null ? null : dig(E.HIT_TINY_EN, ...tp);
    if (tiny != null && typeof tinyEn !== 'string') { warnEn('HIT_TINY.' + tp.join('.')); tinyEn = tiny; }
    return { alts, tiny, pri: 3, en, tinyEn };
  }

  // ===================================================================================================================
  // Carreira (Bairros 1–12): o SERVIÇO da partida. newRound/newDelivery apagam o serviço; o main chama startJob de novo
  // depois da composição e do applyJams (toda partida nova). Sem serviço, Game funciona exatamente como no Modo Livre.
  // ===================================================================================================================
  /** Apaga o serviço (o Modo Livre nunca tem um). */
  clearJob() {
    this.job = null; this.lot = null; this.jobPk = null; this.jobDone = false; this.jobSwap = null; this.jobSwapEn = null;
    this.jobAcross = new Set(); this.jobLv = 0; this.pkPersona = null;
  }

  /** O que os filtros dos serviços (pick/fallback/clueTag em jobs.js) sabem de um destino da partida. */
  info(h) {
    const H = HOUSES[h], s = this.slotOf[h], slot = s == null ? -1 : s;
    return { h, kind: H.kind || 'house', tags: new Set(tagsOf(h)), slot, row: slot >= 0 ? Math.floor(slot / GRID) : -1, col: slot >= 0 ? slot % GRID : -1,
      twin: twinOf(h, this.layout, this.slotOf) >= 0, acrossJam: this.jobAcross.has(slot) };
  }

  /**
   * Monta o serviço `job` (jobs.js) nesta partida, DEPOIS da composição e do applyJams. opts:
   *  avail       destinos possíveis (padrão: this.pool; o main passa o pool sem os lotes engarrafados)
   *  jammed      lotes engarrafados (barriers.jammedSlots): saem dos destinos e dão o "outro lado" do Bairro 7
   *  acrossJam   (opcional) lotes do outro lado de um engarrafamento, se o main já calculou
   *  pickupH     casa/loja da retirada (padrão: job.pickup.h); pickupPoint {x, z} para posto/café/parada
   *  pickupLabel / pickupWhere   nome e "onde" da retirada (ex.: 'na Parada Oeste'), se diferentes dos de jobs.js
   *  vehicle     'bike'|'moto'|'van'|'boat' (só muda palavras das falas; padrão: pelo bairro do serviço)
   *  lv          bairro (índice; padrão job.level)
   * chain: a cadeia de palpites de sempre (len casas), com o destinatário escolhido por job.pick (senão job.fallback,
   *   senão qualquer um) e job.clueTag forçada na pista final; game.ensure só mexe nas casas do meio.
   * lot: um pedido por item, clientes DIFERENTES (casas e prédios residenciais), cada um com pista direta e única.
   * Devolve o resumo { kind, route | orders, pickup }.
   */
  startJob(job, opts = {}) {
    this.clearJob();
    if (!job) return null;
    this.job = job; this.jobLv = opts.lv != null ? opts.lv : job.level || 0;
    this.jobSwap = makeSwap(job.cargo, vehWordOf(job, opts));
    this.jobSwapEn = makeSwapEn(job.cargo, vehWordOf(job, opts));
    const jammed = new Set(opts.jammed || []);
    this.jobAcross = new Set(opts.acrossJam || [...jammed].map(s => s + GRID).filter(s => s < GRID * GRID && !jammed.has(s)));
    const inPlay = h => h != null && h >= 0 && HOUSES[h] && this.slotOf[h] != null && this.layout[this.slotOf[h]] === h;
    // ---- retirada ----
    const P = job.pickup;
    if (P) {
      let ph = opts.pickupH != null ? opts.pickupH : P.h != null ? P.h : null, label = opts.pickupLabel || P.label || '', where = opts.pickupWhere || P.where || '';
      if (ph != null && !inPlay(ph)) {                                 // (a loja do serviço não veio na composição: outra que venda comida, para nunca travar)
        const alt = SHOP_FOOD.find(x => x !== ph && inPlay(x));
        ph = P.type === 'shop' && alt != null ? alt : null;
        if (ph != null) { label = SHOP_LABEL[ph]; where = 'na ' + label; }
      }
      const point = opts.pickupPoint || null;
      // (nome e "onde" podem vir bilíngues de jobs.js/main.js; o português fica em label/where, o inglês em labelEn/whereEn)
      const labelPt = tx(label, 'pt') || '', wherePt = tx(where, 'pt') || '';
      const labelE = isLoc(label) ? tx(label, 'en') : E.labelEn(labelPt), whereE = isLoc(where) ? tx(where, 'en') : E.whereEn(wherePt, labelPt);
      label = labelPt; where = wherePt;
      this.jobPk = { type: P.type, h: ph, point, label, where, labelEn: labelE, whereEn: whereE, foot: !!(opts.pickupFoot != null ? opts.pickupFoot : P.foot),
        picked: ph == null && !point, missing: ph == null && !point, clue: ph != null ? makeClue(ph, this.pool) : null };   // (sem lugar nenhum: já começa retirado)
    }
    const pk = this.jobPk && this.jobPk.h;
    const inter = (opts.avail || this.pool).filter(h => inPlay(h) && !HOUSES[h].noDelivery && h !== pk && !jammed.has(this.slotOf[h]));
    const dest = inter.filter(h => !HOUSES[h].narrator);              // a casa do K nunca é destinatário nem cliente
    const test = f => h => { try { return !!f(h, this.info(h)); } catch (e) { return false; } };
    if (job.kind === 'lot') {
      const items = job.items || [], client = h => { const k = HOUSES[h].kind || 'house'; return k === 'house' || k === 'apt'; };
      const want = job.pick ? test(job.pick) : () => true;
      const ord = shuffle(dest.filter(h => client(h) && want(h))).concat(shuffle(dest.filter(h => client(h) && !want(h))), shuffle(dest.filter(h => !client(h))));
      this.lot = { sel: 0, orders: items.map((item, i) => ({ i, item, h: ord[i], name: speaker(ord[i]), nameEn: ord[i] != null ? speakerEn(ord[i]) : null, clue: makeClue(ord[i], this.pool), done: false })).filter(o => o.h != null) };
      if (this.ensure && !job.pick && this.lot.orders.length) {          // garantias das missões (Bairro 6: "Confundi as cores") também no lote:
        const os = this.lot.orders, r0 = this.route, c0 = this.clues;  // os clientes fazem o papel da rota (casa vermelha/azul com a cor na pista)
        this.route = os.map(o => o.h); this.clues = os.map(o => o.clue);
        try { this.ensure(this, dest.filter(client)); } catch (e) { /* fica o sorteio */ }
        os.forEach((o, i) => { const h = this.route[i]; if (h != null && h !== o.h) { o.h = h; o.name = speaker(h); o.nameEn = speakerEn(h); } if (this.clues[i]) o.clue = this.clues[i]; });
        this.route = r0; this.clues = c0;
      }
      this.jobSync();
      return { kind: 'lot', orders: this.orders, pickup: this.pickup };
    }
    // ---- cadeia (carta, leite, encomenda) ----
    const len = Math.max(1, Math.min(job.len || ROUTE_LEN, inter.length));
    let cands = job.pick ? dest.filter(test(job.pick)) : dest.slice();
    if (!cands.length && job.fallback) cands = dest.filter(test(job.fallback));
    if (!cands.length) cands = dest.length ? dest : inter;
    const prev = this.prevRoute && this.prevRoute[this.prevRoute.length - 1];
    const rec = pick(cands.length > 1 ? cands.filter(h => h !== prev) : cands);
    const route = shuffle(inter.filter(h => h !== rec)).slice(0, len - 1).concat(rec);
    let tag = job.clueTag;
    if (typeof tag === 'function') { try { tag = tag(this.info(rec)); } catch (e) { tag = null; } }
    this.route = route;
    this.clues = route.map((h, i) => (i === route.length - 1 && tag ? makeClueWith(h, this.pool, tag) : makeClue(h, this.pool)));
    if (this.ensure && route.length > 1) {                            // garantias das missões (Bairros 6/7): só nas casas do meio
      const rc = this.clues[route.length - 1];
      this.route = route.slice(0, -1); this.clues = this.clues.slice(0, -1);
      this.ensure(this, inter.filter(h => h !== rec));
      this.route.push(rec); this.clues.push(rc);
    }
    this.step = 0; this.hintByNarrator = false; this.visits = new Map();
    this.prevRoute = this.route.slice();
    return { kind: 'chain', route: this.route.slice(), pickup: this.pickup };
  }

  /** Lote: route/clues/step espelham o alvo atual (retirada ou pedido selecionado), para o código que lê
   *  game.route[game.step] (DICA, missões, copas do Bosque) continuar valendo sem mudança. */
  jobSync() {
    if (!this.lot) return;
    const t = this.target, c = this.targetClue;
    this.route = t != null ? [t] : this.route; this.clues = c ? [c] : this.clues; this.step = 0; this.hintByNarrator = false;
  }

  /** Casa para a DICA: a retirada (antes de retirar), o pedido selecionado (lote) ou a casa indicada (cadeia). null = sem casa (posto/café/parada: use pickup.point). */
  get target() {
    const pk = this.jobPk;
    if (pk && !pk.picked) return pk.h;
    if (this.lot) { const o = this.lot.orders[this.lot.sel]; return o ? o.h : null; }
    return this.route[this.step];
  }
  /** Pista do alvo (lista de características) ou null. */
  get targetClue() {
    const pk = this.jobPk;
    if (pk && !pk.picked) return pk.clue;
    if (this.lot) { const o = this.lot.orders[this.lot.sel]; return o ? o.clue : null; }
    return this.clues[this.step];
  }
  /** Muda quando o alvo muda (DICA uma vez por alvo): 'p' = retirada, 'o<i>' = pedido i, número = passo da cadeia (Livre: o mesmo game.step de sempre). */
  get targetKey() {
    const pk = this.jobPk;
    if (pk && !pk.picked) return 'p';
    if (this.lot) { const o = this.lot.orders[this.lot.sel]; return o ? 'o' + o.i : 'o'; }
    return this.step;
  }
  /** Pedidos do lote (cópias): { i, item, icon, n (nome do item), h, name, clue, clueText ('a casa com …'), done, selected }. */
  get orders() { return this.ordersIn(getLang()); }
  /** orders no idioma l (n, name e clueText). */
  ordersIn(l = getLang()) {
    const L = this.lot, en = l === 'en';
    return L ? L.orders.map(o => ({ i: o.i, item: o.item, icon: o.item.icon || '', n: itemWordsIn(o.item, l).N, h: o.h, name: en ? o.nameEn || o.name : o.name, clue: o.clue.slice(),
      clueText: en ? `${refEn(o.h).a} with ${phraseEn(o.clue)}` : `${ref(o.h).a} com ${phrase(o.clue)}`, done: o.done, selected: o.i === L.orders[L.sel].i })) : [];
  }
  /** Índice do pedido selecionado (-1 sem lote). */
  get sel() { return this.lot ? this.lot.sel : -1; }
  /** Seleciona o próximo pedido ainda não entregue (d = 1 / -1), em ciclo. Devolve o índice selecionado. */
  selectNext(d = 1) {
    const L = this.lot; if (!L) return -1;
    const n = L.orders.length, s = d < 0 ? -1 : 1;
    for (let k = 1; k <= n; k++) { const j = (((L.sel + s * k) % n) + n) % n; if (!L.orders[j].done) { L.sel = j; break; } }
    this.jobSync();
    return L.sel;
  }
  /** Seleciona o pedido i (se ainda não foi entregue). */
  select(i) {
    const L = this.lot; if (!L || !L.orders[i] || L.orders[i].done) return false;
    L.sel = i; this.jobSync(); return true;
  }
  /** Lote: pedidos entregues / total. Cadeia: 0 ou 1 de 1. Sem serviço: 0 de 0. */
  get doneCount() { return this.lot ? this.lot.orders.filter(o => o.done).length : this.job ? (this.jobDone ? 1 : 0) : 0; }
  get total() { return this.lot ? this.lot.orders.length : this.job ? 1 : 0; }
  /** Pedidos ainda na bag. */
  get pending() { return this.lot ? this.lot.orders.filter(o => !o.done).length : 0; }
  /** Retirada: { type, h (casa/loja ou null), point ({x, z} ou null), picked, label, where, foot, clue, missing } ou null. */
  get pickup() {
    const pk = this.jobPk;
    return pk ? { type: pk.type, h: pk.h, point: pk.point, picked: pk.picked, label: pk.label, where: pk.where, labelEn: pk.labelEn, whereEn: pk.whereEn, foot: pk.foot, clue: pk.clue && pk.clue.slice(), missing: pk.missing } : null;
  }
  /** Cartão do pedido selecionado para o HUD (hud.setOrder): { i, icon, item, name, clue, pending, total } ou null (sem lote ou antes da retirada). */
  get orderCard() { return this.orderCardIn(getLang()); }
  /** orderCard no idioma l. */
  orderCardIn(l = getLang()) {
    const L = this.lot, pk = this.jobPk;
    if (!L || (pk && !pk.picked)) return null;
    const o = L.orders[L.sel]; if (!o || o.done) return null;
    if (l === 'en') return { i: o.i, icon: o.item.icon || '', item: itemWordsEn(o.item).N, name: o.nameEn || o.name, clue: `${refEn(o.h).a} with ${phraseEn(o.clue)}`, pending: this.pending, total: L.orders.length };
    return { i: o.i, icon: o.item.icon || '', item: itemWords(o.item).N, name: o.name, clue: `${ref(o.h).a} com ${phrase(o.clue)}`, pending: this.pending, total: L.orders.length };
  }
  /** Comanda do lote (para mostrar na retirada): ['🍕 Pizza — para Dona Cida', …] (inglês: '🍕 Pizza — for Miss Cida'). */
  comanda(l = getLang()) {
    if (!this.lot) return [];
    return l === 'en' ? this.lot.orders.map(o => `${o.item.icon ? o.item.icon + ' ' : ''}${itemWordsEn(o.item).N} — for ${o.nameEn || o.name}`)
      : this.lot.orders.map(o => `${o.item.icon ? o.item.icon + ' ' : ''}${itemWords(o.item).N} — para ${o.name}`);
  }

  /** Retirada feita (o main chama no ponto de retirada; na loja/casa também vale visit(pickup.h)). Devolve a fala de quem
   *  entrega, no formato de visit (kind 'pickup'), ou null se não há retirada pendente. */
  markPicked() {
    const pk = this.jobPk; if (!pk || pk.picked) return null;
    pk.picked = true;
    const r = this.pickupTalk();
    this.jobSync();
    return r;
  }
  /** Fala de quem entrega na retirada (loja, Dona Cotinha no portão, frentista, garçom do café, fiscal do bonde). */
  pickupTalk(again = false) {
    const pk = this.jobPk, L = this.lot, lv = this.jobLv;
    const P = pk.h != null ? this.persona(pk.h, lv) : (this.pkPersona ||= { t: pick(TALK.TEMPERS), name: TALK.PICKUP_WHO[pk.type] || 'Atendente', fem: false, used: new Set() });
    if (P.nameEn == null) P.nameEn = dig(E.PICKUP_WHO_EN, pk.type) || PICKUP_WHO_DEF[pk.type] || 'Clerk';   // (só o atendente sem casa: os moradores já têm)
    const name = pk.h != null ? pickupWho(pk, P.name) : P.name, T = TALK.LOT[P.t] || TALK.LOT.direto;
    const open = TALK.PICKUP_OPEN[pk.label] || TALK.PICKUP_OPEN[pk.type] || TALK.PICKUP_OPEN.shop;
    const x = { list: L ? itemList(L.orders.map(o => o.item)) : 'a encomenda', n: L ? L.orders.length : 1 };
    const hp = pk.h != null ? this.hitPart(pk.h, P) : null;             // (a seta da DICA acertou a loja/casa da retirada)
    // inglês: as mesmas listas (mesmas chaves) e os mesmos índices
    const nameE = pk.h != null ? pickupWhoEn(pk, P.nameEn) : P.nameEn, tk = TALK.LOT[P.t] ? P.t : 'direto', TE = dig(E.LOT_EN, tk) || {};
    const ok0 = TALK.PICKUP_OPEN[pk.label] ? pk.label : TALK.PICKUP_OPEN[pk.type] ? pk.type : 'shop', openE = mir(open, dig(E.PICKUP_OPEN_EN, ok0), 'PICKUP_OPEN.' + ok0);
    const xE = { list: L ? itemListEn(L.orders.map(o => o.item)) : 'the package', n: x.n };
    const parts = [hp].concat(again ? [{ alts: T.again, en: mir(T.again, TE.again, 'LOT.' + tk + '.again'), pri: 0 }]
      : L ? [{ alts: open, en: openE, pri: 2 }, { alts: T.pickup.map(f => f(x)), en: mir(T.pickup, TE.pickup, 'LOT.' + tk + '.pickup').map(f => callE(f, [x], [xE])), pri: 0 }]
        : [{ alts: open, en: openE, pri: 0 }, { alts: TALK.PICKUP_ONE, en: mir(TALK.PICKUP_ONE, E.PICKUP_ONE_EN, 'PICKUP_ONE'), pri: 2 }]);
    const r = fit(name, parts, P.used, nameE), text = r.pt.replace(/\{o\}/g, P.fem ? 'a' : 'o');
    P.met = true;
    return { h: pk.h, name, text, say: loc(text, r.en.replace(/\{o\}/g, P.fem ? 'a' : 'o')), who: loc(name, nameE), success: false, ok: false, kind: again ? 'pickupDone' : 'pickup', order: -1, info: null, facts: [], temper: P.t,
      comanda: this.comanda('pt'), comandaEn: this.comanda('en') };
  }

  /** Lote (e qualquer serviço antes da retirada): a campainha numa casa. Formato de visit + { ok, kind, order, wants }:
   *  'pickup' (retirada) · 'pickupDone' (já retirado) · 'locked' (ainda não retirou: nada muda) · 'ok' (o pedido certo para
   *  este cliente: só ele fica entregue; a seleção vai ao próximo pendente; success = era o último) · 'wrong' (cliente com
   *  outro pedido pendente: avisa qual pediu, nada muda) · 'already' (cliente já atendido) · 'notClient' (sem palpite). */
  lotVisit(h, lv = this.jobLv) {
    const pk = this.jobPk, L = this.lot;
    if (pk && pk.h === h) return pk.picked ? this.pickupTalk(true) : this.markPicked();
    const base = { h, success: false, ok: false, order: -1, wants: -1, info: null, facts: [] };
    if (HOUSES[h].narrator) {
      const text = pick(NARRATOR.nohint), en = mir(NARRATOR.nohint, dig(E.NARRATOR_EN, 'nohint'), 'NARRATOR.nohint')[NARRATOR.nohint.indexOf(text)];
      return { ...base, name: HOUSES[h].name, kind: 'notClient', narrator: true, text, say: loc(text, en), who: loc(HOUSES[h].name, HOUSES[h].name) };
    }
    const P = this.persona(h, lv), T = TALK.LOT[P.t] || TALK.LOT.direto;
    const tk = TALK.LOT[P.t] ? P.t : 'direto', TE = dig(E.LOT_EN, tk) || {};
    const n = (this.visits.get(h) || 0) + 1; this.visits.set(h, n);
    // ls(k, x, xE): a lista k do temperamento em português (com x) e em inglês (com xE), item a item
    const ls = (k, x, xE) => ({ a: T[k].map(f => f(x)), e: mir(T[k], TE[k], 'LOT.' + tk + '.' + k).map(f => callE(f, [x], [xE])) });
    const done = (kind, L2, extra = {}) => {
      const r = fit(P.name, [this.hitPart(h, P), { alts: L2.a, en: L2.e, pri: 0 }], P.used, P.nameEn), text = r.pt.replace(/\{o\}/g, P.fem ? 'a' : 'o');
      if (kind !== 'locked') P.met = true; else this.visits.set(h, n - 1);   // (antes da retirada não conta como visita)
      return { ...base, ...extra, name: P.name, kind, text, say: loc(text, r.en.replace(/\{o\}/g, P.fem ? 'a' : 'o')), who: loc(P.name, P.nameEn), temper: P.t };
    };
    if ((pk && !pk.picked) || !L) {
      const xe = { lot: !!L, where: pk ? pk.where : '' }, xeE = { lot: !!L, where: pk ? pk.whereEn || pk.where : '' };
      return done('locked', { a: TALK.LOT_EARLY.map(f => f(xe)), e: mir(TALK.LOT_EARLY, E.LOT_EARLY_EN, 'LOT_EARLY').map(f => callE(f, [xe], [xeE])) });
    }
    const sel = L.orders[L.sel], mine = L.orders.find(o => o.h === h);
    const deWho = nm => (FEM.test(nm) ? 'da ' : 'do ') + nm;
    const x = { o: itemWords(sel.item), w: mine ? itemWords(mine.item) : null, who: sel.name, deWho: deWho(sel.name), praWho: (FEM.test(sel.name) ? 'pra ' : 'pro ') + sel.name };
    const whoE = sel.nameEn || sel.name;
    const xE = { o: itemWordsEn(sel.item), w: mine ? itemWordsEn(mine.item) : null, who: whoE, deWho: whoE + "'s", praWho: 'for ' + whoE, list: '', n: L.orders.length };
    if (!mine) return done('notClient', ls('notClient', x, xE));
    if (mine.done) return done('already', ls('already', x, xE), { order: mine.i });
    const same = mine === sel || itemWords(mine.item).n === x.o.n;   // (dois itens iguais no lote: qualquer um serve para quem pediu esse item)
    if (!same) return done('wrong', ls('wrong', x, xE), { order: sel.i, wants: mine.i });
    const met = P.met;
    mine.done = true; this.delivered++;
    const success = L.orders.every(o => o.done);
    if (success) this.jobDone = true;
    else if (mine === sel) this.selectNext(1);                          // (entregou o selecionado: vai ao próximo pendente)
    this.jobSync();
    x.o = itemWords(mine.item); xE.o = itemWordsEn(mine.item);
    return done('ok', ls(met ? 'okAgain' : 'ok', x, xE), { ok: true, success, order: mine.i, swapped: mine !== sel });
  }

  /** Texto principal com serviço (null = o de sempre: palpites da cadeia), no idioma l. */
  jobText(l = getLang()) {
    const pk = this.jobPk, L = this.lot;
    if (l === 'en') {
      if (pk && !pk.picked) {
        const what = pk.clue ? ` — ${refEn(pk.h).a} with ${phraseEn(pk.clue)}` : '', where = pk.whereEn || pk.where;
        return L ? `Pick up the ${L.orders.length} orders ${where}${what}.` : `Pick up the package${pk.foot ? ' on foot' : ''} ${where}${what}.`;
      }
      if (L) {
        const o = L.orders[L.sel];
        if (!o || o.done) return 'All orders delivered!';
        const w = itemWordsEn(o.item);
        return `${w.icon ? w.icon + ' ' : ''}${w.N} for ${o.nameEn || o.name}: ${refEn(o.h).a} with ${phraseEn(o.clue)}.`;
      }
      if (this.step === 0 && this.route.length) return `${CHAIN_LABEL_EN(this.job, this.jobLv)} for ${refEn(this.route[0]).a} with ${phraseEn(this.clues[0])}.`;
      return null;
    }
    if (pk && !pk.picked) {
      const what = pk.clue ? ` — ${ref(pk.h).a} com ${phrase(pk.clue)}` : '';
      return L ? `Retire os ${L.orders.length} pedidos ${pk.where}${what}.` : `Busque a encomenda${pk.foot ? ' a pé' : ''} ${pk.where}${what}.`;
    }
    if (L) {
      const o = L.orders[L.sel];
      if (!o || o.done) return 'Todos os pedidos entregues!';
      const w = itemWords(o.item);
      return `${w.icon ? w.icon + ' ' : ''}${w.N} para ${o.name}: ${ref(o.h).a} com ${phrase(o.clue)}.`;
    }
    if (this.step === 0 && this.route.length) return `${CHAIN_LABEL(this.job, this.jobLv)} para ${ref(this.route[0]).a} com ${phrase(this.clues[0])}.`;
    return null;
  }

  /** Texto principal do topo durante a direção, no idioma l (o main chama a cada quadro: a troca de idioma vale na hora). */
  mainText(l = getLang()) {
    if (this.job) { const t = this.jobText(l); if (t) return t; }   // (Carreira com serviço: retirada, pedido selecionado ou etiqueta da carta)
    if (l === 'en') {
      if (this.step === 0) return `Delivery for ${refEn(this.route[0]).a} with ${phraseEn(this.clues[0])}.`;
      const r = refEn(this.route[this.step]), p = phraseEn(this.clues[this.step]);
      return this.hintByNarrator ? `(Maybe it's ${r.a} with ${p}…)` : `Resident's tip: ${r.a} with ${p}.`;
    }
    if (this.step === 0) return `Entrega para ${ref(this.route[0]).a} com ${phrase(this.clues[0])}.`;
    const r = ref(this.route[this.step]), p = phrase(this.clues[this.step]);
    return this.hintByNarrator ? `(Talvez seja ${r.a} com ${p}…)` : `Palpite do morador: ${r.n} com ${p}.`;   // palpite do narrador: entre parênteses
  }

  /** Morador da casa h nesta partida (criado na 1ª visita): temperamento e atividade ficam até a partida acabar. */
  persona(h, lv = 0) {
    let P = this.people.get(h);
    if (P) return P;
    if (!this.tempers.length) this.tempers = shuffle(TALK.TEMPERS.slice());   // baralho: moradores seguidos têm jeitos diferentes
    const name = speaker(h);
    P = { t: this.tempers.pop(), name, nameEn: speakerEn(h), fem: FEM.test(name), voice: voiceOf(h), used: new Set(), met: false, act: null, twin: -1 };
    // o que estava fazendo: de preferência algo do próprio quintal/fachada; depois o cotidiano do bairro
    const tw = lv === 10 ? twinOf(h, this.layout, this.slotOf) : -1;
    if (tw >= 0 && sideOf(h) && sideOf(tw) && sideOf(h) !== sideOf(tw) && Math.random() < 0.6) { P.act = TALK.TWIN; P.twin = tw; }
    if (!P.act) {
      const feats = [...new Set(tagsOf(h).map(t => featAct(t, lv)).filter(Boolean))];
      const freeF = feats.filter(a => !this.usedActs.has(a));
      if (freeF.length && Math.random() < ((TALK.LEVEL[lv] || {}).featP ?? 0.5)) P.act = pick(freeF);
    }
    if (!P.act) {
      const gs = actGroups(h, lv), main = TALK.ACTS[gs[0]] || TALK.ACTS.home, extra = gs.slice(1).flatMap(g => TALK.ACTS[g] || []);
      const fresh = a => a.filter(x => !this.usedActs.has(x));
      const pool = extra.length && Math.random() < 0.4 ? (fresh(extra).length ? fresh(extra) : fresh(main)) : (fresh(main).length ? fresh(main) : fresh(extra));
      P.act = pick(pool.length ? pool : main);
    }
    this.usedActs.add(P.act);
    this.people.set(h, P);
    return P;
  }

  /** Casa cujo morador não atende (K): mesma lógica da rota, mas o texto é um pensamento do narrador. */
  narratorVisit(h) {
    let text, en, success = false, kind = 'nohint';
    const n = (this.visits.get(h) || 0) + 1; this.visits.set(h, n);
    const hit = this.hitNow === h, N = hit ? NARRATOR.hit : NARRATOR;   // (a seta da DICA acertou o telhado dele: o narrador nota, uma vez)
    const NE = hit ? dig(E.NARRATOR_EN, 'hit') : E.NARRATOR_EN, nk = hit ? 'NARRATOR.hit.' : 'NARRATOR.';
    const enOf = (k, x) => mir(N[k], dig(NE, k), nk + k)[N[k].indexOf(x)];                // (o item inglês de mesmo índice)
    const say = (k, f, i) => { const g = enOf(k, f); text = f(phrase(this.clues[i]), ref(this.route[i])); en = callE(g, [phrase(this.clues[i]), ref(this.route[i])], [phraseEn(this.clues[i]), refEn(this.route[i])]); };
    if (h === this.recipient) { success = true; kind = 'ok'; text = pick(N.success); en = enOf('success', text); this.delivered++; if (this.job) this.jobDone = true; }
    else {
      const idx = this.route.indexOf(h);
      if (idx === this.step) { kind = 'hint'; this.step++; this.hintByNarrator = true; say('hint', pick(N.hint), this.step); }
      else if (idx >= 0 && idx < this.step) { kind = 'repeat'; say('repeat', choose(N.repeat, this.narrUsed ||= new Set()), idx + 1); }
      else if (n > 1) { text = choose(N.nohintAgain, this.narrUsed ||= new Set()); en = enOf('nohintAgain', text); }   // (sem repetir a última)
      else { text = pick(N.nohint); en = enOf('nohint', text); }
    }
    if (this.job && this.jobSwap) text = this.jobSwap(text);   // (Carreira: "a carta era dele mesmo"; no Livre nada muda)
    if (this.job && this.jobSwapEn) en = this.jobSwapEn(en);
    return { h, name: HOUSES[h].name, text, say: loc(text, en), who: loc(HOUSES[h].name, HOUSES[h].name), success, ok: success, kind, narrator: true };
  }

  /** Tentativa de entrega na casa h (lv = bairro, índice 0–23). Retorna { h, name, text, success } (+ hintHit: o morador
   *  comentou a seta da DICA que acertou a casa dele; o registro dessa casa é consumido aqui). */
  visit(h, lv = 0) {
    this.hitNow = this.hintHits && this.hintHits.delete(h) ? h : -1; this.hitAlts = null;
    try {
      const r = this.visitOnce(h, lv);
      if (r && this.hitNow === h) {
        const note = r.narrator ? '(narrador)' : (this.hitAlts || []).find(a => r.text.startsWith(a)) || null;   // (testes: o comentário que entrou)
        if (note) { r.hintHit = true; r.hintNote = note; }
        else this.hintHits.add(h);   // (nem o comentário mais curto coube nesta fala: o registro fica e o morador comenta na próxima tentativa ali)
      }
      return r;
    } finally { this.hitNow = -1; this.hitAlts = null; }
  }

  visitOnce(h, lv) {
    if (this.job && (this.lot || (this.jobPk && !this.jobPk.picked))) return this.lotVisit(h, lv);   // (Carreira: lote do BiteHop, ou antes da retirada)
    if (HOUSES[h].narrator) return this.narratorVisit(h);
    const P = this.persona(h, lv), V = TALK.VOICE[P.voice] || TALK.VOICE.base, T = V[P.t] || TALK.VOICE.base[P.t];
    const W = this.job ? this.jobSwap : this.vehSwap || null;   // (serviço com carta/leite ou outro veículo: troca caixa→carta, van→bicicleta…; fora dele, só o veículo local: van→trenó…)
    const B = TALK.VOICE.base[P.t], get0 = k => { const t = T[k] && T[k].length ? T[k] : B[k]; return t.length < 2 && T !== B && /^(rep|nohint)/.test(k) ? t.concat(B[k] || []) : t; };   // (voz temática com uma só opção: soma as da base para a insistência não repetir igual)
    const get = W ? k => get0(k).map(x => (typeof x === 'string' ? W(x) : x)) : get0;
    // inglês: a mesma montagem de listas, item a item, a partir das tabelas espelho (VOICE_EN); a troca de palavras é a inglesa
    const WE = (this.job ? this.jobSwapEn : this.vehSwapEn) || null, sw = WE ? x => (typeof x === 'string' ? WE(x) : x) : x => x;
    const vk = TALK.VOICE[P.voice] ? P.voice : 'base', tk = V[P.t] ? vk : 'base', TE = dig(E.VOICE_EN, tk, P.t) || {}, BE = dig(E.VOICE_EN, 'base', P.t) || {};
    const getE = k => {
      const useT = T[k] && T[k].length, t = useT ? T[k] : B[k];
      let e = mir(t, useT ? TE[k] : BE[k], `VOICE.${useT ? tk : 'base'}.${P.t}.${k}`);
      if (t.length < 2 && T !== B && /^(rep|nohint)/.test(k)) e = e.concat(mir(B[k] || [], BE[k], `VOICE.base.${P.t}.${k}`));
      return e.map(sw);
    };
    const S = (k, pri) => ({ alts: get(k), en: getE(k), pri });
    const n = (this.visits.get(h) || 0) + 1; this.visits.set(h, n);
    let [actFirst, actBack, actOk] = P.act;
    const AE = actEnOf(P.act) || [];
    let actFirstE = mir(actFirst, AE[0], 'ACTS.first').map(sw), actBackE = mir(actBack, AE[1], 'ACTS.back').map(sw), actOkE = mir(actOk, AE[2], 'ACTS.ok').map(sw);
    if (W) { actFirst = actFirst.map(W); actBack = actBack.map(W); actOk = actOk.map(W); }
    if (this.job && TALK.CARGO_OK[this.job.cargo]) {   // (carta/leite: nada de "deve ser o parafuso")
      const cg = this.job.cargo, keep = actOk.map((x, i) => i).filter(i => !TALK.CARGO_OK_DROP.test(actOk[i]));
      if (keep.length) { actOk = keep.map(i => actOk[i]); actOkE = keep.map(i => actOkE[i]); }
      else { actOk = TALK.CARGO_OK[cg]; actOkE = mir(actOk, dig(E.CARGO_OK_EN, cg), 'CARGO_OK.' + cg); }
    }
    const facts = [];
    let text, success = false, info = null, r = null;
    const infoOf = i => {
      const r0 = ref(this.route[i]), rr = { ...r0, A: r0.a.charAt(0).toUpperCase() + r0.a.slice(1) }, e0 = refEn(this.route[i]);
      return { p: phrase(this.clues[i]), r: rr, h: this.route[i], pE: phraseEn(this.clues[i]), rE: { ...e0, A: e0.A || cap1En(e0.a) } };
    };
    const relPart = target => {
      const w = whereIs(this, h, target);
      return !w || Math.random() > REL_P[w] ? null : { alts: TALK.REL[w], en: mir(TALK.REL[w], dig(E.REL_EN, w), 'REL.' + w), pri: 2 };
    };
    const tplE = (k, I) => getE(k).map(f => { const s0 = callE(f, [I.p, I.r], [I.pE, I.rE]); return WE ? WE(s0) : s0; });
    const bareE = I => `${I.rE.A} with ${I.pE}.`;   // (inglês, último recurso do fitEn: só a informação, quando nem o modelo mais curto cabe)
    const tpl = W ? (k, I) => ({ alts: get(k).map(f => W(f(I.p, I.r))), en: tplE(k, I), pri: 0, bareEn: bareE(I) }) : (k, I) => ({ alts: get(k).map(f => f(I.p, I.r)), en: tplE(k, I), pri: 0, bareEn: bareE(I) });
    const aF = { alts: actFirst, en: actFirstE, pri: 1 }, aB = { alts: actBack, en: actBackE, pri: 1 }, aO = { alts: actOk, en: actOkE, pri: 1 };
    let kind = 'nohint';
    // seta da DICA nesta casa: o comentário vem primeiro e toma o lugar da reação de quem atende (o que estava fazendo);
    // a resposta e a informação continuam as de sempre
    const hp = this.hitPart(h, P), react0 = x => (hp ? null : x);
    if (h === this.recipient) {                                   // entrega certa
      success = true; this.delivered++; kind = 'ok'; if (this.job) this.jobDone = true;
      r = fit(P.name, [hp, P.met ? S('okAgain', 1) : react0(aO), S('ok', 0)], P.used, P.nameEn);
    } else {
      const idx = this.route.indexOf(h);
      if (idx === this.step) {                                    // casa indicada: reação + o próximo palpite
        this.step++; this.hintByNarrator = false; kind = 'hint';
        info = infoOf(this.step);
        const react = n > 1 ? aB : P.met ? S('again', 1) : aF;
        r = fit(P.name, [hp, react0(react), tpl(n > 1 ? 'late' : 'hint', info), relPart(info.h)], P.used, P.nameEn);
      } else if (idx >= 0 && idx < this.step) {                   // já deu palpite: repete o mesmo, reconhecendo a insistência
        info = infoOf(idx + 1); kind = 'repeat';
        const parts = n === 2 ? [react0(aB), tpl('rep2', info)] : n === 3 ? [tpl('rep3', info)] : [tpl('repN', info)];
        r = fit(P.name, [hp, ...parts, relPart(info.h)], P.used, P.nameEn);
      } else if (n === 1) {                                       // fora da indicação: não altera a rota
        r = fit(P.name, [hp, react0(P.met ? S('again', 1) : aF), S('nohint', 0)], P.used, P.nameEn);
      } else if (n === 2) r = fit(P.name, [hp, react0(aB), S('nohint2', 0)], P.used, P.nameEn);
      else r = fit(P.name, [hp, S('nohintN', 0)], P.used, P.nameEn);
    }
    text = r.pt;
    for (const k in TALK.REL) if (TALK.REL[k].some(x => text.includes(x))) facts.push(k);   // (para os testes: relações de lugar que entraram na fala)
    if (P.act === TALK.TWIN && TALK.TWIN.flat().some(x => text.includes(x))) facts.push('twin:' + P.twin);
    P.met = true;
    text = text.replace(/\{o\}/g, P.fem ? 'a' : 'o');
    return { h, name: P.name, text, say: loc(text, r.en.replace(/\{o\}/g, P.fem ? 'a' : 'o')), who: loc(P.name, P.nameEn), success, ok: success, kind,
      info: info && { p: info.p, n: info.r.n, h: info.h, pEn: info.pE, nEn: info.rE.n }, facts, temper: P.t };
  }
}
