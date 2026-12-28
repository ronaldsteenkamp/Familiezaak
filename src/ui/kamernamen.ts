import type { Kaart } from '../engine/model.ts';

export type Naamplek = { kamer: number; x: number; y: number; breed: number; hoog: number; letter: number; /** Van onder naar boven geschreven, in een smalle kamer. */ staand?: boolean };

/** Zoekt per kamer een plek langs een muur, liefst niet over een voorwerp heen. */
export function kamernamen(kaart: Kaart): Naamplek[] {
  const { n } = kaart;
  // Op een scherm van 360 breed blijft de tekst zo ongeveer 10 pixels hoog.
  const letter = Math.max(19, (n * 100 + 18) * 0.0285);
  const hoog = letter * 1.32;
  const bezet = new Set<number>();
  /** De naam past nergens naast elkaar: schrijf hem staand, en als ook dat niet past kleiner. */
  const smal = (naam: string, kamer: number): Naamplek => {
    const stroken = [false, true].flatMap((staand) =>
      kaart.kamerVan.flatMap((x, c) => {
        const stap = staand ? n : 1;
        const eind = (d: number) => d >= n * n || (!staand && d % n === 0) || kaart.kamerVan[d] !== kamer;
        if (x !== kamer) return [];
        let lang = 1;
        while (!eind(c + lang * stap)) lang++;
        return [{ c, lang, staand }];
      }));
    const vol = naam.length * 0.6 + 0.75;
    const maat = (s: { lang: number }) => Math.min(letter, (s.lang * 100 - 14) / vol);
    const s = stroken.reduce((a, b) => (maat(b) > maat(a) + 0.01 ? b : a));
    const l = maat(s);
    const breed = l * vol;
    for (let i = 0; i < s.lang; i++) bezet.add(s.c + i * (s.staand ? n : 1));
    return { kamer, x: (s.c % n) * 100 + 7, y: Math.floor(s.c / n) * 100 + 7, breed, hoog: l * 1.32, letter: l, staand: s.staand };
  };
  return kaart.kamers.map((k, kamer) => {
    const breed = k.naam.length * letter * 0.6 + letter * 0.75;
    const cellen = Math.ceil((breed + 14) / 100);
    let beste: Naamplek & { straf: number; rij: number; kolom: number } = { kamer, x: 0, y: 0, breed, hoog, letter, straf: Infinity, rij: 0, kolom: 0 };
    const hier = (r: number, c: number) => r >= 0 && r < n && c >= 0 && c < n && kaart.kamerVan[r * n + c] === kamer;
    for (let r = 0; r < n; r++)
      for (let c = 0; c + cellen <= n; c++) {
        const rij = Array.from({ length: cellen }, (_, i) => c + i);
        if (!rij.every((x) => hier(r, x))) continue;
        for (const onder of [false, true]) {
          const muur = rij.every((x) => !hier(onder ? r + 1 : r - 1, x));
          const straf =
            rij.reduce((s, x) => {
              const v = kaart.voorwerpen[kaart.voorwerpOp[r * n + x]!];
              return s + (bezet.has(r * n + x) ? 20 : 0) + (v ? (v.begaanbaar ? 3 : 4) : 0);
            }, 0) + (muur ? 0 : 5) + (onder ? (n >= 10 ? 6 : 0.5) : 0) + r * 0.01;
          if (straf < beste.straf)
            beste = { kamer, x: c * 100 + 9, y: onder ? r * 100 + 93 - hoog : r * 100 + 7, breed, hoog, letter, straf, rij: r, kolom: c };
        }
      }
    if (beste.straf === Infinity) return smal(k.naam, kamer);
    for (let i = 0; i < cellen; i++) bezet.add(beste.rij * n + beste.kolom + i);
    return beste;
  });
}
