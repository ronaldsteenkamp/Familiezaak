import type { Spel } from '../spel/spel.ts';
import { langeDag } from '../spel/datum.ts';
import { hoofdletter } from '../text/aanwijzingen.ts';
import { NIVEAUNAAM } from '../text/uitslag.ts';
import type { Verhaal } from '../text/verhaal.ts';
import { ICOON, useCast } from './hulp.tsx';
import { Avatar } from './tekening/Avatar.tsx';

const PLAATS: Record<string, string> = { woonboot: 'Woonboot', tuin: 'Tuinfeest', apotheek: 'Apotheek' };

/** Het beginscherm van een zaak. De klok loopt pas als je het bord opent. */
export function Begin({ spel, verhaal: v, terug, start, alBezig }: { spel: Spel; verhaal: Verhaal; terug: () => void; start: () => void; alBezig: boolean }) {
  const { lid, namen, kort } = useCast();
  const { zaak } = spel;
  const huis = zaak.locatie === 'huisA' || zaak.locatie === 'huisB' ? `Huis ${kort(zaak.locatie === 'huisA' ? 'A' : 'B')}` : null;
  const naam = (id: string) => namen.persoon(id).replace(/^de /, '');
  return (
    <main className="scherm begin">
      <header><button onClick={terug} aria-label="Terug naar het album">{ICOON.terug}</button></header>
      <div className="verhaal">
        <h1>{v.titel}</h1>
        <p className="klein">{spel.dag && `${hoofdletter(langeDag(spel.dag.datum))} · `}{spel.kaart?.naam ?? huis ?? PLAATS[zaak.locatie]} · {NIVEAUNAAM[zaak.n]}, {zaak.n}×{zaak.n}</p>
        <figure className="polaroid">
          <Avatar u={lid(zaak.slachtoffer).uiterlijk} stand={spel.toon === 'mild' ? 'betrapt' : 'slachtoffer'} />
          <figcaption>{naam(zaak.slachtoffer)}</figcaption>
        </figure>
        {v.alineas.map((a) => <p key={a}>{a}</p>)}
        {v.laatsteWoorden && <p>Laatste woorden: “{v.laatsteWoorden}”</p>}
        <h2>De verdachten</h2>
        <ul className="verdachten">
          {zaak.spelers.filter((s) => s.id !== zaak.slachtoffer).map((s) => <li key={s.id}><Avatar u={lid(s.id).uiterlijk} stand="verdacht" dichtbij /><span>{naam(s.id)}</span></li>)}
        </ul>
      </div>
      <footer><button className="knop groot" onClick={start}>{alBezig ? 'Terug naar het bord' : 'Begin met zoeken'}</button></footer>
    </main>
  );
}
