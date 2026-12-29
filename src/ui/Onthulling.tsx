import { kleedVoor } from '../family/zwemkleding.ts';
import { kaartVan, tijdTekst, type Spel } from '../spel/spel.ts';
import { hoofdletter, inKamer } from '../text/aanwijzingen.ts';
import type { Verhaal } from '../text/verhaal.ts';
import { DeelUitslag, useCast, Vet } from './hulp.tsx';
import { DagScore } from './Scorebord.tsx';
import { Avatar } from './tekening/Avatar.tsx';

export function Onthulling({ spel, verhaal: v, terug, bekijk, naarScorebord }: { spel: Spel; verhaal: Verhaal; terug: () => void; bekijk: () => void; naarScorebord: () => void }) {
  const { lid, namen } = useCast();
  const { dader, slachtoffer } = spel.zaak;
  const p = lid(dader);
  const over = [p.bijnaam && `“${p.bijnaam}”`, p.beroep].filter(Boolean).join(', ');
  const wie = p.aanspreekvorm === 'naam' ? namen.persoon(dader) : p.aanspreekvorm;
  // De uitleg heeft een eigen kaart en geen verhaal.
  const [r, k] = spel.zaak.oplossing[slachtoffer]!;
  const kaart = spel.id === 'uitleg' ? null : kaartVan(spel);
  const [dr, dk] = spel.zaak.oplossing[dader]!;
  const u = kaart ? kleedVoor(kaart, dader, p.uiterlijk, dr * kaart.n + dk) : p.uiterlijk;
  const plek = kaart && inKamer(kaart.kamers[kaart.kamerVan[r * kaart.n + k]!]!);
  return (
    <main className="scherm onthulling">
      <p className="kopje">{v.titel}</p>
      <div className="daderfoto">
        <Avatar u={u} stand="betrapt" />
        <span className="stempel" role="img" aria-label="Zaak gesloten">{v.stempel}</span>
      </div>
      <div className="tekstblok">
        <h1>{hoofdletter(namen.persoon(dader))} was het!</h1>
        {over && <p>{over}</p>}
        <p>{hoofdletter(wie)} zegt:</p>
        <blockquote>{v.bekentenis}</blockquote>
        <p><b>Motief:</b> {v.motief}</p>
        {plek && <p><b>Zo ging het:</b> <Vet t={`rond ${v.tijd} was ${namen.persoon(slachtoffer)} ${plek}, met alleen ${namen.persoon(dader)} erbij. ${v.afloop}`} /></p>}
        {v.laatsteWoorden && <p><b>Laatste woorden van {namen.persoon(slachtoffer)}:</b> {v.laatsteWoorden}</p>}
        {spel.eigen?.slot && <p className={spel.dag ? 'boodschap' : undefined}>{spel.eigen.slot}</p>}
        <p className="uitslag">
          <span><b>{tijdTekst(spel.seconden)}</b> tijd</span>
          <span><b>{spel.hints}</b> {spel.hints === 1 ? 'hint' : 'hints'}</span>
          <span><b>{spel.fouten}</b> {spel.fouten === 1 ? 'fout' : 'fouten'}</span>
        </p>
        <DagScore spel={spel} naar={naarScorebord} />
        {spel.id !== 'uitleg' && <DeelUitslag spel={spel} />}
        <button className="knop" onClick={terug}>Naar het album</button>
        <button className="knop rustig" onClick={bekijk}>Bekijk het bord</button>
      </div>
    </main>
  );
}
