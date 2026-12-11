// Shop (painel Jogar → Shop), por veículo.
//   Abas: VEÍCULOS (abre no último veículo dirigido; save novo = bicicleta) e PERSONAGEM (bonés, camisas, calças, sapatos, tom de pele).
//   Veículos: nome do veículo, saldo e "Trocar veículo" (seletor: os já dirigidos/conquistados em destaque, os outros em
//   "Outros veículos", recolhido; Helicóptero e Van lunar aparecem como variantes da Van). Só as categorias compatíveis
//   (shopCatalog.slotsFor/itemsFor). Tocar num cartão só EXPERIMENTA na prévia; o botão de ação diz "Comprar por X", "Equipar" ou
//   "Equipado". Sair sem comprar/equipar volta ao visual salvo. Cores (pintura, detalhe, aro/centro da roda Padrão, xadrez) são grátis.
//   Compra = jobs.buy (verifica, desconta e registra numa gravação; idempotente). Comprar não libera veículo nem bairro.
//   Prévia = o MESMO objeto do jogo: um createVan próprio + setVehicle + setLooks (helicóptero em voo com o createHeli do jogo,
//   lancha = buildBoat + applyBoatLook, van lunar pairando). Ângulo conforme a peça; girar com o mouse ou o dedo.
// O visual de cada veículo fica em vehicleLooks.js (adress.shop.v2); as cores do personagem continuam em adress.shop.v1 e o
// boné em adress.shop.equip.v1.
import * as THREE from 'three';
import { createVan } from './van.js';
import { createHeli } from './heli.js';
import { createWalker, setCharColors, CHAR_DEFAULT } from './walker.js';
import { at, cyl } from './models/kit.js';
import { buildWheel, wheelMaterials, WHEEL_DEFAULT } from './models/wheels.js';
import { buildRack } from './models/racks.js';
import { decalSheet, DECAL_CHECK_DEFAULT } from './models/decals.js';
import { plateCanvas, paintMaterial, detailMaterial, VAN_PAINT_DEFAULT, VAN_DETAIL_DEFAULT } from './models/paint.js';
import { buildBoat, applyBoatLook } from './models/venice.js';
import { look as capLook, equip as equipCap } from './models/vanLook.js';
import { CAP_MODELS, setCapModel } from './models/driver.js';
import { VEHICLES, SLOTS, slotsFor, itemsFor, isFreeOption, cargoFitsBed, viewFor, inheritedSlots, vehicleById, itemById } from './shopCatalog.js';
import { getLooks, setLook, onChange as onLooksChange, last as lastVehicle, known as knownVehicles } from './vehicleLooks.js';
import { createJobs, onJobsChange, formatMoney } from './jobs.js';
import { CARGO_FIT } from './models/cargoFit.js';
import { L, loc, tx, isEN, getLang, onLang, localizeDom, fmtInt } from './i18n.js';
// Idiomas: todo texto exibido é escolhido na hora (L/tx) e o painel se redesenha na troca de idioma no mesmo estado (aba, veículo,
// categoria, item em teste, rolagem, seletor aberto). Nomes e descrições do catálogo são loc(pt, en) (shopCatalog.js, driver.js).

