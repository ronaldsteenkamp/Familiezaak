/** Eigen willekeur met een vaste start. In de engine wordt nergens Math.random() gebruikt. */
export type Rng = {
  /** Getal van 0 tot 1. */
  volgende(): number;
  /** Geheel getal van 0 tot n. */
  geheel(n: number): number;
  kies<T>(lijst: readonly T[]): T;
  schud<T>(lijst: readonly T[]): T[];
  weeg<T>(lijst: readonly T[], gewicht: (x: T) => number): T;
};

export function maakRng(seed: string): Rng {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  const zaad = () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
  let a = zaad();
  let b = zaad();
  let c = zaad();
  let d = zaad();
  const volgende = () => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
  for (let i = 0; i < 12; i++) volgende();
  const geheel = (n: number) => Math.floor(volgende() * n);
  const kies = <T>(lijst: readonly T[]): T => {
    if (!lijst.length) throw new Error('kies uit een lege lijst');
    return lijst[geheel(lijst.length)]!;
  };
  return {
    volgende,
    geheel,
    kies,
    schud(lijst) {
      const uit = [...lijst];
      for (let i = uit.length - 1; i > 0; i--) {
        const j = geheel(i + 1);
        [uit[i], uit[j]] = [uit[j]!, uit[i]!];
      }
      return uit;
    },
    weeg(lijst, gewicht) {
      let rest = volgende() * lijst.reduce((s, x) => s + gewicht(x), 0);
      for (const x of lijst) if ((rest -= gewicht(x)) < 0) return x;
      return kies(lijst);
    },
  };
}
