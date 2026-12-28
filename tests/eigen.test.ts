import { describe, expect, it } from 'vitest';
import { redeneer } from '../src/engine/deduce.ts';
import { zaakOfReserve } from '../src/engine/reserve.ts';
import { zoekOplossingen } from '../src/engine/solver.ts';
import { leesFamilie, leesLocatie, schrijfFamilie, schrijfLocatie } from '../src/family/bestand.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { verdeelRollen } from '../src/family/rolverdeling.ts';
import { dingOp, foutenIn, kaartVoor, KAMERS, naarKaart, nieuweLocatie, splits, vanVoorbeeld, vanzelfOpen, verf, verwijderKamer, zetDing, zetGat, zetKamers, type EigenLocatie } from '../src/scenes/eigen.ts';
import { advies, isGoed, keur, tips } from '../src/scenes/keuring.ts';
import { NIVEAU_VAN } from '../src/scenes/niveaus.ts';
import { dagelijkseZaak, feestzaak } from '../src/spel/dag.ts';
import { zin } from '../src/text/aanwijzingen.ts';
import { kamernamen } from '../src/ui/kamernamen.ts';

/** Tekent kamers uit letters: T is de tuin. */
function teken(tekening: string, namen: Record<string, string>): EigenLocatie {
  const rijen = tekening.trim().split(/\s+/);
  let l = nieuweLocatie('eigen-test', rijen.length);
  const id: Record<string, string> = { T: 'k1' };
  Object.entries(namen).forEach(([letter, naam], i) => {
    id[letter] = `k${i + 2}`;
    l = zetKamers(l, [...l.kamers, { ...(KAMERS.find((k) => k.naam === naam) ?? { ...KAMERS[0]!, naam }), id: id[letter]! }]);
  });
  [...rijen.join('')].forEach((x, c) => { l = verf(l, c, id[x]!); });
  return l;
}
const HUIS = () => teken('WWWKKTT WWWKKTT WWWHHTT SSHHBTT SSHHBTT TTTTTTT TTTTTTT', { W: 'woonkamer', K: 'keuken', H: 'hal', S: 'slaapkamer', B: 'badkamer' });

describe('tekenen', () => {
  it('een voorwerp draait bij nog een tik en blijft binnen de kamer', () => {
    let l = zetDing(HUIS(), 0, 'bank')!;
    expect(dingOp(l, 0)!.cellen).toEqual([0, 1]);
    l = zetDing(l, 0, 'bank')!;
    expect(dingOp(l, 0)!.cellen).toEqual([0, 7]);
    expect(dingOp(l, 1)).toBeUndefined();
    // Naast de muur van de keuken gaat het de andere kant op.
    expect(dingOp(zetDing(l, 2, 'bank')!, 2)!.cellen).toEqual([1, 2]);
    const smal = teken('WTTTT TTTTT TTTTT TTTTT TTTTT', { W: 'wc' });
    expect(zetDing(smal, 0, 'bank')).toBeNull();
    // Een kleed is er ook van één vakje.
    expect(dingOp(zetDing(smal, 0, 'kleed')!, 0)!.cellen).toEqual([0]);
  });
  it('verbouwen haalt weg wat niet meer past', () => {
    let l = zetDing(HUIS(), 0, 'bank')!;
    l = zetGat(l, { soort: 'deur', as: 'v', r: 0, k: 3 })!;
    expect(l.openingen).toHaveLength(1);
    l = verf(l, 1, 'k3');
    expect(l.dingen).toHaveLength(0);
    l = verf(verf(l, 2, 'k3'), 1, 'k2');
    expect(l.openingen).toHaveLength(0);
  });
  it('deuren alleen in muren, ramen alleen in de muur van een binnenruimte, en buiten wordt een deur een hekje', () => {
    const l = teken('WWWTT WWWTT OOOTT OOOTT OOOTT', { W: 'woonkamer', O: 'terras' });
    expect(zetGat(l, { soort: 'deur', as: 'v', r: 0, k: 1 })).toBeNull();
    expect(zetGat(l, { soort: 'raam', as: 'v', r: 3, k: 3 })).toBeNull();
    expect(zetGat(l, { soort: 'raam', as: 'h', r: 0, k: 4 })).toBeNull();
    const met = zetGat(zetGat(zetGat(l, { soort: 'raam', as: 'h', r: 0, k: 0 })!, { soort: 'deur', as: 'v', r: 3, k: 3 })!, { soort: 'deur', as: 'v', r: 0, k: 3 })!;
    expect(naarKaart(met).openingen.map((o) => o.soort)).toEqual(['raam', 'hekje', 'deur']);
    expect(zetGat(met, { soort: 'raam', as: 'h', r: 0, k: 0 })!.openingen).toHaveLength(2);
  });
  it('een kamer verwijderen geeft de vakjes aan de tuin', () => {
    const l = verwijderKamer(HUIS(), 'k2');
    expect(l.kamerVan[0]).toBe('k1');
    expect(naarKaart(l).kamers.map((k) => k.naam)).not.toContain('woonkamer');
  });
});

