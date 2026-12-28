import type { Benaming, Kaart } from '../engine/model.ts';
import { maakRng } from '../engine/rng.ts';
import type { Familie } from '../family/model.ts';
import { HUISDIEREN, voorwerpSoort } from './voorwerpen.ts';

/**
 * Wat een familie aan een kaart verandert. Een huisdier neemt de plek in van één gewoon voorwerp, en een eigen
 * voorwerp krijgt alleen een andere naam. De puzzelmotor hoeft er dus niets van te weten.
 */
export type Aankleding = { vervangen: Record<string, string>; namen: Record<string, Benaming> };

const isDier = (soort: string) => (HUISDIEREN as readonly string[]).includes(soort);
const aantal = (kaart: Kaart, soort: string) => kaart.voorwerpen.filter((v) => v.soort === soort).length;

export function kiesAankleding(f: Pick<Familie, 'huisdieren' | 'voorwerpen'>, kaart: Kaart, seed: string): Aankleding {
  const rng = maakRng(`aankleding|${seed}`);
  const uit: Aankleding = { vervangen: {}, namen: {} };
  for (const v of f.voorwerpen) {
    // Zonder lidwoord ("oma's stoel") kan er maar één van zijn.
    const hier = aantal(kaart, v.soort);
    if (v.naam.trim() && hier && (v.lidwoord || hier === 1)) uit.namen[v.soort] = { naam: v.naam.trim(), lidwoord: v.lidwoord };
  }
  const max = kaart.n <= 6 ? 1 : kaart.n <= 8 ? 2 : 3;
  // Van elke diersoort hooguit één, anders is niet duidelijk over welk dier een aanwijzing gaat.
  const dieren = rng.schud(f.huisdieren).filter((d, i, l) => l.findIndex((x) => x.soort === d.soort) === i).slice(0, max);
  const vrij = rng.schud(
    kaart.voorwerpen.filter(
      (v) => !v.begaanbaar && v.cellen.length === 1 && aantal(kaart, v.soort) === 1 && !isDier(v.soort) && !uit.namen[v.soort] && kaart.kamers[kaart.kamerVan[v.cellen[0]!]!]!.naam !== 'water',
    ),
  ).map((v) => v.soort);
  // Staat er al een dier op de kaart, dan maakt dat als eerste plaats.
  vrij.push(...kaart.voorwerpen.map((v) => v.soort).filter((s) => isDier(s) && !dieren.some((d) => d.soort === s)));
  for (const d of dieren) {
    if (!aantal(kaart, d.soort)) {
      const oud = vrij.pop();
      if (!oud) continue;
      uit.vervangen[oud] = d.soort;
    }
    const v = voorwerpSoort(d.soort);
    if (d.naam.trim()) uit.namen[d.soort] = { naam: `${d.naam.trim()} ${v.lidwoord} ${v.naam}`, lidwoord: '' };
  }
  return uit;
}

export function kleedAan(kaart: Kaart, a: Aankleding | undefined): Kaart {
  if (!a) return kaart;
  return { ...kaart, benaming: a.namen, voorwerpen: kaart.voorwerpen.map((v) => (a.vervangen[v.soort] ? { ...v, soort: a.vervangen[v.soort]! } : v)) };
}
