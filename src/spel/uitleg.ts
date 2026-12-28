import { maakZaak } from '../engine/generate.ts';
import type { Zaak } from '../engine/model.ts';
import { DEMOFAMILIE } from '../family/demo.ts';
import { maakKaart } from '../scenes/maakKaart.ts';

/** Klein bord van 4 bij 4 om de regels te leren, altijd met dezelfde zaak en de demofamilie. */
export const UITLEGKAART = maakKaart(
  'uitleg',
  {
    K: { naam: 'keuken', lidwoord: 'de', voorzetsel: 'in' },
    T: { naam: 'terras', lidwoord: 'het', voorzetsel: 'op', buiten: true },
  },
  `KKTT s..u
   KKTT ..p.
   KKTT .t..
   KKTT ...n`,
);

export function uitlegZaak(): Zaak {
  const spelers = ['barend', 'cokkie', 'door', 'hendrika'].map((id) => {
    const l = DEMOFAMILIE.leden.find((x) => x.id === id)!;
    return { id, kant: l.kant, kenmerken: l.kenmerken };
  });
  const zaak = maakZaak({ seed: 'uitleg-1', kaart: UITLEGKAART, niveau: 'makkelijk', spelers, slachtoffer: 'hendrika', dader: 'cokkie', wapen: 'stokbrood' });
  if (!zaak) throw new Error('uitlegzaak mislukt');
  return { ...zaak, id: 'uitleg' };
}
