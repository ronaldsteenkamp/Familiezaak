import { algemeneFeiten, gewicht, wareFeiten } from './clues.ts';
import { redeneer, type Uitkomst } from './deduce.ts';
import type { Aanwijzing, Kaart, Niveau, PersoonsFeit, Puzzel, Speler, Zaak } from './model.ts';
import { geldigeOpstelling, genoemde, isBegaanbaar, isWater, paarFeit, plekFeit } from './rules.ts';
import { maakRng, type Rng } from './rng.ts';
import { zoekOplossingen } from './solver.ts';

/** Ophogen bij elke wijziging die een andere zaak kan opleveren. */
export const GENERATOR_VERSIE = 4;

export type Opdracht = {
  seed: string;
  kaart: Kaart;
  niveau: Niveau;
  spelers: Speler[];
  slachtoffer: string;
  dader: string;
  /** Wie er in het water hoort te staan. */
  duiker?: string;
  wapen: string;
  maxPogingen?: number;
  /** Soorten die op deze kaart een andere soort zijn geworden, nodig voor reservezaken. */
  vervangen?: Record<string, string>;
};

type Basis = Omit<Puzzel, 'aanwijzingen'>;

export function maakOpstelling(p: Basis, dader: string, rng: Rng, duiker?: string): number[] | null {
  const { kaart, spelers } = p;
  const { n } = kaart;
  const plekken: number[] = [];
  const vrij = new Set(Array.from({ length: n }, (_, i) => i));
  const vul = (r: number): boolean => {
    if (r === n) return true;
    for (const k of rng.schud([...vrij])) {
      if (!isBegaanbaar(kaart, r * n + k)) continue;
      plekken.push(r * n + k);
      vrij.delete(k);
      if (vul(r + 1)) return true;
      plekken.pop();
      vrij.add(k);
    }
    return false;
  };
  if (!vul(0)) return null;

  const perKamer = kaart.kamers.map((_, i) => plekken.filter((c) => kaart.kamerVan[c] === i));
  const nat = duiker ? plekken.filter((c) => isWater(kaart, c)) : [];
  const tweetallen = perKamer.filter((c) => c.length === 2 && (!duiker || nat.some((x) => !c.includes(x))));
  if (!tweetallen.length) return null;
  const [a, b] = rng.schud(rng.kies(tweetallen));
  const duikt = duiker ? rng.kies(nat.filter((c) => c !== a && c !== b)) : -1;
  const rest = rng.schud(plekken.filter((c) => c !== a && c !== b && c !== duikt));
  const pos = spelers.map((s) => (s.id === p.slachtoffer ? a! : s.id === dader ? b! : s.id === duiker ? duikt : rest.pop()!));
  return geldigeOpstelling(p, pos) ? pos : null;
}

const pastBijNiveau = (u: Uitkomst, niveau: Niveau) => {
  const zwaar = u.stappen.filter((s) => s.zwaarte >= 3).length;
  if (niveau === 'makkelijk') return u.zwaarte <= 2;
  if (niveau === 'normaal') return u.zwaarte === 3;
  return u.zwaarte === 4 || zwaar >= 4;
};
const PLAFOND: Record<Niveau, number> = { makkelijk: 2, normaal: 3, moeilijk: 4 };

export function maakZaak(o: Opdracht): Zaak | null {
  const { kaart, niveau, spelers } = o;
  if (spelers.length !== kaart.n) throw new Error('aantal personen past niet bij de kaart');
  const rng = maakRng(`${o.seed}|${kaart.id}|${niveau}|v${GENERATOR_VERSIE}`);
  const basis: Basis = { kaart, spelers, slachtoffer: o.slachtoffer };
  for (let poging = 0; poging < (o.maxPogingen ?? 150); poging++) {
    const pos = maakOpstelling(basis, o.dader, rng, o.duiker);
    const gevonden = pos && kiesAanwijzingen(basis, pos, niveau, rng);
    if (!pos || !gevonden) continue;
    const { aanwijzingen, uitkomst } = gevonden;
    // Tweede, onafhankelijke controle: de solver moet dezelfde ene oplossing vinden.
    const oplossingen = zoekOplossingen({ ...basis, aanwijzingen });
    if (oplossingen.length !== 1 || oplossingen[0]!.some((c, i) => c !== pos[i])) continue;
    return {
      id: `${kaart.id}-${niveau}-${o.seed}`,
      seed: o.seed,
      generatorVersie: GENERATOR_VERSIE,
      kaart: kaart.id,
      locatie: kaart.locatie,
      n: kaart.n,
      niveau,
      spelers,
      slachtoffer: o.slachtoffer,
      dader: o.dader,
      wapen: o.wapen,
      aanwijzingen,
      oplossing: Object.fromEntries(
        spelers.map((s, i) => [s.id, [Math.floor(pos[i]! / kaart.n), pos[i]! % kaart.n] as [number, number]]),
      ),
      zwaarte: uitkomst.zwaarte,
      stappen: uitkomst.stappen.length,
    };
  }
  return null;
}

