import type { Opdracht } from '../engine/generate.ts';
import type { Zaak } from '../engine/model.ts';
import { maakBezetting } from '../family/bezetting.ts';
import type { Familie } from '../family/model.ts';
import { kiesWapen, metDuiker, type Rolverdeling } from '../family/rolverdeling.ts';
import { bewaar, laad } from '../opslag/opslag.ts';
import { kiesAankleding, kleedAan } from '../scenes/aankleding.ts';
import { kaartVoor } from '../scenes/eigen.ts';
import { NIVEAU_VAN } from '../scenes/niveaus.ts';
import type { Dag } from '../spel/dag.ts';
import { nieuwSpel, type EigenTekst, type Spel, type Toon } from '../spel/spel.ts';

function maak(o: Opdracht): Promise<Zaak> {
  return new Promise((goed, fout) => {
    const w = new Worker(new URL('../worker/maker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e: MessageEvent<Zaak>) => { goed(e.data); w.terminate(); };
    w.onerror = (e) => { fout(new Error(e.message)); w.terminate(); };
    w.postMessage(o);
  });
}

export const nieuweSeed = () => Array.from(crypto.getRandomValues(new Uint32Array(3)), (x) => x.toString(36)).join('');
export type Keuze = { familie: Familie; locatie: string; n: number; toon: Toon; rollen: Rolverdeling; seed: string; wapen?: string; eigen?: EigenTekst; dag?: Dag };

/** Maakt een zaak op de achtergrond, bewaart hem en geeft het nummer terug. */
export async function maakSpel({ familie, locatie, n, toon, rollen, seed, wapen, eigen, dag }: Keuze): Promise<string> {
  const basis = kaartVoor(familie, locatie, n);
  const aankleding = kiesAankleding(familie, basis, seed);
  const kaart = kleedAan(basis, aankleding);
  const zaak = await maak({ seed, kaart, niveau: NIVEAU_VAN[n]!, ...metDuiker(rollen, familie, basis, seed), wapen: wapen ?? kiesWapen(kaart, seed), vervangen: aankleding.vervangen });
  // Dezelfde dag nog een keer: dan ligt de zaak er al, met je voortgang.
  if (dag && (await laad(zaak.id))) return zaak.id;
  const spel: Spel = { ...nieuwSpel(zaak, toon, Date.now(), maakBezetting(familie, zaak.spelers.map((s) => s.id))), aankleding, ...(basis.naam && { kaart: basis }), eigen, dag };
  if (!(await bewaar(spel))) throw new Error('bewaren mislukt');
  return spel.id;
}
