const MAAND = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const WEEKDAG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
const klok = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Amsterdam', year: 'numeric', month: '2-digit', day: '2-digit' });

/** De dag in Nederland, waar je telefoon ook is: "2026-12-27". */
export function datumVan(nu: number): string {
  const d = Object.fromEntries(klok.formatToParts(nu).map((x) => [x.type, x.value]));
  return `${d.year}-${d.month}-${d.day}`;
}
export const dagnummer = (datum: string) => Date.parse(`${datum}T00:00:00Z`) / 86_400_000;
export const morgenVan = (datum: string) => dagErbij(datum, 1);
export const dagErbij = (datum: string, n: number) => new Date((dagnummer(datum) + n) * 86_400_000).toISOString().slice(0, 10);
const weekdag = (datum: string) => (((dagnummer(datum) + 4) % 7) + 7) % 7;
/** "27 december", uit een hele datum of uit alleen maand en dag. */
export const dagTekst = (datum: string) => `${Number(datum.slice(-2))} ${MAAND[Number(datum.slice(-5, -3)) - 1]}`;
export const langeDag = (datum: string) => `${WEEKDAG[weekdag(datum)]} ${dagTekst(datum)}`;

/** Vanaf deze dag is de dagelijkse zaak altijd 7 bij 7. Daarvoor was hij doordeweeks kleiner; die scores blijven gelden. */
const ALTIJD_ZEVEN = '2026-12-29';
export const maatOp = (datum: string) => (datum >= ALTIJD_ZEVEN ? 7 : [7, 5, 5, 6, 6, 6, 7][weekdag(datum)]!);
/** De week loopt van maandag tot en met zondag. */
export const maandagVan = (datum: string) => dagErbij(datum, -((weekdag(datum) + 6) % 7));