function kiesAanwijzingen(basis: Basis, pos: number[], niveau: Niveau, rng: Rng) {
  const { kaart, spelers } = basis;
  const verdachten = spelers.filter((s) => s.id !== basis.slachtoffer);
  const waar = new Map(verdachten.map((s) => [s.id, wareFeiten(basis, pos, s.id, niveau)]));
  const algemeen = rng.schud(algemeneFeiten(basis, pos)).filter((f) => niveau !== 'makkelijk' || f.type === 'kamerLeeg');
  const kaartjes = new Map<string, PersoonsFeit[]>(verdachten.map((s) => [s.id, []]));
  const extra: Aanwijzing[] = [];

  // Liever niet steeds dezelfde soort, en nooit twee mensen met exact dezelfde zin.
  const maxPerSoort = Math.max(2, Math.ceil(kaart.n / 3));
  // Kale coördinaten zijn sterk maar saai, dus daar mogen er maar weinig van zijn.
  const maxLijn = kaart.n >= 10 ? 5 : Math.floor(kaart.n / 3);
  const isLijn = (f: PersoonsFeit) => f.type === 'rij' || f.type === 'kolom';
  const kies = (wie: string, filter: (f: PersoonsFeit) => boolean = () => true): PersoonsFeit | null => {
    const gebruikt = [...kaartjes.values()].flat();
    const eigen = kaartjes.get(wie)!;
    const opties = waar.get(wie)!.filter(
      (f) =>
        gebruikt.filter((g) => g.type === f.type).length < (f.type === 'afstand' ? 2 : maxPerSoort) &&
        !(isLijn(f) && gebruikt.filter(isLijn).length >= maxLijn) &&
        !eigen.some((g) => g.type === f.type || dubbelop(g, f)) &&
        !gebruikt.some((g) => JSON.stringify(g) === JSON.stringify(f)) &&
        // Niet A over B en B over A met dezelfde relatie.
        !(genoemde(f) && kaartjes.get(genoemde(f)!)?.some((g) => g.type === f.type && genoemde(g) === wie)) &&
        filter(f),
    );
    if (!opties.length) return null;
    const perSoort = new Map<string, number>();
    for (const f of opties) perSoort.set(f.type, (perSoort.get(f.type) ?? 0) + 1);
    return rng.weeg(opties, (f) => gewicht(f.type, niveau) / perSoort.get(f.type)! / (1 + gebruikt.filter((g) => g.type === f.type).length));
  };

  const lijst = (): Aanwijzing[] => [
    ...verdachten.flatMap((s) => kaartjes.get(s.id)!.map((feit) => ({ wie: s.id, feit }))),
    ...extra,
  ];
  const probeer = () => redeneer({ ...basis, aanwijzingen: lijst() }, { maxZwaarte: PLAFOND[niveau] });

  for (const s of rng.schud(verdachten)) {
    const f = kies(s.id);
    if (!f) return null;
    kaartjes.get(s.id)!.push(f);
  }

  let uitkomst = probeer();
  for (let ronde = 0; !uitkomst.opgelost; ronde++) {
    if (ronde > kaart.n * 4) return null;
    const open = spelers.map((s, i) => ({ s, over: uitkomst.over[i]! })).filter((x) => x.over.length > 1);
    const { s, over } = rng.kies(open);
    if (s.id === basis.slachtoffer) {
      if (extra.length < 2 && algemeen.length && rng.volgende() < 0.3) {
        extra.push({ wie: null, feit: algemeen.pop()! });
        uitkomst = probeer();
      }
      continue;
    }
    const eigen = kaartjes.get(s.id)!;
    if (eigen.length === 2) eigen.splice(rng.geheel(2), 1);
    // Alleen feiten die echt iets uitsluiten van wat nu nog kan.
    const helpt = (f: PersoonsFeit) => {
      if (plekFeit(kaart, 0, f) !== undefined) return over.some((c) => !plekFeit(kaart, c, f));
      const ander = genoemde(f);
      if (ander === null) return true;
      const van = uitkomst.over[spelers.findIndex((x) => x.id === ander)]!;
      return over.some((c) => !van.some((d) => paarFeit(kaart, c, d, f)));
    };
    const f = kies(s.id, helpt) ?? kies(s.id);
    if (f) eigen.push(f);
    if (!eigen.length) return null;
    uitkomst = probeer();
  }

  // Overbodige feiten weghalen zolang de zaak oplosbaar blijft.
  for (let i = extra.length - 1; i >= 0; i--) {
    const [weg] = extra.splice(i, 1);
    const u = probeer();
    if (u.opgelost) uitkomst = u;
    else extra.splice(i, 0, weg!);
  }
  for (const s of rng.schud(verdachten)) {
    const eigen = kaartjes.get(s.id)!;
    for (let i = eigen.length - 1; i >= 0 && eigen.length > 1; i--) {
      const [weg] = eigen.splice(i, 1);
      const u = probeer();
      if (u.opgelost) uitkomst = u;
      else eigen.splice(i, 0, weg!);
    }
  }
  if (!pastBijNiveau(uitkomst, niveau)) return null;
  const soorten = new Set(lijst().map((a) => a.feit.type));
  if (soorten.size < Math.min(4, kaart.n - 2)) return null;
  return { aanwijzingen: lijst(), uitkomst };
}

/** Twee feiten die samen op één kaartje onzin of herhaling geven. */
function dubbelop(a: PersoonsFeit, b: PersoonsFeit): boolean {
  const t = [a.type, b.type].sort().join('+');
  if (['inKamer+nietInKamer', 'enigeOp+op', 'samen+schuinNaast', 'alleen+samen', 'alleen+schuinNaast', 'helft+rij', 'helft+kolom'].includes(t)) return true;
  return genoemde(a) !== null && genoemde(a) === genoemde(b);
}
