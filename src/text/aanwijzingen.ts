import type { Benaming, Feit, Kaart, Kamer, Kant, OpeningSoort } from '../engine/model.ts';
import { voorwerpSoort } from '../scenes/voorwerpen.ts';

/** Namen komen altijd van buiten: uit de demofamilie of uit het familiepakket. */
export type Namen = {
  persoon: (id: string) => string;
  /** Past in "iemand van ...". */
  kant: (kant: Kant) => string;
};

export const TELWOORD = ['nul', 'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien'];
const RANGTELWOORD = ['eerste', 'tweede', 'derde', 'vierde', 'vijfde', 'zesde', 'zevende', 'achtste', 'negende', 'tiende'];
const OPENING: Record<OpeningSoort, [string, string]> = { raam: ['het', 'raam'], deur: ['de', 'deur'], hekje: ['het', 'hekje'] };
const KENMERK: Record<string, string> = { bril: 'een bril', baard: 'een baard', hoed: 'een hoofddeksel' };
export const kenmerkTekst = (id: string) => KENMERK[id] ?? id;

export const hoofdletter = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "in de *keuken*" */
export const inKamer = (k: Kamer) => `${k.voorzetsel} ${k.lidwoord && `${k.lidwoord} `}*${k.naam}*`;

/** Naam en lidwoord op deze kaart: de eigen naam als die er is. */
export const benoem = (kaart: Kaart, soort: string): Benaming => kaart.benaming?.[soort] ?? voorwerpSoort(soort);

/** "de *hangmat*" als er één is, "een *stoel*" als er meer zijn. */
export function voorwerp(kaart: Kaart, soort: string): string {
  const v = benoem(kaart, soort);
  if (!v.lidwoord) return `*${v.naam}*`;
  const meer = kaart.voorwerpen.filter((x) => x.soort === soort).length > 1;
  return `${meer ? 'een' : v.lidwoord} *${v.naam}*`;
}

/** Maakt van een feit een Nederlandse zin. Tekst tussen sterretjes wordt vet. */
export function zin(kaart: Kaart, f: Feit, namen: Namen): string {
  const kamer = (id: string) => inKamer(kaart.kamers.find((k) => k.id === id)!);
  const naam = (id: string) => `*${namen.persoon(id)}*`;
  const op = (soort: string) => voorwerpSoort(soort).op!;
  switch (f.type) {
    case 'inKamer': return `Was ${kamer(f.kamer)}.`;
    case 'nietInKamer': return `Was *niet* ${kamer(f.kamer)}.`;
    case 'op': return `${hoofdletter(op(f.soort).werkwoord)} ${op(f.soort).voorzetsel} ${voorwerp(kaart, f.soort)}.`;
    case 'enigeOp': return `Was de *enige* die ${op(f.soort).voorzetsel} ${voorwerp(kaart, f.soort)} ${op(f.soort).bijzin ?? op(f.soort).werkwoord}.`;
    case 'naast': return `Was direct naast ${voorwerp(kaart, f.soort)}.`;
    case 'naastOpening': {
      const [lidwoord, woord] = OPENING[f.soort];
      const meer = kaart.openingen.filter((o) => o.soort === f.soort).length > 1;
      return `Was direct naast ${meer ? 'een' : lidwoord} *${woord}*.`;
    }
    case 'rij': return `Was in de *${RANGTELWOORD[f.rij]} rij* van boven.`;
    case 'kolom': return `Was in de *${RANGTELWOORD[f.kolom]} kolom* van links.`;
    case 'hoek': return 'Was in een *hoek* van een kamer.';
    case 'alleen': return 'Was *alleen* in een kamer.';
    case 'samen': return `Was in *dezelfde kamer* als ${naam(f.met)}.`;
    case 'schuinNaast': return `Was *schuin naast* ${naam(f.met)}, in dezelfde kamer.`;
    case 'richting':
      return `Was *${{ hoger: 'noordelijker', lager: 'zuidelijker', links: 'westelijker', rechts: 'oostelijker' }[f.richting]}* dan ${naam(f.van)}.`;
    case 'windstreek': return `Was ten *${f.ns}${f.ow}en* van ${naam(f.van)}.`;
    case 'helft': return `Was in de *${f.kant}elijkste ${TELWOORD[Math.floor(kaart.n / 2)]} ${f.kant === 'noord' || f.kant === 'zuid' ? 'rijen' : 'kolommen'}*.`;
    case 'afstand': {
      const eenheid = f.as === 'rij' ? (f.aantal === 1 ? 'rij' : 'rijen') : f.aantal === 1 ? 'kolom' : 'kolommen';
      return `Was precies *${TELWOORD[f.aantal]} ${eenheid}* bij ${naam(f.van)} vandaan.`;
    }
    case 'kenmerkInKamer': return `Was in dezelfde kamer als iemand met *${kenmerkTekst(f.kenmerk)}*.`;
    case 'kantInKamer': return `Was in dezelfde kamer als iemand van *${namen.kant(f.kant)}*.`;
    case 'kamerLeeg': return `Er was niemand ${kamer(f.kamer)}.`;
    case 'eenOp': return `Precies *één persoon* ${op(f.soort).werkwoord} ${op(f.soort).voorzetsel} ${voorwerp(kaart, f.soort)}.`;
  }
}

/** Staat er een windstreek in de zin? Dan helpt het om te weten waar het noorden is. */
export const metWindstreek = (f: Feit) => ['richting', 'windstreek', 'helft'].includes(f.type);

export const SLACHTOFFERZIN = 'Was alleen met de *dader*.';
