import { describe, expect, it } from 'vitest';
import { maakZaak } from '../src/engine/generate.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import type { Familie, Feest } from '../src/family/model.ts';
import { kiesWapen } from '../src/family/rolverdeling.ts';
import { kiesAankleding, kleedAan } from '../src/scenes/aankleding.ts';
import { zoekKaart } from '../src/scenes/kaarten.ts';
import { NIVEAU_VAN } from '../src/scenes/niveaus.ts';
import { dagelijkseZaak, dagnummer, datumVan, feestenOp, feestzaak, langeDag, maatOp, morgenVan, type Dagzaak } from '../src/spel/dag.ts';
import { LOCATIES } from '../src/scenes/kaarten.ts';
import { nieuwSpel } from '../src/spel/spel.ts';
import { uitslagTekst } from '../src/text/uitslag.ts';

const reeks = (van: string, n: number) => Array.from({ length: n }, (_, i) => new Date((dagnummer(van) + i) * 864e5).toISOString().slice(0, 10));
const bouw = (d: Dagzaak) => {
  const kaart = kleedAan(zoekKaart(d.locatie, d.n), kiesAankleding(d.familie, zoekKaart(d.locatie, d.n), d.seed));
  return maakZaak({ seed: d.seed, kaart, niveau: NIVEAU_VAN[d.n]!, ...d.rollen, wapen: kiesWapen(kaart, d.seed) });
};

describe('de dag', () => {
  it('wisselt om middernacht in Nederland, in winter en zomer', () => {
    expect(datumVan(Date.UTC(2026, 11, 27, 22, 59, 59))).toBe('2026-12-27');
    expect(datumVan(Date.UTC(2026, 11, 27, 23, 0, 0))).toBe('2026-12-28');
    expect(datumVan(Date.UTC(2026, 6, 1, 21, 59, 59))).toBe('2026-07-01');
    expect(datumVan(Date.UTC(2026, 6, 1, 22, 0, 0))).toBe('2026-07-02');
    expect(morgenVan('2026-12-31')).toBe('2027-01-01');
    expect(langeDag('2026-12-27')).toBe('zondag 27 december');
  });
  it('is vanaf 29 december altijd 7 bij 7, en eerdere dagen veranderen niet', () => {
    expect(reeks('2026-12-21', 9).map(maatOp)).toEqual([5, 5, 6, 6, 6, 7, 7, 5, 7]);
    expect(new Set(reeks('2026-12-29', 400).map(maatOp))).toEqual(new Set([7]));
  });
});

describe('dagelijkse zaak', () => {
  it('is met dezelfde familie en versie precies hetzelfde', () => {
    for (const datum of reeks('2026-12-27', 7)) {
      const een = bouw(dagelijkseZaak(DEMOFAMILIE, 'v1', datum));
      expect(een).not.toBeNull();
      expect(bouw(dagelijkseZaak(structuredClone(DEMOFAMILIE), 'v1', datum))).toEqual(een);
      expect(bouw(dagelijkseZaak(DEMOFAMILIE, 'v2', datum))!.id).not.toBe(een!.id);
    }
  }, 30_000);
  it('komt overal langs en geeft iedereen een beurt', () => {
    const jaar = reeks('2027-01-01', 200).map((d) => dagelijkseZaak(DEMOFAMILIE, 'v', d));
    expect(new Set(jaar.map((z) => z.locatie)).size).toBe(Object.keys(LOCATIES).length);
    expect(new Set(jaar.map((z) => z.rollen.dader)).size).toBe(DEMOFAMILIE.leden.length);
    expect(Math.max(...jaar.map((z) => z.n))).toBe(7);
  });
  it('wordt nooit kleiner dan 7 bij 7, en zegt het als de familie te klein is', () => {
    const zeven: Familie = { ...DEMOFAMILIE, leden: DEMOFAMILIE.leden.slice(3, 5) };
    expect(dagelijkseZaak(zeven, 'v', '2026-12-30').n).toBe(7);
    const feest: Feest = { id: 'f', datum: '01-01', voor: '', titel: '', boodschap: '', locatie: 'tuin', n: 10, toon: 'mild' };
    expect(feestzaak(zeven, feest, '2027-01-01').n).toBe(7);
    expect(feestzaak(DEMOFAMILIE, { ...feest, n: 5 }, '2027-01-01').n).toBe(7);
    expect(() => dagelijkseZaak({ ...zeven, gasten: zeven.gasten.slice(1) }, 'v', '2026-12-30')).toThrow('nodig voor 7×7');
  });
});

describe('feestzaak', () => {
  const feest: Feest = { id: 'f-1', datum: '02-29', voor: 'cokkie', titel: 'De taart', boodschap: 'Nog vele jaren!', locatie: 'huisA', n: 8, toon: 'mild' };
  const f: Familie = { ...DEMOFAMILIE, feesten: [feest] };
  it('komt elk jaar terug, ook na een schrikkeldag', () => {
    expect(reeks('2027-01-01', 365).filter((d) => feestenOp(f, d).length)).toEqual(['2027-02-28']);
    expect(reeks('2028-01-01', 366).filter((d) => feestenOp(f, d).length)).toEqual(['2028-02-29']);
  });
  it('heeft de hoofdpersoon erbij en is overal gelijk', () => {
    const z = feestzaak(f, feest, '2027-02-28');
    expect(z.rollen.spelers.map((s) => s.id)).toContain('cokkie');
    expect(z).toEqual(feestzaak(structuredClone(f), structuredClone(feest), '2027-02-28'));
    expect(z.eigen).toEqual({ titel: 'De taart', inleiding: '', slot: 'Nog vele jaren!' });
  });
});

it('de uitslag verklapt niets en noemt niemand', () => {
  const d = dagelijkseZaak(DEMOFAMILIE, 'v1', '2026-12-28');
  const spel = { ...nieuwSpel(bouw(d)!, 'moord', 0), dag: d.dag, seconden: 272, hints: 1, klaar: true };
  const tekst = uitslagTekst(spel, 'https://voorbeeld.nl/');
  expect(tekst).toBe('De Familiezaak van maandag 28 december\nMakkelijk, 5×5\nOpgelost in 4:32, 1 hint, 0 fouten\nhttps://voorbeeld.nl/');
  const eigen = uitslagTekst({ ...spel, dag: undefined, eigen: { titel: 'Barend en de taart', inleiding: '', slot: '' } }, '');
  expect(eigen).toBe('De Familiezaak\nMakkelijk, 5×5\nOpgelost in 4:32, 1 hint, 0 fouten');
});