const CSS = `
.shopov { position: fixed; inset: 0; z-index: 25; display: none; flex-direction: column; gap: clamp(8px, 1.2vw, 16px);
  padding: 10px clamp(12px, 2vw, 30px) clamp(12px, 2vw, 24px); box-sizing: border-box;
  backdrop-filter: blur(9px); -webkit-backdrop-filter: blur(9px); background: rgba(30,22,14,.76);
  font-family: "Trebuchet MS","Segoe UI",system-ui,sans-serif; color: #fff3d6; user-select: none; -webkit-user-select: none; }
.shopov.on { display: flex; }
.shopov button { font-family: inherit; -webkit-tap-highlight-color: transparent; }
/* barra de cima: (espaço do Voltar) SHOP · abas · saldo */
.shop-top { display: flex; align-items: center; gap: clamp(10px, 1.4vw, 22px); min-height: 46px; padding-left: 116px; }
.shop-top h2 { margin: 0; font-weight: 900; font-size: clamp(24px, 2.6vw, 40px); letter-spacing: .1em; color: #d9b6ff; text-shadow: 0 3px 0 rgba(0,0,0,.4); line-height: 1; }
.shop-tabs { display: inline-flex; gap: 4px; padding: 4px; border-radius: 999px; background: rgba(0,0,0,.32); border: 2px solid rgba(255,243,214,.25); }
.shop-tabs button { border: 0; border-radius: 999px; padding: .5em 1.25em; background: transparent; color: #fff3d6; font-weight: 800; font-size: clamp(13px, 1.15vw, 17px); letter-spacing: .03em; cursor: pointer; }
.shop-tabs button.sel { background: #8a55c4; color: #fff; box-shadow: 0 3px 0 #4d2a7a; }
.shop-wallet { margin-left: auto; display: flex; align-items: center; gap: .45em; padding: .28em 1em .28em .32em; border-radius: 999px; background: #fff3d6; color: #2e1d10;
  border: 3px solid #ff7a1a; box-shadow: 0 3px 0 rgba(0,0,0,.3); font-weight: 900; font-size: clamp(14px, 1.25vw, 19px); white-space: nowrap; }
.shop-wallet .coin svg { width: 1.65em; height: 1.65em; display: block; }
.shop-wallet .w-lbl { font-size: .6em; letter-spacing: .14em; color: #9a5a1e; }
.shop-wallet.bump { animation: shopBump .55s ease-out; }
@keyframes shopBump { 0% { transform: scale(1); } 30% { transform: scale(1.14); background: #ffe3a6; } 100% { transform: scale(1); } }
/* corpo: lateral (veículo + categorias) | meio (lista + ação) | prévia */
.shop-body { flex: 1; min-height: 0; display: grid; gap: clamp(10px, 1.3vw, 20px); grid-template-columns: minmax(196px, 19vw) minmax(0, 1fr) minmax(290px, 37vw); }
.shop-side, .shop-main, .shop-prev { background: rgba(255,243,214,.07); border: 3px solid rgba(255,243,214,.33); border-radius: 18px; min-height: 0; box-sizing: border-box; }
.shop-side { padding: 12px; display: flex; flex-direction: column; gap: 10px; overflow: auto; }
.shop-veh { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px 12px; border-radius: 14px; background: rgba(0,0,0,.3); border: 2px solid rgba(255,181,107,.6); }
.shop-veh .v-txt { min-width: 0; }
.shop-veh .v-kind { display: block; font-weight: 900; letter-spacing: .14em; font-size: 11px; color: #ffb56b; }
.shop-veh .v-name { display: block; font-size: clamp(19px, 1.8vw, 26px); font-weight: 900; line-height: 1.12; }
.shop-veh .v-where { display: block; font-size: 12px; font-weight: 700; opacity: .78; margin-top: 2px; }
.shopov.char .shop-veh { display: none; }
.shop-cats { display: flex; flex-direction: column; gap: 6px; }
.shop-cat { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: .55em .8em; border-radius: 12px; border: 2px solid transparent;
  background: rgba(0,0,0,.22); color: #fff3d6; font-weight: 800; font-size: clamp(14px, 1.25vw, 18px); cursor: pointer; text-align: left; }
.shop-cat:hover { background: rgba(255,255,255,.12); }
.shop-cat.sel { background: #8a55c4; border-color: #fff; color: #fff; box-shadow: 0 3px 0 #4d2a7a; }
.shop-cat .tg { font-size: .62em; font-weight: 900; letter-spacing: .06em; padding: .18em .6em; border-radius: 999px; background: rgba(255,255,255,.18); white-space: nowrap; }
.shop-cat .tg.free { background: #3c9d55; color: #fff; }
.shop-cat .dot { display: inline-block; width: .5em; height: .5em; border-radius: 50%; background: #ffb56b; margin-left: .35em; vertical-align: middle; box-shadow: 0 0 0 2px rgba(0,0,0,.25); }
.shop-sec { margin: 4px 4px 0; font-weight: 900; letter-spacing: .14em; font-size: 12px; color: #ffb56b; }
.shop-main { display: flex; flex-direction: column; overflow: hidden; }
.shop-head { padding: clamp(12px, 1.3vw, 20px) clamp(12px, 1.4vw, 22px) 0; }
.shop-head h3 { margin: 0; font-size: clamp(20px, 2vw, 29px); font-weight: 900; letter-spacing: .03em; }
.shop-list { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; padding: 8px clamp(12px, 1.4vw, 22px) 16px; display: flex; flex-direction: column; gap: 12px; }
.shop-desc { opacity: .84; font-weight: 600; font-size: clamp(12px, 1.05vw, 15px); line-height: 1.35; }
.shop-note { font-weight: 700; font-size: clamp(12px, 1.05vw, 15px); padding: .6em .85em; border-radius: 12px; background: rgba(138,85,196,.28); border: 2px solid rgba(217,182,255,.45); display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.shop-note .shop-btn { padding: .35em .8em; font-size: .92em; }
/* cartões */
.shop-items { display: grid; grid-template-columns: repeat(auto-fill, minmax(132px, 1fr)); gap: 12px; }
.shop-items.wide { grid-template-columns: repeat(auto-fill, minmax(188px, 1fr)); }
.shop-card { position: relative; display: flex; flex-direction: column; gap: 3px; padding: 8px 8px 9px; border-radius: 14px; border: 3px solid rgba(255,243,214,.3); background: rgba(0,0,0,.2);
  color: #fff3d6; text-align: center; cursor: pointer; }
.shop-card:hover { border-color: rgba(255,255,255,.8); }
.shop-card.sel { border-color: #fff; background: rgba(138,85,196,.42); box-shadow: 0 0 0 3px #8a55c4; }
.shop-card.off { opacity: .45; cursor: not-allowed; }
.shop-card .img { position: relative; aspect-ratio: 4 / 3; border-radius: 10px; background: radial-gradient(circle at 50% 42%, rgba(255,243,214,.16), rgba(0,0,0,.28) 72%); overflow: hidden; display: flex; align-items: center; justify-content: center; }
.shop-items.wide .img { aspect-ratio: 420 / 193; }
.shop-card .img img { width: 100%; height: 100%; object-fit: contain; display: block; }
.shop-card .img img:not([src]) { visibility: hidden; }
.shop-card .img.load::after { content: ''; position: absolute; width: 22px; height: 22px; border-radius: 50%; border: 3px solid rgba(255,243,214,.25); border-top-color: #ffb56b; animation: shopSpin .8s linear infinite; }
@keyframes shopSpin { to { transform: rotate(360deg); } }
.shop-card .img svg { width: 78%; height: 78%; }
.shop-card .img.plate img { width: 88%; height: auto; filter: drop-shadow(0 3px 3px rgba(0,0,0,.35)); }
.shop-card b { font-size: clamp(13px, 1.02vw, 15px); line-height: 1.15; margin-top: 4px; }
.shop-card .pr { font-size: 12px; font-weight: 800; opacity: .9; }
.shop-card .pr.buy { color: #ffd27a; }
.shop-card .pr.own { color: #9fe3ae; }
.shop-card .eq { position: absolute; top: 4px; right: 4px; z-index: 2; font-size: 10.5px; font-weight: 900; letter-spacing: .05em; padding: .2em .55em; border-radius: 999px; background: #3c9d55; color: #fff; box-shadow: 0 2px 0 rgba(0,0,0,.3); }
.shop-card .why { font-size: 11px; font-weight: 800; color: #ffb27a; }
.shop-card .listen { align-self: center; margin-top: 3px; padding: .28em .8em; border-radius: 999px; border: 2px solid #fff; background: #2a7fd0; color: #fff; font-weight: 800; font-size: 12px; cursor: pointer; }
/* cores */
.shop-color { display: flex; flex-direction: column; gap: 14px; }
.shop-cur { display: flex; align-items: center; gap: 14px; }
.shop-chip { width: clamp(50px, 4.6vw, 70px); aspect-ratio: 1; border-radius: 16px; border: 3px solid #fff; box-shadow: 0 4px 0 rgba(0,0,0,.35); flex: none; }
.shop-chip.orig, .shop-sw button.orig { background: repeating-linear-gradient(45deg, #fff3d6 0 6px, #e6d3ad 6px 12px) !important; }
.shop-cur b { font-size: clamp(17px, 1.7vw, 24px); letter-spacing: .06em; font-family: Consolas, "Courier New", monospace; }
.shop-sw { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: 10px; }
.shop-sw button { aspect-ratio: 1; border-radius: 12px; border: 3px solid rgba(255,255,255,.55); cursor: pointer; padding: 0; color: #5a3a1a; font-weight: 900; font-size: 11px; }
.shop-sw button:hover { border-color: #fff; }
.shop-sw button.sel { border-color: #fff; box-shadow: 0 0 0 3px #8a55c4, 0 4px 0 rgba(0,0,0,.35); }
.shop-hex { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.shop-hex label { font-weight: 800; }
.shop-hex input, .shop-wrow input { padding: .45em .65em; border-radius: 10px; border: 3px solid rgba(255,243,214,.6); background: #1d140c; color: #fff3d6;
  font: 800 clamp(14px, 1.2vw, 18px) Consolas, "Courier New", monospace; letter-spacing: .08em; text-transform: uppercase; width: 8.6em; user-select: text; -webkit-user-select: text; }
.shop-hex input.bad, .shop-wrow input.bad { border-color: #ff5a4a; }
.shop-mini { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px; border-radius: 14px; background: rgba(0,0,0,.26); border: 2px solid rgba(255,243,214,.3); }
.shop-mini .mt { font-weight: 900; font-size: 13px; letter-spacing: .04em; color: #ffd27a; }
.shop-wrow { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.shop-wrow > b { min-width: 4em; font-size: 13px; }
.shop-wrow button { width: 26px; height: 26px; border-radius: 7px; border: 2px solid rgba(255,255,255,.55); padding: 0; cursor: pointer; }
.shop-wrow button.sel { border-color: #fff; box-shadow: 0 0 0 2px #8a55c4; }
.shop-wrow input { width: 6.2em; font-size: 13px; padding: .3em .45em; border-radius: 8px; border-width: 2px; }
/* barra de ação */
.shop-act { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; padding: 12px clamp(12px, 1.4vw, 22px); background: rgba(38,26,52,.97); border-top: 3px solid rgba(255,243,214,.33); }
.shop-act .ai { flex: 1 1 210px; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.shop-act .ai b { font-size: clamp(14px, 1.2vw, 18px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.shop-act .ai span { font-size: clamp(12px, 1vw, 14px); font-weight: 700; opacity: .86; line-height: 1.25; }
.shop-act .ai span.warn { color: #ffc46b; opacity: 1; }
.shop-act .ab { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; flex: 0 1 auto; margin-left: auto; max-width: 100%; }
.shop-btn { padding: .5em 1em; border-radius: 12px; border: 3px solid #fff; background: #8a55c4; color: #fff; font-weight: 800; font-size: clamp(13px, 1.1vw, 16px); cursor: pointer; white-space: nowrap; }
.shop-btn.ghost { background: rgba(0,0,0,.3); }
.shop-btn.buy { background: #3c9d55; }
.shop-btn.listen { background: #2a7fd0; }
.shop-btn:hover { filter: brightness(1.12); }
.shop-btn:disabled { opacity: .55; cursor: default; filter: none; }
.shop-btn.done:disabled { opacity: 1; background: rgba(60,157,85,.35); border-color: rgba(255,255,255,.55); }
.shop-act .main { font-size: clamp(15px, 1.25vw, 19px); padding: .6em 1.2em; min-width: 7.5em; }
/* prévia */
.shop-prev { position: relative; overflow: hidden; background: radial-gradient(ellipse at 50% 38%, rgba(255,243,214,.12), rgba(0,0,0,.24) 70%); }
.shop-canvas { position: absolute; inset: 0; }
.shop-canvas canvas { width: 100%; height: 100%; display: block; touch-action: none; }
.shop-view { position: absolute; left: 0; right: 0; bottom: 9px; text-align: center; font-weight: 900; letter-spacing: .06em; font-size: clamp(12px, 1.05vw, 16px); text-shadow: 0 2px 0 rgba(0,0,0,.55); pointer-events: none; }
.shop-view small { font-weight: 700; opacity: .75; letter-spacing: .02em; }
.shop-warn { position: absolute; left: 10px; right: 10px; bottom: 36px; z-index: 2; display: none; padding: .45em .75em; border-radius: 12px; background: rgba(54,32,8,.9); border: 2px solid #ffb56b; color: #ffe1a8; font-weight: 800; font-size: clamp(12px, 1vw, 14px); line-height: 1.3; text-align: center; pointer-events: none; }
.shop-warn.on { display: block; }
.shop-warn .ws { display: none; }                                   /* (texto curto: só nos celulares, onde a prévia é baixa) */
.shop-toast { position: absolute; left: 50%; top: 10px; z-index: 9; transform: translate(-50%, -8px); opacity: 0; pointer-events: none; transition: opacity .2s, transform .2s;
  padding: .55em 1.1em; border-radius: 14px; background: #fff3d6; color: #2e1d10; border: 3px solid #3c9d55; font-weight: 900; font-size: clamp(13px, 1.15vw, 17px); box-shadow: 0 6px 18px rgba(0,0,0,.35); max-width: calc(100% - 32px); text-align: center; }
.shop-toast.on { opacity: 1; transform: translate(-50%, 0); }
.shop-toast.bad { border-color: #e3262e; }
body.shop-open .career-toast { visibility: hidden; }                  /* (avisos da Carreira não passam por cima do Shop) */
/* seletor de veículo */
.shop-pick { position: absolute; inset: 0; z-index: 8; display: none; align-items: center; justify-content: center; background: rgba(12,8,4,.62); padding: 58px 16px 16px; box-sizing: border-box; }
.shop-pick.on { display: flex; }
.pk-box { width: min(980px, 100%); max-height: 100%; display: flex; flex-direction: column; background: #2c2016; border: 3px solid #ff7a1a; border-radius: 18px; box-shadow: 0 12px 40px rgba(0,0,0,.5); overflow: hidden; }
.pk-head { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-bottom: 2px solid rgba(255,243,214,.15); }
.pk-head h3 { margin: 0; flex: 1; font-size: clamp(19px, 1.8vw, 26px); font-weight: 900; }
.pk-scroll { overflow-y: auto; overscroll-behavior: contain; padding: 12px 16px 18px; }
.pk-sec { font-weight: 900; letter-spacing: .14em; color: #ffb56b; font-size: 12.5px; margin: 2px 0 8px; }
.pk-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 10px; }
.pk-card { position: relative; display: flex; flex-direction: column; gap: 2px; padding: 7px 7px 9px; border-radius: 14px; border: 3px solid rgba(255,243,214,.28); background: rgba(0,0,0,.25); color: #fff3d6; cursor: pointer; text-align: left; }
.pk-card:hover { border-color: #fff; }
.pk-card.mine { border-color: #ffb56b; background: rgba(255,181,107,.13); }
.pk-card.cur { border-color: #fff; box-shadow: 0 0 0 3px #8a55c4; }
.pk-card .img { aspect-ratio: 4 / 3; border-radius: 10px; background: radial-gradient(circle at 50% 45%, rgba(255,243,214,.16), rgba(0,0,0,.3) 72%); overflow: hidden; position: relative; display: flex; align-items: center; justify-content: center; }
.pk-card .img img { width: 100%; height: 100%; object-fit: contain; }
.pk-card .img img:not([src]) { visibility: hidden; }
.pk-card .img.load::after { content: ''; position: absolute; width: 22px; height: 22px; border-radius: 50%; border: 3px solid rgba(255,243,214,.25); border-top-color: #ffb56b; animation: shopSpin .8s linear infinite; }
.pk-card b { font-size: 15px; margin-top: 4px; }
.pk-card small { font-size: 11.5px; font-weight: 700; opacity: .78; line-height: 1.25; }
.pk-card .tg { position: absolute; top: 11px; left: 11px; font-size: 10.5px; font-weight: 900; letter-spacing: .05em; padding: .2em .55em; border-radius: 999px; background: #8a55c4; color: #fff; }
.pk-card b .now { display: inline-block; margin-left: 6px; vertical-align: 2px; font-style: normal; font-size: 10px; font-weight: 900; letter-spacing: .05em; padding: .15em .5em; border-radius: 999px; background: #3c9d55; color: #fff; }
.pk-more { width: 100%; margin-top: 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: .65em 1em; border-radius: 12px; border: 2px solid rgba(255,243,214,.35);
  background: rgba(0,0,0,.25); color: #fff3d6; font-weight: 900; font-size: 15px; cursor: pointer; }
.pk-more:hover { border-color: #fff; }
.pk-others { display: none; margin-top: 10px; }
.pk-others.on { display: block; }
.pk-note { font-size: 13px; font-weight: 700; opacity: .85; margin: 0 0 10px; line-height: 1.35; }
/* tema de terror: o botão ♪ fica no canto de baixo à esquerda */
body.menu-snow .shop-side { padding-bottom: 66px; }
/* ---------- celular / janela em pé: prévia compacta em cima, categorias em fichas, só a lista rola, ação fixa embaixo ---------- */
@media (orientation: portrait) and (max-width: 900px) {
  .shopov { padding: 8px 10px 10px; gap: 8px; }
  .shop-top { flex-wrap: wrap; padding-left: 0; gap: 8px; min-height: 0; }
  .shop-top h2 { display: none; }
  .shop-wallet { order: 1; margin-left: auto; min-height: 34px; }
  .shop-tabs { order: 2; width: 100%; box-sizing: border-box; }
  .shop-tabs button { flex: 1; padding: .55em .5em; font-size: 15px; }
  .shop-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: clamp(176px, 27vh, 270px) auto minmax(0, 1fr) auto; grid-template-areas: "prev" "cats" "list" "act"; gap: 8px; }
  .shop-side, .shop-main { display: contents; }
  .shop-head { display: none; }
  .shop-prev { grid-area: prev; border-radius: 16px; }
  .shop-veh { grid-area: prev; align-self: start; z-index: 3; margin: 6px; flex-direction: row; align-items: center; gap: 8px; padding: 5px 5px 5px 11px; background: rgba(30,20,12,.82); border-width: 2px; }
  .shop-veh .v-txt { flex: 1; }
  .shop-veh .v-where { display: none; }
  .shop-veh .v-name { font-size: 17px; }
  .shop-veh .v-kind { font-size: 9.5px; }
  .shop-veh .v-swap { padding: .45em .8em; font-size: 13.5px; border-radius: 10px; }
  .shop-cats { grid-area: cats; flex-direction: row; overflow-x: auto; overscroll-behavior-x: contain; scrollbar-width: none; gap: 6px; padding: 1px; }
  .shop-cats::-webkit-scrollbar { display: none; }
  .shop-cat { flex: 0 0 auto; padding: .5em .8em; font-size: 14px; white-space: nowrap; }
  .shop-sec { display: none; }
  .shop-list { grid-area: list; background: rgba(255,243,214,.07); border: 3px solid rgba(255,243,214,.33); border-radius: 16px; padding: 10px 10px 14px; }
  .shop-act { grid-area: act; border: 3px solid rgba(255,243,214,.33); border-radius: 16px; padding: 9px 10px; min-height: 58px; box-sizing: border-box; }
  .shop-act .main { min-width: 0; padding: .6em .95em; font-size: 15px; }
  .shop-act .ab .shop-btn:not(.main) { padding: .55em .7em; font-size: 13.5px; }
  .shop-act .ai b { font-size: 15px; }
  .shop-act .ai span { font-size: 12px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .shop-items, .shop-items.wide { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 9px; }
  .shop-card { padding: 6px 6px 8px; }
  .shop-toast { top: 6px; width: calc(100% - 12px); max-width: none; box-sizing: border-box; min-height: 48px; display: flex; align-items: center; justify-content: center; padding: .3em .8em; font-size: 13px; line-height: 1.25; border-radius: 12px; }
  .shop-warn { bottom: 28px; padding: .35em .6em; font-size: 12px; }
  .shop-warn .wl { display: none; }
  .shop-warn .ws { display: inline; }
  .shop-view { font-size: 11.5px; bottom: 6px; }
  .shop-pick { padding: 56px 8px 8px; }
  .pk-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  body.menu-snow .shop-side { padding-bottom: 0; }
  body.menu-snow .shop-act .ai { flex-basis: 100%; }
  body.menu-snow .shop-act .ab { max-width: calc(100% - 54px); }
}
@media (orientation: portrait) and (max-width: 340px) { .shop-items:not(.wide) { grid-template-columns: minmax(0, 1fr); } }
/* ---------- celular deitado (tela baixa): prévia à esquerda; categorias, lista e ação à direita ---------- */
@media (orientation: landscape) and (max-height: 520px) {
  .shopov { padding: 6px 10px 8px; gap: 6px; }
  .shop-top { min-height: 40px; padding-left: 112px; gap: 10px; }
  .shop-top h2 { font-size: 20px; }
  .shop-tabs button { padding: .42em 1em; font-size: 14px; }
  .shop-wallet { font-size: 14px; }
  .shop-body { grid-template-columns: minmax(0, 40%) minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto; grid-template-areas: "prev cats" "prev list" "prev act"; gap: 6px 10px; }
  .shop-side, .shop-main { display: contents; }
  .shop-head { display: none; }
  .shop-prev { grid-area: prev; border-radius: 16px; }
  .shop-veh { grid-area: prev; align-self: start; z-index: 3; margin: 6px; flex-direction: row; align-items: center; gap: 8px; padding: 4px 4px 4px 10px; background: rgba(30,20,12,.82); border-width: 2px; }
  .shop-veh .v-txt { flex: 1; }
  .shop-veh .v-where { display: none; }
  .shop-veh .v-name { font-size: 16px; }
  .shop-veh .v-kind { font-size: 9px; }
  .shop-veh .v-swap { padding: .4em .7em; font-size: 13px; border-radius: 10px; }
  .shop-cats { grid-area: cats; flex-direction: row; overflow-x: auto; scrollbar-width: none; gap: 6px; padding: 1px; }
  .shop-cats::-webkit-scrollbar { display: none; }
  .shop-cat { flex: 0 0 auto; padding: .42em .75em; font-size: 13.5px; white-space: nowrap; }
  .shop-sec { display: none; }
  .shop-list { grid-area: list; background: rgba(255,243,214,.07); border: 3px solid rgba(255,243,214,.33); border-radius: 14px; padding: 8px 8px 12px; gap: 9px; }
  .shop-act { grid-area: act; border: 3px solid rgba(255,243,214,.33); border-radius: 14px; padding: 6px 8px 6px 12px; }
  .shop-act .main { min-width: 0; padding: .5em .9em; font-size: 14.5px; }
  .shop-act .ab .shop-btn:not(.main) { padding: .45em .7em; font-size: 13px; }
  .shop-act .ai b { font-size: 14px; }
  .shop-act .ai span { font-size: 11.5px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .shop-items { grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 8px; }
  .shop-items.wide { grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); }
  .shop-card { padding: 5px 5px 7px; }
  .shop-card .img { aspect-ratio: 16 / 10; }                         /* (cartões mais baixos: cabe uma fileira inteira com preço e Ouvir) */
  .shop-card .listen { margin-top: 1px; padding: .2em .7em; }
  .shop-card b { font-size: 12.5px; }
  .shop-card .pr { font-size: 11px; }
  .shop-desc { font-size: 12px; }
  .shop-toast { top: 6px; width: calc(100% - 12px); max-width: none; box-sizing: border-box; min-height: 44px; display: flex; align-items: center; justify-content: center; padding: .3em .8em; font-size: 12.5px; line-height: 1.25; border-radius: 12px; }
  .shop-warn { bottom: 26px; padding: .35em .6em; font-size: 11.5px; }
  .shop-warn .wl { display: none; }
  .shop-warn .ws { display: inline; }
  .shop-view { font-size: 11px; bottom: 5px; }
  .shop-pick { padding: 56px 10px 8px; }              /* (abaixo do Voltar fixo, com folga) */
  .pk-grid { grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); }
  body.menu-snow .shop-side { padding-bottom: 0; }
}
`;

