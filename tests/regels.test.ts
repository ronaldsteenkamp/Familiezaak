import { describe, expect, it } from 'vitest';
import type { Feit, Puzzel } from '../src/engine/model.ts';
import { buren, feitWaar, geldigeOpstelling, naastOpening, plekFeit } from '../src/engine/rules.ts';
import { KAARTEN } from '../src/scenes/kaarten.ts';
import { maakKaart } from '../src/scenes/maakKaart.ts';
import { speler } from './hulp.ts';

const kamer = (naam: string) => ({ naam, lidwoord: 'de' as const, voorzetsel: 'in' as const });
// Kamer X links, Y rechts. Bed van twee vakjes, twee stoelen, een tafel.
const kaart = {
  ...maakKaart('proef', { X: kamer('x'), Y: kamer('y') }, `
    XXYY B.s.
    XXYY B..t
    XXYY ..s.
    XXYY t...`),
  openingen: [
    { soort: 'raam' as const, as: 'h' as const, r: 0, k: 1 },
    { soort: 'deur' as const, as: 'v' as const, r: 1, k: 2 },
  ],
};
const c = (r: number, k: number) => r * 4 + k;
const spelers = [speler('v', 'A'), speler('a', 'A', 'bril'), speler('b', 'B', 'hoed'), speler('d', 'B')];
const p = { kaart, spelers, slachtoffer: 'v' } satisfies Omit<Puzzel, 'aanwijzingen'>;
/** Klopt het feit voor `a` op deze plek, met b, v en d ergens anders? */
const waar = (f: Feit, a: number, b = c(3, 3), v = c(3, 1), d = c(3, 2)) => feitWaar(p, [v, a, b, d], 'a', f);

