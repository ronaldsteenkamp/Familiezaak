import { beforeEach, describe, expect, it } from 'vitest';
import { toegangssleutel } from '../src/opslag/scorebord.ts';
import { maandagVan } from '../src/spel/datum.ts';
import { puntenVoor } from '../src/spel/punten.ts';
import { familiestrijd, inWeek, ranglijst, reeksen, weektitels, type Score } from '../src/spel/stand.ts';
import { maakServer } from './server.ts';

const sc = (speler: string, datum: string, punten: number, kant: Score['kant'] = 'A', seconden = 300, hints = 0): Score => ({ speler, datum, kant, punten, seconden, hints });

describe('punten', () => {
  it('basis per niveau, met bonus en aftrek', () => {
    expect(puntenVoor({ n: 5, hints: 0, fouten: 0, seconden: 60 }).totaal).toBe(150);
    expect(puntenVoor({ n: 6, hints: 0, fouten: 0, seconden: 1200 }).totaal).toBe(200);
    expect(puntenVoor({ n: 7, hints: 3, fouten: 2, seconden: 1440 })).toEqual({ basis: 300, bonus: 25, aftrek: -65, totaal: 260 });
  });
  it('nooit onder de 10', () => expect(puntenVoor({ n: 5, hints: 40, fouten: 9, seconden: 9999 }).totaal).toBe(10));
});

describe('stand', () => {
  it('telt op, sorteert en deelt een gelijke plaats', () => {
    const r = ranglijst([sc('a', '2026-12-28', 100), sc('b', '2026-12-28', 200), sc('a', '2026-12-29', 100), sc('c', '2026-12-28', 200)]);
    // b en c deden er 300 seconden over, a 600.
    expect(r.map((x) => [x.speler, x.punten, x.plaats])).toEqual([['b', 200, 1], ['c', 200, 1], ['a', 200, 3]]);
  });
  it('neemt het gemiddelde per deelnemer en telt een kant pas vanaf twee', () => {
    const s = [sc('a', '2026-12-28', 100), sc('a', '2026-12-29', 200), sc('b', '2026-12-28', 100), sc('c', '2026-12-28', 500, 'B'), sc('v', '2026-12-28', 900, 'V')];
    expect(familiestrijd(s)).toEqual({ A: { deelnemers: 2, gemiddeld: 200 }, B: { deelnemers: 1, gemiddeld: null } });
    expect(familiestrijd([...s, sc('d', '2026-12-28', 100, 'B')]).B).toEqual({ deelnemers: 2, gemiddeld: 300 });
  });
  it('een week loopt van maandag tot en met zondag, ook over de jaarwisseling', () => {
    expect(maandagVan('2027-01-03')).toBe('2026-12-28');
    expect(maandagVan('2026-12-28')).toBe('2026-12-28');
    const s = ['2026-12-27', '2026-12-28', '2027-01-03', '2027-01-04'].map((d) => sc('a', d, 1));
    expect(inWeek(s, '2026-12-31').map((x) => x.datum)).toEqual(['2026-12-28', '2027-01-03']);
  });
  it('reeksen: de langste blijft, die van nu stopt na een gemiste dag', () => {
    const s = ['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-03'].map((d) => sc('a', d, 1));
    expect(reeksen(s, '2027-01-04')).toEqual([{ speler: 'a', langste: 4, nu: 1 }]);
    expect(reeksen(s, '2027-01-05')[0]!.nu).toBe(0);
  });
  it('weektitels, ook bij gelijke stand', () => {
    const t = Object.fromEntries(weektitels([sc('a', '2026-12-28', 100, 'A', 90, 3), sc('b', '2026-12-28', 100, 'B', 200)]).map((x) => [x.titel, x]));
    expect(t.Meesterspeurder!.spelers).toEqual(['a', 'b']);
    expect(t['Snelste Vinger']!.spelers).toEqual(['a']);
    expect(t.Hintenkoning).toEqual({ titel: 'Hintenkoning', uitleg: '3 hints', spelers: ['a'] });
    expect(t['Eigenwijze Speurder']!.spelers).toEqual(['b']);
    expect(weektitels([])).toEqual([]);
  });
});