// ---------------------------------------------------------------- dados fixos
const KEY = 'adress.shop.v1';                       // cores do personagem (e as cores antigas da van, que ficam como estavam)
const CHAR_KEYS = Object.keys(CHAR_DEFAULT);         // skin, shirt, pants, shoes, cap
const CHECK = 10;                                    // estampa "Faixa xadrez" (as duas cores são escolhidas)
const HELI_Y = 1.25;                                 // altura do helicóptero na prévia (os patins ficam acima do palco)
const HOLD_MS = 10000;
const PAL = {
  paint: ['#ff7a1a', '#e3262e', '#3a78d4', '#3c9d55', '#efbf2a', '#f2f2f2', '#2b2d33', '#8a55c4', '#e86aa0', '#19b5b0', '#8c9199', '#8a5a36'],
  detail: ['#fff3dc', '#f2f2f2', '#2b2d33', '#8c9199', '#efbf2a', '#e3262e', '#3a78d4', '#3c9d55', '#8a55c4', '#e86aa0', '#c9a03e', '#8a5a36'],
  cloth: ['#2a9df4', '#e3262e', '#3c9d55', '#efbf2a', '#8a55c4', '#e86aa0', '#ff7a1a', '#f2f2f2', '#2b2d33', '#2f3a55', '#8a5a36', '#19b5b0'],
  shoes: ['#1b1b1f', '#f2f2f2', '#e3262e', '#3a78d4', '#efbf2a', '#3c9d55', '#8a5a36', '#ff7a1a', '#8a55c4', '#e86aa0', '#8c9199', '#2f3a55'],
  wTire: ['#1f2023', '#3a3d44', '#8c9199', '#f2f2f2', '#e3262e', '#3a78d4', '#efbf2a', '#3c9d55'],
  wHub: ['#c9ced6', '#f2f2f2', '#efbf2a', '#e3262e', '#3a78d4', '#19b5b0', '#8a55c4', '#1f2023'],
  dCheck: ['#1b1b1f', '#f2f2f2', '#e3262e', '#3a78d4', '#efbf2a', '#3c9d55', '#8a55c4', '#e86aa0'],
  skin: ['#ffe0c7', '#f6cfa8', '#e8b48a', '#d39a6f', '#b9784f', '#8d5a3b', '#6b4128', '#4a2c1a', '#f3d2c0', '#e0ac9a'],
};
const CHAR_CATS = [
  { id: 'caps', name: loc('Bonés', 'Caps'), desc: loc('O modelo e a cor do boné (uma cor só para o boné inteiro). Grátis.', 'The cap\'s style and color (one color for the whole cap). Free.') },
  { id: 'shirt', name: loc('Camisas', 'Shirts'), key: 'shirt', pal: 'cloth', desc: loc('A cor da camisa. Grátis.', 'The shirt color. Free.') },
  { id: 'pants', name: loc('Calças', 'Pants'), key: 'pants', pal: 'cloth', desc: loc('A cor da calça. Grátis.', 'The pants color. Free.') },
  { id: 'shoes', name: loc('Sapatos', 'Shoes'), key: 'shoes', pal: 'shoes', desc: loc('A cor dos sapatos. Grátis.', 'The shoe color. Free.') },
  { id: 'skin', name: loc('Tom de pele', 'Skin Tone'), key: 'skin', pal: 'skin', desc: loc('O tom de pele do entregador.', 'Your courier\'s skin tone.') },
];
/** Ângulos da prévia: yaw 0 = de frente (+X do veículo), π/2 = lateral direita, π = traseira. */
const VIEWS = {
  side: { yaw: Math.PI / 2 - 0.12, tilt: 0.16, label: loc('Vista lateral', 'Side view') },
  rear: { yaw: Math.PI - 0.18, tilt: 0.3, label: loc('Vista traseira', 'Rear view') },
  rear3q: { yaw: Math.PI - 0.8, tilt: 0.42, label: loc('Traseira em diagonal', 'Rear 3/4 view') },
  front3q: { yaw: 0.78, tilt: 0.32, label: loc('Frente em diagonal', 'Front 3/4 view') },
};
const SLOT_VIEW = { float: { tilt: 0.0 }, skids: { tilt: 0.05 }, deck: { tilt: 0.62 }, cargo: { tilt: 0.5 }, bed: { tilt: 0.5 }, basket: { yaw: 0.62, tilt: 0.36 } };
const SLOT_DESC = {
  paint: loc('A cor principal do veículo. Qualquer cor é grátis.', 'The vehicle\'s main color. Any color is free.'),
  detail: loc('A cor dos detalhes (faixas, teto e acabamentos). Qualquer cor é grátis.', 'The trim color (stripes, roof and accents). Any color is free.'),
  wheel: loc('As rodas da van. A Padrão tem as cores do aro e do centro editáveis (grátis).', 'The van\'s wheels. Standard lets you change the rim and hub colors (free).'),
  decal: loc('Desenhos nas laterais, diferentes em cada lado. O nome ADRESS continua sempre legível.', 'Side art, different on each side. The ADRESS name always stays readable.'),
  sound: loc('A buzina que você toca dirigindo (tecla B ou o botão Buzina). Só muda o seu som: ninguém na rua reage.', 'The horn you honk while driving (B key or the Horn button). Only your sound changes: nobody on the street reacts.'),
  basket: loc('A cesta presa ao guidão.', 'The basket on the handlebars.'),
  bag: loc('A mochila térmica das entregas.', 'The insulated delivery bag.'),
  bed: loc('A estrutura da caçamba. A carga é escolhida à parte, em Carga.', 'The truck bed setup. Cargo is picked separately, under Cargo.'),
  runners: loc('Os patins do trenó. Os rastros na neve continuam iguais.', 'The sled\'s runners. The tracks in the snow stay the same.'),
  deck: loc('O acabamento do convés. Combina com qualquer estampa.', 'The deck finish. Goes with any decal.'),
  cartWheel: loc('As rodas raiadas da carruagem.', 'The carriage\'s spoked wheels.'),
  skids: loc('Os patins de pouso, só na forma de voo. Voltando à forma terrestre, a van fica como é.', 'The landing skids, only in flight mode. Back on the ground, the van looks as usual.'),
  float: loc('O que fica sob a carroceria, no vão que já existe. Altura e sombra continuam iguais.', 'What sits under the body, in the existing gap. Height and shadow stay the same.'),
};
const CARGO_DESC = {
  van: loc('A carga do teto.', 'The roof cargo.'), pickup: loc('A carga da caçamba. Uma carga nova substitui as caixas originais e as cintas.', 'The cargo in the bed. New cargo replaces the original boxes and straps.'),
  sled: loc('A carga atrás do banco. Só aparecem as que cabem no trenó.', 'The cargo behind the seat. Only cargo that fits the sled is shown.'), cart: loc('A carga atrás da boleia. Só aparecem as que cabem na carruagem.', 'The cargo behind the driver\'s seat. Only cargo that fits the carriage is shown.'),
};
const PLATE_DESC = {
  van: loc('Uma placa metálica atrás do teto, para quem vem atrás.', 'A metal plate at the back of the roof, for whoever\'s behind you.'),
  moto: loc('Uma etiqueta na mochila, para quem vem atrás.', 'A tag on the bag, for whoever\'s behind you.'),
  cart: loc('Uma tabuleta de madeira atrás, para quem vem atrás.', 'A wooden board at the back, for whoever\'s behind you.'),
};
const PLATE_STYLE = { van: 'metal', moto: 'tag', cart: 'wood' };
const BED_WHERE = [loc('na caçamba original', 'in the open bed'), loc('na Madeira de sítio', 'with the Barnwood Sides'), loc('sob a lona da Feira livre', 'under the Farmers\' Market canopy')];
const bedWhere = b => tx(BED_WHERE[b]);

// ---------------------------------------------------------------- ícones
const COIN = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#f3b72b" stroke="#a8670f" stroke-width="2.5"/><circle cx="16" cy="16" r="9.6" fill="none" stroke="#fff0a8" stroke-width="1.8" opacity=".85"/><text x="16" y="21.2" font-size="13.5" font-weight="900" text-anchor="middle" fill="#9a5a0c" font-family="Trebuchet MS, sans-serif">A</text></svg>';
const SOUND_ICON = {
  orig: '<svg viewBox="0 0 96 72"><path d="M20 28h12l16-13v42L32 44H20z" fill="#fff3d6"/><path d="M58 25q7 11 0 22M66 17q13 19 0 38" stroke="#fff3d6" stroke-width="5" fill="none" stroke-linecap="round"/></svg>',
  trim: '<svg viewBox="0 0 96 72"><ellipse cx="42" cy="55" rx="23" ry="5.5" fill="#6d747d"/><path d="M19 53q0-31 23-31t23 31z" fill="#d9dde3" stroke="#6d747d" stroke-width="3"/><path d="M27 44q3-14 13-18" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="42" cy="19" r="4.5" fill="#6d747d"/><path d="M64 47l15-9" stroke="#e3262e" stroke-width="6" stroke-linecap="round"/><path d="M75 18q7 7 5 15M82 11q11 11 7 26" stroke="#ffd84a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
  fom: '<svg viewBox="0 0 96 72"><circle cx="21" cy="36" r="13" fill="#2b2d33"/><circle cx="17" cy="31" r="4" fill="#5d6068"/><rect x="32" y="32" width="23" height="8" rx="3" fill="#c9a03e"/><path d="M55 31l25-15v40L55 41z" fill="#e0b84a" stroke="#9a7420" stroke-width="3" stroke-linejoin="round"/><path d="M84 26q5 10 0 20" stroke="#ffd84a" stroke-width="4" fill="none" stroke-linecap="round"/></svg>',
  chegou: '<svg viewBox="0 0 96 72"><rect x="13" y="13" width="31" height="46" rx="8" fill="#fff3d6" stroke="#8a5a36" stroke-width="3"/><circle cx="28.5" cy="36" r="8.5" fill="#ff7a1a" stroke="#b5520c" stroke-width="3"/><path d="M60 47V22l19-5v24" stroke="#ffd84a" stroke-width="4" fill="none" stroke-linejoin="round"/><circle cx="55.5" cy="48" r="5.5" fill="#ffd84a"/><circle cx="74.5" cy="42" r="5.5" fill="#ffd84a"/></svg>',
};
const NO_PLATE = '<svg viewBox="0 0 96 72"><rect x="14" y="22" width="68" height="28" rx="6" fill="none" stroke="#fff3d6" stroke-width="3.5" stroke-dasharray="7 5" opacity=".7"/><path d="M30 60L66 12" stroke="#ff8a6a" stroke-width="5" stroke-linecap="round"/></svg>';

