import type { Feit, Puzzel } from './model.ts';
import { genoemde, isBegaanbaar, paarFeit, plekFeit, soortOp } from './rules.ts';

export type Techniek =
  | 'aanwijzing' // de eigen aanwijzing sluit vakjes uit
  | 'plaats' // er is nog één vakje over
  | 'streep' // rij en kolom van iemand die vaststaat
  | 'enigeInLijn' // in deze rij of kolom kan maar één persoon
  | 'eigenLijn' // iemand staat zeker in deze rij of kolom
  | 'relatie' // aanwijzing over een andere persoon
  | 'kamer' // wie is met wie in een kamer
  | 'voorwerp' // hoeveel mensen op een soort voorwerp
  | 'daderkamer' // de kamer van het slachtoffer telt er precies twee
  | 'groep' // 2 of 3 personen vullen samen 2 of 3 rijen of kolommen
  | 'overal'; // waar iemand ook staat, dit vakje valt af

export type Stap = {
  techniek: Techniek;
  /** 1 = direct zichtbaar, 4 = lang nadenken. */
  zwaarte: 1 | 2 | 3 | 4;
  /** Personen waar de redenering over gaat, als plaats in `spelers`. */
  wie: number[];
  /** Bij `lijnen` is geteld wie er in die lijnen kan, bij `personen` waar die personen kunnen. */
  lijn?: { as: 'rij' | 'kolom'; welke: number[]; geteld: 'lijnen' | 'personen' };
  kamer?: number;
  /** Plaats in `aanwijzingen`. */
  aanwijzing?: number;
  /** Vakjes die hierdoor afvallen. */
  weg: { wie: number; cel: number }[];
  geplaatst?: { wie: number; cel: number };
};

export type Uitkomst = {
  opgelost: boolean;
  /** Er is iemand zonder mogelijk vakje: alleen mogelijk als het bord van de speler een fout bevat. */
  tegenspraak: boolean;
  stappen: Stap[];
  /** Zwaarste stap. */
  zwaarte: number;
  /** Per persoon de vakjes die nog kunnen. */
  over: number[][];
};

const aantal = (x: number) => {
  let t = 0;
  for (; x; x &= x - 1) t++;
  return t;
};
const eerste = (x: number) => 31 - Math.clz32(x & -x);

function groepen(uit: number[], k: number): number[][] {
  if (!k) return [[]];
  return uit.flatMap((x, i) => groepen(uit.slice(i + 1), k - 1).map((g) => [x, ...g]));
}