describe('server', () => {
  let s: Awaited<ReturnType<typeof maakServer>>;
  beforeEach(async () => { s = await maakServer('sleutel'); });
  const goed = { speler: 'p-1', kant: 'A', datum: '2026-12-27', zaak: 'tuin-7-moeilijk-dag-2026-12-27-a+b/c-g1', n: 7, hints: 1, fouten: 0, seconden: 480 };
  const stuur = (d: object = {}, sleutel?: string) => s.vraag('POST', '/api/scores', JSON.stringify({ ...goed, ...d }), sleutel);
  const haal = async (speler = '', sleutel?: string) => JSON.parse((await s.vraag('GET', `/api/scores?speler=${speler}`, null, sleutel)).tekst);

  it('bewaart één score per persoon per dag: de eerste', async () => {
    expect((await stuur()).tekst).toBe('{"nieuw":true}');
    expect((await stuur({ hints: 0, seconden: 1 })).tekst).toBe('{"nieuw":false}');
    expect((await haal('p-1')).scores).toEqual([{ speler: 'p-1', datum: '2026-12-27', kant: 'A', punten: 335, seconden: 480, hints: 1 }]);
  });
  it('weigert een verkeerde sleutel en bewaart dan niets', async () => {
    expect((await stuur({}, 'fout')).status).toBe(401);
    expect((await stuur({}, '')).status).toBe(401);
    expect((await s.vraag('GET', '/api/scores', null, 'fout')).tekst).not.toContain('scores');
    expect((await haal('p-1')).scores).toEqual([]);
  });
  it('weigert onzin, een naam als nummer, morgen en te oude dagen', async () => {
    for (const d of [{ speler: 'Oma Kwast' }, { kant: 'C' }, { n: 8 }, { n: 10 }, { hints: -1 }, { seconden: 1.5 }, { zaak: '<b>' }, { datum: '2026-12-12' }, { datum: '2026-02-31' }, { datum: 5 }])
      expect((await stuur(d)).status, JSON.stringify(d)).toBe(400);
    expect((await stuur({ datum: '2026-12-28', n: 5 })).status).toBe(425);
    expect((await s.vraag('POST', '/api/scores', 'x'.repeat(5000))).status).toBe(400);
    // Een groter bord dan bij die dag hoort (maandag is makkelijk).
    s.nu = Date.parse('2026-12-28T10:00:00Z');
    expect((await stuur({ datum: '2026-12-28', n: 7 })).status).toBe(400);
    expect((await stuur({ datum: '2026-12-28', n: 5 })).status).toBe(200);
  });
  it('volgt de dag in Nederland en neemt een late score nog aan', async () => {
    s.nu = Date.parse('2026-12-26T22:59:59Z');
    expect((await stuur()).status).toBe(425);
    s.nu = Date.parse('2026-12-26T23:00:00Z');
    expect((await stuur()).status).toBe(200);
    s.nu = Date.parse('2027-01-09T12:00:00Z');
    expect((await stuur({ speler: 'p-2' })).tekst).toBe('{"nieuw":true}');
  });
  it('stuurt de uitslag van vandaag pas als je zelf klaar bent', async () => {
    await stuur();
    expect(await haal('p-2')).toEqual({ vandaag: '2026-12-27', scores: [], verborgen: 1 });
    await stuur({ speler: 'p-2', kant: 'B' });
    expect(await haal('p-2')).toMatchObject({ verborgen: 0, scores: { length: 2 } });
    s.nu += 864e5;
    expect((await haal('p-3')).scores).toHaveLength(2);
  });
  it('laat alleen de beheerder scores verplaatsen en verwijderen', async () => {
    await stuur();
    await stuur({ speler: 'p-2' });
    const b = 'beheer-geheim';
    expect((await s.vraag('DELETE', '/api/spelers/p-1')).status).toBe(403);
    expect((await s.vraag('PATCH', '/api/scores/2026-12-27/p-1', '{"speler":"p-2","kant":"A"}', b)).status).toBe(409);
    expect((await s.vraag('PATCH', '/api/scores/2026-12-27/p-1', '{"speler":"p-3","kant":"V"}', b)).status).toBe(200);
    expect((await haal('', b)).scores.map((x: Score) => x.speler + x.kant)).toEqual(['p-2A', 'p-3V']);
    expect((await s.vraag('DELETE', '/api/scores/2026-12-27/p-3', null, b)).tekst).toBe('{"weg":1}');
    expect((await s.vraag('DELETE', '/api/spelers/p-2', null, b)).tekst).toBe('{"weg":1}');
    expect((await haal('', b)).scores).toEqual([]);
  });
  it('remt bij te veel verzoeken en kent geen andere paden', async () => {
    s.ruim = false;
    expect((await stuur()).status).toBe(429);
    s.ruim = true;
    expect((await s.vraag('GET', '/api/iets')).status).toBe(403);
    expect((await s.vraag('GET', '/prive')).status).toBe(404);
  });
  it('de database heeft geen plek voor namen', () => {
    const kolommen = s.db.prepare("SELECT name FROM pragma_table_info('scores')").all().map((x) => x.name);
    expect(kolommen).toEqual(['speler', 'datum', 'kant', 'zaak', 'punten', 'seconden', 'hints']);
  });
});

it('de toegangssleutel is vast per code en verklapt de code niet', async () => {
  const [a, b, c] = await Promise.all(['0123456789ABCDEFGHJK', '0123456789ABCDEFGHJK', '0123456789ABCDEFGHJM'].map(toegangssleutel));
  expect(a).toMatch(/^[0-9a-f]{64}$/);
  expect(a).toBe(b);
  expect(a).not.toBe(c);
});
