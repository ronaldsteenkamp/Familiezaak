import type { Aanwijzing, Kaart, Zaak } from '../engine/model.ts';
import type { Bezetting } from '../family/bezetting.ts';
import { kleedAan, type Aankleding } from '../scenes/aankleding.ts';
import { zoekKaart } from '../scenes/kaarten.ts';
import type { Dag } from './dag.ts';
import { genoemde, isBegaanbaar } from '../engine/rules.ts';

export type Bord = {
  /** Vakje per geplaatste persoon. */
  plaatsen: Record<string, number>;
  /** Vakjes met een potloodnotitie, per persoon. */
  notities: Record<string, number[]>;
  /** Alleen de eigen kruisjes. Automatische worden steeds berekend en verdwijnen dus vanzelf. */
  kruisjes: number[];
};
export type Toon = 'moord' | 'mild';

/** Zelf geschreven bij een eigen zaak. Leeg: de standaardtekst. */
export type EigenTekst = { titel: string; inleiding: string; slot: string };

export type Spel = {
  id: string;
  zaak: Zaak;
  /** Ontbreekt bij zaken van voor de eigen familie: dan is het de demofamilie. */
  bezetting?: Bezetting;
  /** Huisdieren en eigen voorwerpen op de kaart van deze zaak. */
  aankleding?: Aankleding;
  /** Bij een eigen huis: de plattegrond zoals die was toen de zaak begon. */
  kaart?: Kaart;
  eigen?: EigenTekst;
  /** Alleen bij de dagelijkse zaak en feestzaken. */
  dag?: Dag;
  toon: Toon;
  bord: Bord;
  vorige: Bord[];
  /** Afgevinkte aanwijzingen, als plaats in `zaak.aanwijzingen`. */
  afgevinkt: number[];
  seconden: number;
  hints: number;
  fouten: number;
  klaar: boolean;
  gewijzigd: number;
};

export const kaartVan = (s: Spel) => kleedAan(s.kaart ?? zoekKaart(s.zaak.locatie, s.zaak.n), s.aankleding);

export const LEEG_BORD: Bord = { plaatsen: {}, notities: {}, kruisjes: [] };
export const nieuwSpel = (zaak: Zaak, toon: Toon, nu: number, bezetting?: Bezetting): Spel => ({
  id: zaak.id, zaak, bezetting, toon, bord: LEEG_BORD, vorige: [], afgevinkt: [], seconden: 0, hints: 0, fouten: 0, klaar: false, gewijzigd: nu,
});

const zonder = <T,>(lijst: readonly T[], x: T) => lijst.filter((y) => y !== x);
export const wieStaatOp = (b: Bord, cel: number) => Object.keys(b.plaatsen).find((id) => b.plaatsen[id] === cel) ?? null;
export const notitiesOp = (b: Bord, cel: number) => Object.keys(b.notities).filter((id) => b.notities[id]!.includes(cel));

/** Vakjes in de rij en kolom van geplaatste personen. */
export function autoKruisjes(b: Bord, n: number): Set<number> {
  const uit = new Set<number>();
  for (const c of Object.values(b.plaatsen))
    for (let i = 0; i < n; i++) {
      uit.add(Math.floor(c / n) * n + i);
      uit.add(i * n + (c % n));
    }
  for (const c of Object.values(b.plaatsen)) uit.delete(c);
  return uit;
}

export function notitie(b: Bord, id: string, cel: number): Bord {
  if (wieStaatOp(b, cel)) return b;
  const mijn = b.notities[id] ?? [];
  return {
    ...b,
    notities: { ...b.notities, [id]: mijn.includes(cel) ? zonder(mijn, cel) : [...mijn, cel] },
    kruisjes: zonder(b.kruisjes, cel),
  };
}

