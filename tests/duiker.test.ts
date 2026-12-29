import { describe, expect, it } from 'vitest';
import reserves from '../src/data/reserve.json';
import type { Kaart, Zaak } from '../src/engine/model.ts';
import { zaakOfReserve } from '../src/engine/reserve.ts';
import { isWater } from '../src/engine/rules.ts';
import { zoekOplossingen } from '../src/engine/solver.ts';
import { leesFamilie, schrijfFamilie } from '../src/family/bestand.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { DUIKER, metDuiker, moetTeWater, verdeelRollen, verdeelZelf } from '../src/family/rolverdeling.ts';
import { kenmerkenVan } from '../src/family/uiterlijk.ts';
import { kleedVoor, UITDEEL } from '../src/family/zwemkleding.ts';
import { KAARTEN } from '../src/scenes/kaarten.ts';
import { NIVEAU_VAN } from '../src/scenes/niveaus.ts';

const nat = KAARTEN.filter((k) => k.n >= 7 && moetTeWater(k));
const inWater = (kaart: Kaart, z: Zaak) => { const [r, k] = z.oplossing[DUIKER]!; return isWater(kaart, r * kaart.n + k); };

describe('de duiker', () => {
  it('hoort bij de woonboot, het kasteel en de camping', () => {
    expect([...new Set(nat.map((k) => k.locatie))].sort()).toEqual(['camping', 'kasteel', 'woonboot']);
    expect(nat).toHaveLength(9);
  });
  it('staat daar altijd in het water, is nooit dader of slachtoffer, en de zaak blijft eerlijk', () => {
    for (const kaart of nat)
      for (let i = 0; i < 4; i++) {
        const r = metDuiker(verdeelRollen(DEMOFAMILIE, kaart.n, i), DEMOFAMILIE, kaart, `d${i}`);
        expect(new Set(r.spelers.map((s) => s.id)).size).toBe(kaart.n);
        for (const k of ['A', 'B']) expect(r.spelers.filter((s) => s.kant === k).length).toBeGreaterThan(1);
        for (const maxPogingen of [undefined, 0]) {
          const z = zaakOfReserve({ seed: `d${i}`, kaart, niveau: NIVEAU_VAN[kaart.n]!, ...r, wapen: 'handdoek', maxPogingen }, reserves as unknown as Zaak[]);
          expect(inWater(kaart, z)).toBe(true);
          expect([z.dader, z.slachtoffer]).not.toContain(DUIKER);
          expect(zoekOplossingen({ kaart, spelers: z.spelers, slachtoffer: z.slachtoffer, aanwijzingen: z.aanwijzingen })).toHaveLength(1);
        }
      }
  }, 60_000);
  it('komt niet langs op het droge, of als hij niet meedoet, en verdringt niemand die gekozen is', () => {
    const tuin = KAARTEN.find((k) => k.id === 'tuin-7')!, boot = nat.find((k) => k.id === 'woonboot-7')!;
    const r = verdeelRollen(DEMOFAMILIE, 7, 1);
    expect(metDuiker(r, DEMOFAMILIE, tuin, 'x')).toBe(r);
    const thuis = { ...DEMOFAMILIE, gasten: DEMOFAMILIE.gasten.map((g) => ({ ...g, doetMee: g.id !== DUIKER })) };
    expect(metDuiker(r, thuis, boot, 'x')).toBe(r);
    for (let i = 0; i < 30; i++) {
      const mee = ['siep', 'floor', 'door', 'hilde'];
      const z = metDuiker(verdeelZelf(DEMOFAMILIE, 7, { mee }, `z${i}`), DEMOFAMILIE, boot, `z${i}`);
      expect(z.spelers.map((s) => s.id)).toEqual(expect.arrayContaining([...mee, DUIKER, z.dader, z.slachtoffer]));
    }
  });
  it('komt er vanzelf bij in een familie van voor zijn tijd', () => {
    const oud = JSON.parse(schrijfFamilie(DEMOFAMILIE));
    oud.gasten = oud.gasten.filter((g: { id: string }) => g.id !== DUIKER);
    expect(leesFamilie(oud)).toEqual(DEMOFAMILIE);
    expect(leesFamilie({ ...oud, gasten: [] }).gasten).toEqual([]);
  });
});

describe('zwemkleding', () => {
  const boot = nat.find((k) => k.id === 'woonboot-7')!;
  const water = boot.kamerVan.findIndex((_, c) => isWater(boot, c)), droog = boot.kamerVan.findIndex((_, c) => !isWater(boot, c));
  it('draagt iedereen die in het water is neergezet, met dezelfde bril, baard en hoed', () => {
    for (const l of [...DEMOFAMILIE.leden, ...DEMOFAMILIE.gasten]) {
      const u = kleedVoor(boot, l.id, l.uiterlijk, water);
      expect(UITDEEL).toContain(u.kleding);
      expect(kenmerkenVan(u)).toEqual(kenmerkenVan(l.uiterlijk));
      expect(kleedVoor(boot, l.id, l.uiterlijk, water)).toBe(u);
    }
  });
  it('verklapt niets: op het droge en zolang iemand nergens staat verandert er niets', () => {
    const { id, uiterlijk: u } = DEMOFAMILIE.leden[0]!;
    expect(kleedVoor(boot, id, u, undefined)).toBe(u);
    expect(kleedVoor(boot, id, u, droog)).toBe(u);
  });
});
