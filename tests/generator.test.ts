import { describe, expect, it } from 'vitest';
import reserves from '../src/data/reserve.json' with { type: 'json' };
import { redeneer } from '../src/engine/deduce.ts';
import { maakZaak } from '../src/engine/generate.ts';
import type { Zaak } from '../src/engine/model.ts';
import { vulRollen, zaakOfReserve } from '../src/engine/reserve.ts';
import { maakRng } from '../src/engine/rng.ts';
import { inKamerVanSlachtoffer, isOplossing } from '../src/engine/rules.ts';
import { zoekOplossingen } from '../src/engine/solver.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { kiesWapen, verdeelRollen } from '../src/family/rolverdeling.ts';
import { KAARTEN, zoekKaart } from '../src/scenes/kaarten.ts';
import { NIVEAU_VAN } from '../src/scenes/niveaus.ts';

const opdracht = (kaartId: string, i: number) => {
  const kaart = KAARTEN.find((k) => k.id === kaartId)!;
  return { seed: `t${i}`, kaart, niveau: NIVEAU_VAN[kaart.n]!, ...verdeelRollen(DEMOFAMILIE, kaart.n, i), wapen: kiesWapen(kaart, `t${i}`) };
};
const puzzel = (z: Zaak) => ({ kaart: zoekKaart(z.locatie, z.n), spelers: z.spelers, slachtoffer: z.slachtoffer, aanwijzingen: z.aanwijzingen });
const plekken = (z: Zaak) => z.spelers.map((s) => z.oplossing[s.id]![0] * z.n + z.oplossing[s.id]![1]);

describe('generator', () => {
  it('eigen willekeur ligt vast', () => {
    const r = maakRng('familiezaak');
    expect([r.geheel(1000), r.geheel(1000), r.geheel(1000), r.geheel(1000)]).toMatchInlineSnapshot(`
      [
        949,
        981,
        965,
        382,
      ]
    `);
  });
  it('dezelfde seed geeft altijd dezelfde zaak', () => {
    for (const id of ['woonboot-5', 'huisA-6', 'huisB-7', 'tuin-10']) {
      expect(maakZaak(opdracht(id, 3))).toEqual(maakZaak(opdracht(id, 3)));
      expect(maakZaak(opdracht(id, 3))!.oplossing).not.toEqual(maakZaak(opdracht(id, 4))!.oplossing);
    }
    // Verandert deze snapshot, hoog dan GENERATOR_VERSIE op.
    expect(maakZaak(opdracht('woonboot-6', 1))).toMatchSnapshot();
  });
  it.each(KAARTEN.map((k) => k.id))('%s: geldige zaak met kloppende stappen', (id) => {
    for (let i = 0; i < 4; i++) {
      const z = maakZaak(opdracht(id, i))!;
      const p = puzzel(z);
      const pos = plekken(z);
      expect(isOplossing(p, pos)).toBe(true);
      expect(inKamerVanSlachtoffer(p, pos).sort()).toEqual([z.slachtoffer, z.dader].sort());
      expect(zoekOplossingen(p)).toEqual([pos]);
      for (const kant of ['A', 'B']) expect(z.spelers.filter((s) => s.kant === kant).length).toBeGreaterThanOrEqual(2);
      // Basis voor de hints: geen enkele stap spreekt de oplossing tegen.
      for (const s of redeneer(p).stappen) {
        for (const w of s.weg) expect(pos[w.wie]).not.toBe(w.cel);
        if (s.geplaatst) expect(pos[s.geplaatst.wie]).toBe(s.geplaatst.cel);
      }
    }
  });
  it('gebruikt geen Math.random of Date in de engine', async () => {
    const { readdirSync, readFileSync } = await import('node:fs');
    for (const b of readdirSync('src/engine')) {
      const code = readFileSync(`src/engine/${b}`, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, '');
      expect(code).not.toMatch(/Math\.random|\bDate\b|document|window|from 'react/);
    }
  });
});

describe('reservezaken', () => {
  it('kloppen ook na het invullen van echte rollen', () => {
    expect(new Set(reserves.map((r) => r.kaart)).size).toBe(KAARTEN.length);
    (reserves as unknown as Zaak[]).forEach((r, i) => {
      const o = opdracht(r.kaart, i);
      const z = vulRollen(r, o);
      expect(zoekOplossingen(puzzel(z))).toEqual([plekken(z)]);
      expect(redeneer(puzzel(z)).opgelost).toBe(true);
      expect(inKamerVanSlachtoffer(puzzel(z), plekken(z)).sort()).toEqual([o.slachtoffer, o.dader].sort());
      expect(JSON.stringify(z)).not.toMatch(/"rol\d/);
    });
  });
  it('springt bij als er geen zaak lukt', () => {
    const z = zaakOfReserve({ ...opdracht('tuin-8', 1), maxPogingen: 0 }, reserves as unknown as Zaak[]);
    expect(z.kaart).toBe('tuin-8');
  });
});

describe('rolverdeling', () => {
  it('iedereen is even vaak dader en slachtoffer en doet ongeveer even vaak mee', () => {
    const tel = { mee: new Map<string, number>(), slachtoffer: new Map<string, number>(), dader: new Map<string, number>() };
    const plus = (m: Map<string, number>, id: string) => m.set(id, (m.get(id) ?? 0) + 1);
    for (let i = 0; i < 1000; i++) {
      const r = verdeelRollen(DEMOFAMILIE, 6, i);
      expect(r.dader).not.toBe(r.slachtoffer);
      expect(new Set(r.spelers.map((s) => s.id)).size).toBe(6);
      r.spelers.forEach((s) => plus(tel.mee, s.id));
      plus(tel.slachtoffer, r.slachtoffer);
      plus(tel.dader, r.dader);
    }
    for (const x of tel.slachtoffer.values()) expect(x).toBe(100);
    for (const x of tel.dader.values()) expect(Math.abs(x - 100)).toBeLessThan(20);
    for (const x of tel.mee.values()) expect(Math.abs(x - 600)).toBeLessThan(60);
  });
  it('vult aan met gastrollen en respecteert de schakelaars', () => {
    const klein = { ...DEMOFAMILIE, leden: DEMOFAMILIE.leden.filter((l) => ['barend', 'siep', 'door', 'floor'].includes(l.id)).map((l) => ({ ...l, magDader: l.id !== 'siep', magSlachtoffer: l.id === 'floor' })) };
    for (let i = 0; i < 50; i++) {
      const r = verdeelRollen(klein, 6, i);
      expect(r.spelers.filter((s) => s.kant === null).length).toBe(2);
      expect(r.slachtoffer).toBe('floor');
      expect(r.dader).not.toBe('siep');
    }
  });
  it('kiest geen wapen dat ook als voorwerp op de kaart staat', () => {
    for (let i = 0; i < 200; i++) expect(kiesWapen(zoekKaart('tuin', 6), `w${i}`)).not.toBe('tuinkabouter');
  });
});
