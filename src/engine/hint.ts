import { redeneer, type Stap } from './deduce.ts';
import type { Aanwijzing, Puzzel } from './model.ts';

export type Hint = {
  wie: string;
  cel: number;
  /** De laatste stap ging over deze rij of kolom: kijk daar in plaats van naar de persoon. */
  lijn?: { as: 'rij' | 'kolom'; welke: number };
  /** Alleen de aanwijzingen die nodig zijn; `stappen` verwijst hiernaar. */
  puzzel: Puzzel;
  /** De redenering, in volgorde. De laatste stap plaatst `wie`. */
  stappen: Stap[];
};

/** Zoekt vanaf een foutloos bord de makkelijkste volgende persoon, met een zo kort mogelijke redenering. Het slachtoffer komt altijd als laatste. */
export function maakHint(puzzel: Puzzel, plaatsen: Readonly<Record<string, number>>): Hint | null {
  const begin = puzzel.spelers.map((s) => plaatsen[s.id] ?? null);
  const dode = puzzel.spelers.findIndex((s) => s.id === puzzel.slachtoffer);
  const alleenDode = begin.every((c, i) => c !== null || i === dode);
  // Liever een redenering die ook onderweg niet op het slachtoffer steunt.
  const lengte = (h: Hint) => h.stappen.length + (!alleenDode && h.stappen.some((s) => s.geplaatst?.wie === dode && begin[dode] === null) ? 1000 : 0);
  for (let maxZwaarte = 1; maxZwaarte <= 4; maxZwaarte++) {
    const eersten = redeneer(puzzel, { begin, maxZwaarte }).stappen.filter((s) => s.geplaatst && begin[s.geplaatst.wie] === null && (alleenDode || s.geplaatst.wie !== dode));
    if (!eersten.length) continue;
    const opties = eersten.slice(0, 4).map((s) => kortste(puzzel, begin, s.geplaatst!, maxZwaarte));
    return opties.reduce((a, b) => (lengte(b) < lengte(a) ? b : a));
  }
  return null;
}

function kortste(puzzel: Puzzel, begin: (number | null)[], doel: { wie: number; cel: number }, maxZwaarte: number): Hint {
  const plaatst = (aanwijzingen: readonly Aanwijzing[]) => {
    const { stappen } = redeneer({ ...puzzel, aanwijzingen }, { begin, maxZwaarte });
    const i = stappen.findIndex((s) => s.geplaatst?.wie === doel.wie);
    return i < 0 ? null : stappen.slice(0, i + 1);
  };
  // Laat aanwijzingen weg die voor deze zet niet nodig zijn.
  let nodig = [...puzzel.aanwijzingen];
  let stappen = plaatst(nodig)!;
  for (const a of puzzel.aanwijzingen) {
    const zonder = nodig.filter((x) => x !== a);
    const s = plaatst(zonder);
    if (s) [nodig, stappen] = [zonder, s];
  }
  const keten = bewijsketen(stappen, begin, puzzel.kaart.n);
  const laatste = keten.at(-2);
  return {
    wie: puzzel.spelers[doel.wie]!.id,
    cel: doel.cel,
    lijn: laatste?.techniek === 'enigeInLijn' && laatste.wie[0] === doel.wie ? { as: laatste.lijn!.as, welke: laatste.lijn!.welke[0]! } : undefined,
    puzzel: { ...puzzel, aanwijzingen: nodig },
    stappen: keten,
  };
}

/** Loopt vanaf de laatste stap terug en houdt alleen de stappen over waar die op steunt. */
function bewijsketen(stappen: Stap[], begin: (number | null)[], n: number): Stap[] {
  const houd = new Set<number>([stappen.length - 1]);
  const gezien = new Set<string>();
  const volg = (wie: number, voor: number, lijn?: { as: 'rij' | 'kolom'; welke: number[] }) => {
    if (begin[wie] !== null) return;
    const sleutel = `${wie}|${voor}|${lijn ? lijn.as + lijn.welke : ''}`;
    if (gezien.has(sleutel)) return;
    gezien.add(sleutel);
    for (let j = 0; j < voor; j++) {
      const s = stappen[j]!;
      const raakt = s.weg.some(
        (w) => w.wie === wie && (!lijn || lijn.welke.includes(lijn.as === 'rij' ? Math.floor(w.cel / n) : w.cel % n)),
      );
      if (!raakt) continue;
      houd.add(j);
      if (s.lijn?.geteld === 'lijnen') begin.forEach((_, o) => !s.wie.includes(o) && volg(o, j, s.lijn));
      else for (const o of s.wie) if (o !== wie) volg(o, j);
    }
  };
  volg(stappen.at(-1)!.geplaatst!.wie, stappen.length - 1);
  return stappen.filter((_, i) => houd.has(i));
}
