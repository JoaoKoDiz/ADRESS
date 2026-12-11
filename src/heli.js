// Modo helicóptero (tecla H): a van ganha rotor, cauda e esquis, decola e voa.
// Espaço sobe, Shift desce; H de novo pousa e volta a ser van. Acima de ~6.5 de altura passa por cima de tudo.
import * as THREE from 'three';
import { box, cyl, at, group, dynamic } from './models/kit.js';

const HOVER = 10;          // altura da decolagem automática
const CLIMB = 10;          // velocidade vertical (Espaço/Shift)
const MAX_ALT = 70;
const HIGH = 6.5;          // acima disso não colide com casas, cercas, sebe nem árvores

export function createHeli(van, audio) {
  const DARK = '#2b2d33', ORANGE = '#ff7a1a';
  const parts = new THREE.Group();
  const top = new THREE.Group(); parts.add(top);   // mastro, rotor e cauda: se encaixam no veículo do bairro (van.heliFit)

  // mastro + rotor principal
  top.add(at(cyl(0.14, 0.14, 1.1, DARK, 8), -0.4, 3.35, 0));
  const rotor = dynamic(new THREE.Group());
  rotor.position.set(-0.4, 3.95, 0);
  rotor.add(at(cyl(0.3, 0.3, 0.22, DARK, 10), 0, 0, 0));
  for (let i = 0; i < 3; i++) rotor.add(at(box(6.2, 0.07, 0.5, DARK), Math.cos(i * 2.094) * 3.1, 0.05, Math.sin(i * 2.094) * 3.1, 0, -i * 2.094, 0));
  top.add(rotor);

  // cauda com leme e rotor traseiro (na pintura da van: o material dela, mesmo sombreamento; sem ele, o laranja de sempre)
  const TAIL = van.paintMaterial || ORANGE;
  top.add(at(box(4.2, 0.42, 0.42, TAIL), -4.4, 1.95, 0, 0, 0, 0.06));
  top.add(at(box(0.9, 1.4, 0.14, TAIL), -6.3, 2.5, 0, 0, 0, -0.25));
  top.add(at(box(0.7, 0.14, 1.4, TAIL), -6.2, 2.0, 0));
  const tail = dynamic(new THREE.Group());
  tail.position.set(-6.3, 2.5, 0.2);
  tail.add(at(box(0.12, 1.7, 0.08, DARK), 0, 0, 0), at(box(1.7, 0.12, 0.08, DARK), 0, 0, 0));
  top.add(tail);

  // esquis (Shop → Helicóptero): 0 os de sempre, 1 Resgate, 2 Expedição — só na forma de voo (pousado no chão, a van volta ao normal)
  const skidSets = [new THREE.Group(), null, null];
  for (const s of [1, -1]) {
    skidSets[0].add(at(cyl(0.09, 0.09, 5.2, DARK, 6), 0, -0.25, s * 1.15, 0, 0, Math.PI / 2));
    skidSets[0].add(at(cyl(0.07, 0.07, 0.8, DARK, 6), 1.2, 0.15, s * 1.15));
    skidSets[0].add(at(cyl(0.07, 0.07, 0.8, DARK, 6), -1.4, 0.15, s * 1.15));
  }
  parts.add(skidSets[0]);
  let skids = 0;
  /** 1 — Resgate: tubos claros com faixas laranja refletivas, pontas curvadas para cima e degrau. */
  function rescueSkids() {
    const g = new THREE.Group(), LIGHT = '#e8ecf0', BAND = '#ff6a14', STEEL = '#b9c0c8';
    for (const s of [1, -1]) {
      const z = s * 1.18;
      g.add(at(cyl(0.085, 0.085, 4.4, LIGHT, 14), -0.15, -0.25, z, 0, 0, Math.PI / 2));
      const tip = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.085, 10, 14, Math.PI / 2), g.children[0].material);   // ponta da frente curvada
      tip.position.set(2.05, 0.05, z); tip.rotation.z = -Math.PI / 2; tip.castShadow = true; g.add(tip);
      g.add(at(cyl(0.085, 0.085, 0.14, LIGHT, 14), -2.38, -0.25, z, 0, 0, Math.PI / 2));
      g.add(at(cyl(0.095, 0.095, 0.03, STEEL, 14), -2.45, -0.25, z, 0, 0, Math.PI / 2));                   // tampa de trás
      for (const x of [-1.9, -1.1, -0.3, 0.5, 1.3]) g.add(at(cyl(0.092, 0.092, 0.22, BAND, 14), x, -0.25, z, 0, 0, Math.PI / 2));   // faixas
      for (const x of [1.2, -1.4]) {
        g.add(at(cyl(0.065, 0.065, 0.8, LIGHT, 10), x, 0.15, z));
        g.add(at(cyl(0.072, 0.072, 0.16, BAND, 10), x, 0.12, z));
      }
      g.add(at(box(0.55, 0.05, 0.26, STEEL), 0.6, -0.08, s * 1.35));                                         // degrau
      g.add(at(box(0.04, 0.2, 0.04, STEEL), 0.4, -0.16, s * 1.25)); g.add(at(box(0.04, 0.2, 0.04, STEEL), 0.8, -0.16, s * 1.25));
    }
    return g;
  }
  /** 2 — Expedição: tubos escuros reforçados com estojos de carga nas laterais. */
  function expeditionSkids() {
    const g = new THREE.Group(), DK = '#1f2226', CASE = '#56603f', CASE2 = '#454d32', METAL = '#8c939b', STRAP = '#c98a2b';
    for (const s of [1, -1]) {
      const z = s * 1.15;
      g.add(at(cyl(0.1, 0.1, 5.0, DK, 10), 0, -0.25, z, 0, 0, Math.PI / 2));
      g.add(at(cyl(0.12, 0.12, 0.08, METAL, 10), 2.5, -0.25, z, 0, 0, Math.PI / 2));
      g.add(at(cyl(0.12, 0.12, 0.08, METAL, 10), -2.5, -0.25, z, 0, 0, Math.PI / 2));
      for (const x of [1.2, -1.4]) { g.add(at(cyl(0.08, 0.08, 0.8, DK, 8), x, 0.15, z)); g.add(at(box(0.3, 0.06, 0.24, METAL), x, 0.53, z)); }
      g.add(at(box(1.8, 0.06, 0.06, DK), -0.05, 0.02, s * 1.38));                                             // trilho dos estojos
      for (const [x, L] of [[-0.75, 1.0], [0.45, 0.8]]) {                                                    // estojos com tampa, fecho e alça
        const c = new THREE.Group(); c.position.set(x, -0.02, s * 1.52); g.add(c);
        c.add(at(box(L, 0.34, 0.32, CASE), 0, 0, 0));
        c.add(at(box(L + 0.03, 0.07, 0.35, CASE2), 0, 0.15, 0));
        for (const e of [-1, 1]) c.add(at(box(0.04, 0.36, 0.34, METAL), e * (L / 2 - 0.02), 0, 0));
        c.add(at(box(0.12, 0.08, 0.03, METAL), 0, 0.06, s * 0.17));
        c.add(at(box(0.08, 0.36, 0.33, STRAP), -L * 0.22, 0, 0));
        c.add(at(box(L * 0.35, 0.03, 0.03, '#2a2d33'), 0, 0.21, 0));
      }
    }
    return g;
  }
  function setSkids(i) {
    skids = i === 1 || i === 2 ? i : 0;
    if (!skidSets[skids]) { skidSets[skids] = skids === 1 ? rescueSkids() : expeditionSkids(); parts.add(skidSets[skids]); }
    skidSets.forEach((g, k) => { if (g) g.visible = k === skids; });
  }
  const wantSkids = () => { const L = van.looks; return (L && L.heli && L.heli.skids) || 0; };
  parts.visible = false;
  parts.scale.setScalar(0.01);
  van.object.add(parts);

  let on = false, alt = 0, form = 0, climbTo = 0, t = 0, thump = 0, spin = 0, floor = 0;
  let airborne = false;   // só o comando H põe no ar; até pousar no chão de verdade (ou ficar pousado num prédio) continua helicóptero
  let ground = null, terrain = null, ter = 0;   // terrain: altura do chão do bairro (Bairro 9: encostas)         // (x, z) → altura do chão naquele ponto (0 ou o topo de um prédio)

  return {
    /** Liga (decola) ou desliga (pousa e volta a ser van). */
    toggle() {
      on = !on; if (on) airborne = true;
      climbTo = on ? Math.max(HOVER, floor + 5) : 0;
      audio.hatch && audio.hatch();
    },
    /** lift: +1 sobe, −1 desce, 0 mantém. Chame todo quadro (depois de van.update). */
    update(dt, lift) {
      t += dt;
      if (van.settle) van.settle(dt);        // parada (entrega, a pé, diálogo): a carroceria termina de assentar nas molas
      ter = terrain ? terrain(van.x, van.z) : 0;
      floor = Math.max(ter, ground ? ground(van.x, van.z) : 0);
      if (!on && !airborne) {                // dirigindo: rampas, descidas e pulinhos nunca viram helicóptero — a van segue o chão
        alt = van.groundY !== undefined ? van.groundY : ter;          // (altura média das 4 rodas nas ladeiras)
        form = form < 0.02 ? 0 : form * (1 - Math.min(1, dt * 4));   // (depois de pousar, as peças encolhem e somem)
        parts.visible = form > 0.02; parts.scale.setScalar(Math.max(0.01, form)); rotor.rotation.y += dt * 28 * form;
        van.object.position.y = alt;
        return;
      }
      { const f = van.heliFit; top.position.set(f ? f.x : 0, f ? f.y : 0, 0); }   // (van: no lugar de sempre)
      if (wantSkids() !== skids) setSkids(wantSkids());                          // (esquis do visual salvo do helicóptero)
      form += ((on || airborne ? 1 : 0) - form) * Math.min(1, dt * 4);
      if (form < 0.02 && !on) form = 0;
      parts.visible = form > 0.02;
      parts.scale.setScalar(Math.max(0.01, form));

      if (on) {
        if (lift) { alt += lift * CLIMB * dt; climbTo = 0; }
        else if (alt < climbTo) alt = Math.min(climbTo, alt + CLIMB * 0.8 * dt);
        alt = Math.min(MAX_ALT, Math.max(form > 0.9 ? Math.max(1.2, floor) : floor, alt));
      } else {
        alt = Math.max(floor, alt - CLIMB * dt);
      }
      if (alt < floor) alt = Math.min(floor, alt + 25 * dt);       // entrou na área de um prédio mais baixo: sobe suave
      const bob = on && alt > floor + 1 ? Math.sin(t * 2.6) * 0.18 : 0;
      van.object.position.y = alt + bob;

      if (!on && alt <= floor + 0.05 && floor <= ter + 0.01) airborne = false;   // pousou no chão: volta a ser van
      const landed = !on && floor > ter + 0.01 && alt <= floor + 0.05;      // pousado em cima de um prédio
      spin += ((landed ? 0 : 1) - spin) * Math.min(1, dt * 1.2);   // o rotor desacelera depois do pouso
      rotor.rotation.y += dt * 28 * form * spin;
      tail.rotation.z += dt * 40 * form * spin;
      if (form > 0.3 && spin > 0.3) {
        thump -= dt;
        if (thump <= 0) { thump = 0.11; audio.rotor && audio.rotor(); }
      }
    },
    /** Altura do chão em (x, z); permite pousar no topo dos prédios. */
    setGround(fn) { ground = fn; },
    setTerrain(fn) { terrain = fn; },
    reset() { on = false; airborne = false; alt = 0; spin = 0; floor = 0; form = 0; climbTo = 0; parts.visible = false; parts.scale.setScalar(0.01); van.object.position.y = 0; },
    get on() { return on; },
    /** (testes) esquis montados agora (0 originais, 1 Resgate, 2 Expedição) e se a forma de voo está à vista. */
    get _skids() { return { skids, shown: parts.visible }; },
    get altitude() { return alt; },
    get flying() { return on || (airborne && alt > ter + 0.3); },
    /** Pousado no topo de um prédio (motor desligado): a van fica parada até decolar (H). */
    get landed() { return !on && airborne && floor > ter + 0.01 && alt <= floor + 0.05; },
    get high() { return alt > ter + HIGH; },
  };
}
