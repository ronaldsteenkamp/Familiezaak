import type { Feit, Kaart, OpeningSoort, Puzzel } from './model.ts';

/** Plaats per persoon, in de volgorde van `spelers`. -1 = nog niet geplaatst. */
export type Opstelling = readonly number[];

export const rijVan = (kaart: Kaart, c: number) => Math.floor(c / kaart.n);
export const kolomVan = (kaart: Kaart, c: number) => c % kaart.n;

export const soortOp = (kaart: Kaart, c: number): string | null => kaart.voorwerpen[kaart.voorwerpOp[c]!]?.soort ?? null;
/** Water op een kaart van de app of een eigen locatie. */
export const isWater = (kaart: Kaart, cel: number) => { const k = kaart.kamers[kaart.kamerVan[cel]!]!; return !!k.water || k.vloer === 'water'; };
export const isBegaanbaar = (kaart: Kaart, c: number) => kaart.voorwerpen[kaart.voorwerpOp[c]!]?.begaanbaar ?? true;

/** Vakjes links, rechts, boven en onder, in dezelfde kamer. */
export function buren(kaart: Kaart, c: number): number[] {
  const { n } = kaart;
  const r = rijVan(kaart, c);
  const k = kolomVan(kaart, c);
  const uit: number[] = [];
  if (r > 0) uit.push(c - n);
  if (r < n - 1) uit.push(c + n);
  if (k > 0) uit.push(c - 1);
  if (k < n - 1) uit.push(c + 1);
  return uit.filter((b) => kaart.kamerVan[b] === kaart.kamerVan[c]);
}

/** Een voorwerp waar je zelf op staat, telt niet als ernaast. */
export const naastSoort = (kaart: Kaart, c: number, soort: string) =>
  buren(kaart, c).some((b) => soortOp(kaart, b) === soort && kaart.voorwerpOp[b] !== kaart.voorwerpOp[c]);

export function naastOpening(kaart: Kaart, c: number, soort: OpeningSoort): boolean {
  const r = rijVan(kaart, c);
  const k = kolomVan(kaart, c);
  return kaart.openingen.some(
    (o) =>
      o.soort === soort &&
      (o.as === 'h' ? o.k === k && (o.r === r || o.r === r + 1) : o.r === r && (o.k === k || o.k === k + 1)),
  );
}

/** Muren aan twee aangrenzende zijden. Een muur met een raam of deur erin telt ook. */
export function inHoek(kaart: Kaart, c: number): boolean {
  const b = buren(kaart, c);
  const muur = (d: number) => !b.includes(d);
  return (muur(c - kaart.n) || muur(c + kaart.n)) && (muur(c - 1) || muur(c + 1));
}

export function schuinNaast(kaart: Kaart, a: number, b: number): boolean {
  return (
    kaart.kamerVan[a] === kaart.kamerVan[b] &&
    Math.abs(rijVan(kaart, a) - rijVan(kaart, b)) === 1 &&
    Math.abs(kolomVan(kaart, a) - kolomVan(kaart, b)) === 1
  );
}

/** Feiten die alleen van de eigen plek afhangen. */
export function plekFeit(kaart: Kaart, c: number, f: Feit): boolean | undefined {
  const kamer = () => kaart.kamers[kaart.kamerVan[c]!]!.id;
  switch (f.type) {
    case 'inKamer': return kamer() === f.kamer;
    case 'nietInKamer': return kamer() !== f.kamer;
    case 'op':
    case 'enigeOp': return soortOp(kaart, c) === f.soort;
    case 'naast': return naastSoort(kaart, c, f.soort);
    case 'naastOpening': return naastOpening(kaart, c, f.soort);
    case 'rij': return rijVan(kaart, c) === f.rij;
    case 'kolom': return kolomVan(kaart, c) === f.kolom;
    case 'helft': {
      const x = f.kant === 'noord' || f.kant === 'zuid' ? rijVan(kaart, c) : kolomVan(kaart, c);
      const helft = Math.floor(kaart.n / 2);
      return f.kant === 'noord' || f.kant === 'west' ? x < helft : x >= kaart.n - helft;
    }
    case 'hoek': return inHoek(kaart, c);
    default: return undefined;
  }
}

