import { expect, it } from 'vitest';
import { DEMOFAMILIE } from '../src/family/demo.ts';
import { PERSONAGES, personageVan } from '../src/text/personages.ts';

it('elk verzonnen personage heeft een eigen verhaal, en een echt persoon nooit', () => {
  const alle = [...DEMOFAMILIE.leden, ...DEMOFAMILIE.gasten];
  expect(Object.keys(PERSONAGES).sort()).toEqual(alle.map((l) => l.id).sort());
  for (const l of alle) expect(personageVan(l)!.verhaal.join(' ').length, l.naam).toBeGreaterThan(200);
  // Een hernoemde gastrol kan een echt persoon zijn.
  expect(personageVan({ id: 'postbode', naam: 'Testje' })).toBeNull();
  expect(personageVan({ id: 'p-1', naam: 'Barend' })).toBeNull();
});