describe('aanwijzingen', () => {
  it('kamer', () => {
    expect(waar({ type: 'inKamer', kamer: 'X' }, c(0, 1))).toBe(true);
    expect(waar({ type: 'inKamer', kamer: 'X' }, c(0, 2))).toBe(false);
    expect(waar({ type: 'nietInKamer', kamer: 'X' }, c(0, 2))).toBe(true);
    expect(waar({ type: 'nietInKamer', kamer: 'X' }, c(0, 1))).toBe(false);
  });
  it('op een voorwerp, ook van meerdere vakjes', () => {
    expect(waar({ type: 'op', soort: 'bed' }, c(0, 0))).toBe(true);
    expect(waar({ type: 'op', soort: 'bed' }, c(1, 0))).toBe(true);
    expect(waar({ type: 'op', soort: 'bed' }, c(2, 0))).toBe(false);
  });
  it('enige op een soort', () => {
    expect(waar({ type: 'enigeOp', soort: 'stoel' }, c(0, 2))).toBe(true);
    expect(waar({ type: 'enigeOp', soort: 'stoel' }, c(0, 2), c(2, 2))).toBe(false);
    expect(waar({ type: 'enigeOp', soort: 'stoel' }, c(0, 1))).toBe(false);
  });
  it('naast een voorwerp: niet schuin, niet door een muur, niet je eigen bed', () => {
    expect(waar({ type: 'naast', soort: 'bed' }, c(2, 0))).toBe(true);
    expect(waar({ type: 'naast', soort: 'bed' }, c(2, 1))).toBe(false); // schuin
    expect(waar({ type: 'naast', soort: 'stoel' }, c(0, 1))).toBe(false); // muur ertussen
    expect(waar({ type: 'naast', soort: 'stoel' }, c(0, 3))).toBe(true);
    expect(waar({ type: 'naast', soort: 'bed' }, c(1, 0))).toBe(false); // ligt er zelf in
  });
  it('naast raam of deur, aan beide kanten van een deur', () => {
    expect(waar({ type: 'naastOpening', soort: 'raam' }, c(0, 1))).toBe(true);
    expect(waar({ type: 'naastOpening', soort: 'raam' }, c(1, 1))).toBe(false);
    expect(naastOpening(kaart, c(1, 1), 'deur')).toBe(true);
    expect(naastOpening(kaart, c(1, 2), 'deur')).toBe(true);
    expect(naastOpening(kaart, c(1, 3), 'deur')).toBe(false);
    expect(naastOpening(kaart, c(0, 1), 'deur')).toBe(false);
  });
  it('rij, kolom en hoek', () => {
    expect(waar({ type: 'rij', rij: 2 }, c(2, 0))).toBe(true);
    expect(waar({ type: 'rij', rij: 1 }, c(2, 0))).toBe(false);
    expect(waar({ type: 'kolom', kolom: 0 }, c(2, 0))).toBe(true);
    expect(waar({ type: 'kolom', kolom: 2 }, c(2, 0))).toBe(false);
    expect(waar({ type: 'hoek' }, c(0, 1))).toBe(true); // hoek met binnenmuur en raam
    expect(waar({ type: 'hoek' }, c(1, 1))).toBe(false); // maar één muur
  });
  it('alleen en samen', () => {
    expect(waar({ type: 'alleen' }, c(0, 1), c(1, 2), c(2, 3))).toBe(true);
    expect(waar({ type: 'alleen' }, c(0, 1), c(1, 2), c(2, 0))).toBe(false);
    expect(waar({ type: 'samen', met: 'b' }, c(0, 1), c(2, 0))).toBe(true);
    expect(waar({ type: 'samen', met: 'b' }, c(0, 1), c(0, 2))).toBe(false);
  });
  it('schuin naast, niet door een muur', () => {
    expect(waar({ type: 'schuinNaast', met: 'b' }, c(1, 1), c(2, 0))).toBe(true);
    expect(waar({ type: 'schuinNaast', met: 'b' }, c(1, 1), c(2, 2))).toBe(false);
    expect(waar({ type: 'schuinNaast', met: 'b' }, c(0, 1), c(2, 0))).toBe(false);
  });
  it('windstreken', () => {
    const ten = (ns: 'noord' | 'zuid', ow: 'oost' | 'west') => ({ type: 'windstreek', ns, ow, van: 'b' }) as const;
    expect(waar(ten('noord', 'west'), c(0, 0), c(2, 1))).toBe(true);
    expect(waar(ten('noord', 'oost'), c(0, 0), c(2, 1))).toBe(false);
    expect(waar(ten('zuid', 'west'), c(0, 0), c(2, 1))).toBe(false);
    expect(waar(ten('zuid', 'oost'), c(2, 1), c(0, 0))).toBe(true);
    // Van een oneven aantal rijen hoort de middelste nergens bij.
    const k = KAARTEN.find((x) => x.n === 7)!;
    const rijen = (kant: 'noord' | 'zuid') => [0, 1, 2, 3, 4, 5, 6].filter((r) => plekFeit(k, r * 7, { type: 'helft', kant }));
    expect(rijen('noord')).toEqual([0, 1, 2]);
    expect(rijen('zuid')).toEqual([4, 5, 6]);
    expect(plekFeit(k, 2, { type: 'helft', kant: 'west' })).toBe(true);
    expect(plekFeit(k, 3, { type: 'helft', kant: 'oost' })).toBe(false);
  });
  it('richting en afstand', () => {
    expect(waar({ type: 'richting', richting: 'hoger', van: 'b' }, c(0, 1))).toBe(true);
    expect(waar({ type: 'richting', richting: 'lager', van: 'b' }, c(0, 1))).toBe(false);
    expect(waar({ type: 'richting', richting: 'links', van: 'b' }, c(0, 1))).toBe(true);
    expect(waar({ type: 'richting', richting: 'rechts', van: 'b' }, c(0, 1))).toBe(false);
    expect(waar({ type: 'afstand', as: 'rij', aantal: 3, van: 'b' }, c(0, 1))).toBe(true);
    expect(waar({ type: 'afstand', as: 'kolom', aantal: 3, van: 'b' }, c(0, 1))).toBe(false);
  });
  it('kant en kenmerk in de kamer: de verdachte zelf telt niet mee', () => {
    const alleen = [c(2, 3), c(0, 1), c(1, 2), c(3, 2)];
    expect(feitWaar(p, alleen, 'a', { type: 'kantInKamer', kant: 'A' })).toBe(false);
    expect(feitWaar(p, alleen, 'a', { type: 'kenmerkInKamer', kenmerk: 'bril' })).toBe(false);
    expect(waar({ type: 'kantInKamer', kant: 'B' }, c(0, 1), c(2, 0))).toBe(true);
    expect(waar({ type: 'kenmerkInKamer', kenmerk: 'hoed' }, c(0, 1), c(2, 0))).toBe(true);
    expect(waar({ type: 'kenmerkInKamer', kenmerk: 'hoed' }, c(0, 1), c(0, 2))).toBe(false);
  });
  it('algemeen', () => {
    const rechts = [c(0, 2), c(1, 2), c(2, 3), c(3, 3)];
    expect(feitWaar(p, rechts, null, { type: 'kamerLeeg', kamer: 'X' })).toBe(true);
    expect(feitWaar(p, rechts, null, { type: 'kamerLeeg', kamer: 'Y' })).toBe(false);
    expect(feitWaar(p, rechts, null, { type: 'eenOp', soort: 'stoel' })).toBe(true);
    expect(feitWaar(p, rechts, null, { type: 'eenOp', soort: 'bed' })).toBe(false);
  });
});

describe('spelregels', () => {
  it('buren stoppen bij muren en randen', () => {
    expect(buren(kaart, c(0, 1)).sort((a, b) => a - b)).toEqual([c(0, 0), c(1, 1)]);
  });
  it('keurt dubbele rij, dubbele kolom, bezet vakje en volle kamer af', () => {
    expect(geldigeOpstelling(p, [c(0, 1), c(2, 0), c(1, 2), c(3, 3)])).toBe(true);
    expect(geldigeOpstelling(p, [c(0, 1), c(2, 0), c(2, 2), c(3, 3)])).toBe(false);
    expect(geldigeOpstelling(p, [c(0, 1), c(2, 0), c(1, 3), c(3, 2)])).toBe(false); // tafel
    expect(geldigeOpstelling(p, [c(0, 1), c(2, 1), c(1, 2), c(3, 3)])).toBe(false);
  });
});
