import type { Kant } from '../engine/model.ts';
import { DEMOFAMILIE } from './demo.ts';
import { LEEG_PROFIEL, type Familie, type Familielid } from './model.ts';
import type { Uiterlijk } from './uiterlijk.ts';

/** Wie er in een zaak meedoen, zoals ze waren toen de zaak begon. */
export type Bezetting = { kanten: Record<Kant, string>; personen: Familielid[] };

const iedereen = (f: Familie) => [...f.leden, ...f.gasten];
export const maakBezetting = (f: Familie, ids: readonly string[]): Bezetting => ({
  kanten: f.kanten,
  personen: ids.map((id) => iedereen(f).find((l) => l.id === id)!),
});

const NIEMAND: Uiterlijk = { huid: '#d9b79b', haar: '#6f665f', kapsel: 'kort', hoofd: 'ovaal', wenkbrauwen: 'recht', ogen: 'open', neus: 'recht', mond: 'recht', kleding: 'trui', kleur: '#8a8f94', achtergrond: '#c9c4b8' };
/**
 * Haalt mensen die uit de familie zijn verwijderd ook uit een bewaarde zaak. Alleen familie, bril, baard en hoed
 * blijven, want daar kunnen aanwijzingen over gaan. Geeft null als er niets te doen is.
 */
export function wisWeg(b: Bezetting, bekend: ReadonlySet<string>): Bezetting | null {
  let nr = 0;
  let anders = false;
  const personen = b.personen.map((p): Familielid => {
    if (!p.id.startsWith('p-') || bekend.has(p.id)) return p;
    const naam = ++nr === 1 ? 'Iemand' : `Iemand ${nr}`;
    if (p.naam === naam && p.uiterlijk.kleur === NIEMAND.kleur) return p;
    anders = true;
    const heeft = (k: string) => p.kenmerken.includes(k);
    const uiterlijk = { ...NIEMAND, ...(heeft('bril') && { bril: 'rond' as const }), ...(heeft('baard') && { baard: 'baard' as const }), ...(heeft('hoed') && { hoed: 'pet' as const }) };
    return { ...p, ...LEEG_PROFIEL, naam, uiterlijk };
  });
  return anders ? { ...b, personen } : null;
}

/**
 * Een nieuwe naam of ander kapsel zie je ook in lopende zaken. Maar verandert iemands kant of een kenmerk waar
 * aanwijzingen over kunnen gaan, dan houdt de zaak de oude versie: anders klopt de puzzel niet meer.
 */
export function actueel(b: Bezetting | undefined, f: Familie): Bezetting {
  if (!b) return { kanten: DEMOFAMILIE.kanten, personen: iedereen(DEMOFAMILIE) };
  const personen = b.personen.map((oud) => {
    const nu = iedereen(f).find((l) => l.id === oud.id);
    return nu && nu.kant === oud.kant && nu.kenmerken.join() === oud.kenmerken.join() ? nu : oud;
  });
  return { kanten: personen.some((p) => p.kant && iedereen(f).some((l) => l.id === p.id)) ? f.kanten : b.kanten, personen };
}
