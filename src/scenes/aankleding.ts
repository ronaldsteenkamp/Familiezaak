import type { Benaming, Kaart } from '../engine/model.ts';
import { maakRng } from '../engine/rng.ts';
import type { Familie } from '../family/model.ts';
import { HUISDIEREN, voorwerpSoort, WISSEL } from './voorwerpen.ts';

/**
 * Wat er per zaak aan een kaart verandert. Een deel van de voorwerpen wisselt met iets anders uit WISSEL. Een huisdier neemt de plek in van één gewoon voorwerp, en een eigen
 * voorwerp krijgt alleen een andere naam. De puzzelmotor hoeft er dus niets van te weten.
 */
export type Aankleding = { vervangen: Record<string, string>; namen: Record<string, Benaming> };

const ICONEN = new Set(['kampvuur', 'dinoskelet', 'stoomketel', 'paneel', 'popcornmachine', 'kanon', 'telescoop', 'stuurwiel']);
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
  // Een zelfgetekend huis blijft zoals het is getekend.
  if (!kaart.naam) {
    const eigen = new Set(f.voorwerpen.filter((v) => v.naam.trim()).map((v) => v.soort));
    const bezet = new Set(kaart.voorwerpen.map((v) => v.soort));
    for (const soort of rng.schud([...bezet])) {
      if (eigen.has(soort)) continue;
      const maten = kaart.voorwerpen.filter((v) => v.soort === soort).map((v) => v.cellen.length);
      const kan = ((WISSEL as Record<string, readonly string[]>)[soort] ?? []).filter((s) => !bezet.has(s) && maten.every((m) => voorwerpSoort(s).maten.includes(m)));
      const vanFamilie = kan.filter((s) => eigen.has(s));
      if (!kan.length || (!vanFamilie.length && rng.volgende() > 0.55)) continue;
      const nieuw = rng.kies(vanFamilie.length ? vanFamilie : kan);
      bezet.add(nieuw);
      uit.vervangen[soort] = nieuw;
      const v = f.voorwerpen.find((x) => x.soort === nieuw && x.naam.trim());
      if (v && (v.lidwoord || maten.length === 1)) uit.namen[nieuw] = { naam: v.naam.trim(), lidwoord: v.lidwoord };
    }
  }
  const max = kaart.n <= 6 ? 1 : kaart.n <= 8 ? 2 : 3;
  // Van elke diersoort hooguit één, anders is niet duidelijk over welk dier een aanwijzing gaat.
  const dieren = rng.schud(f.huisdieren).filter((d, i, l) => l.findIndex((x) => x.soort === d.soort) === i).slice(0, max);
  const vrij = rng.schud(
    kaart.voorwerpen.filter(
      (v) => !v.begaanbaar && v.cellen.length === 1 && aantal(kaart, v.soort) === 1 && !isDier(v.soort) && !uit.namen[v.soort] && !uit.namen[uit.vervangen[v.soort] ?? ''] && kaart.kamers[kaart.kamerVan[v.cellen[0]!]!]!.naam !== 'water',
    ),
  ).map((v) => v.soort);
  // Wat een plek bijzonder maakt, zoals het kampvuur, gaat er pas als laatste af voor een dier.
  vrij.sort((a, b) => Number(ICONEN.has(b)) - Number(ICONEN.has(a)));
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
