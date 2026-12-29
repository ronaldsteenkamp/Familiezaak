import { describe, expect, it } from 'vitest';
import reserves from '../src/data/reserve.json';
import { redeneer } from '../src/engine/deduce.ts';
import { maakZaak, type Opdracht } from '../src/engine/generate.ts';
import type { Zaak } from '../src/engine/model.ts';
import { vulRollen } from '../src/engine/reserve.ts';
import { isBegaanbaar } from '../src/engine/rules.ts';
import { zoekOplossingen } from '../src/engine/solver.ts';
import { leesFamilie, schrijfFamilie, voegSamen } from '../src/family/bestand.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { nieuwLid } from '../src/family/keuzes.ts';
import type { Familie } from '../src/family/model.ts';
import { verdeelRollen, verdeelZelf } from '../src/family/rolverdeling.ts';
import { kiesAankleding, kleedAan } from '../src/scenes/aankleding.ts';
import { KAARTEN, zoekKaart } from '../src/scenes/kaarten.ts';
import { NIVEAU_VAN } from '../src/scenes/niveaus.ts';
import { HUISDIEREN, WISSEL } from '../src/scenes/voorwerpen.ts';
import { zin } from '../src/text/aanwijzingen.ts';

const F: Familie = {
  ...DEMOFAMILIE,
  huisdieren: [{ id: 'd-0', soort: 'kat', naam: 'Pluis' }, { id: 'd-1', soort: 'konijn', naam: '' }, { id: 'd-2', soort: 'hond', naam: 'Boef' }, { id: 'd-3', soort: 'kat', naam: 'Streep' }],
  voorwerpen: [{ soort: 'stoel', naam: 'piepstoel', lidwoord: 'de' }, { soort: 'bank', naam: "oma's bank", lidwoord: '' }, { soort: 'wachtstoel', naam: "oma's stoel", lidwoord: '' }],
};
const namen = { persoon: (id: string) => id, kant: () => 'x' };

describe.each(KAARTEN.map((k) => [k.id, k] as const))('aangeklede kaart %s', (_, basis) => {
  it('verandert niets aan waar je kunt staan en heeft van elk dier hooguit één', () => {
    for (let i = 0; i < 12; i++) {
      const a = kiesAankleding(F, basis, `s${i}`);
      const kaart = kleedAan(basis, a);
      for (let c = 0; c < basis.n ** 2; c++) expect(isBegaanbaar(kaart, c)).toBe(isBegaanbaar(basis, c));
      const dieren = kaart.voorwerpen.filter((v) => (HUISDIEREN as readonly string[]).includes(v.soort)).map((v) => v.soort);
      expect(new Set(dieren).size).toBe(dieren.length);
      expect(dieren.length).toBeGreaterThan(0);
    }
  });
  it('geeft een eerlijke zaak, ook als reservezaak', () => {
    const a = kiesAankleding(F, basis, 'zaak');
    const kaart = kleedAan(basis, a);
    const o: Opdracht = { seed: 'zaak', kaart, niveau: NIVEAU_VAN[basis.n]!, ...verdeelRollen(F, basis.n, 3), wapen: 'handdoek', vervangen: a.vervangen };
    const reserve = (reserves as unknown as Zaak[]).filter((r) => r.kaart === basis.id);
    expect(reserve.length).toBe(2);
    for (const z of [maakZaak(o)!, ...reserve.map((r) => vulRollen(r, o))]) {
      const p = { kaart, spelers: z.spelers, slachtoffer: z.slachtoffer, aanwijzingen: z.aanwijzingen };
      const goed = z.spelers.map((s) => z.oplossing[s.id]![0] * basis.n + z.oplossing[s.id]![1]);
      expect(zoekOplossingen(p, 2, 50_000_000)).toEqual([goed]);
      expect(redeneer(p).opgelost).toBe(true);
      for (const x of z.aanwijzingen) if ('soort' in x.feit && x.feit.type !== 'naastOpening') expect(kaart.voorwerpen.map((v) => v.soort)).toContain(x.feit.soort);
    }
  }, 20_000);
});

it('eigen namen staan in de zinnen', () => {
  const kaart = kleedAan(zoekKaart('apotheek', 5), { vervangen: { medicijnrobot: 'kat' }, namen: kiesAankleding(F, zoekKaart('apotheek', 5), 'x').namen });
  expect(zin(kaart, { type: 'op', soort: 'stoel' }, namen)).toBe('Zat op de *piepstoel*.');
  // Twee wachtstoelen: een naam zonder lidwoord zou onduidelijk zijn.
  expect(zin(kaart, { type: 'op', soort: 'wachtstoel' }, namen)).toBe('Zat op een *wachtstoel*.');
  const k6 = kleedAan(zoekKaart('woonboot', 10), kiesAankleding({ huisdieren: [F.huisdieren[2]!], voorwerpen: F.voorwerpen }, zoekKaart('woonboot', 10), 'x'));
  expect(zin(k6, { type: 'naast', soort: 'hond' }, namen)).toBe('Was direct naast *Boef de hond*.');
  expect(zin(k6, { type: 'op', soort: 'bank' }, namen)).toBe("Zat op *oma's bank*.");
});

