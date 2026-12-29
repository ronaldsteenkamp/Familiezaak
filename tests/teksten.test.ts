import { expect, it } from 'vitest';
import { alleFeiten, begaanbareSoorten } from '../src/engine/clues.ts';
import type { Feit } from '../src/engine/model.ts';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { KAARTEN, LOCATIES, type LocatieId } from '../src/scenes/kaarten.ts';
import { zin, type Namen } from '../src/text/aanwijzingen.ts';
import { speler } from './hulp.ts';

const namen: Namen = {
  persoon: (id) => [...DEMOFAMILIE.leden, ...DEMOFAMILIE.gasten].find((l) => l.id === id)!.naam,
  kant: (k) => DEMOFAMILIE.kanten[k],
};

it('alle zinnen, om door te lezen in voorbeelden/aanwijzingen.md', async () => {
  const kop: Record<string, string> = {
    inKamer: 'In een kamer', nietInKamer: 'Niet in een kamer', op: 'Op of in een voorwerp', enigeOp: 'De enige op een voorwerp',
    naast: 'Naast een voorwerp', naastOpening: 'Naast een raam, deur of hekje', rij: 'Rij', kolom: 'Kolom', hoek: 'Hoek', alleen: 'Alleen',
    samen: 'Samen', schuinNaast: 'Schuin naast', richting: 'Noordelijker, zuidelijker, oostelijker, westelijker', windstreek: 'Ten noordwesten van', helft: 'Noordelijkste rijen', afstand: 'Precies zoveel rijen of kolommen',
    kenmerkInKamer: 'Iemand met een kenmerk', kantInKamer: 'Iemand van een kant', kamerLeeg: 'Algemeen: lege kamer', eenOp: 'Algemeen: precies één',
  };
  const zinnen = new Map<string, Set<string>>(Object.keys(kop).map((t) => [t, new Set()]));
  const spelers = [speler('siep', 'A'), speler('cokkie', 'A', 'bril', 'hoed', 'baard')];
  for (const kaart of KAARTEN) {
    const feiten: Feit[] = [
      ...alleFeiten({ kaart, spelers, slachtoffer: 'siep' }, 'siep'),
      ...kaart.kamers.map((k) => ({ type: 'kamerLeeg' as const, kamer: k.id })),
      ...[...begaanbareSoorten(kaart)].filter(([, x]) => x > 1).map(([soort]) => ({ type: 'eenOp' as const, soort })),
    ];
    for (const f of feiten) {
      const z = zin(kaart, f, namen);
      expect(z).toMatch(/^[A-Z].*\.$/);
      expect(z).not.toMatch(/undefined|null| {2}/);
      expect((z.match(/\*/g) ?? []).length % 2).toBe(0);
      zinnen.get(f.type)!.add(z);
    }
  }
  expect(zinnen.get('naast')!.size).toBeGreaterThan(40);
  void (LOCATIES satisfies Record<LocatieId, unknown>);
  const md = ['# Alle aanwijzingen', '', 'Vette woorden zijn in de app ook vet. "een" staat er als er meer van zijn op de kaart.', ''];
  for (const [t, set] of zinnen) md.push(`## ${kop[t]}`, '', ...[...set].map((z) => `- ${z.replaceAll('*', '**')}`), '');
  await expect(md.join('\n')).toMatchFileSnapshot('../voorbeelden/aanwijzingen.md');
});
