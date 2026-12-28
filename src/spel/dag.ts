import { GENERATOR_VERSIE } from '../engine/generate.ts';
import { maakRng } from '../engine/rng.ts';
import type { Familie, Feest } from '../family/model.ts';
import { verdeelRollen, verdeelZelf, watOntbreekt, type Rolverdeling } from '../family/rolverdeling.ts';
import { kanOp } from '../scenes/eigen.ts';
import { LOCATIES } from '../scenes/kaarten.ts';
import { KLEINSTE } from '../scenes/niveaus.ts';
import { dagnummer, maatOp } from './datum.ts';
import type { EigenTekst, Toon } from './spel.ts';

/** Bij welke dag een zaak hoort. De versie is die van het familiepakket. */
export type Dag = { soort: 'dag' | 'feest'; datum: string; versie: string };
export type Dagzaak = { familie: Familie; locatie: string; n: number; toon: Toon; rollen: Rolverdeling; seed: string; dag: Dag; eigen?: EigenTekst };

export * from './datum.ts';

/** Is de familie te klein, dan wordt het bord kleiner, maar nooit kleiner dan 7 bij 7. */
function maatVoor(familie: Familie, n: number, locatie?: string): number {
  const m = (n < KLEINSTE ? [6, 5] : [10, 8, 7]).find((x) => x <= n && !watOntbreekt(familie, x) && (!locatie || kanOp(familie, locatie, x)));
  if (!m) throw new Error(watOntbreekt(familie, Math.min(n, KLEINSTE)) ?? watOntbreekt(familie, n) ?? 'Deze zaak past niet bij de familie.');
  return m;
}

/** Alles wat de zaak van de dag bepaalt. Zelfde dag, familie en versie: zelfde zaak op elk toestel. */
export function dagelijkseZaak(familie: Familie, versie: string, datum: string): Dagzaak {
  const n = maatVoor(familie, maatOp(datum));
  const dag = dagnummer(datum);
  const plekken = Object.keys(LOCATIES).filter((l) => kanOp({ locaties: [] }, l, n));
  const locatie = maakRng(`daglocatie|${Math.floor(dag / plekken.length)}`).schud(plekken)[dag % plekken.length]!;
  return {
    familie, n, locatie, toon: 'moord',
    rollen: verdeelRollen(familie, n, dag, 'dag'),
    seed: `dag-${datum}-${versie}-g${GENERATOR_VERSIE}`,
    dag: { soort: 'dag', datum, versie },
  };
}

const schrikkel = (datum: string) => new Date(Date.UTC(Number(datum.slice(0, 4)), 1, 29)).getUTCDate() === 29;
/** Feestzaken komen elk jaar terug. Wie op 29 februari jarig is, viert het anders op de 28e. */
export const feestenOp = (familie: Familie, datum: string) =>
  familie.feesten.filter((f) => (f.datum === '02-29' && !schrikkel(datum) ? '02-28' : f.datum) === datum.slice(5));

export function feestzaak(familie: Familie, feest: Feest, datum: string): Dagzaak {
  const seed = `feest-${feest.id}-${datum}-g${GENERATOR_VERSIE}`;
  const n = maatVoor(familie, Math.max(KLEINSTE, feest.n), feest.locatie);
  return {
    familie, n, locatie: feest.locatie, toon: feest.toon, seed,
    rollen: verdeelZelf(familie, n, { mee: feest.voor ? [feest.voor] : [] }, seed),
    dag: { soort: 'feest', datum, versie: feest.id },
    eigen: { titel: feest.titel.trim(), inleiding: '', slot: feest.boodschap.trim() },
  };
}
