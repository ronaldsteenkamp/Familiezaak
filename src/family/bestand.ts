import type { Kant } from '../engine/model.ts';
import { foutenIn, GRENS, kanOp, pastGat, VLOEREN, voegLocaties, type EigenKamer, type EigenLocatie } from '../scenes/eigen.ts';
import { KLEINSTE, NIVEAU_VAN } from '../scenes/niveaus.ts';
import { HUISDIEREN, VOORWERPEN, voorwerpSoort } from '../scenes/voorwerpen.ts';
import { DEMOFAMILIE } from './demo.ts';
import { LEEG_PROFIEL, type EigenVoorwerp, type Familie, type Familielid, type Feest, type Huisdier } from './model.ts';
import { DUIKER } from './rolverdeling.ts';
import { kenmerkenVan, ONDERDELEN, type Uiterlijk } from './uiterlijk.ts';

type Los = Record<string, unknown>;
const isLos = (x: unknown): x is Los => typeof x === 'object' && x !== null && !Array.isArray(x);
/** Sterretjes maken tekst vet, dus die mogen niet in een naam staan. */
export const schoon = (s: string) => s.replace(/[*\p{Cc}]/gu, ' ');
const tekst = (x: unknown, max: number) => (typeof x === 'string' ? schoon(x).trim().slice(0, max) : '');
const kleur = (x: unknown): x is string => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);

export const MAX = { leden: 40, naam: 16, kant: 30, bijnaam: 24, beroep: 30, tekst: 160, dier: 12, dieren: 12, voorwerp: 24, voorwerpen: 20, titel: 32, boodschap: 300, feesten: 60 };
const VERPLICHT = ['hoofd', 'kapsel', 'wenkbrauwen', 'ogen', 'neus', 'mond', 'kleding'] as const;
const VRIJ = ['bril', 'baard', 'hoed', 'kettingvorm', 'versiering', 'extra'] as const;

export function leesUiterlijk(x: unknown): Uiterlijk {
  if (!isLos(x)) throw new Error('Een avatar ontbreekt.');
  const uit: Los = {};
  for (const k of ['huid', 'haar', 'kleur', 'achtergrond']) {
    if (!kleur(x[k])) throw new Error('Een avatar heeft een onbekende kleur.');
    uit[k] = x[k];
  }
  for (const k of ['hoedkleur', 'versieringkleur', 'oorbel', 'oogkleur', 'ketting']) if (kleur(x[k])) uit[k] = x[k];
  for (const k of VERPLICHT) {
    if (!(ONDERDELEN[k] as readonly unknown[]).includes(x[k])) throw new Error('Een avatar heeft een onbekend onderdeel.');
    uit[k] = x[k];
  }
  for (const k of VRIJ) if ((ONDERDELEN[k] as readonly unknown[]).includes(x[k])) uit[k] = x[k];
  for (const k of ['blos', 'sproeten', 'headset', 'rugzak']) if (x[k] === true) uit[k] = true;
  if (typeof x.scheef === 'number' && Math.abs(x.scheef) <= 8) uit.scheef = x.scheef;
  return uit as Uiterlijk;
}

function leesLid(x: unknown, gast: boolean): Familielid {
  if (!isLos(x) || typeof x.id !== 'string' || !/^[\w-]{1,40}$/.test(x.id)) throw new Error('Een persoon in het bestand klopt niet.');
  const kant: Kant | null = gast ? null : x.kant === 'A' || x.kant === 'B' ? x.kant : null;
  const vriend = !gast && !kant && x.vriend === true;
  if (!gast && !kant && !vriend) throw new Error('Van een persoon ontbreekt de familie.');
  const uiterlijk = leesUiterlijk(x.uiterlijk);
  return {
    id: x.id,
    naam: tekst(x.naam, MAX.naam),
    kant,
    ...(vriend && { vriend }),
    kenmerken: kenmerkenVan(uiterlijk),
    doetMee: x.doetMee !== false,
    magDader: !gast && x.magDader !== false,
    magSlachtoffer: !gast && x.magSlachtoffer !== false,
    uiterlijk,
    aanspreekvorm: x.aanspreekvorm === 'hij' || x.aanspreekvorm === 'zij' ? x.aanspreekvorm : LEEG_PROFIEL.aanspreekvorm,
    bijnaam: tekst(x.bijnaam, MAX.bijnaam),
    beroep: tekst(x.beroep, MAX.beroep),
    motief: tekst(x.motief, MAX.tekst),
    bekentenis: tekst(x.bekentenis, MAX.tekst),
    laatsteWoorden: tekst(x.laatsteWoorden, MAX.tekst),
  };
}

