import { describe, expect, it } from 'vitest';
import { wisWeg } from '../src/family/bezetting.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import type { Familie } from '../src/family/model.ts';
import { CodeFout, geldigOp, leesCode, leesPakket, maakCode, openPakket, schrijfPakket, toonCode, versleutel, volgPakketOp } from '../src/family/pakket.ts';

const FAMILIE: Familie = { ...DEMOFAMILIE, feesten: [{ id: 'f-1', datum: '06-14', voor: 'cokkie', titel: 'Taart', boodschap: 'Nog vele jaren!', locatie: 'tuin', n: 10, toon: 'mild' }] };

describe('familiecode', () => {
  it('is lang, elke keer anders en goed over te nemen', () => {
    const c = maakCode();
    expect(c).toMatch(/^[0-9A-HJKMNP-TV-Z]{20}$/);
    expect(maakCode()).not.toBe(c);
    expect(leesCode(toonCode(c))).toBe(c);
    expect(leesCode(` ${toonCode(c).toLowerCase().replaceAll('0', 'o').replaceAll('1', 'l').replaceAll('-', ' – ')}\n`)).toBe(c);
    expect(leesCode(`https://voorbeeld.nl/#/mee/${c}`)).toBe(c);
  });
  it('weigert een halve of vreemde code', () => {
    for (const t of ['', 'hallo', 'A'.repeat(19), 'U'.repeat(20)]) expect(leesCode(t)).toBeNull();
  });
});

describe('familiepakket', () => {
  it('komt er hetzelfde uit als het erin ging', async () => {
    const code = maakCode();
    const [deel] = await openPakket(schrijfPakket([await versleutel(FAMILIE, code)]), code);
    expect(deel!.familie).toEqual(FAMILIE);
    expect(deel!.versie).toHaveLength(12);
  });
  it('laat niets leesbaar achter', async () => {
    const tekst = schrijfPakket([await versleutel(FAMILIE, maakCode())]);
    for (const l of [...FAMILIE.leden, ...FAMILIE.gasten]) expect(tekst).not.toContain(l.naam);
    expect(tekst).not.toMatch(/Kwast|Pannekoek|Taart|uiterlijk|06-14|#[0-9a-f]{6}/);
  });
  it('geeft bij een verkeerde code of beschadigd bestand een nette melding', async () => {
    const code = maakCode();
    const e = await versleutel(FAMILIE, code);
    await expect(openPakket(schrijfPakket([e]), maakCode())).rejects.toThrow(CodeFout);
    await expect(openPakket(schrijfPakket([{ ...e, data: `AAAA${e.data.slice(4)}` }]), code)).rejects.toThrow('past niet');
    for (const t of ['', '<!doctype html>', '{}', schrijfPakket([]), schrijfPakket([{ ...e, rondes: 1 }]), schrijfPakket([{ ...e, iv: '<b>' }])]) expect(() => leesPakket(t)).toThrow('geen familiepakket');
    expect(() => leesPakket(schrijfPakket([e]).replace('"versie":1', '"versie":2'))).toThrow('nieuwere versie');
  });
  it('gaat pas de volgende dag in, ook na twee pakketten op een dag', async () => {
    const code = maakCode();
    const [a, b, c] = await Promise.all([1, 2, 3].map(() => versleutel(FAMILIE, code)));
    const een = volgPakketOp(null, a!, '2026-12-27', '2026-12-28');
    expect(geldigOp(een.delen, '2026-12-27')!.data).toBe(a!.data);
    const twee = volgPakketOp(een, b!, '2026-12-28', '2026-12-29');
    expect(geldigOp(twee.delen, '2026-12-28')!.data).toBe(a!.data);
    expect(geldigOp(twee.delen, '2026-12-29')!.data).toBe(b!.data);
    const drie = volgPakketOp(twee, c!, '2026-12-28', '2026-12-29');
    expect(drie.delen.map((d) => d.data)).toEqual([c!.data, a!.data]);
    expect(volgPakketOp(drie, c!, '2027-01-05', '2027-01-06')).toBe(drie);
  });
  it('slaat een vorig deel met een oude code over', async () => {
    const [oud, nieuw] = [maakCode(), maakCode()];
    const delen = [await versleutel(FAMILIE, nieuw), await versleutel(FAMILIE, oud)];
    expect(await openPakket(schrijfPakket(delen), nieuw)).toHaveLength(1);
    await expect(openPakket(schrijfPakket(delen), oud)).rejects.toThrow(CodeFout);
  });
});

it('wist verwijderde mensen uit een bewaarde zaak, maar laat kenmerken staan', () => {
  const [a, b, c] = DEMOFAMILIE.leden;
  const echt = [{ ...a!, id: 'p-1' }, { ...b!, id: 'p-2' }, { ...c!, id: 'p-3' }];
  const b1 = { kanten: DEMOFAMILIE.kanten, personen: [...echt, DEMOFAMILIE.leden[4]!] };
  expect(wisWeg(b1, new Set(['p-1', 'p-2', 'p-3']))).toBeNull();
  const na = wisWeg(b1, new Set(['p-2']))!;
  expect(na.personen.map((p) => p.naam)).toEqual(['Iemand', b!.naam, 'Iemand 2', DEMOFAMILIE.leden[4]!.naam]);
  expect(JSON.stringify(na)).not.toContain(a!.naam);
  expect(na.personen[2]!.kenmerken).toEqual(c!.kenmerken);
  expect(na.personen[2]!.uiterlijk.bril).toBe('rond');
  expect(wisWeg(na, new Set(['p-2']))).toBeNull();
});
