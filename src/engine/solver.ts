import type { Puzzel } from './model.ts';
import { genoemde, isBegaanbaar, isOplossing, kolomVan, paarFeit, plekFeit, rijVan, soortOp } from './rules.ts';

/**
 * Zoekt oplossingen met backtracking en stopt bij `max`. Kent alleen de regels en de aanwijzingen,
 * en deelt bewust geen code met de redeneerder: zo controleren ze elkaar.
 */
export function zoekOplossingen(p: Puzzel, max = 2, maxStappen = 3_000_000): number[][] {
  const { kaart, spelers } = p;
  const { n } = kaart;
  const index = new Map(spelers.map((s, i) => [s.id, i]));
  const v = index.get(p.slachtoffer)!;
  const alle = Array.from({ length: n * n }, (_, c) => c).filter((c) => isBegaanbaar(kaart, c));

  const kan = spelers.map((s) =>
    alle.filter((c) =>
      p.aanwijzingen.every((a) => {
        if (a.wie === s.id) return plekFeit(kaart, c, a.feit) ?? true;
        if (a.feit.type === 'kamerLeeg') return kaart.kamers[kaart.kamerVan[c]!]!.id !== a.feit.kamer;
        return a.feit.type !== 'enigeOp' || soortOp(kaart, c) !== a.feit.soort;
      }),
    ),
  );
  const paren = p.aanwijzingen.flatMap((a) => {
    const ander = genoemde(a.feit);
    return a.wie !== null && ander !== null ? [{ i: index.get(a.wie)!, j: index.get(ander)!, feit: a.feit }] : [];
  });
  const alleen = new Set(p.aanwijzingen.filter((a) => a.feit.type === 'alleen').map((a) => index.get(a.wie!)!));

  const pos: number[] = Array(spelers.length).fill(-1);
  const rij: boolean[] = Array(n).fill(false);
  const kolom: boolean[] = Array(n).fill(false);
  const uit: number[][] = [];
  let stappen = 0;

  const past = (i: number, c: number): boolean => {
    if (rij[rijVan(kaart, c)] || kolom[kolomVan(kaart, c)]) return false;
    let genoten = 0;
    let slachtofferHier = i === v;
    for (let j = 0; j < pos.length; j++) {
      if (pos[j]! < 0 || kaart.kamerVan[pos[j]!] !== kaart.kamerVan[c]) continue;
      genoten++;
      if (j === v) slachtofferHier = true;
      if (alleen.has(i) || alleen.has(j)) return false;
    }
    if (slachtofferHier && genoten > 1) return false;
    return paren.every((q) => {
      if (q.i === i && pos[q.j]! >= 0) return paarFeit(kaart, c, pos[q.j]!, q.feit);
      if (q.j === i && pos[q.i]! >= 0) return paarFeit(kaart, pos[q.i]!, c, q.feit);
      return true;
    });
  };

  const zoek = (over: number): void => {
    if (++stappen > maxStappen) throw new Error('solver: te veel stappen');
    if (!over) {
      if (isOplossing(p, pos)) uit.push([...pos]);
      return;
    }
    let beste = -1;
    let keus: number[] = [];
    for (let i = 0; i < pos.length; i++) {
      if (pos[i]! >= 0) continue;
      const mogelijk = kan[i]!.filter((c) => past(i, c));
      if (beste < 0 || mogelijk.length < keus.length) [beste, keus] = [i, mogelijk];
      if (!mogelijk.length) return;
    }
    for (const c of keus) {
      pos[beste] = c;
      rij[rijVan(kaart, c)] = kolom[kolomVan(kaart, c)] = true;
      zoek(over - 1);
      pos[beste] = -1;
      rij[rijVan(kaart, c)] = kolom[kolomVan(kaart, c)] = false;
      if (uit.length >= max) return;
    }
  };
  zoek(spelers.length);
  return uit;
}
