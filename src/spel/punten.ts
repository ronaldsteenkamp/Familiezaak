/** Alle getallen van het scorebord staan hier, voor de app en voor de server. */
export const PUNTEN = {
  basis: { 5: 100, 6: 200, 7: 300 } as Record<number, number>,
  perHint: -15,
  perFout: -10,
  snelheid: 50,
  /** Tot de eerste tijd (in seconden) krijg je de hele bonus; bij de tweede is hij op. */
  bonustijd: { 5: [120, 600], 6: [240, 1200], 7: [480, 2400] } as Record<number, [number, number]>,
  minimum: 10,
};
export type Uitslag = { n: number; hints: number; fouten: number; seconden: number };

export function puntenVoor({ n, hints, fouten, seconden }: Uitslag) {
  const [snel, traag] = PUNTEN.bonustijd[n]!;
  const basis = PUNTEN.basis[n]!;
  const bonus = Math.round(PUNTEN.snelheid * Math.min(1, Math.max(0, (traag - seconden) / (traag - snel))));
  const aftrek = hints * PUNTEN.perHint + fouten * PUNTEN.perFout;
  return { basis, bonus, aftrek, totaal: Math.max(PUNTEN.minimum, basis + bonus + aftrek) };
}
