import type { Kaart, Kamer, Opening } from '../engine/model.ts';
import { isBegaanbaar } from '../engine/rules.ts';
import { KAARTEN, zoekKaart } from './kaarten.ts';
import { KLEINSTE } from './niveaus.ts';
import { maakOpeningen } from './maakKaart.ts';
import { HUISDIEREN, VOORWERPEN, voorwerpSoort, type VoorwerpSoort } from './voorwerpen.ts';

/** Vloeren die in Vloeren.tsx getekend zijn. */
export const VLOEREN = ['visgraat', 'planken', 'tegels', 'mozaiek', 'blauw', 'roze', 'lila', 'geel', 'stipjes', 'baksteen', 'staal', 'klinkers', 'gras', 'aarde', 'tent', 'water', 'sneeuw'] as const;
export type VloerId = (typeof VLOEREN)[number];

export type EigenKamer = Required<Omit<Kamer, 'vloer' | 'water'>> & { vloer: VloerId };
export type Ding = { soort: string; cellen: number[] };
/** Een deur tussen twee buitenruimtes wordt vanzelf een hekje. */
export type Gat = { soort: 'deur' | 'raam'; as: 'h' | 'v'; r: number; k: number };
/** Een zelf getekende plattegrond. Elk vakje hoort bij een kamer; om het huis heen ligt bijvoorbeeld de tuin. */
export type EigenLocatie = {
  id: string;
  naam: string;
  n: number;
  kamers: EigenKamer[];
  /** Per vakje het id van de kamer. */
  kamerVan: string[];
  dingen: Ding[];
  openingen: Gat[];
  /** Er zijn genoeg oplosbare zaken mee te maken. Vervalt bij elke wijziging. */
  gekeurd: boolean;
};

export const GRENS = { kamers: 10, minKamers: 3, naam: 20, kamernaam: 14, locaties: 12 };
const k = (naam: string, vloer: VloerId, lidwoord: Kamer['lidwoord'] = 'de', voorzetsel: 'in' | 'op' = 'in', buiten = false) => ({ naam, vloer, lidwoord, voorzetsel, buiten });
export const KAMERS: readonly Omit<EigenKamer, 'id'>[] = [
  k('woonkamer', 'visgraat'), k('keuken', 'tegels'), k('slaapkamer', 'blauw'), k('badkamer', 'mozaiek'), k('hal', 'baksteen'), k('wc', 'mozaiek'),
  k('eetkamer', 'geel'), k('logeerkamer', 'lila'), k('kinderkamer', 'roze'), k('werkkamer', 'stipjes'), k('overloop', 'planken', 'de', 'op'), k('zolder', 'planken', 'de', 'op'),
  k('kelder', 'staal'), k('bijkeuken', 'stipjes'), k('garage', 'staal'), k('schuur', 'planken'), k('serre', 'klinkers'),
  k('tuin', 'gras', 'de', 'in', true), k('terras', 'klinkers', 'het', 'op', true), k('oprit', 'klinkers', 'de', 'op', true), k('balkon', 'tegels', 'het', 'op', true), k('moestuin', 'aarde', 'de', 'in', true),
];
export const DINGEN = Object.entries(VOORWERPEN as Record<string, VoorwerpSoort>).filter(([s]) => !(HUISDIEREN as readonly string[]).includes(s)).map(([soort, v]) => ({ soort, ...v }));

