import { describe, expect, it } from 'vitest';
import { maakHint } from '../src/engine/hint.ts';
import { redeneer } from '../src/engine/deduce.ts';
import { maakZaak } from '../src/engine/generate.ts';
import type { PersoonsFeit, Zaak } from '../src/engine/model.ts';
import { zoekOplossingen } from '../src/engine/solver.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { kiesWapen, verdeelRollen } from '../src/family/rolverdeling.ts';
import { KAARTEN } from '../src/scenes/kaarten.ts';
import { NIVEAU_VAN } from '../src/scenes/niveaus.ts';
import { autoKruisjes, doe, gum, heeftFout, iedereenStaat, isUitgewerkt, kruis, LEEG_BORD, nieuwSpel, notitie, notitiesOp, ongedaan, opnieuw, plaats, tijdTekst } from '../src/spel/spel.ts';
import { UITLEGKAART, uitlegZaak } from '../src/spel/uitleg.ts';
import { hintWaarom } from '../src/text/hints.ts';
import type { Namen } from '../src/text/aanwijzingen.ts';

const namen: Namen = { persoon: (id) => [...DEMOFAMILIE.leden, ...DEMOFAMILIE.gasten].find((l) => l.id === id)!.naam, kant: (k) => DEMOFAMILIE.kanten[k] };
const plek = (z: Zaak, id: string) => z.oplossing[id]![0] * z.n + z.oplossing[id]![1];

describe('bord', () => {
  it('automatische kruisjes vervallen bij weghalen, eigen kruisjes blijven', () => {
    let b = kruis(LEEG_BORD, 1);
    b = kruis(b, 14);
    b = plaats(b, 'a', 0); // rij 0 en kolom 0 op 4x4
    expect([...autoKruisjes(b, 4)].sort((x, y) => x - y)).toEqual([1, 2, 3, 4, 8, 12]);
    b = plaats(b, 'b', 5);
    b = gum(b, 0);
    expect([...autoKruisjes(b, 4)].sort((x, y) => x - y)).toEqual([1, 4, 6, 7, 9, 13]);
    expect(b.kruisjes).toEqual([1, 14]);
  });
  it('plaatsen verhuist, vervangt en haalt weg', () => {
    let b = plaats(LEEG_BORD, 'a', 3);
    b = plaats(b, 'a', 6);
    expect(b.plaatsen).toEqual({ a: 6 });
    b = plaats(b, 'b', 6);
    expect(b.plaatsen).toEqual({ b: 6 });
    expect(plaats(b, 'b', 6).plaatsen).toEqual({});
  });
  it('notities, kruisjes en gum', () => {
    let b = notitie(notitie(LEEG_BORD, 'a', 3), 'b', 3);
    expect(notitiesOp(b, 3)).toEqual(['a', 'b']);
    expect(notitiesOp(notitie(b, 'a', 3), 3)).toEqual(['b']);
    expect(notitiesOp(gum(b, 3), 3)).toEqual([]);
    b = kruis(b, 3);
    expect(notitiesOp(b, 3)).toEqual([]);
    expect(notitie(b, 'a', 3).kruisjes).toEqual([]);
    expect(gum(LEEG_BORD, 3)).toBe(LEEG_BORD);
  });
  it('ongedaan maken en opnieuw', () => {
    const z = uitlegZaak();
    const s0 = nieuwSpel(z, 'moord', 0);
    const s1 = doe(s0, kruis(s0.bord, 2));
    const s2 = opnieuw(s1);
    expect(s2.bord).toEqual(LEEG_BORD);
    expect(ongedaan(s2).bord).toEqual(s1.bord);
    expect(ongedaan(ongedaan(s2)).bord).toEqual(LEEG_BORD);
    expect(ongedaan(s0)).toBe(s0);
  });
  it('controleren ziet foute personen en foute kruisjes', () => {
    const z = uitlegZaak();
    const s = nieuwSpel(z, 'moord', 0);
    const [a, b] = z.spelers.map((x) => x.id) as [string, string];
    expect(heeftFout(doe(s, plaats(s.bord, a, plek(z, a))))).toBe(false);
    expect(heeftFout(doe(s, plaats(s.bord, a, plek(z, b))))).toBe(true);
    expect(heeftFout(doe(s, kruis(s.bord, plek(z, b))))).toBe(true);
  });
  it('tijd', () => expect([5, 65, 3725].map(tijdTekst)).toEqual(['0:05', '1:05', '1:02:05']));
});