describe('fouten in gewone taal', () => {
  it('noemt te weinig kamers, dubbele en lege namen, en volle rijen', () => {
    expect(foutenIn(nieuweLocatie('eigen-a', 7)).map((f) => f.tekst)).toEqual(['Teken minstens 3 kamers. Nu is er 1.']);
    let l = teken('WWWTT WWWTT OOOTT OOOTT OOOTT', { W: 'Hal', O: 'hal' });
    expect(foutenIn(l)[0]!.tekst).toContain('twee kamers met de naam “hal”');
    l = zetKamers(l, l.kamers.map((k) => (k.id === 'k3' ? { ...k, naam: ' ' } : k)));
    expect(foutenIn(l)[0]!.tekst).toContain('nog geen naam');
    for (let c = 0; c < 5; c++) l = zetDing(l, c, 'tafel')!;
    expect(foutenIn(l).some((f) => f.tekst.startsWith('In rij 1 kan niemand staan'))).toBe(true);
  });
  it('splitst een kamer die uit losse stukken bestaat', () => {
    const l = teken('TTWWWWW TTWWWWW WWWWWWW WWWWWWW OOOOOOO TTTTTTT TTTTTTT', { W: 'woonkamer', O: 'hal' });
    const [f] = foutenIn(l);
    expect(f!.splits).toBe('k1');
    const heel = splits(l, 'k1');
    expect(foutenIn(heel)).toEqual([]);
    expect(naarKaart(heel).kamers.map((k) => k.naam)).toContain('tuin 2');
  });
});

/** Zet spullen zoals iemand dat zelf zou doen. */
const ingericht = () => {
  let l = HUIS();
  for (const [c, s] of [[0, 'bank'], [8, 'tafel'], [16, 'stoel'], [14, 'plant'], [3, 'airfryer'], [11, 'stoel'], [21, 'bed'], [32, 'wasmand'], [40, 'tuinstoel'], [36, 'plant'], [23, 'kapstok']] as const) l = zetDing(l, c, s)!;
  return vanzelfOpen(l);
};

describe('keuring', () => {
  it('een huis onder 7 bij 7 is te klein, ook als het eerder was goedgekeurd', () => {
    const l = { ...vanVoorbeeld('eigen-v', 6), gekeurd: true };
    expect(foutenIn(l).map((f) => f.tekst)).toEqual([expect.stringContaining('minstens 7×7')]);
    expect(leesLocatie(JSON.parse(schrijfLocatie(l))).gekeurd).toBe(false);
  });
  it.each([7, 8, 10])('een voorbeeldhuis van %i is goed', (n) => {
    const l = vanVoorbeeld('eigen-v', n);
    expect(foutenIn(l)).toEqual([]);
    expect(isGoed(keur(naarKaart(l)))).toBe(true);
  });
  it('een gewoon getekend huis is goed, en elke zaak daarna is eerlijk oplosbaar', () => {
    const l = ingericht();
    expect(foutenIn(l)).toEqual([]);
    const kaart = naarKaart(l);
    expect(isGoed(keur(kaart))).toBe(true);
    expect(tips(kaart)).toEqual([]);
    for (let i = 0; i < 25; i++) {
      const z = zaakOfReserve({ seed: `eigen-${i}`, kaart, niveau: NIVEAU_VAN[7]!, ...verdeelRollen(DEMOFAMILIE, 7, i), wapen: 'handdoek' }, []);
      const p = { kaart, spelers: z.spelers, slachtoffer: z.slachtoffer, aanwijzingen: z.aanwijzingen };
      expect(zoekOplossingen(p, 2)).toHaveLength(1);
      expect(redeneer(p).opgelost).toBe(true);
    }
  });
  it('een kale vlakte met twee kleine hokjes wordt afgekeurd, met uitleg', () => {
    const kaart = naarKaart(teken('TTTTTTTT TTTTTTTT TTTTTTTT TTTTTTTT TTTTTTTT TTTTTTTT TTTTTTTT TTTTTTHW', { W: 'wc', H: 'hal' }));
    const u = keur(kaart);
    expect(isGoed(u)).toBe(false);
    const tekst = advies(kaart, u).join('\n');
    expect(tekst).toContain('precies twee mensen');
    expect(tekst).toContain('“tuin” beslaat 62 van de 64 vakjes');
    expect(tekst).toContain('minstens 6');
  });
});