export function nieuweLocatie(id: string, n: number): EigenLocatie {
  const tuin = { id: 'k1', ...KAMERS.find((x) => x.naam === 'tuin')! };
  return { id, naam: 'Eigen huis', n, kamers: [tuin], kamerVan: Array(n * n).fill('k1'), dingen: [], openingen: [], gekeurd: false };
}
/** Een bestaande kaart als begin, om te verbouwen. */
export function vanVoorbeeld(id: string, n: number): EigenLocatie {
  const kaart = zoekKaart(n === 10 ? 'tuin' : 'huisA', n);
  const kamers = kaart.kamers.map((x, i): EigenKamer => ({ ...(KAMERS.find((y) => y.naam === x.naam) ?? k(x.naam, VLOEREN[(i * 3) % VLOEREN.length]!, x.lidwoord, x.voorzetsel, !!x.buiten)), id: `k${i + 1}` }));
  return {
    id, naam: 'Eigen huis', n, kamers, kamerVan: kaart.kamerVan.map((i) => kamers[i]!.id),
    dingen: kaart.voorwerpen.filter((v) => !(HUISDIEREN as readonly string[]).includes(v.soort)).map((v) => ({ soort: v.soort, cellen: [...v.cellen] })),
    openingen: kaart.openingen.map((o) => ({ ...o, soort: o.soort === 'raam' ? 'raam' : 'deur' })), gekeurd: false,
  };
}

const kamerAan = (l: EigenLocatie, r: number, kol: number) => (r >= 0 && kol >= 0 && r < l.n && kol < l.n ? l.kamerVan[r * l.n + kol]! : null);
const zijden = (l: EigenLocatie, o: Pick<Gat, 'as' | 'r' | 'k'>) => [kamerAan(l, o.r, o.k), o.as === 'h' ? kamerAan(l, o.r - 1, o.k) : kamerAan(l, o.r, o.k - 1)] as const;
const isBuiten = (l: EigenLocatie, id: string | null) => id !== null && !!l.kamers.find((x) => x.id === id)?.buiten;
export function pastGat(l: EigenLocatie, o: Gat): boolean {
  const [a, b] = zijden(l, o);
  if (a === b) return false;
  // Een raam hoort in de muur van een binnenruimte.
  return o.soort === 'deur' || [a, b].some((x) => x !== null && !isBuiten(l, x));
}
const buren = (n: number, c: number) => [c - n, c + n, c % n ? c - 1 : -1, c % n < n - 1 ? c + 1 : -1].filter((b) => b >= 0 && b < n * n);

/** Haalt weg wat na een verbouwing niet meer past. */
function ruimOp(l: EigenLocatie): EigenLocatie {
  return {
    ...l,
    dingen: l.dingen.filter((d) => d.cellen.every((c) => l.kamerVan[c] === l.kamerVan[d.cellen[0]!])),
    openingen: l.openingen.filter((o) => pastGat(l, o)),
    gekeurd: false,
  };
}
export const verf = (l: EigenLocatie, cel: number, kamer: string): EigenLocatie =>
  l.kamerVan[cel] === kamer ? l : ruimOp({ ...l, kamerVan: l.kamerVan.map((x, c) => (c === cel ? kamer : x)) });
export const zetKamers = (l: EigenLocatie, kamers: EigenKamer[]) => ruimOp({ ...l, kamers });
/** De vakjes van een verwijderde kamer gaan naar een andere, liefst buiten. */
export function verwijderKamer(l: EigenLocatie, id: string): EigenLocatie {
  const over = l.kamers.filter((x) => x.id !== id);
  const naar = over.find((x) => x.buiten) ?? over[0];
  return naar ? ruimOp({ ...l, kamers: over, kamerVan: l.kamerVan.map((x) => (x === id ? naar.id : x)) }) : l;
}
export const nieuwKamerId = (l: EigenLocatie) => `k${1 + Math.max(0, ...l.kamers.map((x) => Number(x.id.slice(1))))}`;

