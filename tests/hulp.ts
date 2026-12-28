import { alleFeiten, algemeneFeiten } from '../src/engine/clues.ts';
import type { Aanwijzing, Kaart, Puzzel, Speler } from '../src/engine/model.ts';
import { maakOpstelling } from '../src/engine/generate.ts';
import { feitWaar, isBegaanbaar, isOplossing } from '../src/engine/rules.ts';
import { maakRng } from '../src/engine/rng.ts';

export const speler = (id: string, kant: 'A' | 'B' | null = null, ...kenmerken: string[]): Speler => ({ id, kant, kenmerken });

/** Alle opstellingen proberen, zonder slimmigheid. */
export function brute(p: Puzzel): number[][] {
  const { n } = p.kaart;
  const uit: number[][] = [];
  const pos: number[] = [];
  const probeer = (i: number) => {
    if (i === n) { if (isOplossing(p, pos)) uit.push([...pos]); return; }
    for (let c = 0; c < n * n; c++) {
      if (!isBegaanbaar(p.kaart, c) || pos.some((d) => d % n === c % n || Math.floor(d / n) === Math.floor(c / n))) continue;
      pos.push(c);
      probeer(i + 1);
      pos.pop();
    }
  };
  probeer(0);
  return uit;
}

/** Puzzel met willekeurige ware aanwijzingen van alle soorten; heeft vaak meer dan één oplossing. */
export function losseflodder(kaart: Kaart, seed: string, feitenPerPersoon: number): { p: Puzzel; pos: number[] } {
  const rng = maakRng(seed);
  const spelers = Array.from({ length: kaart.n }, (_, i) =>
    speler(`p${i}`, (['A', 'B', null] as const)[i % 3], ...['bril', 'baard', 'hoed'].filter(() => rng.volgende() < 0.35)),
  );
  const basis = { kaart, spelers, slachtoffer: 'p0' };
  let pos: number[] | null = null;
  while (!pos) pos = maakOpstelling(basis, 'p1', rng);
  const aanwijzingen: Aanwijzing[] = spelers.slice(1).flatMap((s) => {
    const waar = alleFeiten(basis, s.id).filter((f) => feitWaar(basis, pos, s.id, f));
    const types = rng.schud([...new Set(waar.map((f) => f.type))]).slice(0, feitenPerPersoon);
    return types.map((t) => ({ wie: s.id, feit: rng.kies(waar.filter((f) => f.type === t)) }));
  });
  const extra = algemeneFeiten(basis, pos);
  if (extra.length && rng.volgende() < 0.5) aanwijzingen.push({ wie: null, feit: rng.kies(extra) });
  return { p: { ...basis, aanwijzingen }, pos };
}
