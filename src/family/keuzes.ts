import type { Kant } from '../engine/model.ts';
import { maakRng } from '../engine/rng.ts';
import { LEEG_PROFIEL, type Familie, type Familielid } from './model.ts';
import { kenmerkenVan, ONDERDELEN, type Uiterlijk } from './uiterlijk.ts';

type Kleuren = readonly (readonly [kleur: string, naam: string])[];
export const HUID: Kleuren = [
  ['#f7d3bb', 'heel licht'], ['#f1c4a6', 'licht'], ['#edb68f', 'warm licht'], ['#e3b08d', 'beige'], ['#d7a077', 'zandkleurig'],
  ['#c98a5f', 'lichtbruin'], ['#a4653f', 'bruin'], ['#7d4f35', 'donkerbruin'], ['#5c3a29', 'heel donker'],
  // Om te verkleden.
  ['#9dbb7c', 'groen'], ['#8fb4cf', 'blauw'], ['#c3bdb4', 'grijs'],
];
export const HAAR: Kleuren = [
  ['#2a222c', 'zwart'], ['#4a3a36', 'donkerbruin'], ['#6d4b33', 'notenbruin'], ['#7a4527', 'bruin'], ['#a5713f', 'lichtbruin'], ['#c99f5c', 'donkerblond'], ['#dcb765', 'blond'],
  ['#ecd9a0', 'lichtblond'], ['#c98d52', 'rossig blond'], ['#bf5530', 'rood'], ['#cdb88c', 'grijsblond'], ['#8d8690', 'grijs'], ['#b5aea4', 'lichtgrijs'], ['#d8d3cc', 'zilver'], ['#f4f1ea', 'wit'],
  ['#d98441', 'feloranje'], ['#d4708f', 'roze'], ['#7c6497', 'paars'], ['#4f7fae', 'blauw'], ['#5b8f5a', 'groen'], ['#4fa3a0', 'turquoise'],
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
  ['#f0cf5a', 'geel'], ['#d98441', 'oranje'], ['#8c2f45', 'wijnrood'], ['#a5cdb5', 'mint'], ['#7db3c8', 'lichtblauw'], ['#b9a3cf', 'lila'], ['#a9784f', 'bruin'], ['#9aa3ad', 'grijs'],
];
/** Onderling goed te onderscheiden, ook als stip op het grote bord. */
export const GROND: Kleuren = [
  ['#dba53f', 'oker'], ['#3f8784', 'groenblauw'], ['#bd5b45', 'baksteen'], ['#35507a', 'marineblauw'], ['#d79a96', 'roze'], ['#8f9c62', 'olijf'],
  ['#7c6497', 'paars'], ['#eddcb4', 'crème'], ['#b4c3cc', 'grijsblauw'], ['#a9784f', 'bruin'], ['#d98441', 'oranje'], ['#a5cdb5', 'mint'],
  ['#7db3c8', 'lichtblauw'], ['#5a5168', 'antraciet'], ['#8c2f45', 'wijnrood'], ['#c9d06a', 'limoen'],
];