export const dingOp = (l: EigenLocatie, cel: number) => l.dingen.find((d) => d.cellen.includes(cel));
export const gum = (l: EigenLocatie, cel: number): EigenLocatie => (dingOp(l, cel) ? { ...l, dingen: l.dingen.filter((d) => !d.cellen.includes(cel)), gekeurd: false } : l);
/** Alle manieren waarop dit voorwerp op dit vakje kan liggen: klein, liggend en staand. */
function standen(l: EigenLocatie, cel: number, soort: string): number[][] {
  const { n } = l;
  const uit: number[][] = [];
  const mag = (c: number) => buren(n, cel).includes(c) && l.kamerVan[c] === l.kamerVan[cel] && (!dingOp(l, c) || dingOp(l, c) === dingOp(l, cel));
  for (const m of voorwerpSoort(soort).maten) {
    if (m === 1) uit.push([cel]);
    else for (const paar of [[cel + 1, cel - 1], [cel + n, cel - n]]) { const b = paar.find(mag); if (b !== undefined) uit.push([cel, b].sort((x, y) => x - y)); }
  }
  return uit;
}
/** Zet een voorwerp neer. Staat het er al, dan draait het of wordt het groter of kleiner. Null: hier is geen plek. */
export function zetDing(l: EigenLocatie, cel: number, soort: string): EigenLocatie | null {
  const oud = dingOp(l, cel);
  const s = standen(l, cel, soort);
  if (!s.length) return null;
  const nu = oud?.soort === soort ? s.findIndex((x) => x.join() === oud.cellen.join()) : -1;
  const over = l.dingen.filter((d) => d !== oud);
  return { ...l, dingen: [...over, { soort, cellen: s[(nu + 1) % s.length]! }], gekeurd: false };
}
/** Zelfde soort op dezelfde plek: weghalen. Null: hier is geen geschikte muur. */
export function zetGat(l: EigenLocatie, o: Gat): EigenLocatie | null {
  const zelfde = (x: Gat) => x.as === o.as && x.r === o.r && x.k === o.k;
  const oud = l.openingen.find(zelfde);
  const over = l.openingen.filter((x) => !zelfde(x));
  if (oud?.soort === o.soort) return { ...l, openingen: over, gekeurd: false };
  return pastGat(l, o) ? { ...l, openingen: [...over, o], gekeurd: false } : null;
}

const stukken = (l: EigenLocatie, id: string): number[][] => {
  const over = new Set(l.kamerVan.flatMap((x, c) => (x === id ? [c] : [])));
  const uit: number[][] = [];
  for (const c of over) {
    const stuk = [c];
    over.delete(c);
    for (const x of stuk) for (const b of buren(l.n, x)) if (over.delete(b)) stuk.push(b);
    uit.push(stuk);
  }
  return uit.sort((a, b) => b.length - a.length);
};
/** Geeft elk los stuk van een kamer een eigen kamer met een nummer in de naam. */
export function splits(l: EigenLocatie, id: string): EigenLocatie {
  const oud = l.kamers.find((x) => x.id === id)!;
  let uit = l;
  for (const stuk of stukken(l, id).slice(1)) {
    if (uit.kamers.length >= GRENS.kamers) break;
    const nr = nieuwKamerId(uit);
    let i = 2;
    while (uit.kamers.some((x) => x.naam === `${oud.naam} ${i}`)) i++;
    uit = { ...uit, kamers: [...uit.kamers, { ...oud, id: nr, naam: `${oud.naam} ${i}` }], kamerVan: uit.kamerVan.map((x, c) => (stuk.includes(c) ? nr : x)) };
  }
  return ruimOp(uit);
}

