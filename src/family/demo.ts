import type { Kant } from '../engine/model.ts';
import { LEEG_PROFIEL, type Familie, type Familielid } from './model.ts';
import { kenmerkenVan, type Uiterlijk } from './uiterlijk.ts';

/** Verzonnen demofamilie. Hier komen nooit echte namen te staan. */
const lid = (naam: string, kant: Kant | null, uiterlijk: Uiterlijk): Familielid => ({
  id: naam.toLowerCase().replace(/^de /, ''),
  naam,
  kant,
  // Kenmerken komen uit de avatar, zodat ze altijd kloppen met wat je ziet.
  kenmerken: kenmerkenVan(uiterlijk),
  doetMee: true,
  magDader: kant !== null,
  magSlachtoffer: kant !== null,
  uiterlijk,
  ...LEEG_PROFIEL,
});

export const DEMOFAMILIE: Familie = {
  kanten: { A: 'de familie Kwast', B: 'de familie Pannekoek' },
  leden: [
    lid('Barend', 'A', { huid: '#e6aa86', haar: '#f4f1ea', kapsel: 'kaal', hoofd: 'breed', wenkbrauwen: 'borstel', ogen: 'punt', neus: 'knobbel', mond: 'lach', baard: 'vol', blos: true, scheef: -3, kleding: 'piloot', kleur: '#2f4668', hoed: 'kapitein', achtergrond: '#dba53f' }),
    lid('Balthasar', 'A', { huid: '#5c3a29', haar: '#2a222c', kapsel: 'millimeter', hoofd: 'vierkant', wenkbrauwen: 'dik', ogen: 'open', neus: 'breed', mond: 'tanden', baard: 'baard', scheef: 2, kleding: 'kok', kleur: '#f7f5ee', hoed: 'koksmuts', hoedkleur: '#f7f5ee', achtergrond: '#bd5b45' }),
    lid('Cokkie', 'A', { huid: '#f7d3bb', haar: '#d4708f', kapsel: 'langekrullen', hoofd: 'rond', wenkbrauwen: 'boog', ogen: 'open', neus: 'wip', mond: 'lippen', bril: 'kat', kleding: 'bloemetjes', kleur: '#f0cf5a', oorbel: '#d9a441', extra: 'moedervlek', achtergrond: '#3f8784' }),
    lid('Siep', 'A', { huid: '#edb68f', haar: '#d98441', kapsel: 'stekels', hoofd: 'smal', wenkbrauwen: 'bezorgd', ogen: 'groot', neus: 'lang', mond: 'spleetje', sproeten: true, scheef: 4, kleding: 'tuinbroek', kleur: '#5f8fb0', versiering: 'zonnebril', versieringkleur: '#34303a', extra: 'pleister', achtergrond: '#35507a' }),
    lid('Truida', 'A', { huid: '#d7a077', haar: '#b5aea4', kapsel: 'tweevlechten', hoofd: 'peer', wenkbrauwen: 'dun', ogen: 'punt', neus: 'dop', mond: 'lach', bril: 'recht', blos: true, scheef: 3, kleding: 'ruit', kleur: '#7f9a55', hoed: 'strohoed', achtergrond: '#7c6497' }),
    lid('Hilde', 'B', { huid: '#a4653f', haar: '#d8d3cc', kapsel: 'knot', hoofd: 'hart', wenkbrauwen: 'boog', ogen: 'open', neus: 'breed', mond: 'recht', bril: 'lees', kleding: 'vest', kleur: '#3f7d78', ketting: '#f4f1ea', kettingvorm: 'parels', achtergrond: '#d79a96' }),
    lid('Hendrika', 'B', { huid: '#f7d3bb', haar: '#2a222c', kapsel: 'pony', hoofd: 'lang', wenkbrauwen: 'boos', ogen: 'zwaar', neus: 'spits', mond: 'klein', scheef: -3, kleding: 'coltrui', kleur: '#34303a', oorbel: '#b9503f', achtergrond: '#eddcb4' }),
    lid('Door', 'B', { huid: '#7d4f35', haar: '#2a222c', kapsel: 'afro', hoofd: 'ovaal', wenkbrauwen: 'boog', ogen: 'zwaar', neus: 'breed', mond: 'lippen', kleding: 'jasje', kleur: '#8c2f45', oorbel: '#d9a441', extra: 'roos', achtergrond: '#8f9c62' }),
    lid('Gijsbert', 'B', { huid: '#e3b08d', haar: '#7a4527', kapsel: 'kort', hoofd: 'hoekig', wenkbrauwen: 'recht', ogen: 'smal', neus: 'haak', mond: 'recht', baard: 'walrus', kleding: 'politie', kleur: '#2f4668', hoed: 'politie', hoedkleur: '#2f4668', achtergrond: '#b4c3cc' }),
    lid('Floor', 'B', { huid: '#c98a5f', haar: '#2a222c', kapsel: 'vlecht', hoofd: 'hart', wenkbrauwen: 'dik', ogen: 'amandel', oogkleur: '#6d4a35', neus: 'klein', mond: 'grijns', scheef: -4, kleding: 'brandweer', kleur: '#45405a', hoed: 'helm', hoedkleur: '#b9503f', achtergrond: '#a9784f' }),
  ],
  gasten: [
    lid('de postbode', null, { huid: '#c98a5f', haar: '#2a222c', kapsel: 'kort', hoofd: 'lang', wenkbrauwen: 'dik', ogen: 'punt', neus: 'recht', mond: 'lach', baard: 'snorretje', rugzak: true, kleding: 'polo', kleur: '#35507a', hoed: 'pet', hoedkleur: '#35507a', achtergrond: '#d98441' }),
    lid('de buurvrouw', null, { huid: '#f1c4a6', haar: '#ecd9a0', kapsel: 'tweeknotjes', hoofd: 'breed', wenkbrauwen: 'boog', ogen: 'groot', neus: 'wip', mond: 'duckface', blos: true, scheef: 2, kleding: 'badjas', kleur: '#7c6497', oorbel: '#3f8784', achtergrond: '#a5cdb5' }),
    lid('de schipper', null, { huid: '#edb68f', haar: '#8d8690', kapsel: 'slordig', hoofd: 'hoekig', wenkbrauwen: 'bezorgd', ogen: 'slaperig', neus: 'dop', mond: 'scheef', baard: 'baard', kleding: 'regenjas', kleur: '#f0cf5a', hoed: 'zuidwester', hoedkleur: '#f0cf5a', achtergrond: '#7db3c8' }),
    lid('de taartbezorger', null, { huid: '#a4653f', haar: '#2a222c', kapsel: 'dreads', hoofd: 'rond', wenkbrauwen: 'dun', ogen: 'open', neus: 'breed', mond: 'tong', scheef: -3, kleding: 'hoodie', kleur: '#d79a96', hoed: 'fietshelm', hoedkleur: '#a5cdb5', achtergrond: '#5a5168' }),
    lid('de duiker', null, { huid: '#d7a077', haar: '#4a3a36', kapsel: 'kort', hoofd: 'ovaal', wenkbrauwen: 'recht', ogen: 'open', neus: 'rechtrond', mond: 'grijns', bril: 'duikbril', scheef: 3, kleding: 'duikpak', kleur: '#d98441', hoed: 'duikkap', hoedkleur: '#34303a', extra: 'snorkel', achtergrond: '#c9d06a' }),
  ],
  huisdieren: ([['kip', 'Krijsje'], ['geit', 'Mopper'], ['hamster', 'Bolle'], ['varken', 'Truffel'], ['goudvis', 'Kapitein'], ['kat', 'Vlek'], ['alpaca', 'Wolletje'], ['uil', 'Wakker']] as const).map(([soort, naam], i) => ({ id: `d-${i}`, soort, naam })),
  voorwerpen: [],
  feesten: [],
  locaties: [],
};