/** Lost op zoals een mens: alleen stappen die zeker zijn, de makkelijkste eerst. Nooit aannemen en terugkomen. */
export function redeneer(p: Puzzel, opties: { maxZwaarte?: number; begin?: readonly (number | null)[] } = {}): Uitkomst {
  const { kaart, spelers, aanwijzingen } = p;
  const { n } = kaart;
  const m = spelers.length;
  const maxZwaarte = opties.maxZwaarte ?? 4;
  const vol = (1 << n) - 1;
  const index = new Map(spelers.map((s, i) => [s.id, i]));
  const v = index.get(p.slachtoffer)!;
  const personen = spelers.map((_, i) => i);

  /** Mogelijke kolommen per persoon per rij, als bits. */
  const kan = new Uint16Array(m * n);
  const vast: boolean[] = Array(m).fill(false);

  const masker = (test: (c: number) => boolean) => {
    const uit = new Uint16Array(n);
    for (let c = 0; c < n * n; c++) if (test(c)) uit[(c / n) | 0]! |= 1 << c % n;
    return uit;
  };
  const begaanbaar = masker((c) => isBegaanbaar(kaart, c));
  const kamerMasker = kaart.kamers.map((_, i) => masker((c) => kaart.kamerVan[c] === i));
  for (let q = 0; q < m; q++) kan.set(begaanbaar, q * n);
  opties.begin?.forEach((c, q) => {
    if (c === null) return;
    kan.fill(0, q * n, q * n + n);
    kan[q * n + ((c / n) | 0)] = 1 << c % n;
  });

  const rijen = (q: number) => {
    let uit = 0;
    for (let r = 0; r < n; r++) if (kan[q * n + r]) uit |= 1 << r;
    return uit;
  };
  const kolommen = (q: number) => {
    let uit = 0;
    for (let r = 0; r < n; r++) uit |= kan[q * n + r]!;
    return uit;
  };
  const kamersVan = (q: number) => {
    let uit = 0;
    kamerMasker.forEach((mask, i) => {
      for (let r = 0; r < n; r++) if (kan[q * n + r]! & mask[r]!) { uit |= 1 << i; break; }
    });
    return uit;
  };
  const cellen = (q: number) => {
    const uit: number[] = [];
    for (let r = 0; r < n; r++) for (let x = kan[q * n + r]!; x; x &= x - 1) uit.push(r * n + eerste(x));
    return uit;
  };
  const hoeveel = (q: number) => {
    let t = 0;
    for (let r = 0; r < n; r++) t += aantal(kan[q * n + r]!);
    return t;
  };

  type Weg = Stap['weg'];
  /** Houdt van persoon q alleen de vakjes in het masker over. */
  const houd = (weg: Weg, q: number, mask: (r: number) => number) => {
    for (let r = 0; r < n; r++) {
      const af = kan[q * n + r]! & ~mask(r);
      if (!af) continue;
      kan[q * n + r]! &= ~af;
      for (let x = af; x; x &= x - 1) weg.push({ wie: q, cel: r * n + eerste(x) });
    }
  };
  const verlies = (weg: Weg, q: number, mask: Uint16Array) => houd(weg, q, (r) => ~mask[r]!);

  // Aanwijzingen voorbereiden
  const plek = aanwijzingen.map((a) =>
    a.feit.type === 'kamerLeeg'
      ? masker((c) => kaart.kamers[kaart.kamerVan[c]!]!.id !== (a.feit as { kamer: string }).kamer)
      : a.wie !== null && plekFeit(kaart, 0, a.feit) !== undefined
        ? masker((c) => plekFeit(kaart, c, a.feit)!)
        : null,
  );
  const soortMasker = aanwijzingen.map((a) =>
    a.feit.type === 'eenOp' || a.feit.type === 'enigeOp'
      ? masker((c) => soortOp(kaart, c) === (a.feit as { soort: string }).soort)
      : null,
  );
  const van = (s: string | null) => (s === null ? -1 : index.get(s)!);
  /** Personen die bij een kant- of kenmerkaanwijzing kunnen horen, zonder de verdachte zelf. */
  const passend = (f: Feit, zonder: number) =>
    personen.filter(
      (q) =>
        q !== zonder &&
        (f.type === 'kantInKamer' ? spelers[q]!.kant === f.kant
          : f.type === 'kenmerkInKamer' ? spelers[q]!.kenmerken.includes(f.kenmerk) : false),
    );
  /** Kan q met alleen het slachtoffer in een kamer zijn, gezien zijn eigen aanwijzingen en die over hem? */
  const kanDader = personen.map(
    (q) =>
      q !== v &&
      aanwijzingen.every((a) => {
        const f = a.feit;
        const ik = van(a.wie);
        if (f.type === 'samen' || f.type === 'schuinNaast') {
          const ander = van(f.met);
          return !((ik === q && ander !== v) || (ander === q && ik !== v));
        }
        if (ik !== q) return true;
        if (f.type === 'alleen') return false;
        if (f.type === 'kantInKamer' || f.type === 'kenmerkInKamer') return passend(f, q).includes(v);
        return true;
      }),
  );

  const stap = (s: Omit<Stap, 'weg'>, doe: (weg: Weg) => void): Stap | null => {
    const weg: Weg = [];
    doe(weg);
    return weg.length ? { ...s, weg } : null;
  };

  function directe(): Stap | null {
    for (let i = 0; i < aanwijzingen.length; i++) {
      const mask = plek[i];
      if (!mask) continue;
      const wie = van(aanwijzingen[i]!.wie);
      const s = stap({ techniek: 'aanwijzing', zwaarte: 1, wie: wie < 0 ? [] : [wie], aanwijzing: i }, (weg) => {
        for (const q of wie < 0 ? personen : [wie]) houd(weg, q, (r) => mask[r]!);
      });
      if (s) return s;
    }
    return null;
  }

  function plaatsen(): Stap | null {
    for (const q of personen) {
      if (vast[q] || hoeveel(q) !== 1) continue;
      vast[q] = true;
      return { techniek: 'plaats', zwaarte: 1, wie: [q], weg: [], geplaatst: { wie: q, cel: cellen(q)[0]! } };
    }
    return null;
  }

  function strepen(): Stap | null {
    for (const q of personen) {
      if (!vast[q]) continue;
      const rij = rijen(q);
      const kolom = kolommen(q);
      const s = stap({ techniek: 'streep', zwaarte: 1, wie: [q] }, (weg) => {
        for (const o of personen) if (o !== q) houd(weg, o, (r) => ((rij >> r) & 1 ? 0 : ~kolom));
      });
      if (s) return s;
    }
    return null;
  }

  const lijnen = [
    { as: 'rij' as const, van: rijen, houd: (weg: Weg, q: number, set: number) => houd(weg, q, (r) => ((set >> r) & 1 ? vol : 0)) },
    { as: 'kolom' as const, van: kolommen, houd: (weg: Weg, q: number, set: number) => houd(weg, q, () => set) },
  ];
  const bits = (set: number) => Array.from({ length: n }, (_, i) => i).filter((i) => (set >> i) & 1);

  /** k personen vullen samen precies k lijnen: anderen horen daar niet. En andersom. */
  function lijngroep(k: 1 | 2 | 3): Stap | null {
    const zwaarte = (k + 1) as 2 | 3 | 4;
    for (const l of lijnen) {
      const sets = personen.map(l.van);
      const los = personen.filter((q) => !vast[q]);
      const vrij = bits(vol & ~personen.filter((q) => vast[q]).reduce((s, q) => s | sets[q]!, 0));
      if (los.length <= k) continue;
      for (const lijn of groepen(vrij, k)) {
        const set = lijn.reduce((s, x) => s | (1 << x), 0);
        const hier = los.filter((q) => sets[q]! & set);
        if (hier.length !== k) continue;
        const s = stap({ techniek: k === 1 ? 'enigeInLijn' : 'groep', zwaarte, wie: hier, lijn: { as: l.as, welke: lijn, geteld: 'lijnen' } }, (weg) => {
          for (const q of hier) l.houd(weg, q, set);
        });
        if (s) return s;
      }
      for (const wie of groepen(los.filter((q) => aantal(sets[q]!) <= k), k)) {
        const set = wie.reduce((s, q) => s | sets[q]!, 0);
        if (aantal(set) !== k) continue;
        const s = stap({ techniek: k === 1 ? 'eigenLijn' : 'groep', zwaarte, wie, lijn: { as: l.as, welke: bits(set), geteld: 'personen' } }, (weg) => {
          for (const q of los) if (!wie.includes(q)) l.houd(weg, q, vol & ~set);
        });
        if (s) return s;
      }
    }
    return null;
  }

  function relaties(alleenVast: boolean): Stap | null {
    for (let i = 0; i < aanwijzingen.length; i++) {
      const a = aanwijzingen[i]!;
      const ander = genoemde(a.feit);
      if (a.wie === null || ander === null) continue;
      const p1 = van(a.wie);
      const p2 = van(ander);
      if (alleenVast && !vast[p1] && !vast[p2]) continue;
      const c1 = cellen(p1);
      const c2 = cellen(p2);
      const kanSamen = (x: number, y: number) =>
        ((x / n) | 0) !== ((y / n) | 0) && x % n !== y % n && paarFeit(kaart, x, y, a.feit)!;
      const goed1 = new Set(c1.filter((x) => c2.some((y) => kanSamen(x, y))));
      const goed2 = new Set(c2.filter((y) => c1.some((x) => kanSamen(x, y))));
      if (goed1.size === c1.length && goed2.size === c2.length) continue;
      const m1 = masker((c) => goed1.has(c));
      const m2 = masker((c) => goed2.has(c));
      return stap({ techniek: 'relatie', zwaarte: alleenVast ? 2 : 3, wie: [p1, p2], aanwijzing: i }, (weg) => {
        houd(weg, p1, (r) => m1[r]!);
        houd(weg, p2, (r) => m2[r]!);
      });
    }
    return null;
  }

  function kamers(): Stap | null {
    const kv = personen.map(kamersVan);
    const zeker = (q: number, kamer: number) => kv[q] === 1 << kamer;
    for (let i = 0; i < aanwijzingen.length; i++) {
      const a = aanwijzingen[i]!;
      const f = a.feit;
      const ik = van(a.wie);
      if (f.type === 'alleen')
        for (let kamer = 0; kamer < kamerMasker.length; kamer++) {
          if (!((kv[ik]! >> kamer) & 1)) continue;
          const genoot = personen.find((q) => q !== ik && zeker(q, kamer));
          const s = stap({ techniek: 'kamer', zwaarte: 2, wie: genoot === undefined ? [ik] : [ik, genoot], kamer, aanwijzing: i }, (weg) => {
            if (genoot !== undefined) verlies(weg, ik, kamerMasker[kamer]!);
            else if (zeker(ik, kamer)) for (const q of personen) if (q !== ik) verlies(weg, q, kamerMasker[kamer]!);
          });
          if (s) return s;
        }
      if (f.type === 'kantInKamer' || f.type === 'kenmerkInKamer') {
        const wie = passend(f, ik);
        const mogelijk = wie.reduce((s, q) => s | kv[q]!, 0);
        const s = stap({ techniek: 'kamer', zwaarte: 3, wie: [ik, ...wie], aanwijzing: i }, (weg) => {
          kamerMasker.forEach((mask, kamer) => { if (!((mogelijk >> kamer) & 1)) verlies(weg, ik, mask); });
        });
        if (s) return s;
        const kamer = eerste(kv[ik]!);
        const daar = wie.filter((q) => (kv[q]! >> kamer) & 1);
        if (zeker(ik, kamer) && daar.length === 1) {
          const t = stap({ techniek: 'kamer', zwaarte: 3, wie: [ik, daar[0]!], kamer, aanwijzing: i }, (weg) =>
            houd(weg, daar[0]!, (r) => kamerMasker[kamer]![r]!),
          );
          if (t) return t;
        }
      }
    }
    return null;
  }

  function voorwerpen(): Stap | null {
    for (let i = 0; i < aanwijzingen.length; i++) {
      const mask = soortMasker[i];
      if (!mask) continue;
      const ik = van(aanwijzingen[i]!.wie);
      const kanErop = (q: number) => { for (let r = 0; r < n; r++) if (kan[q * n + r]! & mask[r]!) return true; return false; };
      const erop = (q: number) => { for (let r = 0; r < n; r++) if (kan[q * n + r]! & ~mask[r]!) return false; return true; };
      const zeker = ik >= 0 ? ik : personen.find(erop);
      const basis = { techniek: 'voorwerp' as const, zwaarte: 2 as const, aanwijzing: i };
      if (zeker !== undefined) {
        const s = stap({ ...basis, wie: [zeker] }, (weg) => { for (const q of personen) if (q !== zeker) verlies(weg, q, mask); });
        if (s) return s;
      } else {
        const mogelijk = personen.filter(kanErop);
        if (mogelijk.length !== 1) continue;
        const s = stap({ ...basis, wie: mogelijk }, (weg) => houd(weg, mogelijk[0]!, (r) => mask[r]!));
        if (s) return s;
      }
    }
    return null;
  }

  function daderkamer(): Stap | null {
    const kv = personen.map(kamersVan);
    for (let kamer = 0; kamer < kamerMasker.length; kamer++) {
      if (!((kv[v]! >> kamer) & 1)) continue;
      const mask = kamerMasker[kamer]!;
      const zeker = personen.filter((q) => q !== v && kv[q] === 1 << kamer);
      const kandidaten = personen.filter((q) => kanDader[q] && (kv[q]! >> kamer) & 1);
      const basis = { techniek: 'daderkamer' as const, zwaarte: 3 as const, kamer };
      if (zeker.length > 1 || !kandidaten.length || zeker.some((q) => !kanDader[q])) {
        const s = stap({ ...basis, wie: [v, ...zeker] }, (weg) => verlies(weg, v, mask));
        if (s) return s;
      }
      if (kv[v] !== 1 << kamer) continue;
      const s = stap({ ...basis, wie: [v, ...zeker] }, (weg) => {
        for (const q of personen) if (q !== v && !zeker.includes(q) && (zeker.length || !kanDader[q])) verlies(weg, q, mask);
      });
      if (s) return s;
      if (kandidaten.length === 1) {
        const t = stap({ ...basis, wie: [v, kandidaten[0]!] }, (weg) => houd(weg, kandidaten[0]!, (r) => mask[r]!));
        if (t) return t;
      }
    }
    return null;
  }

  function overal(): Stap | null {
    for (const q of personen) {
      const plekken = vast[q] ? [] : cellen(q);
      if (plekken.length < 2 || plekken.length > 4) continue;
      const s = stap({ techniek: 'overal', zwaarte: 4, wie: [q] }, (weg) => {
        for (const o of personen)
          if (o !== q)
            houd(weg, o, (r) => ~plekken.reduce((alles, c) => alles & (((c / n) | 0) === r ? vol : 1 << c % n), vol));
      });
      if (s) return s;
    }
    return null;
  }

  const technieken: [number, () => Stap | null][] = [
    [1, directe], [1, plaatsen], [1, strepen],
    [2, () => lijngroep(1)], [2, () => relaties(true)], [2, voorwerpen], [2, kamers],
    [3, () => relaties(false)], [3, daderkamer], [3, () => lijngroep(2)],
    [4, () => lijngroep(3)], [4, overal],
  ];

  const stappen: Stap[] = [];
  let tegenspraak = false;
  bezig: while (true) {
    if (personen.some((q) => !hoeveel(q))) { tegenspraak = true; break; }
    for (const [zwaarte, zoek] of technieken) {
      if (zwaarte > maxZwaarte) break;
      const s = zoek();
      if (s) { stappen.push(s); continue bezig; }
    }
    break;
  }
  return {
    opgelost: !tegenspraak && vast.every(Boolean),
    tegenspraak,
    stappen,
    zwaarte: stappen.reduce((z, s) => Math.max(z, s.zwaarte), 0),
    over: personen.map(cellen),
  };
}
