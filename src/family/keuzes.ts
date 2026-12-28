import type { Kant } from '../engine/model.ts';
import { maakRng } from '../engine/rng.ts';
import { LEEG_PROFIEL, type Familie, type Familielid } from './model.ts';
import { kenmerkenVan, ONDERDELEN, type Uiterlijk } from './uiterlijk.ts';

type Kleuren = readonly (readonly [kleur: string, naam: string])[];
export const HUID: Kleuren = [
  ['#f7d3bb', 'heel licht'], ['#f1c4a6', 'licht'], ['#edb68f', 'warm licht'], ['#e3b08d', 'beige'], ['#d7a077', 'zandkleurig'],
  ['#c98a5f', 'lichtbruin'], ['#a4653f', 'bruin'], ['#7d4f35', 'donkerbruin'], ['#5c3a29', 'heel donker'],
];
export const HAAR: Kleuren = [
  ['#2a222c', 'zwart'], ['#4a3a36', 'donkerbruin'], ['#6d4b33', 'notenbruin'], ['#7a4527', 'bruin'], ['#a5713f', 'lichtbruin'], ['#c99f5c', 'donkerblond'], ['#dcb765', 'blond'],
  ['#ecd9a0', 'lichtblond'], ['#c98d52', 'rossig blond'], ['#bf5530', 'rood'], ['#cdb88c', 'grijsblond'], ['#8d8690', 'grijs'], ['#b5aea4', 'lichtgrijs'], ['#d8d3cc', 'zilver'],
];
export const OOG: Kleuren = [
  ['#6d4a35', 'bruin'], ['#4e83b8', 'blauw'], ['#7f97a6', 'grijsblauw'], ['#5f8a5a', 'groen'], ['#a07a3c', 'hazelnoot'],
];
export const SIERAAD: Kleuren = [
  ['#d8d3cc', 'zilver'], ['#d9a441', 'goud'], ['#b9503f', 'rood'], ['#5f8fb0', 'blauw'], ['#7f9a55', 'groen'], ['#2a222c', 'zwart'],
];
export const STOF: Kleuren = [
  ['#2f4668', 'donkerblauw'], ['#5f8fb0', 'blauw'], ['#3f7d78', 'groenblauw'], ['#7f9a55', 'groen'], ['#7d9a80', 'saliegroen'], ['#6b7048', 'olijfgroen'], ['#d9a441', 'oker'],
  ['#b9503f', 'rood'], ['#8f4740', 'steenrood'], ['#d79a96', 'roze'], ['#7c6497', 'paars'], ['#45405a', 'antraciet'], ['#4b3831', 'donkerbruin'], ['#34303a', 'zwart'], ['#f4f1ea', 'wit'], ['#e6d3ad', 'zand'],
];
/** Onderling goed te onderscheiden, ook als stip op het grote bord. */
export const GROND: Kleuren = [
  ['#dba53f', 'oker'], ['#3f8784', 'groenblauw'], ['#bd5b45', 'baksteen'], ['#35507a', 'marineblauw'], ['#d79a96', 'roze'], ['#8f9c62', 'olijf'],
  ['#7c6497', 'paars'], ['#eddcb4', 'crème'], ['#b4c3cc', 'grijsblauw'], ['#a9784f', 'bruin'], ['#d98441', 'oranje'], ['#a5cdb5', 'mint'],
  ['#7db3c8', 'lichtblauw'], ['#5a5168', 'antraciet'], ['#8c2f45', 'wijnrood'], ['#c9d06a', 'limoen'],
];

export const vrijeGrond = (f: Familie, niet?: string) => {
  const bezet = new Set([...f.leden, ...f.gasten].filter((l) => l.id !== niet).map((l) => l.uiterlijk.achtergrond));
  return (GROND.find(([k]) => !bezet.has(k)) ?? GROND[f.leden.length % GROND.length]!)[0];
};

export function willekeurigUiterlijk(seed: string, achtergrond: string): Uiterlijk {
  const rng = maakRng(`uiterlijk|${seed}`);
  const soms = <T>(kans: number, lijst: readonly T[]) => (rng.volgende() < kans ? rng.kies(lijst) : undefined);
  return {
    huid: rng.kies(HUID)[0], haar: rng.kies(HAAR)[0], kleur: rng.kies(STOF)[0], achtergrond,
    hoofd: rng.kies(ONDERDELEN.hoofd), kapsel: rng.kies(ONDERDELEN.kapsel), wenkbrauwen: rng.kies(ONDERDELEN.wenkbrauwen),
    ogen: rng.kies(ONDERDELEN.ogen), neus: rng.kies(ONDERDELEN.neus), mond: rng.kies(ONDERDELEN.mond), kleding: rng.kies(ONDERDELEN.kleding),
    bril: soms(0.3, ONDERDELEN.bril), baard: soms(0.25, ONDERDELEN.baard), hoed: soms(0.15, ONDERDELEN.hoed), hoedkleur: rng.kies(STOF)[0],
    blos: rng.volgende() < 0.3, sproeten: rng.volgende() < 0.15, scheef: rng.kies([-3, 0, 0, 3]),
  };
}

export function nieuwLid(f: Familie, kant: Kant | null, id: string): Familielid {
  const uiterlijk: Uiterlijk = {
    huid: '#edb68f', haar: '#7a4527', kapsel: 'kort', hoofd: 'rond', wenkbrauwen: 'dun', ogen: 'open', neus: 'klein', mond: 'lach', kleding: 'trui', kleur: '#5f8fb0',
    achtergrond: vrijeGrond(f),
  };
  return { id, naam: '', kant, ...(!kant && { vriend: true as const }), kenmerken: kenmerkenVan(uiterlijk), doetMee: true, magDader: true, magSlachtoffer: true, uiterlijk, ...LEEG_PROFIEL };
}
