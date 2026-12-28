import { useMemo, useState } from 'react';
import { maakHint } from '../engine/hint.ts';
import type { Puzzel } from '../engine/model.ts';
import type { Spel } from '../spel/spel.ts';
import { hoofdletter } from '../text/aanwijzingen.ts';
import { plekTekst } from '../text/hints.ts';
import { useCast, Vet } from './hulp.tsx';

/** Loopt mee op het 4×4-bord en gaat verder zodra de speler het zelf gedaan heeft. */
export function Uitlegger({ spel, gekozen, puzzel, tikPlaatst }: { spel: Spel; gekozen: string | null; puzzel: Puzzel; tikPlaatst: boolean }) {
  const { namen } = useCast();
  const [gelezen, setGelezen] = useState(0);
  const eerste = useMemo(() => maakHint(puzzel, {})!, [puzzel]);
  const naam = `*${hoofdletter(namen.persoon(eerste.wie))}*`;
  const staat = spel.bord.plaatsen[eerste.wie] === eerste.cel;
  const heeftNotitie = Object.values(spel.bord.notities).some((x) => x.length);

  const [tekst, knop]: [string, boolean] =
    gelezen === 0 ? ['Vier mensen, vier rijen en vier kolommen. In elke rij en elke kolom staat precies *één persoon*.', true]
    : gelezen === 1 ? ['Eén van hen is het slachtoffer. De dader was *als enige ander* in dezelfde kamer.', true]
    : !staat && gekozen !== eerste.wie ? [`Tik in het album op ${naam} en lees de aanwijzing.`, false]
    : !staat ? [`Dat kan maar op één plek: ${plekTekst(puzzel.kaart, eerste.cel)}. ${tikPlaatst ? 'Tik op' : 'Houd'} dat vakje ${tikPlaatst ? '' : 'even ingedrukt '}om ${naam} neer te zetten.`, false]
    : gelezen === 2 ? ['De rij en kolom vallen nu af voor de anderen. Dat zie je aan de *kruisjes*.', true]
    : !heeftNotitie && Object.keys(spel.bord.plaatsen).length < 2 ? [`Twijfel je? Kies iemand anders en ${tikPlaatst ? 'houd een vakje ingedrukt' : 'tik kort op een vakje'}. Dat is een *notitie*.`, false]
    : ['Zet nu de rest neer. Kom je er niet uit, tik dan op *Hint*.', false];
  return (
    <div className="uitlegger" role="status">
      <p><Vet t={tekst} /></p>
      {knop && <button className="knop" onClick={() => setGelezen((x) => x + 1)}>Verder</button>}
    </div>
  );
}
