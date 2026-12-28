import { useRef, useState } from 'react';
import { leesLocatie } from '../family/bestand.ts';
import type { Familie } from '../family/model.ts';
import { GRENS, naarKaart, nieuweLocatie, vanVoorbeeld, type EigenLocatie } from '../scenes/eigen.ts';
import { KLEINSTE, MATEN } from '../scenes/niveaus.ts';
import { NIVEAUNAAM } from '../text/uitslag.ts';
import { Kaartje } from './Bord.tsx';
import { ICOON, Paneel } from './hulp.tsx';
import { nieuweSeed } from './maakSpel.ts';

export function Huizen({ familie: f, magWeg, zet, wis, open, terug }: { familie: Familie; magWeg: (id: string) => boolean; zet: (l: EigenLocatie) => void; wis: (id: string) => void; open: (id: string) => void; terug: () => void }) {
  const kiezer = useRef<HTMLInputElement>(null);
  const [n, setN] = useState(7);
  const [weg, setWeg] = useState<EigenLocatie | null>(null);
  const [fout, setFout] = useState('');
  const vol = f.locaties.length >= GRENS.locaties;

  const begin = (maak: typeof nieuweLocatie) => {
    const l = maak(`eigen-${nieuweSeed()}`, n);
    zet(l);
    open(l.id);
  };
  const lees = async (bestand: File) => {
    setFout('');
    try {
      if (bestand.size > 100_000) throw new Error('Dit bestand is te groot.');
      let x: unknown;
      try { x = JSON.parse(await bestand.text()); } catch { throw new Error('Dit is geen huis van De Familiezaak.'); }
      const l = leesLocatie(x);
      // Nooit stilletjes over een huis heen dat er al is.
      zet(f.locaties.some((y) => y.id === l.id) ? { ...l, id: `eigen-${nieuweSeed()}` } : l);
    } catch (e) {
      setFout((e as Error).message);
    }
  };
  return (
    <main className="thuis familie">
      <header><button className="terugknop" onClick={terug} aria-label="Terug naar het album">{ICOON.terug}</button><h1>Eigen huizen</h1></header>
      {f.locaties.length > 0 && (
        <section>
          <ul className="dossiers">
            {f.locaties.map((l) => (
              <li key={l.id} data-huis={l.id}>
                <button className="dossier" onClick={() => open(l.id)}>
                  <span className="plaat"><Kaartje kaart={naarKaart(l)} /></span>
                  <span><strong>{l.naam.trim() || 'Eigen huis'}</strong><small>{l.n}×{l.n} · {l.n < KLEINSTE ? 'te klein om in te spelen' : l.gekeurd ? 'klaar om in te spelen' : 'nog niet gecontroleerd'}</small></span>
                </button>
                {magWeg(l.id) && <button className="weg" aria-label={`Verwijder ${l.naam}`} onClick={() => setWeg(l)}>{ICOON.kruis}</button>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section>
        <h2>Nieuw huis</h2>
        <p>Teken de kamers op een raster en zet er spullen, deuren en ramen in. Meet het niet te precies: elk vakje is een plek waar iemand kan staan.</p>
        <label className="veld"><span>Grootte</span><small>Er doen net zo veel mensen mee als er rijen zijn.</small>
          <select value={n} onChange={(e) => setN(Number(e.target.value))}>{MATEN.map((m) => <option key={m} value={m}>{m}×{m}, {NIVEAUNAAM[m]!.toLowerCase()}</option>)}</select>
        </label>
        <div className="knoppen">
          <button className="knop" disabled={vol} onClick={() => begin(nieuweLocatie)}>Begin leeg</button>
          <button className="knop rustig" disabled={vol} onClick={() => begin(vanVoorbeeld)}>Verbouw een voorbeeld</button>
        </div>
        {vol && <p>Er passen {GRENS.locaties} huizen in de app. Verwijder er eerst één.</p>}
      </section>
      <section>
        <h2>Van een ander toestel</h2>
        <p>Kreeg je een huis als bestand? Lees het hier in.</p>
        <input ref={kiezer} type="file" accept=".json,application/json" hidden onChange={(e) => { const b = e.target.files?.[0]; if (b) void lees(b); e.target.value = ''; }} />
        <button className="knop rustig" disabled={vol} onClick={() => kiezer.current!.click()}>Lees een huis in</button>
        {fout && <p role="alert" className="waarschuwing">{fout}</p>}
      </section>
      {weg && (
        <Paneel titel="Huis verwijderen?" sluit={() => setWeg(null)}>
          <p>{weg.naam.trim() || 'Dit huis'} verdwijnt van dit toestel. Zaken die je er al in speelt, blijven werken.</p>
          <button className="knop" onClick={() => { wis(weg.id); setWeg(null); }}>Verwijder dit huis</button>
        </Paneel>
      )}
    </main>
  );
}