/** Een heel kostuum met één tik. Gezicht, haar en achtergrond blijven van de persoon zelf. */
export const KOSTUUMS: readonly { naam: string; u: Partial<Uiterlijk> }[] = [
  { naam: 'Piraat', u: { hoed: 'piraat', hoedkleur: '#34303a', kleding: 'piraat', kleur: '#b9503f', extra: 'ooglapje' } },
  { naam: 'Tovenaar', u: { hoed: 'tovenaar', hoedkleur: '#5a4a8a', kleding: 'tovenaar', kleur: '#5a4a8a' } },
  { naam: 'Heks', u: { hoed: 'heks', hoedkleur: '#34303a', kleding: 'tovenaar', kleur: '#45405a' } },
  { naam: 'Superheld', u: { kleding: 'superheld', kleur: '#35507a', extra: 'heldenmasker' } },
  { naam: 'Vampier', u: { kleding: 'vampier', kleur: '#34303a', extra: 'vampiertanden' } },
  { naam: 'Astronaut', u: { hoed: 'astronaut', hoedkleur: '#f1f1ee', kleding: 'astronaut', kleur: '#f1f1ee' } },
  { naam: 'Ridder', u: { hoed: 'ridder', hoedkleur: '#9aa3ad', kleding: 'ridder', kleur: '#9aa3ad' } },
  { naam: 'Viking', u: { hoed: 'viking', hoedkleur: '#8b93a0', kleding: 'tuniek', kleur: '#a9784f' } },
  { naam: 'Koninklijk', u: { hoed: 'kroon', hoedkleur: '#e3b32f', kleding: 'koninklijk', kleur: '#8c2f45' } },
  { naam: 'Prinses', u: { versiering: 'tiara', versieringkleur: '#e3b32f', kleding: 'prinses', kleur: '#d79a96' } },
  { naam: 'Nar', u: { hoed: 'nar', hoedkleur: '#7c6497', kleding: 'clown', kleur: '#7c6497' } },
  { naam: 'Clown', u: { hoed: 'feesthoed', hoedkleur: '#5f8fb0', kleding: 'clown', kleur: '#e3b32f', extra: 'clownsneus' } },
  { naam: 'Cowboy', u: { hoed: 'cowboy', hoedkleur: '#a9784f', kleding: 'cowboy', kleur: '#a9784f' } },
  { naam: 'Detective', u: { hoed: 'detective', hoedkleur: '#a9784f', kleding: 'trenchcoat', kleur: '#c9a878', extra: 'pijp' } },
  { naam: 'Kerst', u: { hoed: 'kerstmuts', hoedkleur: '#b9503f', kleding: 'kerst', kleur: '#b9503f' } },
  { naam: 'Rendier', u: { versiering: 'gewei', versieringkleur: '#a9784f', kleding: 'dierenpak', kleur: '#a9784f', extra: 'clownsneus' } },
  { naam: 'Skelet', u: { kleding: 'skelet', kleur: '#34303a' } },
  { naam: 'Mummie', u: { kleding: 'mummie', kleur: '#e6d9bd', versiering: 'zweetband', versieringkleur: '#e6d9bd' } },
  { naam: 'Duivel', u: { versiering: 'duivelshoorns', versieringkleur: '#b9503f', kleding: 'vampier', kleur: '#8c2f45' } },
  { naam: 'Engel', u: { versiering: 'aureool', versieringkleur: '#f0cf5a', kleding: 'tuniek', kleur: '#f4f1ea' } },
  { naam: 'Alien', u: { versiering: 'antennes', versieringkleur: '#7f9a55', kleding: 'astronaut', kleur: '#a5cdb5' } },
  { naam: 'Muis', u: { versiering: 'muizenoren', versieringkleur: '#8d8690', kleding: 'dierenpak', kleur: '#8d8690', extra: 'snorharen' } },
  { naam: 'Beer', u: { hoed: 'beer', hoedkleur: '#a9784f', kleding: 'dierenpak', kleur: '#a9784f' } },
  { naam: 'Kat', u: { hoed: 'kat', hoedkleur: '#8d8690', kleding: 'dierenpak', kleur: '#8d8690' } },
  { naam: 'Konijn', u: { hoed: 'konijn', hoedkleur: '#e9e4da', kleding: 'dierenpak', kleur: '#e9e4da' } },
  { naam: 'Kikker', u: { hoed: 'kikker', hoedkleur: '#7f9a55', kleding: 'dierenpak', kleur: '#7f9a55' } },
  { naam: 'Haai', u: { hoed: 'haai', hoedkleur: '#7f97a6', kleding: 'dierenpak', kleur: '#7f97a6' } },
  { naam: 'Dino', u: { hoed: 'dino', hoedkleur: '#6f9d62', kleding: 'dierenpak', kleur: '#6f9d62' } },
  { naam: 'Eenhoorn', u: { hoed: 'eenhoorn', hoedkleur: '#f1e6ee', kleding: 'dierenpak', kleur: '#f1e6ee' } },
  { naam: 'Koe', u: { hoed: 'koe', hoedkleur: '#f1ece3', kleding: 'dierenpak', kleur: '#f1ece3' } },
  { naam: 'Pinguïn', u: { hoed: 'pinguin', hoedkleur: '#34303a', kleding: 'dierenpak', kleur: '#34303a' } },
  { naam: 'Kok', u: { hoed: 'koksmuts', hoedkleur: '#f7f5ee', kleding: 'kok', kleur: '#f7f5ee' } },
  { naam: 'Politie', u: { hoed: 'politie', hoedkleur: '#2f4668', kleding: 'politie', kleur: '#2f4668' } },
  { naam: 'Bouwvakker', u: { hoed: 'bouwhelm', hoedkleur: '#e3b32f', kleding: 'bouwvakker', kleur: '#e8842f' } },
  { naam: 'Piloot', u: { hoed: 'kapitein', hoedkleur: '#2f4668', kleding: 'piloot', kleur: '#2f4668', bril: 'piloot' } },
  { naam: 'Duiker', u: { hoed: 'duikkap', hoedkleur: '#34303a', bril: 'duikbril', extra: 'snorkel', kleding: 'duikpak', kleur: '#5f8fb0' } },
  { naam: 'Zwemmer', u: { hoed: 'badmuts', hoedkleur: '#5f8fb0', bril: 'zwembril', kleding: 'badpak', kleur: '#35507a' } },
  { naam: 'Badgast', u: { hoed: 'strohoed', kleding: 'streepbadpak', kleur: '#b9503f' } },
  { naam: 'Zwembad', u: { bril: 'zwembril', kleding: 'zwembroek', kleur: '#e3b32f' } },
  { naam: 'Surfer', u: { bril: 'zon', kleding: 'zwemshirt', kleur: '#3f8784' } },
  { naam: 'Galant', u: { hoed: 'hogehoed', hoedkleur: '#34303a', kleding: 'smoking', kleur: '#34303a', extra: 'monocle' } },
  { naam: 'Geslaagd', u: { hoed: 'afgestudeerd', hoedkleur: '#34303a', kleding: 'tovenaar', kleur: '#34303a' } },
];

