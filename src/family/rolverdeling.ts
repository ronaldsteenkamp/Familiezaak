import type { Kaart, Speler } from '../engine/model.ts';
import { isBegaanbaar, isWater } from '../engine/rules.ts';
import { maakRng, type Rng } from '../engine/rng.ts';
import { WAPENS } from '../scenes/voorwerpen.ts';
import type { Familie, Familielid } from './model.ts';

export type Rolverdeling = { spelers: Speler[]; slachtoffer: string; dader: string; /** Zelf gekozen, dus niet te vervangen. */ vast?: string[]; duiker?: string };

export const DUIKER = 'duiker';
/** Is er een rij of kolom waar je alleen in het water kunt staan? Dan moet er altijd iemand in. */
export function moetTeWater(kaart: Kaart): boolean {
  const lijn = Array.from({ length: kaart.n }, (_, i) => i);
  return lijn.some((i) => [(j: number) => i * kaart.n + j, (j: number) => j * kaart.n + i].some((cel) => lijn.map(cel).filter((c) => isBegaanbaar(kaart, c)).every((c) => isWater(kaart, c))));
}
/** Moet er iemand het water in, dan komt de duiker in de plaats van iemand zonder rol. */
export function metDuiker(r: Rolverdeling, familie: Familie, kaart: Kaart, seed: string): Rolverdeling {
  const duiker = familie.gasten.find((l) => l.id === DUIKER && l.doetMee);
  if (!duiker || !moetTeWater(kaart)) return r;
  if (r.spelers.some((s) => s.id === DUIKER)) return { ...r, duiker: DUIKER };
  const vrij = r.spelers.filter((s) => s.id !== r.slachtoffer && s.id !== r.dader && !r.vast?.includes(s.id));
  if (!vrij.length) return r;
  // Liefst een andere gastrol, anders iemand van de kant met de meeste mensen.
  const gasten = vrij.filter((s) => familie.gasten.some((g) => g.id === s.id));
  const telt = (kant: Speler['kant']) => r.spelers.filter((s) => s.kant === kant).length;
  const meest = Math.max(...vrij.map((s) => telt(s.kant)));
  const weg = maakRng(`duiker|${seed}`).kies(gasten.length ? gasten : vrij.filter((s) => telt(s.kant) === meest));
  const { id, kant, kenmerken } = duiker;
  return { ...r, duiker: DUIKER, spelers: r.spelers.map((s) => (s === weg ? { id, kant, kenmerken } : s)) };
}

/**
 * Verdeelt de rollen op basis van een beurtnummer (bijvoorbeeld de dag). Zo krijgt elk toestel dezelfde
 * verdeling, ook als er op dat toestel nog nooit gespeeld is.
 */
export function verdeelRollen(familie: Familie, n: number, beurt: number, seed = ''): Rolverdeling {
  const rng = maakRng(`rollen|${seed}|${beurt}`);
  const leden = familie.leden.filter((l) => l.doetMee);
  const daders = leden.filter((l) => l.magDader);
  // Is er maar één mogelijke dader, dan mag die niet het slachtoffer worden.
  const slachtoffer = aanDeBeurt(leden.filter((l) => l.magSlachtoffer && daders.some((d) => d !== l)), beurt, `slachtoffer|${seed}`);
  const dader = aanDeBeurt(daders, beurt, `dader|${seed}`, slachtoffer);
  return vulAan([slachtoffer, dader], slachtoffer, dader, leden, familie, n, beurt, rng);
}

function vulAan(gekozen: Familielid[], slachtoffer: Familielid, dader: Familielid, leden: Familielid[], familie: Familie, n: number, beurt: number, rng: Rng): Rolverdeling {
  const rest = rng.schud(leden.filter((l) => !gekozen.includes(l)));
  // Vrienden komen af en toe langs. Bij de hele familie vullen ze alleen aan.
  const vrienden = rest.filter((l) => l.vriend);
  let plek = vrienden.length && n < 10 ? rng.geheel(1 + Math.round(n / 4)) - gekozen.filter((l) => l.vriend).length : 0;
  for (const v of vrienden)
    if (plek > 0 && gekozen.length < n) {
      gekozen.push(...rest.splice(rest.indexOf(v), 1));
      plek--;
    }
  const telt = (kant: string) => gekozen.filter((l) => l.kant === kant).length;
  while (gekozen.length < n && rest.length) {
    const voorkeur = telt('A') === telt('B') ? (beurt % 2 ? 'A' : 'B') : telt('A') < telt('B') ? 'A' : 'B';
    let i = rest.findIndex((l) => l.kant === voorkeur);
    if (i < 0) i = Math.max(0, rest.findIndex((l) => !l.vriend));
    // Minstens twee per kant gaat vanzelf goed zolang elke kant twee mensen heeft.
    gekozen.push(...rest.splice(i, 1));
  }
  // De duiker hoort in het water en vult alleen aan als het echt niet anders kan.
  const gasten = rng.schud(familie.gasten.filter((l) => l.doetMee && !gekozen.includes(l))).sort((a, b) => Number(b.id === DUIKER) - Number(a.id === DUIKER));
  while (gekozen.length < n && gasten.length) gekozen.push(gasten.pop()!);
  if (gekozen.length < n) throw new Error('te weinig personen voor deze kaart');
  return {
    spelers: rng.schud(gekozen).map(({ id, kant, kenmerken }) => ({ id, kant, kenmerken })),
    slachtoffer: slachtoffer.id,
    dader: dader.id,
  };
}