// ---------------------------------------------------------------- utilidades
const clone = o => JSON.parse(JSON.stringify(o));
/** Dinheiro: o formatMoney de jobs.js; em inglês, "coins" (enquanto jobs.js só souber português). */
const money = n => {
  const s = formatMoney(n);
  if (!isEN() || !/moeda/.test(s)) return s;
  const v = Math.round(+n || 0);
  return (v < 0 ? '−' : '') + fmtInt(Math.abs(v)) + (Math.abs(v) === 1 ? ' coin' : ' coins');
};
const normHex = s => {
  s = String(s || '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) s = s.split('').map(ch => ch + ch).join('');
  return /^[0-9a-f]{6}$/i.test(s) ? '#' + s.toLowerCase() : null;
};
const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const VEH_IDS = VEHICLES.map(v => v.id);
const validVeh = v => (VEH_IDS.includes(v) ? v : 'bike');
const firstItemSlot = v => slotsFor(v).find(s => !SLOTS[s].color) || slotsFor(v)[0];
/** Em que visual fica a escolha: helicóptero e van lunar guardam só a peça própria; o resto vem da van. */
const keyOf = (v, s) => (v === 'heli' && s === 'skids' ? 'heli' : v === 'hover' && s === 'float' ? 'hover' : v === 'heli' || v === 'hover' ? 'van' : v);
/** Miniaturas das estampas: a parte da lateral com mais desenho, de perto (1,8×), para as diferenças aparecerem também no celular. */
const DECAL_THUMB_ZOOM = 1.8;
/** Cores que pertencem à opção (roda Padrão: aro/centro; Faixa xadrez: as duas cores). */
const extrasFor = (s, v) => (s === 'wheel' && v === 0 ? ['wheelTire', 'wheelHub'] : s === 'decal' && v === CHECK ? ['checkA', 'checkB'] : []);
const RIDES = ['bike', 'moto', 'pickup', 'sled', 'cart'];

export function createShop(opts = {}) {
  const audio = opts.audio || null;
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  const jobs = createJobs();

  // ---------------------------------------------------------------- personagem (cores em adress.shop.v1, boné em adress.shop.equip.v1)
  const colors = { ...CHAR_DEFAULT };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && typeof s === 'object') for (const k of CHAR_KEYS) { const h = normHex(s[k]); if (h) colors[k] = h; }
  } catch (e) { /* ignora */ }
  const cdraft = { ...colors };
  const applyChar = () => setCharColors(cdraft);
  const charDirty = keys => keys.some(k => cdraft[k] !== colors[k]);
  function saveChar(keys) {
    for (const k of keys) colors[k] = cdraft[k];
    try {
      const cur = JSON.parse(localStorage.getItem(KEY) || 'null'), obj = cur && typeof cur === 'object' ? cur : {};
      for (const k of CHAR_KEYS) obj[k] = colors[k];                                           // (as chaves antigas da van ficam como estavam)
      localStorage.setItem(KEY, JSON.stringify(obj));
    } catch (e) { /* ignora */ }
  }
  applyChar();
  let capSel = capLook.cap;

  // ---------------------------------------------------------------- estado dos veículos
  let saved = getLooks(), draft = clone(saved);         // saved = o que vale no jogo; draft = o que está na prévia (experimentando)
  let tab = 'veh', veh = validVeh(lastVehicle()), slot = firstItemSlot(veh), ccat = CHAR_CATS[0];
  let busy = false, othersOpen = false;
  onLooksChange(() => { const was = saved; saved = getLooks(); for (const k of Object.keys(saved)) if (JSON.stringify(draft[k]) === JSON.stringify(was[k])) draft[k] = clone(saved[k]); });
  onJobsChange(() => { if (isOpen()) paintWallet(); });

  // ---------------------------------------------------------------- DOM
  const el = document.createElement('div');
  el.className = 'shopov';
  el.innerHTML = `
    <div class="shop-top">
      <h2>SHOP</h2>
      <div class="shop-tabs" role="tablist"><button type="button" data-tab="veh" data-en="Vehicles">Veículos</button><button type="button" data-tab="char" data-en="Character">Personagem</button></div>
      <div class="shop-wallet" title="Seu saldo (moedas ganhas nos serviços da Carreira)" data-en-title="Your balance (coins earned from Career jobs)"><span class="coin">${COIN}</span><span class="w-lbl" data-en="BALANCE">SALDO</span><b class="w-val"></b></div>
    </div>
    <div class="shop-body">
      <div class="shop-side">
        <div class="shop-veh"><div class="v-txt"><span class="v-kind"></span><b class="v-name"></b><span class="v-where"></span></div><button type="button" class="shop-btn v-swap" data-en="Switch vehicle">Trocar veículo</button></div>
        <div class="shop-cats"></div>
      </div>
      <div class="shop-main">
        <div class="shop-head"><h3></h3></div>
        <div class="shop-list"></div>
        <div class="shop-act"><div class="ai"><b></b><span></span></div><div class="ab"><button type="button" class="shop-btn ghost alt"></button><button type="button" class="shop-btn main"></button></div></div>
      </div>
      <div class="shop-prev"><div class="shop-canvas"></div><div class="shop-warn"></div><div class="shop-view"></div><div class="shop-toast"></div></div>
    </div>
    <div class="shop-pick"><div class="pk-box">
      <div class="pk-head"><h3 data-en="Switch vehicle">Trocar veículo</h3><button type="button" class="shop-btn ghost pk-close" data-en="Close">Fechar</button></div>
      <div class="pk-scroll">
        <div class="pk-sec" data-en="YOUR VEHICLES">SEUS VEÍCULOS</div>
        <div class="pk-grid pk-mine"></div>
        <button type="button" class="pk-more"></button>
        <div class="pk-others"><div class="pk-note" data-en="Not driven yet. You can try out and buy parts before you get there; buying a part doesn't unlock the vehicle or the neighborhood in Career.">Ainda não dirigidos. Dá para experimentar e comprar peças antes de chegar lá; comprar uma peça não libera o veículo nem o bairro na Carreira.</div><div class="pk-grid pk-oth"></div></div>
      </div>
    </div></div>`;
  document.body.appendChild(el);
  localizeDom(el);
  const $ = s => el.querySelector(s);
  const catsEl = $('.shop-cats'), listEl = $('.shop-list'), headH = $('.shop-head h3'), canvasBox = $('.shop-canvas');
  const viewLbl = $('.shop-view'), warnEl = $('.shop-warn'), toastEl = $('.shop-toast'), walletEl = $('.shop-wallet'), walletVal = $('.w-val');
  const actName = $('.shop-act .ai b'), actSub = $('.shop-act .ai span'), mainBtn = $('.shop-act .main'), altBtn = $('.shop-act .alt');
  const pickEl = $('.shop-pick'), pkMine = $('.pk-mine'), pkOth = $('.pk-oth'), pkMore = $('.pk-more'), pkOthers = $('.pk-others');
  el.querySelectorAll('button').forEach(b => { b.tabIndex = -1; b.addEventListener('mousedown', e => e.preventDefault()); });
  const isOpen = () => el.classList.contains('on');

  // ---------------------------------------------------------------- saldo e avisos
  function paintWallet() { walletVal.textContent = money(jobs.wallet); }
  let toastT = 0, toastMsg = '';
  function toast(msg, bad = false) {
    toastMsg = msg; toastEl.textContent = tx(msg); toastEl.classList.toggle('bad', !!bad);
    // no celular a barra do veículo fica por cima da prévia: o aviso vai logo abaixo dela (não cobre o nome nem "Trocar veículo")
    const pr = canvasBox.getBoundingClientRect(), vr = $('.shop-veh').getBoundingClientRect();
    const over = tab === 'veh' && vr.height && vr.bottom > pr.top && vr.top < pr.top + pr.height * 0.5 && vr.right > pr.left + 8 && vr.left < pr.right - 8;
    toastEl.style.top = over ? Math.round(vr.bottom - pr.top + 6) + 'px' : '';
    toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600);
  }
  function bumpWallet() { walletEl.classList.remove('bump'); void walletEl.offsetWidth; walletEl.classList.add('bump'); }

  // ---------------------------------------------------------------- opções e estado da categoria
  const options = () => itemsFor(veh, slot);
  const ownedOpt = o => !!o && (o.free || !o.price || isFreeOption(o.slot, o.value, veh) || jobs.owns(o.id));
  const curVal = () => draft[keyOf(veh, slot)][slot];
  const curOpt = () => options().find(o => o.value === curVal()) || null;
  const fitsNow = o => !(veh === 'pickup' && slot === 'cargo') || cargoFitsBed(draft.pickup.bed, o.value);
  const optName = (v, s, val) => { const o = itemsFor(v, s).find(x => x.value === val); return tx(o ? o.name : (itemById(`${s}:${val}`) || {}).name) || String(val); };
  const ownsVal = (s, val) => ownedOpt(itemsFor('pickup', s).find(o => o.value === val));
  /** Caminhonete: a estrutura e a carga precisam caber juntas. Devolve { patch, msg } (o que muda junto ao equipar), { block, msg } ou null. */
  function pickupFix() {
    if (tab !== 'veh' || veh !== 'pickup' || (slot !== 'bed' && slot !== 'cargo')) return null;
    const s = saved.pickup, d = draft.pickup;
    if (slot === 'bed') {
      if (cargoFitsBed(d.bed, s.cargo)) return null;
      const nc = cargoFitsBed(d.bed, 'orig') ? 'orig' : 'none';
      return { patch: { cargo: nc }, msg: L(`A carga “${optName('pickup', 'cargo', s.cargo)}” não cabe ${bedWhere(d.bed)}. Ao equipar, ela sai e fica “${optName('pickup', 'cargo', nc)}”.`,
        `The “${optName('pickup', 'cargo', s.cargo)}” cargo doesn't fit ${bedWhere(d.bed)}. If you equip this, it comes off and becomes “${optName('pickup', 'cargo', nc)}”.`) };
    }
    if (cargoFitsBed(s.bed, d.cargo)) return null;
    const cand = [d.bed, 0, 1, 2].filter((b, i, a) => a.indexOf(b) === i && cargoFitsBed(b, d.cargo) && ownsVal('bed', b));
    if (!cand.length) return { block: true, msg: L(`Esta carga não cabe ${bedWhere(s.bed)}. Equipe antes uma estrutura em que ela caiba.`, `This cargo doesn't fit ${bedWhere(s.bed)}. Equip a truck bed it fits in first.`) };
    return { patch: { bed: cand[0] }, msg: L(`Esta carga não cabe ${bedWhere(s.bed)}. Ao equipar, a estrutura vira “${optName('pickup', 'bed', cand[0])}”.`,
      `This cargo doesn't fit ${bedWhere(s.bed)}. If you equip it, the truck bed switches to “${optName('pickup', 'bed', cand[0])}”.`) };
  }
  /** Visual mostrado na prévia: o rascunho; na caminhonete, uma carga que não cabe na estrutura em teste sai (com aviso). */
  function previewLooks() {
    const L = clone(draft);
    if (L.pickup && !cargoFitsBed(L.pickup.bed, L.pickup.cargo)) L.pickup.cargo = cargoFitsBed(L.pickup.bed, 'orig') ? 'orig' : 'none';
    return L;
  }
  function slotDirty(v, s) {
    const k = keyOf(v, s), d = draft[k], sv = saved[k];
    if (d[s] !== sv[s]) return true;
    return extrasFor(s, d[s]).some(f => d[f] !== sv[f]);
  }
  /** O que a barra de ação mostra. */
  function actState() {
    if (tab === 'char') return charActState();
    const S = SLOTS[slot], k = keyOf(veh, slot), d = draft[k];
    if (S.color) {
      const dirty = slotDirty(veh, slot), v = d[slot];
      return { name: `${tx(S.name)}: ${v ? v.toUpperCase() : L('cor original', 'original color')}`, sub: dirty ? L('Grátis. Salve para usar no jogo.', 'Free. Save it to use it in the game.') : L('Cor salva: é a que vale no jogo.', 'Color saved: this is the one you\'ll see in the game.'),
        main: dirty ? L('Salvar cor', 'Save color') : L('✔ Salva', '✔ Saved'), on: dirty, kind: 'equip', done: !dirty };
    }
    const o = curOpt();
    if (!o) return { name: '—', sub: '', main: L('✔ Equipado', '✔ Equipped'), on: false, done: true };
    const dirty = slotDirty(veh, slot), own = ownedOpt(o), fix = pickupFix();
    const valDirty = d[slot] !== saved[k][slot];
    const desc = tx(o.desc) || '', name = tx(o.name);
    const buyFor = L(`Comprar por ${money(o.price)}`, `Buy for ${money(o.price)}`), mine = o.free ? L('Grátis. ', 'Free. ') : L('Já é seu. ', 'Already yours. ');
    if (!own) {
      const miss = jobs.missing(o.price);
      if (miss) return { name, sub: L(`Faltam ${money(miss)}. Seu saldo: ${money(jobs.wallet)}. A prévia continua disponível.`, `You need ${money(miss)} more. Balance: ${money(jobs.wallet)}. You can still preview it.`), warn: true, main: buyFor, on: false, kind: 'buy' };
      return { name, sub: fix ? fix.msg : desc, warn: !!fix, main: buyFor, on: true, kind: 'buy', fix };
    }
    if (dirty) {
      if (fix && fix.block) return { name, sub: fix.msg, warn: true, main: L('Equipar', 'Equip'), on: false, kind: 'equip' };
      return { name, sub: fix ? fix.msg : mine + desc, warn: !!fix, main: valDirty ? L('Equipar', 'Equip') : L('Salvar cores', 'Save colors'), on: true, kind: 'equip', fix };
    }
    return { name, sub: mine + desc, main: L('✔ Equipado', '✔ Equipped'), on: false, done: true };
  }
  function paintAct() {
    const st = actState();
    actName.textContent = st.name; actSub.textContent = st.sub || ''; actSub.classList.toggle('warn', !!st.warn);
    mainBtn.textContent = st.main; mainBtn.disabled = !st.on || busy;
    mainBtn.classList.toggle('buy', st.kind === 'buy'); mainBtn.classList.toggle('done', !!st.done);
    // botão secundário: Ouvir (buzinas) | Ver cargas que cabem (caminhonete, estrutura com conflito)
    let alt = null;
    if (tab === 'veh' && slot === 'sound') alt = { t: L('▶ Ouvir', '▶ Listen'), cls: 'listen', fn: () => listen(curVal()) };
    else if (tab === 'veh' && veh === 'pickup' && slot === 'bed' && st.fix && st.fix.patch) alt = { t: L('Ver cargas que cabem', 'Show cargo that fits'), fn: () => selectSlot('cargo') };
    altBtn.style.display = alt ? '' : 'none';
    altBtn.className = 'shop-btn ghost alt' + (alt && alt.cls ? ' ' + alt.cls : '');
    if (alt) { altBtn.textContent = alt.t; altBtn.onclick = alt.fn; }
  }
  function listen(sound) {
    if (!audio || !audio.hornPreview) return;
    try { audio.hornPreview(sound, veh); } catch (e) { console.error(e); }
  }

  // ---------------------------------------------------------------- ação: comprar / equipar / salvar
  function doAct() {
    if (busy) return;
    const st = actState();
    if (!st.on) return;
    busy = true; mainBtn.disabled = true;                               // (toque duplo: o segundo encontra o botão travado)
    try {
      if (tab === 'char') { charSave(); return; }
      if (st.kind === 'buy') {
        const o = curOpt(), r = jobs.buy(o.id, o.price);
        if (!r.ok) { toast(r.reason === 'funds' ? () => L(`Faltam ${money(r.missing)} para comprar ${tx(o.name)}.`, `You need ${money(r.missing)} more for ${tx(o.name)}.`) : loc('Não deu para comprar agora.', 'Couldn\'t buy that right now.'), true); return; }
        paintWallet(); bumpWallet();
        const fix = pickupFix();
        if (fix && fix.block) { toast(() => L(`Comprado: ${tx(o.name)}. `, `Bought: ${tx(o.name)}. `) + fix.msg); return; }
        equipNow(() => L(`Comprado e equipado: ${tx(o.name)} (−${money(r.price)}).`, `Bought and equipped: ${tx(o.name)} (−${money(r.price)}).`));
        return;
      }
      equipNow();
    } finally {
      busy = false;
      if (isOpen()) { paintAct(); paintCards(); paintCats(); }
    }
  }
  function equipNow(msg) {
    const k = keyOf(veh, slot), d = draft[k], S = SLOTS[slot];
    const patch = { [slot]: d[slot] };
    for (const f of extrasFor(slot, d[slot])) patch[f] = d[f];
    const fix = pickupFix();
    if (fix && fix.patch) Object.assign(patch, fix.patch);
    setLook(k, patch);
    saved = getLooks();
    for (const f of Object.keys(patch)) draft[k][f] = saved[k][f];
    applyPreview();
    if (S.color) toast(() => L(`${tx(S.name)} salva: já vale no jogo.`, `${tx(S.name)} saved: it's in the game now.`));
    else { const nm = (curOpt() || {}).name || S.name; toast(msg || (() => L(`${tx(nm)}: equipado.`, `${tx(nm)}: equipped.`))); }
  }
  mainBtn.addEventListener('click', doAct);

  // ---------------------------------------------------------------- abas, veículo, categorias
  el.querySelectorAll('.shop-tabs button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  function setTab(t) {
    if (t === tab) return;
    if (tab === 'char') revertChar(); else draft = clone(saved);       // sair da aba descarta o que não foi salvo
    tab = t; el.classList.toggle('char', tab === 'char');
    applyPreview();
    renderAll();
    if (tab === 'veh') aimSlot(true);
  }
  function paintVeh() {
    const v = vehicleById(veh) || VEHICLES[0];
    $('.v-kind').textContent = v.variantOf ? L('VARIANTE DA VAN', 'VAN VARIANT') : L('VEÍCULO', 'VEHICLE');
    $('.v-name').textContent = tx(v.name); $('.v-where').textContent = tx(v.where) || '';
  }
  function paintCats() {
    catsEl.innerHTML = '';
    if (tab === 'char') {
      for (const c of CHAR_CATS) {
        const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'shop-cat' + (c === ccat ? ' sel' : ''); b.dataset.id = c.id;
        b.innerHTML = `<span>${esc(tx(c.name))}</span><span class="tg free">${L('GRÁTIS', 'FREE')}</span>`;
        b.addEventListener('click', () => selectChar(c)); catsEl.appendChild(b);
      }
      return;
    }
    for (const s of slotsFor(veh)) {
      const S = SLOTS[s], b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'shop-cat' + (s === slot ? ' sel' : ''); b.dataset.id = s;
      let tag;
      if (S.color) tag = `<span class="tg free">${L('GRÁTIS', 'FREE')}</span>`;
      else {
        const paid = itemsFor(veh, s).filter(o => !o.free && o.price > 0);
        tag = paid.length ? `<span class="tg" title="${L('Compradas / à venda', 'Owned / for sale')}">${paid.filter(o => jobs.owns(o.id)).length}/${paid.length}</span>` : '';
      }
      b.innerHTML = `<span>${esc(tx(S.name))}${slotDirty(veh, s) ? `<i class="dot" title="${L('Experimentando (ainda não salvo)', 'Trying on (not saved yet)')}"></i>` : ''}</span>${tag}`;
      b.addEventListener('click', () => selectSlot(s));
      catsEl.appendChild(b);
    }
  }
  function selectSlot(s) {
    if (!slotsFor(veh).includes(s)) return;
    slot = s;
    renderAll();
    listEl.scrollTop = 0;                                                 // (só a lista de produtos rola; a tela fica onde está)
    centerCat();
    aimSlot(false); applyPreview();
  }
  function centerCat() {
    const b = catsEl.querySelector('.shop-cat.sel');
    if (!b || catsEl.scrollWidth <= catsEl.clientWidth) return;
    const br = b.getBoundingClientRect(), cr = catsEl.getBoundingClientRect();
    catsEl.scrollLeft = Math.max(0, catsEl.scrollLeft + (br.left + br.width / 2) - (cr.left + cr.width / 2));
  }
  function setVehicle(v) {
    v = validVeh(v);
    draft = clone(saved);                                                 // trocar de veículo descarta o que não foi salvo
    veh = v; slot = firstItemSlot(v);
    applyPreview();                                                       // (monta o veículo antes da lista: ela sabe o que a prévia mostra)
    renderAll(); listEl.scrollTop = 0; catsEl.scrollLeft = 0; centerCat();
    aimSlot(true);
  }
  function renderAll() {
    el.querySelectorAll('.shop-tabs button').forEach(b => b.classList.toggle('sel', b.dataset.tab === tab));
    paintWallet(); paintVeh(); paintCats(); renderList(); paintAct(); paintView();
  }

  // ---------------------------------------------------------------- lista (cartões / cores)
  let cardEls = [];
  function renderList() {
    listEl.innerHTML = ''; cardEls = [];
    if (tab === 'char') { renderChar(); return; }
    const S = SLOTS[slot], v = vehicleById(veh);
    headH.textContent = `${tx(v.name)} · ${tx(S.name)}`;
    const d = document.createElement('div'); d.className = 'shop-desc';
    d.textContent = tx(slot === 'cargo' ? CARGO_DESC[veh] || CARGO_DESC.van : slot === 'plate' ? PLATE_DESC[veh] || PLATE_DESC.van : SLOT_DESC[slot] || '');
    listEl.appendChild(d);
    if (v.variantOf) {
      const n = document.createElement('div'); n.className = 'shop-note';
      const inh = inheritedSlots(veh).map(s => tx(SLOTS[s].name).toLowerCase()).join(', ').replace(/, ([^,]*)$/, L(' e $1', ' and $1'));
      n.innerHTML = `<span>${L(`Usa a pintura da van: ${esc(inh)} vêm da Van.`, `Uses the van's look: ${esc(inh)} come from the Van.`)}</span>`;
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'shop-btn'; b.textContent = L('Personalizar a Van', 'Customize the Van');
      b.addEventListener('click', () => setVehicle('van')); n.appendChild(b); listEl.appendChild(n);
    }
    if (veh === 'pickup' && slot === 'cargo' && draft.pickup.bed === 2) {
      const n = document.createElement('div'); n.className = 'shop-note';
      n.textContent = L('Com a Feira livre, só dá para escolher as cargas que cabem sob a lona.', 'With the Farmers\' Market, you can only pick cargo that fits under the canopy.'); listEl.appendChild(n);
    }
    if (RIDES.includes(veh) && slot !== 'sound' && pv && !rideLooks()) {
      const n = document.createElement('div'); n.className = 'shop-note';
      n.textContent = L('A prévia deste veículo ainda não mostra esta peça: ela aparece assim que o modelo estiver pronto. A compra e o salvamento já funcionam.', 'The preview for this vehicle doesn\'t show this part yet: it\'ll appear once the model is ready. Buying and saving already work.');
      listEl.appendChild(n);
    }
    if (S.color) { colorEditor(); return; }
    if (slot === 'cargo' && !options().some(o => !o.free && o.price > 0)) {
      const n = document.createElement('div'); n.className = 'shop-note';
      n.textContent = L(`Por enquanto, só a carga original ou nenhuma carga ${veh === 'sled' ? 'cabem no trenó' : 'cabem na ' + (tx(vehicleById(veh).name) || '').toLowerCase()}.`,
        `For now, only the original cargo or no cargo at all fits in the ${(tx(vehicleById(veh).name) || '').toLowerCase()}.`);
      listEl.appendChild(n);
    }
    miniColors();
    const g = document.createElement('div');
    g.className = 'shop-items' + (slot === 'decal' ? ' wide' : '');
    for (const o of options()) {
      const c = document.createElement('div'); c.className = 'shop-card'; c.dataset.v = String(o.value);
      const fits = fitsNow(o);
      c.innerHTML = `<div class="img load"><img alt=""></div><b>${esc(tx(o.name))}</b><span class="pr"></span>${fits ? '' : `<span class="why">${esc(L(`Não cabe ${bedWhere(draft.pickup.bed)}`, `Doesn't fit ${bedWhere(draft.pickup.bed)}`))}</span>`}`;
      c.title = tx(o.desc) || '';
      if (!fits) c.classList.add('off');
      if (slot === 'sound') {
        const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'listen'; b.textContent = L('▶ Ouvir', '▶ Listen');
        b.addEventListener('click', e => { e.stopPropagation(); listen(o.value); });
        b.addEventListener('mousedown', e => e.preventDefault());
        c.appendChild(b);
      }
      c.addEventListener('click', () => tryOpt(o));
      g.appendChild(c); cardEls.push({ el: c, o });
      thumbForOption(o, c.querySelector('img'));
    }
    listEl.appendChild(g);
    paintCards();
  }
  function paintCards() {
    if (tab !== 'veh') { paintCharCards(); return; }
    const k = keyOf(veh, slot), cur = draft[k][slot], eq = saved[k][slot];
    for (const { el: c, o } of cardEls) {
      c.classList.toggle('sel', o.value === cur);
      const own = ownedOpt(o), pr = c.querySelector('.pr');
      pr.className = 'pr ' + (o.free || !o.price ? 'own' : own ? 'own' : 'buy');
      pr.textContent = o.free || !o.price ? L('Grátis', 'Free') : own ? L('✔ Comprado', '✔ Owned') : money(o.price);
      let badge = c.querySelector('.eq');
      if (o.value === eq) { if (!badge) { badge = document.createElement('span'); badge.className = 'eq'; c.appendChild(badge); } badge.textContent = L('EQUIPADO', 'EQUIPPED'); }
      else if (badge) badge.remove();
    }
  }
  function tryOpt(o) {
    if (!fitsNow(o)) { const b = draft.pickup.bed; toast(() => L(`Não cabe ${bedWhere(b)}. Troque a estrutura para usar esta carga.`, `Doesn't fit ${bedWhere(b)}. Switch the truck bed to use this cargo.`), true); return; }
    const k = keyOf(veh, slot);
    draft[k][slot] = o.value;
    if (slot === 'sound') listen(o.value);                                // experimentar uma buzina = ouvir
    const hadMini = !!listEl.querySelector('.shop-mini'), wantMini = extrasFor(slot, o.value).length > 0;
    if (hadMini !== wantMini) { const top = listEl.scrollTop; renderList(); listEl.scrollTop = top; }
    else paintCards();
    paintAct(); paintCats(); applyPreview(); revealSel();
  }
  /** O cartão em teste fica inteiro à vista: só a lista rola (no celular, um cartão cortado embaixo sobe ao ser tocado). */
  function revealSel() {
    const c = listEl.querySelector('.shop-card.sel'); if (!c) return;
    const lr = listEl.getBoundingClientRect(), cr = c.getBoundingClientRect();
    if (cr.bottom > lr.bottom - 6) listEl.scrollTop += Math.min(cr.bottom - (lr.bottom - 6), cr.top - (lr.top + 6));
    else if (cr.top < lr.top + 6) listEl.scrollTop -= lr.top + 6 - cr.top;
  }
  /** Cores da roda Padrão (aro/centro) ou da Faixa xadrez: grátis, no topo da lista quando a opção está em teste. */
  function miniColors() {
    const sl = slot, k = keyOf(veh, sl), ex = extrasFor(sl, draft[k][sl]);
    if (!ex.length) return;
    const wheel = sl === 'wheel';
    const box = document.createElement('div'); box.className = 'shop-mini';
    box.innerHTML = `<div class="mt">${wheel ? L('Cores da roda Padrão (grátis)', 'Standard wheel colors (free)') : L('Cores da Faixa xadrez (grátis)', 'Checkered Stripe colors (free)')}</div>`;
    const rows = wheel ? [[L('Aro', 'Rim'), 'wheelTire', PAL.wTire], [L('Centro', 'Hub'), 'wheelHub', PAL.wHub]] : [[L('Cor 1', 'Color 1'), 'checkA', PAL.dCheck], [L('Cor 2', 'Color 2'), 'checkB', PAL.dCheck]];
    for (const [label, f, pal] of rows) {
      const row = document.createElement('div'); row.className = 'shop-wrow'; row.innerHTML = `<b>${label}</b>`;
      const input = document.createElement('input'); input.type = 'text'; input.maxLength = 7; input.spellcheck = false; input.placeholder = '#RRGGBB';
      const paint = () => {
        row.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.c === draft[k][f]));
        if (document.activeElement !== input) input.value = String(draft[k][f] || '').toUpperCase();
        input.classList.remove('bad');
      };
      const set = hex => { if (sl !== slot || keyOf(veh, sl) !== k) return; draft[k][f] = hex; paint(); refreshThumb(); paintAct(); paintCats(); applyPreview(); };
      for (const c of pal) {
        const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.style.background = c; b.dataset.c = c; b.title = c.toUpperCase();
        b.addEventListener('click', () => { input.blur(); set(c); });
        row.appendChild(b);
      }
      input.addEventListener('input', () => { const h = normHex(input.value); input.classList.toggle('bad', !h && input.value.replace('#', '').length >= 6); if (h) set(h); });
      input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') input.blur(); });
      input.addEventListener('blur', paint);
      row.appendChild(input); box.appendChild(row); paint();
    }
    listEl.appendChild(box);
    function refreshThumb() {                                             // a miniatura da opção em teste acompanha as cores
      const ce = cardEls.find(x => x.o.value === draft[k][sl]);
      if (ce) thumbForOption(ce.o, ce.el.querySelector('img'));
    }
  }
  /** Pintura / detalhe: cor livre (grátis), "Original" volta à cor de fábrica. */
  function colorEditor() {
    const sl = slot, k = keyOf(veh, sl), S = SLOTS[sl];      // (sl: a categoria DESTE editor; o blur do campo pode vir depois da troca)
    const wrap = document.createElement('div'); wrap.className = 'shop-color';
    wrap.innerHTML = `<div class="shop-cur"><div class="shop-chip"></div><div><div class="shop-desc">${L('Cor escolhida', 'Selected color')}</div><b class="shop-curhex"></b></div></div>
      <div class="shop-sw"></div>
      <div class="shop-hex"><label>${L('Código HEX', 'HEX code')}</label><input type="text" maxlength="7" spellcheck="false" placeholder="#RRGGBB"><button type="button" class="shop-btn">${L('Usar', 'Use')}</button></div>`;
    listEl.appendChild(wrap);
    const sw = wrap.querySelector('.shop-sw'), input = wrap.querySelector('input'), useBtn = wrap.querySelector('.shop-hex .shop-btn'), chip = wrap.querySelector('.shop-chip');
    useBtn.tabIndex = -1;
    const paint = () => {
      const c = draft[k][sl];
      chip.classList.toggle('orig', !c); chip.style.background = c || '';
      wrap.querySelector('.shop-curhex').textContent = c ? c.toUpperCase() : L('Original', 'Original');
      sw.querySelectorAll('button').forEach(b => b.classList.toggle('sel', (b.dataset.c || null) === (c || null)));
      if (document.activeElement !== input) input.value = c ? c.toUpperCase() : '';
      input.classList.remove('bad');
    };
    const set = hex => { if (sl !== slot || keyOf(veh, sl) !== k) return; draft[k][sl] = hex; paint(); paintAct(); paintCats(); applyPreview(); };
    const ob = document.createElement('button'); ob.type = 'button'; ob.tabIndex = -1; ob.className = 'orig'; ob.textContent = 'Orig.'; ob.title = L('Cor original de fábrica', 'Factory color');
    ob.addEventListener('click', () => { input.blur(); set(null); }); sw.appendChild(ob);
    for (const c of PAL[sl === 'detail' ? 'detail' : 'paint']) {
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.style.background = c; b.dataset.c = c; b.title = c.toUpperCase();
      b.addEventListener('click', () => { input.blur(); set(c); });
      sw.appendChild(b);
    }
    const tryHex = live => { const h = normHex(input.value); input.classList.toggle('bad', !h && (!live || input.value.replace('#', '').length >= 6)); if (h) set(h); return !!h; };
    input.addEventListener('input', () => tryHex(true));
    input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { tryHex(false); input.blur(); } });
    input.addEventListener('blur', paint);
    useBtn.addEventListener('click', () => tryHex(false));
    paint();
    void S;
  }

  // ---------------------------------------------------------------- aba Personagem (como antes: cores grátis + bonés)
  function selectChar(c) { revertChar(); ccat = c; renderAll(); listEl.scrollTop = 0; applyPreview(); }
  function revertChar() {
    if (capSel !== capLook.cap) { capSel = capLook.cap; setCapModel(capLook.cap); }
    if (charDirty(CHAR_KEYS)) { Object.assign(cdraft, colors); applyChar(); }
  }
  let capCards = [];
  /** Miniatura do boné i: refeita quando muda qualquer cor do personagem (camisa e pele aparecem nela). */
  const capKey = i => `cap|${i}|${CHAR_KEYS.map(k => cdraft[k]).join()}`;
  function renderChar() {
    headH.textContent = `${L('Personagem', 'Character')} · ${tx(ccat.name)}`;
    const d = document.createElement('div'); d.className = 'shop-desc'; d.textContent = tx(ccat.desc); listEl.appendChild(d);
    capCards = [];
    if (ccat.id === 'caps') {
      const g = document.createElement('div'); g.className = 'shop-items';
      CAP_MODELS.forEach((m, i) => {
        const c = document.createElement('div'); c.className = 'shop-card'; c.title = tx(m.desc);
        c.innerHTML = `<div class="img load"><img alt=""></div><b>${esc(tx(m.name))}</b><span class="pr own">${L('Grátis', 'Free')}</span>`;
        c.addEventListener('click', () => { capSel = i; setCapModel(i); paintCharCards(); paintAct(); revealSel(); });
        g.appendChild(c); capCards.push(c);
        wantThumb(capKey(i), () => snapCap(i), c.querySelector('img'));
      });
      listEl.appendChild(g);
      const lbl = document.createElement('div'); lbl.className = 'shop-desc'; lbl.textContent = L('Cor do boné', 'Cap color'); listEl.appendChild(lbl);
      const sw = document.createElement('div'); sw.className = 'shop-sw';
      for (const c of PAL.cloth) {
        const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.style.background = c; b.dataset.c = c; b.title = c.toUpperCase();
        b.addEventListener('click', () => {
          cdraft.cap = c; applyChar(); paintCharCards(); paintAct();
          capCards.forEach((ce, i) => wantThumb(capKey(i), () => snapCap(i), ce.querySelector('img')));
        });
        sw.appendChild(b);
      }
      listEl.appendChild(sw);
      paintCharCards();
      return;
    }
    const key = ccat.key;
    const wrap = document.createElement('div'); wrap.className = 'shop-color';
    wrap.innerHTML = `<div class="shop-cur"><div class="shop-chip"></div><div><div class="shop-desc">${L('Cor escolhida', 'Selected color')}</div><b class="shop-curhex"></b></div></div>
      <div class="shop-sw"></div>
      <div class="shop-hex"><label>${L('Código HEX', 'HEX code')}</label><input type="text" maxlength="7" spellcheck="false" placeholder="#RRGGBB"><button type="button" class="shop-btn">${L('Usar', 'Use')}</button><button type="button" class="shop-btn ghost">${L('Restaurar padrão', 'Reset to default')}</button></div>`;
    listEl.appendChild(wrap);
    const sw = wrap.querySelector('.shop-sw'), input = wrap.querySelector('input'), [useBtn, resetBtn] = wrap.querySelectorAll('.shop-hex .shop-btn');
    useBtn.tabIndex = -1; resetBtn.tabIndex = -1;
    if (ccat.id === 'skin') resetBtn.remove();
    const paint = () => {
      const c = cdraft[key];
      wrap.querySelector('.shop-chip').style.background = c;
      wrap.querySelector('.shop-curhex').textContent = c.toUpperCase();
      sw.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.c === c));
      if (document.activeElement !== input) input.value = c.toUpperCase();
      input.classList.remove('bad');
    };
    const set = hex => { cdraft[key] = hex; applyChar(); paint(); paintAct(); };
    for (const c of PAL[ccat.pal]) {
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.style.background = c; b.dataset.c = c; b.title = c.toUpperCase();
      b.addEventListener('click', () => { input.blur(); set(c); });
      sw.appendChild(b);
    }
    const tryHex = live => { const h = normHex(input.value); input.classList.toggle('bad', !h && (!live || input.value.replace('#', '').length >= 6)); if (h) set(h); return !!h; };
    input.addEventListener('input', () => tryHex(true));
    input.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { tryHex(false); input.blur(); } });
    input.addEventListener('blur', paint);
    useBtn.addEventListener('click', () => tryHex(false));
    if (ccat.id !== 'skin') resetBtn.addEventListener('click', () => { input.blur(); set(CHAR_DEFAULT[key]); });
    paint();
  }
  function paintCharCards() {
    capCards.forEach((c, i) => {
      c.classList.toggle('sel', i === capSel);
      let badge = c.querySelector('.eq');
      if (i === capLook.cap) { if (!badge) { badge = document.createElement('span'); badge.className = 'eq'; c.appendChild(badge); } badge.textContent = L('EQUIPADO', 'EQUIPPED'); }
      else if (badge) badge.remove();
    });
  }
  function charActState() {
    if (ccat.id === 'caps') {
      const dirty = capSel !== capLook.cap || charDirty(['cap']);
      return { name: L(`Boné ${tx(CAP_MODELS[capSel].name)}`, `${tx(CAP_MODELS[capSel].name)} Cap`), sub: dirty ? L('Grátis. Salve para usar no jogo.', 'Free. Save it to use it in the game.') : L('Salvo: é o que vale no jogo.', 'Saved: this is what you\'ll use in the game.'),
        main: dirty ? L('Salvar', 'Save') : L('✔ Salvo', '✔ Saved'), on: dirty, kind: 'equip', done: !dirty };
    }
    const dirty = charDirty([ccat.key]);
    return { name: `${tx(ccat.name)}: ${cdraft[ccat.key].toUpperCase()}`, sub: dirty ? L(`Grátis. A cor salva é ${colors[ccat.key].toUpperCase()}.`, `Free. The saved color is ${colors[ccat.key].toUpperCase()}.`) : L('Cor salva: é a que vale no jogo.', 'Color saved: this is the one you\'ll see in the game.'),
      main: dirty ? L('Salvar', 'Save') : L('✔ Salvo', '✔ Saved'), on: dirty, kind: 'equip', done: !dirty };
  }
  function charSave() {
    if (ccat.id === 'caps') { const m = CAP_MODELS[capSel]; saveChar(['cap']); equipCap('cap', capSel); paintCharCards(); toast(() => L(`${tx(m.name)}: salvo, já vale no jogo.`, `${tx(m.name)}: saved, it's in the game now.`)); return; }
    const c = ccat; saveChar([c.key]); toast(() => L(`${tx(c.name)}: cor salva, já vale no jogo.`, `${tx(c.name)}: color saved, it's in the game now.`));
  }

  // ---------------------------------------------------------------- seletor de veículo
  function openPicker() {
    toastEl.classList.remove('on'); clearTimeout(toastT);              // (o aviso da compra não fica por cima do seletor)
    pickEl.classList.add('on'); othersOpen = false;
    renderPicker();
  }
  function closePicker() { pickEl.classList.remove('on'); }
  function renderPicker() {
    const mine = knownVehicles();
    const isMine = id => mine.includes(id);
    const order = [];
    for (const v of VEHICLES) if (!v.variantOf) { order.push(v); for (const w of VEHICLES) if (w.variantOf === v.id) order.push(w); }
    pkMine.innerHTML = ''; pkOth.innerHTML = '';
    let nOth = 0;
    for (const v of order) {
      const m = isMine(v.id);
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.dataset.v = v.id;
      b.className = 'pk-card' + (m ? ' mine' : '') + (v.id === veh ? ' cur' : '');
      b.innerHTML = `<span class="img load"><img alt=""></span><b>${esc(tx(v.name))}${v.id === veh ? `<i class="now">${L('AGORA', 'NOW')}</i>` : ''}</b><small>${esc(tx(v.where) || '')}</small>${v.variantOf ? `<i class="tg">${L('VARIANTE DA VAN', 'VAN VARIANT')}</i>` : ''}`;
      b.addEventListener('click', () => { closePicker(); if (v.id !== veh) setVehicle(v.id); });
      (m ? pkMine : pkOth).appendChild(b);
      if (!m) nOth++;
      wantThumb(`pick|${v.id}|${JSON.stringify(saved[keyOf(v.id, 'paint')])}|${JSON.stringify(saved[v.id])}`, () => snapPick(v.id), b.querySelector('img'));
    }
    pkMore.style.display = nOth ? '' : 'none';
    pkMore.innerHTML = `<span>${L(`Outros veículos (${nOth})`, `Other vehicles (${nOth})`)}</span><span>${othersOpen ? L('▾ Recolher', '▾ Hide') : L('▸ Mostrar', '▸ Show')}</span>`;
    pkOthers.classList.toggle('on', othersOpen && nOth > 0);
  }
  $('.v-swap').addEventListener('click', openPicker);
  $('.pk-close').addEventListener('click', closePicker);
  pickEl.addEventListener('click', e => { if (e.target === pickEl) closePicker(); });
  pkMore.addEventListener('click', () => { othersOpen = !othersOpen; renderPicker(); if (othersOpen) setTimeout(() => pkOthers.scrollIntoView({ block: 'nearest' }), 0); });

  // ---------------------------------------------------------------- prévia 3D (o mesmo objeto do jogo)
  let pv = null, running = false, lastT = 0;
  const rideLooks = () => { const r = pv && pv.van._ride; return !!(r && r.setLook); };
  function makePreview() {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    canvasBox.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight('#fff6e0', '#6a8a50', 1.65));
    const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(-5, 10, 7); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;
    scene.add(sun); scene.add(sun.target);
    const fill = new THREE.DirectionalLight('#ffe9cc', 0.55); fill.position.set(6, 4, -6); scene.add(fill);
    // palco (roxo) e, para a lancha, um espelho d'água
    const stageG = new THREE.Group(); scene.add(stageG);
    const base = at(cyl(4.6, 4.8, 0.2, '#3a2f4a', 48), 0, -0.1, 0); base.receiveShadow = true; stageG.add(base);
    const top = at(cyl(4.7, 4.7, 0.05, '#8a55c4', 48), 0, 0.01, 0); top.receiveShadow = true; stageG.add(top);
    const water = new THREE.Group(); scene.add(water); water.visible = false;
    const wbase = at(cyl(5.2, 5.4, 0.3, '#2c3f55', 48), 0, -0.35, 0); water.add(wbase);
    const wtop = new THREE.Mesh(new THREE.CylinderGeometry(5.05, 5.05, 0.06, 48), new THREE.MeshStandardMaterial({ color: '#2f7fa8', roughness: 0.18, metalness: 0.1, transparent: true, opacity: 0.88 }));
    wtop.position.y = -0.05; wtop.receiveShadow = true; water.add(wtop);
    const wring = at(new THREE.Mesh(new THREE.TorusGeometry(5.12, 0.09, 8, 64), new THREE.MeshStandardMaterial({ color: '#d9c7a4', roughness: 0.7 })), 0, -0.02, 0, Math.PI / 2, 0, 0); water.add(wring);
    // o veículo (createVan do jogo, com o motorista na cabine) e o helicóptero do jogo
    // (createVan normal, com o motorista na cabine como no jogo; { look: false } tiraria o motorista. Ela também recebe o visual
    //  salvo a cada gravação, mas o Shop reaplica o que está em teste logo em seguida: applyPreview depois de cada setLook.)
    const van = createVan(scene); van.teleport(0, 0, 0); van.setGhost(true);
    const heli = createHeli(van, {});
    const boat = buildBoat(); boat.visible = false; scene.add(boat);
    boat.traverse(o => { if (o.isMesh && o.name !== 'wake') { o.castShadow = true; } });
    const walker = createWalker(scene); walker.pose(0, 0, 0); walker.show(false);
    // miniaturas: cena separada para peças sozinhas (roda, carga) + alvo de renderização
    const tScene = new THREE.Scene();
    tScene.add(new THREE.HemisphereLight('#fff6e0', '#6a8a50', 1.75));
    const tSun = new THREE.DirectionalLight('#ffffff', 2.3); tSun.position.set(-3, 5, 6); tScene.add(tSun);
    const tFill = new THREE.DirectionalLight('#ffe9cc', 0.6); tFill.position.set(5, 2, -4); tScene.add(tFill);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    const tCam = new THREE.PerspectiveCamera(30, 4 / 3, 0.05, 200);
    pv = { renderer, scene, sun, stageG, water, van, heli, boat, walker, camera, tScene, tCam, t: 0, staged: null, heliOn: false,
      cam: { yaw: 0.78, tilt: 0.32, d: 14, c: new THREE.Vector3(0, 1.2, 0), init: false }, tgt: { yaw: 0.78, tilt: 0.32 }, box: new THREE.Box3(), boxT: 0,
      charAngle: 0.9, holdUntil: 0, drag: null, padT: 0, padB: 0, wm: wheelMaterials(false) };
    const resize = () => {
      const w = Math.max(1, canvasBox.clientWidth), h = Math.max(1, canvasBox.clientHeight);
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    new ResizeObserver(resize).observe(canvasBox); resize();
    // girar com o mouse ou o dedo (arrastar): os veículos ficam no ângulo escolhido; o personagem volta a girar 10 s depois
    const c = renderer.domElement;
    c.style.cursor = 'grab';
    c.addEventListener('contextmenu', e => e.preventDefault());
    c.addEventListener('pointerdown', e => {
      if (e.button !== 0 && e.button !== 2) return;
      pv.drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
      pv.holdUntil = performance.now() + HOLD_MS;
      try { c.setPointerCapture(e.pointerId); } catch (err) { /* ignora */ }
      c.style.cursor = 'grabbing';
    });
    c.addEventListener('pointermove', e => {
      const dr = pv.drag; if (!dr || e.pointerId !== dr.id) return;
      const dx = e.clientX - dr.x, dy = e.clientY - dr.y; dr.x = e.clientX; dr.y = e.clientY;
      if (tab === 'char') pv.charAngle += dx * 0.012;
      else { pv.tgt.yaw += dx * 0.011; pv.tgt.tilt = THREE.MathUtils.clamp(pv.tgt.tilt + dy * 0.006, -0.05, 1.2); pv.cam.yaw += dx * 0.011; }
      pv.holdUntil = performance.now() + HOLD_MS;
    });
    const end = e => { if (pv.drag && e.pointerId === pv.drag.id) { pv.drag = null; c.style.cursor = 'grab'; pv.holdUntil = performance.now() + HOLD_MS; } };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  }
  /** Monta na prévia o veículo `id` com o visual L (ou o personagem: 'char'). */
  function stage(id, L) {
    const char = id === 'char', boat = id === 'boat';
    pv.walker.show(char);
    pv.boat.visible = boat;
    pv.water.visible = boat; pv.stageG.visible = !boat;
    pv.van.object.visible = !char && !boat;
    if (!char && !boat) {
      pv.van.setVehicle(id === 'heli' ? 'van' : id);
      pv.van.setLooks(L);
      // na partida a bicicleta sempre leva a carga do serviço (cartas ou garrafas de leite): a prévia mostra a cesta assim
      // (a Leiteira com as garrafas; as outras com as cartas). A bag da moto anda fechada: na prévia também.
      const bk = L.bike && L.bike.basket === 1;
      pv.van.setCargo(id === 'bike' ? { kind: bk ? 'leite' : 'carta', n: bk ? 4 : 5 } : null);
      heliMode(id === 'heli');
      fixRoot(id);
    } else heliMode(false);
    if (boat) applyBoatLook(pv.boat, L.boat);
    if (char) { pv.stageG.scale.set(2.1 / 4.7, 1, 2.1 / 4.7); pv.stageG.position.set(0, 0, 0); }
    if (pv.staged !== id) pv.boxT = 0;
    pv.staged = id; pv.boxDirty = true;
  }
  function heliMode(on) {
    const h = pv.heli;
    if (on) { if (!h.on) h.toggle(); h.update(0.5, 0); pv.heliOn = true; }
    else if (pv.heliOn) { h.reset(); pv.heliOn = false; }
  }
  /** A prévia fica no palco: sem as ladeiras do bairro do menu. */
  function fixRoot(id) {
    const o = pv.van.object;
    o.position.set(0, id === 'heli' ? HELI_Y + Math.sin(pv.t * 2.6) * 0.08 : 0, 0);
    o.rotation.set(0, 0, 0);
  }
  function applyPreview() {
    if (!pv) { paintWarn(); return; }
    const id = tab === 'char' ? 'char' : veh;
    stage(id, previewLooks());
    paintWarn();
  }
  function paintWarn() {
    let msg = '', short = '';
    if (tab === 'veh' && veh === 'pickup' && !cargoFitsBed(draft.pickup.bed, draft.pickup.cargo)) {
      const nc = cargoFitsBed(draft.pickup.bed, 'orig') ? 'orig' : 'none';
      msg = L(`⚠ A carga “${optName('pickup', 'cargo', draft.pickup.cargo)}” não cabe ${bedWhere(draft.pickup.bed)}. Ao equipar, ela sai (fica “${optName('pickup', 'cargo', nc)}”).`,
        `⚠ The “${optName('pickup', 'cargo', draft.pickup.cargo)}” cargo doesn't fit ${bedWhere(draft.pickup.bed)}. If you equip it, the cargo comes off (it becomes “${optName('pickup', 'cargo', nc)}”).`);
      short = L(`⚠ Esta carga não cabe ${bedWhere(draft.pickup.bed)}.`, `⚠ This cargo doesn't fit ${bedWhere(draft.pickup.bed)}.`);     // (o texto inteiro continua na barra de ação)
    }
    warnEl.textContent = '';
    if (msg) {
      const wl = document.createElement('span'), ws = document.createElement('span');
      wl.className = 'wl'; wl.textContent = msg; ws.className = 'ws'; ws.textContent = short;
      warnEl.append(wl, ws);
    }
    warnEl.classList.toggle('on', !!msg);
  }
  function paintView() {
    const drag = `<small>· ${L('arraste para girar', 'drag to spin')}</small>`;
    if (tab === 'char') { viewLbl.innerHTML = `${L('Seu entregador', 'Your courier')} ${drag}`; return; }
    const V = VIEWS[viewFor(veh, slot)] || VIEWS.front3q;
    viewLbl.innerHTML = `${tx(V.label)} ${drag}`;
  }
  function viewOf(v, s) {
    const V = VIEWS[viewFor(v, s)] || VIEWS.front3q, o = SLOT_VIEW[s] || {};
    return { yaw: o.yaw !== undefined ? o.yaw : V.yaw, tilt: o.tilt !== undefined ? o.tilt : V.tilt };
  }
  /** A câmera vai para o ângulo da categoria (instant: sem animação). */
  function aimSlot(instant) {
    paintView();
    if (!pv || tab !== 'veh') return;
    const t = viewOf(veh, slot);
    pv.tgt.yaw = pv.cam.yaw + angDiff(t.yaw, pv.cam.yaw); pv.tgt.tilt = t.tilt;
    if (instant) { pv.cam.yaw = pv.tgt.yaw; pv.cam.tilt = pv.tgt.tilt; pv.cam.init = false; }
  }
  // caixa do que está visível (sem brilhos aditivos nem planos invisíveis)
  const _b = new THREE.Box3(), _s = new THREE.Vector3();
  function visBox(root, box, skip = null, fallback = true) {
    box.makeEmpty(); root.updateWorldMatrix(true, true);
    (function walk(o) {
      if (!o.visible || (skip && skip(o))) return;
      if ((o.isMesh || o.isInstancedMesh) && o.geometry) {
        const m = o.material, skip = m && (m.blending === THREE.AdditiveBlending || (m.transparent && m.opacity < 0.08) || m.depthWrite === false && m.transparent);
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        const gs = o.geometry.boundingBox.getSize(_s);                     // (pás do rotor: compridas e finas; ficam fora do enquadramento)
        const blade = Math.max(gs.x, gs.y, gs.z) > 5.5 && Math.min(gs.x, gs.y, gs.z) < 0.1 && gs.y < 0.1;
        if (!skip && !blade) { _b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); box.union(_b); }
      }
      for (const ch of o.children) walk(ch);
    })(root);
    if (fallback && box.isEmpty()) box.set(new THREE.Vector3(-2, 0, -1), new THREE.Vector3(2, 2, 1));
    return box;
  }
  /** Miniatura focada na peça: as partes (por nome, nos modelos do jogo) que a categoria troca, vistas de perto, com um pouco do
   *  veículo em volta. re = nome das partes; near = só a do lado da câmera (rodas da carruagem); crop = recorte da caixa inteira
   *  (patins do helicóptero: a faixa de baixo, sem a cauda); skip = partes que ficam fora (o cavalo, na carga da carruagem). */
  const FOCUS = {
    basket: { re: /^basket-\d$/, view: { yaw: 0.5, tilt: 0.42 }, pad: 0.32 },
    bag: { re: /^bitehop-bag/, view: { yaw: Math.PI - 0.62, tilt: 0.34 }, pad: 0.22 },
    runners: { re: /^runners-\d$/, view: { yaw: Math.PI / 2 - 0.42, tilt: 0.26 }, pad: 0.08 },
    cartWheel: { re: /^wheel-\d$/, near: true, view: { yaw: Math.PI / 2 - 0.32, tilt: 0.16 }, pad: 0.18 },
    float: { re: /^float-\d$/, view: { yaw: Math.PI / 2 - 0.62, tilt: -0.1 }, pad: 0.14 },
    skids: { crop: B => { B.max.y = B.min.y + 1.05; B.min.x = Math.max(B.min.x, -2.9); B.max.x = Math.min(B.max.x, 2.9); }, view: { yaw: Math.PI / 2 - 0.62, tilt: -0.04 }, pad: 0.02 },
    cartBody: { skip: o => o.name === 'horse', view: { yaw: Math.PI - 0.8, tilt: 0.42 }, pad: 0.02 },
  };
  const _fb = new THREE.Box3(), _fc = new THREE.Vector3(), _fx = new THREE.Vector3();
  /** Caixa da peça em foco (ou null se o modelo não tem a parte com esse nome). */
  function focusBox(root, F, out) {
    out.makeEmpty();
    if (F.crop || F.skip) { visBox(root, out, F.skip || null); if (F.crop) F.crop(out); }
    else {
      root.updateWorldMatrix(true, true);
      (function walk(o) {
        if (!o.visible) return;
        if (F.re.test(o.name)) {
          visBox(o, _fb, null, false);
          if (!_fb.isEmpty() && !(F.near && _fb.getCenter(_fc).z < 0)) out.union(_fb);
          return;
        }
        for (const ch of o.children) walk(ch);
      })(root);
      if (out.isEmpty()) return null;
    }
    out.getSize(_fx); const p = F.pad * Math.max(_fx.x, _fx.y, _fx.z);
    out.expandByScalar(p);
    return out;
  }
  const stagedRoot = () => (pv.staged === 'boat' ? pv.boat : pv.van.object);
  /** O palco acompanha o tamanho do veículo (a bicicleta não fica perdida num disco do tamanho da van). */
  function sizeStage() {
    const B = pv.box, r = THREE.MathUtils.clamp(0.6 * Math.hypot(B.max.x - B.min.x, B.max.z - B.min.z), 1.7, 4.7);
    pv.stageG.scale.set(r / 4.7, 1, r / 4.7);
    const rw = Math.max(r * 1.15, 3.2) / 5.2; pv.water.scale.set(rw, 1, rw);
    const cx = (B.min.x + B.max.x) / 2, cz = (B.min.z + B.max.z) / 2;          // (o helicóptero tem a cauda comprida: o palco fica sob o conjunto)
    pv.stageG.position.set(cx, 0, cz); pv.water.position.set(cx, 0, cz);
  }
  // enquadramento: distância para a caixa caber inteira, vista de (yaw, tilt); padT/padB = faixas cobertas por cima/embaixo (px)
  const _c = new THREE.Vector3(), _dir = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), _q = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  function fit(box, yaw, tilt, fov, aspect, margin, padFrac) {
    box.getCenter(_c);
    _dir.set(Math.cos(yaw) * Math.cos(tilt), Math.sin(tilt), Math.sin(yaw) * Math.cos(tilt));
    _r.crossVectors(UP, _dir).normalize(); _u.crossVectors(_dir, _r).normalize();
    const tv = Math.tan(THREE.MathUtils.degToRad(fov) / 2) * margin * (1 - padFrac), th = Math.tan(THREE.MathUtils.degToRad(fov) / 2) * aspect * margin;
    let d = 0;
    for (let i = 0; i < 8; i++) {
      _q.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(_c);
      const x = Math.abs(_q.dot(_r)), y = Math.abs(_q.dot(_u)), z = _q.dot(_dir);
      d = Math.max(d, z + x / th, z + y / tv);
    }
    return d;
  }
  function placeCam(cam, c, yaw, tilt, d, shiftFrac) {
    _dir.set(Math.cos(yaw) * Math.cos(tilt), Math.sin(tilt), Math.sin(yaw) * Math.cos(tilt));
    _r.crossVectors(UP, _dir).normalize(); _u.crossVectors(_dir, _r).normalize();
    const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov) / 2);
    const aim = _q.copy(c).addScaledVector(_u, shiftFrac * tv * d);          // (mira um pouco acima: o objeto desce para o espaço livre)
    cam.position.copy(c).addScaledVector(_dir, d);
    cam.up.set(0, 1, 0); cam.lookAt(aim);
  }
  function measurePads() {
    const pr = canvasBox.getBoundingClientRect();
    let top = 0;
    if (tab === 'veh') { const vr = $('.shop-veh').getBoundingClientRect(); if (vr.height && vr.bottom > pr.top && vr.top < pr.top + pr.height * 0.5 && vr.right > pr.left + 8 && vr.left < pr.right - 8) top = vr.bottom - pr.top + 4; }
    let bot = viewLbl.offsetHeight + 12;
    if (warnEl.classList.contains('on')) bot = pr.bottom - warnEl.getBoundingClientRect().top + 6;
    pv.padT = Math.max(0, top); pv.padB = Math.max(0, bot);
  }
  function updatePreview(dt) {
    pv.t += dt;
    const cam = pv.camera;
    if (tab === 'char') {
      if (performance.now() >= pv.holdUntil) pv.charAngle += dt * 0.55;
      const a = pv.charAngle, capV = ccat.id === 'caps';
      const low = canvasBox.clientHeight < 380 ? 1.3 : 1;                // (prévia baixa do celular: um pouco mais longe, a cabeça/o corpo cabem)
      const d = (capV ? Math.max(3.4, 3.5 / cam.aspect) : Math.max(6.4, 5.2 / cam.aspect)) * low, hgt = capV ? 1.6 : 2.0, ty = capV ? 1.75 : 1.15;
      cam.position.set(Math.cos(a) * d, hgt + ty - 1, Math.sin(a) * d); cam.lookAt(0, ty, 0);
      pv.walker.update(dt, { x: 0, z: 0 }, 'car', [], { x: 1e6, z: 1e6 });
      return;
    }
    // animação parada do veículo (molas, piloto, cavalo, rotor, oscilação da van lunar, torre de caixas…)
    if (pv.staged === 'heli') { pv.heli.update(dt, 0); fixRoot('heli'); }
    else if (pv.staged !== 'boat') { pv.van.settle(dt); fixRoot(pv.staged); }
    pv.van.swayDemo(pv.t);
    if (pv.staged === 'boat') { pv.boat.position.y = Math.sin(pv.t * 1.6) * 0.04; pv.boat.rotation.set(Math.sin(pv.t * 1.1) * 0.025, 0, Math.sin(pv.t * 1.4 + 1) * 0.02); }
    // caixa do que está à vista (refeita logo depois de montar e de novo um pouco depois)
    pv.boxT += dt;
    if (pv.boxDirty || (pv.boxT > 0.35 && pv.boxT - dt <= 0.35)) { visBox(stagedRoot(), pv.box); pv.boxDirty = false; sizeStage(); }
    measurePads();
    const H = Math.max(1, canvasBox.clientHeight), padFrac = Math.min(0.5, (pv.padT + pv.padB) / H), shift = (pv.padT - pv.padB) / H;
    const k = 1 - Math.exp(-dt * 7), C = pv.cam;
    const sway = pv.drag || performance.now() < pv.holdUntil ? 0 : Math.sin(pv.t * 0.45) * 0.07;
    C.yaw += angDiff(pv.tgt.yaw + sway, C.yaw) * k; C.tilt += (pv.tgt.tilt - C.tilt) * k;
    const d = fit(pv.box, C.yaw, C.tilt, cam.fov, cam.aspect, H < 300 ? 0.98 : 0.8, padFrac);
    pv.box.getCenter(_c);
    if (!C.init) { C.d = d; C.c.copy(_c); C.init = true; }
    else { C.d += (d - C.d) * k; C.c.lerp(_c, k); }
    placeCam(cam, C.c, C.yaw, C.tilt, C.d, shift);
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000)); lastT = now;
    step(dt);
    requestAnimationFrame(frame);
  }
  function step(dt) {
    if (!pv) return;
    pumpThumbs(14);
    updatePreview(dt);
    pv.renderer.render(pv.scene, pv.camera);
  }

  // ---------------------------------------------------------------- miniaturas (renderizadas uma vez, em fila, poucas por quadro)
  const TW = 256, TH = 192;
  const thumbs = new Map(), waiting = new Map();
  let restage = false;
  function wantThumb(key, job, img) {
    if (!key.startsWith('cap|')) key = getLang() + '|' + key;            // (textos pintados: placas, etiquetas, estampas — uma miniatura por idioma)
    const box = img.parentElement;
    if (thumbs.has(key)) { img.src = thumbs.get(key); box.classList.remove('load'); return; }
    img.removeAttribute('src'); box.classList.add('load');
    let w = waiting.get(key); if (!w) { w = { job, imgs: new Set() }; waiting.set(key, w); }
    w.imgs.add(img);
  }
  function pumpThumbs(budget) {
    if (!waiting.size || !pv) return;
    const t0 = performance.now();
    let n = 0;
    for (const [key, w] of [...waiting]) {
      if (n && performance.now() - t0 > budget) break;
      waiting.delete(key);
      if (![...w.imgs].some(i => i.isConnected)) continue;                // (cartão já saiu da tela)
      let url = null;
      try { url = w.job(); } catch (e) { console.error(e); }
      if (!url) continue;
      thumbs.set(key, url);
      for (const img of w.imgs) { img.src = url; if (img.parentElement) img.parentElement.classList.remove('load'); }
      n++;
    }
    if (restage) { restage = false; if (tab === 'char') setCapModel(capSel); applyPreview(); }
  }
  /** Renderiza a cena com a câmera num quadro 256 × 192 e devolve a imagem (PNG). */
  const rts = new Map();                                                  // (um alvo por tamanho de miniatura)
  function snap(scene, cam, W = TW, H = TH) {
    const r = pv.renderer;
    let T = rts.get(W + 'x' + H);
    if (!T) {
      const rt = new THREE.WebGLRenderTarget(W, H, { samples: 4 }); rt.texture.colorSpace = THREE.SRGBColorSpace;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      T = { rt, pix: new Uint8Array(W * H * 4), c }; rts.set(W + 'x' + H, T);
    }
    const pix = T.pix;
    r.setRenderTarget(T.rt); r.setClearColor(0x000000, 0); r.clear(); r.render(scene, cam);
    r.readRenderTargetPixels(T.rt, 0, 0, W, H, pix); r.setRenderTarget(null);
    const g = T.c.getContext('2d'), img = g.createImageData(W, H), D = img.data;
    for (let y = 0; y < H; y++) {
      const src = (H - 1 - y) * W * 4, dst = y * W * 4;
      for (let x = 0; x < W * 4; x += 4) {
        const a = pix[src + x + 3], k = a ? 255 / a : 0;                   // (bordas suavizadas: tira o pré-multiplicado)
        D[dst + x] = Math.min(255, pix[src + x] * k); D[dst + x + 1] = Math.min(255, pix[src + x + 1] * k); D[dst + x + 2] = Math.min(255, pix[src + x + 2] * k); D[dst + x + 3] = a;
      }
    }
    g.putImageData(img, 0, 0);
    return T.c.toDataURL('image/png');
  }
  const canvasUrl = c => c.toDataURL('image/png');
  /** Peça sozinha (roda, carga) na cena das miniaturas, vista de (yaw, tilt). */
  function snapAlone(obj, yaw, tilt, margin = 0.86) {
    const s = pv.tScene; s.add(obj);
    visBox(obj, pv.box2 || (pv.box2 = new THREE.Box3()));
    const d = fit(pv.box2, yaw, tilt, pv.tCam.fov, TW / TH, margin, 0);
    placeCam(pv.tCam, pv.box2.getCenter(new THREE.Vector3()), yaw, tilt, d, 0);
    const url = snap(s, pv.tCam); s.remove(obj);
    return url;
  }
  /** O veículo atual com a opção aplicada, visto do ângulo da categoria (palco escondido). */
  function snapVehicle(id, L, view, margin = 0.92, W = TW, H = TH, noRider = false, focus = null) {
    stage(id, L); restage = true;
    const hid = [];                                                       // (peças: o veículo sem o piloto, a peça aparece melhor)
    if (noRider) pv.van.object.traverse(o => { if (o.name === 'ride-rider' && o.visible) { o.visible = false; hid.push(o); } });
    if (id === 'heli') pv.heli.update(0.5, 0);
    fixRoot(id);
    const wasS = pv.stageG.visible, wasW = pv.water.visible; pv.stageG.visible = false; pv.water.visible = false;
    if (id === 'hover') { const sh = pv.van.object.getObjectByName('hover-shadow'); if (sh) sh.visible = true; }
    const B3 = pv.box3 || (pv.box3 = new THREE.Box3());
    const box = (focus && focusBox(stagedRoot(), focus, B3)) || visBox(stagedRoot(), B3);
    if (focus && focus.view) view = focus.view;
    pv.tCam.aspect = W / H; pv.tCam.updateProjectionMatrix();
    const d = fit(box, view.yaw, view.tilt, pv.tCam.fov, W / H, margin, 0);
    placeCam(pv.tCam, box.getCenter(new THREE.Vector3()), view.yaw, view.tilt, d, 0);
    const url = snap(pv.scene, pv.tCam, W, H);
    pv.tCam.aspect = TW / TH; pv.tCam.updateProjectionMatrix();
    pv.stageG.visible = wasS; pv.water.visible = wasW;
    for (const o of hid) o.visible = true;
    return url;
  }
  function lookWith(v, s, val) { const L = previewLooks(), k = keyOf(v, s); L[k][s] = val; if (v === 'pickup' && !cargoFitsBed(L.pickup.bed, L.pickup.cargo)) L.pickup.cargo = 'none'; return L; }
  /** Miniatura de uma opção da categoria atual. */
  function thumbForOption(o, img) {
    const v = veh, s = slot, k = keyOf(v, s), base = previewLooks()[k];
    const colorsSig = `${base.paint}|${base.detail}`;
    if (s === 'sound') { img.parentElement.innerHTML = SOUND_ICON[o.value === 'orig' ? 'orig' : o.value] || SOUND_ICON.orig; return; }
    if (s === 'plate') {
      if (!o.value) { img.parentElement.classList.remove('load'); img.parentElement.innerHTML = NO_PLATE; return; }
      img.parentElement.classList.add('plate');
      wantThumb(`plate|${o.value}|${PLATE_STYLE[v] || 'metal'}`, () => canvasUrl(plateCanvas(o.value, PLATE_STYLE[v] || 'metal')), img);
      return;
    }
    if (s === 'wheel') {
      const tire = o.value === 0 ? draft.van.wheelTire : '', hub = o.value === 0 ? draft.van.wheelHub : '';
      wantThumb(`wheel|${o.value}|${tire}|${hub}`, () => {
        pv.wm.tire.color.set(tire || WHEEL_DEFAULT.tire); pv.wm.hub.color.set(hub || WHEEL_DEFAULT.hub);
        const w = buildWheel(o.value, pv.wm); w.rotation.y = -0.5;
        return snapAlone(w, Math.PI / 2 - 0.5, 0.18, 0.8);
      }, img);
      return;
    }
    if (s === 'decal' && v !== 'boat') {
      const L = draft.van, checks = { a: L.checkA || DECAL_CHECK_DEFAULT.a, b: L.checkB || DECAL_CHECK_DEFAULT.b };
      wantThumb(`decal${DECAL_THUMB_ZOOM}|${o.value}|${colorsSig}|${o.value === CHECK ? checks.a + checks.b : ''}`, () => canvasUrl(decalSheet(o.value, 1, 420, { paint: base.paint || VAN_PAINT_DEFAULT, detail: base.detail || VAN_DETAIL_DEFAULT, checks, zoom: DECAL_THUMB_ZOOM })), img);
      return;
    }
    if (s === 'cargo' && typeof o.value === 'number') {                     // carga sozinha (a mini van usa a pintura do veículo)
      wantThumb(`cargo|${o.value}|${colorsSig}`, () => {
        const P = paintMaterial(base.paint || VAN_PAINT_DEFAULT), D = detailMaterial(base.detail || VAN_DETAIL_DEFAULT);
        const g = new THREE.Group(), r = buildRack(o.value, { paint: P, detail: D }); r.position.set(0.85, -2.47, 0); g.add(r);
        return snapAlone(g, 0.8, 0.5, 0.86);
      }, img);
      return;
    }
    if (s === 'decal' && v === 'boat') {                                    // lancha: o casco de lado, largo (como a lateral da van)
      const L = lookWith(v, s, o.value);
      wantThumb(`bdecal|${o.value}|${JSON.stringify(L.boat)}`, () => (tab === 'veh' && veh === 'boat' ? snapVehicle('boat', L, { yaw: Math.PI / 2 - 0.06, tilt: 0.07 }, 0.97, 384, 176) : null), img);
      return;
    }
    // o próprio veículo com a opção aplicada (nas peças exclusivas, de perto: a peça e um pouco do veículo em volta)
    const L = lookWith(v, s, o.value), vw = viewOf(v, s);
    const extraSig = s === 'decal' && o.value === CHECK ? `${L.boat.checkA}${L.boat.checkB}` : '';
    const focus = FOCUS[s] || (v === 'cart' && s === 'cargo' ? FOCUS.cartBody : null);
    wantThumb(`veh|${v}|${s}|${o.value}|${JSON.stringify(L[keyOf(v, 'paint')])}|${JSON.stringify(L[v])}|${extraSig}|${rideLooks() ? 1 : 0}`, () => {
      if (tab !== 'veh' || veh !== v) return null;
      return snapVehicle(v, L, vw.tilt < 0.1 ? { yaw: vw.yaw, tilt: 0.12 } : vw, focus ? 0.94 : RIDES.includes(v) ? 1 : 0.92, TW, TH, RIDES.includes(v), focus);
    }, img);
  }
  function snapPick(id) {
    const L = clone(saved);
    return snapVehicle(id, L, { yaw: 0.72, tilt: 0.3 }, 0.94);
  }
  function snapCap(i) {
    if (tab !== 'char') return null;
    stage('char', previewLooks()); restage = true;
    setCapModel(i);
    pv.walker.update(0.016, { x: 0, z: 0 }, 'car', [], { x: 1e6, z: 1e6 });
    const st = pv.stageG.visible; pv.stageG.visible = false;
    const head = new THREE.Box3(new THREE.Vector3(-0.42, 1.25, -0.42), new THREE.Vector3(0.42, 2.12, 0.42));
    const d = fit(head, 0.62, 0.22, pv.tCam.fov, TW / TH, 0.86, 0);
    placeCam(pv.tCam, head.getCenter(new THREE.Vector3()), 0.62, 0.22, d, 0);
    const url = snap(pv.scene, pv.tCam);
    pv.stageG.visible = st;
    return url;
  }

  // ---------------------------------------------------------------- teclado (setas: categorias ↑↓, itens ←→)
  addEventListener('keydown', e => {
    if (!isOpen() || (e.target && e.target.tagName === 'INPUT')) return;
    if (e.code === 'Escape' && pickEl.classList.contains('on')) { e.preventDefault(); closePicker(); return; }
    if (pickEl.classList.contains('on')) return;
    if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
      const dir = e.code === 'ArrowDown' ? 1 : -1;
      if (tab === 'char') { const i = CHAR_CATS.indexOf(ccat) + dir; if (i >= 0 && i < CHAR_CATS.length) selectChar(CHAR_CATS[i]); }
      else { const L = slotsFor(veh), i = L.indexOf(slot) + dir; if (i >= 0 && i < L.length) selectSlot(L[i]); }
    } else if ((e.code === 'ArrowLeft' || e.code === 'ArrowRight') && tab === 'veh' && !SLOTS[slot].color) {
      const L = options().filter(fitsNow), i = L.findIndex(o => o.value === curVal()) + (e.code === 'ArrowRight' ? 1 : -1);
      if (i >= 0 && i < L.length) tryOpt(L[i]);
    }
  });

  function close() {
    closePicker();
    revertChar();
    draft = clone(saved);                                                  // sair sem comprar/equipar: volta ao visual salvo
    el.classList.remove('on'); running = false; document.body.classList.remove('shop-open');
    if (document.activeElement && el.contains(document.activeElement)) document.activeElement.blur();
  }

  // ---------------------------------------------------------------- troca de idioma ao vivo: mesmo estado, mesma rolagem
  onLang(() => {
    localizeDom(el);
    if (!isOpen()) return;
    const top = listEl.scrollTop, left = catsEl.scrollLeft, pk = pickEl.classList.contains('on');
    renderAll();
    listEl.scrollTop = top; catsEl.scrollLeft = left;
    if (pk) renderPicker();
    paintWarn();
    if (toastEl.classList.contains('on') && toastMsg) toastEl.textContent = tx(toastMsg);
  });

  renderAll();
  return {
    open() {
      saved = getLooks(); draft = clone(saved);
      tab = 'veh'; el.classList.remove('char'); veh = validVeh(lastVehicle()); slot = firstItemSlot(veh);
      capSel = capLook.cap;
      el.classList.add('on'); document.body.classList.add('shop-open');
      if (!pv) makePreview();
      applyPreview();
      renderAll(); listEl.scrollTop = 0; catsEl.scrollLeft = 0; centerCat();
      aimSlot(true);
      if (!running) { running = true; lastT = performance.now(); requestAnimationFrame(frame); }
    },
    close,
    /** Voltar: fecha só o seletor de veículo, se estiver aberto (true = consumiu o Voltar). */
    back() { if (pickEl.classList.contains('on')) { closePicker(); return true; } return false; },
    get isOpen() { return isOpen(); },
    get colors() { return { ...colors }; },
    // ---- testes ----
    /** Estado atual: aba, veículo, categoria, valor em teste e salvo, botão de ação, saldo. */
    get _state() {
      const st = actState(), k = tab === 'veh' ? keyOf(veh, slot) : null;
      return { tab, veh, slot: tab === 'veh' ? slot : ccat.id, tried: k ? draft[k][slot] : null, saved: k ? saved[k][slot] : null, action: st.main, actionOn: !!st.on && !busy, sub: st.sub,
        wallet: jobs.wallet, picker: pickEl.classList.contains('on'), others: othersOpen, warn: warnEl.classList.contains('on') ? (warnEl.querySelector('.wl') || warnEl).textContent : '', cats: tab === 'veh' ? slotsFor(veh) : CHAR_CATS.map(c => c.id),
        options: tab === 'veh' && !SLOTS[slot].color ? options().map(o => ({ value: o.value, name: tx(o.name), price: o.price, owned: ownedOpt(o), fits: fitsNow(o) })) : [], pending: waiting.size };
    },
    _tab: setTab,
    _veh: setVehicle,
    _slot: selectSlot,
    /** Experimenta a opção de valor v na categoria atual (como tocar no cartão). */
    _try(v) { const o = options().find(x => x.value === v); if (o) tryOpt(o); return !!o; },
    _act: doAct,
    _picker(on) { if (on) openPicker(); else closePicker(); },
    _others(on) { othersOpen = !!on; renderPicker(); },
    /** Avança a prévia n quadros (o laço do navegador pode estar parado nos testes). */
    _frame(n = 1, dt = 1 / 30) { for (let i = 0; i < n; i++) step(dt); },
    _char(id) { setTab('char'); const c = CHAR_CATS.find(x => x.id === id); if (c) selectChar(c); },
    _cap(i) { capSel = i; setCapModel(i); paintCharCards(); paintAct(); revealSel(); },
    get _draft() { return clone(draft); },
    /** Testes: simula a tabela de encaixe da caminhonete ({ 0: [...], 1: [...], 2: [...] }); a de verdade vem de models/cargoFit.js. */
    _fitTest(pk) {
      for (const bd of [0, 1, 2]) CARGO_FIT.pickup[bd] = ((pk && pk[bd]) || []).slice();
      for (let n = 1; n <= 16; n++) {
        const it = itemById('cargo:' + n); if (!it) continue;
        const on = [0, 1, 2].some(bd => CARGO_FIT.pickup[bd].includes(n)), i = it.fits.indexOf('pickup');
        if (on && i < 0) it.fits.push('pickup'); else if (!on && i >= 0) it.fits.splice(i, 1);
      }
      if (isOpen()) renderAll();
    },
    get _preview() { return pv; },
    /** (compatibilidade) categorias antigas: wheels/rack/paint/decals → Van; caps/shirt/… → Personagem. */
    _select(id) {
      const m = { wheels: 'wheel', rack: 'cargo', paint: 'paint', decals: 'decal' }[id];
      if (m) { setTab('veh'); if (veh !== 'van') setVehicle('van'); selectSlot(m); } else this._char(id);
    },
  };
}
