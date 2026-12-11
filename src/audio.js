// Sons discretos gerados com WebAudio (sem arquivos): ronco do motor, campainha, resmungo e sucesso.
// Tudo é um no-op seguro antes de unlock() ou se o navegador não tiver WebAudio — nada aqui lança exceção.

const MASTER = 0.9;
let musicVol = 1, sfxVol = 1, musicBus = null, fxHold = false;   // fxHold: efeitos calados (MENU aberto ou aba escondida)
const ENGINE_MIN = 0.012, ENGINE_RANGE = 0.022;   // volume do motor: parado → velocidade máxima
const ENGINE_HZ = 42, ENGINE_HZ_RANGE = 63;       // tom do motor (a 2ª onda toca uma oitava abaixo)
const ENGINE_LP = 250, ENGINE_LP_RANGE = 120;     // filtro passa-baixa abre um pouco com a velocidade
// Perfis do motor por veículo (engine(..., kind)): a van é a de sempre; a moto do BiteHop é uma scooter (mais aguda, zumbido
// com a 2ª onda uma oitava ACIMA e o filtro bem mais aberto, um pouco mais baixa); a bicicleta não tem motor.
const ENGINES = {
  van: { MIN: ENGINE_MIN, RANGE: ENGINE_RANGE, HZ: ENGINE_HZ, HZR: ENGINE_HZ_RANGE, LP: ENGINE_LP, LPR: ENGINE_LP_RANGE, k2: 0.5, w1: 'sawtooth', w2: 'square' },
  moto: { MIN: 0.008, RANGE: 0.018, HZ: 74, HZR: 118, LP: 620, LPR: 1100, k2: 2, w1: 'square', w2: 'sawtooth' },
  bike: null,
  // veículos locais: caminhonete (diesel mais grave), van pairando (zumbido suave, com uma quinta acima); trenó e carruagem sem motor
  pickup: { MIN: 0.013, RANGE: 0.024, HZ: 34, HZR: 50, LP: 290, LPR: 170, k2: 0.5, w1: 'sawtooth', w2: 'square' },
  hover: { MIN: 0.012, RANGE: 0.01, HZ: 92, HZR: 36, LP: 760, LPR: 520, k2: 1.502, w1: 'sine', w2: 'triangle' },
  sled: null, cart: null,
};
// sem motor: o trenó chia na neve (ruído agudo) e a carroça ronca nas pedras (ruído grave); ganho pela velocidade
const GLIDE = { sled: { f: 'bandpass', hz: 2400, q: 0.6, max: 0.05 }, cart: { f: 'lowpass', hz: 260, q: 0.8, max: 0.06 } };

