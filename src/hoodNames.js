// Nomes dos 24 bairros em inglês (adaptação; glossário em docs/I18N_GLOSSARIO.md) e o título "BAIRRO N" / "NEIGHBORHOOD N".
// O português continua onde sempre esteve (levelSelect.js: "Bairro Raízes"…; missions.js: LEVEL_NAMES "Raízes"…).
// Índice = bairro − 1 (o 10, Veneza, é o "NÍVEL 10" / "LEVEL 10"). Usado pela seleção do Livre e pelo mapa da Carreira.
import { L } from './i18n.js';

export const HOOD_EN = ['Roots', 'Horizons', 'Steadfast', 'Byways', 'Craft', 'Lookout', 'Altitude', 'Apex', 'Terraces', 'Venice',
  'Crossing', 'Railside', 'The Hill', 'Flow', 'Harvest', 'Snowdrift', 'Gardens', 'Modernist', 'Half-Light', 'The Moon',
  "Workers' Row", 'Grove', 'The Falls', 'Medieval Quarter'];

/** "BAIRRO 3" / "NEIGHBORHOOD 3" (o 10: "NÍVEL 10" / "LEVEL 10"), em maiúsculas, no idioma atual. */
export const hoodTitle = i => (i === 9 ? L('NÍVEL ', 'LEVEL ') : L('BAIRRO ', 'NEIGHBORHOOD ')) + (i + 1);
/** "Bairro 3" / "Neighborhood 3" (o 10: "Nível 10" / "Level 10"), no idioma atual. */
export const hoodLabel = i => (i === 9 ? L('Nível ', 'Level ') : L('Bairro ', 'Neighborhood ')) + (i + 1);
