import { langeDag } from '../spel/dag.ts';
import { tijdTekst, type Spel } from '../spel/spel.ts';

export const NIVEAUNAAM: Record<number, string> = { 5: 'Makkelijk', 6: 'Normaal', 7: 'Moeilijk', 8: 'Extra moeilijk', 10: 'Hele familie' };
const aantal = (n: number, een: string, meer: string) => `${n} ${n === 1 ? een : meer}`;

/** Om te versturen. Zonder namen, titel of wapen, want die kunnen iets over de zaak of de familie zeggen. */
export const uitslagTekst = (s: Spel, link: string) =>
  [
    s.dag ? `De Familiezaak van ${langeDag(s.dag.datum)}` : 'De Familiezaak',
    `${s.dag?.soort === 'feest' ? 'Feestzaak' : NIVEAUNAAM[s.zaak.n]}, ${s.zaak.n}×${s.zaak.n}`,
    `Opgelost in ${tijdTekst(s.seconden)}, ${aantal(s.hints, 'hint', 'hints')}, ${aantal(s.fouten, 'fout', 'fouten')}`,
    link,
  ].filter(Boolean).join('\n');