it('bestand bewaart dieren en spullen en weigert onbekende soorten', () => {
  const f = leesFamilie(JSON.parse(schrijfFamilie(F)));
  expect(f.huisdieren.map((d) => d.naam)).toEqual(['Pluis', '', 'Boef', 'Streep']);
  expect(f.voorwerpen).toEqual(F.voorwerpen);
  const k = JSON.parse(schrijfFamilie(F));
  k.huisdieren[0].soort = 'draak';
  k.voorwerpen[0].soort = 'toString';
  delete k.gasten[0].bijnaam;
  expect(leesFamilie(k)).toMatchObject({ huisdieren: { length: 3 }, voorwerpen: { length: 2 } });
  delete k.huisdieren;
  expect(leesFamilie(k).huisdieren).toEqual([]);
});

describe('zelf samengestelde rollen', () => {
  it('volgen de wensen en vullen de rest aan', () => {
    for (let i = 0; i < 60; i++) {
      const r = verdeelZelf(DEMOFAMILIE, 6, { mee: ['floor', 'postbode', 'siep'], slachtoffer: 'hilde', dader: i % 2 ? 'door' : '' }, `${i}`);
      const ids = r.spelers.map((s) => s.id);
      expect(new Set(ids).size).toBe(6);
      expect(ids).toEqual(expect.arrayContaining(['floor', 'postbode', 'siep', 'hilde', r.dader]));
      expect(r.slachtoffer).toBe('hilde');
      expect(r.dader).not.toBe('hilde');
      if (i % 2) expect(r.dader).toBe('door');
      const vol = verdeelZelf(DEMOFAMILIE, 5, { mee: ['floor', 'postbode', 'siep', 'schipper', 'door'] }, `${i}`);
      expect(vol.spelers.map((s) => s.id).sort()).toEqual(['door', 'floor', 'postbode', 'schipper', 'siep']);
    }
  });
  it('leggen uit wat er niet kan', () => {
    expect(() => verdeelZelf(DEMOFAMILIE, 5, { mee: ['floor', 'siep', 'door', 'hilde', 'truida', 'barend'] }, 'x')).toThrow('Je hebt 6 mensen gekozen, maar er passen er 5');
    expect(() => verdeelZelf(DEMOFAMILIE, 5, { mee: ['postbode', 'schipper', 'buurvrouw', 'taartbezorger'] }, 'x')).toThrow('geen dader en slachtoffer');
  });
});

it('nieuwe gezichtsonderdelen en oogkleur gaan mee in het bestand', () => {
  const k = JSON.parse(schrijfFamilie(DEMOFAMILIE));
  Object.assign(k.leden[0].uiterlijk, { kapsel: 'golven', ogen: 'amandel', oogkleur: '#4e83b8', neus: 'rechtrond', mond: 'tanden', baard: 'snorretje', kleding: 'jas', bril: 'zacht', ketting: '#d8d3cc' });
  Object.assign(k.leden[1].uiterlijk, { oogkleur: 'url(x)', ketting: 'zilver' });
  const f = leesFamilie(k);
  expect(f.leden[0]!.uiterlijk).toMatchObject({ kapsel: 'golven', ogen: 'amandel', oogkleur: '#4e83b8', kleding: 'jas', bril: 'zacht', ketting: '#d8d3cc' });
  expect(f.leden[1]!.uiterlijk.ketting).toBeUndefined();
  expect(f.leden[0]!.kenmerken).not.toContain('baard');
  expect(f.leden[1]!.uiterlijk.oogkleur).toBeUndefined();
});

it('avatars toevoegen laat bestaande gegevens staan', () => {
  const [a, b, c] = DEMOFAMILIE.leden;
  const oud: Familie = { ...F, leden: [{ ...a!, motief: 'eigen tekst' }, b!] };
  const nieuw: Familie = { ...DEMOFAMILIE, kanten: { A: 'x', B: 'y' }, gasten: [], leden: [{ ...a!, naam: '', uiterlijk: c!.uiterlijk, kenmerken: c!.kenmerken }, c!] };
  const s = voegSamen(oud, nieuw);
  expect(s.leden.map((l) => l.id)).toEqual([a!.id, b!.id, c!.id]);
  expect(s.leden[0]).toMatchObject({ naam: a!.naam, motief: 'eigen tekst', uiterlijk: c!.uiterlijk, kenmerken: c!.kenmerken });
  expect(s).toMatchObject({ kanten: F.kanten, gasten: F.gasten, huisdieren: F.huisdieren, voorwerpen: F.voorwerpen });
  const veel = Array.from({ length: 39 }, (_, i) => ({ ...c!, id: `v${i}` }));
  expect(() => voegSamen(oud, { ...nieuw, leden: veel })).toThrow('te veel');
});