const lijst = (x: unknown, max: number): Los[] => (Array.isArray(x) ? x.filter(isLos).slice(0, max) : []);
const leesDieren = (x: unknown): Huisdier[] =>
  lijst(x, MAX.dieren).flatMap((d, i) => {
    const soort = HUISDIEREN.find((s) => s === d.soort);
    return soort ? [{ id: `d-${i}`, soort, naam: tekst(d.naam, MAX.dier) }] : [];
  });
const leesVoorwerpen = (x: unknown): EigenVoorwerp[] => {
  const uit: EigenVoorwerp[] = [];
  for (const v of lijst(x, MAX.voorwerpen))
    if (typeof v.soort === 'string' && Object.hasOwn(VOORWERPEN, v.soort) && !uit.some((u) => u.soort === v.soort))
      uit.push({ soort: v.soort, naam: tekst(v.naam, MAX.voorwerp), lidwoord: v.lidwoord === 'de' || v.lidwoord === 'het' ? v.lidwoord : '' });
  return uit;
};

/** Eén getekend huis. Gooit een leesbare fout als de tekening niet klopt. */
export function leesLocatie(x: unknown): EigenLocatie {
  const mis = () => new Error('Dit is geen huis van De Familiezaak.');
  if (!isLos(x) || typeof x.id !== 'string' || !/^eigen-[a-z0-9]{1,40}$/.test(x.id) || typeof x.n !== 'number' || !Object.hasOwn(NIVEAU_VAN, x.n)) throw mis();
  const n = x.n;
  const kamers = lijst(x.kamers, GRENS.kamers).map((k): EigenKamer => {
    if (typeof k.id !== 'string' || !/^k\d{1,4}$/.test(k.id)) throw mis();
    return { id: k.id, naam: tekst(k.naam, GRENS.kamernaam), lidwoord: k.lidwoord === 'de' || k.lidwoord === 'het' ? k.lidwoord : '', voorzetsel: k.voorzetsel === 'op' ? 'op' : 'in', buiten: k.buiten === true, vloer: VLOEREN.find((v) => v === k.vloer) ?? 'planken' };
  });
  const { kamerVan } = x;
  if (!kamers.length || new Set(kamers.map((k) => k.id)).size !== kamers.length || !Array.isArray(kamerVan) || kamerVan.length !== n * n || !kamerVan.every((c) => kamers.some((k) => k.id === c))) throw mis();
  const l: EigenLocatie = { id: x.id, naam: tekst(x.naam, GRENS.naam), n, kamers, kamerVan: [...(kamerVan as string[])], dingen: [], openingen: [], gekeurd: false };
  const bezet = new Set<unknown>();
  for (const d of lijst(x.dingen, n * n)) {
    const { soort, cellen } = d;
    if (typeof soort !== 'string' || !Object.hasOwn(VOORWERPEN, soort) || !Array.isArray(cellen) || !(voorwerpSoort(soort).maten as readonly number[]).includes(cellen.length)) throw mis();
    const [a, b] = cellen as number[];
    if (!cellen.every((c) => Number.isInteger(c) && c >= 0 && c < n * n && !bezet.has(c) && l.kamerVan[c] === l.kamerVan[a!])) throw mis();
    if (b !== undefined && !(b - a! === n || (b - a! === 1 && b % n))) throw mis();
    for (const c of cellen) bezet.add(c);
    l.dingen.push({ soort, cellen: [...(cellen as number[])] });
  }
  for (const o of lijst(x.openingen, 2 * n * (n + 1))) {
    const { as, r, k } = o;
    const soort = o.soort === 'raam' ? 'raam' : 'deur';
    if ((as !== 'h' && as !== 'v') || !Number.isInteger(r) || !Number.isInteger(k)) throw mis();
    const gat = { soort, as, r: r as number, k: k as number } as const;
    if (pastGat(l, gat) && !l.openingen.some((y) => y.as === as && y.r === r && y.k === k)) l.openingen.push(gat);
  }
  return { ...l, gekeurd: x.gekeurd === true && !foutenIn(l).length };
}
export const leesLocaties = (x: unknown): EigenLocatie[] => {
  const uit: EigenLocatie[] = [];
  for (const l of lijst(x, GRENS.locaties)) {
    // Eén kapotte tekening mag de rest van de familie niet tegenhouden.
    try { const y = leesLocatie(l); if (!uit.some((z) => z.id === y.id)) uit.push(y); } catch { /* overslaan */ }
  }
  return uit;
};
export const schrijfLocatie = (l: EigenLocatie) => JSON.stringify({ soort: 'familiezaak-huis', versie: 1, ...l });

