import { useState } from 'react';
import type { Familie } from '../family/model.ts';
import type { Spel } from '../spel/spel.ts';
import { dagelijkseZaak, feestenOp, feestzaak, langeDag, type Dagzaak } from '../spel/dag.ts';
import { tijdTekst } from '../spel/spel.ts';
import { kaartVoor } from '../scenes/eigen.ts';
import { NIVEAUNAAM } from '../text/uitslag.ts';
import { Kaartje } from './Bord.tsx';
import { DeelUitslag } from './hulp.tsx';
import { locatienamen } from './KiesZaak.tsx';
import { maakSpel } from './maakSpel.ts';

/** Welke familie de dagelijkse zaak bepaalt: het pakket van die dag, of anders wat er op dit toestel staat. */
export type Dagbron = (datum: string) => { familie: Familie; versie: string };
export const isVanVandaag = (s: Spel, datum: string, versie: string) =>
  s.dag?.datum === datum && (s.dag.soort === 'feest' || s.dag.versie === versie);

export function Vandaag({ familie, bron, versteBron, datum, spellen, open, naarFamilie }: { familie: Familie; bron: Dagbron; versteBron: () => Promise<Dagbron>; datum: string; spellen: Spel[]; open: (id: string) => void; naarFamilie: () => void }) {
  const [bezig, setBezig] = useState('');
  const [fout, setFout] = useState('');
  const { familie: dagfamilie, versie } = bron(datum);
  const start = async (z: Dagzaak) => {
    setBezig(z.seed);
    setFout('');
    try {
      const vers = z.dag.soort === 'dag' ? (await versteBron())(datum) : null;
      open(await maakSpel(vers && vers.versie !== z.dag.versie ? dagelijkseZaak(vers.familie, vers.versie, datum) : z));
    } catch {
      setFout('Deze zaak kon niet worden gemaakt. Probeer het nog een keer.');
      setBezig('');
    }
  };
  const kaart = (kop: string, titel: string, maak: () => Dagzaak, actie: string) => {
    let z: Dagzaak;
    try { z = maak(); } catch (e) {
      return <section key={kop + titel}><h2>{kop}</h2><p className="waarschuwing">{(e as Error).message} <button className="link" onClick={naarFamilie}>Naar de familie</button></p></section>;
    }
    const spel = spellen.find((s) => s.dag?.datum === datum && s.dag.soort === z.dag.soort && s.dag.versie === z.dag.versie);
    return (
      <section key={z.seed} className="vandaag" data-dag={z.dag.soort}>
        <h2>{kop}</h2>
        <div className="vandaag-in">
          <span className="plaat"><Kaartje kaart={kaartVoor(z.familie, z.locatie, z.n)} /></span>
          <div>
            <strong>{titel}</strong>
            <p>{NIVEAUNAAM[z.n]}, {z.n}×{z.n}<br />{locatienamen(z.familie)[z.locatie]}</p>
            {spel?.klaar && <p>Opgelost in {tijdTekst(spel.seconden)}</p>}
          </div>
        </div>
        <div className="knoppen">
          {spel
            ? <button className={`knop ${spel.klaar ? 'rustig' : ''}`} onClick={() => open(spel.id)}>{spel.klaar ? 'Bekijk de onthulling' : 'Speel verder'}</button>
            : <button className="knop" disabled={!!bezig} onClick={() => void start(z)}>{bezig === z.seed ? 'Even geduld…' : actie}</button>}
          {spel?.klaar && <DeelUitslag spel={spel} />}
        </div>
      </section>
    );
  };
  return (
    <>
      {feestenOp(familie, datum).map((f) => {
        const voor = familie.leden.find((l) => l.id === f.voor)?.naam.trim();
        return kaart('Feestzaak', f.titel.trim() || (voor ? `Voor ${voor}` : 'Een feestelijke zaak'), () => feestzaak(familie, f, datum), 'Speel de feestzaak');
      })}
      {kaart('Zaak van vandaag', langeDag(datum).replace(/^./, (c) => c.toUpperCase()), () => dagelijkseZaak(dagfamilie, versie, datum), 'Speel de zaak van vandaag')}
      {fout && <p role="alert">{fout}</p>}
    </>
  );
}
