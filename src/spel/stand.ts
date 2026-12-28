import { dagErbij, dagnummer, maandagVan } from './datum.ts';

/** Eén score zoals de server hem kent: een nummer uit het familiepakket, geen naam. V = vriend. */
export type Score = { speler: string; datum: string; kant: 'A' | 'B' | 'V'; punten: number; seconden: number; hints: number };
export type Regel = { speler: string; punten: number; zaken: number; seconden: number; plaats: number };

export const inWeek = (scores: readonly Score[], datum: string) => {
  const van = maandagVan(datum);
  return scores.filter((s) => s.datum >= van && s.datum <= dagErbij(van, 6));
};
/** Zelfgemaakt, want oudere iPhones kennen Map.groupBy nog niet. */
function groepeer<T>(lijst: readonly T[], sleutel: (x: T) => string) {
  const uit = new Map<string, T[]>();
  for (const x of lijst) uit.set(sleutel(x), [...(uit.get(sleutel(x)) ?? []), x]);
  return uit;
}
const perSpeler = (scores: readonly Score[]) => groepeer(scores, (s) => s.speler);
const som = (l: readonly Score[], f: (s: Score) => number) => l.reduce((t, s) => t + f(s), 0);

/** Meeste punten bovenaan, daarna de kortste tijd. Precies gelijk is een gedeelde plaats. */
export function ranglijst(scores: readonly Score[]): Regel[] {
  const uit = [...perSpeler(scores)]
    .map(([speler, l]) => ({ speler, punten: som(l, (s) => s.punten), zaken: l.length, seconden: som(l, (s) => s.seconden), plaats: 0 }))
    .sort((a, b) => b.punten - a.punten || a.seconden - b.seconden || a.speler.localeCompare(b.speler));
  uit.forEach((r, i) => {
    const v = uit[i - 1];
    r.plaats = v && v.punten === r.punten && v.seconden === r.seconden ? v.plaats : i + 1;
  });
  return uit;
}

export type Kantstand = { deelnemers: number; gemiddeld: number | null };
/** Gemiddelde per deelnemer, zodat een grote familie geen voordeel heeft. Een kant telt mee vanaf twee deelnemers. */
export function familiestrijd(week: readonly Score[]): Record<'A' | 'B', Kantstand> {
  const kant = (k: 'A' | 'B') => {
    const l = week.filter((s) => s.kant === k);
    const deelnemers = perSpeler(l).size;
    return { deelnemers, gemiddeld: deelnemers >= 2 ? Math.round(som(l, (s) => s.punten) / deelnemers) : null };
  };
  return { A: kant('A'), B: kant('B') };
}

export type Reeks = { speler: string; langste: number; nu: number };
/** Dagen achter elkaar. De reeks van nu loopt door zolang je gisteren nog speelde. */
export function reeksen(scores: readonly Score[], vandaag: string): Reeks[] {
  return [...perSpeler(scores)]
    .map(([speler, l]) => {
      const dagen = [...new Set(l.map((s) => dagnummer(s.datum)))].sort((a, b) => a - b);
      let langste = 0;
      let loopt = 0;
      dagen.forEach((d, i) => { loopt = dagen[i - 1] === d - 1 ? loopt + 1 : 1; langste = Math.max(langste, loopt); });
      return { speler, langste, nu: dagen.at(-1)! >= dagnummer(vandaag) - 1 ? loopt : 0 };
    })
    .sort((a, b) => b.langste - a.langste || b.nu - a.nu || a.speler.localeCompare(b.speler));
}

export type Titel = { titel: string; uitleg: string; spelers: string[] };
/** Titels van een week. Bij gelijke stand krijgen allebei de titel. */
export function weektitels(week: readonly Score[]): Titel[] {
  if (!week.length) return [];
  const spelers = [...perSpeler(week)];
  const beste = (waarde: (l: Score[]) => number) => {
    const top = Math.max(...spelers.map(([, l]) => waarde(l)));
    return { top, wie: top > 0 ? spelers.filter(([, l]) => waarde(l) === top).map(([id]) => id).sort() : [] };
  };
  const snelst = new Map([...groepeer(week, (s) => s.datum)].filter(([, l]) => l.length > 1).map(([d, l]) => [d, Math.min(...l.map((s) => s.seconden))]));
  const punten = beste((l) => som(l, (s) => s.punten));
  const vinger = beste((l) => l.filter((s) => snelst.get(s.datum) === s.seconden).length);
  const zonder = beste((l) => l.filter((s) => s.hints === 0).length);
  const hints = beste((l) => som(l, (s) => s.hints));
  const keer = (n: number, een: string, meer: string) => `${n} ${n === 1 ? een : meer}`;
  return [
    { titel: 'Meesterspeurder', uitleg: `${punten.top} punten`, spelers: punten.wie },
    { titel: 'Snelste Vinger', uitleg: `${keer(vinger.top, 'keer', 'keer')} de snelste`, spelers: vinger.wie },
    { titel: 'Eigenwijze Speurder', uitleg: `${keer(zonder.top, 'zaak', 'zaken')} zonder hint`, spelers: zonder.wie },
    { titel: 'Hintenkoning', uitleg: keer(hints.top, 'hint', 'hints'), spelers: hints.wie },
  ].filter((t) => t.spelers.length);
}