const leesFeesten = (x: unknown, ids: readonly string[], locaties: EigenLocatie[]): Feest[] =>
  lijst(x, MAX.feesten).flatMap((f, i) => {
    if (typeof f.datum !== 'string' || !/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(f.datum) || typeof f.n !== 'number' || !Object.hasOwn(NIVEAU_VAN, f.n) || typeof f.locatie !== 'string') return [];
    const n = Math.max(KLEINSTE, f.n);
    // Een huis dat verbouwd wordt of weg is, mag de feestzaak niet laten verdwijnen: dan is het feest in de tuin.
    const locatie = kanOp({ locaties }, f.locatie, n) || locaties.some((l) => l.id === f.locatie && l.n === n) ? f.locatie : 'tuin';
    const id = typeof f.id === 'string' && /^[\w-]{1,40}$/.test(f.id) ? f.id : `f-${i}`;
    return [{
      id, datum: f.datum, voor: ids.find((l) => l === f.voor) ?? '', titel: tekst(f.titel, MAX.titel), boodschap: tekst(f.boodschap, MAX.boodschap),
      locatie, n, toon: f.toon === 'mild' ? 'mild' : 'moord',
    }];
  });

/** Controleert een bestand volledig: alleen bekende velden komen erdoor. Gooit een leesbare fout. */
export function leesFamilie(x: unknown): Familie {
  if (!isLos(x) || !isLos(x.kanten) || !Array.isArray(x.leden) || !Array.isArray(x.gasten)) throw new Error('Dit is geen familiebestand van De Familiezaak.');
  if (x.leden.length > MAX.leden || x.gasten.length > 12) throw new Error('Er staan te veel mensen in dit bestand.');
  const leden = x.leden.map((l) => leesLid(l, false));
  const gasten = x.gasten.map((l) => leesLid(l, true));
  // Families van voor de duiker krijgen hem er vanzelf bij.
  const duiker = DEMOFAMILIE.gasten.find((l) => l.id === DUIKER)!;
  if (gasten.length && gasten.length < 12 && ![...leden, ...gasten].some((l) => l.id === DUIKER)) gasten.push(structuredClone(duiker));
  const ids = [...leden, ...gasten].map((l) => l.id);
  if (new Set(ids).size !== ids.length) throw new Error('Iemand staat dubbel in dit bestand.');
  const locaties = leesLocaties(x.locaties);
  return { kanten: { A: tekst(x.kanten.A, MAX.kant) || 'kant A', B: tekst(x.kanten.B, MAX.kant) || 'kant B' }, leden, gasten, huisdieren: leesDieren(x.huisdieren), voorwerpen: leesVoorwerpen(x.voorwerpen), feesten: leesFeesten(x.feesten, ids, locaties), locaties };
}
/** Vult een familie aan uit een bestand. Van wie er al is verandert alleen het gezicht; namen, teksten en families blijven staan. */
export function voegSamen(oud: Familie, nieuw: Familie): Familie {
  const uit = new Map(nieuw.leden.map((l) => [l.id, l]));
  const bekend = new Set([...oud.leden, ...oud.gasten].map((l) => l.id));
  const leden = [
    ...oud.leden.map((l) => { const n = uit.get(l.id); return n ? { ...l, uiterlijk: n.uiterlijk, kenmerken: n.kenmerken } : l; }),
    ...nieuw.leden.filter((l) => !bekend.has(l.id)),
  ];
  if (leden.length > MAX.leden) throw new Error('Samen zijn dit te veel familieleden.');
  return { ...oud, leden, locaties: voegLocaties(nieuw.locaties, oud.locaties) };
}
export const schrijfFamilie = (f: Familie) => JSON.stringify({ soort: 'familiezaak-familie', versie: 1, ...f }, null, 1);
