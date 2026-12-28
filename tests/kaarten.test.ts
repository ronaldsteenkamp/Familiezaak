import { describe, expect, it } from 'vitest';
import { isBegaanbaar } from '../src/engine/rules.ts';
import { KAARTEN, LOCATIES } from '../src/scenes/kaarten.ts';
import { HUISDIEREN, voorwerpSoort, VOORWERPEN, WISSEL } from '../src/scenes/voorwerpen.ts';
import { HEEFT_TEKENING } from '../src/ui/tekening/Voorwerpen.tsx';

describe('kaarten', () => {
  it('de eerste vijf locaties hebben ook de kleine kaarten van vroeger, en alleen de huizen geen 10', () => {
    expect(KAARTEN.map((k) => k.id).sort()).toEqual(
      Object.keys(LOCATIES).flatMap((l) => [...(['apotheek', 'huisA', 'huisB', 'tuin', 'woonboot'].includes(l) ? [5, 6] : []), 7, 8, ...(!l.startsWith('huis') ? [10] : [])].map((n) => `${l}-${n}`)).sort(),
    );
  });
  it('elk voorwerp heeft een eigen teken of kan met een ander wisselen', () => {
    const tekens = Object.values(VOORWERPEN).flatMap((v) => ('teken' in v ? [v.teken] : []));
    expect(new Set(tekens).size).toBe(tekens.length);
    const gebruikt = new Set(KAARTEN.flatMap((k) => k.voorwerpen.map((v) => v.soort)));
    const wissels = Object.entries(WISSEL).flatMap(([oud, l]) => l.map((nieuw) => [oud, nieuw] as const));
    for (const [oud, nieuw] of wissels) expect(!!voorwerpSoort(oud).op, `${oud} en ${nieuw}`).toBe(!!voorwerpSoort(nieuw).op);
    const wissel = new Set<string>(wissels.map(([, nieuw]) => nieuw));
    expect(Object.keys(VOORWERPEN).filter((id) => !gebruikt.has(id) && !wissel.has(id))).toEqual(HUISDIEREN.filter((id) => id !== 'hond'));
    for (const id of Object.keys(VOORWERPEN)) expect(HEEFT_TEKENING(id), id).toBe(true);
  });
  it.each(KAARTEN.map((k) => [k.id, k] as const))('%s klopt', (_, kaart) => {
    const { n } = kaart;
    expect(kaart.voorwerpen.length).toBeGreaterThanOrEqual(6);
    expect(kaart.voorwerpen.length).toBeLessThanOrEqual(n === 10 ? 20 : 12);
    const per = new Map<string, number>();
    for (const v of kaart.voorwerpen) {
      per.set(v.soort, (per.get(v.soort) ?? 0) + 1);
      expect(voorwerpSoort(v.soort).maten).toContain(v.cellen.length);
    }
    expect([...per.values()].filter((x) => x > 1).length).toBeGreaterThanOrEqual(2);

    // Elke kamer is één geheel.
    kaart.kamers.forEach((_k, i) => {
      const alle = kaart.kamerVan.flatMap((x, c) => (x === i ? [c] : []));
      const gezien = new Set([alle[0]!]);
      for (const c of gezien)
        for (const b of [c - n, c + n, c % n ? c - 1 : -1, c % n < n - 1 ? c + 1 : -1]) if (kaart.kamerVan[b] === i) gezien.add(b);
      expect(gezien.size).toBe(alle.length);
    });
    // Openingen zitten in een muur, een raam altijd in een buitenmuur, en alles is bereikbaar.
    const groep = new Set([0]);
    for (let keer = 0; keer < kaart.kamers.length; keer++)
      for (const o of kaart.openingen) {
        const kamer = (r: number, k: number) => (r >= 0 && k >= 0 && r < n && k < n ? kaart.kamerVan[r * n + k]! : -1);
        const a = kamer(o.r, o.k);
        const b = o.as === 'h' ? kamer(o.r - 1, o.k) : kamer(o.r, o.k - 1);
        expect(a).not.toBe(b);
        expect(o.soort === 'raam').toBe(a < 0 || b < 0);
        if (a >= 0 && b >= 0 && (groep.has(a) || groep.has(b))) groep.add(a).add(b);
      }
    expect(groep.size).toBe(kaart.kamers.length);
    for (let i = 0; i < n; i++) {
      const lijn = Array.from({ length: n }, (_x, j) => j);
      expect(lijn.some((j) => isBegaanbaar(kaart, i * n + j))).toBe(true);
      expect(lijn.some((j) => isBegaanbaar(kaart, j * n + i))).toBe(true);
    }
  });
});
