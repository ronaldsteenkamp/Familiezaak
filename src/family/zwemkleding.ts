import type { Kaart } from '../engine/model.ts';
import { maakRng } from '../engine/rng.ts';
import { isWater } from '../engine/rules.ts';
import type { Uiterlijk } from './uiterlijk.ts';

/** Alles wat al nat mag worden. */
const NAT: readonly Uiterlijk['kleding'][] = ['duikpak', 'badpak', 'streepbadpak', 'zwemshirt', 'zwembroek'];
/** Wat de app zelf uitdeelt: dingen die iedereen aan kan. */
export const UITDEEL: readonly Uiterlijk['kleding'][] = ['streepbadpak', 'zwemshirt', 'duikpak'];
const KLEUREN = ['#b9503f', '#35507a', '#3f8784', '#7d5a86', '#d98441'];

// Eén keer per gezicht: de klok ververst het speelscherm elke seconde.
const al = new WeakMap<Uiterlijk, Uiterlijk>();
/**
 * Hetzelfde gezicht in zwemkleding, voor iedere persoon altijd dezelfde. Bril, baard en hoed blijven,
 * want daar gaan aanwijzingen over.
 */
export function inZwemkleding(id: string, u: Uiterlijk): Uiterlijk {
  if (NAT.includes(u.kleding)) return u;
  const klaar = al.get(u);
  if (klaar) return klaar;
  const rng = maakRng(`zwem|${id}`);
  const nat: Uiterlijk = { ...u, kleding: rng.kies(UITDEEL), kleur: rng.kies(KLEUREN), rugzak: undefined, headset: undefined, ketting: undefined };
  al.set(u, nat);
  return nat;
}

/** Hoe iemand eruitziet op de plek waar de speler die persoon heeft neergezet. Zonder plek verandert er niets: dat zou de oplossing verklappen. */
export const kleedVoor = (kaart: Kaart, id: string, u: Uiterlijk, cel: number | undefined): Uiterlijk => (cel !== undefined && isWater(kaart, cel) ? inZwemkleding(id, u) : u);