export const vrijeGrond = (f: Familie, niet?: string) => {
  const bezet = new Set([...f.leden, ...f.gasten].filter((l) => l.id !== niet).map((l) => l.uiterlijk.achtergrond));
  return (GROND.find(([k]) => !bezet.has(k)) ?? GROND[f.leden.length % GROND.length]!)[0];
};

export function willekeurigUiterlijk(seed: string, achtergrond: string): Uiterlijk {
  const rng = maakRng(`uiterlijk|${seed}`);
  const soms = <T>(kans: number, lijst: readonly T[]) => (rng.volgende() < kans ? rng.kies(lijst) : undefined);
  return {
    huid: rng.kies(HUID.slice(0, 9))[0], haar: rng.kies(HAAR)[0], kleur: rng.kies(STOF)[0], achtergrond,
    hoofd: rng.kies(ONDERDELEN.hoofd), kapsel: rng.kies(ONDERDELEN.kapsel), wenkbrauwen: rng.kies(ONDERDELEN.wenkbrauwen),
    ogen: rng.kies(ONDERDELEN.ogen), neus: rng.kies(ONDERDELEN.neus), mond: rng.kies(ONDERDELEN.mond), kleding: rng.kies(ONDERDELEN.kleding),
    bril: soms(0.3, ONDERDELEN.bril), baard: soms(0.25, ONDERDELEN.baard), hoed: soms(0.2, ONDERDELEN.hoed), hoedkleur: rng.kies(STOF)[0], versiering: soms(0.12, ONDERDELEN.versiering), versieringkleur: rng.kies(STOF)[0], extra: soms(0.1, ONDERDELEN.extra),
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
