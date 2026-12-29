import { describe, expect, it } from 'vitest';
import { leesFamilie, schrijfFamilie } from '../src/family/bestand.ts';
import { actueel, maakBezetting } from '../src/family/bezetting.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { GROND, nieuwLid, vrijeGrond, willekeurigUiterlijk } from '../src/family/keuzes.ts';
import type { Familie } from '../src/family/model.ts';
import { verdeelRollen, watOntbreekt } from '../src/family/rolverdeling.ts';
import { leesUiterlijk } from '../src/family/bestand.ts';
import { verhaal } from '../src/text/verhaal.ts';

const kopie = () => JSON.parse(schrijfFamilie(DEMOFAMILIE));

describe('familiebestand', () => {
  it('komt er hetzelfde uit als het erin ging', () => expect(leesFamilie(kopie())).toEqual(DEMOFAMILIE));
  it('weigert wat geen familiebestand is', () => {
    for (const x of [null, [], 'tekst', {}, { kanten: {}, leden: 3, gasten: [] }]) expect(() => leesFamilie(x)).toThrow('geen familiebestand');
  });
  it('weigert vreemde kleuren, onderdelen, nummers en dubbele personen', () => {
    const met = (f: (x: ReturnType<typeof kopie>) => void) => { const k = kopie(); f(k); return () => leesFamilie(k); };
    expect(met((k) => { k.leden[0].uiterlijk.huid = 'url(https://voorbeeld.nl/x)'; })).toThrow('kleur');
    expect(met((k) => { k.leden[0].uiterlijk.kapsel = 'constructor'; })).toThrow('onderdeel');
    expect(met((k) => { k.leden[0].id = '"><script>'; })).toThrow('klopt niet');
    expect(met((k) => { k.leden[1].id = k.leden[0].id; })).toThrow('dubbel');
    expect(met((k) => { k.leden[0].kant = null; })).toThrow('familie');
  });
  it('leidt kenmerken af van het gezicht en haalt sterretjes, onbekende velden en te lange tekst weg', () => {
    const k = kopie();
    Object.assign(k.leden[3], { naam: '*Siep*', kenmerken: ['bril'], motief: 'x'.repeat(999), foto: 'data:image/png' });
    k.gasten[0].magDader = true;
    const f = leesFamilie(k);
    expect(f.leden[3]).toMatchObject({ naam: 'Siep', kenmerken: [] });
    expect(f.leden[3]!.motief).toHaveLength(160);
    expect(f.leden[3]).not.toHaveProperty('foto');
    expect(f.gasten[0]!.magDader).toBe(false);
  });
});

describe('kleine en grote families', () => {
  const met = (a: number, b: number): Familie => {
    let f: Familie = { ...DEMOFAMILIE, leden: [] };
    for (let i = 0; i < a + b; i++) f = { ...f, leden: [...f.leden, nieuwLid(f, i < a ? 'A' : 'B', `p-${i}`)] };
    return f;
  };
  it('zegt wat er ontbreekt en verdeelt anders altijd', () => {
    expect(watOntbreekt(met(0, 0), 5)).toContain('dader');
    expect(watOntbreekt(met(1, 0), 5)).toContain('slachtoffer');
    expect(watOntbreekt(met(1, 1), 10)).toBe('Er zijn nog 3 personen nodig voor 10×10.');
    expect(watOntbreekt(met(1, 1), 8)).toBe('Er is nog 1 persoon nodig voor 8×8.');
    for (const [a, b] of [[1, 0], [1, 1], [2, 1], [3, 2], [6, 6], [9, 1]] as const)
      for (const n of [5, 6, 7, 8, 10])
        for (let beurt = 0; beurt < 30; beurt++) {
          const f = met(a, b);
          if (watOntbreekt(f, n)) expect(() => verdeelRollen(f, n, beurt)).toThrow();
          else expect(new Set(verdeelRollen(f, n, beurt).spelers.map((s) => s.id)).size).toBe(n);
        }
  });
  it('houdt zich aan de schakelaars, ook met één mogelijke dader', () => {
    const f = met(4, 4);
    f.leden.forEach((l, i) => Object.assign(l, { magDader: i === 2, doetMee: i !== 5 }));
    for (let beurt = 0; beurt < 40; beurt++) {
      const r = verdeelRollen(f, 6, beurt);
      expect(r.dader).toBe('p-2');
      expect(r.slachtoffer).not.toBe('p-2');
      expect(r.spelers.map((s) => s.id)).not.toContain('p-5');
    }
  });
  it('geeft nieuwe mensen een eigen kleur zolang die er is', () => {
    const f = met(6, 5);
    expect(new Set([...f.leden, ...f.gasten].map((l) => l.uiterlijk.achtergrond)).size).toBe(GROND.length);
    expect(GROND.map(([k]) => k)).toContain(vrijeGrond(f));
  });
  it('maakt bij Verras me altijd een geldig gezicht', () => {
    for (let i = 0; i < 200; i++) expect(() => leesUiterlijk(JSON.parse(JSON.stringify(willekeurigUiterlijk(`${i}`, '#dba53f'))))).not.toThrow();
  });
});

describe('lopende zaken', () => {
  const b = maakBezetting(DEMOFAMILIE, ['siep', 'hilde']);
  const wijzig = (id: string, d: object): Familie => ({ ...DEMOFAMILIE, leden: DEMOFAMILIE.leden.map((l) => (l.id === id ? { ...l, ...d } : l)) });
  it('nemen een nieuwe naam over, maar geen ander kenmerk of andere kant', () => {
    expect(actueel(b, wijzig('siep', { naam: 'Sipke' })).personen[0]!.naam).toBe('Sipke');
    expect(actueel(b, wijzig('hilde', { kenmerken: [] })).personen[1]!.kenmerken).toEqual(['bril']);
    expect(actueel(b, wijzig('hilde', { kant: 'A' })).personen[1]!.kant).toBe('B');
  });
  it('blijven speelbaar als iemand of de hele familie weg is', () => {
    const leeg: Familie = { kanten: { A: 'x', B: 'y' }, leden: [], gasten: [], huisdieren: [], voorwerpen: [], feesten: [], locaties: [] };
    expect(actueel(b, leeg)).toEqual(b);
    expect(actueel(undefined, leeg).personen).toHaveLength(15);
  });
});

it('eigen teksten gaan voor, lege velden krijgen een standaardtekst', () => {
  const zaak = { seed: 'x', wapen: 'handdoek', dader: 'siep', slachtoffer: 'hilde', n: 7, locatie: 'huisA' };
  const namen = { persoon: (id: string) => id, kant: () => '' };
  const eigen = verhaal(zaak, 'moord', namen, (id) => (id === 'siep' ? { motief: 'M', bekentenis: 'B' } : { laatsteWoorden: 'L' }));
  expect(eigen).toMatchObject({ motief: 'M', bekentenis: 'B', laatsteWoorden: 'L' });
  const leeg = verhaal(zaak, 'moord', namen, () => ({ motief: '', bekentenis: '', laatsteWoorden: '' }));
  expect(leeg.motief.length).toBeGreaterThan(9);
  expect(leeg.laatsteWoorden).toBe('');
});
