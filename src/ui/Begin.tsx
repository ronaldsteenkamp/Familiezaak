import { useState } from 'react';
import { LOCATIES } from '../scenes/kaarten.ts';
import type { Spel } from '../spel/spel.ts';
import { langeDag } from '../spel/datum.ts';
import { hoofdletter } from '../text/aanwijzingen.ts';
import { NIVEAUNAAM } from '../text/uitslag.ts';
import type { Verhaal } from '../text/verhaal.ts';
import { ICOON, useCast } from './hulp.tsx';
import { personageVan } from '../text/personages.ts';
import { PersonagePaneel } from './Personage.tsx';
import { Avatar } from './tekening/Avatar.tsx';

const PLAATS: Record<string, string> = { ...Object.fromEntries(Object.entries(LOCATIES).filter(([id]) => !id.startsWith('huis')).map(([id, l]) => [id, l.naam])), tuin: 'Tuinfeest' };

/** Het beginscherm van een zaak. De klok loopt pas als je het bord opent. */
export function Begin({ spel, verhaal: v, terug, start, alBezig }: { spel: Spel; verhaal: Verhaal; terug: () => void; start: () => void; alBezig: boolean }) {
  const { lid, namen, kort } = useCast();
  const { zaak } = spel;
  const [wie, setWie] = useState<string | null>(null);
  const heeftVerhaal = (id: string) => !!personageVan(lid(id));
  const verdachten = zaak.spelers.filter((s) => s.id !== zaak.slachtoffer);
  const huis = zaak.locatie === 'huisA' || zaak.locatie === 'huisB' ? `Huis ${kort(zaak.locatie === 'huisA' ? 'A' : 'B')}` : null;
  const naam = (id: string) => namen.persoon(id).replace(/^de /, '');
  return (
    <main className="scherm begin">
      <header><button onClick={terug} aria-label="Terug naar het album">{ICOON.terug}</button></header>
      <div className="verhaal">
        <h1>{v.titel}</h1>
        <p className="klein">{spel.dag && `${hoofdletter(langeDag(spel.dag.datum))} · `}{spel.kaart?.naam ?? huis ?? PLAATS[zaak.locatie]} · {NIVEAUNAAM[zaak.n]}, {zaak.n}×{zaak.n}</p>
        <figure className="polaroid">
          <button disabled={!heeftVerhaal(zaak.slachtoffer)} aria-label={`Lees over ${naam(zaak.slachtoffer)}`} onClick={() => setWie(zaak.slachtoffer)}><Avatar u={lid(zaak.slachtoffer).uiterlijk} stand={spel.toon === 'mild' ? 'betrapt' : 'slachtoffer'} /></button>
          <figcaption>{naam(zaak.slachtoffer)}</figcaption>
        </figure>
        {v.alineas.map((a) => <p key={a}>{a}</p>)}
        {v.laatsteWoorden && <p>Laatste woorden: “{v.laatsteWoorden}”</p>}
        <h2>De verdachten</h2>
        <ul className="verdachten">
          {verdachten.map((s) => <li key={s.id}><button disabled={!heeftVerhaal(s.id)} onClick={() => setWie(s.id)}><Avatar u={lid(s.id).uiterlijk} stand="verdacht" dichtbij /><span>{naam(s.id)}</span></button></li>)}
        </ul>
        {verdachten.some((s) => heeftVerhaal(s.id)) && <p className="klein">Tik op een foto om te lezen wie het is.</p>}
      </div>
      {wie && <PersonagePaneel l={lid(wie)} sluit={() => setWie(null)} />}
      <footer><button className="knop groot" onClick={start}>{alBezig ? 'Terug naar het bord' : 'Begin met zoeken'}</button></footer>
    </main>
  );
}