describe('vrienden', () => {
  const V: Familie = { ...DEMOFAMILIE, leden: [...DEMOFAMILIE.leden, ...[1, 2, 3, 4].map((i) => ({ ...nieuwLid(DEMOFAMILIE, null, `v${i}`), naam: `Vriend ${i}` }))] };
  const isVriend = (id: string) => /^v\d/.test(id);
  it('komen soms langs, ook als dader of slachtoffer, en houden beide families in de zaak', () => {
    const gezien = { dader: 0, slachtoffer: 0, mee: 0, zonder: 0 };
    for (const n of [5, 6, 7, 8, 10])
      for (let beurt = 0; beurt < 84; beurt++) {
        const r = verdeelRollen(V, n, beurt);
        const v = r.spelers.filter((s) => isVriend(s.id));
        expect(new Set(r.spelers.map((s) => s.id)).size).toBe(n);
        expect(v.every((s) => s.kant === null)).toBe(true);
        for (const k of ['A', 'B']) expect(r.spelers.some((s) => s.kant === k)).toBe(true);
        expect(v.length).toBeLessThan(n / 2);
        if (n === 10) expect(v.length).toBeLessThanOrEqual(2);
        gezien.dader += +isVriend(r.dader); gezien.slachtoffer += +isVriend(r.slachtoffer);
        gezien[v.length ? 'mee' : 'zonder']++;
      }
    for (const x of Object.values(gezien)) expect(x).toBeGreaterThan(20);
  });
  it('geven een eerlijke zaak met een vriend als dader en slachtoffer', () => {
    for (const n of [5, 6, 7]) {
      const kaart = zoekKaart('huisA', n);
      const r = verdeelZelf(V, n, { mee: ['v3'], dader: 'v1', slachtoffer: 'v2' }, `n${n}`);
      const z = maakZaak({ seed: `v${n}`, kaart, niveau: NIVEAU_VAN[n]!, ...r, wapen: 'handdoek' })!;
      expect(z.dader).toBe('v1');
      const p = { kaart, spelers: z.spelers, slachtoffer: z.slachtoffer, aanwijzingen: z.aanwijzingen };
      expect(zoekOplossingen(p, 2, 50_000_000)).toHaveLength(1);
      expect(redeneer(p).opgelost).toBe(true);
    }
  }, 20_000);
  it('blijven vriend in het bestand', () => {
    const f = leesFamilie(JSON.parse(schrijfFamilie(V)));
    expect(f.leden.filter((l) => l.vriend).map((l) => l.id)).toEqual(['v1', 'v2', 'v3', 'v4']);
    expect(f.leden.find((l) => l.id === 'v1')).toMatchObject({ kant: null, magDader: true, magSlachtoffer: true });
  });
});

describe('wisselende voorwerpen', () => {
  const leeg = { huisdieren: [], voorwerpen: [] };
  it('komen allemaal weleens voorbij, en nooit dubbel op één kaart', () => {
    const gezien = new Set<string>();
    for (const basis of KAARTEN) for (let i = 0; i < 40; i++) {
      const { vervangen } = kiesAankleding(leeg, basis, `w${i}`);
      const nieuw = Object.values(vervangen);
      expect(new Set(nieuw).size).toBe(nieuw.length);
      for (const s of nieuw) { gezien.add(s); expect(basis.voorwerpen.some((v) => v.soort === s)).toBe(false); }
    }
    for (const s of Object.values(WISSEL).flat()) expect(gezien, s).toContain(s);
  });
  it('laten een getekend huis en eigen voorwerpen met rust', () => {
    const basis = zoekKaart('huisA', 7);
    expect(kiesAankleding(leeg, { ...basis, naam: 'Ons huis' }, 'x').vervangen).toEqual({});
    for (let i = 0; i < 30; i++) {
      const a = kiesAankleding({ huisdieren: [], voorwerpen: [{ soort: 'piano', naam: 'valse piano', lidwoord: 'de' }, { soort: 'wafelijzer', naam: 'wafelding', lidwoord: 'het' }] }, basis, `e${i}`);
      expect(a.vervangen.piano).toBeUndefined();
      // Een eigen voorwerp krijgt voorrang op de andere wissels.
      expect(a.vervangen.airfryer).toBe('wafelijzer');
      expect(a.namen).toEqual({ piano: { naam: 'valse piano', lidwoord: 'de' }, wafelijzer: { naam: 'wafelding', lidwoord: 'het' } });
    }
  });
});
