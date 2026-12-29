import { describe, expect, it } from 'vitest';
import { redeneer } from '../src/engine/deduce.ts';
import { zoekOplossingen } from '../src/engine/solver.ts';
import { KAARTEN } from '../src/scenes/kaarten.ts';
import { brute, losseflodder } from './hulp.ts';

const klein = KAARTEN.filter((k) => k.n === 5);
const sorteer = (x: number[][]) => x.map((y) => y.join()).sort();

describe('solver en redeneerder', () => {
  it('solver vindt precies dezelfde oplossingen als alles proberen', () => {
    let meer = 0;
    for (let i = 0; i < 80; i++) {
      const { p, pos } = losseflodder(klein[i % klein.length]!, `s${i}`, 1 + (i % 2));
      const alles = brute(p);
      expect(alles).toContainEqual(pos);
      expect(sorteer(zoekOplossingen(p, Infinity))).toEqual(sorteer(alles));
      if (alles.length > 1) meer++;
    }
    expect(meer).toBeGreaterThan(10); // de test zegt alleen iets als er ook onopgeloste gevallen bij zitten
  });

  it('redeneerder streept nooit een mogelijke oplossing weg, met alle soorten aanwijzingen', () => {
    const technieken = new Set<string>();
    const soorten = new Set<string>();
    const borden = KAARTEN.filter((k) => k.n <= 7);
    for (let i = 0; i < 900; i++) {
      const { p } = losseflodder(borden[i % borden.length]!, `r${i}`, 2);
      const oplossingen = zoekOplossingen(p, 200);
      const u = redeneer(p);
      expect(u.tegenspraak).toBe(false);
      for (const o of oplossingen) o.forEach((c, q) => expect(u.over[q]!.includes(c), `r${i}`).toBe(true));
      if (u.opgelost) expect(oplossingen.length).toBe(1);
      u.stappen.forEach((s) => technieken.add(s.techniek));
      p.aanwijzingen.forEach((a) => soorten.add(a.feit.type));
    }
    expect(technieken.size).toBe(11);
    expect(soorten.size).toBe(20);
  });

  it('meldt tegenspraak bij een onmogelijk bord', () => {
    const { p, pos } = losseflodder(klein[0]!, 'fout', 2);
    const begin = p.spelers.map((_, i) => (i < 2 ? pos[0]! : null));
    expect(redeneer(p, { begin }).tegenspraak).toBe(true);
  });
});
