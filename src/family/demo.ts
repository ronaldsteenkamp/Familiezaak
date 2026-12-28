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
    lid('Barend', 'A', { huid: '#e6aa86', haar: '#ddd6c8', kapsel: 'kaal', hoofd: 'breed', wenkbrauwen: 'dik', ogen: 'punt', neus: 'dop', mond: 'lach', baard: 'vol', blos: true, scheef: -3, kleding: 'trui', kleur: '#2f4668', hoed: 'kapitein', achtergrond: '#dba53f' }),
    lid('Balthasar', 'A', { huid: '#7d4f35', haar: '#2a222c', kapsel: 'kort', hoofd: 'hoekig', wenkbrauwen: 'dik', ogen: 'smal', neus: 'breed', mond: 'grijns', baard: 'baard', scheef: 2, kleding: 'streep', kleur: '#b0483a', achtergrond: '#eddcb4' }),
    lid('Cokkie', 'A', { huid: '#f1c4a6', haar: '#bf5530', kapsel: 'krullen', hoofd: 'rond', wenkbrauwen: 'boog', ogen: 'open', neus: 'klein', mond: 'lippen', bril: 'kat', sproeten: true, kleding: 'jurk', kleur: '#d9a441', oorbel: '#e2bd62', achtergrond: '#3f8784' }),
    lid('Siep', 'A', { huid: '#edb68f', haar: '#dcb765', kapsel: 'kuif', hoofd: 'lang', wenkbrauwen: 'dik', ogen: 'open', neus: 'recht', mond: 'grijns', sproeten: true, scheef: 4, kleding: 'streep', kleur: '#34507a', achtergrond: '#bd5b45' }),
    lid('Truida', 'A', { huid: '#eab999', haar: '#cfc8c0', kapsel: 'krullen', hoofd: 'breed', wenkbrauwen: 'dun', ogen: 'open', neus: 'klein', mond: 'lach', bril: 'recht', blos: true, scheef: 3, kleding: 'vest', kleur: '#7f9a55', hoed: 'strohoed', achtergrond: '#7c6497' }),
    lid('Hilde', 'B', { huid: '#efc0a2', haar: '#d8d3cc', kapsel: 'knot', hoofd: 'hart', wenkbrauwen: 'dun', ogen: 'open', neus: 'spits', mond: 'lach', bril: 'rond', blos: true, kleding: 'vest', kleur: '#3f7d78', achtergrond: '#d79a96' }),
    lid('Hendrika', 'B', { huid: '#edbb98', haar: '#7a4527', kapsel: 'lang', hoofd: 'lang', wenkbrauwen: 'boog', ogen: 'zwaar', neus: 'recht', mond: 'klein', scheef: -3, kleding: 'jurk', kleur: '#e6d3ad', oorbel: '#b9503f', achtergrond: '#35507a' }),
    lid('Door', 'B', { huid: '#a4653f', haar: '#33293a', kapsel: 'bob', hoofd: 'rond', wenkbrauwen: 'boog', ogen: 'zwaar', neus: 'breed', mond: 'lippen', blos: true, kleding: 'jurk', kleur: '#b6503d', oorbel: '#ecd9a8', achtergrond: '#8f9c62' }),
    lid('Gijsbert', 'B', { huid: '#e3b08d', haar: '#5d3a28', kapsel: 'scheiding', hoofd: 'hoekig', wenkbrauwen: 'dun', ogen: 'punt', neus: 'spits', mond: 'recht', baard: 'baard', scheef: -2, kleding: 'jasje', kleur: '#45405a', achtergrond: '#b4c3cc' }),
    lid('Floor', 'B', { huid: '#cf9268', haar: '#2a222c', kapsel: 'staart', hoofd: 'hart', wenkbrauwen: 'dik', ogen: 'open', neus: 'klein', mond: 'grijns', scheef: -4, kleding: 'trui', kleur: '#d9a441', hoed: 'pet', hoedkleur: '#b9503f', achtergrond: '#a9784f' }),
  ],
  gasten: [
    lid('de postbode', null, { huid: '#e6aa86', haar: '#6b3f2a', kapsel: 'kort', hoofd: 'lang', wenkbrauwen: 'dik', ogen: 'punt', neus: 'recht', mond: 'recht', baard: 'snor', kleding: 'jasje', kleur: '#34507a', hoed: 'pet', hoedkleur: '#34507a', achtergrond: '#d98441' }),
    lid('de buurvrouw', null, { huid: '#f1c4a6', haar: '#dcb765', kapsel: 'bob', hoofd: 'breed', wenkbrauwen: 'boog', ogen: 'punt', neus: 'klein', mond: 'lippen', blos: true, scheef: 2, kleding: 'vest', kleur: '#7c6497', oorbel: '#3f8784', achtergrond: '#a5cdb5' }),
    lid('de schipper', null, { huid: '#c98a5f', haar: '#4a3a36', kapsel: 'slordig', hoofd: 'hoekig', wenkbrauwen: 'dik', ogen: 'smal', neus: 'dop', mond: 'lach', baard: 'baard', kleding: 'trui', kleur: '#3f7d78', achtergrond: '#7db3c8' }),
    lid('de taartbezorger', null, { huid: '#a4653f', haar: '#2a222c', kapsel: 'stekels', hoofd: 'rond', wenkbrauwen: 'dun', ogen: 'open', neus: 'breed', mond: 'lach', bril: 'recht', scheef: -3, kleding: 'trui', kleur: '#d79a96', achtergrond: '#5a5168' }),
  ],
  huisdieren: ([['kip', 'Krijsje'], ['geit', 'Mopper'], ['hamster', 'Bolle'], ['varken', 'Truffel'], ['goudvis', 'Kapitein'], ['kat', 'Vlek'], ['alpaca', 'Wolletje'], ['uil', 'Wakker']] as const).map(([soort, naam], i) => ({ id: `d-${i}`, soort, naam })),
  voorwerpen: [],
  feesten: [],
  locaties: [],
};