export function naarKaart(l: EigenLocatie): Kaart {
  const kamers = l.kamers.filter((x) => l.kamerVan.includes(x.id)).map((x) => ({ ...x, naam: x.naam.trim() }));
  const voorwerpOp: number[] = Array(l.n * l.n).fill(-1);
  l.dingen.forEach((d, i) => { for (const c of d.cellen) voorwerpOp[c] = i; });
  return {
    id: `${l.id}-${l.n}`, locatie: l.id, naam: l.naam.trim() || 'Eigen huis', n: l.n, kamers,
    kamerVan: l.kamerVan.map((x) => kamers.findIndex((y) => y.id === x)),
    voorwerpen: l.dingen.map((d) => ({ ...d, begaanbaar: !!voorwerpSoort(d.soort).op })),
    voorwerpOp,
    openingen: l.openingen.map((o): Opening => ({ ...o, soort: o.soort === 'deur' && zijden(l, o).every((x) => isBuiten(l, x)) ? 'hekje' : o.soort })),
  };
}
/** Deuren tussen de kamers en ramen in de buitenmuren, op logische plekken. */
export function vanzelfOpen(l: EigenLocatie): EigenLocatie {
  const kaart = naarKaart(l);
  const open = maakOpeningen(kaart.id, l.n, [...kaart.kamers], [...kaart.kamerVan]);
  return ruimOp({ ...l, openingen: open.map((o) => ({ ...o, soort: o.soort === 'raam' ? 'raam' : 'deur' })) });
}

export type Fout = { tekst: string; splits?: string };
/** Wat er sowieso anders moet voordat er een zaak te maken is. */
export function foutenIn(l: EigenLocatie): Fout[] {
  const uit: Fout[] = [];
  const kaart = naarKaart(l);
  const namen = kaart.kamers.map((x) => x.naam.toLowerCase());
  if (kaart.kamers.length < GRENS.minKamers) uit.push({ tekst: `Teken minstens ${GRENS.minKamers} kamers. Nu ${kaart.kamers.length === 1 ? 'is er 1' : `zijn er ${kaart.kamers.length}`}.` });
  if (namen.includes('')) uit.push({ tekst: 'Een kamer heeft nog geen naam. Aanwijzingen hebben die naam nodig.' });
  for (const naam of new Set(namen.filter((x, i) => x && namen.indexOf(x) !== i))) uit.push({ tekst: `Er zijn twee kamers met de naam “${naam}”. Geef één van de twee een andere naam.` });
  for (const x of kaart.kamers) if (stukken(l, x.id).length > 1) uit.push({ tekst: `De kamer “${x.naam}” ligt op meer plekken die elkaar niet raken. Dat maakt “in dezelfde kamer” onduidelijk.`, splits: x.id });
  const lijn = Array.from({ length: l.n }, (_, i) => i);
  for (const [wat, cel] of [['rij', (i: number, j: number) => i * l.n + j], ['kolom', (i: number, j: number) => j * l.n + i]] as const)
    for (const i of lijn) if (!lijn.some((j) => isBegaanbaar(kaart, cel(i, j)))) uit.push({ tekst: `In ${wat} ${i + 1} kan niemand staan, want elk vakje is bezet. In elke ${wat} hoort precies één persoon, dus haal daar een voorwerp weg.` });
  if (l.n < KLEINSTE) uit.push({ tekst: `Dit huis is ${l.n}×${l.n}, en dat is te klein om in te spelen. Teken het opnieuw op minstens ${KLEINSTE}×${KLEINSTE}.` });
  return uit;
}

type MetLocaties = { locaties: readonly EigenLocatie[] };
export const speelbaar = (f: MetLocaties) => f.locaties.filter((l) => l.gekeurd);
/** Bestaat deze locatie in deze maat? */
export const kanOp = (f: MetLocaties, locatie: string, n: number) => KAARTEN.some((x) => x.locatie === locatie && x.n === n) || speelbaar(f).some((l) => l.id === locatie && l.n === n);
export function kaartVoor(f: MetLocaties, locatie: string, n: number): Kaart {
  const l = speelbaar(f).find((x) => x.id === locatie && x.n === n);
  return l ? naarKaart(l) : zoekKaart(locatie, n);
}
/** Eigen tekeningen op dit toestel gaan voor op die uit het pakket. */
export const voegLocaties = (oud: readonly EigenLocatie[], nieuw: readonly EigenLocatie[]) => [...oud.map((l) => nieuw.find((x) => x.id === l.id) ?? l), ...nieuw.filter((l) => !oud.some((x) => x.id === l.id))];
