import type { Kaart, Kamer, Opening, Voorwerp } from '../engine/model.ts';
import { maakRng } from '../engine/rng.ts';
import { VOORWERPEN, type VoorwerpSoort } from './voorwerpen.ts';

const PER_TEKEN = new Map(Object.entries(VOORWERPEN as Record<string, VoorwerpSoort>).flatMap(([id, v]) => (v.teken ? [[v.teken, id] as const] : [])));

export function maakKaart(locatie: string, kamers: Record<string, Omit<Kamer, 'id'>>, tekening: string): Kaart {
  const regels = tekening.trim().split('\n').map((r) => r.trim().split(/\s+/));
  const n = regels.length;
  const grond = regels.map((r) => r[0]!).join('');
  const spul = regels.map((r) => r[1]!).join('');
  if (grond.length !== n * n || spul.length !== n * n) throw new Error(`kaart ${locatie} ${n}: niet vierkant`);

  const letters = [...new Set(grond)];
  const lijst = letters.map((id) => {
    if (!kamers[id]) throw new Error(`kaart ${locatie} ${n}: onbekende kamer ${id}`);
    return { id, ...kamers[id] };
  });

  const voorwerpOp: number[] = Array(n * n).fill(-1);
  const voorwerpen: Voorwerp[] = [];
  for (let c = 0; c < n * n; c++) {
    if (spul[c] === '.' || voorwerpOp[c]! >= 0) continue;
    const soort = PER_TEKEN.get(spul[c]!);
    if (!soort) throw new Error(`kaart ${locatie} ${n}: onbekend voorwerp ${spul[c]}`);
    const cellen = [c];
    voorwerpOp[c] = voorwerpen.length;
    for (const x of cellen)
      for (const b of [x - n, x + n, x % n ? x - 1 : -1, x % n < n - 1 ? x + 1 : -1])
        if (spul[b] === spul[c] && grond[b] === grond[c] && voorwerpOp[b]! < 0) {
          voorwerpOp[b] = voorwerpen.length;
          cellen.push(b);
        }
    voorwerpen.push({ soort, cellen, begaanbaar: !!(VOORWERPEN as Record<string, VoorwerpSoort>)[soort]!.op });
  }

  const id = `${locatie}-${n}`;
  const kamerVan = [...grond].map((l) => letters.indexOf(l));
  return { id, locatie, n, kamers: lijst, kamerVan, voorwerpen, voorwerpOp, openingen: maakOpeningen(id, n, lijst, kamerVan) };
}

/**
 * Zet deuren tussen kamers en ramen in buitenmuren, altijd op dezelfde plek voor dezelfde kaart.
 * Tussen twee buitenruimtes (dek en water, terras en gazon) komt een hekje in plaats van een deur.
 */
export function maakOpeningen(id: string, n: number, kamers: Kamer[], kamerVan: number[]): Opening[] {
  const rng = maakRng(`openingen-${id}`);
  const muren = new Map<string, { a: number; b: number; plek: Omit<Opening, 'soort'> }[]>();
  for (let r = 0; r <= n; r++)
    for (let k = 0; k <= n; k++) {
      const hier = r < n && k < n ? kamerVan[r * n + k]! : -1;
      const zijden: ['h' | 'v', number][] = [];
      if (k < n) zijden.push(['h', r > 0 ? kamerVan[(r - 1) * n + k]! : -1]);
      if (r < n) zijden.push(['v', k > 0 ? kamerVan[r * n + k - 1]! : -1]);
      for (const [as, daar] of zijden) {
        if (hier === daar) continue;
        const [a, b] = [Math.min(hier, daar), Math.max(hier, daar)];
        const sleutel = `${a},${b}`;
        muren.set(sleutel, [...(muren.get(sleutel) ?? []), { a, b, plek: { as, r, k } }]);
      }
    }

  const uit: Opening[] = [];
  const groep = kamers.map((_, i) => i);
  const paren = rng.schud([...muren.values()]);
  // Eerst genoeg deuren om overal te kunnen komen, daarna af en toe een extra.
  for (const muur of paren) {
    const { a, b } = muur[0]!;
    if (a < 0) continue;
    const nieuw = groep[a] !== groep[b];
    if (!nieuw && rng.volgende() > 0.35) continue;
    if (nieuw) {
      const oud = groep[b];
      groep.forEach((g, i) => { if (g === oud) groep[i] = groep[a]!; });
    }
    uit.push({ soort: kamers[a]!.buiten && kamers[b]!.buiten ? 'hekje' : 'deur', ...rng.kies(muur).plek });
  }
  for (const muur of paren) {
    const { a, b } = muur[0]!;
    if (a >= 0 || kamers[b]!.buiten) continue;
    const aantal = muur.length > 6 ? 2 : 1;
    for (const m of rng.schud(muur).slice(0, aantal)) uit.push({ soort: 'raam', ...m.plek });
  }
  return uit;
}
