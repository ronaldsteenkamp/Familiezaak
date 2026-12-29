import type { AlgemeenFeit, Kaart, Niveau, PersoonsFeit, Puzzel, Richting } from './model.ts';
import { feitWaar, type Opstelling } from './rules.ts';

const RANG: Record<Niveau, number> = { makkelijk: 0, normaal: 1, moeilijk: 2 };

/** Vanaf welk niveau een soort voorkomt, en hoe vaak we hem op elk niveau willen zien. */
export const SOORTEN: Record<PersoonsFeit['type'], { vanaf: Niveau; gewicht: [number, number, number] }> = {
  inKamer: { vanaf: 'makkelijk', gewicht: [3, 2, 1] },
  op: { vanaf: 'makkelijk', gewicht: [4, 3, 2] },
  naast: { vanaf: 'makkelijk', gewicht: [4, 3, 2.5] },
  hoek: { vanaf: 'makkelijk', gewicht: [1.5, 1.5, 1.5] },
  rij: { vanaf: 'makkelijk', gewicht: [0.8, 0.4, 0.2] },
  kolom: { vanaf: 'makkelijk', gewicht: [0.8, 0.4, 0.2] },
  nietInKamer: { vanaf: 'normaal', gewicht: [0, 0.8, 0.8] },
  naastOpening: { vanaf: 'normaal', gewicht: [0, 2.5, 2] },
  alleen: { vanaf: 'normaal', gewicht: [0, 2, 2] },
  samen: { vanaf: 'normaal', gewicht: [0, 2.5, 2] },
  schuinNaast: { vanaf: 'normaal', gewicht: [0, 2.5, 2] },
  richting: { vanaf: 'normaal', gewicht: [0, 1.5, 2.5] },
  windstreek: { vanaf: 'normaal', gewicht: [0, 2, 2.5] },
  helft: { vanaf: 'normaal', gewicht: [0, 1, 1.2] },
  afstand: { vanaf: 'moeilijk', gewicht: [0, 0, 2.5] },
  kenmerkInKamer: { vanaf: 'moeilijk', gewicht: [0, 0, 2] },
  kantInKamer: { vanaf: 'moeilijk', gewicht: [0, 0, 1.5] },
  enigeOp: { vanaf: 'moeilijk', gewicht: [0, 0, 2.5] },
};
export const mag = (type: PersoonsFeit['type'], niveau: Niveau) => RANG[SOORTEN[type].vanaf] <= RANG[niveau];
export const gewicht = (type: PersoonsFeit['type'], niveau: Niveau) => SOORTEN[type].gewicht[RANG[niveau]]!;

/** Alle feiten die je over deze persoon kunt zeggen, waar of niet. */
export function alleFeiten(p: Omit<Puzzel, 'aanwijzingen'>, wie: string): PersoonsFeit[] {
  const { kaart, spelers } = p;
  const uit: PersoonsFeit[] = [{ type: 'hoek' }, { type: 'alleen' }];
  for (const kant of ['noord', 'zuid', 'oost', 'west'] as const) uit.push({ type: 'helft', kant });
  for (const { id } of kaart.kamers) uit.push({ type: 'inKamer', kamer: id }, { type: 'nietInKamer', kamer: id });
  for (const [soort, vakjes] of begaanbareSoorten(kaart)) {
    uit.push({ type: 'op', soort });
    if (vakjes > 1) uit.push({ type: 'enigeOp', soort });
  }
  for (const soort of new Set(kaart.voorwerpen.map((v) => v.soort))) uit.push({ type: 'naast', soort });
  for (const soort of new Set(kaart.openingen.map((o) => o.soort))) uit.push({ type: 'naastOpening', soort });
  for (let i = 0; i < kaart.n; i++) uit.push({ type: 'rij', rij: i }, { type: 'kolom', kolom: i });
  for (const { id } of spelers) {
    if (id === wie) continue;
    // Samen met het slachtoffer zou de dader meteen verklappen.
    if (id !== p.slachtoffer) uit.push({ type: 'samen', met: id }, { type: 'schuinNaast', met: id });
    for (const richting of ['hoger', 'lager', 'links', 'rechts'] as Richting[]) uit.push({ type: 'richting', richting, van: id });
    for (const ns of ['noord', 'zuid'] as const) for (const ow of ['oost', 'west'] as const) uit.push({ type: 'windstreek', ns, ow, van: id });
    for (let aantal = 1; aantal < kaart.n; aantal++)
      uit.push({ type: 'afstand', as: 'rij', aantal, van: id }, { type: 'afstand', as: 'kolom', aantal, van: id });
  }
  for (const kenmerk of new Set(spelers.flatMap((s) => s.kenmerken))) uit.push({ type: 'kenmerkInKamer', kenmerk });
  for (const kant of ['A', 'B'] as const) uit.push({ type: 'kantInKamer', kant });
  return uit;
}

export const wareFeiten = (p: Omit<Puzzel, 'aanwijzingen'>, pos: Opstelling, wie: string, niveau: Niveau) =>
  alleFeiten(p, wie).filter((f) => mag(f.type, niveau) && feitWaar(p, pos, wie, f));

export function algemeneFeiten(p: Omit<Puzzel, 'aanwijzingen'>, pos: Opstelling): AlgemeenFeit[] {
  const uit: AlgemeenFeit[] = p.kaart.kamers.map(({ id }) => ({ type: 'kamerLeeg', kamer: id }));
  for (const [soort, vakjes] of begaanbareSoorten(p.kaart)) if (vakjes > 1) uit.push({ type: 'eenOp', soort });
  return uit.filter((f) => feitWaar(p, pos, null, f));
}

export function begaanbareSoorten(kaart: Kaart): Map<string, number> {
  const uit = new Map<string, number>();
  for (const v of kaart.voorwerpen) if (v.begaanbaar) uit.set(v.soort, (uit.get(v.soort) ?? 0) + v.cellen.length);
  return uit;
}