describe('uitleg', () => {
  it('heeft één oplossing en begint met iemand die direct te plaatsen is', () => {
    const z = uitlegZaak();
    const p = { kaart: UITLEGKAART, spelers: z.spelers, slachtoffer: z.slachtoffer, aanwijzingen: z.aanwijzingen };
    expect(zoekOplossingen(p).length).toBe(1);
    const h = maakHint(p, {})!;
    expect(h.wie).not.toBe(z.slachtoffer);
    expect(h.stappen.map((s) => s.techniek)).toEqual(['aanwijzing', 'plaats']);
  });
});

it('een aanwijzing over een ander is pas uitgewerkt als die ander er ook staat', () => {
  const z = uitlegZaak();
  const [a, b, c] = z.spelers.map((s) => s.id) as [string, string, string];
  const op = (feit: PersoonsFeit, plaatsen: Record<string, number>) => isUitgewerkt(UITLEGKAART, z, plaatsen, { wie: a, feit });
  const ten: PersoonsFeit = { type: 'windstreek', ns: 'noord', ow: 'west', van: b };
  expect(op(ten, { [a]: 0 })).toBe(false);
  expect(op(ten, { [b]: 9 })).toBe(false);
  expect(op(ten, { [a]: 0, [c]: 9 })).toBe(false);
  expect(op(ten, { [a]: 0, [b]: 9 })).toBe(true);
  expect(op({ type: 'hoek' }, { [a]: 0 })).toBe(true);
  // "Iemand van een familie": pas als zo iemand in dezelfde kamer staat.
  const kant = z.spelers.find((s) => s.id === b)!.kant!;
  expect(op({ type: 'kantInKamer', kant }, { [a]: 0 })).toBe(false);
  expect(op({ type: 'kantInKamer', kant }, { [a]: 0, [b]: 2 })).toBe(false);
  expect(op({ type: 'kantInKamer', kant }, { [a]: 0, [b]: 5 })).toBe(true);
});

describe('hints', () => {
  it('brengen je vanaf een leeg bord naar de oplossing, met korte en kloppende uitleg', () => {
    const lengtes: number[] = [];
    for (const kaart of KAARTEN)
      for (let i = 0; i < 4; i++) {
        const z = maakZaak({ seed: `h${i}`, kaart, niveau: NIVEAU_VAN[kaart.n]!, ...verdeelRollen(DEMOFAMILIE, kaart.n, i), wapen: kiesWapen(kaart, 'h') })!;
        const p = { kaart, spelers: z.spelers, slachtoffer: z.slachtoffer, aanwijzingen: z.aanwijzingen };
        let s = nieuwSpel(z, 'moord', 0);
        while (!iedereenStaat(s)) {
          const h = maakHint(p, s.bord.plaatsen)!;
          expect(s.bord.plaatsen[h.wie]).toBeUndefined();
          expect(h.cel).toBe(plek(z, h.wie));
          // Het slachtoffer is altijd de laatste hint.
          if (h.wie === z.slachtoffer) expect(Object.keys(s.bord.plaatsen)).toHaveLength(kaart.n - 1);
          for (const st of h.stappen) for (const w of st.weg) expect(plek(z, z.spelers[w.wie]!.id)).not.toBe(w.cel);
          // De genoemde aanwijzingen zijn genoeg.
          expect(redeneer(h.puzzel, { begin: z.spelers.map((x) => s.bord.plaatsen[x.id] ?? null) }).over[z.spelers.findIndex((x) => x.id === h.wie)]).toEqual([h.cel]);
          const waarom = hintWaarom(h, namen, (id) => s.bord.plaatsen[id] !== undefined);
          for (const r of waarom) expect(r).toMatch(/^[*A-Z].*\.$/);
          expect(waarom.join()).not.toMatch(/undefined|null/);
          // Een hint verklapt nooit een vakje.
          expect(waarom.join()).not.toMatch(/rij \d+, kolom \d+/);
          lengtes.push(waarom.length);
          s = doe(s, plaats(s.bord, h.wie, h.cel));
        }
        expect(heeftFout(s)).toBe(false);
      }
    lengtes.sort((a, b) => a - b);
    expect(lengtes[lengtes.length >> 1]).toBeLessThanOrEqual(4);
    expect(lengtes[Math.floor(lengtes.length * 0.9)]).toBeLessThanOrEqual(9);
  }, 60_000);
});
