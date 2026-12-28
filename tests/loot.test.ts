import { expect, it } from 'vitest';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { kanOp } from '../src/scenes/eigen.ts';
import { MATEN } from '../src/scenes/niveaus.ts';
import { loot } from '../src/ui/KiesZaak.tsx';

it('loot elke plaats die past, beide soorten zaken, en niet twee keer dezelfde plaats', () => {
  for (const n of MATEN) {
    const keer = Array.from({ length: 400 }, () => loot(DEMOFAMILIE, n));
    for (const k of keer) expect(kanOp(DEMOFAMILIE, k.locatie, n)).toBe(true);
    expect(new Set(keer.map((k) => k.locatie)).size).toBe(n === 10 ? 11 : 13);
    expect(new Set(keer.map((k) => k.toon)).size).toBe(2);
    for (let i = 0; i < 100; i++) expect(loot(DEMOFAMILIE, n, 'tuin').locatie).not.toBe('tuin');
  }
});