export function createAudio() {
  const Ctor = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  let ac = null, master = null, eng = null, traf = null, fall = null, trafGain = -1, broken = !Ctor, glide = null;
  // últimos alvos agendados no motor (evita empilhar automações a cada quadro)
  let engGain = -1, engHz = -1, engKind = 'van';

  const resume = () => {
    try {
      if (ac && ac.state !== 'running' && ac.state !== 'closed') { const p = ac.resume();   // (inclui 'interrupted' do Safari/iOS)
      if (p && p.catch) p.catch(() => {}); }
    } catch (e) { /* ignora */ }
  };

  function build() {
    ac = new Ctor();
    master = ac.createGain();
    master.gain.value = fxHold ? 0 : MASTER * sfxVol;
    master.connect(ac.destination);
    musicBus = ac.createGain();                 // músicas tocadas pelo WebAudio (cenas, Grillby's, engarrafamentos)
    musicBus.gain.value = musicVol;
    musicBus.connect(ac.destination);

    // Motor: dente-de-serra + quadrada (oitava abaixo) → passa-baixa → ganho (começa mudo).
    const o = ac.createOscillator(), o2 = ac.createOscillator();
    const f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; o2.type = 'square';
    o.frequency.value = ENGINE_HZ; o2.frequency.value = ENGINE_HZ * 0.5;
    f.type = 'lowpass'; f.frequency.value = ENGINE_LP; f.Q.value = 0.7;
    g.gain.value = 0;
    o.connect(f); o2.connect(f); f.connect(g); g.connect(master);
    o.start(); o2.start();
    eng = { o, o2, f, g };
    // trânsito (Nível 14): um ronco mais grave, mais baixo, que cresce com o carro mais perto
    const t1 = ac.createOscillator(), t2 = ac.createOscillator(), tf = ac.createBiquadFilter(), tg = ac.createGain();
    t1.type = 'sawtooth'; t2.type = 'triangle'; t1.frequency.value = 58; t2.frequency.value = 87;
    tf.type = 'lowpass'; tf.frequency.value = 220; tg.gain.value = 0;
    t1.connect(tf); t2.connect(tf); tf.connect(tg); tg.connect(master); t1.start(); t2.start();
    traf = { t1, t2, tg };
    // cachoeira (Nível 23): ruído contínuo (rosa, em loop) → passa-baixa → ganho pela distância
    const wl = ac.sampleRate * 3, wb = ac.createBuffer(1, wl, ac.sampleRate), wd = wb.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < wl; i++) { const w = Math.random() * 2 - 1; b0 = 0.997 * b0 + w * 0.029; b1 = 0.985 * b1 + w * 0.032; b2 = 0.95 * b2 + w * 0.048; wd[i] = (b0 + b1 + b2 + w * 0.02) * 0.9; }
    for (let i = 0; i < 2000; i++) { const k = i / 2000; wd[i] = wd[i] * k + wd[wl - 2000 + i] * (1 - k); }   // emenda sem estalo
    const ws = ac.createBufferSource(), wf = ac.createBiquadFilter(), wg = ac.createGain();
    ws.buffer = wb; ws.loop = true; ws.loopEnd = (wl - 2000) / ac.sampleRate; wf.type = 'lowpass'; wf.frequency.value = 900; wg.gain.value = 0;
    ws.connect(wf); wf.connect(wg); wg.connect(master); ws.start();
    fall = { wf, wg, last: -1 };
    // deslizar/rodar (trenó, carroça): o mesmo ruído, outro filtro e outro ganho
    const gs = ac.createBufferSource(), gf = ac.createBiquadFilter(), gg = ac.createGain();
    gs.buffer = wb; gs.loop = true; gs.loopEnd = (wl - 2000) / ac.sampleRate; gf.type = 'bandpass'; gf.frequency.value = 2400; gg.gain.value = 0;
    gs.connect(gf); gf.connect(gg); gg.connect(master); gs.start(0, 1.3);
    glide = { gf, gg, kind: '', last: -1 };
  }

  /** Nota curta com ataque rápido e decaimento exponencial. `glide` multiplica a frequência ao longo da nota. */
  function tone(freq, at, dur, type = 'sine', vol = 0.12, glide = 1) {
    if (!ac) return;
    const t0 = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (glide !== 1) o.frequency.exponentialRampToValueAtTime(freq * glide, t0 + dur);
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
    o.onended = () => { try { o.disconnect(); g.disconnect(); } catch (e) { /* ignora */ } };
  }

  /** Ruído curto (estrondo), filtrado e com decaimento. */
  function noise(dur, vol) {
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = "lowpass"; f.frequency.value = 1600; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start();
    s.onended = () => { try { s.disconnect(); f.disconnect(); g.disconnect(); } catch (e) { /* ignora */ } };
  }

  const safe = fn => (...args) => { if (!ac) return; try { fn(...args); } catch (e) { /* som é opcional */ } };

  // ---- buzinas (Shop por veículo): sons procedurais, pelo volume dos efeitos ----
  // Originais: van "bi-bi" elétrico, bicicleta trim-trim, moto bip curto, caminhonete buzina grave, trenó guizos, lancha apito de
  // navio, carruagem sininho de mão, van pairando bip "espacial"; o helicóptero usa o da van. Compartilhados: trim-trim (campainha
  // de bicicleta), fom-fom (corneta antiga de pera) e chegou! (campainha de duas notas).
  let hornAt = -1, hornCount = 0, hornNodes = 0, hornLast = null;
  const HORN_GAP = 0.35;
  /** Voz sustentada (buzina): osciladores somados → filtro → envelope (ataque, sustentação, soltura). */
  function hv({ at = 0, dur, f, types, vol, a = 0.012, r = 0.06, lp = 3000, bp = 0, q = 1, slide = null, vib = 0 }) {
    const t0 = ac.currentTime + at, g = ac.createGain(), flt = ac.createBiquadFilter();
    flt.type = bp ? 'bandpass' : 'lowpass'; flt.frequency.value = bp || lp; flt.Q.value = q;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + a);
    g.gain.setValueAtTime(vol, t0 + Math.max(a, dur - r)); g.gain.linearRampToValueAtTime(0, t0 + dur);
    flt.connect(g); g.connect(master); hornNodes += 2;
    const oscs = f.map((fr, i) => {
      const o = ac.createOscillator(); o.type = types[i] || types[0];
      o.frequency.setValueAtTime(fr * (slide ? slide[0] : 1), t0);
      if (slide) { o.frequency.linearRampToValueAtTime(fr, t0 + slide[1]); o.frequency.setValueAtTime(fr, t0 + dur - slide[3]); o.frequency.linearRampToValueAtTime(fr * slide[2], t0 + dur); }
      if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = vib[0]; lg.gain.value = fr * vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t0); l.stop(t0 + dur + 0.05); hornNodes += 2; }
      o.connect(flt); o.start(t0); o.stop(t0 + dur + 0.05); hornNodes++;
      return o;
    });
    oscs[0].onended = () => { try { oscs.forEach(o => o.disconnect()); flt.disconnect(); g.disconnect(); } catch (e) { /* ignora */ } };
  }
  /** Sino metálico (campainha, guizo, sininho): parciais inarmônicas com decaimento. */
  function ding(at, base, vol, decay, partials = [[1, 1], [2.76, 0.45], [5.4, 0.22], [8.9, 0.1]]) {
    for (const [m, k] of partials) { tone(base * m, at, decay * (1.2 - Math.min(0.7, m * 0.06)), 'sine', vol * k); hornNodes += 2; }
  }
  /** Ruído curto filtrado (pera de borracha, guizos chacoalhando). */
  function hiss(at, dur, vol, type, hz, q = 1) {
    const t0 = ac.currentTime + at, len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / len);
    const sN = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
    sN.buffer = buf; fl.type = type; fl.frequency.value = hz; fl.Q.value = q; g.gain.value = vol;
    sN.connect(fl); fl.connect(g); g.connect(master); sN.start(t0); hornNodes += 3;
    sN.onended = () => { try { sN.disconnect(); fl.disconnect(); g.disconnect(); } catch (e) { /* ignora */ } };
  }
  const HORNS = {
    // van: "bi-bi" elétrico (duas notas juntas, quadradas, filtradas), duas vezes
    van: () => { for (const at of [0, 0.22]) hv({ at, dur: 0.15, f: [415, 523], types: ['square', 'sawtooth'], vol: 0.085, lp: 2100, q: 0.9 }); },
    // moto: bip curto e fino
    moto: () => hv({ dur: 0.2, f: [622, 740], types: ['square'], vol: 0.07, lp: 3200, a: 0.006, r: 0.04 }),
    // caminhonete: buzina grave e longa
    pickup: () => hv({ dur: 0.62, f: [233, 294, 117], types: ['sawtooth', 'sawtooth', 'square'], vol: 0.07, lp: 900, q: 1.2, a: 0.03, r: 0.09 }),
    // lancha: apito de navio (grave, ataque lento, leve vibrato)
    boat: () => { hv({ dur: 1.35, f: [98, 147, 196], types: ['sawtooth', 'sawtooth', 'triangle'], vol: 0.11, lp: 560, q: 1.4, a: 0.18, r: 0.35, vib: [4.5, 0.006] }); hiss(0, 0.25, 0.05, 'lowpass', 500); },
    // carruagem: sininho de mão de latão, balançado 3 vezes
    cart: () => { [0, 0.2, 0.4].forEach((at, i) => ding(at, 1180 - i * 18, 0.08, 0.55, [[1, 1], [2.02, 0.4], [2.92, 0.3], [4.1, 0.12]])); },
    // van pairando: bip "espacial" (duas notas que deslizam, com vibrato rápido)
    hover: () => { hv({ dur: 0.16, f: [660, 1320], types: ['sine', 'triangle'], vol: 0.08, lp: 5000, slide: [0.7, 0.05, 1.25, 0.05], vib: [22, 0.02] }); hv({ at: 0.2, dur: 0.26, f: [990, 1980], types: ['sine', 'triangle'], vol: 0.08, lp: 5000, slide: [1.3, 0.06, 0.8, 0.08], vib: [22, 0.02] }); },
    // trenó: guizos (vários sininhos agudos aleatórios + chacoalhar)
    sled: () => { for (let i = 0; i < 14; i++) ding(Math.random() * 0.7, 2600 + Math.random() * 1500, 0.035, 0.28, [[1, 1], [2.4, 0.4], [3.9, 0.2]]); hiss(0, 0.75, 0.05, 'highpass', 5200, 0.7); },
    // compartilhados
    trim: () => { for (const at0 of [0, 0.32]) for (let k = 0; k < 4; k++) ding(at0 + k * 0.045, 2150, k ? 0.045 : 0.07, 0.42); },
    fom: () => { for (const at of [0, 0.3]) { hv({ at, dur: 0.24, f: [330, 336], types: ['sawtooth'], vol: 0.12, bp: 1050, q: 2.2, a: 0.02, r: 0.07, slide: [0.82, 0.05, 0.86, 0.06] }); hiss(at, 0.24, 0.035, 'bandpass', 900, 1.5); } },
    chegou: () => { ding(0, 784, 0.12, 0.7, [[1, 1], [2, 0.3], [3, 0.12]]); ding(0.34, 622, 0.12, 1.0, [[1, 1], [2, 0.3], [3, 0.12]]); },
  };
  HORNS.bike = HORNS.trim; HORNS.heli = HORNS.van;
  /** Toca a buzina: sound 'orig' (a original do veículo) | 'trim' | 'fom' | 'chegou'. Intervalo mínimo de 0,35 s. */
  function playHorn(sound, vehicle) {
    if (!ac) return false;
    const now = ac.currentTime;
    if (hornAt >= 0 && now - hornAt < HORN_GAP) return false;
    const fn = sound && sound !== 'orig' ? HORNS[sound] : HORNS[vehicle] || HORNS.van;
    if (!fn) return false;
    const n0 = hornNodes;
    try { fn(); } catch (e) { return false; }
    hornAt = now; hornCount++; hornLast = { sound: sound || 'orig', vehicle: vehicle || 'van', nodes: hornNodes - n0 };
    return true;
  }

  // ---- Ursa Menor (Modo Livre): sons exagerados num barramento próprio (compressor evita estourar; end() corta tudo) ----
  let ub = null;
  function uT(freq, at, dur, type = 'sine', vol = 0.1, glide = 1) {
    if (!ac || !ub) return;
    const t0 = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (glide !== 1) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * glide), t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.03, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
    o.connect(g); g.connect(ub); o.start(t0); o.stop(t0 + dur + 0.05);
    o.onended = () => { try { o.disconnect(); g.disconnect(); } catch (e) { /* */ } };
  }
  /** swell: o volume sobe até o fim (em vez de cair). */
  function uN(dur, vol, at = 0, lp = 1600, hp = 0, swell = false) {
    if (!ac || !ub) return;
    const len = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (swell ? Math.pow(i / len, 1.5) : Math.pow(1 - i / len, 2));
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = buf; f.type = hp ? 'highpass' : 'lowpass'; f.frequency.value = hp || lp; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(ub); s.start(ac.currentTime + at);
    s.onended = () => { try { s.disconnect(); f.disconnect(); g.disconnect(); } catch (e) { /* */ } };
  }
  const ursa = {
    begin: safe(() => {
      if (ub) { try { ub.disconnect(); if (ub._comp) ub._comp.disconnect(); } catch (e) { /* */ } }
      const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.25;
      ub = ac.createGain(); ub.gain.value = 0.85; ub.connect(comp); comp.connect(master); ub._comp = comp;
    }),
    /** a constelação aparecendo: brilho mágico crescente, sinos cristalinos e um grave enorme */
    shine: safe(() => {
      [1318, 1568, 1976, 2349, 2637, 3136, 3951].forEach((f, i) => { uT(f, i * 0.22, 1.4, 'sine', 0.035 + i * 0.004); uT(f * 2.01, i * 0.22 + 0.01, 0.9, 'triangle', 0.012); });
      uN(2.2, 0.05, 0, 0, 5000, true);
      uT(44, 1.3, 2.4, 'sine', 0.22, 0.85); uT(66, 1.35, 2.2, 'triangle', 0.1, 0.8); uN(1.8, 0.12, 1.3, 220);
    }),
    /** viagem: aceleração, rajadas e passagens cada vez mais fortes */
    travel: safe(() => {
      uT(70, 0, 4, 'sawtooth', 0.05, 7); uT(105, 0.1, 3.9, 'square', 0.025, 6);
      [0, 0.6, 1.1, 1.5, 1.85, 2.15, 2.4, 2.62, 2.82, 3.0, 3.16, 3.3, 3.43, 3.55].forEach((at, i) => {
        uN(0.45, 0.06 + i * 0.012, at, 900 + i * 220); uT(1400 - i * 30, at, 0.35, 'sine', 0.02 + i * 0.003, 0.3);   // rajada + passagem (efeito Doppler)
      });
      uN(4, 0.06, 0, 0, 2500, true);
    }),
    /** cada estrela de perto: pulsação grave + energia própria */
    pulse: safe(i => {
      uT(48 + i * 7, 0, 0.5, 'sine', 0.22, 0.7); uT(96 + i * 14, 0.05, 0.45, 'triangle', 0.08, 0.8);
      uT(320 + i * 110, 0, 0.5, ['sawtooth', 'square', 'triangle'][i % 3], 0.03, 1.6 + i * 0.1); uN(0.4, 0.04, 0.02, 0, 3000 + i * 400);
    }),
    /** partida de cada estrela: estrondo, estalo de energia e rastro longo */
    launch: safe(i => {
      uN(0.9, 0.22, 0, 500 - i * 30); uT(58 - i * 3, 0, 0.9, 'sine', 0.24, 0.5);
      uN(0.12, 0.12, 0.02, 0, 3500); uT(2200 - i * 140, 0.02, 0.12, 'square', 0.04, 0.5);
      uT(900 + i * 70, 0.1, 1.6, 'sawtooth', 0.035, 0.18); uT(1300 + i * 90, 0.15, 1.4, 'sine', 0.03, 0.25);
    }),
    /** chegada à Terra: rugido crescente e entrada na atmosfera */
    arrive: safe(() => {
      uN(3, 0.16, 0, 400, 0, true); uN(3, 0.07, 0, 0, 2000, true); uT(38, 0, 3, 'sawtooth', 0.09, 2.2); uT(57, 0.2, 2.8, 'triangle', 0.08, 2);
      for (let i = 0; i < 7; i++) uN(0.35, 0.08, 0.4 + i * 0.32, 0, 1800);    // cada estrela atravessando a atmosfera
    }),
    /** um impacto: pancada grave, trovão, estilhaços, parede quebrando e um som cômico (o 7º é o maior) */
    impact: safe(i => {
      const last = i === 6, k = last ? 1.6 : 1;
      uN(0.9 * k, 0.28 * k, 0, 700); uT(52 - i * 2, 0, 1.2 * k, 'sine', 0.3, 0.4); uT(78, 0, 0.8 * k, 'triangle', 0.15, 0.5);
      uN(1.6 * k, 0.14, 0.12, 300);                                             // trovão rolando
      uN(0.25, 0.1, 0.02, 0, 4200); uN(0.18, 0.07, 0.2, 0, 6000);               // estilhaços
      for (let j = 0; j < 4; j++) uT(110 + Math.random() * 90, 0.05 + j * 0.07, 0.12, 'square', 0.035, 0.6);   // parede quebrando
      const comic = [[600, 0.25, 0.4, 'sine'], [300, 0.3, 2.4, 'triangle'], [900, 0.2, 0.3, 'square'], [200, 0.4, 3, 'sine'], [1200, 0.25, 0.5, 'triangle'], [450, 0.35, 2, 'square']][i % 6];
      uT(comic[0], 0.25, comic[1], comic[3], 0.04, comic[2]);                    // "boing", "bonk", "fiuu"…
      if (last) { uN(2.4, 0.25, 0.3, 200); uT(30, 0.1, 2.4, 'sawtooth', 0.12, 0.6); [1400, 1100, 800, 500, 300].forEach((f, j) => uT(f, 0.5 + j * 0.12, 0.25, 'triangle', 0.04)); uT(1800, 0.35, 1.2, 'sine', 0.04, 0.12); }
    }),
    /** depois: destroços caindo e um "uá-uá" engraçado */
    debris: safe(() => {
      for (let j = 0; j < 10; j++) uN(0.07, 0.06, j * 0.09 + Math.random() * 0.05, 0, 2500 + Math.random() * 3000);
      [[294, 0.0], [277, 0.28], [262, 0.56], [247, 0.84]].forEach(([f, at], j) => uT(f, 0.9 + at, j === 3 ? 0.7 : 0.26, 'sawtooth', 0.04, j === 3 ? 0.92 : 1));
    }),
    // ---- Sistema Solar (mesmo barramento) ----
    /** dia → noite: estrondo grave + sons cósmicos */
    nightfall: safe(() => {
      uT(36, 0, 3, 'sine', 0.26, 0.7); uT(54, 0.05, 2.6, 'triangle', 0.12, 0.6); uN(2.2, 0.16, 0, 260);
      [523, 659, 784, 1046, 1318].forEach((f, i) => uT(f, 0.5 + i * 0.18, 1.8, 'sine', 0.025, 1.02)); uN(3, 0.04, 0.3, 0, 4500, true);
      uT(220, 0.8, 2.8, 'sawtooth', 0.02, 2.2); uT(330, 1.0, 2.6, 'triangle', 0.02, 0.5);
    }),
    /** órbitas: pulsações, vibração e energia crescendo */
    orbit: safe(() => {
      for (let k = 0; k < 9; k++) { uT(60 + k * 4, 1.2 + k * 0.3, 0.32, 'sine', 0.12 + k * 0.012, 0.8); uT(440 + k * 55, 1.25 + k * 0.3, 0.25, 'triangle', 0.02 + k * 0.003, 1.3); }
      uT(90, 1, 3, 'sawtooth', 0.04, 3); uN(3, 0.05, 1, 0, 1800, true);
    }),
    /** cada planeta disparando: rajada, rugido e velocidade */
    dash: safe(i => {
      uN(0.8, 0.16, 0, 900 - i * 60); uT(70 - i * 4, 0, 1.4, 'sawtooth', 0.09, 1.8); uT(1500 - i * 120, 0, 0.9, 'sine', 0.035, 0.2);
      uN(1.2, 0.07, 0.1, 0, 2600, true); uT(180 + i * 20, 0.05, 1.6, 'square', 0.02, 0.4);
    }),
    /** cada planeta chegando: rugido e assobio que crescem até o impacto (dur s), depois silêncio curto */
    pApproach: safe((i, dur = 2) => {
      uN(dur, 0.2, 0, 380 - i * 20, 0, true); uN(dur, 0.07, 0, 0, 2200, true);
      uT(46 - i * 2, 0, dur, 'sawtooth', 0.09, 1.9); uT(700 + i * 60, 0, dur, 'sine', 0.03, 2.4); uT(140 + i * 12, dur * 0.3, dur * 0.7, 'square', 0.025, 1.8);
      for (let j = 0; j < 8; j++) uN(0.05, 0.03 + j * 0.008, dur * (0.3 + j * 0.08), 0, 2600 + j * 300);   // fogo estalando
    }),
    /** o Sol descendo devagar (dur s): rugido grave prolongado que cresce, fogo crepitando */
    sunApproach: safe((dur = 4.4) => {
      const n = Math.round(dur * 9);
      for (let j = 0; j < n; j++) uN(0.05 + Math.random() * 0.06, 0.04 + j * 0.0025, j * dur / n + Math.random() * 0.05, 0, 2500 + Math.random() * 2500);   // crepitar
      uN(dur, 0.24, 0, 300, 0, true); uN(dur, 0.08, 0, 0, 1500, true); uT(26, 0, dur, 'sawtooth', 0.16, 2.4); uT(39, 0.3, dur - 0.3, 'square', 0.06, 2.3); uT(110, dur * 0.35, dur * 0.65, 'sawtooth', 0.05, 1.8);
      uT(18, 0, dur, 'sine', 0.22, 2.8);
    }),
    /** o golpe do Sol: o mais intenso de todos (e ainda distinguível) */
    sunImpact: safe(() => {
      uN(2.8, 0.42, 0, 900); uT(34, 0, 3, 'sine', 0.38, 0.35); uT(50, 0, 2.6, 'sawtooth', 0.16, 0.4); uT(75, 0.05, 2.2, 'triangle', 0.16, 0.5);
      uN(3.6, 0.2, 0.25, 260); uN(0.5, 0.14, 0.02, 0, 4500); uN(0.4, 0.1, 0.4, 0, 6500); uN(2, 0.08, 0.6, 0, 1200);
      for (let j = 0; j < 8; j++) uT(100 + Math.random() * 120, 0.1 + j * 0.09, 0.15, 'square', 0.04, 0.5);
      [1600, 1300, 1000, 700, 450, 250].forEach((f, j) => uT(f, 0.9 + j * 0.1, 0.22, 'triangle', 0.035));
    }),
    // ---- Devolução da Realidade (mesmo barramento) ----
    rHop: safe(() => { uT(520, 0, 0.12, 'triangle', 0.05, 1.8); uT(780, 0.06, 0.1, 'sine', 0.03, 1.5); }),
    rStampFall: safe(() => { uN(0.5, 0.12, 0, 0, 1800, true); uT(300, 0, 0.5, 'sawtooth', 0.04, 0.3); }),
    rStamp: safe((big = 1) => {
      uN(1.4 * big, 0.4, 0, 500); uT(42, 0, 1.6 * big, 'sine', 0.36, 0.45); uT(64, 0, 1.2, 'square', 0.08, 0.5); uN(0.12, 0.2, 0, 0, 3000);
      uT(180, 0.05, 0.9, 'triangle', 0.08, 2.6); uT(140, 0.3, 0.6, 'sine', 0.06, 0.6);              // a mola da quadra: boing
      uN(1.8 * big, 0.12, 0.2, 260);
    }),
    rTear: safe(() => { for (let j = 0; j < 14; j++) uN(0.09, 0.07 + j * 0.004, j * 0.055, 0, 2200 + j * 180); uT(90, 0, 1.0, 'sawtooth', 0.05, 0.5); }),
    rHands: safe(() => { for (let j = 0; j < 10; j++) uN(0.18, 0.08, j * 0.18, 700); uT(60, 0, 2, 'square', 0.06, 1.4); uN(1.2, 0.14, 0.7, 0, 1600); [0.4, 1.1, 1.7].forEach(at => uT(55, at, 0.6, 'sine', 0.24, 0.6)); }),
    rSuck: safe(() => { uN(2.4, 0.22, 0, 600, 0, true); uT(400, 0, 2.4, 'sawtooth', 0.05, 0.15); uT(800, 0.3, 2, 'sine', 0.04, 0.1); for (let j = 0; j < 8; j++) uT(1600 - j * 120, j * 0.25, 0.4, 'triangle', 0.025, 0.3); uT(30, 0, 2.4, 'sine', 0.2, 1.6); }),
    rBurst: safe(() => { uN(1.6, 0.4, 0, 1200); uT(48, 0, 1.6, 'sine', 0.34, 0.4); for (let j = 0; j < 16; j++) uT(300 + Math.random() * 900, 0.05 + j * 0.05, 0.12, 'square', 0.03, 0.6); uN(1.2, 0.1, 0.2, 0, 3000); }),
    rMachine: safe(() => {
      for (let j = 0; j < 12; j++) { uT(80, j * 0.16, 0.12, 'square', 0.07, 0.7); uN(0.06, 0.06, j * 0.16 + 0.08, 0, 3500); }     // clanc-clanc
      uT(55, 0.9, 0.7, 'sawtooth', 0.12, 0.6); uN(0.6, 0.3, 1.1, 400); uT(38, 1.1, 1, 'sine', 0.3, 0.5);                       // prensa
      for (let j = 0; j < 22; j++) uN(0.05, 0.06, 1.5 + j * 0.022, 0, 4000 + j * 60);                                           // fita desenrolando
      uT(900, 1.5, 0.5, 'sawtooth', 0.03, 2.2);
    }),
    rLabel: safe(() => { uN(0.1, 0.2, 0, 0, 2000); uT(260, 0, 0.15, 'square', 0.06, 0.6); uT(1200, 0.05, 0.25, 'sine', 0.04, 1.3); }),
    rCharge: safe(() => {
      for (let j = 0; j < 8; j++) { uT(70, j * 0.12, 0.1, 'square', 0.06, 0.8); uN(0.05, 0.05, j * 0.12, 0, 3000); }             // esteira
      uT(60, 0.6, 1.4, 'sawtooth', 0.14, 4); uT(120, 0.7, 1.3, 'square', 0.05, 4); uN(1.4, 0.18, 0.6, 0, 1200, true); uT(30, 0.6, 1.4, 'sine', 0.2, 1.5);
    }),
    rFire: safe(() => {
      uN(2.4, 0.5, 0, 800); uT(32, 0, 2.6, 'sine', 0.42, 0.3); uT(46, 0, 2.2, 'sawtooth', 0.2, 0.35); uT(70, 0.02, 1.8, 'square', 0.1, 0.4);
      uN(0.3, 0.25, 0, 0, 4000); uN(2.0, 0.16, 0.3, 0, 1500, true);
      for (let j = 0; j < 10; j++) { uN(0.18, 0.08 + j * 0.008, 0.6 + j * 0.13, 1500 + j * 200); uT(1800 - j * 100, 0.6 + j * 0.13, 0.15, 'sine', 0.03, 0.3); }   // camadas rompendo
    }),
    rHole: safe(() => { uT(90, 0, 1.6, 'sawtooth', 0.06, 0.5); uN(1.5, 0.08, 0, 300, 0, true); uT(40, 0, 1.6, 'sine', 0.16, 0.8); }),
    rThud: safe(() => { uN(0.08, 0.05, 0, 600); uT(160, 0, 0.1, 'triangle', 0.03, 0.7); }),
    rOpen: safe(() => {
      uN(3.4, 0.5, 0, 1000); uT(30, 0, 3.6, 'sine', 0.44, 0.3); uT(44, 0, 3, 'sawtooth', 0.2, 0.4); uT(66, 0.05, 2.6, 'triangle', 0.18, 0.5);
      uN(0.4, 0.25, 0, 0, 5000); uN(3, 0.18, 0.3, 280);
      for (let j = 0; j < 24; j++) uT(200 + Math.random() * 1600, 0.2 + j * 0.1, 0.15, ['square', 'triangle', 'sawtooth'][j % 3], 0.03, Math.random() < 0.5 ? 0.4 : 2);
      for (let j = 0; j < 8; j++) { uN(0.4, 0.14, 0.4 + j * 0.3, 500); uT(50 + j * 6, 0.4 + j * 0.3, 0.6, 'sine', 0.16, 0.6); }   // ondas cósmicas
    }),
    rConfetti: safe(() => { for (let j = 0; j < 18; j++) uT(900 + Math.random() * 1400, j * 0.04, 0.08, 'triangle', 0.03, 1.4); uN(0.5, 0.08, 0, 0, 5000); }),
    rFold: safe(() => { for (let j = 0; j < 6; j++) { uN(0.12, 0.1, j * 0.1, 1800); uT(220 - j * 20, j * 0.1, 0.12, 'square', 0.05, 0.7); } }),
    rOps: safe(() => { uT(1800, 0, 0.09, 'sine', 0.03, 1.3); uT(2400, 0.1, 0.07, 'sine', 0.02, 0.8); }),
    /** corta tudo (devolução dos controles) */
    end: safe(() => {
      if (!ub) return; const b = ub; ub = null; const now = ac.currentTime;
      b.gain.cancelScheduledValues(now); b.gain.setValueAtTime(b.gain.value, now); b.gain.linearRampToValueAtTime(0, now + 0.25);
      setTimeout(() => { try { b.disconnect(); b._comp.disconnect(); } catch (e) { /* */ } }, 400);
    }),
  };

  // Efeitos calados com o MENU aberto (jogo pausado) ou a aba escondida (o laço do jogo para e os laços de som ficariam tocando sozinhos).
  let menuHold = false;
  const applyHold = () => {
    fxHold = menuHold || (typeof document !== 'undefined' && document.hidden);
    try { if (master) master.gain.setTargetAtTime(fxHold ? 0 : MASTER * sfxVol, ac.currentTime, 0.04); } catch (e) { /* ignora */ }
  };
  // Ao esconder a aba o laço para: silencia o motor para ele não ficar zumbindo sozinho.
  try {
    document.addEventListener('visibilitychange', () => {
      applyHold();
      if (!eng || !document.hidden) return;
      try { eng.g.gain.setTargetAtTime(0, ac.currentTime, 0.05); engGain = 0; } catch (e) { /* ignora */ }
    });
  } catch (e) { /* ignora */ }

  return {
    /** Contexto e saída principal (para sons com arquivo, como a música dos engarrafamentos). null antes do unlock(). */
    get ctx() { return ac; },
    get out() { return master; },
    /** Saída das músicas (volume da música nas Configurações). */
    get musicOut() { return musicBus || master; },
    /** MENU aberto: cala os efeitos (a música continua). */
    pauseFx(on) { if (menuHold !== !!on) { menuHold = !!on; applyHold(); } },
    /** Volumes das Configurações (0..1): efeitos (tudo que sai por `out`) e música (`musicOut`). */
    setVolumes(music, sfx) {
      musicVol = music; sfxVol = sfx;
      try { if (master) master.gain.setTargetAtTime(fxHold ? 0 : MASTER * sfxVol, ac.currentTime, 0.02); if (musicBus) musicBus.gain.setTargetAtTime(musicVol, ac.currentTime, 0.02); } catch (e) { /* ignora */ }
    },
    /** Buzina do veículo (dirigindo): sound 'orig' | 'trim' | 'fom' | 'chegou'; vehicle = 'van' | 'bike' | 'moto' | 'pickup' |
     *  'sled' | 'boat' | 'cart' | 'hover' | 'heli'. Devolve true se tocou (intervalo mínimo de 0,35 s). */
    horn(sound, vehicle) { return playHorn(sound, vehicle); },
    /** Shop → "Ouvir": a mesma buzina (cria/retoma o áudio, que já pode estar liberado pelo clique). */
    hornPreview(sound, vehicle) {
      if (!broken) { if (ac) resume(); else { try { build(); resume(); } catch (e) { ac = master = eng = null; broken = true; } } }
      return playHorn(sound, vehicle);
    },
    /** (testes) buzinas tocadas, nós de áudio criados no total e a última ({ sound, vehicle, nodes }). */
    get hornStats() { return { count: hornCount, nodes: hornNodes, last: hornLast }; },
    /** Cria/retoma o AudioContext. Idempotente; chamar no primeiro evento de teclado/ponteiro. */
    unlock() {
      if (broken) return;
      if (ac) { resume(); return; }
      try { build(); resume(); } catch (e) {
        try { if (ac && ac.close) ac.close(); } catch (e2) { /* ignora */ }
        ac = master = eng = null; broken = true;
      }
    },

    /** Partida no motor (van da tela inicial). */
    ignition: safe(() => { noise(0.35, 0.12); tone(55, 0, 0.45, "sawtooth", 0.09, 1.6); tone(70, 0.35, 1.0, "sawtooth", 0.08, 1.9); }),

    /** Transformação em robô (sequência mecânica). */
    transform: safe(() => { [196, 262, 220, 330, 294, 440, 523].forEach((f, i) => tone(f, i * 0.09, 0.12, "square", 0.05)); noise(0.5, 0.12); }),

    /** Tremor de terra grave (monstro subindo). */
    rumble: safe(() => { noise(1.4, 0.45); tone(38, 0, 1.4, "sawtooth", 0.12, 0.8); tone(52, 0.1, 1.2, "triangle", 0.14, 0.7); }),

    /** Rugido do monstro. */
    roar: safe(() => { noise(2.2, 0.35); tone(140, 0, 2.2, "sawtooth", 0.16, 0.35); tone(95, 0.05, 2.2, "square", 0.09, 0.4); tone(210, 0, 1.4, "sawtooth", 0.07, 0.3); }),

    /** Batida do rotor do helicóptero. */
    rotor: safe(() => { tone(58, 0, 0.09, "triangle", 0.07, 0.75); noise(0.05, 0.04); }),

    /** Explosão grande de casa. */
    boom: safe(() => { noise(1.6, 0.55); tone(70, 0, 1.1, "sine", 0.3, 0.45); tone(48, 0.05, 1.3, "triangle", 0.2, 0.6); }),

    /** Escotilha abrindo na van. */
    hatch: safe(() => { tone(420, 0, 0.12, "square", 0.04, 1.6); tone(660, 0.12, 0.1, "square", 0.035); }),

    /** Lançamento do míssil (chiado subindo). */
    launch: safe(() => { noise(0.9, 0.18); tone(220, 0, 0.9, "sawtooth", 0.05, 3); }),

    /** Assobio descendo (seta caindo do céu). */
    whistle: safe(() => { tone(1500, 0, 1.25, "sine", 0.05, 0.3); }),
    /** Laser orbital: zumbido fino descendo do céu / carga do satélite / disparo forte. */
    ursa,
    laserZap: safe(() => { tone(2200, 0, 0.7, "sawtooth", 0.03, 0.2); tone(1100, 0.05, 1.2, "sine", 0.05, 0.6); }),
    laserCharge: safe(() => { tone(180, 0, 2.6, "sawtooth", 0.04, 6); tone(90, 0, 2.6, "square", 0.025, 5); }),
    laserBlast: safe(() => { noise(2.0, 0.4); tone(60, 0, 2.2, "sawtooth", 0.18, 0.5); tone(900, 0, 1.6, "sawtooth", 0.05, 0.3); }),

    /** Estrondo da seta quebrando o telhado. */
    crash: safe(() => { noise(0.7, 0.35); tone(95, 0, 0.5, "sine", 0.22, 0.5); tone(62, 0.03, 0.6, "triangle", 0.14, 0.6); }),

    /** Bomba de gasolina: glub-glub e a caixa registradora no fim. */
    fuel: safe(() => {
      for (let i = 0; i < 6; i++) tone(180 + (i % 2) * 40, i * 0.2, 0.16, 'sine', 0.09, 0.6);
      tone(1320, 1.35, 0.12, 'square', 0.04); tone(1760, 1.47, 0.35, 'sine', 0.07);
    }),

    /** Campainha "ding-dong". */
    bell: safe(() => {
      tone(880, 0, 0.45, 'sine', 0.12);
      tone(1760, 0, 0.18, 'sine', 0.025);     // brilho de sino
      tone(698, 0.3, 0.6, 'sine', 0.12);
      tone(1396, 0.3, 0.22, 'sine', 0.022);
    }),

    /** Resmungo: dois blips graves caindo. */
    grumble: safe(() => {
      tone(190, 0, 0.12, 'triangle', 0.08, 0.9);
      tone(150, 0.13, 0.2, 'triangle', 0.08, 0.82);
    }),

    /** Arpejo alegre de sucesso. */
    success: safe(() => {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.35, 'triangle', 0.09));
      tone(1568, 0.36, 0.5, 'sine', 0.03);
    }),

    /** Trânsito: k = 0 (nenhum carro perto) … 1 (carro colado); hz varia um pouco com a velocidade dele. */
    traffic: safe((k, speed01 = 0.5) => {
      if (!traf) return;
      const gain = 0.03 * Math.max(0, Math.min(1, k)), t = ac.currentTime;
      if (gain === 0 ? trafGain !== 0 : Math.abs(gain - trafGain) > 0.0008) {   // (zero sempre zera: ganhos pequenos não ficam presos)
        trafGain = gain; traf.tg.gain.setTargetAtTime(gain, t, 0.25); }
      traf.t1.frequency.setTargetAtTime(52 + 30 * speed01, t, 0.3); traf.t2.frequency.setTargetAtTime(80 + 40 * speed01, t, 0.3);
    }),
    /** Cachoeira: k = 0 (longe) … 1 (bem perto). Mais perto, mais alto e mais agudo. */
    waterfall: safe(k => {
      if (!fall) return;
      k = Math.max(0, Math.min(1, k));
      if (Math.abs(k - fall.last) < 0.004) return;
      fall.last = k; const t = ac.currentTime;
      fall.wg.gain.setTargetAtTime(0.42 * k, t, 0.3); fall.wf.frequency.setTargetAtTime(500 + 1600 * k, t, 0.3);
    }),
    /** Casco do cavalo na pedra (k: força 0..1; front: pata da frente, um pouco mais aguda). */
    hoof: safe((k = 1, front = true) => {
      const v = 0.035 * Math.max(0.2, Math.min(1, k)), f = front ? 1 : 0.86, j = 0.92 + Math.random() * 0.16;
      tone(520 * f * j, 0, 0.05, 'triangle', v, 0.55); tone(250 * f * j, 0.004, 0.07, 'sine', v * 0.8, 0.7);
      if (!ac) return;
      const len = Math.floor(ac.sampleRate * 0.035), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = buf; fl.type = 'highpass'; fl.frequency.value = 1400; g.gain.value = v * 1.4;
      s.connect(fl); fl.connect(g); g.connect(master); s.start();
      s.onended = () => { try { s.disconnect(); fl.disconnect(); g.disconnect(); } catch (e) { /* ignora */ } };
    }),
    /** Ronco do motor: segue a velocidade (0..1) enquanto `running`; senão desaparece suavemente.
     *  kind: 'van' (padrão), 'moto' (scooter do BiteHop), 'pickup', 'hover'; 'bike', 'sled' e 'cart' não têm motor (o trenó chia e a carroça roda). */
    engine: safe((running, speed01, kind = 'van') => {
      if (!eng) return;
      if (glide) {                                                                  // trenó/carroça: o som de deslizar/rodar
        const G = GLIDE[kind], gv = G && running ? G.max * Math.min(1, Math.max(0, Number(speed01) || 0)) ** 0.8 : 0, t0 = ac.currentTime;
        if (G && glide.kind !== kind) { glide.kind = kind; try { glide.gf.type = G.f; glide.gf.frequency.setValueAtTime(G.hz, t0); glide.gf.Q.setValueAtTime(G.q, t0); } catch (e) { /* ignora */ } }
        if (Math.abs(gv - glide.last) > 0.0008) { glide.last = gv; glide.gg.gain.setTargetAtTime(gv, t0, 0.15); }
      }
      const E = ENGINES[kind] === undefined ? ENGINES.van : ENGINES[kind];
      if (!E) running = false;                                                     // bicicleta: sem motor
      else if (kind !== engKind) {                                                  // trocou de veículo: outro timbre
        engKind = kind; engHz = -1;
        try { eng.o.type = E.w1; eng.o2.type = E.w2; } catch (e) { /* ignora */ }
      }
      const s = running ? Math.min(1, Math.max(0, Number(speed01) || 0)) : 0;
      const gain = running ? E.MIN + E.RANGE * s : 0;
      const t = ac.currentTime;
      if (Math.abs(gain - engGain) > 0.0005) {
        engGain = gain;
        eng.g.gain.setTargetAtTime(gain, t, 0.12);
      }
      if (running) {
        const hz = E.HZ + E.HZR * s;
        if (Math.abs(hz - engHz) > 0.4) {
          engHz = hz;
          eng.o.frequency.setTargetAtTime(hz, t, 0.1);
          eng.o2.frequency.setTargetAtTime(hz * E.k2, t, 0.1);
          eng.f.frequency.setTargetAtTime(E.LP + E.LPR * s, t, 0.1);
        }
      }
    }),
  };
}