export type Wens = { mee: readonly string[]; slachtoffer?: string; dader?: string };
/** Voor een zelf samengestelde zaak. Gooit een leesbare fout als de keuzes niet samengaan. */
export function verdeelZelf(familie: Familie, n: number, wens: Wens, seed: string): Rolverdeling {
  const leden = familie.leden.filter((l) => l.doetMee);
  const iedereen = [...leden, ...familie.gasten.filter((l) => l.doetMee)];
  const vast = iedereen.filter((l) => wens.mee.includes(l.id) || l.id === wens.slachtoffer || l.id === wens.dader);
  if (vast.length > n) throw new Error(`Je hebt ${vast.length} mensen gekozen, maar er passen er ${n} op dit bord.`);
  const tekort = watOntbreekt(familie, n);
  if (tekort) throw new Error(tekort);
  const paren = leden.flatMap((s) => leden.map((d) => [s, d] as const)).filter(
    ([s, d]) => s !== d && s.magSlachtoffer && d.magDader && (!wens.slachtoffer || s.id === wens.slachtoffer) && (!wens.dader || d.id === wens.dader) && new Set([...vast, s, d]).size <= n,
  );
  if (!paren.length) throw new Error('Met deze keuzes is er geen dader en slachtoffer te vinden. Kies iemand minder of kijk bij Gegevens wie dat mag zijn.');
  const rng = maakRng(`zelf|${seed}`);
  const [slachtoffer, dader] = rng.kies(paren);
  return { ...vulAan([...new Set([...vast, slachtoffer, dader])], slachtoffer, dader, leden, familie, n, rng.geheel(2), rng), vast: vast.map((l) => l.id) };
}

/** Waarom er met deze familie geen zaak van n personen kan, of null als het kan. */
export function watOntbreekt(familie: Familie, n: number): string | null {
  const leden = familie.leden.filter((l) => l.doetMee);
  const gasten = familie.gasten.filter((l) => l.doetMee).length;
  const daders = leden.filter((l) => l.magDader);
  if (!daders.length) return 'Er is nog niemand die de dader mag zijn.';
  if (!leden.some((l) => l.magSlachtoffer && daders.some((d) => d !== l))) return 'Er is nog niemand die het slachtoffer mag zijn.';
  const tekort = n - leden.length - gasten;
  if (tekort > 0) return `Er ${tekort === 1 ? 'is nog 1 persoon' : `zijn nog ${tekort} personen`} nodig voor ${n}×${n}.`;
  return null;
}

/** Iedereen komt precies één keer langs per ronde, elke ronde in een andere volgorde. */
function aanDeBeurt(wie: Familielid[], beurt: number, seed: string, niet?: Familielid): Familielid {
  if (!wie.some((l) => l !== niet)) throw new Error('niemand beschikbaar voor deze rol');
  const ronde = Math.floor(beurt / wie.length);
  const volgorde = maakRng(`${seed}|${ronde}`).schud(wie);
  const i = beurt % wie.length;
  return volgorde[i] !== niet ? volgorde[i]! : volgorde[(i + 1) % wie.length]!;
}

/** Een wapen dat ook als voorwerp op de kaart staat, zou op een aanwijzing lijken. */
export function kiesWapen(kaart: Kaart, seed: string): string {
  const opKaart = new Set(kaart.voorwerpen.map((v) => v.soort));
  return maakRng(`wapen|${seed}`).kies(WAPENS.filter((w) => !w.lijktOp || !opKaart.has(w.lijktOp))).id;
}
