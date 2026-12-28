import type { Stap } from '../engine/deduce.ts';
import type { Hint } from '../engine/hint.ts';
import type { Kaart } from '../engine/model.ts';
import { hoofdletter, inKamer, zin, type Namen } from './aanwijzingen.ts';

const som = (delen: string[]) => (delen.length < 2 ? delen.join('') : `${delen.slice(0, -1).join(', ')} en ${delen.at(-1)}`);
export const plekTekst = (kaart: Kaart, cel: number) => `*rij ${Math.floor(cel / kaart.n) + 1}, kolom ${(cel % kaart.n) + 1}*`;

/** Stap 1: waar moet je kijken? */
export function hintWaar(h: Hint, namen: Namen): string {
  return h.lijn ? `Kijk naar *${h.lijn.as} ${h.lijn.welke + 1}*.` : `Kijk naar *${namen.persoon(h.wie)}*.`;
}

/** Stap 2: de redenering, zonder de zet zelf. */
export function hintWaarom(h: Hint, namen: Namen, staatAl: (id: string) => boolean): string[] {
  const { kaart, spelers, aanwijzingen, slachtoffer } = h.puzzel;
  const naam = (i: number) => `*${namen.persoon(spelers[i]!.id)}*`;
  const alGeplaatst = h.stappen.filter((s) => s.techniek === 'streep' && staatAl(spelers[s.wie[0]!]!.id)).map((s) => naam(s.wie[0]!));
  const uit: string[] = [];
  if (alGeplaatst.length)
    uit.push(`De rij en kolom van ${som([...new Set(alGeplaatst)])} ${new Set(alGeplaatst).size > 1 ? 'vallen' : 'valt'} af.`.replace('valt af', 'vallen af'));

  const regel = (s: Stap): string | null => {
    const lijnen = s.lijn && som(s.lijn.welke.map((x) => `${s.lijn!.as} ${x + 1}`));
    if (s.aanwijzing !== undefined) {
      const a = aanwijzingen[s.aanwijzing]!;
      const tekst = zin(kaart, a.feit, namen);
      if (a.wie === null) return tekst;
      const over = hoofdletter(namen.persoon(a.wie));
      if (s.techniek === 'aanwijzing') return `*${over}*: ${tekst}`;
      // Dezelfde aanwijzing kan vaker nodig zijn: noem dan iedereen in één regel.
      const met = [...new Set(h.stappen.filter((x) => x.aanwijzing === s.aanwijzing).flatMap((x) => x.wie))].filter((q) => spelers[q]!.id !== a.wie).map(naam);
      if ('met' in a.feit || 'van' in a.feit) return `*${over}*: ${tekst}`;
      return met.length ? `*${over}*: ${tekst} Let daarbij op ${som(met)}.` : `*${over}*: ${tekst} Voor de anderen valt dat dus af.`;
    }
    switch (s.techniek) {
      case 'streep':
      case 'plaats': return null;
      case 'enigeInLijn': return `In *${lijnen}* kan maar één persoon nog staan.`;
      case 'eigenLijn': return `${hoofdletter(naam(s.wie[0]!))} staat zeker in *${lijnen}*. Daar kan dus niemand anders.`;
      case 'groep':
        return s.lijn!.geteld === 'lijnen'
          ? `In *${lijnen}* kunnen alleen ${som(s.wie.map(naam))} nog staan.`
          : `${som(s.wie.map(naam))} vullen samen *${lijnen}*. Daar kan dus niemand anders.`;
      case 'overal': return `Waar ${naam(s.wie[0]!)} ook staat, een paar vakjes vallen voor de anderen altijd af.`;
      case 'daderkamer': {
        const waar = s.kamer === undefined ? '' : ` Let op wie er ${inKamer(kaart.kamers[s.kamer]!)} ${s.weg.length && s.wie.length > 1 ? 'kunnen zijn' : 'kan zijn'}.`;
        return `*${hoofdletter(namen.persoon(slachtoffer))}* was met precies één ander in een kamer.${waar}`;
      }
      default: return null;
    }
  };
  for (const s of h.stappen) {
    let r = regel(s);
    // Iemand die in de redenering vast komt te staan, maar nog niet op het bord staat.
    if (s.techniek === 'plaats' && s.geplaatst && spelers[s.wie[0]!]!.id !== h.wie && !staatAl(spelers[s.wie[0]!]!.id))
      r = `Dan staat ${naam(s.wie[0]!)} op ${plekTekst(kaart, s.geplaatst.cel)}.`;
    if (r && !uit.includes(r)) uit.push(r);
  }
  return uit.length ? uit : [`Er is nog maar één vakje over voor *${namen.persoon(h.wie)}*.`];
}

/** Stap 3: de zet zelf. */
export const hintZet = (h: Hint, namen: Namen) => `*${hoofdletter(namen.persoon(h.wie))}* staat op ${plekTekst(h.puzzel.kaart, h.cel)}.`;