/** Zet iemand neer. Staat diezelfde persoon daar al, dan gaat hij weer weg. */
export function plaats(b: Bord, id: string, cel: number): Bord {
  const plaatsen = { ...b.plaatsen };
  const stond = plaatsen[id];
  delete plaatsen[id];
  if (stond === cel) return { ...b, plaatsen };
  const ander = wieStaatOp(b, cel);
  if (ander) delete plaatsen[ander];
  plaatsen[id] = cel;
  return { ...b, plaatsen, kruisjes: zonder(b.kruisjes, cel) };
}

export function kruis(b: Bord, cel: number): Bord {
  if (wieStaatOp(b, cel)) return b;
  if (b.kruisjes.includes(cel)) return { ...b, kruisjes: zonder(b.kruisjes, cel) };
  return { ...wisNotities(b, cel), kruisjes: [...b.kruisjes, cel] };
}

const wisNotities = (b: Bord, cel: number): Bord => ({
  ...b,
  notities: Object.fromEntries(Object.entries(b.notities).map(([id, c]) => [id, zonder(c, cel)])),
});

export function gum(b: Bord, cel: number): Bord {
  const wie = wieStaatOp(b, cel);
  if (!wie) {
    const leeg = !b.kruisjes.includes(cel) && !notitiesOp(b, cel).length;
    return leeg ? b : { ...wisNotities(b, cel), kruisjes: zonder(b.kruisjes, cel) };
  }
  const plaatsen = { ...b.plaatsen };
  delete plaatsen[wie];
  return { ...b, plaatsen };
}

export const doe = (s: Spel, bord: Bord): Spel => (bord === s.bord ? s : { ...s, bord, vorige: [...s.vorige.slice(-199), s.bord] });
export const ongedaan = (s: Spel): Spel => (s.vorige.length ? { ...s, bord: s.vorige.at(-1)!, vorige: s.vorige.slice(0, -1) } : s);
export const opnieuw = (s: Spel): Spel => ({ ...doe(s, LEEG_BORD), afgevinkt: [] });

const plekVan = (z: Zaak, id: string) => z.oplossing[id]![0] * z.n + z.oplossing[id]![1];
/** Klopt alles wat er staat? Notities zijn maar gedachten en tellen niet mee. */
export function heeftFout({ zaak, bord }: Spel): boolean {
  const goed = new Set(zaak.spelers.map((s) => plekVan(zaak, s.id)));
  return Object.entries(bord.plaatsen).some(([id, c]) => c !== plekVan(zaak, id)) || bord.kruisjes.some((c) => goed.has(c));
}
export const iedereenStaat = ({ zaak, bord }: Spel) => zaak.spelers.every((s) => bord.plaatsen[s.id] !== undefined);
export const kanStaan = (kaart: Kaart, cel: number) => isBegaanbaar(kaart, cel);

export const tijdTekst = (s: number) =>
  `${s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}` : Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/**
 * Is deze aanwijzing uitgewerkt met wie er nu op het bord staan? De verdachte zelf moet er staan. Zegt de aanwijzing
 * ook iets over de plek van een ander, dan blijft hij staan tot die ander er ook staat.
 */
export function isUitgewerkt(kaart: Kaart, zaak: Pick<Zaak, 'spelers'>, plaatsen: Bord['plaatsen'], a: Aanwijzing): boolean {
  if (a.wie === null || plaatsen[a.wie] === undefined) return false;
  const f = a.feit;
  const ander = genoemde(f);
  if (ander !== null) return plaatsen[ander] !== undefined;
  if (f.type !== 'kantInKamer' && f.type !== 'kenmerkInKamer') return true;
  const kamer = kaart.kamerVan[plaatsen[a.wie]!];
  return zaak.spelers.some((s) => s.id !== a.wie && plaatsen[s.id] !== undefined && kaart.kamerVan[plaatsen[s.id]!] === kamer
    && (f.type === 'kantInKamer' ? s.kant === f.kant : s.kenmerken.includes(f.kenmerk)));
}
