import { describe, expect, it } from 'vitest';
import { KAARTEN, LOCATIES } from '../src/scenes/kaarten.ts';
import { WAPENS } from '../src/scenes/voorwerpen.ts';
import { verhaal } from '../src/text/verhaal.ts';
import { DECOR, FEEST, MILDE_VONDST, SLOT, VONDST, VOORAF } from '../src/text/vertelling.ts';

const namen = { persoon: (id: string) => ({ s: 'Hilde', d: 'Siep' })[id]!, kant: (k: string) => `de familie ${k}` };
const zaak = (seed: number, locatie: string, wapen: string, n = 7) => ({ seed: `v${seed}`, wapen, slachtoffer: 's', dader: 'd', n, locatie });

describe('het verhaal vooraf', () => {
  it('is er voor elke plaats en elk wapen, en is helemaal ingevuld', () => {
    for (const w of WAPENS) expect(VONDST[w.id], w.id).toBeDefined();
    for (const locatie of [...Object.keys(LOCATIES), 'eigen-x']) for (const w of WAPENS) for (const n of [7, 8, 10]) for (const toon of ['moord', 'mild'] as const) {
      const v = verhaal(zaak(n, locatie, w.id, n), toon, namen);
      expect(v.alineas).toHaveLength(toon === 'moord' ? 4 : 3);
      const tekst = [...v.alineas, v.afloop].join(' ');
      expect(tekst).not.toMatch(/[{}]|undefined/);
      expect(tekst).toContain('Hilde');
      // De dader mag nergens vooraf genoemd worden.
      expect(v.alineas.join(' ')).not.toContain('Siep');
      expect(v.alineas.join(' ').length).toBeGreaterThan(toon === 'moord' ? 500 : 350);
      expect(v.afloop.length).toBeGreaterThan(20);
    }
  });
  it('elke milde zaak heeft een eigen verhaal en een zaak vertelt altijd hetzelfde', () => {
    const titels = new Set(Array.from({ length: 60 }, (_, i) => verhaal(zaak(i, 'tuin', 'krant'), 'mild', namen).titel));
    expect([...titels].sort()).toEqual(Object.keys(MILDE_VONDST).sort());
    expect(verhaal(zaak(3, 'tuin', 'krant'), 'moord', namen)).toEqual(verhaal(zaak(3, 'tuin', 'krant'), 'moord', namen));
    expect(verhaal(zaak(3, 'tuin', 'krant'), 'mild', namen, undefined, true).alineas[0]).toContain('iets te vieren');
  });
  it('verklapt nooit in welke kamer het was', () => {
    const kamers = new Set(KAARTEN.flatMap((k) => k.kamers.map((x) => x.naam)));
    const teksten = [...Object.values(DECOR).flat(), FEEST, ...VOORAF, ...Object.values(VONDST).flat(), ...Object.values(MILDE_VONDST).flat(), ...SLOT];
    for (const t of teksten) for (const k of kamers) expect(new RegExp(`\\b${k}\\b`, 'i').test(t) && k !== 'partytent', `${k}: ${t}`).toBe(false);
  });
});