describe('bewaren en delen', () => {
  it('een huis komt heel terug, en onzin niet', () => {
    const l = { ...ingericht(), gekeurd: true };
    const lees = (x: object) => leesLocatie({ ...(JSON.parse(schrijfLocatie(l)) as object), ...x });
    expect(lees({})).toEqual(l);
    // Alleen echt speelbare huizen houden hun goedkeuring.
    expect(lees({ kamerVan: l.kamerVan.map(() => 'k1') as string[], dingen: [], openingen: [] }).gekeurd).toBe(false);
    for (const x of [{ id: 'tuin' }, { n: 9 }, { kamers: [] }, { kamerVan: ['k1'] }, { kamerVan: l.kamerVan.map(() => 'k9') }, { dingen: [{ soort: 'tafel', cellen: [99] }] }, { dingen: [{ soort: '__proto__', cellen: [1] }] }, { dingen: [{ soort: 'bank', cellen: [0, 2] }] }, { dingen: [{ soort: 'bank', cellen: [2, 3] }] }, { dingen: [{ soort: 'tafel', cellen: [0] }, { soort: 'plant', cellen: [0] }] }, { dingen: [{ soort: 'tafel', cellen: [] }] }, { openingen: [{ soort: 'deur', as: 'x', r: 0, k: 0 }] }])
      expect(() => lees(x), JSON.stringify(x)).toThrow('Dit is geen huis');
  });
  it('reist mee met de familie, telt niet voor de dagelijkse zaak en kan wel een feestzaak zijn', () => {
    const l = { ...ingericht(), gekeurd: true };
    const feest = { id: 'f-1', datum: '06-14', voor: '', titel: '', boodschap: '', locatie: l.id, n: 7, toon: 'mild' as const };
    const f = leesFamilie(JSON.parse(schrijfFamilie({ ...DEMOFAMILIE, locaties: [l], feesten: [feest] })));
    expect(f.locaties).toEqual([l]);
    expect(feestzaak(f, f.feesten[0]!, '2027-06-14').locatie).toBe(l.id);
    expect(kaartVoor(f, l.id, 7).naam).toBe('Eigen huis');
    for (let d = 10; d < 30; d++) expect(dagelijkseZaak(f, 'x', `2027-01-${d}`)).toMatchObject({ locatie: dagelijkseZaak(DEMOFAMILIE, 'x', `2027-01-${d}`).locatie });
    // Is het huis weg, dan gaat het feest door in de tuin. Een oud bestand zonder huizen blijft leesbaar.
    expect(leesFamilie({ ...f, locaties: undefined })).toMatchObject({ locaties: [], feesten: [{ locatie: 'tuin' }] });
  });
});

it('namen: zonder lidwoord klopt de zin, en in een smalle kamer blijft de naam binnen de muren', () => {
  let l = teken('GKKTT GKKTT GKKTT GTTTT WTTTT', { G: 'overloop', K: 'keuken', W: 'woonkamer' });
  l = zetKamers(l, l.kamers.map((k) => (k.naam === 'keuken' ? { ...k, naam: 'oma’s keuken', lidwoord: '' } : k)));
  const kaart = naarKaart(l);
  expect(zin(kaart, { type: 'inKamer', kamer: 'k3' }, { persoon: () => 'x', kant: () => 'y' })).toBe('Was in *oma’s keuken*.');
  for (const p of kamernamen(kaart)) {
    const [b, h] = p.staand ? [p.hoog, p.breed] : [p.breed, p.hoog];
    for (const [x, y] of [[p.x, p.y], [p.x + b, p.y + h]] as const) expect(kaart.kamerVan[Math.floor(y / 100) * 5 + Math.floor(x / 100)], kaart.kamers[p.kamer]!.naam).toBe(p.kamer);
  }
});
