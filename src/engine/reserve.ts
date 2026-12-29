import type { Aanwijzing, Feit, PersoonsFeit, Zaak } from './model.ts';
import { maakZaak, type Opdracht } from './generate.ts';
import { isWater } from './rules.ts';

/**
 * Reservezaken bevatten rollen in plaats van personen, en geen aanwijzingen over kant of kenmerken.
 * Daardoor kloppen ze met elke familie.
 */
export function vulRollen(reserve: Zaak, o: Opdracht): Zaak {
  const naar = new Map<string, string>();
  // De duiker krijgt een rol die in het water staat.
  const nat = o.duiker && reserve.spelers.find((s) => { const [r, k] = reserve.oplossing[s.id]!; return s.id !== reserve.slachtoffer && s.id !== reserve.dader && isWater(o.kaart, r * o.kaart.n + k); });
  if (nat) naar.set(nat.id, o.duiker!);
  const anderen = o.spelers.map((s) => s.id).filter((id) => id !== o.slachtoffer && id !== o.dader && !(nat && id === o.duiker));
  for (const rol of reserve.spelers.filter((s) => s !== nat))
    naar.set(rol.id, rol.id === reserve.slachtoffer ? o.slachtoffer : rol.id === reserve.dader ? o.dader : anderen.shift()!);
  const soort = <F extends Feit>(f: F): F => ('soort' in f && o.vervangen?.[f.soort] ? { ...f, soort: o.vervangen[f.soort]! } : f);
  const feit = (g: PersoonsFeit, f = soort(g)): PersoonsFeit =>
    'met' in f ? { ...f, met: naar.get(f.met)! } : 'van' in f ? { ...f, van: naar.get(f.van)! } : f;
  return {
    ...reserve,
    id: `${reserve.kaart}-${reserve.niveau}-${o.seed}`,
    seed: o.seed,
    spelers: o.spelers,
    slachtoffer: o.slachtoffer,
    dader: o.dader,
    wapen: o.wapen,
    aanwijzingen: reserve.aanwijzingen.map((a): Aanwijzing => (a.wie === null ? { ...a, feit: soort(a.feit) } : { wie: naar.get(a.wie)!, feit: feit(a.feit) })),
    oplossing: Object.fromEntries(Object.entries(reserve.oplossing).map(([id, plek]) => [naar.get(id)!, plek])),
  };
}

/** Geeft altijd een zaak, zodat laden nooit eindeloos duurt. */
export function zaakOfReserve(o: Opdracht, reserves: readonly Zaak[]): Zaak {
  const zaak = maakZaak(o);
  if (zaak) return zaak;
  const reserve = reserves.find((r) => r.kaart === o.kaart.id && r.niveau === o.niveau) ?? reserves.find((r) => r.kaart === o.kaart.id);
  // Een eigen huis heeft geen reserve. Dan een paar keer anders beginnen, op elk toestel op dezelfde manier.
  // Lukt het niet met de duiker in het water, dan mag die ook ergens anders staan.
  for (let i = 1; !reserve && i < 8; i++) {
    const nog = maakZaak({ ...o, seed: `${o.seed}-${i}`, duiker: i < 4 ? o.duiker : undefined });
    if (nog) return { ...nog, seed: o.seed, id: `${o.kaart.id}-${o.niveau}-${o.seed}` };
  }
  if (!reserve) throw new Error(`geen reservezaak voor ${o.kaart.id}`);
  return vulRollen(reserve, o);
}
