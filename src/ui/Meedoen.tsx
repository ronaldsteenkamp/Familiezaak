import { useEffect, useState } from 'react';
import { leesCode, toonCode } from '../family/pakket.ts';
import { haalPakket, type Pakket } from '../opslag/opslag.ts';
import { ICOON, Kopieer } from './hulp.tsx';
import { Installeer, isIphone, staatOpBeginscherm } from './Installeer.tsx';
import { Avatar } from './tekening/Avatar.tsx';

/** Hier kom je binnen met een link of QR-code, of je typt de code zelf in. */
export function Meedoen({ uitLink, pakket, eigen, zetPakket, terug }: { uitLink: string; pakket: Pakket | null; eigen: boolean; zetPakket: (p: Pakket) => boolean; terug: () => void }) {
  const [invoer, setInvoer] = useState(uitLink);
  const [bezig, setBezig] = useState(false);
  const [fout, setFout] = useState('');
  const [binnen, setBinnen] = useState(false);
  const doeMee = async (tekst: string) => {
    const code = leesCode(tekst);
    if (!code) return setFout('Dit is geen hele familiecode. Een code heeft 20 letters en cijfers.');
    setBezig(true);
    setFout('');
    try {
      const p = await haalPakket(pakket?.code === code ? pakket : { code, tekst: '', delen: [] });
      if (!zetPakket(p)) throw new Error('Bewaren lukt niet op dit toestel. Staat de browser op privé?');
      void navigator.storage?.persist?.();
      setBinnen(true);
    } catch (e) {
      setFout((e as Error).message);
    }
    setBezig(false);
  };
  useEffect(() => { if (uitLink) void doeMee(uitLink); }, []); // eslint-disable-line

  const familie = pakket?.delen[0]?.familie;
  return (
    <main className="thuis familie">
      <header><button className="terugknop" onClick={terug} aria-label="Terug naar het album">{ICOON.terug}</button><h1>{binnen ? 'Je doet mee' : 'Meedoen'}</h1></header>
      {binnen && familie ? (
        <>
          <section>
            <p role="status">De familie staat op dit toestel. Nieuwe gezichten en feestzaken komen vanzelf binnen.</p>
            {eigen && <p>Je speelt losse zaken nog met de familie die je zelf hebt gemaakt. De zaak van vandaag komt uit het familiepakket.</p>}
            <div className="muur vier">{familie.leden.map((l) => <div key={l.id} className="foto"><span className="plaat"><Avatar u={l.uiterlijk} dichtbij /></span><span className="naam">{l.naam || 'Naamloos'}</span></div>)}</div>
          </section>
          {!staatOpBeginscherm() && (
            <section>
              <Installeer />
              {isIphone() && <p>Vraagt de app daar opnieuw om de familiecode? Kopieer hem dan nu alvast.</p>}
              <Kopieer tekst={toonCode(pakket.code)} knop="Kopieer de familiecode" />
            </section>
          )}
          <section><button className="knop groot" onClick={terug}>Naar het album</button></section>
        </>
      ) : (
        <section>
          <form className="formulier" onSubmit={(e) => { e.preventDefault(); void doeMee(invoer); }}>
            <label className="veld"><span>Familiecode</span><small>Plak de code of de hele link die je hebt gekregen.</small>
              <input value={invoer} onChange={(e) => setInvoer(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="XXXX-XXXX-XXXX-XXXX-XXXX" />
            </label>
            <button className="knop groot" disabled={bezig || !invoer.trim()}>{bezig ? 'Familie ophalen…' : 'Doe mee'}</button>
          </form>
          {fout && <p role="alert" className="waarschuwing">{fout}</p>}
        </section>
      )}
    </main>
  );
}
