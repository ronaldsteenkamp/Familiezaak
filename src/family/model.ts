import type { Kant } from '../engine/model.ts';
import type { EigenLocatie } from '../scenes/eigen.ts';
import type { HUISDIEREN } from '../scenes/voorwerpen.ts';
import type { Uiterlijk } from './uiterlijk.ts';

export type Familielid = {
  id: string;
  naam: string;
  /** null = vriend of gastrol, hoort bij geen van beide kanten. */
  kant: Kant | null;
  /** Een vriend staat bij de leden en mag, anders dan een gast, ook dader of slachtoffer zijn. */
  vriend?: true;
  /** Zichtbaar op de avatar en te gebruiken in aanwijzingen: bril, baard, hoed. Altijd afgeleid van het uiterlijk. */
  kenmerken: string[];
  doetMee: boolean;
  magDader: boolean;
  magSlachtoffer: boolean;
  uiterlijk: Uiterlijk;
  /** Zelf ingevulde teksten. Leeg betekent: de app gebruikt een neutrale tekst. */
  aanspreekvorm: 'hij' | 'zij' | 'naam';
  bijnaam: string;
  beroep: string;
  motief: string;
  bekentenis: string;
  laatsteWoorden: string;
};

export type Familie = {
  /** Zoals het in een zin past: "iemand van <kant>". */
  kanten: Record<Kant, string>;
  leden: Familielid[];
  gasten: Familielid[];
  huisdieren: Huisdier[];
  voorwerpen: EigenVoorwerp[];
  feesten: Feest[];
  /** Zelf getekende huizen. */
  locaties: EigenLocatie[];
};
/** Een zaak op een vaste dag, elk jaar opnieuw. `datum` is maand en dag ("06-14"), `voor` is iemands id of leeg. */
export type Feest = { id: string; datum: string; voor: string; titel: string; boodschap: string; locatie: string; n: number; toon: 'moord' | 'mild' };
export type Huisdier = { id: string; naam: string; soort: (typeof HUISDIEREN)[number] };
/** Een bestaande tekening met een andere naam. */
export type EigenVoorwerp = { soort: string; naam: string; lidwoord: 'de' | 'het' | '' };

export const LEEG_PROFIEL = { aanspreekvorm: 'naam', bijnaam: '', beroep: '', motief: '', bekentenis: '', laatsteWoorden: '' } as const;
/** "de familie Kwast" wordt "Kwast", voor kopjes en labels. */
export const korteKant = (naam: string) => naam.replace(/^(de )?familie /i, '');