/** Feiten die van twee plekken afhangen: a is van de verdachte, b van de genoemde persoon. */
export function paarFeit(kaart: Kaart, a: number, b: number, f: Feit): boolean | undefined {
  const dr = rijVan(kaart, a) - rijVan(kaart, b);
  const dk = kolomVan(kaart, a) - kolomVan(kaart, b);
  switch (f.type) {
    case 'samen': return kaart.kamerVan[a] === kaart.kamerVan[b];
    case 'schuinNaast': return schuinNaast(kaart, a, b);
    case 'richting':
      return f.richting === 'hoger' ? dr < 0 : f.richting === 'lager' ? dr > 0 : f.richting === 'links' ? dk < 0 : dk > 0;
    case 'windstreek': return (f.ns === 'noord' ? dr < 0 : dr > 0) && (f.ow === 'west' ? dk < 0 : dk > 0);
    case 'afstand': return Math.abs(f.as === 'rij' ? dr : dk) === f.aantal;
    default: return undefined;
  }
}

export const genoemde = (f: Feit): string | null => ('met' in f ? f.met : 'van' in f ? f.van : null);

/** Klopt dit feit in een volledige opstelling? */
export function feitWaar(p: Omit<Puzzel, 'aanwijzingen'>, pos: Opstelling, wie: string | null, f: Feit): boolean {
  const { kaart, spelers } = p;
  const kamerVan = (c: number) => kaart.kamerVan[c]!;
  if (f.type === 'kamerLeeg') return pos.every((c) => kaart.kamers[kamerVan(c)]!.id !== f.kamer);
  if (f.type === 'eenOp') return pos.filter((c) => soortOp(kaart, c) === f.soort).length === 1;

  const ik = spelers.findIndex((s) => s.id === wie);
  const c = pos[ik]!;
  const plek = plekFeit(kaart, c, f);
  if (f.type === 'enigeOp') return !!plek && pos.filter((d) => soortOp(kaart, d) === f.soort).length === 1;
  if (plek !== undefined) return plek;
  const ander = genoemde(f);
  if (ander !== null) return paarFeit(kaart, c, pos[spelers.findIndex((s) => s.id === ander)]!, f)!;

  const kamergenoten = spelers.filter((_, i) => i !== ik && kamerVan(pos[i]!) === kamerVan(c));
  if (f.type === 'alleen') return kamergenoten.length === 0;
  if (f.type === 'kantInKamer') return kamergenoten.some((s) => s.kant === f.kant);
  if (f.type === 'kenmerkInKamer') return kamergenoten.some((s) => s.kenmerken.includes(f.kenmerk));
  throw new Error(`onbekend feit: ${f.type}`);
}

/** Eén persoon per rij en kolom, alleen op begaanbare vakjes, precies twee mensen in de kamer van het slachtoffer. */
export function geldigeOpstelling(p: Omit<Puzzel, 'aanwijzingen'>, pos: Opstelling): boolean {
  const { kaart, spelers } = p;
  const rijen = new Set(pos.map((c) => rijVan(kaart, c)));
  const kolommen = new Set(pos.map((c) => kolomVan(kaart, c)));
  return (
    pos.length === kaart.n &&
    rijen.size === kaart.n &&
    kolommen.size === kaart.n &&
    pos.every((c) => isBegaanbaar(kaart, c)) &&
    inKamerVanSlachtoffer(p, pos).length === 2 &&
    spelers.length === kaart.n
  );
}

export function inKamerVanSlachtoffer(p: Omit<Puzzel, 'aanwijzingen'>, pos: Opstelling): string[] {
  const v = p.spelers.findIndex((s) => s.id === p.slachtoffer);
  const kamer = p.kaart.kamerVan[pos[v]!];
  return p.spelers.filter((_, i) => p.kaart.kamerVan[pos[i]!] === kamer).map((s) => s.id);
}

export const isOplossing = (p: Puzzel, pos: Opstelling) =>
  geldigeOpstelling(p, pos) && p.aanwijzingen.every((a) => feitWaar(p, pos, a.wie, a.feit));
